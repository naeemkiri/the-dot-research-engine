import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { generateAnswer, type Mode } from "@/lib/research";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 45;

const RequestSchema = z.object({
  question: z.string().trim().min(3).max(Number(process.env.DOT_MAX_QUESTION_LENGTH || 1200)),
  mode: z.enum(["quick", "deep", "perspective", "philosophy"]).default("deep")
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = RequestSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: "Enter a question between 3 and 1200 characters." }, { status: 400 });

    const { question, mode } = parsed.data as { question: string; mode: Mode };
    const result = await generateAnswer(question, mode);
    return NextResponse.json({ ...result, mode });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected server error.";
    console.error("THE_DOT_SEARCH_SEARCH_RESEARCH_REQUEST_ERROR", message.slice(0, 1200));
    const statusMatch = message.match(/Gemini request failed \((\d{3})\)/);
    const providerStatus = statusMatch ? Number(statusMatch[1]) : 0;
    const timedOut = error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError" || /aborted|timed out/i.test(message));
    let safeMessage = "THE DOT Search Search could not complete this request. Please try again.";
    if (timedOut) safeMessage = "This research request took too long. Try Quick mode or a more focused question.";
    else if (message.includes("not configured")) safeMessage = "THE DOT Search Search's AI key is missing. Add GEMINI_API_KEY in the Vercel Production environment, then redeploy.";
    else if (providerStatus === 400 || providerStatus === 404) safeMessage = "Google rejected the Gemini request or model. Check the configured model and request settings.";
    else if (providerStatus === 401 || providerStatus === 403) safeMessage = "Google rejected the Gemini API key or denied access. Check the key and API access in Google AI Studio.";
    else if (providerStatus === 429) safeMessage = "Google Gemini may have reached a free-tier quota or rate limit. Check AI Studio's Rate limits page for this project.";
    else if ([500, 502, 503, 504].includes(providerStatus)) safeMessage = "Google's Gemini service is temporarily unavailable. Please try again shortly.";
    const responseStatus = timedOut ? 504 : providerStatus >= 400 && providerStatus < 600 ? providerStatus : 500;
    return NextResponse.json({ error: safeMessage }, { status: responseStatus });
  }
}

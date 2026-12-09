import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { generateAnswer } from "@/lib/research";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const RequestSchema = z.object({
  question: z.string().trim().min(3).max(Number(process.env.DOT_MAX_QUESTION_LENGTH || 1200)),
  mode: z.enum(["research", "reason"]).default("research")
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = RequestSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: "Enter a question between 3 and 1200 characters." }, { status: 400 });

    const { question, mode } = parsed.data;
    const result = await generateAnswer(question, mode);
    return NextResponse.json({ ...result, mode });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected server error.";
    console.error("THE_DOT_RESEARCH_REQUEST_ERROR", message.slice(0, 1200));
    const statusMatch = message.match(/Gemini request failed \((\d{3})\)/);
    const providerStatus = statusMatch ? Number(statusMatch[1]) : 0;
    let safeMessage = "THE DOT could not complete this request. Please try again.";
    if (message.includes("not configured")) {
      safeMessage = "THE DOT's AI key is missing. Add GEMINI_API_KEY in the Vercel Production environment, then redeploy.";
    } else if (providerStatus === 400 || providerStatus === 404) {
      safeMessage = "Google rejected the Gemini request or model. Please check the configured model and request settings.";
    } else if (providerStatus === 401 || providerStatus === 403) {
      safeMessage = "Google rejected the Gemini API key or denied access. Check the key and API access in Google AI Studio.";
    } else if (providerStatus === 429) {
      safeMessage = "Google Gemini rejected the request because a free-tier quota or rate limit may have been reached. Check AI Studio's Rate limits page for this project.";
    } else if (providerStatus === 500 || providerStatus === 502 || providerStatus === 503 || providerStatus === 504) {
      safeMessage = "Google's Gemini service is temporarily unavailable. Please try again shortly.";
    }
    const responseStatus = providerStatus >= 400 && providerStatus < 600 ? providerStatus : 500;
    return NextResponse.json({ error: safeMessage }, { status: responseStatus });
  }
}

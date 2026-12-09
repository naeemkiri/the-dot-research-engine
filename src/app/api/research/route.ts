import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { generateAnswer } from "@/lib/research";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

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
    const statusMatch = message.match(/Gemini request failed \((\d{3})\)/);
    const status = statusMatch ? Number(statusMatch[1]) : 0;
    let safeMessage = "THE DOT could not complete this request. Please try again.";
    if (message.includes("not configured")) {
      safeMessage = "THE DOT's AI key is missing. Add GEMINI_API_KEY in the Vercel Production environment, then redeploy.";
    } else if (status === 400 || status === 404) {
      safeMessage = "The configured Gemini model or request is not available. Check GEMINI_MODEL in Vercel.";
    } else if (status === 401 || status === 403) {
      safeMessage = "Google rejected the Gemini API key or denied API access. Check that the key is valid and the Gemini API is enabled.";
    } else if (status === 429) {
      safeMessage = "The Gemini free-tier rate limit or quota has been reached. Please wait and try again.";
    } else if (status === 500 || status === 502 || status === 503 || status === 504) {
      safeMessage = "Google's Gemini service is temporarily unavailable. Please try again shortly.";
    }
    return NextResponse.json({ error: safeMessage }, { status: 500 });
  }
}

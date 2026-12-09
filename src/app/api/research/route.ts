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
    const safeMessage = message.includes("not configured") || message.startsWith("AI request failed")
      ? message : "THE DOT could not complete this request. Please try again.";
    return NextResponse.json({ error: safeMessage }, { status: 500 });
  }
}

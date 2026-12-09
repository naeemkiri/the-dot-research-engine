import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const configured = Boolean(process.env.GEMINI_API_KEY?.trim());
  return NextResponse.json({
    status: configured ? "ready" : "needs_configuration",
    provider: "Google Gemini API",
    model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
    apiKeyConfigured: configured,
    researchSources: ["Wikipedia", "Crossref"]
  }, { status: configured ? 200 : 503 });
}

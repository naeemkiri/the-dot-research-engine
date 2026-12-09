import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const configured = Boolean(process.env.GEMINI_API_KEY?.trim());
  return NextResponse.json({
    status: configured ? "ready" : "needs_configuration",
    provider: "Google Gemini API",
    model: process.env.GEMINI_MODEL || "gemini-3.8-flash",
    apiKeyConfigured: configured,
    researchSources: ["DuckDuckGo web search", "Wikipedia", "Crossref", "OpenAlex"],
    supportedModes: ["quick", "deep", "perspective", "philosophy"]
  }, { status: configured ? 200 : 503 });
}

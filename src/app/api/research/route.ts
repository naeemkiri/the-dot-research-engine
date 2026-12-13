import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { generateAnswer, type Mode } from "@/lib/research";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 45;

const MAX_BODY_BYTES = 8 * 1024;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_REQUESTS = 12;
const requestBuckets = new Map<string, { count: number; resetAt: number }>();

const configuredMaxLength = Number.parseInt(process.env.DOT_MAX_QUESTION_LENGTH || "1200", 10);
const maxQuestionLength = Number.isFinite(configuredMaxLength)
  ? Math.min(Math.max(configuredMaxLength, 3), 1200)
  : 1200;

const RequestSchema = z.object({
  question: z.string().trim().min(3).max(maxQuestionLength),
  mode: z.enum(["quick", "deep", "perspective", "philosophy"]).default("deep")
});

function jsonError(error: string, status: number, headers?: HeadersInit) {
  return NextResponse.json({ error }, {
    status,
    headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", ...Object.fromEntries(new Headers(headers).entries()) }
  });
}

function clientKey(request: NextRequest) {
  const trustedAddress = request.headers.get("x-real-ip");
  const forwardedAddress = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return trustedAddress || forwardedAddress || "unknown";
}

function checkRateLimit(key: string) {
  const now = Date.now();
  let bucket = requestBuckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    bucket = { count: 0, resetAt: now + RATE_LIMIT_WINDOW_MS };
    requestBuckets.set(key, bucket);
  }
  bucket.count += 1;

  if (requestBuckets.size > 5000) {
    for (const [entryKey, entry] of requestBuckets) {
      if (entry.resetAt <= now) requestBuckets.delete(entryKey);
    }
  }
  return {
    allowed: bucket.count <= RATE_LIMIT_REQUESTS,
    remaining: Math.max(0, RATE_LIMIT_REQUESTS - bucket.count),
    retryAfter: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000))
  };
}

export async function POST(request: NextRequest) {
  try {
    const origin = request.headers.get("origin");
    if (origin) {
      try {
        if (new URL(origin).origin !== request.nextUrl.origin) {
          return jsonError("This request origin is not allowed.", 403);
        }
      } catch {
        return jsonError("Invalid request origin.", 403);
      }
    }

    const limit = checkRateLimit(clientKey(request));
    if (!limit.allowed) {
      return jsonError("Too many research requests. Please wait before trying again.", 429, {
        "Retry-After": String(limit.retryAfter),
        "X-RateLimit-Limit": String(RATE_LIMIT_REQUESTS),
        "X-RateLimit-Remaining": "0"
      });
    }

    const declaredLength = Number(request.headers.get("content-length") || 0);
    if (declaredLength > MAX_BODY_BYTES) {
      return jsonError("The request is too large. Shorten your question and try again.", 413);
    }

    const rawBody = await request.text();
    if (new TextEncoder().encode(rawBody).byteLength > MAX_BODY_BYTES) {
      return jsonError("The request is too large. Shorten your question and try again.", 413);
    }

    let body: unknown;
    try {
      body = JSON.parse(rawBody);
    } catch {
      return jsonError("The request body must be valid JSON.", 400);
    }

    const parsed = RequestSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError("Enter a question between 3 and " + maxQuestionLength + " characters.", 400);
    }

    const { question, mode } = parsed.data as { question: string; mode: Mode };
    const result = await generateAnswer(question, mode);
    return NextResponse.json({ ...result, mode }, {
      headers: {
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
        "X-RateLimit-Limit": String(RATE_LIMIT_REQUESTS),
        "X-RateLimit-Remaining": String(limit.remaining)
      }
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected server error.";
    console.error("THE_DOT_SEARCH_SEARCH_RESEARCH_REQUEST_ERROR", message.slice(0, 1200));
    const statusMatch = message.match(/Gemini request failed \\((\\d{3})\\)/);
    const providerStatus = statusMatch ? Number(statusMatch[1]) : 0;
    const timedOut = error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError" || /aborted|timed out/i.test(message));
    let safeMessage = "THE DOT Search could not complete this request. Please try again.";
    if (timedOut) safeMessage = "This research request took too long. Try Quick mode or a more focused question.";
    else if (message.includes("not configured")) safeMessage = "THE DOT Search's AI key is missing. Add GEMINI_API_KEY in the Vercel Production environment, then redeploy.";
    else if (providerStatus === 400 || providerStatus === 404) safeMessage = "Google rejected the Gemini request or model. Check the configured model and request settings.";
    else if (providerStatus === 401 || providerStatus === 403) safeMessage = "Google rejected the Gemini API key or denied access. Check the key and API access in Google AI Studio.";
    else if (providerStatus === 429) safeMessage = "Google Gemini may have reached a free-tier quota or rate limit. Check AI Studio's Rate limits page for this project.";
    else if ([500, 502, 503, 504].includes(providerStatus)) safeMessage = "Google's Gemini service is temporarily unavailable. Please try again shortly.";
    const responseStatus = timedOut ? 504 : providerStatus >= 400 && providerStatus < 600 ? providerStatus : 500;
    return jsonError(safeMessage, responseStatus);
  }
}

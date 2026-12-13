# THE DOT Search — Phase 1

This branch contains a first-pass improvement to the research experience and request boundary.

## Changes

- Research answers are rendered as structured Markdown (headings, paragraphs, lists, quotations, inline emphasis, code, and safe HTTP(S) links). HTML from model output is treated as text.
- The research API validates the request body, caps the body at 8 KiB, checks a supplied Origin header against the request origin, and returns non-cacheable responses.
- A basic request throttle limits each observed client address to 12 requests per 10-minute window.
- Site description metadata and social descriptions have been corrected and aligned.

## Important rate-limit limitation

The request throttle is deliberately a lightweight, best-effort guard. Its in-memory counters are local to a running Node.js instance and may reset or differ between serverless instances. It is not a global quota or a substitute for a shared rate-limit store / Vercel Firewall protection. Before treating it as production-grade abuse protection, connect a shared store (for example, Redis/Upstash) or configure an edge-level rate limit.

## Verification

The repository CI workflow runs type checking, ESLint, and a production build for pull requests targeting `main`. Those checks must pass before merging. A successful preview search should also be tested with each mode, plus malformed JSON, oversized input, cross-origin requests, and throttling.

## Not included yet

- Claim-level source verification. The UI clearly describes retrieved references as starting points; the model's citations still require users to inspect the original sources.
- A custom raster Open Graph image. Social metadata text is improved, but no PNG/JPEG social card is added in this branch.
- A production deployment or merge to `main`.

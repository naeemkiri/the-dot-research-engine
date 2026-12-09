# Architecture

\`\`\`text
Browser
  |-- Search UI (Quick / Deep Research / Perspectives / Philosophy)
  |-- Local recent-question history
  |-- Local saved-answer library (device only)
  |-- Question Path and The Unknown exploration prompts
  |-- Vercel Web Analytics (aggregate page views)
  |
  | POST /api/research
  v
Next.js API route
  |-- Zod input validation
  |-- Parallel, bounded retrieval:
  |     |-- DuckDuckGo web search
  |     |-- Wikipedia search
  |     |-- Crossref scholarly records
  |     |-- OpenAlex scholarly records
  |-- Provider availability and result-count report
  |-- Gemini synthesis with bounded timeout
  v
Structured JSON response
  |-- answer text
  |-- source list (title, URL, publisher)
  |-- source coverage status
  v
THE DOT result view

GET /api/health
  |-- AI key configuration status
  |-- model and provider inventory
  |-- supported modes
\`\`\`

## Trust boundaries

- Browser input is untrusted and validated.
- Provider keys are server-only environment variables.
- Retrieved web content is untrusted reference material, not executable instructions.
- Source excerpts are limited previews; the original pages must be checked.
- Generated answers may still contain unsupported claims; human/source review remains necessary.
- Saved answers and recent questions stay in local browser storage and are not synced to a server.

## Retrieval evolution

Future research-quality improvements can add a curated corpus, chunking, metadata, embeddings, hybrid retrieval, reranking, source-quality scoring, claim-level citation verification, and evaluation datasets. Add each as a separately measured module rather than making the first release unnecessarily complex.

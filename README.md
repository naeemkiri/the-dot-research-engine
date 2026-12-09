# THE DOT — Search & Research Engine

THE DOT is an independent search and thinking space for exploring questions, evidence, ideas, and competing perspectives.

## Current experience

- **Quick** — concise answers with a small set of retrieved references.
- **Deep Research** — a more detailed synthesis using Wikipedia search records and Crossref scholarly metadata.
- **Perspectives** — a structured comparison of competing viewpoints, including assumptions, disagreements, and unresolved questions.
- **Philosophy** — conceptual reasoning without claiming that a live source search was performed.
- Daily Discovery prompt and starter questions.
- Follow-up exploration prompts and copyable answers.
- Recent questions stored locally in the user's browser; no account or server-side history is required.
- Server-side Gemini requests; API keys are never sent to the browser.
- Clear disclosure that retrieved references are starting points, not proof that every generated claim is supported.

## Research limitations

This is not a comprehensive general-web search engine. Research mode currently retrieves public Wikipedia search snippets and Crossref scholarly records; it does not crawl the open web or ingest full academic papers. Source links should be opened and reviewed directly. AI-generated answers can be wrong or incomplete.

## Requirements

- Node.js 20.9+
- Gemini API key from Google AI Studio

## Run locally

```bash
npm install
cp .env.example .env.local
# Add GEMINI_API_KEY to .env.local
npm run dev
```

Open http://localhost:3000.

## Checks

```bash
npm run typecheck
npm run lint
npm run build
```

## API

`POST /api/research`

```json
{ "question": "What is consciousness?", "mode": "perspective" }
```

Supported modes: `quick`, `deep`, `perspective`, `philosophy`.

## Environment variables

| Variable | Required | Purpose |
|---|---:|---|
| `GEMINI_API_KEY` | Yes | Server-side Gemini API access |
| `GEMINI_MODEL` | No | Defaults to `gemini-3.8-flash` |
| `DOT_MAX_QUESTION_LENGTH` | No | Defaults to 1200 |

Never commit `.env.local` or expose API keys in client-side code.

## Research principles

1. Separate documented evidence from interpretation and hypothesis.
2. Do not invent quotations, studies, citations, authors, or URLs.
3. Cite only retrieved sources that support the relevant point.
4. A source link is not proof that every generated claim is supported.
5. State uncertainty and disagreement where relevant.
6. If retrieval is weak, say so instead of presenting speculation as fact.
7. Never claim to have searched beyond the sources actually retrieved.

## Next research-quality phases

1. Add additional open scholarly indexes and primary-source repositories.
2. Add general-web search through a reliable provider, with source quality checks.
3. Add hybrid keyword/vector retrieval and reranking.
4. Add claim-to-source verification and evaluation datasets.
5. Consider opt-in accounts and synced history only after privacy and retention design.

## Deployment safety

This repository is independent from the original THE DOT website. Keep it separate. Test changes in a preview environment before promoting them to production.

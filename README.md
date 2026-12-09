# THE DOT — Research Engine

An independent philosophical search and research engine. This repository is intentionally separate from the existing THE DOT website.

## Current scope

- Minimal search-first interface
- Server-side AI API route (keys never sent to the browser)
- AI synthesis through Google's Gemini API (configured for Gemini 3.8 Flash)
- Research-mode source discovery through Wikipedia and Crossref public APIs
- Source links displayed alongside synthesized answers
- Clear distinction between evidence, interpretation and uncertainty
- Input validation and safe error responses

Research mode currently searches public reference and scholarly metadata sources; it is not a comprehensive general-web search engine. Source links are starting points and should be reviewed directly. The Gemini free tier has rate limits and availability restrictions that may change. Free-tier prompts may be used by Google to improve its products; check Google's current terms before submitting sensitive material.

This is a **starter implementation**, not a finished production research system. It does not yet include a persistent vector database, academic-paper full-text ingestion, user accounts, conversation history, automated citation entailment checking, or comprehensive web crawling.

## Requirements

- Node.js 20.9+
- Gemini API key from Google AI Studio with free-tier access where available

## Run locally

```bash
npm install
cp .env.example .env.local
# Add your Gemini key to .env.local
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
{
  "question": "What is consciousness?",
  "mode": "research"
}
```

Modes:
- `reason`: conceptual/philosophical reasoning without external source retrieval
- `research`: retrieve relevant Wikipedia and Crossref records, then synthesize the material with Gemini

The API returns:
- `answer`: synthesized answer text
- `sources`: source title, URL, and publisher/domain
- `mode`: mode used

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
4. A source link is not proof that every generated claim is supported; review citations before publication.
5. State uncertainty and disagreement where relevant.
6. If retrieval is weak, say so instead of presenting speculation as fact.

## Suggested next engineering phases

1. Add more open scholarly indexes and primary-source repositories.
2. Add hybrid retrieval (keyword + vector) and reranking.
3. Add claim-to-source verification and source-quality scoring.
4. Add a curated philosophical corpus and ingestion pipeline.
5. Add evaluation datasets for citation accuracy, relevance, and abstention.

## Deployment safety

Do not connect this repository to the current production THE DOT project until it has been tested and explicitly approved. This repository is designed to be created and tested independently first.

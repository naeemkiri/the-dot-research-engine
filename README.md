# THE DOT — Research Engine

An independent philosophical search and research engine. This repository is intentionally separate from the existing THE DOT website.

## Current scope

- Minimal search-first interface
- Server-side API route (keys never sent to the browser)
- Optional live web research through Brave Search
- AI synthesis through the OpenAI Responses API
- Source links displayed separately from the answer
- Clear distinction between evidence, interpretation and uncertainty
- Input validation and safe error responses

This is a **starter implementation**, not a finished production research system. It does not yet include a persistent vector database, academic-paper ingestion, user accounts, conversation history, or automated citation entailment checking.

## Requirements

- Node.js 20.9+
- OpenAI API key
- Brave Search API key for web research

## Run locally

```bash
npm install
cp .env.example .env.local
# Add your keys to .env.local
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
- `reason`: conceptual/philosophical reasoning without web search
- `research`: perform a web search, then synthesize the retrieved results

The API returns:
- `answer`: grounded answer text
- `sources`: source title, URL, and publisher/domain
- `mode`: mode used

## Environment variables

| Variable | Required | Purpose |
|---|---:|---|
| `OPENAI_API_KEY` | Yes | Server-side AI access |
| `OPENAI_MODEL` | No | Defaults to `gpt-5-mini` |
| `BRAVE_SEARCH_API_KEY` | For research mode | Live web search |
| `DOT_MAX_QUESTION_LENGTH` | No | Defaults to 1200 |

Never commit `.env.local` or expose API keys in client-side code.

## Research principles

1. Separate documented evidence from interpretation and hypothesis.
2. Do not invent quotations, studies, citations, authors, or URLs.
3. For current or factual claims, prefer retrieved sources and link them.
4. A source link is not proof that every generated claim is supported; review citations before publication.
5. State uncertainty and disagreement where relevant.
6. If retrieval is weak, say so instead of presenting speculation as fact.

## Suggested next engineering phases

1. Add a curated philosophical corpus and ingestion pipeline.
2. Add hybrid retrieval (keyword + vector) and reranking.
3. Add claim-to-source verification and source-quality scoring.
4. Add academic-source connectors and a transparent research log.
5. Add evaluation datasets for citation accuracy, relevance, and abstention.

## Deployment safety

Do not connect this repository to the current production THE DOT project until it has been tested and explicitly approved. This repository is designed to be created and tested independently first.

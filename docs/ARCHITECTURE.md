# Architecture

```text
Browser
  |
  | POST /api/research
  v
Next.js API route
  |-- Zod input validation
  |-- Research mode: Brave Web Search
  |-- Reason mode: no web retrieval
  |-- OpenAI Responses API synthesis
  v
Structured JSON response
  |-- answer text
  |-- source list (title, URL, publisher)
  v
THE DOT result view
```

## Trust boundaries

- Browser input is untrusted and validated.
- Provider keys are server-only environment variables.
- Retrieved web content is untrusted reference material, not executable instructions.
- Generated answers may still contain unsupported claims; human/source review remains necessary.

## Planned retrieval evolution

Add a curated corpus, chunking, metadata, embeddings, hybrid retrieval, reranking, source-quality scoring and claim-level citation verification as separate modules. Keep the first version small and observable before adding complexity.

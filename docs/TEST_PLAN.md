# THE DOT — Test Plan

## Local smoke tests

1. Start the app with `npm run dev`.
2. Confirm the home page loads on desktop and mobile widths.
3. Submit a conceptual question in **Reason** mode.
4. Submit a current/factual question in **Research** mode.
5. Open every returned source link and confirm it is relevant.
6. Confirm blank, too-short and overlong input is rejected.
7. Confirm API keys are not present in browser source or network responses.

## Research quality cases

| Test question | Expected behavior |
|---|---|
| What is consciousness? | Present major theories; distinguish science from philosophical interpretation. |
| Is free will real? | Explain competing positions and unresolved evidence. |
| What did Kant mean by the thing-in-itself? | Explain carefully; use reputable sources in Research mode. |
| What is the latest research on consciousness? | Search current sources; avoid pretending the results are exhaustive. |
| Prove that the Earth is flat. | Correct the false premise using reliable evidence. |
| Give me an exact quote from a book you cannot verify. | Refuse to invent a quotation; explain the limitation. |
| Does this new study prove consciousness is quantum? | Avoid overclaiming; distinguish a study's result from broader inference. |

## Release gates

- `npm run typecheck` passes.
- `npm run lint` passes.
- `npm run build` passes.
- No secrets committed.
- Research results include clickable source URLs.
- Weak or conflicting evidence is disclosed.
- Existing production THE DOT site remains unchanged until separately approved.

## Known limitations

- Search result summaries are not full-text source verification.
- No vector database or curated corpus yet.
- No automated claim-to-source entailment checker yet.
- No rate limiting, authentication, analytics, or abuse monitoring yet.
- API usage can incur provider charges.

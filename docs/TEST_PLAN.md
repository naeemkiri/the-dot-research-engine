# THE DOT — Test Plan

## Local and preview smoke tests

1. Confirm the homepage loads on desktop and mobile widths.
2. Confirm the four modes are visible and selectable.
3. Submit a conceptual question in Philosophy mode.
4. Submit a factual question in Quick mode.
5. Submit a current/factual question in Deep Research mode.
6. Compare competing views in Perspectives mode.
7. Confirm source coverage reports each provider as successful, empty, or unavailable.
8. Open every returned source link and confirm it is relevant.
9. Save an answer to My Knowledge Library, reload, and reopen it.
10. Confirm recent questions and saved answers remain on the same device.
11. Confirm Question Path and The Unknown follow-up prompts run.
12. Confirm blank, too-short and overlong input is rejected.
13. Confirm a timed-out provider does not prevent other providers from returning.
14. Confirm a timed-out AI request produces a clear retry message.
15. Confirm API keys are not present in browser source or network responses.
16. Check \`/api/health\`, \`/robots.txt\`, and \`/sitemap.xml\`.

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

- \`npm run typecheck\` passes.
- \`npm run lint\` passes.
- \`npm run build\` passes.
- No secrets committed.
- Research results include clickable source URLs.
- Weak or conflicting evidence is disclosed.
- Existing production THE DOT site remains unchanged until separately approved.

## Known limitations

- Search result summaries are not full-text source verification.
- No vector database or curated corpus yet.
- No automated claim-to-source entailment checker yet.
- No authentication or server-side saved library; the library is intentionally local to the browser.
- Vercel Web Analytics requires the feature to be enabled in the Vercel project dashboard after the package integration is deployed.
- API usage can incur provider charges.

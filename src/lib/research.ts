export type Mode = "quick" | "deep" | "perspective" | "philosophy";
export type Source = { title: string; url: string; publisher: string };
type ResearchSource = Source & { excerpt: string };

const CORE_PROMPT = `You are THE DOT, an independent search and philosophical research assistant.
Be clear, curious, precise and intellectually honest.
Distinguish documented evidence, reasoned interpretation and unproven hypotheses.
Never invent quotations, studies, authors, citations, source titles or URLs.
When research material is supplied, cite relevant items using their numbered labels [1], [2], etc. Do not cite a source for a claim it does not support.
A source may be incomplete or disagree with another source; explain meaningful limitations and disagreement.
Do not claim to have searched beyond the supplied research material.
If retrieval is weak or irrelevant, disclose that instead of presenting speculation as fact.`;

async function searchWikipedia(question: string): Promise<ResearchSource[]> {
  const params = new URLSearchParams({ action: "query", list: "search", srsearch: question, srlimit: "4", format: "json", origin: "*" });
  const response = await fetch(`https://en.wikipedia.org/w/api.php?${params}`, {
    headers: { "User-Agent": "TheDotResearchEngine/2.0 (philosophical research)" },
    cache: "no-store",
    signal: AbortSignal.timeout(8000)
  });
  if (!response.ok) return [];
  const data = await response.json();
  return (data.query?.search ?? []).map((item: { title: string; pageid: number; snippet: string }) => ({
    title: item.title,
    url: `https://en.wikipedia.org/?curid=${item.pageid}`,
    publisher: "Wikipedia",
    excerpt: item.snippet.replace(/<[^>]*>/g, " ")
  }));
}

async function searchCrossref(question: string): Promise<ResearchSource[]> {
  const params = new URLSearchParams({ "query.bibliographic": question, rows: "5", select: "title,author,publisher,URL,DOI,published,abstract" });
  const response = await fetch(`https://api.crossref.org/works?${params}`, {
    headers: { "User-Agent": "TheDotResearchEngine/2.0 (mailto:research@thedotsearch.vercel.app)" },
    cache: "no-store",
    signal: AbortSignal.timeout(8000)
  });
  if (!response.ok) return [];
  const data = await response.json();
  return (data.message?.items ?? [])
    .filter((item: { title?: string[]; URL?: string }) => item.title?.[0] && item.URL)
    .map((item: { title: string[]; URL: string; publisher?: string; author?: Array<{ family?: string; given?: string }>; abstract?: string }) => ({
      title: item.title[0],
      url: item.URL,
      publisher: item.publisher || "Crossref scholarly record",
      excerpt: [
        item.author?.slice(0, 4).map((author) => [author.given, author.family].filter(Boolean).join(" ")).join(", "),
        item.abstract?.replace(/<[^>]*>/g, " ").slice(0, 900)
      ].filter(Boolean).join(". ")
    }));
}

async function retrieveSources(question: string): Promise<ResearchSource[]> {
  const results = await Promise.allSettled([searchWikipedia(question), searchCrossref(question)]);
  const combined = results.flatMap((result) => result.status === "fulfilled" ? result.value : []);
  const unique = new Map<string, ResearchSource>();
  for (const source of combined) if (!unique.has(source.url)) unique.set(source.url, source);
  return [...unique.values()].slice(0, 8);
}

function modeInstructions(mode: Mode): string {
  switch (mode) {
    case "quick":
      return "Give a concise answer in about 3-5 short paragraphs. Lead with the direct answer, then add the most useful nuance. Cite retrieved sources inline.";
    case "perspective":
      return "Structure the response with clearly labeled sections: Perspective A, Perspective B, What each side gets right, Where they disagree, and What remains unresolved. Represent views fairly; do not manufacture a false balance. Cite supplied sources where relevant.";
    case "philosophy":
      return "Explore the question through careful conceptual reasoning. Define key terms, examine assumptions, consider at least two plausible positions, and identify what remains unresolved. Do not imply that external research was performed.";
    case "deep":
      return "Provide a thorough, structured investigation. Start with a direct answer, define key terms, discuss relevant evidence and interpretations, identify disagreement and uncertainty, and finish with useful open questions. Cite supplied sources inline.";
  }
}

export async function generateAnswer(question: string, mode: Mode): Promise<{ answer: string; sources: Source[] }> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY is not configured. Add it in the Vercel environment settings.");
  const model = process.env.GEMINI_MODEL || "gemini-3.8-flash";
  const researchSources = mode === "philosophy" ? [] : await retrieveSources(question);
  const selectedSources = mode === "quick" ? researchSources.slice(0, 4) : researchSources;
  const sourceContext = selectedSources.length
    ? selectedSources.map((source, index) => `[${index + 1}] ${source.title}\nPublisher: ${source.publisher}\nURL: ${source.url}\nMaterial: ${source.excerpt || "No abstract or excerpt supplied."}`).join("\n\n")
    : "No external source material was retrieved for this question.";
  const prompt = `${CORE_PROMPT}\n\nMode instructions: ${modeInstructions(mode)}\n\nUser question: ${question}\n\nRetrieved research material:\n${sourceContext}\n\nIf research sources are unavailable or irrelevant, say so plainly and answer only as a reasoned overview. Do not invent citations.`;

  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: CORE_PROMPT }] },
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.4, maxOutputTokens: mode === "quick" ? 900 : 2200 }
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(45000)
  });

  if (!response.ok) {
    const rawError = await response.text();
    let providerMessage = rawError;
    try { const parsed = JSON.parse(rawError); providerMessage = parsed.error?.message || parsed.message || rawError; } catch { /* keep raw provider message for logs */ }
    console.error("THE_DOT_GEMINI_ERROR", JSON.stringify({ status: response.status, message: providerMessage.slice(0, 1000) }));
    throw new Error(`Gemini request failed (${response.status}): ${providerMessage.slice(0, 500)}`);
  }

  const data = await response.json();
  const answer = (data.candidates?.[0]?.content?.parts ?? []).map((part: { text?: string }) => part.text ?? "").join("\n").trim();
  if (!answer) throw new Error("Gemini returned an empty answer.");
  return { answer, sources: selectedSources.map(({ title, url, publisher }) => ({ title, url, publisher })) };
}

export type Source = { title: string; url: string; publisher: string };

type ResearchSource = Source & { excerpt: string };

const SYSTEM_PROMPT = `You are THE DOT, an independent philosophical research assistant.
Investigate questions about consciousness, identity, existence, reality, knowledge, human nature, ethics, science and the universe.
Be clear, curious, precise and intellectually honest.
Distinguish established evidence, reasoned interpretation and unproven hypotheses.
Never invent quotations, studies, authors, citations, source titles or URLs.
When research material is supplied, cite relevant items using their numbered labels [1], [2], etc. Do not cite a source for a claim it does not support.
A source may be incomplete or disagree with another source; explain meaningful limitations and disagreement.
If the supplied research material is weak or irrelevant, say so clearly rather than pretending it proves something.
Do not claim to have searched beyond the supplied research material.
Answer the question directly, then develop the reasoning in coherent sections.`;

async function searchWikipedia(question: string): Promise<ResearchSource[]> {
  const params = new URLSearchParams({
    action: "query",
    list: "search",
    srsearch: question,
    srlimit: "4",
    format: "json",
    origin: "*"
  });
  const response = await fetch(`https://en.wikipedia.org/w/api.php?${params}`, {
    headers: { "User-Agent": "TheDotResearchEngine/1.0 (philosophical research)" },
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
  const params = new URLSearchParams({
    "query.bibliographic": question,
    rows: "5",
    select: "title,author,publisher,URL,DOI,published,abstract"
  });
  const response = await fetch(`https://api.crossref.org/works?${params}`, {
    headers: { "User-Agent": "TheDotResearchEngine/1.0 (mailto:research@thedotsearch.vercel.app)" },
    cache: "no-store",
    signal: AbortSignal.timeout(8000)
  });
  if (!response.ok) return [];
  const data = await response.json();
  return (data.message?.items ?? [])
    .filter((item: { title?: string[]; URL?: string }) => item.title?.[0] && item.URL)
    .map((item: {
      title: string[];
      URL: string;
      publisher?: string;
      author?: Array<{ family?: string; given?: string }>;
      abstract?: string;
    }) => ({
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
  const results = await Promise.allSettled([
    searchWikipedia(question),
    searchCrossref(question)
  ]);
  const combined = results.flatMap((result) => result.status === "fulfilled" ? result.value : []);
  const unique = new Map<string, ResearchSource>();
  for (const source of combined) {
    if (!unique.has(source.url)) unique.set(source.url, source);
  }
  return [...unique.values()].slice(0, 8);
}

export async function generateAnswer(
  question: string,
  mode: "research" | "reason"
): Promise<{ answer: string; sources: Source[] }> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY is not configured. Add a free Gemini API key in the Vercel environment settings.");

  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  const researchSources = mode === "research" ? await retrieveSources(question) : [];
  const sourceContext = researchSources.length
    ? researchSources.map((source, index) => `[${index + 1}] ${source.title}\nPublisher: ${source.publisher}\nURL: ${source.url}\nMaterial: ${source.excerpt || "No abstract or excerpt supplied."}`).join("\n\n")
    : "No external source material was retrieved for this question.";

  const prompt = `${SYSTEM_PROMPT}\n\nMode: ${mode}.\n\nUser question: ${question}\n\nRetrieved research material:\n${sourceContext}\n\nFor research mode, cite supplied sources inline as [1], [2], etc. If no useful sources were retrieved, explicitly disclose that and answer as a reasoned overview without pretending it is source-verified. For reason mode, answer from conceptual reasoning and do not add source citations.`;

  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": key
    },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.4, maxOutputTokens: 1800 }
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(20000)
  });

  if (!response.ok) {
    const rawError = await response.text();
    let providerMessage = rawError;
    try {
      const parsedError = JSON.parse(rawError);
      providerMessage = parsedError.error?.message || parsedError.message || rawError;
    } catch {
      // Keep the original response text for diagnostics.
    }
    console.error("THE_DOT_GEMINI_ERROR", JSON.stringify({
      status: response.status,
      statusText: response.statusText,
      message: providerMessage.slice(0, 1200)
    }));
    throw new Error(`Gemini request failed (${response.status}): ${providerMessage.slice(0, 500)}`);
  }

  const data = await response.json();
  const answer = (data.candidates?.[0]?.content?.parts ?? [])
    .map((part: { text?: string }) => part.text ?? "")
    .join("\n")
    .trim();

  if (!answer) throw new Error("Gemini returned an empty answer.");

  return {
    answer,
    sources: researchSources.map(({ title, url, publisher }) => ({ title, url, publisher }))
  };
}

export type Source = { title: string; url: string; publisher: string };

const SYSTEM_PROMPT = `You are THE DOT, an independent philosophical research assistant.
Investigate questions about consciousness, identity, existence, reality, knowledge, human nature, ethics, science and the universe.
Be clear, curious, precise and intellectually honest.
Distinguish established evidence, reasoned interpretation and unproven hypotheses.
Never invent quotations, studies, authors, citations, source titles or URLs.
When web search is enabled, cite sources using the citations supplied by the search tool. Do not fabricate references.
A source may be incomplete or disagree with another source; explain meaningful limitations and disagreement.
Do not claim to have searched when web search was not enabled.
Do not claim certainty where the question remains contested.
Answer the question directly, then develop the reasoning in coherent sections.`;

type OutputContent = {
  type?: string;
  text?: string;
  annotations?: Array<{
    type?: string;
    url?: string;
    title?: string;
  }>;
};

export async function generateAnswer(
  question: string,
  mode: "research" | "reason"
): Promise<{ answer: string; sources: Source[] }> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new Error("OPENAI_API_KEY is not configured.");

  const model = process.env.OPENAI_MODEL || "gpt-5-mini";
  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${key}`
    },
    body: JSON.stringify({
      model,
      ...(mode === "research"
        ? {
            tools: [{ type: "web_search", search_context_size: "medium" }],
            tool_choice: "required",
            reasoning: { effort: "medium" }
          }
        : {}),
      input: `${SYSTEM_PROMPT}\n\nMode: ${mode}.\n\nUser question: ${question}`,
      max_output_tokens: 1400
    }),
    cache: "no-store"
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`AI request failed (${response.status}): ${body.slice(0, 240)}`);
  }

  const data = await response.json();
  const content = (data.output ?? [])
    .filter((item: { type?: string }) => item.type === "message")
    .flatMap((item: { content?: OutputContent[] }) => item.content ?? [])
    .filter((part: OutputContent) => part.type === "output_text");

  const answer = content
    .map((part: OutputContent) => part.text ?? "")
    .join("\n")
    .trim();

  if (!answer) throw new Error("The AI returned an empty answer.");

  const sourceMap = new Map<string, Source>();
  for (const part of content as OutputContent[]) {
    for (const annotation of part.annotations ?? []) {
      if (annotation.type !== "url_citation" || !annotation.url) continue;
      try {
        const url = new URL(annotation.url);
        sourceMap.set(annotation.url, {
          title: annotation.title || url.hostname,
          url: annotation.url,
          publisher: url.hostname.replace(/^www\./, "")
        });
      } catch {
        // Ignore malformed citation URLs rather than showing unsafe links.
      }
    }
  }

  return { answer, sources: [...sourceMap.values()] };
}

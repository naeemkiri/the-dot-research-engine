"use client";

import { FormEvent, useState } from "react";

type Source = { title: string; url: string; publisher: string };
type Result = { answer: string; sources: Source[]; mode: string };

const prompts = [
  "What is consciousness?",
  "Is the self an illusion?",
  "Can truth exist without perspective?",
  "What makes a life meaningful?"
];

export default function Home() {
  const [question, setQuestion] = useState("");
  const [mode, setMode] = useState<"research" | "reason">("research");
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!question.trim() || loading) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const response = await fetch("/api/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: question.trim(), mode })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Research request failed.");
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="shell">
      <div className="topline"><span className="mark">●</span><span>THE DOT</span><span className="topnote">INDEPENDENT PHILOSOPHICAL RESEARCH</span></div>
      <section className="hero">
        <p className="eyebrow">A SPACE FOR DEEPER QUESTIONS</p>
        <h1>Question.<br /><em>Explore.</em> Understand.</h1>
        <p className="intro">A search engine for ideas, existence, consciousness, and the questions beneath every answer.</p>
        <form className="search" onSubmit={submit}>
          <label className="sr-only" htmlFor="question">Ask THE DOT</label>
          <input id="question" value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="What are you trying to understand?" maxLength={1200} />
          <button type="submit" disabled={loading || !question.trim()} aria-label="Search">{loading ? "…" : "→"}</button>
        </form>
        <div className="controls">
          <div className="mode" role="group" aria-label="Answer mode">
            <button type="button" className={mode === "research" ? "selected" : ""} onClick={() => setMode("research")}>Research</button>
            <button type="button" className={mode === "reason" ? "selected" : ""} onClick={() => setMode("reason")}>Reason</button>
          </div>
          <span>{mode === "research" ? "Search scholarly records and reference sources" : "Explore the idea through reasoning"}</span>
        </div>
        {!result && !error && <div className="suggestions"><span>EXPLORE</span>{prompts.map((p) => <button key={p} onClick={() => setQuestion(p)}>{p}</button>)}</div>}
        {error && <p className="error" role="alert">{error}</p>}
        {result && <article className="result">
          <div className="result-head"><span>THE DOT RESPONSE</span><span>{result.mode.toUpperCase()}</span></div>
          <div className="answer">{result.answer}</div>
          {result.sources.length > 0 && <div className="sources"><h2>Sources</h2>{result.sources.map((s, i) => <a key={`${s.url}-${i}`} href={s.url} target="_blank" rel="noreferrer"><span>{s.title}</span><small>{s.publisher}</small><b>↗</b></a>)}</div>}
          <p className="disclaimer">Sources are starting points for investigation. Review them directly; a link alone does not verify every claim.</p>
        </article>}
      </section>
      <footer><span>Created by Naeem Zulfiqar Ali</span><span>QUESTION EVERYTHING. UNDERSTAND MORE.</span></footer>
    </main>
  );
}

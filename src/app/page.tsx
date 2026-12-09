"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";

type Mode = "quick" | "deep" | "perspective" | "philosophy";
type Source = { title: string; url: string; publisher: string };
type Result = { answer: string; sources: Source[]; mode: Mode };
type HistoryItem = { question: string; mode: Mode; at: number };

const prompts = [
  "What is consciousness?",
  "Is the self an illusion?",
  "Can truth exist without perspective?",
  "What makes a life meaningful?",
  "Does technology change what it means to be human?",
  "Can science explain subjective experience?"
];

const modes: { id: Mode; label: string; description: string }[] = [
  { id: "quick", label: "Quick", description: "A concise, direct starting point." },
  { id: "deep", label: "Deep Research", description: "A fuller exploration with retrieved references." },
  { id: "perspective", label: "Perspectives", description: "Compare competing viewpoints and their assumptions." },
  { id: "philosophy", label: "Philosophy", description: "Reason through the idea without claiming a web search." }
];

const followUps = [
  "Explain this in simpler terms.",
  "What are the strongest objections?",
  "Show me a different perspective.",
  "What remains uncertain?"
];

export default function Home() {
  const [question, setQuestion] = useState("");
  const [mode, setMode] = useState<Mode>("deep");
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [historyReady, setHistoryReady] = useState(false);
  const [copied, setCopied] = useState(false);

  const dailyPrompt = useMemo(() => prompts[(new Date().getUTCDate() + new Date().getUTCMonth()) % prompts.length], []);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("the-dot-search-history");
      if (saved) setHistory(JSON.parse(saved).slice(0, 8));
    } catch {
      setHistory([]);
    } finally {
      setHistoryReady(true);
    }
  }, []);

  useEffect(() => {
    if (!historyReady) return;
    try {
      window.localStorage.setItem("the-dot-search-history", JSON.stringify(history.slice(0, 8)));
    } catch {
      // Search still works when browser storage is unavailable.
    }
  }, [history, historyReady]);

  async function runSearch(nextQuestion = question, nextMode = mode) {
    const clean = nextQuestion.trim();
    if (clean.length < 3 || loading) return;
    setQuestion(clean);
    setMode(nextMode);
    setLoading(true);
    setError("");
    setResult(null);
    setCopied(false);
    try {
      const response = await fetch("/api/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: clean, mode: nextMode })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "THE DOT could not complete this request.");
      setResult({ ...data, mode: nextMode });
      setHistory((items) => [{ question: clean, mode: nextMode, at: Date.now() }, ...items.filter((item) => item.question !== clean)].slice(0, 8));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void runSearch();
  }

  function askFollowUp(prompt: string) {
    const followUp = `${prompt} In relation to: ${question}`;
    void runSearch(followUp, mode === "quick" ? "deep" : mode);
  }

  async function copyAnswer() {
    if (!result) return;
    const text = `${question}\n\n${result.answer}\n\nSources:\n${result.sources.map((s) => `${s.title} — ${s.url}`).join("\n")}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setError("Copy is not available in this browser. You can select and copy the answer manually.");
    }
  }

  return (
    <main className="shell">
      <header className="topline">
        <Link className="brand" href="/" aria-label="THE DOT home"><span className="mark">●</span><span>THE DOT</span></Link>
        <span className="topnote">AN INDEPENDENT SEARCH & THINKING SPACE</span>
      </header>

      <section className="hero">
        <p className="eyebrow">SEARCH BEYOND THE OBVIOUS</p>
        <h1>Question.<br /><em>Explore.</em> Understand.</h1>
        <p className="intro">Not just answers. A place to investigate ideas, examine evidence, and see a question from more than one side.</p>

        <form className="search" onSubmit={submit}>
          <label className="sr-only" htmlFor="question">Ask THE DOT</label>
          <input id="question" value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="What are you trying to understand?" maxLength={1200} />
          <button type="submit" disabled={loading || question.trim().length < 3} aria-label="Search">{loading ? <span className="spinner" /> : "→"}</button>
        </form>

        <div className="mode-grid" role="group" aria-label="Choose a search mode">
          {modes.map((item) => (
            <button key={item.id} type="button" className={mode === item.id ? "mode-card selected" : "mode-card"} onClick={() => setMode(item.id)} aria-pressed={mode === item.id}>
              <span>{item.label}</span><small>{item.description}</small>
            </button>
          ))}
        </div>

        {!result && !error && !loading && (
          <div className="discovery">
            <div className="section-kicker">TODAY&apos;S DOT <span>·</span> A QUESTION TO EXPLORE</div>
            <button className="daily-prompt" onClick={() => setQuestion(dailyPrompt)}>{dailyPrompt}<span>↗</span></button>
            <div className="suggestions"><span>START WITH AN IDEA</span>{prompts.slice(0, 4).map((p) => <button key={p} type="button" onClick={() => setQuestion(p)}>{p}</button>)}</div>
          </div>
        )}

        {loading && <div className="loading-state"><span className="spinner dark" /> Thinking through your question…</div>}
        {error && <p className="error" role="alert">{error}</p>}

        {result && (
          <article className="result" aria-live="polite">
            <div className="result-head"><span>THE DOT RESPONSE</span><span>{modes.find((m) => m.id === result.mode)?.label.toUpperCase()}</span></div>
            <h2 className="result-question">{question}</h2>
            <div className="answer">{result.answer}</div>
            <div className="result-actions"><button type="button" onClick={() => void copyAnswer()}>{copied ? "Copied" : "Copy answer ↗"}</button><button type="button" onClick={() => { setResult(null); setQuestion(""); }}>New question +</button></div>
            {result.sources.length > 0 ? (
              <div className="sources">
                <h2>References to explore</h2>
                <p className="source-note">These records informed the response. Open them to review the original material.</p>
                {result.sources.map((s, i) => <a key={`${s.url}-${i}`} href={s.url} target="_blank" rel="noreferrer"><span>{s.title}</span><small>{s.publisher}</small><b>↗</b></a>)}
              </div>
            ) : <p className="disclaimer">This response is based on conceptual reasoning, not a live source search.</p>}
            <div className="followups"><h2>KEEP EXPLORING</h2><div>{followUps.map((p) => <button type="button" key={p} onClick={() => askFollowUp(p)}>{p} ↗</button>)}</div></div>
            <p className="disclaimer">THE DOT can make mistakes. Treat references as starting points, check original sources, and distinguish evidence from interpretation.</p>
          </article>
        )}

        {history.length > 0 && !loading && (
          <section className="history">
            <div className="history-heading"><span>RECENT QUESTIONS</span><button type="button" onClick={() => setHistory([])}>Clear history</button></div>
            {history.slice(0, 5).map((item) => <button className="history-item" key={item.at} onClick={() => { setMode(item.mode); setQuestion(item.question); void runSearch(item.question, item.mode); }}><span>{item.question}</span><small>{modes.find((m) => m.id === item.mode)?.label}</small></button>)}
          </section>
        )}
      </section>

      <footer><span>Created by Naeem Zulfiqar Ali</span><span>THINK DEEPER. QUESTION MORE. FIND YOUR DOT.</span></footer>
    </main>
  );
}

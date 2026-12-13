"use client";

import Link from "next/link";
import { AnswerMarkdown } from "@/components/answer-markdown";
import { FormEvent, useEffect, useMemo, useState } from "react";

type Mode = "quick" | "deep" | "perspective" | "philosophy";
type Source = { title: string; url: string; publisher: string };
type ProviderReport = { name: string; status: "ok" | "empty" | "unavailable"; count: number };
type ResearchStatus = { searched: boolean; sourceCount: number; providers: ProviderReport[] };
type Result = { answer: string; sources: Source[]; mode: Mode; researchStatus?: ResearchStatus };
type HistoryItem = { question: string; mode: Mode; at: number };
type SavedItem = { question: string; answer: string; sources: Source[]; mode: Mode; at: number };

const prompts = [
  "What is consciousness, and why does it matter?",
  "Is the self an illusion or an evolving story?",
  "Can truth exist without perspective?",
  "What makes a life meaningful?",
  "Does technology change what it means to be human?",
  "Can science explain subjective experience?",
  "How do our beliefs shape what we notice?",
  "Can artificial intelligence ever understand meaning?",
  "What is the difference between knowledge and wisdom?",
  "Does freedom require responsibility?",
  "How does memory shape personal identity?",
  "Can progress exist without a cost?",
  "What makes an argument genuinely convincing?",
  "Is certainty ever possible?",
  "How should society balance privacy and security?",
  "Can empathy change the course of history?",
  "What do we owe future generations?",
  "Does language limit the way we think?",
  "When does convenience make life worse?",
  "Can creativity be taught?",
  "What is the relationship between power and truth?",
  "How do algorithms influence human choice?",
  "Is equality the same as fairness?",
  "What can silence teach us?",
  "Can a society thrive without trust?",
  "How should we measure a meaningful success?",
  "What makes a source trustworthy?",
  "Are humans becoming more connected or more isolated?",
  "Can science and philosophy answer different parts of the same question?",
  "What does it mean to live well?"
];

const modes: { id: Mode; label: string; description: string }[] = [
  { id: "quick", label: "Quick", description: "A concise, direct starting point." },
  { id: "deep", label: "Deep Research", description: "A fuller exploration with retrieved references." },
  { id: "perspective", label: "Evidence & Perspectives", description: "Separate evidence, competing views and what remains unknown." },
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
  const [validation, setValidation] = useState("");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [saved, setSaved] = useState<SavedItem[]>([]);
  const [historyReady, setHistoryReady] = useState(false);
  const [copied, setCopied] = useState(false);
  const [savedCurrent, setSavedCurrent] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [dailyDate, setDailyDate] = useState(() => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Karachi" }).format(new Date()));

  const dailyPrompt = useMemo(() => {
    const [year, month, day] = dailyDate.split("-").map(Number);
    const dayNumber = Math.floor(Date.UTC(year, month - 1, day) / 86400000);
    return prompts[dayNumber % prompts.length];
  }, [dailyDate]);
  const questionPath = useMemo(() => [
    "What assumptions shape " + question.trim().replace(/[?!.]+$/, "") + "?",
    "What evidence would strengthen or challenge this idea?",
    "How does this question connect to a wider human problem?"
  ], [question]);
  const unknownPrompts = useMemo(() => [
    "What remains unknown about " + question.trim().replace(/[?!.]+$/, "") + "?",
    "What discovery could change our understanding of this question?"
  ], [question]);

  useEffect(() => {
    const refreshDailyPrompt = () => {
      setDailyDate(new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Karachi" }).format(new Date()));
    };
    const interval = window.setInterval(refreshDailyPrompt, 60_000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    try {
      const storedTheme = window.localStorage.getItem("the-dot-theme");
      if (storedTheme === "dark" || storedTheme === "light") setTheme(storedTheme);
      const savedHistory = window.localStorage.getItem("the-dot-search-history");
      const savedLibrary = window.localStorage.getItem("the-dot-knowledge-library");
      if (savedHistory) setHistory(JSON.parse(savedHistory).slice(0, 8));
      if (savedLibrary) setSaved(JSON.parse(savedLibrary).slice(0, 30));
    } catch {
      setHistory([]);
      setSaved([]);
    } finally {
      setHistoryReady(true);
    }
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { window.localStorage.setItem("the-dot-theme", theme); } catch { /* Theme still applies for this session. */ }
  }, [theme]);

  useEffect(() => {
    if (!historyReady) return;
    try {
      window.localStorage.setItem("the-dot-search-history", JSON.stringify(history.slice(0, 8)));
      window.localStorage.setItem("the-dot-knowledge-library", JSON.stringify(saved.slice(0, 30)));
    } catch {
      // Search and saving remain available for the current session if storage is full or disabled.
    }
  }, [history, saved, historyReady]);

  async function runSearch(nextQuestion = question, nextMode = mode) {
    const clean = nextQuestion.trim();
    if (clean.length < 3) { setValidation("Please enter at least 3 characters to search."); return; }
    if (loading) return;
    setValidation("");
    setQuestion(clean);
    setMode(nextMode);
    setLoading(true);
    setError("");
    setResult(null);
    setCopied(false);
    setSavedCurrent(false);
    try {
      const response = await fetch("/api/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: clean, mode: nextMode })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "THE DOT Search could not complete this request.");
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
    if (question.trim().length < 3) { setValidation("Please enter at least 3 characters to search."); return; }
    setValidation("");
    void runSearch();
  }

  function askFollowUp(prompt: string) {
    const followUp = prompt + " In relation to: " + question;
    void runSearch(followUp, mode === "quick" ? "deep" : mode);
  }

  async function copyAnswer() {
    if (!result) return;
    const text = question + "\n\n" + result.answer + "\n\nSources:\n" + result.sources.map((s) => s.title + " — " + s.url).join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setError("Copy is not available in this browser. You can select and copy the answer manually.");
    }
  }

  function getAnswerShareText() {
    if (!result) return "";
    const references = result.sources.length
      ? "\\n\\nReferences:\\n" + result.sources.map((source) => source.title + " — " + source.url).join("\\n")
      : "";
    return question + "\\n\\n" + result.answer + references + "\\n\\nExplore more with THE DOT Search: " + window.location.origin;
  }

  async function shareAnswer() {
    if (!result) return;
    const shareText = getAnswerShareText();
    try {
      if (navigator.share) {
        await navigator.share({ title: "THE DOT Search — " + question, text: shareText, url: window.location.origin });
      } else {
        await navigator.clipboard.writeText(shareText);
        setCopied(true);
      }
    } catch (err) {
      if (err instanceof Error && err.name !== "AbortError") {
        try {
          await navigator.clipboard.writeText(shareText);
          setCopied(true);
        } catch {
          setError("Sharing is not available in this browser. You can copy the answer instead.");
        }
      }
    }
  }

  function saveToLibrary() {
    if (!result) return;
    const item: SavedItem = { question, answer: result.answer, sources: result.sources, mode: result.mode, at: Date.now() };
    const next = [item, ...saved.filter((entry) => entry.question !== question)].slice(0, 30);
    setSaved(next);
    setSavedCurrent(true);
  }

  async function shareSite() {
    const shareData = { title: "THE DOT Search", text: "Explore ideas, investigate evidence, and think beyond the obvious.", url: window.location.origin };
    try {
      if (navigator.share) await navigator.share(shareData);
      else {
        await navigator.clipboard.writeText(shareData.url);
        setCopied(true);
      }
    } catch (err) {
      if (err instanceof Error && err.name !== "AbortError") setError("Sharing is not available here. Copy the website link to share it.");
    }
  }

  function openSaved(item: SavedItem) {
    setQuestion(item.question);
    setMode(item.mode);
    setResult({ answer: item.answer, sources: item.sources, mode: item.mode });
    setError("");
    setSavedCurrent(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <main className="shell" data-theme={theme}>
      <a className="skip-link" href="#main-content">Skip to search</a>
      <header className="topline">
        <Link className="brand" href="/" aria-label="THE DOT Search home"><span className="mark">●</span><span>THE DOT Search</span></Link>
        <div className="top-actions"><span className="topnote">AN INDEPENDENT SEARCH & THINKING SPACE</span><button className="theme-toggle" type="button" onClick={() => setTheme((current) => current === "light" ? "dark" : "light")} aria-label={"Switch to " + (theme === "light" ? "dark" : "light") + " theme"}><span aria-hidden="true">{theme === "light" ? "◐" : "☼"}</span>{theme === "light" ? "DARK" : "LIGHT"}</button></div>
      </header>

      <section className="hero" id="main-content">
        <p className="eyebrow">SEARCH BEYOND THE OBVIOUS</p>
        <h1>Question.<br /><em>Explore.</em> Understand.</h1>
        <p className="intro">Not just answers. A place to investigate ideas, examine evidence, and see a question from more than one side.</p>

        <form className="search" onSubmit={submit}>
          <label className="sr-only" htmlFor="question">Ask THE DOT Search</label>
          <input id="question" value={question} onChange={(e) => { setQuestion(e.target.value); if (e.target.value.trim().length >= 3) setValidation(""); }} placeholder="What are you trying to understand?" maxLength={1200} aria-invalid={Boolean(validation)} aria-describedby={validation ? "search-validation" : undefined} />
          <button type="submit" disabled={loading} aria-label="Search">{loading ? <span className="spinner" /> : "→"}</button>
        </form>
        {validation && <p className="input-validation" id="search-validation" role="alert">{validation}</p>}

        <div className="mode-grid" role="group" aria-label="Choose a search mode">
          {modes.map((item) => (
            <button key={item.id} type="button" className={mode === item.id ? "mode-card selected" : "mode-card"} onClick={() => setMode(item.id)} aria-pressed={mode === item.id}>
              <span>{item.label}</span><small>{item.description}</small>
            </button>
          ))}
        </div>

        {!result && !error && !loading && (
          <div className="discovery">
            <div className="section-kicker">TODAY&apos;S DOT SEARCH <span>·</span> A QUESTION TO EXPLORE</div>
            <button className="daily-prompt" onClick={() => setQuestion(dailyPrompt)}>{dailyPrompt}<span>↗</span></button>
            <div className="suggestions"><span>START WITH AN IDEA</span>{prompts.slice(0, 4).map((p) => <button key={p} type="button" onClick={() => setQuestion(p)}>{p}</button>)}</div>
          </div>
        )}

        {loading && <div className="loading-state"><span className="spinner dark" /> Thinking through your question…</div>}
        {error && <div className="error" role="alert"><strong>We hit a pause.</strong><p>{error}</p><button type="button" onClick={() => void runSearch(question, mode)}>Try again ↗</button></div>}

        {result && (
          <article className="result" aria-live="polite">
            <div className="result-head"><span>THE DOT Search RESPONSE</span><span>{modes.find((m) => m.id === result.mode)?.label.toUpperCase()}</span></div>
            <h2 className="result-question">{question}</h2>
            <div className="evidence-intro"><strong>EVIDENCE &amp; PERSPECTIVES</strong><span>Look for what is established, what sources support, where interpretations differ, and what remains uncertain.</span></div>
            <AnswerMarkdown content={result.answer} />
            <div className="result-actions">
              <button type="button" onClick={() => void copyAnswer()}>{copied ? "Copied" : "Copy answer ↗"}</button>
              <button type="button" onClick={saveToLibrary}>{savedCurrent ? "Saved to library ✓" : "Save to library +"}</button>
              <button type="button" onClick={() => { setResult(null); setQuestion(""); }}>New question +</button>
            </div>
            <section className="answer-share" aria-label="Share this answer">
              <div className="answer-share-heading">
                <strong>SHARE THIS ANSWER</strong>
                <span>Send this question, response and references to others.</span>
              </div>
              <button className="answer-share-main" type="button" onClick={() => void shareAnswer()}>↗ Share answer</button>
              <div className="answer-share-socials">
                <a href={"https://wa.me/?text=" + encodeURIComponent(getAnswerShareText())} target="_blank" rel="noreferrer">WhatsApp</a>
                <a href={"https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(window.location.origin)} target="_blank" rel="noreferrer">Facebook</a>
                <a href={"https://www.linkedin.com/sharing/share-offsite/?url=" + encodeURIComponent(window.location.origin)} target="_blank" rel="noreferrer">LinkedIn</a>
                <a href={"https://twitter.com/intent/tweet?text=" + encodeURIComponent(question + " — Explore with THE DOT Search") + "&url=" + encodeURIComponent(window.location.origin)} target="_blank" rel="noreferrer">X</a>
              </div>
            </section>

            {result.researchStatus?.searched && (
              <section className="coverage" aria-label="Research source coverage">
                <div className="coverage-heading"><strong>RESEARCH COVERAGE</strong><span>{result.researchStatus.sourceCount} references retrieved</span></div>
                <div className="provider-list">
                  {result.researchStatus.providers.map((provider) => (
                    <span className={"provider-pill " + provider.status} key={provider.name}>
                      <i />{provider.name}{provider.status === "ok" ? " · " + provider.count : provider.status === "empty" ? " · no results" : " · unavailable"}
                    </span>
                  ))}
                </div>
                <p>Source availability can vary. References are starting points, not proof that every generated claim is supported.</p>
              </section>
            )}

            {result.sources.length > 0 ? (
              <div className="sources">
                <h2>References to explore</h2>
                <p className="source-note">These records informed the response. Open them to review the original material.</p>
                {result.sources.map((s, i) => <a key={s.url + "-" + i} href={s.url} target="_blank" rel="noreferrer"><span>{s.title}</span><small>{s.publisher}</small><b>↗</b></a>)}
              </div>
            ) : <p className="disclaimer">This response is based on conceptual reasoning, not a live source search.</p>}

            <section className="exploration-grid">
              <div className="exploration-card">
                <div className="section-kicker">01 · QUESTION PATH</div>
                <h2>Follow the thread.</h2>
                <p>Move from an answer to the assumptions, evidence and connected ideas beneath it.</p>
                {questionPath.map((prompt) => <button type="button" key={prompt} onClick={() => askFollowUp(prompt)}>{prompt} ↗</button>)}
              </div>
              <div className="exploration-card unknown-card">
                <div className="section-kicker">02 · THE UNKNOWN</div>
                <h2>Look at the edges.</h2>
                <p>Explore what is unresolved, what is missing and what could change our understanding.</p>
                {unknownPrompts.map((prompt) => <button type="button" key={prompt} onClick={() => askFollowUp(prompt)}>{prompt} ↗</button>)}
              </div>
            </section>

            <div className="followups"><h2>KEEP EXPLORING</h2><div>{followUps.map((p) => <button type="button" key={p} onClick={() => askFollowUp(p)}>{p} ↗</button>)}</div></div>
            <p className="disclaimer">THE DOT Search can make mistakes. Check original sources, and distinguish evidence from interpretation.</p>
          </article>
        )}

        {history.length > 0 && !loading && (
          <section className="history">
            <div className="history-heading"><span>RECENT QUESTIONS</span><button type="button" onClick={() => setHistory([])}>Clear history</button></div>
            {history.slice(0, 5).map((item) => <button className="history-item" key={item.at} onClick={() => { setMode(item.mode); setQuestion(item.question); void runSearch(item.question, item.mode); }}><span>{item.question}</span><small>{modes.find((m) => m.id === item.mode)?.label}</small></button>)}
          </section>
        )}

        {saved.length > 0 && !loading && (
          <section className="library">
            <div className="history-heading"><span>MY KNOWLEDGE LIBRARY · {saved.length}/30</span><button type="button" onClick={() => setSaved([])}>Clear library</button></div>
            <p className="library-note">Saved on this device only. No account or server-side reading history is created.</p>
            {saved.slice(0, 6).map((item) => <div className="library-item" key={item.at}>
              <button type="button" className="library-open" onClick={() => openSaved(item)}><span>{item.question}</span><small>{modes.find((m) => m.id === item.mode)?.label} · {new Date(item.at).toLocaleDateString()}</small></button>
              <button type="button" className="library-remove" aria-label={"Remove " + item.question} onClick={() => setSaved((items) => items.filter((entry) => entry.at !== item.at))}>×</button>
            </div>)}
          </section>
        )}
      </section>

      <footer className="site-footer">
        <section className="social-share" aria-label="Social links and sharing">
          <div className="social-follow" aria-label="Follow ITZKEYDE">
            <a className="social-icon" href="https://www.instagram.com/itzkeyde/" target="_blank" rel="noreferrer" aria-label="ITZKEYDE on Instagram" title="Instagram"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="2"/><circle cx="17.5" cy="6.7" r="1.2"/></svg></a>
            <a className="social-icon" href="https://www.facebook.com/itzkeyde" target="_blank" rel="noreferrer" aria-label="ITZKEYDE on Facebook" title="Facebook"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 21v-8h2.7l.4-3.1h-3.1v-2c0-.9.3-1.5 1.6-1.5h1.7V3.6c-.3 0-1.3-.1-2.4-.1-2.4 0-4.1 1.5-4.1 4.2v2.3H7.6V13h2.7v8z"/></svg></a>
            <a className="social-icon" href="https://www.youtube.com/@itzkeyde" target="_blank" rel="noreferrer" aria-label="ITZKEYDE on YouTube" title="YouTube"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12 31 31 0 0 0 1 16.8a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8ZM9.5 15.5v-7l6 3.5z"/></svg></a>
            <a className="social-icon" href="https://www.linkedin.com/in/itskeyde/" target="_blank" rel="noreferrer" aria-label="ITZKEYDE on LinkedIn" title="LinkedIn"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.2 8.5a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6ZM3.7 10h3v10h-3zM9 10h2.9v1.4h.1a3.2 3.2 0 0 1 2.9-1.6c3.1 0 3.7 2 3.7 4.6V20h-3v-5c0-1.2 0-2.7-1.7-2.7s-2 1.3-2 2.6V20H9z"/></svg></a>
          </div>
          <div className="social-actions" aria-label="Share THE DOT Search">
            <button className="social-icon" type="button" onClick={() => void shareSite()} aria-label="Share THE DOT Search" title="Share THE DOT"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3" fill="none" stroke="currentColor" strokeWidth="2"/><circle cx="6" cy="12" r="3" fill="none" stroke="currentColor" strokeWidth="2"/><circle cx="18" cy="19" r="3" fill="none" stroke="currentColor" strokeWidth="2"/><path d="m8.6 10.6 6.8-4M8.6 13.4l6.8 4" fill="none" stroke="currentColor" strokeWidth="2"/></svg></button>
          </div>
        </section>
        <div className="footer-bottom"><span>Venture of ITZKEYDE</span><span>THINK DEEPER. QUESTION MORE. FIND YOUR DOT.</span></div>
      </footer>
    </main>
  );
}

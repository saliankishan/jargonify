"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  ArrowDown, ArrowDownLeft, ArrowRight, BookOpen, Check, ChevronDown, Copy,
  CornerDownLeft, FileText, History, LoaderCircle, RotateCcw, Trash2, X
} from "lucide-react";
import { DOMAINS, type Conversion, type Domain, type Verbosity } from "@/lib/types";

const STORAGE_KEY = "jargonify-history-v1";
const PRESETS = [
  ["Coffee", "I need a coffee"],
  ["Homework", "My dog ate my homework"],
  ["Anime", "I am watching anime"],
  ["Sleep", "I am going to sleep"]
];
const LEVELS = ["Professional", "Over-engineered", "Absurd"] as const;
type Entry = Conversion & { mode?: "ai" | "demo" };

function Mark() {
  return <span className="mark" aria-hidden="true">J<span>.</span></span>;
}

export default function Home() {
  const [input, setInput] = useState("");
  const [domain, setDomain] = useState<Domain>("software");
  const [verbosity, setVerbosity] = useState<Verbosity>(2);
  const [result, setResult] = useState<Entry | null>(null);
  const [history, setHistory] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");
  const [historyMessage, setHistoryMessage] = useState("");
  const editor = useRef<HTMLTextAreaElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const outputHeading = useRef<HTMLHeadingElement>(null);
  const copyTimer = useRef<number | undefined>(undefined);
  const requestActive = useRef(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      if (Array.isArray(saved)) {
        setHistory(saved.filter((item) => item && typeof item.input === "string" &&
          typeof item.output === "string" && typeof item.id === "string" &&
          Number.isFinite(new Date(item.createdAt).getTime()) &&
          DOMAINS.some((d) => d.id === item.domain) && [1, 2, 3].includes(item.verbosity)).slice(0, 5));
      }
    } catch { /* The editor also works without browser storage. */ }
    return () => window.clearTimeout(copyTimer.current);
  }, []);

  function saveHistory(items: Entry[]) {
    setHistory(items);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      const message = "Browser storage is unavailable. History changes will last for this visit.";
      if (dialog.current?.open) setHistoryMessage(message);
      else setError(message);
    }
  }

  function selectExample(value: string) {
    setInput(value);
    setError("");
    editor.current?.focus();
  }

  async function translate(event?: FormEvent) {
    event?.preventDefault();
    if (!input.trim() || requestActive.current) return;
    requestActive.current = true;
    setLoading(true);
    setError("");
    setCopied("");
    try {
      const response = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input: input.trim(), domain, verbosity })
      });
      const data = await response.json();
      if (!response.ok || !data.output) throw new Error(data.error || "Translation failed. Please try again.");
      const entry: Entry = {
        id: crypto.randomUUID(), input: input.trim(), output: data.output,
        domain, verbosity, createdAt: Date.now(), mode: data.mode === "ai" ? "ai" : "demo"
      };
      setResult(entry);
      saveHistory([entry, ...history].slice(0, 5));
      if (window.matchMedia("(max-width: 720px)").matches && !dialog.current?.open) {
        outputHeading.current?.focus();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Translation failed. Please try again.");
    } finally {
      requestActive.current = false;
      setLoading(false);
    }
  }

  async function copy(entry: Entry) {
    try {
      await navigator.clipboard.writeText(entry.output);
      setCopied(entry.id);
      window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopied(""), 1800);
    } catch {
      const message = "Clipboard access is blocked. Select the translation and copy it manually.";
      if (dialog.current?.open) setHistoryMessage(message);
      else setError(message);
    }
  }

  function restore(entry: Entry) {
    setInput(entry.input);
    setDomain(entry.domain);
    setVerbosity(entry.verbosity);
    setResult(entry);
    setCopied("");
    setError("");
    dialog.current?.close();
    editor.current?.focus();
  }

  const words = input.trim() ? input.trim().split(/\s+/).length : 0;

  return (
    <div id="top">
      <a className="skip" href="#studio">Skip to translator</a>
      <header className="masthead">
        <div className="container nav">
          <a className="brand" href="#top" aria-label="Jargonify home"><Mark />Jargonify</a>
          <button className="history-trigger" onClick={() => { setHistoryMessage(""); dialog.current?.showModal(); }}>
            <History size={16} /> History <span>{history.length}</span>
          </button>
        </div>
      </header>

      <main className="container">
        <section className="hero" aria-labelledby="headline">
          <div className="intro">
            <h1 id="headline">Say it the<br /><em>complicated</em> way.</h1>
            <p>Turn everyday thoughts into gloriously over-engineered prose. Pick a field and decide how far to take it.</p>
          </div>
          <figure className="specimen" aria-label="Example translation">
            <div className="sample-sheet">
              <div className="sample-origin"><span className="small-label">Plain English</span><span>“I need a coffee.”</span></div>
              <div className="sample-rule"><ArrowDown size={13} /></div>
              <span className="small-label">In corporate</span>
              <blockquote>“I require a strategic infusion of liquid productivity.”</blockquote>
              <button className="sample-use" disabled={loading} onClick={() => { setDomain("corporate"); selectExample(PRESETS[0][1]); }}>Try this sentence <ArrowDownLeft size={13} /></button>
            </div>
          </figure>
        </section>

        <section id="studio" aria-labelledby="studio-title">
          <div className="section-heading"><BookOpen size={20}/><h2 id="studio-title">Translation studio</h2></div>
          <form onSubmit={translate} className="workbench">
            <div className="settings">
              <div className="field">
                <label className="small-label" htmlFor="domain">Writing domain</label>
                <div className="select-wrap"><select id="domain" disabled={loading} value={domain} onChange={(e) => setDomain(e.target.value as Domain)}>
                  {DOMAINS.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
                </select><ChevronDown size={15} /></div>
              </div>
              <fieldset className="field" disabled={loading}>
                <legend className="small-label">Complexity</legend>
                <div className="levels">{LEVELS.map((name, index) => (
                  <label key={name}><input type="radio" name="complexity" value={index + 1} checked={verbosity === index + 1} onChange={() => setVerbosity((index + 1) as Verbosity)} /><span>{name}</span></label>
                ))}</div>
              </fieldset>
            </div>

            <div className="panes">
              <section className="pane source-pane">
                <div className="pane-heading"><h3><label htmlFor="draft">Plain English</label></h3>
                  <button className="quiet" type="button" disabled={loading || (!input && !result)} onClick={() => { setInput(""); setResult(null); setError(""); setCopied(""); editor.current?.focus(); }}>Clear</button>
                </div>
                <textarea id="draft" ref={editor} maxLength={2000} readOnly={loading} value={input} onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); void translate(); } }}
                  placeholder="What's on your mind?" />
                <div className="examples"><span>Try</span>{PRESETS.map(([name, value]) => <button key={name} type="button" disabled={loading} onClick={() => selectExample(value)}>{name}</button>)}</div>
                <div className="pane-foot"><span className="count">{words} {words === 1 ? "word" : "words"} · {input.length}/2000</span>
                  <button className="primary" type="submit" disabled={!input.trim() || loading}>{loading ? "Translating" : "Jargonify it"} {loading ? <LoaderCircle className="spin" size={16}/> : <ArrowRight size={16}/>}</button>
                </div>
              </section>

              <section className="pane output-pane" aria-labelledby="output-title">
                <div className="pane-heading"><h3 id="output-title" ref={outputHeading} tabIndex={-1}>The translation</h3><span className="quote-mark" aria-hidden="true">”</span></div>
                <div className="output" aria-live="polite" aria-busy={loading}>
                  {loading ? <p className="empty"><LoaderCircle size={19} className="spin"/>Choosing the words…</p>
                    : result ? <p className="translated">{result.output}</p>
                    : <p className="empty"><span className="empty-symbol" aria-hidden="true">Aa</span>Your translation will appear here.</p>}
                </div>
                <div className="pane-foot"><span className="count">{result ? (result.mode === "ai" ? "AI translation" : result.mode === "demo" ? "Demo translation" : "Saved translation") : "Awaiting draft"}</span>
                  <div className="actions"><button type="button" className="icon-btn" title="Regenerate translation" aria-label="Regenerate translation" disabled={!input.trim() || !result || loading} onClick={() => translate()}><RotateCcw size={15}/></button>
                    <button type="button" className="secondary" disabled={!result || loading} onClick={() => result && copy(result)}>{copied && copied === result?.id ? <><Check size={14}/> Copied</> : <><Copy size={14}/> Copy</>}</button></div>
                </div>
              </section>
            </div>
          </form>
          {error && <div className="notice" role="alert">{error}<button className="icon-btn" aria-label="Dismiss message" onClick={() => setError("")}><X size={15}/></button></div>}
        </section>
      </main>

      <dialog ref={dialog} aria-labelledby="history-title" className="history-dialog" onClick={(e) => { if (e.target === e.currentTarget) dialog.current?.close(); }}>
        <div className="drawer">
          <div className="drawer-head"><div><h2 id="history-title">Recent translations</h2><p>Your last five, saved on this device.</p></div><button className="icon-btn" aria-label="Close history" onClick={() => dialog.current?.close()}><X size={19}/></button></div>
          <div className="entries">{history.length ? history.map((item) => <article className="entry" key={item.id}>
            <div className="small-label">{DOMAINS.find((d) => d.id === item.domain)?.label} · {LEVELS[item.verbosity - 1]}</div>
            <h3>{item.input}</h3><p>{item.output}</p>
            <div className="entry-meta"><time dateTime={new Date(item.createdAt).toISOString()}>{new Date(item.createdAt).toLocaleDateString(undefined, {month:"short", day:"numeric"})}</time>
              <button className="quiet" disabled={loading} onClick={() => restore(item)}><CornerDownLeft size={14}/> Restore</button>
              <button className="quiet" onClick={() => copy(item)}><Copy size={14}/> {copied === item.id ? "Copied" : "Copy"}</button></div>
          </article>) : <div className="empty-history"><FileText size={23}/><h3>No translations yet</h3><p>Translate a sentence to save it here.</p></div>}</div>
          {historyMessage && <p role="alert" className="notice">{historyMessage}</p>}
          {history.length > 0 && <button className="clear-history" disabled={loading} onClick={() => saveHistory([])}><Trash2 size={15}/>Clear history</button>}
        </div>
      </dialog>
    </div>
  );
}

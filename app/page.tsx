"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowDownUp, Check, ChevronDown, Clock3, Copy, Cpu, Eraser, History, Loader2, RotateCcw, Sparkles, Terminal, Trash2, WandSparkles, X } from "lucide-react";
import { DOMAINS, type Conversion, type Domain, type Verbosity } from "@/lib/types";

const PRESETS = ["I am watching anime", "My dog ate my homework", "I need a coffee", "I am going to sleep"];
const STORAGE_KEY = "jargonify-history-v1";

export default function Home() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [domain, setDomain] = useState<Domain>("software");
  const [verbosity, setVerbosity] = useState<Verbosity>(2);
  const [history, setHistory] = useState<Conversion[]>([]);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const [mode, setMode] = useState<"demo" | "ai" | "">("");
  const [historyOpen, setHistoryOpen] = useState(false);
  const [activeId, setActiveId] = useState("");

  useEffect(() => {
    try { const stored = localStorage.getItem(STORAGE_KEY); if (stored) setHistory(JSON.parse(stored) as Conversion[]); } catch { localStorage.removeItem(STORAGE_KEY); }
  }, []);

  const saveHistory = useCallback((items: Conversion[]) => {
    setHistory(items);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); } catch { setError("Browser storage is unavailable; this conversion will not persist after you leave."); }
  }, []);

  const translate = useCallback(async () => {
    if (!input.trim() || loading) return;
    setLoading(true); setError(""); setCopied(false);
    try {
      const response = await fetch("/api/translate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ input: input.trim(), domain, verbosity }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Translation failed.");
      const nextOutput = String(data.output || "");
      setOutput(nextOutput); setMode(data.mode === "ai" ? "ai" : "demo");
      const item: Conversion = { id: crypto.randomUUID(), input: input.trim(), output: nextOutput, domain, verbosity, createdAt: Date.now() };
      saveHistory([item, ...history].slice(0, 5)); setActiveId(item.id);
    } catch (err) { setError(err instanceof Error ? err.message : "Something went wrong. Please try again."); }
    finally { setLoading(false); }
  }, [input, loading, domain, verbosity, history, saveHistory]);

  const copyOutput = useCallback(async (value = output) => {
    if (!value) return;
    try { await navigator.clipboard.writeText(value); setCopied(true); window.setTimeout(() => setCopied(false), 1800); }
    catch { setError("Clipboard access was blocked by your browser. Select the text and copy it manually."); }
  }, [output]);

  const clearAll = () => { setInput(""); setOutput(""); setError(""); setMode(""); setCopied(false); setActiveId(""); };
  const restore = (item: Conversion) => { setInput(item.input); setOutput(item.output); setDomain(item.domain); setVerbosity(item.verbosity); setMode("demo"); setActiveId(item.id); setError(""); setHistoryOpen(false); };
  const wordCount = useMemo(() => input.trim() ? input.trim().split(/\s+/).length : 0, [input]);
  const selectedDomain = DOMAINS.find((item) => item.id === domain)!;

  return (
    <main className="mx-auto min-h-screen w-full max-w-[1440px] px-4 pb-12 pt-5 sm:px-7 lg:px-10">
      <header className="flex items-center justify-between border-b border-[#202633] pb-5">
        <a href="#top" className="flex items-center gap-3" aria-label="Jargonify home">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-violet-400/30 bg-violet-400/10 text-violet-300"><Terminal size={19}/></span>
          <span className="text-[17px] font-bold tracking-tight">jargonify<span className="text-violet-300">.</span></span>
          <span className="mono hidden rounded-md border border-[#293244] px-2 py-1 text-[9px] tracking-wider text-slate-500 sm:inline">LINGUISTIC COMPILER v1.0</span>
        </a>
        <button className="action" onClick={() => setHistoryOpen(true)}><History size={14}/> <span className="hidden sm:inline">History</span><span className="rounded bg-[#293244] px-1.5 py-0.5 text-[10px]">{history.length}</span></button>
      </header>

      <section id="top" className="mx-auto max-w-3xl py-10 text-center sm:py-14">
        <div className="mono mb-4 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/[0.07] px-3 py-1.5 text-[10px] tracking-[.16em] text-violet-300"><Sparkles size={12}/> PLAIN ENGLISH → EXTREME TECHNICALITY</div>
        <h1 className="text-4xl font-semibold tracking-[-.045em] text-slate-100 sm:text-6xl">Say it the <span className="bg-gradient-to-r from-violet-300 via-purple-300 to-indigo-300 bg-clip-text text-transparent">complicated</span> way.</h1>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-slate-400 sm:text-base">Transform everyday thoughts into gloriously over-engineered technical statements. Same meaning. Unnecessarily impressive vocabulary.</p>
      </section>

      <section className="mx-auto max-w-6xl">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2"><SlidersIcon/><span className="mono text-[11px] font-semibold uppercase tracking-[.15em] text-slate-400">Configuration</span></div>
          <div className="mono flex items-center gap-2 text-[10px] text-slate-500"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400"/> {mode === "ai" ? "LLM ENGINE" : "DEMO ENGINE READY"}</div>
        </div>
        <div className="panel mb-5 grid gap-5 p-4 sm:grid-cols-[1fr_1fr] sm:p-5">
          <div><label htmlFor="domain" className="mono mb-2 block text-[10px] uppercase tracking-[.14em] text-slate-500">Domain / flavor</label><div className="relative"><select id="domain" value={domain} onChange={(e) => setDomain(e.target.value as Domain)} className="w-full appearance-none rounded-lg border border-[#2a3343] bg-[#151b26] px-3 py-3 pr-10 text-sm text-slate-200"><option value="software">Systems & Software Engineering</option><option value="corporate">Corporate & Enterprise Buzzwords</option><option value="academic">Academic & Scientific</option><option value="legal">Legal & Bureaucratic</option><option value="scifi">Sci-Fi / Quantum Technobabble</option></select><ChevronDown className="pointer-events-none absolute right-3 top-3.5 text-slate-500" size={16}/></div><p className="mt-2 text-[11px] text-slate-500">{selectedDomain.description}</p></div>
          <div><div className="mb-3 flex items-center justify-between"><label htmlFor="verbosity" className="mono text-[10px] uppercase tracking-[.14em] text-slate-500">Complexity level</label><span className="mono rounded-md border border-violet-400/25 bg-violet-400/10 px-2 py-1 text-[10px] text-violet-300">LEVEL {verbosity}</span></div><input id="verbosity" type="range" min="1" max="3" step="1" value={verbosity} onChange={(e) => setVerbosity(Number(e.target.value) as Verbosity)} className="range w-full cursor-pointer"/><div className="mt-2 flex justify-between text-[10px] text-slate-500"><span>1 · Professional</span><span>2 · Over-engineered</span><span>3 · Absurd</span></div></div>
        </div>

        <div className="grid items-stretch gap-4 lg:grid-cols-2">
          <div className="panel flex min-h-[340px] flex-col overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#222a38] px-4 py-3"><div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-sky-400"/><span className="mono text-[10px] font-semibold uppercase tracking-[.13em] text-slate-300">01 / Input</span></div><span className="mono text-[10px] text-slate-500">SOURCE TEXT</span></div>
            <div className="flex flex-1 flex-col p-4"><textarea aria-label="Plain English input" maxLength={2000} value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type a simple sentence like: ‘I am eating a sandwich’..." className="min-h-[190px] w-full flex-1 bg-transparent text-[15px] leading-7 text-slate-200 placeholder:text-slate-600 focus:outline-none"/><div className="mt-3 flex items-center justify-between border-t border-[#222a38] pt-3"><span className="mono text-[10px] text-slate-500">{input.length}/2000 CHARS <span className="mx-1 text-slate-700">·</span> {wordCount} WORDS</span><button onClick={clearAll} disabled={!input && !output} className="action"><Eraser size={13}/> Clear</button></div></div>
          </div>
          <div className="panel flex min-h-[340px] flex-col overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#222a38] px-4 py-3"><div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-violet-400"/><span className="mono text-[10px] font-semibold uppercase tracking-[.13em] text-slate-300">02 / Output</span></div><span className="mono text-[10px] text-slate-500">COMPILED LANGUAGE</span></div>
            <div className="flex flex-1 flex-col p-4"><div aria-live="polite" className="min-h-[190px] flex-1 text-[15px] leading-7 text-slate-200">{loading ? <div className="flex h-full min-h-[160px] items-center justify-center gap-3 text-sm text-slate-400"><Loader2 size={17} className="animate-spin text-violet-300"/> Reconstructing your vocabulary...</div> : output ? <p key={activeId} className="output-enter">{output}</p> : <div className="flex h-full min-h-[160px] flex-col items-center justify-center gap-3 text-center"><span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#2a3343] bg-[#151b26] text-slate-500"><WandSparkles size={19}/></span><p className="text-sm text-slate-500">Your technically excessive translation<br/>will materialize here.</p></div>}</div><div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#222a38] pt-3"><span className="mono text-[10px] text-slate-500">{output ? `${output.length} OUTPUT CHARS` : "AWAITING INPUT"}</span><div className="flex gap-2"><button onClick={() => copyOutput()} disabled={!output || loading} className="action">{copied ? <Check size={13} className="text-emerald-400"/> : <Copy size={13}/>} {copied ? "Copied" : "Copy"}</button><button onClick={translate} disabled={!input.trim() || loading} className="action"><RotateCcw size={13}/> Regenerate</button></div></div></div>
          </div>
        </div>

        {error && <div role="alert" className="mt-3 flex items-center justify-between rounded-lg border border-red-400/20 bg-red-400/[.07] px-4 py-3 text-xs text-red-300"><span>{error}</span><button onClick={() => setError("")} aria-label="Dismiss error"><X size={14}/></button></div>}
        <div className="mt-4 flex flex-col items-center justify-between gap-3 sm:flex-row"><div className="flex flex-wrap items-center justify-center gap-2"><span className="mono mr-1 text-[10px] uppercase tracking-wider text-slate-500">Try:</span>{PRESETS.map((preset) => <button key={preset} onClick={() => { setInput(preset); setError(""); }} className="rounded-full border border-[#2a3343] bg-[#111722] px-3 py-1.5 text-[11px] text-slate-400 transition hover:border-violet-400/50 hover:text-violet-200">{preset}</button>)}</div><button onClick={translate} disabled={!input.trim() || loading} className="action primary min-w-[164px] px-5 py-3 text-[13px]">{loading ? <Loader2 size={15} className="animate-spin"/> : <Sparkles size={15}/>} {loading ? "Translating..." : "Jargonify it"}</button></div>
        <p className="mt-8 text-center mono text-[10px] tracking-wide text-slate-600">{mode === "ai" ? "POWERED BY YOUR CONFIGURED LANGUAGE MODEL" : "RUNNING LOCAL DEMO MODE · NO API KEY REQUIRED"} <span className="mx-2">/</span> YOUR MEANING, OUR COMPLEXITY.</p>
      </section>

      {historyOpen && <div className="fixed inset-0 z-50 bg-black/60" onMouseDown={(e) => { if (e.target === e.currentTarget) setHistoryOpen(false); }}><aside role="dialog" aria-modal="true" aria-label="Recent conversions" className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l border-[#2a3343] bg-[#0e121a] shadow-2xl"><div className="flex items-center justify-between border-b border-[#252d3b] p-5"><div><div className="flex items-center gap-2 text-slate-100"><Clock3 size={17}/><h2 className="text-sm font-semibold">Recent conversions</h2></div><p className="mt-1 text-xs text-slate-500">Your last five translations, stored on this device.</p></div><button className="action !p-2" onClick={() => setHistoryOpen(false)} aria-label="Close history"><X size={16}/></button></div><div className="flex-1 space-y-3 overflow-y-auto p-4">{history.length ? history.map((item) => <article key={item.id} className="rounded-xl border border-[#252d3b] bg-[#141a25] p-4"><div className="mb-2 flex items-center justify-between gap-2"><span className="mono text-[9px] uppercase tracking-wider text-violet-300">{DOMAINS.find((d) => d.id === item.domain)?.label} · LVL {item.verbosity}</span><span className="text-[10px] text-slate-600">{new Date(item.createdAt).toLocaleString()}</span></div><p className="mb-2 line-clamp-2 text-xs text-slate-400">{item.input}</p><p className="line-clamp-3 text-sm leading-6 text-slate-200">{item.output}</p><div className="mt-3 flex gap-2"><button className="action" onClick={() => restore(item)}><ArrowDownUp size={12}/> Restore</button><button className="action" onClick={() => copyOutput(item.output)}><Copy size={12}/> Copy</button></div></article>) : <div className="flex h-48 flex-col items-center justify-center text-center"><History size={25} className="mb-3 text-slate-600"/><p className="text-sm text-slate-400">No conversions yet</p><p className="mt-1 text-xs text-slate-600">Your generated jargon will appear here.</p></div>}</div>{history.length > 0 && <div className="border-t border-[#252d3b] p-4"><button className="action w-full justify-center text-red-300 hover:!border-red-400/40 hover:!bg-red-400/10" onClick={() => saveHistory([])}><Trash2 size={13}/> Clear history</button></div>}</aside></div>}
    </main>
  );
}

function SlidersIcon() { return <Cpu size={15} className="text-violet-300"/>; }

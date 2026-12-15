import { NextRequest, NextResponse } from "next/server";
import { demoTranslate } from "@/lib/translator";
import { DOMAINS, type Domain, type Verbosity } from "@/lib/types";

const SYSTEM_PROMPT = `You are an expert linguistic obfuscator. Rewrite the user's input sentence into a single, grammatically sound, overly long, hyper-technical statement matching the requested domain and verbosity level. Replace simple verbs and nouns with multi-syllabic technical processes, systems terminology, and passive/formal phrasing while strictly preserving the original core meaning. Output ONLY the translated text.`;

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();
    if (!body || typeof body !== "object") return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
    const { input, domain, verbosity } = body as Record<string, unknown>;
    if (typeof input !== "string" || !input.trim()) return NextResponse.json({ error: "Enter a sentence to translate." }, { status: 400 });
    if (input.length > 2000) return NextResponse.json({ error: "Input must be 2,000 characters or fewer." }, { status: 400 });
    if (typeof domain !== "string" || !DOMAINS.some((item) => item.id === domain)) return NextResponse.json({ error: "Choose a valid domain." }, { status: 400 });
    if (![1, 2, 3].includes(Number(verbosity))) return NextResponse.json({ error: "Choose a verbosity level from 1 to 3." }, { status: 400 });

    const selectedDomain = domain as Domain;
    const selectedVerbosity = Number(verbosity) as Verbosity;
    const apiKey = process.env.LLM_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ output: demoTranslate(input, selectedDomain, selectedVerbosity), mode: "demo" });
    }

    const endpoint = process.env.LLM_BASE_URL || "https://api.openai.com/v1/chat/completions";
    const model = process.env.LLM_MODEL || "gpt-4o-mini";
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model,
        temperature: 0.85,
        messages: [
          { role: "system", content: `${SYSTEM_PROMPT}\nDomain: ${selectedDomain}. Verbosity level: ${selectedVerbosity} (${["", "Professional", "Over-engineered", "Maximum absurdity"][selectedVerbosity]}).` },
          { role: "user", content: input.trim() }
        ]
      }),
      signal: AbortSignal.timeout(30000)
    });
    if (!response.ok) {
      const detail = await response.text();
      console.error("LLM provider error:", response.status, detail.slice(0, 500));
      return NextResponse.json({ error: "The language model could not complete this translation. Check your provider configuration and try again." }, { status: 502 });
    }
    const data = await response.json();
    const output = data?.choices?.[0]?.message?.content;
    if (typeof output !== "string" || !output.trim()) return NextResponse.json({ error: "The language model returned an empty response." }, { status: 502 });
    return NextResponse.json({ output: output.trim().replace(/^['"“”]|['"“”]$/g, ""), mode: "ai" });
  } catch (error) {
    console.error("Translation route error:", error);
    const message = error instanceof Error && error.name === "TimeoutError" ? "The translation request timed out. Please try again." : "Unable to process this request. Please try again.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

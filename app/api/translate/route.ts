import { NextRequest, NextResponse } from "next/server";
import { demoTranslate } from "@/lib/translator";
import { DOMAINS, type Domain, type Verbosity } from "@/lib/types";

// Basic in-memory rate limiter
const requestCounts = new Map<
  string,
  { count: number; resetTime: number }
>();

const RATE_LIMIT = 10;
const WINDOW_MS = 60 * 1000;

function checkRateLimit(ip: string) {
  const now = Date.now();

  const existing = requestCounts.get(ip);

  // First request or expired time window
  if (!existing || now > existing.resetTime) {
    requestCounts.set(ip, {
      count: 1,
      resetTime: now + WINDOW_MS
    });

    return {
      allowed: true,
      remaining: RATE_LIMIT - 1
    };
  }

  // Limit exceeded
  if (existing.count >= RATE_LIMIT) {
    return {
      allowed: false,
      remaining: 0,
      resetTime: existing.resetTime
    };
  }

  existing.count++;

  return {
    allowed: true,
    remaining: RATE_LIMIT - existing.count
  };
}

const SYSTEM_PROMPT = `
You are an expert linguistic obfuscator.

Rewrite the user's input into a grammatically sound,
overly complex, hyper-technical statement.

Match the requested domain and verbosity level.

Replace simple verbs and nouns with technical processes,
specialized terminology, and formal phrasing.

Strictly preserve the original meaning.

Output ONLY the translated text.
`;

type Provider = {
  name: string;
  endpoint: string;
  apiKey: string;
  model: string;
};

async function callProvider(
  provider: Provider,
  input: string,
  domain: Domain,
  verbosity: Verbosity
): Promise<string> {

  const levelNames = {
    1: "Professional",
    2: "Over-engineered",
    3: "Maximum absurdity"
  };

  let lastError = "Unknown provider error";

  // Initial attempt + 2 retries
  for (let attempt = 0; attempt < 3; attempt++) {

    try {
      const response = await fetch(provider.endpoint, {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${provider.apiKey}`
        },

        body: JSON.stringify({
          model: provider.model,
          temperature: 0.85,

          messages: [
            {
              role: "system",
              content:
                `${SYSTEM_PROMPT}\n` +
                `Domain: ${domain}\n` +
                `Verbosity: Level ${verbosity} (${levelNames[verbosity]}).`
            },
            {
              role: "user",
              content: input
            }
          ]
        }),

        signal: AbortSignal.timeout(30000)
      });

      if (!response.ok) {

        const detail = await response.text();

        lastError = `${response.status}: ${detail.slice(0, 400)}`;

        console.error(
          `${provider.name} error:`,
          lastError
        );

        // Retry temporary errors only.
        if (
          [408, 429, 500, 502, 503, 504].includes(response.status)
          && attempt < 2
        ) {
          await new Promise(resolve =>
            setTimeout(resolve, 1000 * (attempt + 1))
          );

          continue;
        }

        throw new Error(lastError);
      }

      const data = await response.json();

      const output = data?.choices?.[0]?.message?.content;

      if (typeof output !== "string" || !output.trim()) {
        throw new Error("Provider returned an empty response.");
      }

      return output.trim().replace(/^['"“”]|['"“”]$/g, "");

    } catch (error) {

      lastError =
        error instanceof Error
          ? error.message
          : "Unknown error";

      console.error(
        `${provider.name} attempt ${attempt + 1}:`,
        lastError
      );

      if (attempt < 2 && !lastError.includes("400:") &&
          !lastError.includes("401:") &&
          !lastError.includes("403:") &&
          !lastError.includes("404:")) {

        await new Promise(resolve =>
          setTimeout(resolve, 1000 * (attempt + 1))
        );

        continue;
      }

      throw new Error(lastError);
    }
  }

  throw new Error(lastError);
}

export async function POST(request: NextRequest) {

  try {
    const forwardedFor = request.headers.get("x-forwarded-for");

const ip = forwardedFor
  ? forwardedFor.split(",")[0].trim()
  : "unknown";

const rateLimit = checkRateLimit(ip);

if (!rateLimit.allowed) {
  return NextResponse.json(
    {
      error: "Too many requests. Please try again in a minute."
    },
    {
      status: 429,
      headers: {
        "Retry-After": String(
          Math.ceil((rateLimit.resetTime! - Date.now()) / 1000)
        )
      }
    }
  );
}

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Invalid request body." },
        { status: 400 }
      );
    }

    const { input, domain, verbosity } =
      body as Record<string, unknown>;

    if (typeof input !== "string" || !input.trim()) {
      return NextResponse.json(
        { error: "Enter a sentence to translate." },
        { status: 400 }
      );
    }

    if (input.length > 2000) {
      return NextResponse.json(
        { error: "Input must be 2,000 characters or fewer." },
        { status: 400 }
      );
    }

    if (
      typeof domain !== "string" ||
      !DOMAINS.some(item => item.id === domain)
    ) {
      return NextResponse.json(
        { error: "Choose a valid domain." },
        { status: 400 }
      );
    }

    if (![1, 2, 3].includes(Number(verbosity))) {
      return NextResponse.json(
        { error: "Choose a verbosity level from 1 to 3." },
        { status: 400 }
      );
    }

    const selectedDomain = domain as Domain;
    const selectedVerbosity = Number(verbosity) as Verbosity;
    const cleanInput = input.trim();

    // Primary provider: Gemini
    const geminiKey = process.env.LLM_API_KEY;

    // Secondary provider: Groq
    const groqKey = process.env.GROQ_API_KEY;

    const providers: Provider[] = [];

    if (geminiKey) {
      providers.push({
        name: "Gemini",
        apiKey: geminiKey,
        endpoint:
          process.env.LLM_BASE_URL ||
          "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
        model: process.env.LLM_MODEL || "gemini-flash-latest"
      });
    }

    if (groqKey) {
      providers.push({
        name: "Groq",
        apiKey: groqKey,
        endpoint:
          process.env.GROQ_BASE_URL ||
          "https://api.groq.com/openai/v1/chat/completions",
        model: process.env.GROQ_MODEL || ""
      });
    }

    // Try AI providers in order.
    for (const provider of providers) {

      if (!provider.model) {
        console.error(`${provider.name}: Model not configured.`);
        continue;
      }

      try {

        const output = await callProvider(
          provider,
          cleanInput,
          selectedDomain,
          selectedVerbosity
        );

        console.log(
          `Translation successful using ${provider.name}`
        );

        return NextResponse.json({
          output,
          mode: "ai",
          provider: provider.name
        });

      } catch (error) {

        console.error(
          `${provider.name} failed. Trying next provider.`,
          error
        );

      }
    }

    // Final fallback: Local demo engine.
    console.warn("Using Jargonify demo translation engine.");

    return NextResponse.json({
      output: demoTranslate(
        cleanInput,
        selectedDomain,
        selectedVerbosity
      ),
      mode: "demo",
      provider: "Demo Engine"
    });

  } catch (error) {

    console.error("Translation route error:", error);

    return NextResponse.json(
      {
        error: "Unable to process this request. Please try again."
      },
      { status: 500 }
    );
  }
}

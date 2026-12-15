# Jargonify

**Turn simple sentences into hilariously over-engineered technical jargon.**

Try the live application: **[jargonify.vercel.app](https://jargonify.vercel.app)**

Jargonify is an AI-powered text transformer that rewrites everyday language into domain-specific, highly technical phrasing. Choose a domain and complexity level, then let the translator do its thing.

## Features

- **Five domains:** Software, Corporate, Academic, Legal, and Sci-Fi.
- **Three verbosity levels:** Professional, Over-engineered, and Maximum Absurdity.
- **AI-powered translations** using the Gemini API.
- **Demo fallback:** A local deterministic translation engine can provide output when an AI provider is not configured or available.
- **Useful controls:** Copy, clear, and regenerate translations.
- **Convenience features:** Preset prompts, character and word counters, and recent translation history stored in browser `localStorage`.
- **Responsive interface:** Split-pane desktop layout and stacked mobile layout.
- **Server-side validation:** Input, domain, and verbosity are validated by the API route.
- **Basic rate limiting:** Best-effort in-memory request limiting.

## Tech stack

- Next.js App Router
- TypeScript
- Tailwind CSS v4
- Lucide React
- Google Gemini API

## Run locally

### Requirements

- Node.js 20.9 or newer
- npm

### 1. Clone the repository

```bash
git clone https://github.com/saliankishan/jargonify.git
cd jargonify
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure the Gemini API

Create a file named `.env.local` in the project root and add:

```env
LLM_API_KEY=your_gemini_api_key
LLM_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai/chat/completions
LLM_MODEL=gemini-3.5-flash-lite
```

Get an API key from [Google AI Studio](https://aistudio.google.com/apikey).

**Keep your API key private.** Do not commit `.env.local`, expose the key in client-side code, or use a `NEXT_PUBLIC_` prefix for it.

### 4. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

If no LLM API key is configured, the application can use its local demo translation engine.

## Production build

Run a production build locally:

```bash
npm run build
npm run start
```

For deployment, configure `LLM_API_KEY`, `LLM_BASE_URL`, and `LLM_MODEL` as server-side environment variables in your hosting provider. Jargonify is deployed on Vercel:

**[https://jargonify.vercel.app](https://jargonify.vercel.app)**

## API

### `POST /api/translate`

Request body:

```json
{
  "input": "I need a coffee",
  "domain": "software",
  "verbosity": 2
}
```

The route validates the request and returns a translation:

```json
{
  "output": "…",
  "mode": "ai",
  "provider": "Gemini"
}
```

When the local demo engine is used, `mode` is `"demo"`. Invalid requests and rate-limited requests return an error response with an appropriate HTTP status.

> **Rate-limiting note:** The current in-memory limiter is best-effort. On serverless hosting such as Vercel, separate instances do not share memory, so it should not be treated as a robust global abuse-prevention or quota-control system.

## Project structure

```text
app/
  api/
    translate/
      route.ts
lib/
  translator.ts
  types.ts
```

## License

No license has been specified for this repository yet. Unless a license is added, the default copyright restrictions apply.

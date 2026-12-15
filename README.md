# Jargonify

A responsive, single-page language transformer built with Next.js App Router, TypeScript, Tailwind CSS v4, and Lucide React.

## Requirements

- Node.js 20.9 or newer
- npm

## Run locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The app works immediately in demo mode; no API key is required.

## Enable an LLM provider

Set these values in `.env.local`, then restart the development server:

```env
LLM_API_KEY=your_api_key
LLM_BASE_URL=https://api.openai.com/v1/chat/completions
LLM_MODEL=gpt-4o-mini
```

The server route uses the OpenAI-compatible Chat Completions request/response format. Compatible providers can be used by changing `LLM_BASE_URL` and `LLM_MODEL`. Keep the API key on the server; do not prefix it with `NEXT_PUBLIC_`.

## Production

```bash
npm run build
npm run start
```

Configure the same environment variables in your hosting provider. If `LLM_API_KEY` is absent, the route returns a local deterministic demo translation.

## Features

- Five translation domains and three complexity levels.
- Character and word counters, presets, clear, regenerate, and clipboard copy.
- Last five conversions stored in browser `localStorage`.
- Server-side input validation, provider timeout, and safe user-facing errors.
- Responsive desktop split panes and mobile stacked layout.

## API

`POST /api/translate`

```json
{
  "input": "I need a coffee",
  "domain": "software",
  "verbosity": 2
}
```

Returns `{ "output": "...", "mode": "demo" | "ai" }` or a JSON error with an appropriate HTTP status.

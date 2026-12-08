# NOVA — Digital Companion

A browser-based chat companion powered by SambaNova Cloud.

## Features
- Natural Russian-language conversation through SambaNova's OpenAI-compatible chat completions API.
- API key is kept on the server in environment variables and is never sent to the browser.
- Local rule-based fallback remains available when SambaNova is not configured or temporarily unavailable.
- Conversation history stays in the current browser's localStorage.

## Run locally
- Node.js 20+
- `npm install`
- Set `SAMBANOVA_API_KEY` in your shell (optional; without it NOVA uses local fallback).
- `npm run dev`

The Vite development server proxies `/api` requests to the local Express server on port 3001.

## SambaNova configuration
Create an API key in [SambaNova Cloud](https://cloud.sambanova.ai/), then set:
- `SAMBANOVA_API_KEY` — required secret.
- `SAMBANOVA_MODEL` — optional; defaults to `GLM-5.3`.
- `SAMBANOVA_BASE_URL` — optional; defaults to `https://api.sambanova.ai/v1`.

## Render
- Build command: `npm install && npm run build`
- Start command: `npm start`
- Add `SAMBANOVA_API_KEY` in the service Environment settings.
- Optional: set `SAMBANOVA_MODEL` to a model enabled for your SambaNova account.

The API key must only be stored in Render Environment settings, never in frontend code or Git.

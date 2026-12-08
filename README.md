# NOVA — Digital Companion

A minimal browser-based chat space for an open-ended digital companion.

## Product direction
- No space, orbital station, sci-fi setting, or built-in narrative.
- No character memory system or prewritten memories.
- No default story, sample dialogue, or forced conversation prompts.
- The user chooses the subject and direction of every conversation.
- Conversation history is stored locally in the current browser.

## Run locally
- Node.js 20+
- npm install
- npm run dev

## Current prototype limitations
The chat uses a small local rule-based response function. It is not connected to an LLM, account system, server database, or background agent. The conversation is stored in localStorage in this browser.

## Deploy
Render Web Service: Build command `npm install && npm run build`; Start command `npm run preview -- --host 0.0.0.0 --port $PORT`.

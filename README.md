# Hotel Schwoerer Chat Demo

Simple React app for a hotel chatbot experience.

It includes:

- A guest chat interface where users type a question and receive an answer.
- A built-in knowledge base seeded from the public Hotel Schwoerer website.
- An admin panel where common questions and answers can be added manually.
- Persistent server-side FAQ storage in JSON (shared across users/devices).
- API-based embeddings retrieval using a sentence-transformer model on the backend.
- Optional LLM-generated answers using retrieved context.

## Run locally

```bash
npm install
npm run dev
```

To enable LLM-generated answers, create a .env file (or set environment variables)
for the API process:

```bash
OPENAI_API_KEY=your_api_key_here
OPENAI_MODEL=gpt-4.1-mini
API_PORT=8787
```

## Build

```bash
npm run build
```

## How it works

The app now uses backend semantic retrieval instead of browser-side model inference.
The Express API loads a sentence-transformer model, embeds the guest question and
knowledge entries, and returns the answer from the closest matching result.

Admin FAQs are stored on the server and included in the same retrieval corpus, so newly
added answers are shared and can be matched semantically.

If OPENAI_API_KEY is available, the API calls an LLM to generate the final response from
retrieved context. If the key is not set (or the LLM call fails), the API falls back to
the best retrieved answer.

The first backend startup may take longer because the API server needs to download and warm
the embedding model.

## Main files

- `src/App.tsx` for the chat UI and admin UI.
- `src/data/knowledge.ts` for the built-in hotel knowledge base.
- `src/lib/chatApi.ts` for frontend API calls.
- `server/index.js` for the Express API server.
- `server/faqStore.js` for persistent FAQ storage.
- `server/aiResponder.js` for LLM answer generation.
- `server/semanticRetriever.js` for server-side embeddings retrieval.
- `src/App.css` and `src/index.css` for the interface styling.

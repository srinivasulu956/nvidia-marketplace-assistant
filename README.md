# Jetson Product Assistant (demo)

A small chat app that answers NVIDIA Jetson / partner edge AI product questions **only from the datasheet catalog** built in the Rapidflare take-home, citing the datasheet file and page for every number.

Demo built for a Rapidflare take-home exercise. Not affiliated with NVIDIA.

## How it works

```mermaid
flowchart LR
  X[Catalog Excel<br/>from the Python pipeline] -->|npm run build:catalog| C[lib/catalog.js<br/>compact text, server only]
  U[Browser: React chat] -->|question + access code| A[/api/chat<br/>Vercel function/]
  C --> A
  A -->|rules + catalog + last 6 turns| G[Groq LLM]
  G --> A --> U
```

- **Front end:** Vite + React + TypeScript. Access-code screen, example questions, markdown answers (tables), loading, retry and error states, mobile layout, light/dark theme.
- **Server:** one Vercel function (`api/chat.js`). It checks the access code, adds the answer rules and the catalog, and calls Groq. The API key never reaches the browser.
- **Demo mode:** if `GROQ_API_KEY` is missing or starts with `dummy`, the app runs end to end and answers with a "not connected yet" message.
- **Guards:** question length limit, only the last 6 messages are sent, friendly messages for rate limits (429), timeouts and a bad key.

## Run locally

```powershell
npm install
copy .env.example .env.local   # then set DEMO_ACCESS_CODE (and a real GROQ_API_KEY if you have one)
npm run dev
```

| Command | What it does |
|---|---|
| `npm run build:catalog` | Re-reads `../rapidflare-take-home/output/nvidia_marketplace_catalog.xlsx` into `lib/catalog.js` |
| `npm run check:api` | Quick checks of the API (method, access code, input limits, demo mode) |
| `npm run build` | Type-check and production build |

## Settings (Vercel → Project → Settings → Environment Variables)

| Name | Purpose |
|---|---|
| `GROQ_API_KEY` | Groq API key. `dummy-…` = demo mode |
| `DEMO_ACCESS_CODE` | Code visitors must enter. Required: without it the API refuses every request |
| `GROQ_MODEL` | Optional; default `llama-3.3-70b-versatile` |

## Limits

- The whole catalog (~6.5k tokens) is sent with each question. Fine for 20 products; a bigger catalog would need search (retrieval) first.
- Groq's free plan has per-minute limits, so many quick questions may get a "please wait" message.
- Answers come from an LLM: they follow the citation rules well, but should still be checked against the catalog for anything important.

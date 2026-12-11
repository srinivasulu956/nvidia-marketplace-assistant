const GROQ_CHAT_URL = "https://api.groq.com/openai/v1/chat/completions";
const DEFAULT_MODEL = "llama-3.3-70b-versatile";
const REQUEST_TIMEOUT_MS = 30_000;

export class GroqError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export async function askGroq({ apiKey, model, messages }) {
  const response = await fetch(GROQ_CHAT_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: model || DEFAULT_MODEL, messages, temperature: 0.2, max_tokens: 1200 }),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new GroqError(response.status, detail.slice(0, 300));
  }

  const data = await response.json();
  const answer = data?.choices?.[0]?.message?.content?.trim();
  if (!answer) throw new GroqError(502, "Empty answer from the model");
  return answer;
}

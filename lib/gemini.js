const GEMINI_CHAT_URL = "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions";
const DEFAULT_MODEL = "gemini-3.8-flash";
const REQUEST_TIMEOUT_MS = 55_000;
const REASONING_EFFORT = "low";

export class GeminiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export async function askGemini({ apiKey, model, messages }) {
  const response = await fetch(GEMINI_CHAT_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: model || DEFAULT_MODEL, messages, temperature: 0.2, reasoning_effort: REASONING_EFFORT }),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new GeminiError(response.status, detail.slice(0, 300));
  }

  const data = await response.json();
  const answer = data?.choices?.[0]?.message?.content?.trim();
  if (!answer) throw new GeminiError(502, "Empty answer from the model");
  return answer;
}

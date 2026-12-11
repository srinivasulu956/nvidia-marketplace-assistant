const GEMINI_CHAT_URL = "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions";
const DEFAULT_MODEL = "gemini-3.8-flash";
const FALLBACK_MODEL = "gemini-3.5-flash-lite";
const TOTAL_BUDGET_MS = 55_000;
const PER_MODEL_TIMEOUT_MS = 30_000;
const MIN_ATTEMPT_MS = 5_000;
const REASONING_EFFORT = "low";
const RETRYABLE_STATUSES = new Set([429, 500, 502, 503, 504]);

export class GeminiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

async function callModel({ apiKey, model, messages, timeoutMs }) {
  const response = await fetch(GEMINI_CHAT_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model, messages, temperature: 0.2, reasoning_effort: REASONING_EFFORT }),
    signal: AbortSignal.timeout(timeoutMs),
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

function isRetryable(error) {
  return error?.name === "TimeoutError" || (error instanceof GeminiError && RETRYABLE_STATUSES.has(error.status));
}

export async function askGemini({ apiKey, model, messages }) {
  const models = [...new Set([model || DEFAULT_MODEL, FALLBACK_MODEL])];
  const deadline = Date.now() + TOTAL_BUDGET_MS;
  let lastError;

  for (const candidate of models) {
    const remaining = deadline - Date.now();
    if (remaining < MIN_ATTEMPT_MS) break;
    try {
      return await callModel({ apiKey, model: candidate, messages, timeoutMs: Math.min(PER_MODEL_TIMEOUT_MS, remaining) });
    } catch (error) {
      lastError = error;
      console.warn("model failed", candidate, error?.status ?? error?.name);
      if (!isRetryable(error)) throw error;
    }
  }
  throw lastError;
}

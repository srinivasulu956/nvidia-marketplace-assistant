import { askGemini, GeminiError } from "../lib/gemini.js";
import { SYSTEM_PROMPT } from "../lib/prompt.js";

const MAX_QUESTION_LENGTH = 1500;
const MAX_HISTORY_MESSAGES = 6;
const DUMMY_KEY_PREFIX = "dummy";

const DEMO_ANSWER = `**Demo mode — the AI is not connected yet.**

The app, the access code and the catalog are all working. Once a real Gemini API key is set in the hosting settings, this answer will come from the AI, using the 20-product catalog with datasheet page citations.`;

function isDemoMode(apiKey) {
  return !apiKey || apiKey.toLowerCase().startsWith(DUMMY_KEY_PREFIX);
}

function validMessages(messages) {
  if (!Array.isArray(messages) || messages.length === 0) return null;
  const cleaned = messages
    .filter((m) => (m?.role === "user" || m?.role === "assistant") && typeof m.content === "string")
    .map((m) => ({ role: m.role, content: m.content.trim() }))
    .filter((m) => m.content);
  const last = cleaned.at(-1);
  if (!last || last.role !== "user" || last.content.length > MAX_QUESTION_LENGTH) return null;
  return cleaned.slice(-MAX_HISTORY_MESSAGES);
}

function errorFor(error) {
  if (error instanceof GeminiError) {
    const badKey = error.status === 401 || error.status === 403 || /API_KEY_INVALID|API key not valid/i.test(error.message);
    if (badKey) return [502, "The AI service rejected the API key. Check GEMINI_API_KEY."];
    if (error.status === 429) return [429, "The AI is busy (free plan limit). Please wait a minute and try again."];
    if (error.status === 503) return [503, "Google's free AI models are busy right now (high demand). Please wait a minute and try again."];
    if (error.status === 413) return [502, "The question was too long for the AI. Please shorten it."];
  }
  if (error?.name === "TimeoutError") return [504, "The AI took too long to answer. Please try again."];
  return [502, "The AI service is not available right now. Please try again."];
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Use POST." });
  }

  const { accessCode, messages, ping } = req.body ?? {};
  const expectedCode = process.env.DEMO_ACCESS_CODE?.trim();
  if (!expectedCode) {
    return res.status(503).json({ error: "The assistant is not set up yet (no access code configured)." });
  }
  if (accessCode !== expectedCode) {
    return res.status(401).json({ error: "Wrong access code." });
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const mode = isDemoMode(apiKey) ? "demo" : "live";
  if (ping) return res.status(200).json({ ok: true, mode });

  const history = validMessages(messages);
  if (!history) {
    return res.status(400).json({ error: `Please send a question of up to ${MAX_QUESTION_LENGTH} characters.` });
  }

  if (mode === "demo") return res.status(200).json({ answer: DEMO_ANSWER, mode });

  try {
    const answer = await askGemini({
      apiKey,
      model: process.env.GEMINI_MODEL?.trim(),
      messages: [{ role: "system", content: SYSTEM_PROMPT }, ...history],
    });
    return res.status(200).json({ answer, mode });
  } catch (error) {
    console.error("chat failed", error?.status ?? "", error?.message ?? error);
    const [status, message] = errorFor(error);
    return res.status(status).json({ error: message });
  }
}

export type ChatRole = "user" | "assistant";

export type ChatTurn = {
  role: ChatRole;
  content: string;
};

export type AssistantMode = "live" | "demo";

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

const CHAT_ENDPOINT = "/api/chat";
const NETWORK_ERROR_MESSAGE = "Can't reach the server. Check your connection and try again.";

async function postChat<T>(body: object, signal?: AbortSignal): Promise<T> {
  let response: Response;
  try {
    response = await fetch(CHAT_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal,
    });
  } catch (error) {
    if ((error as Error).name === "AbortError") throw error;
    throw new ApiError(0, NETWORK_ERROR_MESSAGE);
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ApiError(response.status, data.error ?? `Request failed (${response.status}).`);
  }
  return data as T;
}

export function checkAccess(accessCode: string) {
  return postChat<{ ok: boolean; mode: AssistantMode }>({ accessCode, ping: true });
}

export function askAssistant(accessCode: string, messages: ChatTurn[], signal?: AbortSignal) {
  return postChat<{ answer: string; mode: AssistantMode }>({ accessCode, messages }, signal);
}

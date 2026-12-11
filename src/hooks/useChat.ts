import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError, askAssistant, type AssistantMode, type ChatTurn } from "../lib/api";

export type ChatMessage = ChatTurn & {
  id: string;
};

type UseChatOptions = {
  accessCode: string;
  onModeChange: (mode: AssistantMode) => void;
  onUnauthorized: () => void;
};

const newId = () => crypto.randomUUID();

export function useChat({ accessCode, onModeChange, onUnauthorized }: UseChatOptions) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isAnswering, setIsAnswering] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesRef = useRef<ChatMessage[]>([]);
  const requestRef = useRef<AbortController | null>(null);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => () => requestRef.current?.abort(), []);

  const requestAnswer = useCallback(
    async (history: ChatMessage[]) => {
      requestRef.current?.abort();
      const controller = new AbortController();
      requestRef.current = controller;
      setIsAnswering(true);
      setError(null);

      try {
        const turns: ChatTurn[] = history.map(({ role, content }) => ({ role, content }));
        const { answer, mode } = await askAssistant(accessCode, turns, controller.signal);
        onModeChange(mode);
        setMessages((current) => [...current, { id: newId(), role: "assistant", content: answer }]);
      } catch (caught) {
        if ((caught as Error).name === "AbortError") return;
        if (caught instanceof ApiError && caught.status === 401) {
          onUnauthorized();
          return;
        }
        setError(caught instanceof ApiError ? caught.message : "Something went wrong. Please try again.");
      } finally {
        if (requestRef.current === controller) {
          requestRef.current = null;
          setIsAnswering(false);
        }
      }
    },
    [accessCode, onModeChange, onUnauthorized],
  );

  const send = useCallback(
    (question: string) => {
      const content = question.trim();
      if (!content || requestRef.current) return;
      const next = [...messagesRef.current, { id: newId(), role: "user" as const, content }];
      setMessages(next);
      void requestAnswer(next);
    },
    [requestAnswer],
  );

  const retry = useCallback(() => {
    if (requestRef.current || messagesRef.current.at(-1)?.role !== "user") return;
    void requestAnswer(messagesRef.current);
  }, [requestAnswer]);

  const clear = useCallback(() => {
    requestRef.current?.abort();
    requestRef.current = null;
    setIsAnswering(false);
    setError(null);
    setMessages([]);
  }, []);

  return { messages, isAnswering, error, send, retry, clear };
}

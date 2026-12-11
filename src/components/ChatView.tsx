import { useEffect, useRef, useState } from "react";
import { SLOW_ANSWER_HINT_MS, SLOW_ANSWER_TEXT } from "../data/demoNotice";
import { EXAMPLE_QUESTIONS } from "../data/examples";
import { useChat } from "../hooks/useChat";
import type { AssistantMode } from "../lib/api";
import { Composer } from "./Composer";
import { DemoNotice } from "./DemoNotice";
import { LogoMark } from "./LogoMark";
import { MessageBubble } from "./MessageBubble";
import { Sidebar } from "./Sidebar";

const STARTER_COUNT = 3;

const CAPABILITIES = [
  { title: "Find a spec", text: "Exact values with the datasheet and page." },
  { title: "Compare", text: "Side-by-side tables with the key trade-off." },
  { title: "Filter & recommend", text: "Products that fit your needs, and why others don't." },
];

type ChatViewProps = {
  accessCode: string;
  mode: AssistantMode;
  onModeChange: (mode: AssistantMode) => void;
  onLock: (reason?: string) => void;
};

export function ChatView({ accessCode, mode, onModeChange, onLock }: ChatViewProps) {
  const { messages, isAnswering, error, send, retry, clear } = useChat({
    accessCode,
    onModeChange,
    onUnauthorized: () => onLock("Your access code is no longer valid. Please enter it again."),
  });
  const endRef = useRef<HTMLDivElement>(null);
  const [isSlow, setIsSlow] = useState(false);

  useEffect(() => {
    if (!isAnswering) {
      setIsSlow(false);
      return;
    }
    const timer = setTimeout(() => setIsSlow(true), SLOW_ANSWER_HINT_MS);
    return () => clearTimeout(timer);
  }, [isAnswering]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, isAnswering, isSlow, error]);

  const isEmpty = messages.length === 0;

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <LogoMark />
          <div>
            <h1 className="brand__title">Jetson Product Assistant</h1>
            <p className="brand__subtitle">Answers only from the datasheet catalog · every number cited</p>
          </div>
        </div>
        <div className="topbar__actions">
          <span className={`mode-badge mode-badge--${mode}`} title={mode === "live" ? "Connected to the AI" : "AI key not set yet"}>
            <span className="mode-badge__dot" aria-hidden="true" />
            <span className="mode-badge__text">{mode === "live" ? "Live AI" : "Demo mode"}</span>
          </span>
          <button type="button" className="button button--ghost" onClick={clear} disabled={isEmpty && !error}>
            New chat
          </button>
          <button type="button" className="button button--ghost" onClick={() => onLock()}>
            Lock
          </button>
        </div>
      </header>

      <div className="layout">
        <Sidebar disabled={isAnswering} onAsk={send} />

        <main className="chat">
          <div className="chat__scroll" aria-live="polite" aria-busy={isAnswering}>
            {isEmpty ? (
              <section className="welcome">
                <LogoMark size={48} />
                <h2 className="welcome__title">What are you building?</h2>
                <p className="welcome__text">
                  Ask about NVIDIA Jetson and IGX modules, developer kits and partner edge systems. I only answer from
                  their datasheets, and I say so when something isn't there.
                </p>
                <div className="capabilities">
                  {CAPABILITIES.map((item) => (
                    <div className="capability" key={item.title}>
                      <h3 className="capability__title">{item.title}</h3>
                      <p className="capability__text">{item.text}</p>
                    </div>
                  ))}
                </div>
                <DemoNotice />
                <div className="starters">
                  {EXAMPLE_QUESTIONS.slice(0, STARTER_COUNT).map((example) => (
                    <button key={example.question} type="button" className="chip" onClick={() => send(example.question)}>
                      {example.question}
                    </button>
                  ))}
                </div>
              </section>
            ) : (
              <div className="messages">
                {messages.map((message) => (
                  <MessageBubble key={message.id} message={message} />
                ))}
                {isAnswering && (
                  <div className="message message--assistant">
                    <span className="avatar">
                      <LogoMark size={28} />
                    </span>
                    <div className="bubble bubble--assistant bubble--typing" role="status">
                      <span className="typing" aria-hidden="true">
                        <span />
                        <span />
                        <span />
                      </span>
                      {isSlow ? (
                        <span className="typing__note">{SLOW_ANSWER_TEXT}</span>
                      ) : (
                        <span className="visually-hidden">The assistant is checking the catalog…</span>
                      )}
                    </div>
                  </div>
                )}
                {error && (
                  <div className="error-banner" role="alert">
                    <span>{error}</span>
                    <button type="button" className="button button--small" onClick={retry}>
                      Try again
                    </button>
                  </div>
                )}
              </div>
            )}
            <div ref={endRef} />
          </div>

          <Composer disabled={isAnswering} onSend={send} />
        </main>
      </div>
    </div>
  );
}

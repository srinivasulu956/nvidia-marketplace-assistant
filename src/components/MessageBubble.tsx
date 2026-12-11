import { memo, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { ChatMessage } from "../hooks/useChat";
import { LogoMark } from "./LogoMark";

const COPIED_RESET_MS = 1500;

type MessageBubbleProps = {
  message: ChatMessage;
};

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), COPIED_RESET_MS);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button type="button" className="icon-button" onClick={copy} aria-label="Copy answer">
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

export const MessageBubble = memo(function MessageBubble({ message }: MessageBubbleProps) {
  if (message.role === "user") {
    return (
      <div className="message message--user">
        <div className="bubble bubble--user">{message.content}</div>
      </div>
    );
  }

  return (
    <div className="message message--assistant">
      <span className="avatar">
        <LogoMark size={28} />
      </span>
      <div className="bubble bubble--assistant">
        <div className="markdown">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              table: ({ node: _node, ...props }) => (
                <div className="table-scroll">
                  <table {...props} />
                </div>
              ),
              a: ({ node: _node, ...props }) => <a {...props} target="_blank" rel="noreferrer" />,
            }}
          >
            {message.content}
          </ReactMarkdown>
        </div>
        <div className="bubble__actions">
          <CopyButton text={message.content} />
        </div>
      </div>
    </div>
  );
});

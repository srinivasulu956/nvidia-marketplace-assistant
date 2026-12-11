import { useLayoutEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";

const MAX_LENGTH = 1500;
const MAX_HEIGHT_PX = 180;
const COUNTER_THRESHOLD = 1200;

type ComposerProps = {
  disabled: boolean;
  onSend: (question: string) => void;
};

export function Composer({ disabled, onSend }: ComposerProps) {
  const [draft, setDraft] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useLayoutEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = "auto";
    textarea.style.height = `${Math.min(textarea.scrollHeight, MAX_HEIGHT_PX)}px`;
  }, [draft]);

  const canSend = !disabled && draft.trim().length > 0;

  function submit(event?: FormEvent) {
    event?.preventDefault();
    if (!canSend) return;
    onSend(draft);
    setDraft("");
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      submit();
    }
  }

  return (
    <form className="composer" onSubmit={submit}>
      <label className="visually-hidden" htmlFor="question">
        Your question
      </label>
      <textarea
        id="question"
        ref={textareaRef}
        className="composer__input"
        rows={1}
        maxLength={MAX_LENGTH}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Ask about a product, compare two, or describe what you need…"
      />
      <div className="composer__footer">
        <span className="composer__hint">
          Enter to send · Shift+Enter for a new line
          {draft.length > COUNTER_THRESHOLD && ` · ${draft.length}/${MAX_LENGTH}`}
        </span>
        <button className="button button--primary" type="submit" disabled={!canSend}>
          Send
        </button>
      </div>
    </form>
  );
}

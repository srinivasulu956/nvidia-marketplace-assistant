import { useState, type FormEvent } from "react";
import { ApiError, checkAccess, type AssistantMode } from "../lib/api";
import { DemoNotice } from "./DemoNotice";
import { LogoMark } from "./LogoMark";

type AccessGateProps = {
  initialError?: string | null;
  onUnlocked: (accessCode: string, mode: AssistantMode) => void;
};

export function AccessGate({ initialError = null, onUnlocked }: AccessGateProps) {
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(initialError);
  const [checking, setChecking] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmed = code.trim();
    if (!trimmed) {
      setError("Please enter the access code.");
      return;
    }
    setChecking(true);
    setError(null);
    try {
      const { mode } = await checkAccess(trimmed);
      onUnlocked(trimmed, mode);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Something went wrong. Please try again.");
      setChecking(false);
    }
  }

  return (
    <main className="gate">
      <form className="gate__card" onSubmit={handleSubmit} noValidate>
        <LogoMark size={44} />
        <h1 className="gate__title">Jetson Product Assistant</h1>
        <p className="gate__text">
          A demo assistant that answers product questions from 20 NVIDIA Jetson and partner datasheets, citing the
          datasheet and page for every number.
        </p>
        <label className="field-label" htmlFor="access-code">
          Access code
        </label>
        <input
          id="access-code"
          className="text-input"
          type="password"
          autoComplete="off"
          autoFocus
          value={code}
          onChange={(event) => setCode(event.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "access-error" : undefined}
          placeholder="Enter the code you received"
        />
        {error && (
          <p id="access-error" className="form-error" role="alert">
            {error}
          </p>
        )}
        <button className="button button--primary button--block" type="submit" disabled={checking}>
          {checking ? "Checking…" : "Open the assistant"}
        </button>
        <DemoNotice compact />
        <p className="gate__note">Demo built for a Rapidflare take-home exercise. Not affiliated with NVIDIA.</p>
      </form>
    </main>
  );
}

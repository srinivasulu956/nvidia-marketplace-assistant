import { useCallback, useState } from "react";
import { AccessGate } from "./components/AccessGate";
import { ChatView } from "./components/ChatView";
import type { AssistantMode } from "./lib/api";

const ACCESS_CODE_KEY = "assistant-access-code";
const MODE_KEY = "assistant-mode";

function readSession(key: string) {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeSession(key: string, value: string | null) {
  try {
    if (value === null) sessionStorage.removeItem(key);
    else sessionStorage.setItem(key, value);
  } catch {
    return;
  }
}

export default function App() {
  const [accessCode, setAccessCode] = useState<string | null>(() => readSession(ACCESS_CODE_KEY));
  const [mode, setMode] = useState<AssistantMode>(() => (readSession(MODE_KEY) === "live" ? "live" : "demo"));
  const [lockReason, setLockReason] = useState<string | null>(null);

  const unlock = useCallback((code: string, nextMode: AssistantMode) => {
    writeSession(ACCESS_CODE_KEY, code);
    writeSession(MODE_KEY, nextMode);
    setLockReason(null);
    setMode(nextMode);
    setAccessCode(code);
  }, []);

  const lock = useCallback((reason?: string) => {
    writeSession(ACCESS_CODE_KEY, null);
    setLockReason(reason ?? null);
    setAccessCode(null);
  }, []);

  const changeMode = useCallback((nextMode: AssistantMode) => {
    writeSession(MODE_KEY, nextMode);
    setMode(nextMode);
  }, []);

  if (!accessCode) return <AccessGate initialError={lockReason} onUnlocked={unlock} />;
  return <ChatView accessCode={accessCode} mode={mode} onModeChange={changeMode} onLock={lock} />;
}

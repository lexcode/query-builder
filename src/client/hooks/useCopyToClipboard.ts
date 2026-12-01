import { useEffect, useState } from "react";

export type CopyState = "idle" | "copied" | "error";

const RESET_DELAY_MS = 2500;

export function useCopyToClipboard(text: string) {
  const [copyState, setCopyState] = useState<CopyState>("idle");

  useEffect(() => {
    if (copyState === "idle") return;
    const timer = window.setTimeout(() => setCopyState("idle"), RESET_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [copyState]);

  const copy = async () => {
    if (!text) return;
    try {
      if (!navigator.clipboard) throw new Error("Clipboard API unavailable");
      await navigator.clipboard.writeText(text);
      setCopyState("copied");
    } catch {
      setCopyState("error");
    }
  };

  return { copyState, copy };
}


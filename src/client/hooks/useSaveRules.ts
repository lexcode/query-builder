import { useCallback, useState } from "react";
import axios from "axios";
import type { QueryPayload } from "@/types/query";

export type SaveStatus = "idle" | "saving" | "saved" | "error";

export function useSaveRules() {
  const [status, setStatus] = useState<SaveStatus>("idle");
  const [error, setError] = useState<string>();

  const save = useCallback(async (payload: QueryPayload) => {
    setStatus("saving");
    setError(undefined);
    try {
      await axios.post("/api/save-rules", payload);
      setStatus("saved");
    } catch (cause) {
      setStatus("error");
      setError(cause instanceof Error ? cause.message : "Unknown error");
    }
  }, []);

  const reset = useCallback(() => {
    setStatus("idle");
    setError(undefined);
  }, []);

  return { status, error, save, reset };
}


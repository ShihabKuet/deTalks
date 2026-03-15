// hooks/useAutosave.ts
import { useEffect, useRef, useCallback } from "react";
import { toast } from "sonner";

interface AutosaveOptions {
  postId?:  string;
  enabled?: boolean;
  interval?: number; // ms between autosaves (default: 30s)
  onSave?:  (data: Record<string, unknown>) => Promise<void>;
}

/**
 * Periodically saves draft data to the API.
 * - Only saves if data has changed since the last save
 * - Shows a subtle toast on success / error
 * - Saves immediately on window "beforeunload" if there are unsaved changes
 */
export function useAutosave(
  data: Record<string, unknown>,
  { postId, enabled = true, interval = 30_000, onSave }: AutosaveOptions
) {
  const lastSaved  = useRef<string>("");
  const saving     = useRef(false);
  const dataRef    = useRef(data);

  // Keep a fresh reference so the interval callback sees current data
  useEffect(() => { dataRef.current = data; }, [data]);

  const save = useCallback(async (silent = false) => {
    if (!postId || !enabled || saving.current) return;

    const serialized = JSON.stringify(dataRef.current);
    if (serialized === lastSaved.current) return; // no changes

    saving.current = true;
    try {
      if (onSave) {
        await onSave(dataRef.current);
      } else {
        const res = await fetch(`/api/posts/${postId}`, {
          method:  "PATCH",
          headers: { "Content-Type": "application/json" },
          body:    serialized,
        });
        if (!res.ok) throw new Error("Autosave failed");
      }

      lastSaved.current = serialized;
      if (!silent) toast.success("Draft saved", { duration: 1500, id: "autosave" });
    } catch {
      if (!silent) toast.error("Autosave failed", { duration: 2000, id: "autosave" });
    } finally {
      saving.current = false;
    }
  }, [postId, enabled, onSave]);

  // Periodic autosave
  useEffect(() => {
    if (!enabled || !postId) return;
    const id = setInterval(() => save(false), interval);
    return () => clearInterval(id);
  }, [enabled, postId, interval, save]);

  // Save on page unload
  useEffect(() => {
    if (!enabled || !postId) return;
    const handler = () => save(true);
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [enabled, postId, save]);

  return { saveNow: save };
}

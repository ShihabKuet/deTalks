// hooks/useKeyboard.ts
import { useEffect } from "react";

type Key = string;
type Modifiers = { meta?: boolean; ctrl?: boolean; shift?: boolean; alt?: boolean };

/**
 * Register a global keyboard shortcut.
 *
 * Usage:
 *   useKeyboard("k", { meta: true }, () => openSearch())
 *   useKeyboard("Escape", {}, () => closeModal())
 */
export function useKeyboard(
  key: Key,
  modifiers: Modifiers,
  callback: (e: KeyboardEvent) => void,
  options: { enabled?: boolean; preventDefault?: boolean } = {}
) {
  const { enabled = true, preventDefault = true } = options;

  useEffect(() => {
    if (!enabled) return;

    const handler = (e: KeyboardEvent) => {
      const matchKey  = e.key.toLowerCase() === key.toLowerCase();
      const matchMeta = modifiers.meta   ? e.metaKey  || e.ctrlKey  : true;
      const matchCtrl = modifiers.ctrl   ? e.ctrlKey               : true;
      const matchShift= modifiers.shift  ? e.shiftKey              : true;
      const matchAlt  = modifiers.alt    ? e.altKey                : true;

      // If modifiers specified, ensure non-specified ones are not pressed
      const noExtraMeta  = !modifiers.meta  ? !e.metaKey  : true;
      const noExtraCtrl  = !modifiers.ctrl  ? !e.ctrlKey  : true;

      if (matchKey && matchMeta && matchCtrl && matchShift && matchAlt) {
        if (preventDefault) e.preventDefault();
        callback(e);
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [key, modifiers.meta, modifiers.ctrl, modifiers.shift, modifiers.alt, callback, enabled, preventDefault]);
}

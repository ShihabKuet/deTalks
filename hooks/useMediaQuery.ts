// hooks/useMediaQuery.ts
import { useEffect, useState } from "react";

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(query);
    setMatches(mq.matches);
    const handler = (e: MediaQueryListEvent) => setMatches(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, [query]);

  return matches;
}

// Convenience hooks
export const useIsMobile  = () => useMediaQuery("(max-width: 639px)");
export const useIsTablet  = () => useMediaQuery("(max-width: 1023px)");
export const useIsDark    = () => useMediaQuery("(prefers-color-scheme: dark)");
export const useIsReduced = () => useMediaQuery("(prefers-reduced-motion: reduce)");

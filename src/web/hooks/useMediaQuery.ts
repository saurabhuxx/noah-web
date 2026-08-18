import { useSyncExternalStore } from "react";

/**
 * Reads a media query without the mount-flash that useState+useEffect causes:
 * useSyncExternalStore gives the correct value on the very first render.
 */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    // Server/prerender fallback — assume the mobile-first layout.
    () => false,
  );
}

/** Breakpoints match the ones in layout.css; keep the two in sync. */
export const useIsMobile = () => useMediaQuery("(max-width: 899px)");
export const useIsCompact = () => useMediaQuery("(max-width: 1199px)");
export const useIsSmall = () => useMediaQuery("(max-width: 599px)");
export const usePrefersReducedMotion = () =>
  useMediaQuery("(prefers-reduced-motion: reduce)");
/** True for touch-primary devices, where hover affordances must not be the
 *  only way to reach an action. */
export const useIsTouch = () => useMediaQuery("(hover: none) and (pointer: coarse)");

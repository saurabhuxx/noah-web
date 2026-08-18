import { useCallback } from "react";
import { useSearchParams } from "react-router";

/**
 * Keeps a piece of view state in the URL so tabs, filters, search terms and
 * pagination survive refresh, deep-link correctly, and respond to browser
 * back/forward — the mobile app held all of this in component state, which is
 * exactly the thing that breaks on the web.
 *
 * Values equal to `fallback` are removed from the query string, keeping URLs
 * clean for the default view.
 */
export function useQueryState<T extends string>(
  key: string,
  fallback: T,
  allowed?: readonly T[],
): [T, (next: T, opts?: { replace?: boolean }) => void] {
  const [params, setParams] = useSearchParams();

  const raw = params.get(key);
  const value: T =
    raw !== null && (!allowed || (allowed as readonly string[]).includes(raw))
      ? (raw as T)
      : fallback;

  const setValue = useCallback(
    (next: T, opts?: { replace?: boolean }) => {
      setParams(
        (current) => {
          const draft = new URLSearchParams(current);
          if (next === fallback) draft.delete(key);
          else draft.set(key, next);
          return draft;
        },
        // Filter tweaks replace so the back button leaves the page rather than
        // stepping through every intermediate filter combination. Tab switches
        // push, because "back" should undo them.
        { replace: opts?.replace ?? false },
      );
    },
    [fallback, key, setParams],
  );

  return [value, setValue];
}

/** Free-text variant for search boxes (no allow-list). */
export function useQueryText(
  key: string,
): [string, (next: string) => void] {
  const [params, setParams] = useSearchParams();
  const value = params.get(key) ?? "";

  const setValue = useCallback(
    (next: string) => {
      setParams(
        (current) => {
          const draft = new URLSearchParams(current);
          if (next.trim() === "") draft.delete(key);
          else draft.set(key, next);
          return draft;
        },
        { replace: true },
      );
    },
    [key, setParams],
  );

  return [value, setValue];
}

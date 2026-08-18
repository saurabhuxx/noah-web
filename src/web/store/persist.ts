import type { AppState } from "../../app/types";

/**
 * AppState carries Maps and Sets (sentRequests, matches, receivedRequests,
 * likedPosts, savedPosts, wishlist). JSON drops both, so we tag them on the way
 * out and rebuild them on the way in. Without this, a refresh silently emptied
 * every match and cart flag while leaving the rest of the state intact — the
 * worst kind of persistence bug.
 */

const MAP_TAG = "__map__";
const SET_TAG = "__set__";

type Tagged = { [MAP_TAG]?: unknown[][] } & { [SET_TAG]?: unknown[] };

function replacer(_key: string, value: unknown): unknown {
  if (value instanceof Map) return { [MAP_TAG]: Array.from(value.entries()) };
  if (value instanceof Set) return { [SET_TAG]: Array.from(value.values()) };
  return value;
}

function reviver(_key: string, value: unknown): unknown {
  if (value && typeof value === "object") {
    const tagged = value as Tagged;
    if (Array.isArray(tagged[MAP_TAG])) return new Map(tagged[MAP_TAG] as [unknown, unknown][]);
    if (Array.isArray(tagged[SET_TAG])) return new Set(tagged[SET_TAG]);
  }
  return value;
}

const STATE_KEY = "noah.state.v1";
const SESSION_KEY = "noah.session.v1";

export interface Session {
  /** True once the user has signed up or signed in. Gates protected routes. */
  authenticated: boolean;
  /** ISO timestamp of pet registration; null until onboarding completes. */
  onboardedAt: string | null;
}

export const ANONYMOUS_SESSION: Session = { authenticated: false, onboardedAt: null };

/** Storage can throw in private mode or when the quota is exhausted. */
function safeRead(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeWrite(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* Persistence is a convenience, never a correctness requirement. */
  }
}

export function loadState(fallback: AppState): AppState {
  const raw = safeRead(STATE_KEY);
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw, reviver) as Partial<AppState>;
    // Merge over the seed so newly added state keys are never `undefined`
    // for consumers written against the current AppState shape.
    return { ...fallback, ...parsed };
  } catch {
    return fallback;
  }
}

export function saveState(state: AppState): void {
  // `screen` is mobile navigation state; the web derives location from the URL.
  const { screen: _screen, ...rest } = state;
  safeWrite(STATE_KEY, JSON.stringify(rest, replacer));
}

export function loadSession(): Session {
  const raw = safeRead(SESSION_KEY);
  if (!raw) return ANONYMOUS_SESSION;
  try {
    return { ...ANONYMOUS_SESSION, ...(JSON.parse(raw) as Partial<Session>) };
  } catch {
    return ANONYMOUS_SESSION;
  }
}

export function saveSession(session: Session): void {
  safeWrite(SESSION_KEY, JSON.stringify(session));
}

export function clearPersisted(): void {
  try {
    window.localStorage.removeItem(STATE_KEY);
    window.localStorage.removeItem(SESSION_KEY);
  } catch {
    /* ignore */
  }
}

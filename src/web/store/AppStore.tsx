import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from "react";

import type { Action, AppState } from "../../app/types";
import { INITIAL_STATE, reducer } from "../../app/reducer";
import {
  ANONYMOUS_SESSION,
  clearPersisted,
  loadSession,
  loadState,
  saveSession,
  saveState,
  type Session,
} from "./persist";

/**
 * The web app reuses the mobile app's reducer and seed data verbatim
 * (src/app/reducer.ts, src/app/data.ts). That module is the product's business
 * logic contract — matching rules, cart maths, adoption request lifecycle — and
 * is deliberately not forked here. This provider only adds what the web needs
 * on top: persistence across reloads and an explicit session boundary.
 */

interface AppStoreValue {
  state: AppState;
  dispatch: React.Dispatch<Action>;
  session: Session;
  /** Sign in to an existing (already onboarded) account. */
  signIn: () => void;
  /** Create a new account — onboarding is still pending. */
  signUp: () => void;
  signOut: () => void;
  completeOnboarding: () => void;
  /** Wipes persisted state and returns to the seeded demo data. */
  resetDemo: () => void;
}

const AppStoreContext = createContext<AppStoreValue | null>(null);

export function AppStoreProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, INITIAL_STATE, loadState);
  const [session, setSession] = useState<Session>(loadSession);

  // Persist on idle rather than on every keystroke-driven dispatch.
  const writeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latest = useRef(state);
  latest.current = state;

  useEffect(() => {
    if (writeTimer.current) clearTimeout(writeTimer.current);
    writeTimer.current = setTimeout(() => saveState(state), 250);
    return () => {
      if (writeTimer.current) clearTimeout(writeTimer.current);
    };
  }, [state]);

  /*
   * The debounce above would silently drop the last change if the page went
   * away inside its window — add an item to the cart and hit reload and the
   * item was gone. Flush synchronously whenever the page is being hidden,
   * which covers reload, tab close, and backgrounding on mobile. `pagehide`
   * plus `visibilitychange` is the pair that fires reliably on iOS Safari,
   * where `beforeunload` often does not.
   */
  useEffect(() => {
    const flush = () => saveState(latest.current);
    const onVisibility = () => {
      if (document.visibilityState === "hidden") flush();
    };
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  useEffect(() => saveSession(session), [session]);

  const signIn = useCallback(
    () =>
      setSession((s) => ({
        authenticated: true,
        // The demo account ships with a registered pet, so signing in must not
        // drop the user back into onboarding.
        onboardedAt: s.onboardedAt ?? new Date().toISOString(),
      })),
    [],
  );

  const signUp = useCallback(
    () => setSession({ authenticated: true, onboardedAt: null }),
    [],
  );

  const completeOnboarding = useCallback(
    () =>
      setSession((s) => ({
        authenticated: true,
        onboardedAt: s.onboardedAt ?? new Date().toISOString(),
      })),
    [],
  );

  const signOut = useCallback(() => {
    setSession(ANONYMOUS_SESSION);
  }, []);

  const resetDemo = useCallback(() => {
    clearPersisted();
    window.location.assign("/");
  }, []);

  const value = useMemo<AppStoreValue>(
    () => ({ state, dispatch, session, signIn, signUp, signOut, completeOnboarding, resetDemo }),
    [state, session, signIn, signUp, signOut, completeOnboarding, resetDemo],
  );

  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>;
}

export function useAppStore(): AppStoreValue {
  const ctx = useContext(AppStoreContext);
  if (!ctx) throw new Error("useAppStore must be used inside <AppStoreProvider>");
  return ctx;
}

/** Convenience hooks so components don't destructure the whole store. */
export function useAppState(): AppState {
  return useAppStore().state;
}

export function useDispatch(): React.Dispatch<Action> {
  return useAppStore().dispatch;
}

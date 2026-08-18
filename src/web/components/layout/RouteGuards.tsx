import React from "react";
import { Navigate, Outlet, useLocation } from "react-router";

import { useAppStore } from "../../store/AppStore";

/**
 * Preserves the mobile app's entry gate: the product is only usable once an
 * account exists (splash → welcome → signup → add pet → GPID → home). Guests
 * hitting a deep link are sent to /welcome with the intended destination
 * remembered, so they land where they meant to after signing in.
 */
export function RequireAuth() {
  const { session } = useAppStore();
  const location = useLocation();

  if (!session.authenticated) {
    return (
      <Navigate
        to="/welcome"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    );
  }

  return <Outlet />;
}

/**
 * Some destinations additionally need a registered pet — the app's own rule
 * that a pet profile (and its GPID) must exist before you can post, book,
 * match or check out.
 */
export function RequirePet() {
  const { session, state } = useAppStore();
  const location = useLocation();

  const hasPet = state.ownerPets.length > 0 || Boolean(state.petProfile.gpid);
  if (session.authenticated && !hasPet) {
    return (
      <Navigate
        to="/onboarding/pet"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    );
  }

  return <Outlet />;
}

/**
 * Signed-in users should not sit on the marketing/auth screens. Where they go
 * depends on how far they got: a brand-new account still owes us a pet, so it
 * resumes the registration wizard instead of landing on the dashboard.
 */
export function RedirectIfAuthed() {
  const { session } = useAppStore();
  const location = useLocation();

  if (!session.authenticated) return <Outlet />;

  // RequireAuth stashes the page the guest was trying to reach; send them
  // there rather than dropping everyone on the dashboard.
  const from = (location.state as { from?: string } | null)?.from;
  if (!session.onboardedAt) return <Navigate to="/onboarding/pet" replace state={{ from }} />;
  return <Navigate to={from ?? "/home"} replace />;
}

import React from "react";
import { Link, isRouteErrorResponse, useRouteError } from "react-router";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";

/**
 * Route-level error boundary. Users get a plain-language explanation and a way
 * out; the raw error goes to the console only, never to the page.
 */
export function RouteErrorBoundary() {
  const error = useRouteError();

  const isNotFound = isRouteErrorResponse(error) && error.status === 404;

  if (import.meta.env.DEV) {
    // eslint-disable-next-line no-console
    console.error("Route error:", error);
  }

  return (
    <div className="container container--narrow" style={{ padding: "var(--sp-10) 0" }}>
      <div className="state" role="alert">
        <div className="state__icon state__icon--danger" aria-hidden="true">
          <AlertTriangle size={30} />
        </div>
        <h1 className="state__title">
          {isNotFound ? "We couldn't find that page" : "Something went wrong"}
        </h1>
        <p className="state__body">
          {isNotFound
            ? "The link may be out of date, or the pet, service or product may no longer be listed. Everything else is still working."
            : "This section failed to load. Your data is safe — nothing you saved has been lost."}
        </p>
        <div className="state__actions">
          <Link className="btn btn--primary" to="/home">
            <Home size={16} aria-hidden="true" /> Back to home
          </Link>
          {!isNotFound && (
            <button
              type="button"
              className="btn btn--secondary"
              onClick={() => window.location.reload()}
            >
              <RotateCcw size={16} aria-hidden="true" /> Reload
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

interface State {
  hasError: boolean;
}

/** Catches render errors outside the router (providers, shell chrome). */
export class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    // eslint-disable-next-line no-console
    console.error("Unhandled application error:", error);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="container container--narrow" style={{ padding: "var(--sp-12) var(--sp-4)" }}>
        <div className="state" role="alert">
          <div className="state__icon state__icon--danger" aria-hidden="true">
            <AlertTriangle size={30} />
          </div>
          <h1 className="state__title">Noah hit an unexpected error</h1>
          <p className="state__body">
            Reloading usually clears it. If it keeps happening, your saved data may be
            corrupted — you can reset it from the account menu.
          </p>
          <div className="state__actions">
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => window.location.reload()}
            >
              Reload Noah
            </button>
          </div>
        </div>
      </div>
    );
  }
}

import React from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

import { Button } from "./Button";
import { cx } from "./cx";

interface EmptyStateProps {
  icon?: React.ReactNode;
  emoji?: string;
  title: string;
  /** Say what is empty, why, and what to do next — never just "nothing here". */
  body: string;
  action?: React.ReactNode;
  tone?: "default" | "accent" | "danger";
  /** Promote to <h1> when this state is the page's primary heading. */
  as?: "h1" | "h2" | "h3";
}

export function EmptyState({
  icon,
  emoji,
  title,
  body,
  action,
  tone = "default",
  as: Heading = "h3",
}: EmptyStateProps) {
  return (
    <div className="state">
      <div className={cx("state__icon", tone !== "default" && `state__icon--${tone}`)} aria-hidden="true">
        {emoji ?? icon}
      </div>
      <Heading className="state__title">{title}</Heading>
      <p className="state__body">{body}</p>
      {action && <div className="state__actions">{action}</div>}
    </div>
  );
}

interface ErrorStateProps {
  title?: string;
  body?: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = "Something went wrong",
  body = "We couldn't load this section. Check your connection and try again — nothing you entered has been lost.",
  onRetry,
}: ErrorStateProps) {
  return (
    <div className="state" role="alert">
      <div className="state__icon state__icon--danger" aria-hidden="true">
        <AlertTriangle size={30} />
      </div>
      <h3 className="state__title">{title}</h3>
      <p className="state__body">{body}</p>
      {onRetry && (
        <div className="state__actions">
          <Button variant="secondary" icon={<RefreshCw size={16} />} onClick={onRetry}>
            Try again
          </Button>
        </div>
      )}
    </div>
  );
}

/** Screen-reader announcement for async results that have no visual anchor. */
export function LiveRegion({ message, assertive }: { message: string; assertive?: boolean }) {
  return (
    <p className="sr-only" role="status" aria-live={assertive ? "assertive" : "polite"}>
      {message}
    </p>
  );
}

export function Skeleton({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return <div className={cx("skeleton", className)} style={style} aria-hidden="true" />;
}

/** Card-shaped placeholder used while a list is loading. */
export function SkeletonCard() {
  return (
    <div className="card card--pad" aria-hidden="true">
      <Skeleton className="skeleton--media" />
      <div style={{ marginTop: "var(--sp-4)" }}>
        <Skeleton className="skeleton--title" />
        <Skeleton className="skeleton--text" />
        <Skeleton className="skeleton--text" style={{ width: "70%" }} />
      </div>
    </div>
  );
}

export function SkeletonList({ count = 3 }: { count?: number }) {
  return (
    <div className="grid grid--cards" role="status" aria-label="Loading content">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
      <span className="sr-only">Loading…</span>
    </div>
  );
}

interface CalloutProps {
  tone?: "accent" | "trust" | "warn" | "danger" | "neutral";
  icon?: React.ReactNode;
  children: React.ReactNode;
  /** Set for messages that should be announced when they appear. */
  role?: "alert" | "status";
  className?: string;
  style?: React.CSSProperties;
}

export function Callout({ tone = "neutral", icon, children, role, className, style }: CalloutProps) {
  return (
    <div
      className={cx("callout", tone !== "neutral" && `callout--${tone}`, className)}
      role={role}
      style={style}
    >
      {icon && (
        <span className="callout__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <div className="grow">{children}</div>
    </div>
  );
}

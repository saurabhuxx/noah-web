import React from "react";
import { Link, type LinkProps } from "react-router";

import { cx } from "./cx";

type Variant = "primary" | "secondary" | "ghost" | "quiet" | "trust" | "danger" | "inverse";
type Size = "sm" | "md" | "lg";

interface Common {
  variant?: Variant;
  size?: Size;
  block?: boolean;
  pill?: boolean;
  loading?: boolean;
  /** Leading icon element — decorative, so it is hidden from assistive tech. */
  icon?: React.ReactNode;
  iconEnd?: React.ReactNode;
}

function classes({ variant = "primary", size = "md", block, pill, loading }: Common, extra?: string) {
  return cx(
    "btn",
    `btn--${variant}`,
    size !== "md" && `btn--${size}`,
    block && "btn--block",
    pill && "btn--pill",
    loading && "btn--loading",
    extra,
  );
}

export type ButtonProps = Common &
  React.ButtonHTMLAttributes<HTMLButtonElement> & { children?: React.ReactNode };

export function Button({
  variant,
  size,
  block,
  pill,
  loading,
  icon,
  iconEnd,
  className,
  children,
  disabled,
  type = "button",
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={classes({ variant, size, block, pill, loading }, className)}
      disabled={disabled || loading}
      // Announce the pending state rather than leaving a silently dead button.
      aria-busy={loading || undefined}
      {...rest}
    >
      {icon && <span aria-hidden="true">{icon}</span>}
      {children}
      {iconEnd && <span aria-hidden="true">{iconEnd}</span>}
    </button>
  );
}

export type ButtonLinkProps = Common & LinkProps & { children?: React.ReactNode };

/** Navigation that looks like a button but is a real anchor — so it supports
 *  middle-click, "open in new tab", and is announced as a link. */
export function ButtonLink({
  variant,
  size,
  block,
  pill,
  icon,
  iconEnd,
  className,
  children,
  ...rest
}: ButtonLinkProps) {
  return (
    <Link className={classes({ variant, size, block, pill }, className)} {...rest}>
      {icon && <span aria-hidden="true">{icon}</span>}
      {children}
      {iconEnd && <span aria-hidden="true">{iconEnd}</span>}
    </Link>
  );
}

interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Required: icon-only controls have no visible text to name them. */
  label: string;
  tone?: "default" | "bare" | "overlay";
  size?: "sm" | "md";
  badge?: number;
  children: React.ReactNode;
}

export function IconButton({
  label,
  tone = "default",
  size = "md",
  badge,
  className,
  children,
  type = "button",
  ...rest
}: IconButtonProps) {
  return (
    <button
      type={type}
      className={cx(
        "icon-btn",
        tone !== "default" && `icon-btn--${tone}`,
        size === "sm" && "icon-btn--sm",
        className,
      )}
      aria-label={label}
      title={label}
      {...rest}
    >
      <span aria-hidden="true">{children}</span>
      {!!badge && badge > 0 && (
        <span className="icon-btn__badge" aria-hidden="true">
          {badge > 99 ? "99+" : badge}
        </span>
      )}
    </button>
  );
}

interface IconLinkProps extends LinkProps {
  label: string;
  tone?: "default" | "bare" | "overlay";
  size?: "sm" | "md";
  badge?: number;
  children: React.ReactNode;
}

export function IconLink({
  label,
  tone = "default",
  size = "md",
  badge,
  className,
  children,
  ...rest
}: IconLinkProps) {
  return (
    <Link
      className={cx(
        "icon-btn",
        tone !== "default" && `icon-btn--${tone}`,
        size === "sm" && "icon-btn--sm",
        className,
      )}
      aria-label={label}
      title={label}
      {...rest}
    >
      <span aria-hidden="true">{children}</span>
      {!!badge && badge > 0 && (
        <span className="icon-btn__badge" aria-hidden="true">
          {badge > 99 ? "99+" : badge}
        </span>
      )}
      {!!badge && badge > 0 && <span className="sr-only">{badge} new</span>}
    </Link>
  );
}

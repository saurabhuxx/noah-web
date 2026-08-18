import React from "react";
import { Link } from "react-router";
import { ChevronRight, Shield, Star } from "lucide-react";

import { cx } from "./cx";

/* ═══ Avatar ═══════════════════════════════════════════════════════════════ */

interface AvatarProps {
  src?: string;
  name: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  ring?: boolean;
  /** Green presence dot. */
  online?: boolean;
  className?: string;
}

export function Avatar({ src, name, size = "md", ring, online, className }: AvatarProps) {
  const initials = name
    .trim()
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const avatar = (
    <span
      className={cx("avatar", size !== "md" && `avatar--${size}`, ring && "avatar--ring", className)}
    >
      {src ? <img src={src} alt="" loading="lazy" /> : <span aria-hidden="true">{initials}</span>}
    </span>
  );

  if (!online) return avatar;
  return (
    <span className="avatar-wrap">
      {avatar}
      <span className="avatar-wrap__dot" aria-hidden="true" />
      <span className="sr-only">Online</span>
    </span>
  );
}

/* ═══ Badges ═══════════════════════════════════════════════════════════════ */

type BadgeTone =
  | "accent"
  | "trust"
  | "warn"
  | "danger"
  | "neutral"
  | "solid-trust"
  | "solid-accent"
  | "solid-danger"
  | "overlay";

export function Badge({
  tone = "neutral",
  icon,
  children,
  className,
}: {
  tone?: BadgeTone;
  icon?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span className={cx("badge", `badge--${tone}`, className)}>
      {icon && <span aria-hidden="true">{icon}</span>}
      {children}
    </span>
  );
}

/** Global Pet ID badge. Teal is reserved for verified identity across the
 *  product — never reuse it for generic success. */
export function GpidBadge({ gpid, size = "md" }: { gpid: string; size?: "sm" | "md" }) {
  return (
    <span className={cx("gpid", size === "sm" && "gpid--sm")}>
      <Shield size={size === "sm" ? 10 : 12} strokeWidth={2.5} aria-hidden="true" />
      <span className="sr-only">Global Pet ID: </span>
      {gpid}
    </span>
  );
}

const STATUS_CONFIG: Record<
  string,
  { label: string; color: string; bg: string; dot: string }
> = {
  confirmed: { label: "Upcoming", color: "var(--trust-text)", bg: "var(--trust-soft)", dot: "var(--n-green)" },
  completed: { label: "Completed", color: "var(--text-muted)", bg: "var(--bg-sunken)", dot: "var(--text-muted)" },
  cancelled: { label: "Cancelled", color: "var(--danger-text)", bg: "var(--danger-soft)", dot: "var(--danger)" },
  delivered: { label: "Delivered", color: "var(--trust-text)", bg: "var(--trust-soft)", dot: "var(--n-green)" },
  "in-transit": { label: "In Transit", color: "var(--warn-text)", bg: "var(--warn-soft)", dot: "var(--warn)" },
  pending: { label: "Pending", color: "var(--warn-text)", bg: "var(--warn-soft)", dot: "var(--warn)" },
  approved: { label: "Approved", color: "var(--trust-text)", bg: "var(--trust-soft)", dot: "var(--n-green)" },
  declined: { label: "Declined", color: "var(--danger-text)", bg: "var(--danger-soft)", dot: "var(--danger)" },
  accepted: { label: "Accepted", color: "var(--trust-text)", bg: "var(--trust-soft)", dot: "var(--n-green)" },
};

/** Status is never colour-only — the label carries the meaning. */
export function StatusPill({ status, label }: { status: string; label?: string }) {
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.completed;
  return (
    <span className="status-pill" style={{ background: cfg.bg, color: cfg.color }}>
      <span className="status-pill__dot" style={{ background: cfg.dot }} aria-hidden="true" />
      {label ?? cfg.label}
    </span>
  );
}

/* ═══ Rating ═══════════════════════════════════════════════════════════════ */

export function Rating({
  value,
  count,
  showStars = false,
}: {
  value: number;
  count?: number;
  showStars?: boolean;
}) {
  return (
    <span className="rating">
      {showStars ? (
        <span className="rating__stars" aria-hidden="true">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              size={12}
              fill={i < Math.round(value) ? "currentColor" : "none"}
              color={i < Math.round(value) ? "currentColor" : "var(--border-strong)"}
            />
          ))}
        </span>
      ) : (
        <Star size={12} fill="var(--n-amber)" color="var(--n-amber)" aria-hidden="true" />
      )}
      <span>{value.toFixed(1)}</span>
      {count !== undefined && <span className="rating__count">({count.toLocaleString("en-IN")})</span>}
      <span className="sr-only">
        out of 5{count !== undefined ? `, from ${count} reviews` : ""}
      </span>
    </span>
  );
}

/* ═══ Progress ═════════════════════════════════════════════════════════════ */

export function ProgressBar({
  value,
  label,
  tone,
  thin,
}: {
  value: number;
  label: string;
  tone?: "trust" | "danger";
  thin?: boolean;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div
      className={cx("progress", tone && `progress--${tone}`, thin && "progress--thin")}
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <div className="progress__bar" style={{ width: `${clamped}%` }} />
    </div>
  );
}

/* ═══ Tabs ═════════════════════════════════════════════════════════════════ */

export interface TabItem<T extends string> {
  id: T;
  label: string;
  count?: number;
  icon?: React.ReactNode;
}

/**
 * Tab list with full keyboard support (arrows, Home, End). Panels are wired via
 * aria-controls by the caller passing matching ids.
 */
export function Tabs<T extends string>({
  items,
  value,
  onChange,
  label,
  variant = "segmented",
  idPrefix,
}: {
  items: readonly TabItem<T>[];
  value: T;
  onChange: (next: T) => void;
  label: string;
  variant?: "segmented" | "underline";
  idPrefix: string;
}) {
  const onKeyDown = (event: React.KeyboardEvent) => {
    const focusedId = (document.activeElement as HTMLElement | null)?.id;
    const focusedIndex = items.findIndex((i) => `${idPrefix}-tab-${i.id}` === focusedId);
    const index = focusedIndex >= 0 ? focusedIndex : items.findIndex((i) => i.id === value);
    let next = index;
    if (event.key === "ArrowRight") next = (index + 1) % items.length;
    else if (event.key === "ArrowLeft") next = (index - 1 + items.length) % items.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = items.length - 1;
    else return;
    event.preventDefault();
    onChange(items[next].id);
    document.getElementById(`${idPrefix}-tab-${items[next].id}`)?.focus();
  };

  return (
    <div
      className={cx("tabs", variant === "underline" && "tabs--underline")}
      role="tablist"
      aria-label={label}
      onKeyDown={onKeyDown}
    >
      {items.map((item) => {
        const selected = item.id === value;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            id={`${idPrefix}-tab-${item.id}`}
            className="tab"
            aria-selected={selected}
            aria-controls={`${idPrefix}-panel-${item.id}`}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(item.id)}
          >
            {item.icon && <span aria-hidden="true">{item.icon}</span>}
            {item.label}
            {item.count !== undefined && item.count > 0 && (
              <span className="tab__count">{item.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function TabPanel<T extends string>({
  id,
  value,
  idPrefix,
  children,
}: {
  id: T;
  value: T;
  idPrefix: string;
  children: React.ReactNode;
}) {
  if (id !== value) return null;
  return (
    <div
      role="tabpanel"
      id={`${idPrefix}-panel-${id}`}
      aria-labelledby={`${idPrefix}-tab-${id}`}
      tabIndex={0}
    >
      {children}
    </div>
  );
}

/* ═══ Misc ═════════════════════════════════════════════════════════════════ */

export function SectionHeading({
  title,
  subtitle,
  action,
  level = 2,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  level?: 2 | 3;
}) {
  const Tag = (`h${level}` as const);
  return (
    <div className="section__head">
      <div className="grow">
        <Tag className="section__title">{title}</Tag>
        {subtitle && <p className="section__sub">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function SettingsRow({
  icon,
  label,
  value,
  to,
  onClick,
  danger,
}: {
  icon: React.ReactNode;
  label: string;
  value?: string;
  to?: string;
  onClick?: () => void;
  danger?: boolean;
}) {
  const inner = (
    <>
      <span className="settings-row__icon" aria-hidden="true">
        {icon}
      </span>
      <span className="settings-row__label">{label}</span>
      {value && <span className="settings-row__value">{value}</span>}
      <ChevronRight size={16} className="muted" aria-hidden="true" />
    </>
  );

  const className = cx("settings-row", danger && "settings-row--danger");

  if (to) {
    return (
      <Link className={className} to={to}>
        {inner}
      </Link>
    );
  }
  return (
    <button type="button" className={className} onClick={onClick}>
      {inner}
    </button>
  );
}

export function DetailTile({
  icon,
  label,
  value,
  accent,
}: {
  icon: string;
  label: string;
  value: string;
  accent?: string;
}) {
  return (
    <div className="detail-tile">
      <div className="detail-tile__icon" aria-hidden="true">
        {icon}
      </div>
      <div className="detail-tile__label">{label}</div>
      <div className="detail-tile__value" style={accent ? { color: accent } : undefined}>
        {value}
      </div>
    </div>
  );
}

export function Stat({
  value,
  label,
  to,
  onClick,
  color,
}: {
  value: React.ReactNode;
  label: string;
  to?: string;
  onClick?: () => void;
  color?: string;
}) {
  const inner = (
    <>
      <span className="stat__value" style={color ? { color } : undefined}>
        {value}
      </span>
      <span className="stat__label">{label}</span>
    </>
  );
  if (to) {
    return (
      <Link className="stat" to={to}>
        {inner}
      </Link>
    );
  }
  if (onClick) {
    return (
      <button type="button" className="stat" onClick={onClick}>
        {inner}
      </button>
    );
  }
  return <div className="stat">{inner}</div>;
}

/** Photo dot indicators — clickable, labelled, keyboard reachable. */
export function PhotoDots({
  count,
  index,
  onSelect,
  tone = "light",
}: {
  count: number;
  index: number;
  onSelect: (i: number) => void;
  tone?: "light" | "ink";
}) {
  if (count <= 1) return null;
  return (
    <div className={cx("dots", tone === "ink" && "dots--ink")} role="tablist" aria-label="Photos">
      {Array.from({ length: count }).map((_, i) => (
        <button
          key={i}
          type="button"
          role="tab"
          aria-selected={i === index}
          aria-current={i === index}
          aria-label={`Photo ${i + 1} of ${count}`}
          className="dots__dot"
          onClick={() => onSelect(i)}
          style={{ border: "none", padding: 0, cursor: "pointer" }}
        />
      ))}
    </div>
  );
}

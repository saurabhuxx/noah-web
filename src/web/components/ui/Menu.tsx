import React, { useCallback, useEffect, useRef, useState } from "react";

import { useDismissable } from "../../hooks/useFocusTrap";
import { cx } from "./cx";

interface MenuProps {
  /** Renders the trigger; receives the props it must spread. */
  trigger: (props: {
    ref: React.Ref<HTMLButtonElement>;
    onClick: () => void;
    "aria-expanded": boolean;
    "aria-haspopup": "menu";
  }) => React.ReactNode;
  children: (close: () => void) => React.ReactNode;
  align?: "start" | "end";
  label?: string;
}

/**
 * Dropdown menu with roving arrow-key navigation — the web replacement for the
 * mobile app's long-press / overflow sheets. Closes on Escape, outside click,
 * or focus leaving the subtree.
 */
export function Menu({ trigger, children, align = "end", label = "Menu" }: MenuProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => setOpen(false), []);
  const wrapRef = useDismissable<HTMLDivElement>(open, close);
  const listRef = useRef<HTMLDivElement>(null);

  // Return focus to the trigger whenever the menu closes, so keyboard users
  // don't lose their place in the page.
  const wasOpen = useRef(false);
  useEffect(() => {
    if (wasOpen.current && !open) triggerRef.current?.focus();
    wasOpen.current = open;
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const items = listRef.current?.querySelectorAll<HTMLElement>("[role='menuitem']");
    items?.[0]?.focus();
  }, [open]);

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (!open) return;
    const items = Array.from(
      listRef.current?.querySelectorAll<HTMLElement>("[role='menuitem']") ?? [],
    );
    if (items.length === 0) return;
    const index = items.indexOf(document.activeElement as HTMLElement);

    if (event.key === "ArrowDown") {
      event.preventDefault();
      items[(index + 1) % items.length].focus();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      items[(index - 1 + items.length) % items.length].focus();
    } else if (event.key === "Home") {
      event.preventDefault();
      items[0].focus();
    } else if (event.key === "End") {
      event.preventDefault();
      items[items.length - 1].focus();
    }
  };

  return (
    <div ref={wrapRef} style={{ position: "relative" }} onKeyDown={onKeyDown}>
      {trigger({
        ref: triggerRef,
        onClick: () => setOpen((v) => !v),
        "aria-expanded": open,
        "aria-haspopup": "menu",
      })}
      {open && (
        <div
          ref={listRef}
          className="menu"
          role="menu"
          aria-label={label}
          style={align === "end" ? { right: 0, top: "calc(100% + 6px)" } : { left: 0, top: "calc(100% + 6px)" }}
        >
          {children(close)}
        </div>
      )}
    </div>
  );
}

interface MenuItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon?: React.ReactNode;
  danger?: boolean;
}

export function MenuItem({ icon, danger, className, children, ...rest }: MenuItemProps) {
  return (
    <button
      type="button"
      role="menuitem"
      className={cx("menu__item", danger && "menu__item--danger", className)}
      {...rest}
    >
      {icon && <span aria-hidden="true">{icon}</span>}
      {children}
    </button>
  );
}

import {
  Compass,
  Home,
  MessageCircle,
  PawPrint,
  Scissors,
  ShoppingBag,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface NavEntry {
  to: string;
  label: string;
  icon: LucideIcon;
  /** Which store counter feeds this item's badge. */
  badge?: "requests" | "cart";
  /** Extra path prefixes that should also mark this item current. */
  match?: string[];
}

/**
 * Single source of truth for primary navigation, shared by the desktop
 * sidebar, the tablet rail, the mobile drawer and the mobile tab bar. The six
 * destinations mirror the mobile BottomNav exactly.
 */
export const PRIMARY_NAV: NavEntry[] = [
  { to: "/home", label: "Home", icon: Home, match: ["/notifications"] },
  { to: "/discover", label: "Discover", icon: Compass, match: ["/pets", "/adopt"] },
  { to: "/services", label: "Services", icon: Scissors, match: ["/bookings"] },
  { to: "/shop", label: "Shop", icon: ShoppingBag, badge: "cart", match: ["/cart", "/checkout", "/orders"] },
  { to: "/messages", label: "Messages", icon: MessageCircle, badge: "requests" },
  { to: "/profile", label: "Profile", icon: PawPrint, match: ["/pet", "/activity"] },
];

/** Mobile tab bar shows five; Services collapses into the drawer to keep
 *  touch targets comfortable at 320px. */
export const MOBILE_TABS: NavEntry[] = PRIMARY_NAV.filter(
  (entry) => entry.to !== "/services",
);

export function isNavActive(entry: NavEntry, pathname: string): boolean {
  if (pathname === entry.to || pathname.startsWith(`${entry.to}/`)) return true;
  return (entry.match ?? []).some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

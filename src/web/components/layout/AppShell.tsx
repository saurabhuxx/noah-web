import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router";
import {
  Bell,
  LogOut,
  Menu as MenuIcon,
  Monitor,
  Moon,
  PawPrint,
  RotateCcw,
  Search,
  Settings,
  Sun,
  X,
} from "lucide-react";

import { useAppStore } from "../../store/AppStore";
import { cartCount } from "../../store/selectors";
import { useIsMobile } from "../../hooks/useMediaQuery";
import { useTheme, type ThemeChoice } from "../../hooks/useTheme";
import { Avatar } from "../ui/Primitives";
import { Button, IconButton, IconLink } from "../ui/Button";
import { Menu, MenuItem } from "../ui/Menu";
import { SearchInput } from "../ui/Field";
import { cx } from "../ui/cx";
import { MOBILE_TABS, PRIMARY_NAV, isNavActive, type NavEntry } from "./nav-config";

/* ── Nav item rendering ───────────────────────────────────────────────────── */

function NavItems({
  entries,
  badges,
  onNavigate,
  className = "nav-item",
}: {
  entries: NavEntry[];
  badges: { requests: number; cart: number };
  onNavigate?: () => void;
  className?: string;
}) {
  const { pathname } = useLocation();

  return (
    <>
      {entries.map((entry) => {
        const Icon = entry.icon;
        const active = isNavActive(entry, pathname);
        const count = entry.badge ? badges[entry.badge] : 0;

        return (
          <NavLink
            key={entry.to}
            to={entry.to}
            className={className}
            // aria-current drives both styling and the screen-reader
            // announcement, so the two can never drift apart.
            aria-current={active ? "page" : undefined}
            title={entry.label}
            onClick={onNavigate}
          >
            <span className="nav-item__icon" aria-hidden="true">
              <Icon size={20} strokeWidth={active ? 2.4 : 1.9} />
            </span>
            <span className="nav-item__label">{entry.label}</span>
            {count > 0 && (
              <>
                <span className="nav-item__badge" aria-hidden="true">
                  {count > 99 ? "99+" : count}
                </span>
                <span className="sr-only">, {count} new</span>
              </>
            )}
          </NavLink>
        );
      })}
    </>
  );
}

/* ── Theme switcher ───────────────────────────────────────────────────────── */

const THEME_OPTIONS: { id: ThemeChoice; label: string; icon: React.ReactNode }[] = [
  { id: "light", label: "Light", icon: <Sun size={16} /> },
  { id: "dark", label: "Dark", icon: <Moon size={16} /> },
  { id: "system", label: "System", icon: <Monitor size={16} /> },
];

function ThemeMenu() {
  const { choice, resolved, setChoice } = useTheme();
  return (
    <Menu
      label="Appearance"
      trigger={(props) => (
        <button
          type="button"
          className="icon-btn"
          aria-label={`Appearance: ${choice}`}
          title="Appearance"
          {...props}
        >
          <span aria-hidden="true">
            {resolved === "dark" ? <Moon size={18} /> : <Sun size={18} />}
          </span>
        </button>
      )}
    >
      {(close) => (
        <>
          {THEME_OPTIONS.map((opt) => (
            <MenuItem
              key={opt.id}
              icon={opt.icon}
              aria-current={choice === opt.id}
              onClick={() => {
                setChoice(opt.id);
                close();
              }}
            >
              {opt.label}
              {choice === opt.id && <span className="sr-only"> (selected)</span>}
            </MenuItem>
          ))}
        </>
      )}
    </Menu>
  );
}

/* ── Shell ────────────────────────────────────────────────────────────────── */

export function AppShell() {
  const { state, session, signOut, resetDemo } = useAppStore();
  const navigate = useNavigate();
  const location = useLocation();
  const isMobile = useIsMobile();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [query, setQuery] = useState("");
  const mainRef = useRef<HTMLElement>(null);

  const badges = {
    requests: state.receivedRequests.size,
    cart: cartCount(state),
  };

  const owner = state.ownerProfile;
  const petName = state.petProfile.name || "your pet";

  // Close the drawer on navigation — otherwise it stays open over the new page.
  useEffect(() => setDrawerOpen(false), [location.pathname]);

  useEffect(() => {
    if (!isMobile) setDrawerOpen(false);
  }, [isMobile]);

  /**
   * Route changes must move focus and reset scroll. Browsers do this for real
   * document navigations; a client-side router has to do it by hand or
   * keyboard users stay parked wherever they clicked.
   */
  const lastPath = useRef(location.pathname);
  useEffect(() => {
    if (lastPath.current === location.pathname) return;
    lastPath.current = location.pathname;
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    mainRef.current?.focus({ preventScroll: true });
  }, [location.pathname]);

  /**
   * The shared reducer flips `screen` to "match-celebration" when a request is
   * accepted (see REQUEST_ACCEPTED in src/app/reducer.ts). Honour that business
   * rule by turning it into a real navigation instead of duplicating the logic.
   */
  useEffect(() => {
    if (state.screen === "match-celebration" && state.celebrationPetId != null) {
      navigate(`/pets/${state.celebrationPetId}/match`);
    }
  }, [state.screen, state.celebrationPetId, navigate]);

  const onSearch = useCallback(
    (event: React.FormEvent) => {
      event.preventDefault();
      const trimmed = query.trim();
      if (!trimmed) return;
      navigate(`/search?q=${encodeURIComponent(trimmed)}`);
    },
    [navigate, query],
  );

  const handleSignOut = useCallback(() => {
    signOut();
    navigate("/welcome");
  }, [navigate, signOut]);

  return (
    <div className="app">
      <a className="skip-link" href="#main">
        Skip to main content
      </a>

      {/* ── Desktop / tablet sidebar ── */}
      <nav className="app-sidebar" aria-label="Main">
        <Link className="app-sidebar__brand" to="/home">
          <span className="app-sidebar__brand-mark" aria-hidden="true">
            <PawPrint size={19} color="#fff" strokeWidth={2.4} />
          </span>
          <span className="app-sidebar__brand-text">noah</span>
          <span className="sr-only">Noah — home</span>
        </Link>

        <NavItems entries={PRIMARY_NAV} badges={badges} />

        <div className="app-sidebar__footer">
          <Link className="sidebar-user" to="/profile">
            <Avatar src={owner.photo} name={owner.name} size="sm" />
            <span className="sidebar-user__meta">
              <span className="sidebar-user__name">{owner.name}</span>
              <span className="sidebar-user__sub">{state.ownerPets.length} pets</span>
            </span>
          </Link>
        </div>
      </nav>

      {/* ── Top bar ── */}
      <header className="app-topbar">
        {isMobile && (
          <IconButton
            label="Open navigation menu"
            tone="bare"
            onClick={() => setDrawerOpen(true)}
            aria-expanded={drawerOpen}
            aria-controls="app-drawer"
          >
            <MenuIcon size={22} />
          </IconButton>
        )}

        <Link className="app-topbar__brand" to="/home">
          <PawPrint size={20} color="var(--accent)" strokeWidth={2.4} aria-hidden="true" />
          noah
        </Link>

        <form className="app-topbar__search" role="search" onSubmit={onSearch}>
          <SearchInput
            label={`Search pets, services and products for ${petName}`}
            placeholder="Search pets, services, products…"
            value={query}
            onChange={setQuery}
            icon={<Search size={17} />}
          />
        </form>

        <div className="app-topbar__actions">
          <ThemeMenu />

          <IconLink
            to="/notifications"
            label="Activity and notifications"
            badge={badges.requests}
          >
            <Bell size={19} />
          </IconLink>

          <Menu
            label="Account"
            trigger={(props) => (
              <button
                type="button"
                className="icon-btn icon-btn--bare"
                aria-label="Account menu"
                {...props}
              >
                <Avatar src={owner.photo} name={owner.name} size="sm" />
              </button>
            )}
          >
            {(close) => (
              <>
                <MenuItem
                  icon={<PawPrint size={16} />}
                  onClick={() => {
                    close();
                    navigate("/profile");
                  }}
                >
                  {owner.name}
                </MenuItem>
                <MenuItem
                  icon={<Settings size={16} />}
                  onClick={() => {
                    close();
                    navigate("/profile/settings/notifications");
                  }}
                >
                  Settings
                </MenuItem>
                <div className="menu__sep" role="separator" />
                <MenuItem
                  icon={<RotateCcw size={16} />}
                  onClick={() => {
                    close();
                    resetDemo();
                  }}
                >
                  Reset demo data
                </MenuItem>
                <MenuItem
                  icon={<LogOut size={16} />}
                  danger
                  onClick={() => {
                    close();
                    handleSignOut();
                  }}
                >
                  Sign out
                </MenuItem>
              </>
            )}
          </Menu>
        </div>
      </header>

      {/* ── Main ── */}
      <main
        id="main"
        className="app-main"
        ref={mainRef}
        tabIndex={-1}
        style={{ outline: "none" }}
      >
        <Outlet />
      </main>

      {/* ── Mobile drawer ── */}
      {drawerOpen && (
        <>
          <div
            className="drawer-backdrop"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <nav className="app-drawer" id="app-drawer" aria-label="Main">
            <div className="row row--between" style={{ padding: "0 var(--sp-2) var(--sp-4)" }}>
              <Link className="app-sidebar__brand" to="/home" style={{ padding: 0 }}>
                <span className="app-sidebar__brand-mark" aria-hidden="true">
                  <PawPrint size={19} color="#fff" strokeWidth={2.4} />
                </span>
                <span className="app-sidebar__brand-text">noah</span>
              </Link>
              <IconButton
                label="Close navigation menu"
                tone="bare"
                onClick={() => setDrawerOpen(false)}
                style={{ color: "#fff" }}
              >
                <X size={20} />
              </IconButton>
            </div>

            <NavItems entries={PRIMARY_NAV} badges={badges} onNavigate={() => setDrawerOpen(false)} />

            <div className="app-sidebar__footer">
              <Link className="sidebar-user" to="/profile">
                <Avatar src={owner.photo} name={owner.name} size="sm" />
                <span className="sidebar-user__meta">
                  <span className="sidebar-user__name">{owner.name}</span>
                  <span className="sidebar-user__sub">{owner.email}</span>
                </span>
              </Link>
              <div style={{ padding: "var(--sp-3) var(--sp-2) 0" }}>
                <Button variant="ghost" block icon={<LogOut size={16} />} onClick={handleSignOut}>
                  Sign out
                </Button>
              </div>
            </div>
          </nav>
        </>
      )}

      {/* ── Mobile tab bar ── */}
      <nav className="app-tabbar" aria-label="Primary">
        {MOBILE_TABS.map((entry) => {
          const Icon = entry.icon;
          const active = isNavActive(entry, location.pathname);
          const count = entry.badge ? badges[entry.badge] : 0;
          return (
            <NavLink
              key={entry.to}
              to={entry.to}
              className="tabbar-item"
              aria-current={active ? "page" : undefined}
            >
              <span className="tabbar-item__icon" aria-hidden="true">
                <Icon size={19} strokeWidth={active ? 2.4 : 1.9} />
              </span>
              <span className={cx("truncate")}>{entry.label}</span>
              {count > 0 && (
                <>
                  <span className="tabbar-item__badge" aria-hidden="true">
                    {count > 9 ? "9+" : count}
                  </span>
                  <span className="sr-only">, {count} new</span>
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {!session.authenticated && <span className="sr-only">Browsing as a guest.</span>}
    </div>
  );
}

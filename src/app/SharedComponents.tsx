import React from "react";
import {
  Heart, MessageCircle, Share2, Bookmark,
  Home, Compass as CompassIcon, ChevronLeft,
  Star, MapPin, Shield, Check,
  PawPrint, ArrowRight, Flame,
  Scissors, BadgeCheck, ChevronRight,
  ShoppingBag, Truck, RotateCcw, Receipt, ExternalLink,
  MessageCircle as MsgIcon,
  Zap, Clock,
} from "lucide-react";
import { INK, PAPER, SURFACE, ORANGE, TEAL, MUTED, INPUT_BG, AMBER, ROSE, NAV_BG, sp } from "./tokens";
import type { AppState, Action, FeedPost, Screen, DiscoverPet, RequestStatus } from "./types";

export function StatusBar({ light = false }: { light?: boolean }) {
  const c = light ? "rgba(255,255,255,0.9)" : INK;
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: `${sp(1.5)}px ${sp(3)}px ${sp(0.75)}px`, flexShrink: 0 }}>
      <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 700, color: c }}>9:41</span>
      <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
        <svg width="15" height="11" viewBox="0 0 16 12" fill="none">
          <rect x="0" y="4" width="3" height="8" rx="0.5" fill={c} />
          <rect x="4.5" y="2.5" width="3" height="9.5" rx="0.5" fill={c} />
          <rect x="9" y="0" width="3" height="12" rx="0.5" fill={c} />
          <rect x="13.5" y="0" width="2" height="12" rx="0.5" fill={c} opacity="0.3" />
        </svg>
        <svg width="22" height="12" viewBox="0 0 22 12" fill="none">
          <rect x="0.5" y="0.5" width="18" height="11" rx="2" stroke={c} strokeWidth="1.2" />
          <rect x="19" y="3.5" width="2.5" height="5" rx="1" fill={c} opacity="0.4" />
          <rect x="2" y="2" width="13" height="8" rx="1" fill={c} />
        </svg>
      </div>
    </div>
  );
}

export function GPIDBadge({ gpid, size = "md" }: { gpid: string; size?: "sm" | "md" }) {
  const s = size === "sm" ? { px: 8, py: 3, fs: 10, ic: 10 } : { px: 12, py: 5, fs: 12, ic: 12 };
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 5, backgroundColor: TEAL, borderRadius: 999, padding: `${s.py}px ${s.px}px` }}>
      <Shield size={s.ic} color="#fff" strokeWidth={2.5} />
      <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: s.fs, fontWeight: 700, color: "#fff", letterSpacing: "0.03em" }}>{gpid}</span>
    </div>
  );
}

export function PrimaryBtn({ label, onClick, disabled = false, icon, color = ORANGE }: { label: string; onClick: () => void; disabled?: boolean; icon?: React.ReactNode; color?: string }) {
  return (
    <button onClick={onClick} disabled={disabled} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, width: "100%", height: 56, borderRadius: 18, backgroundColor: disabled ? "#D8DDD0" : color, color: "#fff", fontFamily: "'Nunito',sans-serif", fontSize: 17, fontWeight: 800, border: "none", cursor: disabled ? "not-allowed" : "pointer", flexShrink: 0 }}>
      {label}{icon}
    </button>
  );
}

export function GhostBtn({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button onClick={onClick} style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "100%", height: 56, borderRadius: 18, backgroundColor: "transparent", color: INK, fontFamily: "'Nunito',sans-serif", fontSize: 17, fontWeight: 700, border: "2px solid rgba(31,58,46,0.18)", cursor: "pointer" }}>
      {label}
    </button>
  );
}

export function BackBtn({ onClick, light = false }: { onClick: () => void; light?: boolean }) {
  return (
    <button onClick={onClick} style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 40, height: 40, borderRadius: 13, backgroundColor: light ? "rgba(0,0,0,0.3)" : "rgba(31,58,46,0.08)", border: "none", cursor: "pointer", flexShrink: 0, backdropFilter: light ? "blur(10px)" : "none" }}>
      <ChevronLeft size={20} color={light ? "#fff" : INK} strokeWidth={2.5} />
    </button>
  );
}

export function Field({ label, placeholder, type = "text" }: { label: string; placeholder: string; type?: string }) {
  const [v, setV] = React.useState("");
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <label style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: MUTED, letterSpacing: "0.06em", textTransform: "uppercase" }}>{label}</label>
      <input type={type} placeholder={placeholder} value={v} onChange={e => setV(e.target.value)} style={{ height: 52, borderRadius: 14, backgroundColor: INPUT_BG, border: "1.5px solid rgba(31,58,46,0.1)", padding: "0 16px", fontFamily: "'Nunito',sans-serif", fontSize: 15, color: INK, outline: "none" }} />
    </div>
  );
}

export function Tag({ label, color = TEAL, bg }: { label: string; color?: string; bg?: string }) {
  return (
    <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color, backgroundColor: bg ?? color + "18", borderRadius: 999, padding: "3px 10px", whiteSpace: "nowrap", border: `1px solid ${color}22` }}>{label}</span>
  );
}

export function BottomNav({ active, navigateRoot, navigate, pendingCount = 0, cartCount = 0 }: {
  active: Screen; navigateRoot: (s: Screen) => void;
  navigate?: (s: Screen, extra?: Partial<AppState>) => void;
  pendingCount?: number; cartCount?: number;
}) {
  // Screens that highlight a specific nav tab
  const profileScreens: Screen[] = ["owner-profile", "my-pet", "edit-pet"];
  const discoverScreens: Screen[] = ["discover", "social", "explore"];
  const tabs = [
    { s: "home"          as Screen, icon: Home,          label: "Home",     navTarget: "home"          as Screen },
    { s: "discover"      as Screen, icon: CompassIcon,   label: "Discover", navTarget: "discover"      as Screen },
    { s: "services"      as Screen, icon: Scissors,      label: "Services", navTarget: "services"      as Screen },
    { s: "shop"          as Screen, icon: ShoppingBag,   label: "Shop",     navTarget: "shop"          as Screen, badge: cartCount },
    { s: "messages"      as Screen, icon: MessageCircle, label: "Messages", navTarget: "messages"      as Screen, badge: pendingCount },
    { s: "owner-profile" as Screen, icon: PawPrint,      label: "Profile",  navTarget: "owner-profile" as Screen },
  ];

  return (
    <div style={{ height: 80, flexShrink: 0, position: "relative" }}>
      <div style={{ position: "absolute", bottom: 14, left: "50%", transform: "translateX(-50%)", display: "flex", alignItems: "center", gap: 1, backgroundColor: NAV_BG, borderRadius: 999, padding: "8px 6px", boxShadow: "0 8px 32px rgba(0,0,0,0.32), 0 2px 8px rgba(0,0,0,0.18)", border: "1px solid rgba(255,255,255,0.07)" }}>
        {tabs.map(({ s, icon: Icon, badge, navTarget }) => {
          const on = s === "owner-profile" ? profileScreens.includes(active)
                   : s === "discover"      ? discoverScreens.includes(active)
                   : active === s;
          return (
            <button key={s} onClick={() => navigateRoot(navTarget)} style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 36, height: 36, borderRadius: 999, background: on ? `linear-gradient(135deg,${ORANGE},#F5730A)` : "transparent", border: "none", cursor: "pointer", position: "relative", boxShadow: on ? `0 2px 12px ${ORANGE}55` : "none", transition: "background 0.2s" }}>
              <Icon size={16} color={on ? "#fff" : "rgba(255,255,255,0.4)"} strokeWidth={on ? 2.5 : 1.8} />
              {!!badge && (
                <div style={{ position: "absolute", top: 4, right: 3, minWidth: 14, height: 14, borderRadius: 999, backgroundColor: ROSE, display: "flex", alignItems: "center", justifyContent: "center", border: `1.5px solid ${NAV_BG}`, padding: "0 2px" }}>
                  <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 8, fontWeight: 800, color: "#fff" }}>{badge}</span>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function SectionLabel({ children }: { children: string }) {
  return <h3 style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: MUTED, margin: `0 0 ${sp(1)}px`, textTransform: "uppercase", letterSpacing: "0.07em" }}>{children}</h3>;
}

export function DetailCard({ icon, label, value, accent }: { icon: string; label: string; value: string; accent?: string }) {
  return (
    <div style={{ borderRadius: 16, padding: sp(2), backgroundColor: SURFACE, border: "1px solid rgba(31,58,46,0.07)" }}>
      <span style={{ fontSize: 18, display: "block", marginBottom: 5 }}>{icon}</span>
      <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, fontWeight: 700, color: MUTED, margin: `0 0 ${sp(0.5)}px`, textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}</p>
      <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 700, color: accent ?? INK, margin: 0 }}>{value}</p>
    </div>
  );
}

export function FeedCard({ pet, requestStatus, isMatched, onViewProfile, onSendRequest, onSave, saved }: {
  pet: DiscoverPet; requestStatus: RequestStatus | null; isMatched: boolean;
  onViewProfile: () => void; onSendRequest: () => void; onSave: () => void; saved: boolean;
}) {
  const [pawBurst, setPawBurst] = React.useState(false);

  const handlePaw = () => {
    if (requestStatus) return;
    setPawBurst(true);
    onSendRequest();
    setTimeout(() => setPawBurst(false), 600);
  };

  return (
    <div style={{ marginBottom: sp(2.5) }}>
      <div onClick={onViewProfile} style={{ marginLeft: sp(2), marginRight: sp(2), borderRadius: 28, overflow: "hidden", position: "relative", backgroundColor: "#C8CCBF", cursor: "pointer", boxShadow: "0 4px 20px rgba(31,58,46,0.12)" }}>
        <img src={pet.photos[0]} alt={pet.name} style={{ width: "100%", height: 420, objectFit: "cover", display: "block" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom,rgba(0,0,0,0.18) 0%,transparent 30%,transparent 48%,rgba(0,0,0,0.62) 100%)", pointerEvents: "none" }} />

        {/* Compatibility chip */}
        <div style={{ position: "absolute", top: 14, left: 14, display: "flex", alignItems: "center", gap: 5, backgroundColor: "rgba(0,0,0,0.35)", backdropFilter: "blur(10px)", borderRadius: 999, padding: "5px 12px", border: "1px solid rgba(255,255,255,0.1)" }}>
          <Zap size={11} color={AMBER} fill={AMBER} />
          <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, fontWeight: 800, color: "#fff" }}>{pet.compatibility}% match</span>
        </div>

        {/* Save */}
        <button onClick={e => { e.stopPropagation(); onSave(); }} style={{ position: "absolute", top: 14, right: 14, width: 36, height: 36, borderRadius: "50%", backgroundColor: "rgba(0,0,0,0.32)", backdropFilter: "blur(10px)", border: "1px solid rgba(255,255,255,0.1)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
          <Bookmark size={16} color={saved ? AMBER : "#fff"} fill={saved ? AMBER : "none"} strokeWidth={2} />
        </button>

        {/* Match/Request status ribbon */}
        {isMatched && (
          <div style={{ position: "absolute", top: 58, right: 14, display: "flex", alignItems: "center", gap: 4, backgroundColor: TEAL, borderRadius: 999, padding: "4px 10px" }}>
            <Check size={10} color="#fff" strokeWidth={3} /><span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, fontWeight: 800, color: "#fff" }}>Matched</span>
          </div>
        )}
        {!isMatched && requestStatus === "pending" && (
          <div style={{ position: "absolute", top: 58, right: 14, display: "flex", alignItems: "center", gap: 4, backgroundColor: AMBER, borderRadius: 999, padding: "4px 10px" }}>
            <Clock size={10} color="#fff" /><span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, fontWeight: 800, color: "#fff" }}>Request sent</span>
          </div>
        )}

        {/* Bottom info */}
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: `0 ${sp(2)}px ${sp(2)}px` }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 4 }}>
            <span style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 26, fontWeight: 700, color: "#fff" }}>{pet.name}</span>
            <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 14, color: "rgba(255,255,255,0.75)" }}>{pet.age}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: sp(1.25) }}>
            <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 600, color: "rgba(255,255,255,0.85)" }}>{pet.breed}</span>
            <span style={{ color: "rgba(255,255,255,0.4)" }}>·</span>
            <MapPin size={11} color="rgba(255,255,255,0.7)" />
            <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, color: "rgba(255,255,255,0.7)" }}>{pet.distance}</span>
          </div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {pet.personality.map(t => <span key={t} style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: "rgba(255,255,255,0.9)", backgroundColor: "rgba(255,255,255,0.18)", backdropFilter: "blur(6px)", borderRadius: 999, padding: "3px 10px", border: "1px solid rgba(255,255,255,0.18)" }}>{t}</span>)}
            <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: AMBER, backgroundColor: `${AMBER}2A`, borderRadius: 999, padding: "3px 10px", border: `1px solid ${AMBER}44` }}>{pet.lookingFor}</span>
          </div>
        </div>
      </div>

      {/* Reaction row */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: `${sp(1.5)}px ${sp(3)}px 0` }}>
        <div style={{ display: "flex", alignItems: "center", gap: sp(1) }}>
          <button onClick={e => { e.stopPropagation(); handlePaw(); }} style={{ display: "flex", alignItems: "center", gap: 5, height: 38, borderRadius: 999, padding: "0 14px", backgroundColor: pawBurst ? `${ORANGE}28` : SURFACE, border: `1.5px solid ${pawBurst ? ORANGE + "66" : "rgba(31,58,46,0.1)"}`, cursor: requestStatus ? "default" : "pointer", transition: "all 0.2s", opacity: requestStatus && !isMatched ? 0.65 : 1 }}>
            <PawPrint size={15} color={ORANGE} fill={requestStatus ? ORANGE : "none"} strokeWidth={2} />
            <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 700, color: requestStatus ? ORANGE : MUTED }}>
              {isMatched ? "Matched" : requestStatus === "pending" ? "Pending" : "Paw"}
            </span>
          </button>
          <button onClick={e => { e.stopPropagation(); onSave(); }} style={{ display: "flex", alignItems: "center", gap: 5, height: 38, borderRadius: 999, padding: "0 14px", backgroundColor: saved ? `${AMBER}18` : SURFACE, border: `1.5px solid ${saved ? AMBER + "55" : "rgba(31,58,46,0.1)"}`, cursor: "pointer", transition: "all 0.2s" }}>
            <Star size={15} color={AMBER} fill={saved ? AMBER : "none"} strokeWidth={2} />
            <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 700, color: MUTED }}>Save</span>
          </button>
        </div>
        <button style={{ display: "flex", alignItems: "center", gap: 5, height: 38, borderRadius: 999, padding: "0 14px", backgroundColor: SURFACE, border: "1.5px solid rgba(31,58,46,0.1)", cursor: "pointer" }}>
          <Share2 size={15} color={MUTED} strokeWidth={2} />
          <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 700, color: MUTED }}>Share</span>
        </button>
      </div>
    </div>
  );
}

export function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", padding: `0 ${sp(2.5)}px`, marginBottom: sp(1.5) }}>
      <span style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 18, fontWeight: 700, color: INK }}>{title}</span>
      {action && <button onClick={onAction} style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, fontWeight: 700, color: ORANGE, background: "none", border: "none", cursor: "pointer", padding: 0 }}>{action} →</button>}
    </div>
  );
}

export function StarRating({ rating }: { rating: number }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 2 }}>
      <Star size={10} color={AMBER} fill={AMBER} />
      <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: INK }}>{rating.toFixed(1)}</span>
    </div>
  );
}

export function StatusPill({ status }: { status: string }) {
  const cfg: Record<string, { label: string; color: string; bg: string; dot: string }> = {
    confirmed:  { label: "Upcoming",    color: "#1A8C6A", bg: "#1A8C6A12", dot: "#4ADE80" },
    completed:  { label: "Completed",   color: "#5A7260", bg: "#5A726012", dot: "#94A3B8" },
    cancelled:  { label: "Cancelled",   color: "#E84545", bg: "#E8454512", dot: "#E84545" },
    delivered:  { label: "Delivered",   color: "#1A8C6A", bg: "#1A8C6A12", dot: "#4ADE80" },
    "in-transit": { label: "In Transit", color: "#F5A623", bg: "#F5A62312", dot: "#F5A623" },
  };
  const c = cfg[status] ?? cfg.completed;
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 5, backgroundColor: c.bg, borderRadius: 999, padding: "3px 10px" }}>
      <div style={{ width: 5, height: 5, borderRadius: 999, backgroundColor: c.dot, flexShrink: 0 }} />
      <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: c.color }}>{c.label}</span>
    </div>
  );
}

export function ActionChip({ label, icon: Icon, onClick, accent = false }: { label: string; icon?: React.ComponentType<{ size?: number; color?: string }>; onClick?: () => void; accent?: boolean }) {
  return (
    <div role="button" onClick={onClick} style={{ display: "inline-flex", alignItems: "center", gap: 5, height: 30, borderRadius: 999, padding: "0 12px", backgroundColor: accent ? ORANGE : SURFACE, border: `1px solid ${accent ? ORANGE : "rgba(31,58,46,0.1)"}`, cursor: "pointer", flexShrink: 0 }}>
      {Icon && <Icon size={12} color={accent ? "#fff" : MUTED} />}
      <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, fontWeight: 700, color: accent ? "#fff" : INK }}>{label}</span>
    </div>
  );
}


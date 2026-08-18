import React, { useState, useRef } from "react";
import { Heart, X, Star, MapPin, Shield, BadgeCheck, Check, ChevronLeft, ChevronRight, Sparkles, PawPrint, ArrowRight, MessageCircle, Zap, UserCheck, UserX, Clock, Filter, Plus, PenSquare, Home, CheckCircle, Send, ChevronDown, ClipboardList } from "lucide-react";
import { INK, PAPER, SURFACE, ORANGE, TEAL, MUTED, INPUT_BG, AMBER, ROSE, NAV_BG, sp } from "./tokens";
import type { AppState, Action, Screen, DiscoverPet, SentAdoptionRequest, AdoptionListing } from "./types";
import { StatusBar, BottomNav, Tag, SectionLabel, DetailCard, StarRating, GPIDBadge } from "./SharedComponents";
import { SocialFeedScreen } from "./SocialScreens";
import { DISCOVER_PETS, HOME_ADOPTION } from "./data";

// Thin wrapper that suppresses StatusBar+BottomNav inside the hub
function SocialFeedScreenEmbedded(props: { state: AppState; dispatch: React.Dispatch<Action>; navigate: (s: Screen, extra?: Partial<AppState>) => void; navigateRoot: (s: Screen) => void }) {
  return <SocialFeedScreen {...props} embedded />;
}

// Pets that auto-accept our request (for demo flow)
const AUTO_ACCEPT_IDS = new Set([1, 2]);

// MY_PET static reference for match celebration
const MY_PET = {
  name: "Biscuit",
  photo: "https://images.unsplash.com/photo-1633722715463-d30f4f325e24?w=400&h=400&fit=crop",
};

function PrimaryBtn({ label, onClick, disabled = false, icon, color = ORANGE }: { label: string; onClick: () => void; disabled?: boolean; icon?: React.ReactNode; color?: string }) {
  return (
    <button onClick={onClick} disabled={disabled} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, width: "100%", height: 56, borderRadius: 18, backgroundColor: disabled ? "#D8DDD0" : color, color: "#fff", fontFamily: "'Nunito',sans-serif", fontSize: 17, fontWeight: 800, border: "none", cursor: disabled ? "not-allowed" : "pointer", flexShrink: 0 }}>
      {label}{icon}
    </button>
  );
}

function BackBtn({ onClick, light = false }: { onClick: () => void; light?: boolean }) {
  return (
    <button onClick={onClick} style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 40, height: 40, borderRadius: 13, backgroundColor: light ? "rgba(0,0,0,0.3)" : "rgba(31,58,46,0.08)", border: "none", cursor: "pointer", flexShrink: 0, backdropFilter: light ? "blur(10px)" : "none" }}>
      <ChevronLeft size={20} color={light ? "#fff" : INK} strokeWidth={2.5} />
    </button>
  );
}

// ─── Discover (Tinder-style card stack) ──────────────────────────────────────

export function DiscoverScreen({ state, dispatch, navigate, navigateRoot, embedded = false }: { state: AppState; dispatch: React.Dispatch<Action>; navigate: (s: Screen, extra?: Partial<AppState>) => void; navigateRoot: (s: Screen) => void; embedded?: boolean }) {
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [exiting, setExiting] = useState<"left" | "right" | null>(null);
  const [photoIdx, setPhotoIdx] = useState(0);
  const [showCreateSheet, setShowCreateSheet] = useState(false);
  const startXRef = useRef(0);
  const cardRef = useRef<HTMLDivElement>(null);

  const remaining = DISCOVER_PETS.filter(p => !state.sentRequests.has(p.id) && !state.matches.has(p.id) && !state.receivedRequests.has(p.id)).slice(state.discoverIndex);
  const pet = remaining[0];

  React.useEffect(() => { setPhotoIdx(0); setDragX(0); setExiting(null); }, [pet?.id]);

  const handleSendRequest = () => {
    if (!pet) return;
    dispatch({ type: "SEND_REQUEST", id: pet.id });
    if (AUTO_ACCEPT_IDS.has(pet.id)) {
      setTimeout(() => dispatch({ type: "REQUEST_ACCEPTED", id: pet.id }), 1800);
    } else {
      dispatch({ type: "NEXT_DISCOVER" });
    }
  };

  const handleSkip = () => { if (pet) dispatch({ type: "NEXT_DISCOVER" }); };

  const commitSwipe = (dir: "left" | "right") => {
    setExiting(dir);
    setTimeout(() => {
      if (dir === "right") handleSendRequest();
      else handleSkip();
    }, 280);
  };

  const onPointerDown = (e: React.PointerEvent) => {
    startXRef.current = e.clientX;
    setIsDragging(true);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!isDragging || exiting) return;
    setDragX(e.clientX - startXRef.current);
  };
  const onPointerUp = () => {
    setIsDragging(false);
    if (Math.abs(dragX) > 80) commitSwipe(dragX > 0 ? "right" : "left");
    else setDragX(0);
  };

  const cardTransform = (() => {
    if (exiting === "right") return "translateX(160%) rotate(24deg)";
    if (exiting === "left")  return "translateX(-160%) rotate(-24deg)";
    return `translateX(${dragX}px) rotate(${dragX * 0.055}deg)`;
  })();

  const showLike = dragX > 40 || exiting === "right";
  const showNope = dragX < -40 || exiting === "left";

  if (!pet) {
    return (
      <div style={{ flex: 1, display: "flex", flexDirection: "column", backgroundColor: PAPER, overflow: "hidden" }}>
        {!embedded && <StatusBar />}
        {!embedded && (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: `0 ${sp(2.5)}px ${sp(1)}px`, flexShrink: 0 }}>
            <h2 style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 22, fontWeight: 700, color: INK, margin: 0 }}>Discover</h2>
            <button onClick={() => setShowCreateSheet(true)} style={{ display: "flex", alignItems: "center", gap: 5, height: 34, borderRadius: 999, padding: "0 14px", backgroundColor: ORANGE, border: "none", cursor: "pointer" }}>
              <Plus size={14} color="#fff" strokeWidth={3} /><span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, fontWeight: 800, color: "#fff" }}>Create</span>
            </button>
          </div>
        )}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: sp(3), padding: sp(4), textAlign: "center" }}>
          <span style={{ fontSize: 72 }}>🐾</span>
          <h2 style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 26, fontWeight: 700, color: INK, margin: 0 }}>You've seen everyone!</h2>
          <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 15, color: MUTED, margin: 0, lineHeight: 1.65 }}>Check back soon for more pets nearby, or see your pending requests.</p>
          <PrimaryBtn label="View Requests" onClick={() => { dispatch({ type: "SET_MESSAGES_TAB", tab: "sent" }); navigateRoot("messages"); }} icon={<ArrowRight size={18} />} />
        </div>
        {!embedded && <BottomNav active="discover" navigateRoot={navigateRoot} pendingCount={state.receivedRequests.size} />}
        <CreateSheet show={showCreateSheet} onClose={() => setShowCreateSheet(false)} onPost={() => { setShowCreateSheet(false); navigate("create-post"); }} onAdoptionListing={() => { setShowCreateSheet(false); navigate("create-adoption-listing"); }} />
      </div>
    );
  }

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", backgroundColor: PAPER, overflow: "hidden" }}>
      {!embedded && <StatusBar />}

      {/* Header — suppressed when embedded (hub provides header context) */}
      {!embedded && (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: `0 ${sp(2.5)}px ${sp(1)}px`, flexShrink: 0 }}>
          <div>
            <h2 style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 22, fontWeight: 700, color: INK, margin: 0 }}>Discover</h2>
            <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, fontWeight: 600, color: MUTED }}>{remaining.length} nearby</span>
          </div>
          <button onClick={() => setShowCreateSheet(true)} style={{ display: "flex", alignItems: "center", gap: 5, height: 34, borderRadius: 999, padding: "0 14px", backgroundColor: ORANGE, border: "none", cursor: "pointer" }}>
            <Plus size={14} color="#fff" strokeWidth={3} /><span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, fontWeight: 800, color: "#fff" }}>Create</span>
          </button>
        </div>
      )}

      {/* Card stack */}
      <div style={{ flex: 1, position: "relative", margin: `0 ${sp(2)}px ${sp(1)}px` }}>

        {/* Card 3 — furthest back */}
        {remaining[2] && (
          <div style={{ position: "absolute", inset: 0, borderRadius: 28, overflow: "hidden", transform: "translateY(20px) scale(0.88)", zIndex: 1, pointerEvents: "none", backgroundColor: "#C8CCBF" }}>
            <img src={remaining[2].photos[0]} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", filter: "brightness(0.7)" }} />
          </div>
        )}

        {/* Card 2 — middle */}
        {remaining[1] && (
          <div style={{ position: "absolute", inset: 0, borderRadius: 28, overflow: "hidden", transform: "translateY(11px) scale(0.94)", zIndex: 2, pointerEvents: "none", backgroundColor: "#C8CCBF" }}>
            <img src={remaining[1].photos[0]} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", filter: "brightness(0.85)" }} />
          </div>
        )}

        {/* Card 1 — front, interactive */}
        <div
          ref={cardRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          style={{
            position: "absolute", inset: 0, borderRadius: 28, overflow: "hidden",
            backgroundColor: "#C8CCBF", zIndex: 3, cursor: isDragging ? "grabbing" : "grab",
            transform: cardTransform,
            transition: isDragging ? "none" : "transform 0.3s cubic-bezier(0.25,0.46,0.45,0.94)",
            boxShadow: "0 12px 40px rgba(31,58,46,0.22)",
            userSelect: "none", touchAction: "none",
          }}
        >
          <img src={pet.photos[photoIdx]} alt={pet.name} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", pointerEvents: "none" }} />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom,transparent 35%,rgba(0,0,0,0.75) 100%)", pointerEvents: "none" }} />

          {/* Like overlay */}
          {showLike && (
            <div style={{ position: "absolute", top: 48, left: 24, transform: "rotate(-12deg)", border: `4px solid ${TEAL}`, borderRadius: 12, padding: "6px 18px", opacity: Math.min(1, Math.abs(dragX) / 120) }}>
              <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 28, fontWeight: 800, color: TEAL, letterSpacing: "0.05em" }}>LIKE</span>
            </div>
          )}
          {/* Nope overlay */}
          {showNope && (
            <div style={{ position: "absolute", top: 48, right: 24, transform: "rotate(12deg)", border: `4px solid ${ROSE}`, borderRadius: 12, padding: "6px 18px", opacity: Math.min(1, Math.abs(dragX) / 120) }}>
              <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 28, fontWeight: 800, color: ROSE, letterSpacing: "0.05em" }}>NOPE</span>
            </div>
          )}

          {/* Photo dots */}
          {pet.photos.length > 1 && (
            <div style={{ position: "absolute", top: 14, left: "50%", transform: "translateX(-50%)", display: "flex", gap: 5, zIndex: 2 }}>
              {pet.photos.map((_, i) => (
                <div key={i} onClick={e => { e.stopPropagation(); setPhotoIdx(i); }} style={{ width: i === photoIdx ? 22 : 6, height: 5, borderRadius: 999, backgroundColor: i === photoIdx ? "#fff" : "rgba(255,255,255,0.45)", cursor: "pointer", transition: "all 0.2s" }} />
              ))}
            </div>
          )}

          {/* Match % + info button */}
          <div style={{ position: "absolute", top: 14, left: 16, display: "flex", alignItems: "center", gap: 5, backgroundColor: "rgba(0,0,0,0.38)", backdropFilter: "blur(10px)", borderRadius: 999, padding: "5px 12px" }}>
            <Zap size={11} color={AMBER} fill={AMBER} />
            <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, fontWeight: 800, color: "#fff" }}>{pet.compatibility}%</span>
          </div>
          <button onClick={() => navigate("pet-detail", { viewingPetId: pet.id })} style={{ position: "absolute", top: 14, right: 16, width: 34, height: 34, borderRadius: "50%", backgroundColor: "rgba(0,0,0,0.38)", backdropFilter: "blur(10px)", border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
            <ArrowRight size={16} color="#fff" strokeWidth={2} />
          </button>

          {/* Pet info */}
          <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: `0 ${sp(2.5)}px ${sp(2.5)}px` }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: sp(0.5) }}>
              <span style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 30, fontWeight: 700, color: "#fff" }}>{pet.name}</span>
              <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 16, color: "rgba(255,255,255,0.75)" }}>{pet.age}</span>
              <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 14, color: "rgba(255,255,255,0.55)" }}>· {pet.gender}</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: sp(1.25) }}>
              <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 600, color: "rgba(255,255,255,0.85)" }}>{pet.breed}</span>
              <MapPin size={11} color="rgba(255,255,255,0.6)" />
              <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, color: "rgba(255,255,255,0.65)" }}>{pet.distance}</span>
            </div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {pet.personality.map(t => (
                <span key={t} style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: "rgba(255,255,255,0.92)", backgroundColor: "rgba(255,255,255,0.15)", backdropFilter: "blur(6px)", borderRadius: 999, padding: "3px 10px", border: "1px solid rgba(255,255,255,0.18)" }}>{t}</span>
              ))}
              <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: AMBER, backgroundColor: `${AMBER}28`, borderRadius: 999, padding: "3px 10px" }}>{pet.lookingFor}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Action row — just two buttons */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: sp(5), padding: `${sp(1)}px 0 ${sp(1.5)}px`, flexShrink: 0 }}>
        <button onClick={() => commitSwipe("left")} style={{ width: 60, height: 60, borderRadius: "50%", backgroundColor: "#fff", border: "2px solid rgba(31,58,46,0.12)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", boxShadow: "0 4px 16px rgba(31,58,46,0.1)" }}>
          <X size={26} color={ROSE} strokeWidth={2.5} />
        </button>
        <button onClick={() => commitSwipe("right")} style={{ width: 68, height: 68, borderRadius: "50%", background: `linear-gradient(135deg,${ORANGE},#F5730A)`, border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", boxShadow: `0 6px 24px ${ORANGE}55` }}>
          <PawPrint size={28} color="#fff" fill="#fff" strokeWidth={1.5} />
        </button>
        <button onClick={() => navigate("pet-detail", { viewingPetId: pet.id })} style={{ width: 60, height: 60, borderRadius: "50%", backgroundColor: "#fff", border: "2px solid rgba(31,58,46,0.12)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", boxShadow: "0 4px 16px rgba(31,58,46,0.1)" }}>
          <ArrowRight size={22} color={TEAL} strokeWidth={2.5} />
        </button>
      </div>

      {!embedded && <BottomNav active="discover" navigateRoot={navigateRoot} pendingCount={state.receivedRequests.size} cartCount={(state.cart ?? []).reduce((s, i) => s + i.qty, 0)} />}
      <CreateSheet show={showCreateSheet} onClose={() => setShowCreateSheet(false)} onPost={() => { setShowCreateSheet(false); navigate("create-post"); }} onAdoptionListing={() => { setShowCreateSheet(false); navigate("create-adoption-listing"); }} />
    </div>
  );
}

// ─── Discover Hub (Matches + Feed) ───────────────────────────────────────────

export function DiscoverHubScreen({ state, dispatch, navigate, navigateRoot, defaultTab = "matches" }: {
  state: AppState; dispatch: React.Dispatch<Action>;
  navigate: (s: Screen, extra?: Partial<AppState>) => void;
  navigateRoot: (s: Screen) => void;
  defaultTab?: "matches" | "feed";
}) {
  const [tab, setTab] = useState<"matches" | "feed">(defaultTab);
  const cartCount = (state.cart ?? []).reduce((s, i) => s + i.qty, 0);

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", backgroundColor: PAPER, overflow: "hidden" }}>
      <StatusBar />

      {/* Hub header */}
      <div style={{ padding: `0 ${sp(2.5)}px ${sp(1.5)}px`, flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: sp(1.5) }}>
          <h2 style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 24, fontWeight: 700, color: INK, margin: 0 }}>Discover</h2>
          {tab === "matches" && (
            <button onClick={() => {}} style={{ display: "flex", alignItems: "center", gap: 5, height: 34, borderRadius: 999, padding: "0 14px", backgroundColor: ORANGE, border: "none", cursor: "pointer" }}>
              <Plus size={14} color="#fff" strokeWidth={3} />
              <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, fontWeight: 800, color: "#fff" }}>Create</span>
            </button>
          )}
          {tab === "feed" && (
            <button onClick={() => navigate("create-post")} style={{ display: "flex", alignItems: "center", gap: 6, height: 34, borderRadius: 999, padding: "0 14px", backgroundColor: ORANGE, border: "none", cursor: "pointer", boxShadow: `0 3px 10px ${ORANGE}40` }}>
              <Plus size={14} color="#fff" strokeWidth={3} />
              <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, fontWeight: 800, color: "#fff" }}>Post</span>
            </button>
          )}
        </div>

        {/* Segmented tab control */}
        <div style={{ display: "flex", backgroundColor: "rgba(31,58,46,0.07)", borderRadius: 14, padding: 4, gap: 3 }}>
          {([["matches", "🐾 Matches"], ["feed", "📸 Feed"]] as const).map(([id, label]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              style={{
                flex: 1, height: 36, borderRadius: 11, border: "none", cursor: "pointer",
                backgroundColor: tab === id ? PAPER : "transparent",
                fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 800,
                color: tab === id ? INK : MUTED,
                boxShadow: tab === id ? "0 1px 4px rgba(31,58,46,0.12)" : "none",
                transition: "all 0.18s",
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab content — both mounted for state preservation, toggled via display */}
      <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, display: tab === "matches" ? "flex" : "none", flexDirection: "column" }}>
          <DiscoverScreen embedded state={state} dispatch={dispatch} navigate={navigate} navigateRoot={navigateRoot} />
        </div>
        <div style={{ position: "absolute", inset: 0, display: tab === "feed" ? "flex" : "none", flexDirection: "column" }}>
          <SocialFeedScreenEmbedded state={state} dispatch={dispatch} navigate={navigate} navigateRoot={navigateRoot} />
        </div>
      </div>

      <BottomNav active="discover" navigateRoot={navigateRoot} pendingCount={state.receivedRequests.size} cartCount={cartCount} />
    </div>
  );
}

// ─── Create bottom sheet ──────────────────────────────────────────────────────
function CreateSheet({ show, onClose, onPost, onAdoptionListing }: { show: boolean; onClose: () => void; onPost: () => void; onAdoptionListing: () => void }) {
  if (!show) return null;
  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 100, display: "flex", flexDirection: "column" }} onClick={onClose}>
      <div style={{ flex: 1, backgroundColor: "rgba(25,38,32,0.55)", backdropFilter: "blur(6px)" }} />
      <div onClick={e => e.stopPropagation()} style={{ backgroundColor: PAPER, borderRadius: "28px 28px 0 0", padding: `${sp(2)}px ${sp(2.5)}px ${sp(4)}px`, boxShadow: "0 -8px 40px rgba(31,58,46,0.18)" }}>
        <div style={{ width: 36, height: 4, borderRadius: 999, backgroundColor: "rgba(31,58,46,0.15)", margin: "0 auto 20px" }} />
        <p style={{ fontFamily: "'Zilla Slab',serif", fontSize: 17, fontWeight: 700, color: INK, margin: "0 0 16px", textAlign: "center" }}>What would you like to create?</p>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <button onClick={onPost} style={{ display: "flex", alignItems: "center", gap: sp(2), backgroundColor: SURFACE, border: "1.5px solid rgba(31,58,46,0.09)", borderRadius: 18, padding: `${sp(1.75)}px ${sp(2)}px`, cursor: "pointer", textAlign: "left" }}>
            <div style={{ width: 46, height: 46, borderRadius: 14, backgroundColor: `${ORANGE}14`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <PenSquare size={20} color={ORANGE} />
            </div>
            <div>
              <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 15, fontWeight: 700, color: INK, marginBottom: 3 }}>Create Post</div>
              <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, color: MUTED }}>Share a moment with the community</div>
            </div>
            <ArrowRight size={16} color={MUTED} style={{ marginLeft: "auto" }} />
          </button>
          <button onClick={onAdoptionListing} style={{ display: "flex", alignItems: "center", gap: sp(2), backgroundColor: SURFACE, border: `1.5px solid ${TEAL}22`, borderRadius: 18, padding: `${sp(1.75)}px ${sp(2)}px`, cursor: "pointer", textAlign: "left" }}>
            <div style={{ width: 46, height: 46, borderRadius: 14, backgroundColor: `${TEAL}14`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <Heart size={20} color={TEAL} />
            </div>
            <div>
              <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 15, fontWeight: 700, color: INK, marginBottom: 3 }}>Adoption Request</div>
              <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, color: MUTED }}>Tell the community what pet you're looking to adopt</div>
            </div>
            <ArrowRight size={16} color={MUTED} style={{ marginLeft: "auto" }} />
          </button>
        </div>
        <button onClick={onClose} style={{ width: "100%", marginTop: 14, height: 48, borderRadius: 14, backgroundColor: INPUT_BG, border: "none", cursor: "pointer", fontFamily: "'Nunito',sans-serif", fontSize: 14, fontWeight: 700, color: MUTED }}>Cancel</button>
      </div>
    </div>
  );
}

// ─── Pet Detail ───────────────────────────────────────────────────────────────

export function PetDetailScreen({ petId, state, dispatch, onBack, navigate }: {
  petId: number; state: AppState; dispatch: React.Dispatch<Action>;
  onBack: () => void; navigate: (s: Screen, extra?: Partial<AppState>) => void;
}) {
  const pet = DISCOVER_PETS.find(p => p.id === petId);
  const [photoIdx, setPhotoIdx] = useState(0);
  const [tab, setTab] = useState<"profile" | "posts">("profile");
  const isMatched = state.matches.has(petId);
  const requestStatus = state.sentRequests.get(petId) ?? null;

  if (!pet) return null;

  const handleSendRequest = () => {
    dispatch({ type: "SEND_REQUEST", id: pet.id });
    if (AUTO_ACCEPT_IDS.has(pet.id)) {
      setTimeout(() => dispatch({ type: "REQUEST_ACCEPTED", id: pet.id }), 1800);
    }
  };

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", backgroundColor: PAPER, overflow: "hidden" }}>
      <div style={{ flex: 1, overflowY: "auto" }}>

        {/* ── Hero ── */}
        <div style={{ position: "relative" }}>
          <img src={pet.photos[photoIdx]} alt={pet.name} style={{ width: "100%", height: 340, objectFit: "cover", display: "block" }} />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom,rgba(0,0,0,0.22) 0%,transparent 38%,rgba(0,0,0,0.65) 100%)", pointerEvents: "none" }} />
          <div style={{ position: "absolute", top: 44, left: 16 }}><BackBtn onClick={onBack} light /></div>

          {/* Photo dots */}
          {pet.photos.length > 1 && (
            <div style={{ position: "absolute", top: 52, left: "50%", transform: "translateX(-50%)", display: "flex", gap: 5 }}>
              {pet.photos.map((_, i) => <button key={i} onClick={() => setPhotoIdx(i)} style={{ width: i === photoIdx ? 20 : 6, height: 6, borderRadius: 999, backgroundColor: i === photoIdx ? "#fff" : "rgba(255,255,255,0.4)", border: "none", cursor: "pointer", padding: 0, transition: "width 0.2s" }} />)}
            </div>
          )}

          {/* Status badge */}
          {isMatched && (
            <div style={{ position: "absolute", top: 50, right: 16, display: "flex", alignItems: "center", gap: 4, backgroundColor: TEAL, borderRadius: 999, padding: "5px 12px" }}>
              <Check size={11} color="#fff" strokeWidth={3} /><span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 800, color: "#fff" }}>Matched!</span>
            </div>
          )}
          {!isMatched && requestStatus === "pending" && (
            <div style={{ position: "absolute", top: 50, right: 16, display: "flex", alignItems: "center", gap: 4, backgroundColor: AMBER, borderRadius: 999, padding: "5px 12px" }}>
              <Clock size={11} color="#fff" /><span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 800, color: "#fff" }}>Request pending</span>
            </div>
          )}

          {/* Name block */}
          <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: `0 ${sp(2.5)}px ${sp(2.5)}px` }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 4 }}>
              <span style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 30, fontWeight: 700, color: "#fff" }}>{pet.name}</span>
              <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 16, color: "rgba(255,255,255,0.75)" }}>{pet.age}</span>
              <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 14, color: "rgba(255,255,255,0.55)" }}>{pet.gender}</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 600, color: "rgba(255,255,255,0.85)" }}>{pet.breed}</span>
              <span style={{ color: "rgba(255,255,255,0.35)" }}>·</span>
              <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                <MapPin size={11} color="rgba(255,255,255,0.65)" />
                <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, color: "rgba(255,255,255,0.65)" }}>{pet.location}</span>
              </div>
            </div>
          </div>
        </div>

        {/* ── Compatibility bar ── */}
        <div style={{ margin: `${sp(2)}px ${sp(2.5)}px 0`, borderRadius: 18, padding: `${sp(1.5)}px ${sp(2)}px`, backgroundColor: SURFACE, border: "1px solid rgba(31,58,46,0.08)" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: sp(1) }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <Zap size={14} color={AMBER} fill={AMBER} />
              <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, fontWeight: 700, color: INK }}>Compatibility with Biscuit</span>
            </div>
            <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 17, fontWeight: 800, color: ORANGE }}>{pet.compatibility}%</span>
          </div>
          <div style={{ height: 6, borderRadius: 999, backgroundColor: "rgba(31,58,46,0.1)", overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${pet.compatibility}%`, borderRadius: 999, background: `linear-gradient(90deg,${ORANGE},${AMBER})` }} />
          </div>
        </div>

        {/* ── Tabs: Profile / Posts ── */}
        <div style={{ display: "flex", margin: `${sp(2)}px ${sp(2.5)}px 0`, gap: 4, backgroundColor: INPUT_BG, borderRadius: 999, padding: 4 }}>
          {(["profile", "posts"] as const).map(t => (
            <button key={t} onClick={() => setTab(t)} style={{ flex: 1, height: 34, borderRadius: 999, backgroundColor: tab === t ? INK : "transparent", border: "none", cursor: "pointer", fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 700, color: tab === t ? PAPER : MUTED, transition: "background 0.2s", display: "flex", alignItems: "center", justifyContent: "center", gap: 5 }}>
              {t === "profile" ? "Profile" : `Posts · ${pet.posts.length}`}
            </button>
          ))}
        </div>

        {/* ── Profile tab ── */}
        {tab === "profile" && (
          <>
            {/* Bio */}
            <div style={{ margin: `${sp(2)}px ${sp(2.5)}px 0` }}>
              <SectionLabel>About {pet.name}</SectionLabel>
              <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 14, color: MUTED, margin: 0, lineHeight: 1.75 }}>{pet.bio}</p>
            </div>

            {/* Personality */}
            <div style={{ margin: `${sp(2)}px ${sp(2.5)}px 0` }}>
              <SectionLabel>Personality</SectionLabel>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>{pet.personality.map(t => <Tag key={t} label={t} color={TEAL} />)}</div>
            </div>

            {/* Interests */}
            <div style={{ margin: `${sp(2)}px ${sp(2.5)}px 0` }}>
              <SectionLabel>Interests</SectionLabel>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>{pet.interests.map(t => <Tag key={t} label={"🐾 " + t} color={ORANGE} />)}</div>
            </div>

            {/* Favourite activities */}
            <div style={{ margin: `${sp(2)}px ${sp(2.5)}px 0` }}>
              <SectionLabel>Favourite Activities</SectionLabel>
              <div style={{ display: "flex", flexDirection: "column", gap: sp(1) }}>
                {pet.activities.map((a, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: sp(1.5), borderRadius: 14, padding: `${sp(1.25)}px ${sp(2)}px`, backgroundColor: SURFACE, border: "1px solid rgba(31,58,46,0.07)" }}>
                    <div style={{ width: 30, height: 30, borderRadius: "50%", backgroundColor: `${ORANGE}18`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <span style={{ fontSize: 14 }}>{["🏃", "🏖️", "🎯", "🎓"][i % 4]}</span>
                    </div>
                    <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 600, color: INK }}>{a}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Health & details grid */}
            <div style={{ margin: `${sp(2)}px ${sp(2.5)}px 0` }}>
              <SectionLabel>Health & Details</SectionLabel>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: sp(1.5) }}>
                <DetailCard icon="💉" label="Vaccinated" value={pet.vaccinated ? "Up to date ✓" : "Unknown"} accent={pet.vaccinated ? TEAL : undefined} />
                <DetailCard icon="⚖️" label="Weight" value={pet.weight} />
                <DetailCard icon="🏷️" label="Gender" value={pet.gender} />
                <DetailCard icon="📍" label="Location" value={pet.location} />
              </div>
            </div>

            {/* Looking for */}
            <div style={{ margin: `${sp(2)}px ${sp(2.5)}px 0` }}>
              <DetailCard icon="🎯" label="Looking for" value={pet.lookingFor} accent={ORANGE} />
            </div>

            {/* Adoption CTA — prominent when available */}
            {pet.adoptionAvailable && (
              <div style={{ margin: `${sp(2)}px ${sp(2.5)}px 0`, borderRadius: 20, overflow: "hidden", border: `1.5px solid ${TEAL}30`, backgroundColor: `${TEAL}06` }}>
                <div style={{ padding: `${sp(2)}px` }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: sp(1.25) }}>
                    <div style={{ width: 7, height: 7, borderRadius: "50%", backgroundColor: "#4ADE80" }} />
                    <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, fontWeight: 800, color: TEAL, textTransform: "uppercase", letterSpacing: "0.08em" }}>Available for Adoption</span>
                    {pet.daysWaiting && (
                      <span style={{ marginLeft: "auto", fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: ROSE }}>Day {pet.daysWaiting}</span>
                    )}
                  </div>
                  {pet.adoptionStory && (
                    <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, color: INK, lineHeight: 1.7, margin: `0 0 ${sp(1)}px`, fontStyle: "italic" }}>"{pet.adoptionStory}"</p>
                  )}
                  {pet.shelter && (
                    <div style={{ display: "flex", alignItems: "center", gap: 5, marginBottom: sp(1.5) }}>
                      <Shield size={11} color={TEAL} />
                      <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, color: MUTED }}>{pet.shelter}</span>
                    </div>
                  )}
                  <button onClick={() => navigate("send-adoption-request", { viewingAdoptionPetId: pet.id })} style={{ width: "100%", height: 46, borderRadius: 14, backgroundColor: TEAL, border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                    <Heart size={16} color="#fff" fill="#fff" />
                    <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 14, fontWeight: 800, color: "#fff" }}>Send Adoption Request</span>
                  </button>
                </div>
              </div>
            )}

            {/* Services */}
            {pet.services.length > 0 && (
              <div style={{ margin: `${sp(2)}px ${sp(2.5)}px 0` }}>
                <SectionLabel>Services</SectionLabel>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {pet.services.map(s => <Tag key={s} label={"✦ " + s} color={TEAL} bg={`${TEAL}12`} />)}
                </div>
              </div>
            )}

            {/* Photo gallery */}
            {pet.photos.length > 1 && (
              <div style={{ margin: `${sp(2)}px ${sp(2.5)}px 0` }}>
                <SectionLabel>Photos</SectionLabel>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6 }}>
                  {pet.photos.map((src, i) => (
                    <div key={i} onClick={() => setPhotoIdx(i)} style={{ borderRadius: 12, overflow: "hidden", aspectRatio: "1", cursor: "pointer", border: i === photoIdx ? `2.5px solid ${ORANGE}` : "2.5px solid transparent" }}>
                      <img src={src} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Owner — minimal, locked until match */}
            <div style={{ margin: `${sp(2)}px ${sp(2.5)}px 0`, borderRadius: 18, padding: sp(2), backgroundColor: INPUT_BG }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div>
                  <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, fontWeight: 700, color: MUTED, margin: `0 0 ${sp(0.5)}px`, textTransform: "uppercase", letterSpacing: "0.06em" }}>Owner</p>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 14, fontWeight: 700, color: INK }}>{pet.owner.name}</span>
                    {pet.owner.verified && <Shield size={13} color={TEAL} strokeWidth={2.5} />}
                    <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, color: MUTED }}>· {pet.owner.city}</span>
                  </div>
                </div>
                {isMatched
                  ? <div style={{ display: "flex", alignItems: "center", gap: 4 }}><div style={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: TEAL }} /><span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, fontWeight: 700, color: TEAL }}>Responds {pet.owner.responseRate}</span></div>
                  : <div style={{ display: "flex", alignItems: "center", gap: 4, backgroundColor: "rgba(31,58,46,0.08)", borderRadius: 999, padding: "4px 10px" }}><span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 600, color: MUTED }}>🔒 Match to see more</span></div>}
              </div>
            </div>
          </>
        )}

        {/* ── Posts tab ── */}
        {tab === "posts" && (
          <div style={{ margin: `${sp(1.5)}px ${sp(2.5)}px 0` }}>
            {pet.posts.length === 0 ? (
              <div style={{ textAlign: "center", paddingTop: sp(6), color: MUTED }}>
                <span style={{ fontSize: 48, display: "block", marginBottom: sp(1.5) }}>📷</span>
                <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 14, margin: 0 }}>No posts yet</p>
              </div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 4 }}>
                {pet.posts.map(post => (
                  <div key={post.id} style={{ position: "relative", borderRadius: 12, overflow: "hidden", aspectRatio: "1" }}>
                    <img src={post.image} alt={post.caption} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                    <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, background: "linear-gradient(transparent,rgba(0,0,0,0.55))", padding: "12px 6px 5px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 3 }}>
                        <Heart size={10} color="#fff" fill="#fff" />
                        <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, fontWeight: 700, color: "#fff" }}>{post.likes}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div style={{ height: sp(12) }} />
      </div>

      {/* ── Sticky CTA ── */}
      <div style={{ flexShrink: 0, padding: `${sp(1.5)}px ${sp(2.5)}px ${sp(1.5)}px`, borderTop: "1px solid rgba(31,58,46,0.08)", backgroundColor: PAPER }}>
        {isMatched ? (
          <PrimaryBtn label="💬 Open Chat" onClick={() => navigate("chat", { chattingWithId: pet.id })} color={TEAL} />
        ) : requestStatus === "pending" ? (
          <div style={{ height: 52, borderRadius: 16, backgroundColor: `${AMBER}18`, border: `1.5px solid ${AMBER}44`, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
            <Clock size={15} color={AMBER} />
            <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 14, fontWeight: 700, color: AMBER }}>Match request sent — waiting for response</span>
          </div>
        ) : (
          <div style={{ display: "flex", gap: sp(1.5) }}>
            <button onClick={onBack} style={{ flex: 1, height: 52, borderRadius: 16, backgroundColor: SURFACE, border: "1.5px solid rgba(31,58,46,0.15)", cursor: "pointer", fontFamily: "'Nunito',sans-serif", fontSize: 15, fontWeight: 700, color: MUTED }}>Skip</button>
            <button onClick={handleSendRequest} style={{ flex: 2, height: 52, borderRadius: 16, background: `linear-gradient(135deg,${ORANGE},#F5730A)`, border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, boxShadow: `0 4px 16px ${ORANGE}44` }}>
              <PawPrint size={20} color="#fff" fill="#fff" strokeWidth={1.5} />
              <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 15, fontWeight: 800, color: "#fff" }}>Send Paw to {pet.name}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Match Celebration ────────────────────────────────────────────────────────

export function MatchCelebrationScreen({ petId, navigate, navigateRoot, dispatch }: { petId: number; navigate: (s: Screen, extra?: Partial<AppState>) => void; navigateRoot: (s: Screen) => void; dispatch: React.Dispatch<Action> }) {
  const pet = DISCOVER_PETS.find(p => p.id === petId);
  if (!pet) return null;
  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", backgroundColor: INK, position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, opacity: 0.05, display: "flex", flexWrap: "wrap", gap: 20, padding: 20 }}>
        {Array.from({ length: 30 }).map((_, i) => <span key={i} style={{ fontSize: 28, animation: `pawFloat ${1.5 + (i % 3) * 0.5}s ease-in-out infinite`, animationDelay: `${(i % 5) * 0.3}s` }}>🐾</span>)}
      </div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: sp(3), padding: `0 ${sp(4)}px`, textAlign: "center", animation: "slideUp 0.6s ease forwards", position: "relative", zIndex: 1 }}>
        <div style={{ display: "flex", alignItems: "center" }}>
          <div style={{ width: 88, height: 88, borderRadius: "50%", border: "3px solid rgba(236,239,226,0.3)", overflow: "hidden", zIndex: 2 }}>
            <img src={MY_PET.photo} alt={MY_PET.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
          <div style={{ width: 44, height: 44, borderRadius: "50%", backgroundColor: ROSE, display: "flex", alignItems: "center", justifyContent: "center", zIndex: 3, margin: "0 -14px", border: "3px solid #1F3A2E", animation: "matchGlow 1.5s ease infinite" }}>
            <PawPrint size={18} color="#fff" fill="#fff" />
          </div>
          <div style={{ width: 88, height: 88, borderRadius: "50%", border: "3px solid rgba(236,239,226,0.3)", overflow: "hidden", zIndex: 2 }}>
            <img src={pet.photos[0]} alt={pet.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
        </div>
        <div>
          <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 700, color: ORANGE, letterSpacing: "0.1em", textTransform: "uppercase", margin: `0 0 ${sp(1)}px` }}>It's a Match! 🎉</p>
          <h1 style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 32, fontWeight: 700, color: PAPER, margin: `0 0 ${sp(1.5)}px`, lineHeight: 1.2 }}>Biscuit & {pet.name} like each other!</h1>
          <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 15, color: "rgba(236,239,226,0.6)", margin: 0, lineHeight: 1.65 }}>Chat is now unlocked. Start a conversation and plan your first meetup.</p>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: sp(1.5), width: "100%", paddingTop: sp(1) }}>
          <PrimaryBtn label="💬 Send a Message" onClick={() => navigate("chat", { chattingWithId: petId, celebrationPetId: null })} color={ROSE} />
          <button onClick={() => { dispatch({ type: "SET_MESSAGES_TAB", tab: "chats" }); navigateRoot("messages"); }} style={{ height: 52, borderRadius: 16, backgroundColor: "rgba(236,239,226,0.1)", border: "1.5px solid rgba(236,239,226,0.18)", cursor: "pointer", fontFamily: "'Nunito',sans-serif", fontSize: 15, fontWeight: 700, color: PAPER }}>
            View All Chats
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Adoption form chip row (defined at module level to avoid remount issues) ──
function AdoptionChipRow({ label, options, value, onChange, touched, error }: {
  label: string; options: string[]; value: string;
  onChange: (v: string) => void; touched?: boolean; error?: string;
}) {
  return (
    <div style={{ marginBottom: sp(2.5) }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: sp(1) }}>
        <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em", margin: 0 }}>{label}</p>
        {touched && error && (
          <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 600, color: ROSE }}>{error}</span>
        )}
      </div>
      <div style={{ display: "flex", gap: 7, flexWrap: "wrap" }}>
        {options.map(o => {
          const active = value === o;
          return (
            <button
              key={o}
              type="button"
              onClick={() => onChange(o)}
              style={{
                height: 36, borderRadius: 999, padding: "0 16px",
                backgroundColor: active ? INK : SURFACE,
                border: `1.5px solid ${active ? INK : touched && error ? ROSE + "55" : "rgba(31,58,46,0.12)"}`,
                cursor: "pointer",
                fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 700,
                color: active ? PAPER : MUTED,
                transition: "all 0.15s ease",
              }}
            >
              {o}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ─── Send Adoption Request ────────────────────────────────────────────────────
export function SendAdoptionRequestScreen({ state, dispatch, onBack, navigate }: {
  state: AppState; dispatch: React.Dispatch<Action>;
  onBack: () => void; navigate: (s: Screen, extra?: Partial<AppState>) => void;
}) {
  const petId       = state.viewingAdoptionPetId;
  const discoverPet = petId != null ? DISCOVER_PETS.find(p => p.id === petId) : null;
  const shelterPet  = petId != null ? HOME_ADOPTION.find(p => p.id === petId) : null;

  const petName  = discoverPet?.name    ?? shelterPet?.name    ?? "this pet";
  const petPhoto = discoverPet?.photos[0] ?? shelterPet?.image ?? "";
  const shelter  = discoverPet?.shelter ?? shelterPet?.shelter ?? "Local Shelter";
  const story    = discoverPet?.adoptionStory ?? shelterPet?.story ?? "";

  const [message,    setMessage]    = useState("");
  const [living,     setLiving]     = useState("");
  const [experience, setExp]        = useState("");
  const [submitted,  setSubmitted]  = useState(false);

  // Track which fields the user has interacted with for inline error display
  const [msgTouched,    setMsgTouched]    = useState(false);
  const [livingTouched, setLivingTouched] = useState(false);
  const [expTouched,    setExpTouched]    = useState(false);
  const [attempted,     setAttempted]     = useState(false);

  // Validation rules
  const msgError     = message.trim().length === 0 ? "Required" : message.trim().length < 10 ? "Too short — add a bit more" : "";
  const livingError  = living ? "" : "Please select one";
  const expError     = experience ? "" : "Please select one";
  const canSubmit    = !msgError && !livingError && !expError;

  // Progress indicator: count completed fields out of 3
  const completedFields = [!msgError, !livingError, !expError].filter(Boolean).length;

  const handleSubmit = () => {
    setAttempted(true);
    setMsgTouched(true);
    setLivingTouched(true);
    setExpTouched(true);
    if (!canSubmit) return;
    const req: SentAdoptionRequest = {
      id: Date.now(), petId: petId ?? 0, petName, petPhoto, shelter,
      message: message.trim(), livingSituation: living, priorExperience: experience,
      status: "pending", stage: "submitted", sentAt: new Date().toISOString(),
    };
    dispatch({ type: "SEND_ADOPTION_REQUEST", request: req });
    setSubmitted(true);
  };

  // ── Success state ─────────────────────────────────────────────────────────
  if (submitted) {
    return (
      <div style={{ flex: 1, display: "flex", flexDirection: "column", backgroundColor: PAPER, overflow: "hidden" }}>
        <StatusBar />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: `${sp(4)}px ${sp(3)}px`, textAlign: "center", gap: sp(2.5) }}>
          {/* Checkmark hero */}
          <div style={{ position: "relative" }}>
            <div style={{ width: 88, height: 88, borderRadius: "50%", backgroundColor: `${ORANGE}12`, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <CheckCircle size={44} color={ORANGE} strokeWidth={2} />
            </div>
            <div style={{ position: "absolute", top: -4, right: -4, width: 24, height: 24, borderRadius: "50%", backgroundColor: "#4ADE80", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Check size={13} color="#fff" strokeWidth={3} />
            </div>
          </div>

          <div style={{ maxWidth: 280 }}>
            <h2 style={{ fontFamily: "'Zilla Slab',serif", fontSize: 28, fontWeight: 700, color: INK, margin: "0 0 10px", lineHeight: 1.2 }}>Request Submitted!</h2>
            <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 14, color: MUTED, lineHeight: 1.75, margin: 0 }}>
              Your adoption request for <strong style={{ color: INK }}>{petName}</strong> has been sent to {shelter}. They typically respond within 2–3 business days.
            </p>
          </div>

          {/* Status card */}
          <div style={{ width: "100%", borderRadius: 20, backgroundColor: SURFACE, border: "1.5px solid rgba(31,58,46,0.08)", overflow: "hidden" }}>
            <div style={{ padding: `${sp(1.5)}px ${sp(2)}px`, borderBottom: "1px solid rgba(31,58,46,0.06)", display: "flex", alignItems: "center", gap: 8 }}>
              {petPhoto && <img src={petPhoto} alt={petName} style={{ width: 36, height: 36, borderRadius: 10, objectFit: "cover" }} />}
              <div style={{ flex: 1, textAlign: "left" }}>
                <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 700, color: INK }}>{petName}</div>
                <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, color: MUTED }}>{shelter}</div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 5, backgroundColor: `${AMBER}12`, borderRadius: 999, padding: "4px 11px" }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: AMBER }} />
                <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 800, color: AMBER }}>Pending Review</span>
              </div>
            </div>
            <div style={{ padding: `${sp(1.25)}px ${sp(2)}px` }}>
              <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, color: MUTED, margin: 0, lineHeight: 1.65 }}>
                Track the status under <strong style={{ color: INK }}>My Activity → Adoption Requests</strong> in your profile.
              </p>
            </div>
          </div>

          {/* CTAs */}
          <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: sp(1.5) }}>
            <button
              onClick={() => navigate("my-pet")}
              style={{ width: "100%", height: 54, borderRadius: 16, backgroundColor: ORANGE, border: "none", cursor: "pointer", fontFamily: "'Nunito',sans-serif", fontSize: 15, fontWeight: 800, color: "#fff", boxShadow: `0 4px 18px ${ORANGE}44` }}
            >
              Track My Request →
            </button>
            <button
              onClick={onBack}
              style={{ width: "100%", height: 46, borderRadius: 14, backgroundColor: INPUT_BG, border: "none", cursor: "pointer", fontFamily: "'Nunito',sans-serif", fontSize: 14, fontWeight: 700, color: MUTED }}
            >
              Back to Discovery
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── Form state ────────────────────────────────────────────────────────────
  const msgBorderColor = msgTouched && msgError
    ? ROSE + "88"
    : !msgError && message.length > 0
    ? TEAL + "55"
    : "rgba(31,58,46,0.1)";

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", backgroundColor: PAPER, overflow: "hidden" }}>
      <StatusBar />

      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: sp(1.5), padding: `0 ${sp(2.5)}px ${sp(1.5)}px`, flexShrink: 0 }}>
        <button
          type="button"
          onClick={onBack}
          style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 40, height: 40, borderRadius: 13, backgroundColor: "rgba(31,58,46,0.08)", border: "none", cursor: "pointer" }}
        >
          <ChevronLeft size={20} color={INK} strokeWidth={2.5} />
        </button>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: "'Zilla Slab',serif", fontSize: 18, fontWeight: 700, color: INK, lineHeight: 1.2 }}>Adoption Request</div>
          <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, color: MUTED }}>for {petName}</div>
        </div>
        {/* Field completion indicator */}
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          {[0, 1, 2].map(i => (
            <div key={i} style={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: i < completedFields ? ORANGE : "rgba(31,58,46,0.15)", transition: "background-color 0.2s" }} />
          ))}
        </div>
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: `0 ${sp(2.5)}px ${sp(2)}px` }}>

        {/* Pet header card */}
        <div style={{ display: "flex", alignItems: "center", gap: sp(2), padding: sp(2), borderRadius: 18, backgroundColor: SURFACE, border: "1px solid rgba(31,58,46,0.07)", marginBottom: sp(2.5) }}>
          {petPhoto
            ? <img src={petPhoto} alt={petName} style={{ width: 60, height: 60, borderRadius: 14, objectFit: "cover", flexShrink: 0 }} />
            : <div style={{ width: 60, height: 60, borderRadius: 14, backgroundColor: INPUT_BG, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28 }}>🐾</div>
          }
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: "'Zilla Slab',serif", fontSize: 18, fontWeight: 700, color: INK, marginBottom: 3 }}>{petName}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
              <Shield size={11} color={TEAL} />
              <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, color: MUTED }}>{shelter}</span>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 4, backgroundColor: `${TEAL}12`, borderRadius: 999, padding: "4px 10px" }}>
            <div style={{ width: 5, height: 5, borderRadius: "50%", backgroundColor: "#4ADE80" }} />
            <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, fontWeight: 800, color: TEAL }}>Available</span>
          </div>
        </div>

        {story && (
          <div style={{ padding: sp(2), borderRadius: 16, backgroundColor: `${TEAL}07`, border: `1px solid ${TEAL}18`, marginBottom: sp(2.5) }}>
            <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, fontStyle: "italic", color: INK, lineHeight: 1.7, margin: 0 }}>"{story}"</p>
          </div>
        )}

        {/* Message field */}
        <div style={{ marginBottom: sp(2.5) }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: sp(1) }}>
            <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em", margin: 0 }}>
              Why is {petName} a great fit for your home?
            </p>
            {msgTouched && msgError && (
              <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 600, color: ROSE }}>{msgError}</span>
            )}
          </div>
          <textarea
            value={message}
            onChange={e => setMessage(e.target.value)}
            onBlur={() => setMsgTouched(true)}
            rows={4}
            placeholder={`Tell the shelter about yourself and why you'd love to give ${petName} a forever home...`}
            style={{
              width: "100%", borderRadius: 16, backgroundColor: INPUT_BG,
              border: `1.5px solid ${msgBorderColor}`,
              padding: "14px 16px", fontFamily: "'Nunito',sans-serif", fontSize: 14,
              color: INK, outline: "none", resize: "none", lineHeight: 1.65, boxSizing: "border-box",
              transition: "border-color 0.2s",
            }}
          />
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 5 }}>
            {!msgTouched || !msgError
              ? <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, color: MUTED }}>Minimum 10 characters</span>
              : <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, color: ROSE }}>{10 - message.trim().length > 0 ? `${10 - message.trim().length} more characters needed` : ""}</span>
            }
            <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, color: message.trim().length >= 10 ? TEAL : MUTED, fontWeight: message.trim().length >= 10 ? 700 : 400 }}>
              {message.length} / 500
            </span>
          </div>
        </div>

        <AdoptionChipRow
          label="Your Living Situation"
          options={["Apartment", "House with yard", "Farm / Open space", "Sharing"]}
          value={living}
          onChange={v => { setLiving(v); setLivingTouched(true); }}
          touched={livingTouched || attempted}
          error={livingError}
        />

        <AdoptionChipRow
          label="Prior Pet Experience"
          options={["First-time", "1–3 years", "3–7 years", "7+ years"]}
          value={experience}
          onChange={v => { setExp(v); setExpTouched(true); }}
          touched={expTouched || attempted}
          error={expError}
        />

        {/* Info tip — only show when form incomplete */}
        {!canSubmit && (
          <div style={{ padding: sp(1.75), borderRadius: 14, backgroundColor: `${AMBER}10`, border: `1px solid ${AMBER}25`, marginTop: sp(0.5) }}>
            <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, color: INK, lineHeight: 1.65, margin: 0 }}>
              Complete all fields above to enable submission. Your request will be reviewed by the shelter within 2–3 business days.
            </p>
          </div>
        )}
      </div>

      {/* Sticky footer CTA */}
      <div style={{ padding: `${sp(1.5)}px ${sp(2.5)}px ${sp(2.5)}px`, borderTop: "1px solid rgba(31,58,46,0.08)", flexShrink: 0, backgroundColor: PAPER }}>
        <button
          type="button"
          onClick={handleSubmit}
          disabled={!canSubmit}
          style={{
            width: "100%", height: 56, borderRadius: 18,
            backgroundColor: canSubmit ? ORANGE : "rgba(31,58,46,0.1)",
            border: "none",
            cursor: canSubmit ? "pointer" : "not-allowed",
            display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
            boxShadow: canSubmit ? `0 6px 20px ${ORANGE}40` : "none",
            transition: "all 0.2s ease",
          }}
        >
          <Heart size={18} color={canSubmit ? "#fff" : "rgba(31,58,46,0.3)"} fill={canSubmit ? "#fff" : "transparent"} strokeWidth={2} />
          <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 16, fontWeight: 800, color: canSubmit ? "#fff" : "rgba(31,58,46,0.3)" }}>
            {canSubmit ? "Submit Adoption Request" : `Complete ${3 - completedFields} more field${3 - completedFields !== 1 ? "s" : ""}`}
          </span>
        </button>
      </div>
    </div>
  );
}

// ─── Create Adoption Listing ──────────────────────────────────────────────────

export function CreateAdoptionListingScreen({ state, dispatch, onBack, navigate }: {
  state: AppState; dispatch: React.Dispatch<Action>; onBack: () => void; navigate: (s: Screen, extra?: Partial<AppState>) => void;
}) {
  const [petType, setPetType]       = useState("");
  const [breed, setBreed]           = useState("");
  const [age, setAge]               = useState("");
  const [gender, setGender]         = useState("");
  const [size, setSize]             = useState("");
  const [location, setLocation]     = useState(state.petProfile.location || "");
  const [budget, setBudget]         = useState("");
  const [notes, setNotes]           = useState("");
  const [submitted, setSubmitted]   = useState(false);

  const handleSubmit = () => {
    if (!petType || !notes.trim()) return;
    const listing: AdoptionListing = {
      id: Date.now(), petType, preferredBreed: breed || "Any", preferredAge: age || "Any",
      preferredGender: gender || "Any", preferredSize: size || "Any", location, budget, notes, createdAt: new Date().toISOString(),
    };
    dispatch({ type: "CREATE_ADOPTION_LISTING", listing });
    setSubmitted(true);
  };

  const ChipGrid = ({ options, value, onChange }: { options: string[]; value: string; onChange: (v: string) => void }) => (
    <div style={{ display: "flex", gap: 7, flexWrap: "wrap" }}>
      {options.map(o => (
        <button key={o} onClick={() => onChange(value === o ? "" : o)} style={{ height: 34, borderRadius: 999, padding: "0 14px", backgroundColor: value === o ? ORANGE : SURFACE, border: `1.5px solid ${value === o ? ORANGE : "rgba(31,58,46,0.12)"}`, cursor: "pointer", fontFamily: "'Nunito',sans-serif", fontSize: 12, fontWeight: 700, color: value === o ? "#fff" : MUTED }}>
          {o}
        </button>
      ))}
    </div>
  );

  if (submitted) {
    return (
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", backgroundColor: PAPER, padding: sp(4), textAlign: "center", gap: sp(3) }}>
        <StatusBar />
        <div style={{ width: 80, height: 80, borderRadius: "50%", backgroundColor: `${ORANGE}14`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <ClipboardList size={40} color={ORANGE} />
        </div>
        <div>
          <h2 style={{ fontFamily: "'Zilla Slab',serif", fontSize: 26, fontWeight: 700, color: INK, margin: "0 0 8px" }}>Listing Created!</h2>
          <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 14, color: MUTED, lineHeight: 1.7, margin: 0 }}>Your adoption request listing is now live. Shelters and community members near you can see it and connect with you.</p>
        </div>
        <button onClick={() => navigate("discover")} style={{ width: "100%", height: 52, borderRadius: 16, backgroundColor: ORANGE, border: "none", cursor: "pointer", fontFamily: "'Nunito',sans-serif", fontSize: 15, fontWeight: 800, color: "#fff" }}>Back to Discover</button>
      </div>
    );
  }

  const PET_TYPES = [{ emoji: "🐕", label: "Dog" }, { emoji: "🐱", label: "Cat" }, { emoji: "🐰", label: "Rabbit" }, { emoji: "🐦", label: "Bird" }, { emoji: "🐹", label: "Hamster" }, { emoji: "🐠", label: "Fish" }];

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", backgroundColor: PAPER, overflow: "hidden" }}>
      <StatusBar />
      <div style={{ display: "flex", alignItems: "center", gap: sp(1.5), padding: `0 ${sp(2.5)}px ${sp(1.5)}px`, flexShrink: 0 }}>
        <button onClick={onBack} style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 40, height: 40, borderRadius: 13, backgroundColor: "rgba(31,58,46,0.08)", border: "none", cursor: "pointer" }}>
          <ChevronLeft size={20} color={INK} strokeWidth={2.5} />
        </button>
        <div>
          <div style={{ fontFamily: "'Zilla Slab',serif", fontSize: 18, fontWeight: 700, color: INK, lineHeight: 1.2 }}>Adoption Request</div>
          <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, color: MUTED }}>Tell us what pet you're looking to adopt</div>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: `0 ${sp(2.5)}px ${sp(2)}px` }}>
        {/* Pet type */}
        <div style={{ marginBottom: sp(2.5) }}>
          <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em", margin: `0 0 ${sp(1.25)}px` }}>What kind of pet are you looking for?</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
            {PET_TYPES.map(({ emoji, label }) => (
              <button key={label} onClick={() => setPetType(petType === label ? "" : label)} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, padding: `${sp(1.75)}px ${sp(1)}px`, borderRadius: 16, backgroundColor: petType === label ? `${ORANGE}12` : SURFACE, border: `1.5px solid ${petType === label ? ORANGE : "rgba(31,58,46,0.08)"}`, cursor: "pointer" }}>
                <span style={{ fontSize: 26 }}>{emoji}</span>
                <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, fontWeight: 700, color: petType === label ? ORANGE : INK }}>{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Breed */}
        <div style={{ marginBottom: sp(2.5) }}>
          <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em", margin: `0 0 ${sp(1)}px` }}>Preferred Breed <span style={{ fontWeight: 400, textTransform: "none", letterSpacing: 0 }}>(optional)</span></p>
          <input value={breed} onChange={e => setBreed(e.target.value)} placeholder="e.g. Golden Retriever, any breed, indie mix..." style={{ width: "100%", height: 50, borderRadius: 14, backgroundColor: INPUT_BG, border: "1.5px solid rgba(31,58,46,0.1)", padding: "0 16px", fontFamily: "'Nunito',sans-serif", fontSize: 14, color: INK, outline: "none", boxSizing: "border-box" }} />
        </div>

        {/* Age, gender, size */}
        <div style={{ marginBottom: sp(2) }}>
          <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em", margin: `0 0 ${sp(1)}px` }}>Preferred Age</p>
          <ChipGrid options={["Puppy / Kitten", "Young (1-3yr)", "Adult (3-7yr)", "Senior (7yr+)", "Any age"]} value={age} onChange={setAge} />
        </div>
        <div style={{ marginBottom: sp(2) }}>
          <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em", margin: `0 0 ${sp(1)}px` }}>Gender</p>
          <ChipGrid options={["Male", "Female", "No preference"]} value={gender} onChange={setGender} />
        </div>
        <div style={{ marginBottom: sp(2.5) }}>
          <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em", margin: `0 0 ${sp(1)}px` }}>Size</p>
          <ChipGrid options={["Small", "Medium", "Large", "Any size"]} value={size} onChange={setSize} />
        </div>

        {/* Location + budget */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: sp(1.5), marginBottom: sp(2.5) }}>
          <div>
            <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em", margin: `0 0 ${sp(1)}px` }}>Your Location</p>
            <input value={location} onChange={e => setLocation(e.target.value)} placeholder="City or area" style={{ width: "100%", height: 48, borderRadius: 12, backgroundColor: INPUT_BG, border: "1.5px solid rgba(31,58,46,0.1)", padding: "0 14px", fontFamily: "'Nunito',sans-serif", fontSize: 13, color: INK, outline: "none", boxSizing: "border-box" }} />
          </div>
          <div>
            <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em", margin: `0 0 ${sp(1)}px` }}>Budget <span style={{ fontWeight: 400, textTransform: "none", letterSpacing: 0 }}>(optional)</span></p>
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              {["Free adoption only", "Under ₹5K", "₹5K–₹15K", "₹15K+"].map(b => (
                <button key={b} onClick={() => setBudget(budget === b ? "" : b)} style={{ height: 28, borderRadius: 999, padding: "0 12px", backgroundColor: budget === b ? `${TEAL}14` : INPUT_BG, border: `1px solid ${budget === b ? TEAL : "transparent"}`, cursor: "pointer", fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 600, color: budget === b ? TEAL : MUTED, textAlign: "left" }}>{b}</button>
              ))}
            </div>
          </div>
        </div>

        {/* Notes */}
        <div style={{ marginBottom: sp(1.5) }}>
          <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em", margin: `0 0 ${sp(1)}px` }}>A little about yourself & your home</p>
          <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={4} placeholder="Tell shelters and the community a bit about your living situation, family, and why you're ready to adopt..." style={{ width: "100%", borderRadius: 16, backgroundColor: INPUT_BG, border: "1.5px solid rgba(31,58,46,0.1)", padding: "14px 16px", fontFamily: "'Nunito',sans-serif", fontSize: 14, color: INK, outline: "none", resize: "none", lineHeight: 1.65, boxSizing: "border-box" }} />
        </div>
      </div>

      <div style={{ padding: `${sp(1.5)}px ${sp(2.5)}px ${sp(2)}px`, borderTop: "1px solid rgba(31,58,46,0.08)", flexShrink: 0 }}>
        <button onClick={handleSubmit} disabled={!petType || !notes.trim()} style={{ width: "100%", height: 54, borderRadius: 18, backgroundColor: petType && notes.trim() ? ORANGE : "rgba(31,58,46,0.12)", border: "none", cursor: petType && notes.trim() ? "pointer" : "not-allowed", display: "flex", alignItems: "center", justifyContent: "center", gap: 10, boxShadow: petType && notes.trim() ? `0 4px 18px ${ORANGE}44` : "none" }}>
          <ClipboardList size={18} color={petType && notes.trim() ? "#fff" : MUTED} />
          <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 16, fontWeight: 800, color: petType && notes.trim() ? "#fff" : MUTED }}>Post Adoption Request</span>
        </button>
      </div>
    </div>
  );
}

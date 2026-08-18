import React, { useState, useRef } from "react";
import {
  Heart, MessageCircle, Share2, Bookmark, Bell, Compass as CompassIcon,
  ChevronLeft, Star, MapPin, PawPrint, ArrowRight, Filter, Sparkles, X, Send,
  Plus, Zap, Clock, UserCheck, UserX, LayoutGrid, Flame, Image as ImageIcon,
  Camera, BadgeCheck, ChevronRight, Play, Pause, Volume2, VolumeX,
} from "lucide-react";
import { INK, PAPER, SURFACE, ORANGE, TEAL, MUTED, INPUT_BG, AMBER, ROSE, NAV_BG, sp } from "./tokens";
import type { AppState, Action, Screen, FeedPost, OwnerPet } from "./types";
import { StatusBar, BottomNav, GPIDBadge, Tag } from "./SharedComponents";
import { DISCOVER_PETS, INITIAL_FEED, OWNER_PETS } from "./data";

// ─── Shared constants ─────────────────────────────────────────────────────────
const POST_PHOTO_OPTIONS = [
  "https://images.unsplash.com/photo-1552053831-71594a27632d?w=700&h=875&fit=crop",
  "https://images.unsplash.com/photo-1633722715463-d30f4f325e24?w=700&h=875&fit=crop",
  "https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=700&h=875&fit=crop",
  "https://images.unsplash.com/photo-1606425271394-c3ca9aa1fc06?w=700&h=875&fit=crop",
  "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=700&h=875&fit=crop",
  "https://images.unsplash.com/photo-1518717758536-85ae29035b6d?w=700&h=875&fit=crop",
  "https://images.unsplash.com/photo-1537225228614-56cc3556d7ed?w=700&h=875&fit=crop",
  "https://images.unsplash.com/photo-1558788353-f76d92427f16?w=700&h=875&fit=crop",
  "https://images.unsplash.com/photo-1583337130417-3346a1be7dee?w=700&h=875&fit=crop",
];

function PrimaryBtn({ label, onClick, disabled = false, icon, color = ORANGE }: { label: string; onClick: () => void; disabled?: boolean; icon?: React.ReactNode; color?: string }) {
  return (
    <button onClick={onClick} disabled={disabled} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, width: "100%", height: 56, borderRadius: 18, backgroundColor: disabled ? "#D8DDD0" : color, color: "#fff", fontFamily: "'Nunito',sans-serif", fontSize: 17, fontWeight: 800, border: "none", cursor: disabled ? "not-allowed" : "pointer", flexShrink: 0 }}>
      {label}{icon}
    </button>
  );
}

export const STORY_PETS = [
  { name: "Bruno",  photo: "https://images.unsplash.com/photo-1552053831-71594a27632d?w=100&h=100&fit=crop" },
  { name: "Coco",   photo: "https://images.unsplash.com/photo-1606425271394-c3ca9aa1fc06?w=100&h=100&fit=crop" },
  { name: "Luna",   photo: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=100&h=100&fit=crop" },
  { name: "Mango",  photo: "https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=100&h=100&fit=crop" },
  { name: "Oreo",   photo: "https://images.unsplash.com/photo-1518717758536-85ae29035b6d?w=100&h=100&fit=crop" },
];

// ─── Shared post card sub-components ─────────────────────────────────────────

function PostHeader({ post, isOwner }: { post: FeedPost; isOwner: boolean }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, padding: `${sp(1.5)}px ${sp(2.5)}px`, marginBottom: sp(0.75) }}>
      <div style={{ position: "relative", flexShrink: 0 }}>
        <img src={post.petPhoto} alt={post.petName} style={{ width: 38, height: 38, borderRadius: "50%", objectFit: "cover", border: `2px solid ${isOwner ? ORANGE : ORANGE}22` }} />
        {isOwner && (
          <div style={{ position: "absolute", bottom: -2, right: -2, width: 14, height: 14, borderRadius: "50%", backgroundColor: ORANGE, border: `2px solid ${PAPER}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <PawPrint size={6} color="#fff" fill="#fff" />
          </div>
        )}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
          <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 14, fontWeight: 700, color: INK }}>{post.petName}</span>
          {isOwner && <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, fontWeight: 700, color: ORANGE, backgroundColor: `${ORANGE}12`, borderRadius: 999, padding: "1px 6px" }}>Yours</span>}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 5, flexWrap: "wrap" }}>
          {post.breed && <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, color: MUTED }}>{post.breed}</span>}
          {post.breed && post.time && <span style={{ color: "rgba(31,58,46,0.25)", fontSize: 10 }}>·</span>}
          <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, color: MUTED }}>{post.time}</span>
          {post.location && <><span style={{ color: "rgba(31,58,46,0.25)", fontSize: 10 }}>·</span><span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, color: MUTED, display: "flex", alignItems: "center", gap: 2 }}><MapPin size={9} color={MUTED} />{post.location}</span></>}
        </div>
      </div>
      {post.tags[0] && <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, fontWeight: 700, color: TEAL, backgroundColor: `${TEAL}12`, borderRadius: 999, padding: "3px 9px", border: `1px solid ${TEAL}18`, flexShrink: 0 }}>#{post.tags[0]}</span>}
    </div>
  );
}

function ReactionBar({ post, liked, saved, onLike, onSave }: {
  post: FeedPost; liked: boolean; saved: boolean; onLike: () => void; onSave: () => void;
}) {
  return (
    <div style={{ padding: `${sp(1.25)}px ${sp(2.5)}px ${sp(0.5)}px` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: sp(1) }}>
        <button onClick={onLike} style={{ display: "flex", alignItems: "center", gap: 5, background: "none", border: "none", cursor: "pointer", padding: 0 }}>
          <Heart size={22} color={liked ? ROSE : INK} fill={liked ? ROSE : "none"} strokeWidth={liked ? 0 : 1.8} style={{ transition: "all 0.15s" }} />
          <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 700, color: INK }}>{post.likes + (liked ? 1 : 0)}</span>
        </button>
        <button style={{ display: "flex", alignItems: "center", gap: 5, background: "none", border: "none", cursor: "pointer", padding: 0 }}>
          <MessageCircle size={20} color={INK} strokeWidth={1.8} />
          <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 700, color: INK }}>{post.comments ?? 0}</span>
        </button>
        <div style={{ flex: 1 }} />
        <button onClick={onSave} style={{ background: "none", border: "none", cursor: "pointer", padding: 0 }}>
          <Bookmark size={20} color={saved ? AMBER : INK} fill={saved ? AMBER : "none"} strokeWidth={saved ? 0 : 1.8} style={{ transition: "all 0.15s" }} />
        </button>
        <button style={{ background: "none", border: "none", cursor: "pointer", padding: 0 }}>
          <Share2 size={19} color={INK} strokeWidth={1.8} />
        </button>
      </div>
      <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, color: INK, margin: 0, lineHeight: 1.55 }}>
        <strong>{post.petName}</strong>{" "}{post.caption}
      </p>
    </div>
  );
}

// ─── Photo Card ───────────────────────────────────────────────────────────────
function PhotoCard({ post, liked, saved, onLike, onSave, isOwner }: {
  post: FeedPost; liked: boolean; saved: boolean; onLike: () => void; onSave: () => void; isOwner: boolean;
}) {
  return (
    <div style={{ borderBottom: "1px solid rgba(31,58,46,0.07)", paddingBottom: sp(1.5), marginBottom: sp(0.5) }}>
      <PostHeader post={post} isOwner={isOwner} />
      <img
        src={post.image}
        alt={post.caption}
        style={{ width: "100%", aspectRatio: "4/5", objectFit: "cover", display: "block" }}
      />
      <ReactionBar post={post} liked={liked} saved={saved} onLike={onLike} onSave={onSave} />
    </div>
  );
}

// ─── Video Card ───────────────────────────────────────────────────────────────
function VideoCard({ post, liked, saved, onLike, onSave, isOwner }: {
  post: FeedPost; liked: boolean; saved: boolean; onLike: () => void; onSave: () => void; isOwner: boolean;
}) {
  const [playing, setPlaying]   = useState(false);
  const [muted,   setMuted]     = useState(false);
  const [progress, setProgress] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const togglePlay = () => {
    if (playing) {
      clearInterval(intervalRef.current!);
      setPlaying(false);
    } else {
      setPlaying(true);
      intervalRef.current = setInterval(() => {
        setProgress(p => {
          if (p >= 100) { clearInterval(intervalRef.current!); setPlaying(false); return 0; }
          return p + 0.8;
        });
      }, 120);
    }
  };

  // Parse duration for display (e.g. "0:42")
  const thumb = post.videoThumb ?? post.image ?? "";

  return (
    <div style={{ borderBottom: "1px solid rgba(31,58,46,0.07)", paddingBottom: sp(1.5), marginBottom: sp(0.5) }}>
      <PostHeader post={post} isOwner={isOwner} />

      {/* Thumbnail + overlay */}
      <div style={{ position: "relative", cursor: "pointer" }} onClick={togglePlay}>
        <img src={thumb} alt={post.caption} style={{ width: "100%", aspectRatio: "16/9", objectFit: "cover", display: "block" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.1) 50%, transparent 100%)" }} />

        {/* Play / Pause button */}
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: 52, height: 52, borderRadius: "50%", backgroundColor: playing ? "rgba(0,0,0,0.55)" : "rgba(255,255,255,0.92)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 16px rgba(0,0,0,0.3)" }}>
          {playing
            ? <Pause  size={22} color="#fff" fill="#fff" />
            : <Play   size={22} color={INK}  fill={INK} style={{ marginLeft: 2 }} />
          }
        </div>

        {/* Duration badge */}
        <div style={{ position: "absolute", bottom: 10, right: 10, backgroundColor: "rgba(0,0,0,0.72)", borderRadius: 6, padding: "2px 8px" }}>
          <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, fontWeight: 700, color: "#fff" }}>{post.videoDuration ?? "0:30"}</span>
        </div>

        {/* Video type badge */}
        <div style={{ position: "absolute", top: 10, left: 10, display: "flex", alignItems: "center", gap: 4, backgroundColor: "rgba(0,0,0,0.55)", borderRadius: 999, padding: "3px 8px" }}>
          <Play size={9} color="#fff" fill="#fff" />
          <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, fontWeight: 700, color: "#fff" }}>VIDEO</span>
        </div>
      </div>

      {/* Progress + controls */}
      <div style={{ backgroundColor: INK, padding: `${sp(1)}px ${sp(2.5)}px`, display: "flex", alignItems: "center", gap: 12 }}>
        <button onClick={togglePlay} style={{ background: "none", border: "none", cursor: "pointer", padding: 0, display: "flex" }}>
          {playing ? <Pause size={16} color="#fff" fill="#fff" /> : <Play size={16} color="#fff" fill="#fff" style={{ marginLeft: 1 }} />}
        </button>
        <div style={{ flex: 1, height: 3, borderRadius: 999, backgroundColor: "rgba(255,255,255,0.2)", overflow: "hidden" }}>
          <div style={{ height: "100%", width: `${progress}%`, backgroundColor: ORANGE, borderRadius: 999, transition: "width 0.12s linear" }} />
        </div>
        <button onClick={() => setMuted(m => !m)} style={{ background: "none", border: "none", cursor: "pointer", padding: 0, display: "flex" }}>
          {muted ? <VolumeX size={15} color="rgba(255,255,255,0.5)" /> : <Volume2 size={15} color="#fff" />}
        </button>
      </div>

      <ReactionBar post={post} liked={liked} saved={saved} onLike={onLike} onSave={onSave} />
    </div>
  );
}

// ─── Text Card ────────────────────────────────────────────────────────────────
function TextCard({ post, liked, saved, onLike, onSave, isOwner }: {
  post: FeedPost; liked: boolean; saved: boolean; onLike: () => void; onSave: () => void; isOwner: boolean;
}) {
  const bg = post.textBg ?? `linear-gradient(145deg,${INK} 0%,#2A5A3A 100%)`;
  return (
    <div style={{ borderBottom: "1px solid rgba(31,58,46,0.07)", paddingBottom: sp(1.5), marginBottom: sp(0.5) }}>
      <PostHeader post={post} isOwner={isOwner} />

      {/* Text card body */}
      <div style={{ margin: `0 ${sp(2.5)}px`, borderRadius: 20, background: bg, minHeight: 188, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", padding: `${sp(3)}px ${sp(3)}px`, position: "relative", overflow: "hidden" }}>
        {/* Decorative blobs */}
        <div style={{ position: "absolute", top: -24, right: -24, width: 96, height: 96, borderRadius: "50%", backgroundColor: "rgba(255,255,255,0.07)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", bottom: -32, left: -16, width: 112, height: 112, borderRadius: "50%", backgroundColor: "rgba(255,255,255,0.05)", pointerEvents: "none" }} />

        {/* Pet chip */}
        <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: sp(2), backgroundColor: "rgba(0,0,0,0.22)", borderRadius: 999, padding: "5px 12px 5px 5px" }}>
          <img src={post.petPhoto} alt={post.petName} style={{ width: 24, height: 24, borderRadius: "50%", objectFit: "cover", border: "1.5px solid rgba(255,255,255,0.4)" }} />
          <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, fontWeight: 700, color: "rgba(255,255,255,0.9)" }}>{post.petName}</span>
          {isOwner && <PawPrint size={10} color="rgba(255,255,255,0.6)" fill="rgba(255,255,255,0.4)" />}
        </div>

        {/* Quote */}
        <p style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 21, fontWeight: 700, color: "#fff", lineHeight: 1.35, textAlign: "center", margin: 0, textShadow: "0 1px 8px rgba(0,0,0,0.2)" }}>
          "{post.caption}"
        </p>

        {post.tags[0] && (
          <div style={{ marginTop: sp(2), backgroundColor: "rgba(255,255,255,0.15)", borderRadius: 999, padding: "3px 12px" }}>
            <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: "rgba(255,255,255,0.85)" }}>#{post.tags[0]}</span>
          </div>
        )}
      </div>

      <ReactionBar post={post} liked={liked} saved={saved} onLike={onLike} onSave={onSave} />
    </div>
  );
}

// ─── Stories strip ────────────────────────────────────────────────────────────
function StoriesStrip({ ownerPets, navigate }: { ownerPets: OwnerPet[]; navigate: (s: Screen) => void }) {
  return (
    <div style={{ display: "flex", gap: sp(2), overflowX: "auto", padding: `0 ${sp(2.5)}px ${sp(2)}px`, scrollbarWidth: "none", flexShrink: 0 }}>
      {/* Compose story — stacked owner pets */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 5, flexShrink: 0, cursor: "pointer" }} onClick={() => navigate("create-post")}>
        <div style={{ width: 64, height: 64, position: "relative" }}>
          {ownerPets.slice(0, 2).map((pet, i) => (
            <img key={pet.id} src={pet.photo} alt={pet.name} style={{ position: "absolute", width: 40, height: 40, borderRadius: "50%", objectFit: "cover", border: `2px solid ${PAPER}`, bottom: i === 0 ? 0 : "auto", top: i === 0 ? "auto" : 0, right: i === 0 ? 0 : "auto", left: i === 0 ? "auto" : 0, zIndex: i === 0 ? 2 : 1 }} />
          ))}
          <div style={{ position: "absolute", bottom: -2, right: -2, width: 20, height: 20, borderRadius: "50%", backgroundColor: ORANGE, border: `2px solid ${PAPER}`, display: "flex", alignItems: "center", justifyContent: "center", zIndex: 3 }}>
            <Plus size={10} color="#fff" strokeWidth={3} />
          </div>
        </div>
        <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 600, color: MUTED }}>Add story</span>
      </div>

      {/* Owner's individual pets */}
      {ownerPets.map(pet => (
        <div key={pet.id} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 5, flexShrink: 0, cursor: "pointer" }}>
          <div style={{ width: 64, height: 64, borderRadius: "50%", padding: 2.5, background: `linear-gradient(135deg,${ORANGE} 0%,#F5730A 100%)`, position: "relative" }}>
            <img src={pet.photo} alt={pet.name} style={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover", border: `2.5px solid ${PAPER}` }} />
            <div style={{ position: "absolute", bottom: 0, right: 0, width: 18, height: 18, borderRadius: "50%", backgroundColor: SURFACE, border: `1.5px solid ${PAPER}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10 }}>
              {pet.species === "dog" ? "🐶" : pet.species === "cat" ? "🐱" : "🐰"}
            </div>
          </div>
          <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: INK, maxWidth: 64, textAlign: "center", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{pet.name}</span>
        </div>
      ))}

      {/* Community pets */}
      {STORY_PETS.map(pet => (
        <div key={pet.name} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 5, flexShrink: 0, cursor: "pointer" }}>
          <div style={{ width: 64, height: 64, borderRadius: "50%", padding: 2.5, background: `linear-gradient(135deg,${ORANGE},${ROSE})` }}>
            <img src={pet.photo} alt={pet.name} style={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover", border: `2.5px solid ${PAPER}` }} />
          </div>
          <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 600, color: INK, maxWidth: 64, textAlign: "center", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{pet.name}</span>
        </div>
      ))}
    </div>
  );
}

// ─── Social Feed Screen ───────────────────────────────────────────────────────
export function SocialFeedScreen({ state, dispatch, navigate, navigateRoot, embedded = false }: {
  state: AppState; dispatch: React.Dispatch<Action>;
  navigate: (s: Screen, extra?: Partial<AppState>) => void;
  navigateRoot: (s: Screen) => void;
  embedded?: boolean;
}) {
  type Filter = "all" | "photo" | "video" | "text";
  const [filter, setFilter] = useState<Filter>("all");
  const ownerPets = state.ownerPets ?? OWNER_PETS;
  const posts = state.feedPosts ?? INITIAL_FEED;
  const filtered = filter === "all" ? posts : posts.filter(p => p.type === filter);
  const ownerPetIds = new Set(ownerPets.map(p => p.id));

  const filterConfig: { id: Filter; label: string; emoji: string }[] = [
    { id: "all",   label: "All",    emoji: "✨" },
    { id: "photo", label: "Photos", emoji: "📷" },
    { id: "video", label: "Videos", emoji: "🎬" },
    { id: "text",  label: "Text",   emoji: "💬" },
  ];

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", backgroundColor: PAPER, overflow: "hidden" }}>
      {!embedded && <StatusBar />}

      {/* Header — suppressed when embedded inside hub */}
      {!embedded && (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: `0 ${sp(2.5)}px ${sp(1.5)}px`, flexShrink: 0 }}>
          <h2 style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 26, fontWeight: 700, color: INK, margin: 0 }}>Social</h2>
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={() => navigate("notifications")} style={{ width: 38, height: 38, borderRadius: 13, backgroundColor: SURFACE, border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Bell size={17} color={INK} strokeWidth={1.8} />
            </button>
            <button onClick={() => navigate("create-post")} style={{ display: "flex", alignItems: "center", gap: 6, height: 38, borderRadius: 999, padding: "0 16px", backgroundColor: ORANGE, border: "none", cursor: "pointer", boxShadow: `0 3px 12px ${ORANGE}44` }}>
              <Plus size={15} color="#fff" strokeWidth={2.5} />
              <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 800, color: "#fff" }}>Post</span>
            </button>
          </div>
        </div>
      )}

      <div style={{ flex: 1, overflowY: "auto" }}>
        {/* Stories */}
        <StoriesStrip ownerPets={ownerPets} navigate={navigate} />

        {/* Divider */}
        <div style={{ height: 1, backgroundColor: "rgba(31,58,46,0.08)", marginBottom: sp(1.5) }} />

        {/* Filter pills */}
        <div style={{ display: "flex", gap: 6, padding: `0 ${sp(2.5)}px ${sp(2)}px`, overflowX: "auto", scrollbarWidth: "none", flexShrink: 0 }}>
          {filterConfig.map(({ id, label, emoji }) => (
            <button
              key={id}
              onClick={() => setFilter(id)}
              style={{ height: 32, borderRadius: 999, padding: "0 14px", flexShrink: 0, display: "flex", alignItems: "center", gap: 5, backgroundColor: filter === id ? INK : SURFACE, border: `1.5px solid ${filter === id ? INK : "rgba(31,58,46,0.1)"}`, cursor: "pointer", fontFamily: "'Nunito',sans-serif", fontSize: 12, fontWeight: 700, color: filter === id ? PAPER : MUTED, transition: "all 0.15s" }}
            >
              <span style={{ fontSize: 13 }}>{emoji}</span>{label}
              {id !== "all" && <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, fontWeight: 800, color: filter === id ? `${ORANGE}` : MUTED, marginLeft: 1 }}>
                {posts.filter(p => p.type === id).length}
              </span>}
            </button>
          ))}
        </div>

        {/* Feed */}
        {filtered.length === 0 ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", paddingTop: sp(8), gap: sp(2) }}>
            <span style={{ fontSize: 48 }}>🐾</span>
            <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 14, color: MUTED, textAlign: "center", margin: 0 }}>No {filter} posts yet</p>
          </div>
        ) : (
          <div style={{ paddingBottom: sp(2) }}>
            {filtered.map(post => {
              const liked   = (state.likedPosts ?? new Set()).has(post.id);
              const saved   = (state.savedPosts ?? new Set()).has(post.id);
              const isOwner = post.ownerPetId != null;
              const onLike  = () => dispatch({ type: "LIKE_POST", id: post.id });
              const onSave  = () => dispatch({ type: "SAVE_POST", id: post.id });

              if (post.type === "video") return <VideoCard key={post.id} post={post} liked={liked} saved={saved} onLike={onLike} onSave={onSave} isOwner={isOwner} />;
              if (post.type === "text")  return <TextCard  key={post.id} post={post} liked={liked} saved={saved} onLike={onLike} onSave={onSave} isOwner={isOwner} />;
              return                           <PhotoCard  key={post.id} post={post} liked={liked} saved={saved} onLike={onLike} onSave={onSave} isOwner={isOwner} />;
            })}
          </div>
        )}
      </div>

      {!embedded && <BottomNav active="discover" navigateRoot={navigateRoot} pendingCount={state.receivedRequests.size} cartCount={(state.cart ?? []).reduce((s, i) => s + i.qty, 0)} />}
    </div>
  );
}

// ─── Explore screen (legacy alias → SocialFeedScreen) ─────────────────────────
export function ExploreScreen({ state, dispatch, navigate, navigateRoot }: {
  state: AppState; dispatch: React.Dispatch<Action>;
  navigate: (s: Screen, extra?: Partial<AppState>) => void;
  navigateRoot: (s: Screen) => void;
}) {
  return <SocialFeedScreen state={state} dispatch={dispatch} navigate={navigate} navigateRoot={navigateRoot} />;
}

// ─── Messages (unified hub: Received / Sent / Chats) ─────────────────────────

export function MessagesScreen({ state, dispatch, navigate, navigateRoot }: { state: AppState; dispatch: React.Dispatch<Action>; navigate: (s: Screen, extra?: Partial<AppState>) => void; navigateRoot: (s: Screen) => void }) {
  const tab = state.messagesTab;
  const matched  = DISCOVER_PETS.filter(p => state.matches.has(p.id));
  const received = DISCOVER_PETS.filter(p => state.receivedRequests.has(p.id));
  const sent     = Array.from(state.sentRequests.entries())
    .map(([id, status]) => ({ pet: DISCOVER_PETS.find(p => p.id === id)!, status }))
    .filter(x => x.pet);

  const MsgTab = ({ id, label, count }: { id: AppState["messagesTab"]; label: string; count?: number }) => (
    <button onClick={() => dispatch({ type: "SET_MESSAGES_TAB", tab: id })} style={{ flex: 1, height: 36, borderRadius: 999, backgroundColor: tab === id ? INK : "transparent", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 5, transition: "background 0.2s" }}>
      <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 700, color: tab === id ? PAPER : MUTED }}>{label}</span>
      {!!count && <div style={{ minWidth: 18, height: 18, borderRadius: 999, backgroundColor: tab === id ? ORANGE : `${ORANGE}28`, display: "flex", alignItems: "center", justifyContent: "center", padding: "0 4px" }}><span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, fontWeight: 800, color: tab === id ? "#fff" : ORANGE }}>{count}</span></div>}
    </button>
  );

  const EmptyMsg = ({ emoji, title, body, cta, onCta }: { emoji: string; title: string; body: string; cta?: string; onCta?: () => void }) => (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", paddingTop: 64, gap: sp(2.5), textAlign: "center" }}>
      <span style={{ fontSize: 64 }}>{emoji}</span>
      <div>
        <h3 style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 20, fontWeight: 700, color: INK, margin: `0 0 ${sp(0.75)}px` }}>{title}</h3>
        <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 14, color: MUTED, margin: 0, lineHeight: 1.65, maxWidth: 260 }}>{body}</p>
      </div>
      {cta && onCta && <PrimaryBtn label={cta} onClick={onCta} icon={<ArrowRight size={17} />} />}
    </div>
  );

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", backgroundColor: PAPER, overflow: "hidden" }}>
      <StatusBar />
      <div style={{ padding: `0 ${sp(2.5)}px ${sp(1.5)}px`, flexShrink: 0 }}>
        <h2 style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 24, fontWeight: 700, color: INK, margin: `0 0 ${sp(1.5)}px` }}>Messages</h2>
        <div style={{ display: "flex", gap: 4, backgroundColor: INPUT_BG, borderRadius: 999, padding: 4 }}>
          <MsgTab id="received" label="Received" count={received.length || undefined} />
          <MsgTab id="sent"     label="Sent"     count={sent.length || undefined} />
          <MsgTab id="chats"    label="Chats"    count={matched.length || undefined} />
        </div>
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: `0 ${sp(2.5)}px ${sp(2)}px` }}>

        {/* ── Received tab ── */}
        {tab === "received" && (
          received.length === 0
            ? <EmptyMsg emoji="📬" title="No requests yet" body="When another pet sends you a paw, their request appears here for you to accept or decline." />
            : <div style={{ display: "flex", flexDirection: "column", gap: sp(1.5) }}>
                <div style={{ borderRadius: 14, padding: `${sp(1.5)}px ${sp(2)}px`, backgroundColor: `${ORANGE}10`, border: `1px solid ${ORANGE}28`, marginBottom: sp(0.5) }}>
                  <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, color: ORANGE, fontWeight: 600, margin: 0, lineHeight: 1.5 }}>🐾 {received.length} pet{received.length !== 1 ? "s" : ""} sent a paw — accept to unlock chat!</p>
                </div>
                {received.map(pet => (
                  <div key={pet.id} style={{ display: "flex", alignItems: "center", gap: sp(2), borderRadius: 20, padding: sp(2), backgroundColor: SURFACE, border: `1.5px solid ${ORANGE}22`, animation: "slideInRight 0.3s ease forwards" }}>
                    <div style={{ position: "relative", cursor: "pointer", flexShrink: 0 }} onClick={() => navigate("pet-detail", { viewingPetId: pet.id })}>
                      <img src={pet.photos[0]} alt={pet.name} style={{ width: 64, height: 64, borderRadius: 18, objectFit: "cover" }} />
                      <div style={{ position: "absolute", bottom: -4, right: -4, width: 20, height: 20, borderRadius: "50%", backgroundColor: ORANGE, display: "flex", alignItems: "center", justifyContent: "center", border: `2px solid ${SURFACE}` }}>
                        <PawPrint size={9} color="#fff" fill="#fff" />
                      </div>
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 5, marginBottom: 2 }}>
                        <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 15, fontWeight: 700, color: INK }}>{pet.name}</span>
                        {pet.owner.verified && <BadgeCheck size={12} color={TEAL} />}
                      </div>
                      <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, color: MUTED, margin: `0 0 ${sp(1)}px` }}>{pet.breed} · {pet.distance}</p>
                      <div style={{ display: "flex", gap: 8 }}>
                        <button onClick={() => dispatch({ type: "DECLINE_REQUEST", id: pet.id })} style={{ height: 34, borderRadius: 999, padding: "0 14px", backgroundColor: INPUT_BG, border: "1.5px solid rgba(31,58,46,0.12)", cursor: "pointer", fontFamily: "'Nunito',sans-serif", fontSize: 12, fontWeight: 700, color: MUTED, display: "flex", alignItems: "center", gap: 4 }}>
                          <UserX size={13} color={MUTED} /> Decline
                        </button>
                        <button onClick={() => dispatch({ type: "ACCEPT_REQUEST", id: pet.id })} style={{ height: 34, borderRadius: 999, padding: "0 14px", backgroundColor: TEAL, border: "none", cursor: "pointer", fontFamily: "'Nunito',sans-serif", fontSize: 12, fontWeight: 800, color: "#fff", display: "flex", alignItems: "center", gap: 4 }}>
                          <UserCheck size={13} color="#fff" /> Accept
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
        )}

        {/* ── Sent tab ── */}
        {tab === "sent" && (
          sent.length === 0
            ? <EmptyMsg emoji="🐾" title="No requests sent" body="Discover pets nearby and send them a paw to start a match request." cta="Discover Pets" onCta={() => navigateRoot("discover")} />
            : <div style={{ display: "flex", flexDirection: "column", gap: sp(1.5) }}>
                {sent.map(({ pet, status }) => {
                  const sc = {
                    pending:  { label: "Pending",  color: AMBER, bg: `${AMBER}18`,             icon: <Clock size={11} color={AMBER} /> },
                    accepted: { label: "Accepted", color: TEAL,  bg: `${TEAL}18`,              icon: <span style={{ fontSize: 11, color: TEAL }}>✓</span> },
                    declined: { label: "Declined", color: MUTED, bg: "rgba(31,58,46,0.08)",    icon: <X size={11} color={MUTED} /> },
                  }[status];
                  return (
                    <div key={pet.id} style={{ display: "flex", alignItems: "center", gap: sp(2), borderRadius: 20, padding: sp(2), backgroundColor: SURFACE, opacity: status === "declined" ? 0.6 : 1 }}>
                      <img src={pet.photos[0]} alt={pet.name} style={{ width: 64, height: 64, borderRadius: 18, objectFit: "cover", cursor: "pointer", flexShrink: 0 }} onClick={() => navigate("pet-detail", { viewingPetId: pet.id })} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 3 }}>
                          <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 15, fontWeight: 700, color: INK }}>{pet.name}</span>
                          <div style={{ display: "flex", alignItems: "center", gap: 4, borderRadius: 999, padding: "4px 10px", backgroundColor: sc.bg }}>
                            {sc.icon}<span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: sc.color }}>{sc.label}</span>
                          </div>
                        </div>
                        <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, color: MUTED, margin: `0 0 ${sp(0.75)}px` }}>{pet.breed} · {pet.distance}</p>
                        {status === "accepted" && (
                          <button onClick={() => navigate("chat", { chattingWithId: pet.id })} style={{ height: 30, borderRadius: 999, padding: "0 12px", backgroundColor: TEAL, border: "none", cursor: "pointer", fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 800, color: "#fff" }}>Open Chat 💬</button>
                        )}
                        {status === "pending" && (
                          <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, color: MUTED, fontStyle: "italic" }}>Waiting for {pet.name}'s owner…</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
        )}

        {/* ── Chats tab ── */}
        {tab === "chats" && (
          matched.length === 0
            ? <EmptyMsg emoji="💬" title="No chats yet" body="Chat unlocks once you and another owner both accept a match. Start discovering to get your first match!" cta="Discover Pets" onCta={() => navigateRoot("discover")} />
            : <div style={{ display: "flex", flexDirection: "column", gap: sp(0.75) }}>
                {matched.map(pet => (
                  <div key={pet.id} onClick={() => navigate("chat", { chattingWithId: pet.id })} style={{ display: "flex", alignItems: "center", gap: sp(1.5), borderRadius: 18, padding: `${sp(1.5)}px ${sp(2)}px`, backgroundColor: SURFACE, cursor: "pointer" }}>
                    <div style={{ position: "relative", flexShrink: 0 }}>
                      <img src={pet.photos[0]} alt={pet.name} style={{ width: 56, height: 56, borderRadius: "50%", objectFit: "cover" }} />
                      <div style={{ position: "absolute", bottom: 1, right: 1, width: 12, height: 12, borderRadius: "50%", backgroundColor: "#4ADE80", border: `2px solid ${SURFACE}` }} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 3 }}>
                        <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 15, fontWeight: 700, color: INK }}>{pet.name}</span>
                        <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, color: MUTED }}>Matched</span>
                      </div>
                      <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, color: MUTED, margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>Say hi to {pet.name}! 👋</p>
                    </div>
                    <ArrowRight size={16} color={MUTED} />
                  </div>
                ))}
              </div>
        )}
      </div>

      <BottomNav active="messages" navigateRoot={navigateRoot} pendingCount={state.receivedRequests.size} />
    </div>
  );
}

// ─── Create Post ──────────────────────────────────────────────────────────────

export function CreatePostScreen({ state, dispatch, onBack }: {
  state: AppState; dispatch: React.Dispatch<Action>; onBack: () => void;
}) {
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);
  const [caption, setCaption] = useState("");
  const [tag, setTag] = useState("");
  const TAG_OPTIONS = ["Park", "Beach", "Training", "Grooming", "Adventure", "Cuddles", "Food", "Nap time"];

  const handlePost = () => {
    if (!selectedPhoto) return;
    const newPost: FeedPost = {
      id: Date.now(),
      type: "photo",
      petId: 0,
      ownerPetId: 1,
      petName: state.petProfile.name,
      petPhoto: state.petProfile.photo,
      image: selectedPhoto,
      caption: caption.trim() || "🐾",
      likes: 0,
      comments: 0,
      fires: 0,
      saves: 0,
      time: "just now",
      tags: tag ? [tag] : [],
    };
    dispatch({ type: "ADD_POST", post: newPost });
    onBack();
  };

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", backgroundColor: PAPER, overflow: "hidden" }}>
      <StatusBar />

      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: `0 ${sp(2)}px ${sp(2)}px`, flexShrink: 0 }}>
        <button onClick={onBack} style={{ display: "flex", alignItems: "center", gap: 4, background: "none", border: "none", cursor: "pointer", fontFamily: "'Nunito',sans-serif", fontSize: 15, fontWeight: 600, color: MUTED, padding: 0 }}>
          <X size={18} color={MUTED} /> Cancel
        </button>
        <h3 style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 18, fontWeight: 700, color: INK, margin: 0 }}>New Post</h3>
        <button
          onClick={handlePost}
          disabled={!selectedPhoto}
          style={{ height: 36, borderRadius: 999, padding: "0 18px", backgroundColor: selectedPhoto ? ORANGE : "rgba(31,58,46,0.1)", border: "none", cursor: selectedPhoto ? "pointer" : "not-allowed", fontFamily: "'Nunito',sans-serif", fontSize: 14, fontWeight: 800, color: selectedPhoto ? "#fff" : MUTED, transition: "all 0.2s" }}
        >
          Post
        </button>
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: `0 ${sp(3)}px ${sp(3)}px` }}>
        {/* Posting as */}
        <div style={{ display: "flex", alignItems: "center", gap: sp(1.5), marginBottom: sp(2.5) }}>
          <img src={state.petProfile.photo} alt={state.petProfile.name} style={{ width: 40, height: 40, borderRadius: "50%", objectFit: "cover" }} />
          <div>
            <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 700, color: INK, margin: 0 }}>{state.petProfile.name}</p>
            <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, color: MUTED, margin: 0 }}>Posting to Explore</p>
          </div>
        </div>

        {/* Caption */}
        <textarea
          placeholder={`What's ${state.petProfile.name} up to? ✨`}
          value={caption}
          onChange={e => setCaption(e.target.value)}
          style={{ width: "100%", minHeight: 80, borderRadius: 16, backgroundColor: INPUT_BG, border: "1.5px solid rgba(31,58,46,0.1)", padding: `${sp(1.5)}px ${sp(2)}px`, fontFamily: "'Nunito',sans-serif", fontSize: 14, color: INK, resize: "none", outline: "none", boxSizing: "border-box", lineHeight: 1.6, marginBottom: sp(2.5) }}
        />

        {/* Tag picker */}
        <div style={{ marginBottom: sp(2.5) }}>
          <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: MUTED, letterSpacing: "0.06em", textTransform: "uppercase", margin: `0 0 ${sp(1)}px` }}>Tag (optional)</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {TAG_OPTIONS.map(t => (
              <button key={t} onClick={() => setTag(tag === t ? "" : t)} style={{ height: 32, borderRadius: 999, padding: "0 14px", backgroundColor: tag === t ? INK : SURFACE, border: `1.5px solid ${tag === t ? "transparent" : "rgba(31,58,46,0.12)"}`, cursor: "pointer", fontFamily: "'Nunito',sans-serif", fontSize: 12, fontWeight: 700, color: tag === t ? PAPER : MUTED, transition: "all 0.2s" }}>
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Photo picker */}
        <div>
          <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: MUTED, letterSpacing: "0.06em", textTransform: "uppercase", margin: `0 0 ${sp(1)}px` }}>Choose a Photo</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 4 }}>
            {POST_PHOTO_OPTIONS.map(url => (
              <button key={url} onClick={() => setSelectedPhoto(selectedPhoto === url ? null : url)} style={{ aspectRatio: "1/1", borderRadius: 12, overflow: "hidden", border: selectedPhoto === url ? `3px solid ${ORANGE}` : "3px solid transparent", padding: 0, cursor: "pointer", boxShadow: selectedPhoto === url ? `0 0 0 2px ${ORANGE}44` : "none", transition: "all 0.15s" }}>
                <img src={url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
              </button>
            ))}
          </div>
        </div>

        {/* Preview */}
        {selectedPhoto && (
          <div style={{ marginTop: sp(2.5) }}>
            <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: MUTED, letterSpacing: "0.06em", textTransform: "uppercase", margin: `0 0 ${sp(1)}px` }}>Preview</p>
            <div style={{ borderRadius: 20, overflow: "hidden", border: "1.5px solid rgba(31,58,46,0.08)" }}>
              <img src={selectedPhoto} alt="preview" style={{ width: "100%", aspectRatio: "1/1", objectFit: "cover", display: "block" }} />
              <div style={{ padding: sp(2), backgroundColor: SURFACE }}>
                <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, color: INK, margin: 0, lineHeight: 1.55 }}>
                  <strong>{state.petProfile.name}</strong>{" "}{caption || "🐾"}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Chat ─────────────────────────────────────────────────────────────────────

export function ChatScreen({ petId, onBack }: { petId: number; onBack: () => void }) {
  const pet = DISCOVER_PETS.find(p => p.id === petId);
  const [msg, setMsg] = useState("");
  const [messages, setMessages] = useState([
    { id: 1, mine: false, text: `Hey! Excited to connect — ${pet?.name} would love to meet Biscuit 🐾`, time: "now" },
  ]);
  const endRef = useRef<HTMLDivElement>(null);

  const send = () => {
    if (!msg.trim()) return;
    const m = { id: Date.now(), mine: true, text: msg, time: "now" };
    setMessages(prev => [...prev, m]);
    setMsg("");
    setTimeout(() => {
      setMessages(prev => [...prev, { id: Date.now() + 1, mine: false, text: "That sounds pawsome! 🐶 When are you free?", time: "now" }]);
    }, 1200);
  };

  React.useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  if (!pet) return null;

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", backgroundColor: PAPER, overflow: "hidden" }}>
      <div style={{ flexShrink: 0, backgroundColor: SURFACE, borderBottom: "1px solid rgba(31,58,46,0.08)" }}>
        <StatusBar />
        <div style={{ display: "flex", alignItems: "center", gap: sp(1.5), padding: `${sp(0.75)}px ${sp(2.5)}px ${sp(1.5)}px` }}>
          <button onClick={onBack} style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 40, height: 40, borderRadius: 13, backgroundColor: "rgba(31,58,46,0.08)", border: "none", cursor: "pointer", flexShrink: 0 }}>
            <ChevronLeft size={20} color={INK} strokeWidth={2.5} />
          </button>
          <img src={pet.photos[0]} alt={pet.name} style={{ width: 40, height: 40, borderRadius: "50%", objectFit: "cover" }} />
          <div>
            <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 15, fontWeight: 700, color: INK, display: "block" }}>{pet.name}</span>
            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <div style={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: "#4ADE80" }} />
              <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, color: MUTED }}>Active now</span>
            </div>
          </div>
        </div>
      </div>
      <div style={{ flex: 1, overflowY: "auto", padding: `${sp(2)}px ${sp(2.5)}px` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, justifyContent: "center", marginBottom: sp(3) }}>
          <div style={{ flex: 1, height: 1, backgroundColor: "rgba(31,58,46,0.1)" }} />
          <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, fontWeight: 600, color: TEAL }}>🎉 You matched with {pet.name}!</span>
          <div style={{ flex: 1, height: 1, backgroundColor: "rgba(31,58,46,0.1)" }} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: sp(1) }}>
          {messages.map(m => (
            <div key={m.id} style={{ display: "flex", justifyContent: m.mine ? "flex-end" : "flex-start" }}>
              <div style={{ maxWidth: "72%", borderRadius: m.mine ? "18px 18px 4px 18px" : "18px 18px 18px 4px", padding: `${sp(1.5)}px ${sp(2)}px`, backgroundColor: m.mine ? ORANGE : SURFACE, boxShadow: "0 1px 4px rgba(31,58,46,0.08)" }}>
                <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 14, color: m.mine ? "#fff" : INK, margin: 0, lineHeight: 1.5 }}>{m.text}</p>
              </div>
            </div>
          ))}
          <div ref={endRef} />
        </div>
      </div>
      <div style={{ flexShrink: 0, padding: `${sp(1.5)}px ${sp(2.5)}px ${sp(2.5)}px`, borderTop: "1px solid rgba(31,58,46,0.08)", backgroundColor: SURFACE }}>
        <div style={{ display: "flex", alignItems: "center", gap: sp(1), height: 52, borderRadius: 26, backgroundColor: INPUT_BG, border: "1.5px solid rgba(31,58,46,0.1)", paddingLeft: sp(2), paddingRight: sp(0.75) }}>
          <input value={msg} onChange={e => setMsg(e.target.value)} onKeyDown={e => e.key === "Enter" && send()} placeholder={`Message ${pet.name}…`} style={{ flex: 1, background: "none", border: "none", outline: "none", fontFamily: "'Nunito',sans-serif", fontSize: 15, color: INK }} />
          <button onClick={send} style={{ width: 38, height: 38, borderRadius: "50%", backgroundColor: msg ? ORANGE : INPUT_BG, border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", transition: "background 0.2s" }}>
            <Send size={17} color={msg ? "#fff" : MUTED} />
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Notifications ────────────────────────────────────────────────────────────

export function NotificationsScreen({ state, navigate, navigateRoot }: { state: AppState; navigate: (s: Screen) => void; navigateRoot: (s: Screen) => void }) {
  const items = [
    { id: 1, type: "match",   text: "Bruno accepted your paw request! 🎉 Chat is now unlocked.", time: "5m ago",  read: false },
    { id: 2, type: "request", text: "Mango's owner sent Biscuit a paw request — check it out!",  time: "18m ago", read: false },
    { id: 3, type: "request", text: "Oreo wants to connect with Biscuit 🐾",                     time: "1h ago",  read: false },
    { id: 4, type: "health",  text: "Biscuit's annual vaccination is due in 7 days.",             time: "3h ago",  read: true },
    { id: 5, type: "gpid",    text: "GPID verification complete. Biscuit is globally registered.", time: "1d ago", read: true },
  ];
  const icons: Record<string, React.ReactNode> = {
    match:   <PawPrint size={15} color={TEAL} fill={TEAL} />,
    request: <Heart size={15} color={ORANGE} />,
    health:  <span style={{ fontSize: 15 }}>🩺</span>,
    gpid:    <BadgeCheck size={15} color={TEAL} />,
  };
  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", backgroundColor: PAPER, overflow: "hidden" }}>
      <StatusBar />
      <div style={{ display: "flex", alignItems: "center", gap: sp(1.5), padding: `0 ${sp(2.5)}px ${sp(2)}px`, flexShrink: 0 }}>
        <button onClick={() => navigate("home")} style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 40, height: 40, borderRadius: 13, backgroundColor: "rgba(31,58,46,0.08)", border: "none", cursor: "pointer", flexShrink: 0 }}>
          <ChevronLeft size={20} color={INK} strokeWidth={2.5} />
        </button>
        <h2 style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 22, fontWeight: 700, color: INK, margin: 0 }}>Activity</h2>
      </div>
      <div style={{ flex: 1, overflowY: "auto", padding: `0 ${sp(2.5)}px ${sp(2)}px` }}>
        <div style={{ display: "flex", flexDirection: "column", gap: sp(1) }}>
          {items.map(n => (
            <div key={n.id} style={{ display: "flex", alignItems: "flex-start", gap: sp(2), borderRadius: 18, padding: sp(2), backgroundColor: n.read ? SURFACE : "#FFF0E8", border: n.read ? "1px solid rgba(31,58,46,0.07)" : `1px solid ${ORANGE}28`, cursor: "pointer" }}>
              <div style={{ width: 36, height: 36, borderRadius: "50%", backgroundColor: "rgba(31,58,46,0.07)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{icons[n.type]}</div>
              <div style={{ flex: 1 }}>
                <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: n.read ? 400 : 600, color: INK, margin: `0 0 ${sp(0.5)}px`, lineHeight: 1.5 }}>{n.text}</p>
                <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, color: MUTED }}>{n.time}</span>
              </div>
              {!n.read && <div style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: ORANGE, flexShrink: 0, marginTop: 6 }} />}
            </div>
          ))}
        </div>
      </div>
      <BottomNav active="home" navigateRoot={navigateRoot} pendingCount={state.receivedRequests.size} />
    </div>
  );
}


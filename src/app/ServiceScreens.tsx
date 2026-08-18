import React, { useState } from "react";
import { Star, MapPin, Shield, BadgeCheck, Phone, ChevronLeft, ChevronRight, Check, Clock, PawPrint, CalendarDays, Scissors, ArrowRight, Heart } from "lucide-react";
import { INK, PAPER, SURFACE, ORANGE, TEAL, MUTED, INPUT_BG, AMBER, ROSE, NAV_BG, sp } from "./tokens";
import type { AppState, Action, Screen, BookingRecord } from "./types";
import { StatusBar, BottomNav, Tag, StarRating, GPIDBadge } from "./SharedComponents";
import { SERVICE_CATEGORIES, SERVICE_PROVIDERS } from "./data";

// Local constants not in import specs
const MY_PET = {
  photo: "https://images.unsplash.com/photo-1633722715463-d30f4f325e24?w=400&h=400&fit=crop",
};

export function ServicesScreen({ state, navigate, navigateRoot }: {
  state: AppState;
  navigate: (s: Screen, extra?: Partial<AppState>) => void;
  navigateRoot: (s: Screen) => void;
}) {
  const [search, setSearch] = useState("");
  const [activeSlug, setActiveSlug] = useState<string | null>(null);

  const filtered = SERVICE_PROVIDERS.filter(p => {
    const matchCat = !activeSlug || p.categorySlug === activeSlug;
    const q = search.toLowerCase();
    const matchSearch = !q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q) || p.tagline.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  const featured = SERVICE_PROVIDERS.filter(p => p.sponsored || p.badge === "Top Rated");

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", backgroundColor: PAPER, overflow: "hidden" }}>
      <StatusBar />

      {/* Header */}
      <div style={{ padding: `0 ${sp(2.5)}px ${sp(1.5)}px`, flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: sp(1.5) }}>
          <div>
            <h2 style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 22, fontWeight: 700, color: INK, margin: 0 }}>Services</h2>
            <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, color: MUTED }}>{SERVICE_PROVIDERS.length} providers near you</span>
          </div>
          <div style={{ width: 36, height: 36, borderRadius: 11, backgroundColor: SURFACE, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 2px 8px rgba(31,58,46,0.08)" }}>
            <span style={{ fontSize: 16 }}>⚙</span>
          </div>
        </div>
        {/* Search */}
        <div style={{ position: "relative" }}>
          <div style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", fontSize: 15, color: MUTED }}>
            🔍
          </div>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search grooming, vet, training…"
            style={{ width: "100%", height: 42, borderRadius: 13, backgroundColor: SURFACE, border: "1.5px solid rgba(31,58,46,0.1)", paddingLeft: 38, paddingRight: 12, fontFamily: "'Nunito',sans-serif", fontSize: 13, color: INK, outline: "none" }}
          />
        </div>
      </div>

      <div style={{ flex: 1, overflowY: "auto" }}>

        {/* Category pills */}
        <div style={{ overflowX: "auto", paddingLeft: sp(2.5), marginBottom: sp(2.5), flexShrink: 0 }}>
          <div style={{ display: "flex", gap: 8, width: "max-content", paddingRight: sp(2.5) }}>
            <button onClick={() => setActiveSlug(null)} style={{ height: 34, borderRadius: 999, padding: "0 14px", backgroundColor: !activeSlug ? INK : SURFACE, border: "none", cursor: "pointer", fontFamily: "'Nunito',sans-serif", fontSize: 12, fontWeight: 700, color: !activeSlug ? PAPER : MUTED }}>
              All
            </button>
            {SERVICE_CATEGORIES.map(cat => {
              const on = activeSlug === cat.slug;
              return (
                <button key={cat.slug} onClick={() => setActiveSlug(on ? null : cat.slug)} style={{ height: 34, borderRadius: 999, padding: "0 12px", backgroundColor: on ? cat.color : SURFACE, border: `1.5px solid ${on ? cat.color : "rgba(31,58,46,0.1)"}`, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ fontSize: 13 }}>{cat.emoji}</span>
                  <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, fontWeight: 700, color: on ? "#fff" : MUTED }}>{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Category grid — show when no filter */}
        {!activeSlug && !search && (
          <div style={{ marginBottom: sp(3) }}>
            <div style={{ padding: `0 ${sp(2.5)}px`, marginBottom: sp(1.5) }}>
              <span style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 18, fontWeight: 700, color: INK }}>Browse by Category</span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 10, padding: `0 ${sp(2.5)}px` }}>
              {SERVICE_CATEGORIES.map(cat => (
                <div key={cat.slug} onClick={() => setActiveSlug(cat.slug)} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, cursor: "pointer" }}>
                  <div style={{ width: 52, height: 52, borderRadius: 16, backgroundColor: cat.color + "1A", border: `1.5px solid ${cat.color}30`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <span style={{ fontSize: 22 }}>{cat.emoji}</span>
                  </div>
                  <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, fontWeight: 700, color: MUTED, textAlign: "center", lineHeight: 1.2 }}>{cat.label}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Featured carousel */}
        {!activeSlug && !search && featured.length > 0 && (
          <div style={{ marginBottom: sp(3) }}>
            <div style={{ padding: `0 ${sp(2.5)}px`, marginBottom: sp(1.5) }}>
              <span style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 18, fontWeight: 700, color: INK }}>Featured</span>
            </div>
            <div style={{ overflowX: "auto", paddingLeft: sp(2.5) }}>
              <div style={{ display: "flex", gap: sp(1.5), width: "max-content", paddingRight: sp(2.5) }}>
                {featured.map(p => (
                  <div key={p.id} onClick={() => navigate("service-detail", { viewingServiceId: p.id })} style={{ width: 220, flexShrink: 0, borderRadius: 20, overflow: "hidden", backgroundColor: SURFACE, boxShadow: "0 4px 16px rgba(31,58,46,0.1)", cursor: "pointer" }}>
                    <div style={{ position: "relative", height: 126 }}>
                      <img src={p.photos[0]} alt={p.name} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom,transparent 35%,rgba(0,0,0,0.6))" }} />
                      {p.badge && (
                        <div style={{ position: "absolute", top: 9, left: 9, backgroundColor: p.badge === "GPID Verified" ? TEAL : INK, borderRadius: 999, padding: "3px 9px" }}>
                          <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 9, fontWeight: 800, color: "#fff" }}>{p.badge}</span>
                        </div>
                      )}
                      {p.sponsored && (
                        <div style={{ position: "absolute", top: 9, right: 9, backgroundColor: "rgba(0,0,0,0.4)", borderRadius: 999, padding: "2px 7px" }}>
                          <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 9, color: "rgba(255,255,255,0.8)" }}>Sponsored</span>
                        </div>
                      )}
                      <div style={{ position: "absolute", bottom: 8, left: 11 }}>
                        <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, fontWeight: 700, color: "rgba(255,255,255,0.85)" }}>{p.category}</span>
                      </div>
                    </div>
                    <div style={{ padding: "10px 12px 12px" }}>
                      <div style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 14, fontWeight: 700, color: INK, marginBottom: 2 }}>{p.name}</div>
                      <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, color: MUTED, marginBottom: 7 }}>{p.tagline}</div>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                          <Star size={10} color={AMBER} fill={AMBER} />
                          <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, fontWeight: 700, color: INK }}>{p.rating}</span>
                          <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, color: MUTED }}>({p.reviews})</span>
                        </div>
                        <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: ORANGE }}>from ₹{Math.min(...p.services.map(s => s.price))}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* All providers list */}
        <div style={{ padding: `0 ${sp(2.5)}px`, marginBottom: sp(1.5) }}>
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: sp(1.5) }}>
            <span style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 18, fontWeight: 700, color: INK }}>
              {activeSlug ? SERVICE_CATEGORIES.find(c => c.slug === activeSlug)?.label : "All Providers"}
            </span>
            <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, color: MUTED }}>{filtered.length} found</span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: sp(1.5) }}>
            {filtered.map(p => (
              <div key={p.id} onClick={() => navigate("service-detail", { viewingServiceId: p.id })} style={{ borderRadius: 18, overflow: "hidden", backgroundColor: SURFACE, display: "flex", boxShadow: "0 2px 10px rgba(31,58,46,0.08)", cursor: "pointer" }}>
                <div style={{ position: "relative", width: 96, flexShrink: 0 }}>
                  <img src={p.photos[0]} alt={p.name} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                </div>
                <div style={{ padding: "12px 14px", flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 3 }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 14, fontWeight: 700, color: INK }}>{p.name}</div>
                      <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, color: MUTED, marginTop: 1 }}>{p.category}</div>
                    </div>
                    {p.gpidAccepted && (
                      <div style={{ display: "flex", alignItems: "center", gap: 3, backgroundColor: `${TEAL}18`, borderRadius: 7, padding: "3px 7px", flexShrink: 0, marginLeft: 8 }}>
                        <Shield size={9} color={TEAL} />
                        <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 9, fontWeight: 700, color: TEAL }}>GPID</span>
                      </div>
                    )}
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 7 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 3 }}>
                      <Star size={10} color={AMBER} fill={AMBER} />
                      <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: INK }}>{p.rating}</span>
                      <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, color: MUTED }}>({p.reviews})</span>
                    </div>
                    <div style={{ width: 3, height: 3, borderRadius: "50%", backgroundColor: MUTED }} />
                    <div style={{ display: "flex", alignItems: "center", gap: 3 }}>
                      <MapPin size={9} color={MUTED} />
                      <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, color: MUTED }}>{p.distance}</span>
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, fontWeight: 700, color: INK }}>from ₹{Math.min(...p.services.map(s => s.price))}</span>
                    <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: TEAL }}>View →</span>
                  </div>
                </div>
              </div>
            ))}
            {filtered.length === 0 && (
              <div style={{ textAlign: "center", padding: `${sp(5)}px 0`, display: "flex", flexDirection: "column", alignItems: "center", gap: sp(1.5) }}>
                <span style={{ fontSize: 44 }}>🔍</span>
                <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 14, color: MUTED, margin: 0 }}>No providers found</p>
              </div>
            )}
          </div>
        </div>
        <div style={{ height: sp(2) }} />
      </div>

      <BottomNav active="services" navigateRoot={navigateRoot} pendingCount={state.receivedRequests.size} />
    </div>
  );
}

// ─── Service Detail ───────────────────────────────────────────────────────────

export function ServiceDetailScreen({ providerId, state, navigate, onBack }: {
  providerId: number;
  state: AppState;
  navigate: (s: Screen, extra?: Partial<AppState>) => void;
  onBack: () => void;
}) {
  const [photoIdx, setPhotoIdx] = useState(0);
  const [hearted, setHearted] = useState(false);
  const provider = SERVICE_PROVIDERS.find(p => p.id === providerId);

  if (!provider) { onBack(); return null; }
  const cat = SERVICE_CATEGORIES.find(c => c.slug === provider.categorySlug);
  const DAYS = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", backgroundColor: PAPER, overflow: "hidden" }}>
      <div style={{ flex: 1, overflowY: "auto" }}>

        {/* Hero photo */}
        <div style={{ position: "relative", height: 260, flexShrink: 0 }}>
          <img src={provider.photos[photoIdx]} alt={provider.name} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom,rgba(0,0,0,0.28) 0%,transparent 40%,transparent 55%,rgba(0,0,0,0.5) 100%)" }} />

          {/* Controls row */}
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, display: "flex", justifyContent: "space-between", padding: "52px 16px 0" }}>
            <button onClick={onBack} style={{ width: 36, height: 36, borderRadius: "50%", backgroundColor: "rgba(0,0,0,0.38)", backdropFilter: "blur(8px)", border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
              <ChevronLeft size={18} color="#fff" />
            </button>
            <button onClick={() => setHearted(h => !h)} style={{ width: 36, height: 36, borderRadius: "50%", backgroundColor: "rgba(0,0,0,0.38)", backdropFilter: "blur(8px)", border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
              <Heart size={16} color={hearted ? ROSE : "#fff"} fill={hearted ? ROSE : "none"} />
            </button>
          </div>

          {/* Photo dots */}
          {provider.photos.length > 1 && (
            <div style={{ position: "absolute", bottom: 54, left: "50%", transform: "translateX(-50%)", display: "flex", gap: 5 }}>
              {provider.photos.map((_, i) => (
                <button key={i} onClick={() => setPhotoIdx(i)} style={{ width: i === photoIdx ? 20 : 6, height: 6, borderRadius: 999, backgroundColor: i === photoIdx ? "#fff" : "rgba(255,255,255,0.4)", border: "none", cursor: "pointer", padding: 0, transition: "all 0.2s" }} />
              ))}
            </div>
          )}

          {/* Category badge */}
          <div style={{ position: "absolute", bottom: 16, left: 16, backgroundColor: cat?.color ?? INK, borderRadius: 999, padding: "5px 14px" }}>
            <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, fontWeight: 700, color: "#fff" }}>{cat?.emoji} {provider.category}</span>
          </div>
        </div>

        {/* Info panel */}
        <div style={{ backgroundColor: PAPER, borderRadius: "24px 24px 0 0", marginTop: -16, position: "relative", padding: `${sp(2.5)}px ${sp(2.5)}px 0` }}>

          {/* Name + badges */}
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: sp(1) }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <h2 style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 22, fontWeight: 700, color: INK, margin: "0 0 4px" }}>{provider.name}</h2>
              <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, color: MUTED, margin: 0 }}>{provider.tagline}</p>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 5, marginLeft: 10, flexShrink: 0 }}>
              {provider.verified && (
                <div style={{ display: "flex", alignItems: "center", gap: 4, backgroundColor: `${TEAL}18`, borderRadius: 9, padding: "4px 9px" }}>
                  <BadgeCheck size={11} color={TEAL} />
                  <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, fontWeight: 700, color: TEAL }}>Verified</span>
                </div>
              )}
              {provider.gpidAccepted && (
                <div style={{ display: "flex", alignItems: "center", gap: 4, backgroundColor: `${ORANGE}14`, borderRadius: 9, padding: "4px 9px" }}>
                  <Shield size={11} color={ORANGE} />
                  <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, fontWeight: 700, color: ORANGE }}>GPID</span>
                </div>
              )}
            </div>
          </div>

          {/* Stats strip */}
          <div style={{ display: "flex", alignItems: "center", gap: 14, padding: `${sp(1.5)}px 0`, borderBottom: "1px solid rgba(31,58,46,0.08)", marginBottom: sp(2) }}>
            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <Star size={13} color={AMBER} fill={AMBER} />
              <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 14, fontWeight: 800, color: INK }}>{provider.rating}</span>
              <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, color: MUTED }}>({provider.reviews})</span>
            </div>
            <div style={{ width: 1, height: 16, backgroundColor: "rgba(31,58,46,0.12)" }} />
            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <MapPin size={12} color={MUTED} />
              <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, color: MUTED }}>{provider.distance}</span>
            </div>
            <div style={{ width: 1, height: 16, backgroundColor: "rgba(31,58,46,0.12)" }} />
            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <Clock size={12} color={MUTED} />
              <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, color: MUTED }}>{provider.responseTime}</span>
            </div>
          </div>

          {/* Quick stat tiles */}
          <div style={{ display: "flex", gap: sp(1.25), marginBottom: sp(2.5) }}>
            {[
              { label: "Experience", value: `${provider.yearsExp} yrs` },
              { label: "Response", value: provider.responseTime },
              { label: "Location", value: provider.location.split(",")[0] },
            ].map(({ label, value }) => (
              <div key={label} style={{ flex: 1, backgroundColor: SURFACE, borderRadius: 14, padding: "10px 0", textAlign: "center", border: "1px solid rgba(31,58,46,0.07)" }}>
                <div style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 14, fontWeight: 700, color: INK, marginBottom: 2 }}>{value}</div>
                <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, color: MUTED }}>{label}</div>
              </div>
            ))}
          </div>

          {/* About */}
          <div style={{ marginBottom: sp(2.5) }}>
            <h3 style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 16, fontWeight: 700, color: INK, margin: "0 0 8px" }}>About</h3>
            <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, color: MUTED, lineHeight: 1.65, margin: 0 }}>{provider.about}</p>
          </div>

          {/* Availability */}
          <div style={{ marginBottom: sp(2.5) }}>
            <h3 style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 16, fontWeight: 700, color: INK, margin: "0 0 10px" }}>Availability</h3>
            <div style={{ display: "flex", gap: 7 }}>
              {DAYS.map(d => {
                const avail = provider.availability.includes(d);
                return (
                  <div key={d} style={{ flex: 1, height: 38, borderRadius: 11, backgroundColor: avail ? INK : "rgba(31,58,46,0.06)", border: avail ? "none" : "1.5px solid rgba(31,58,46,0.1)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, fontWeight: 700, color: avail ? PAPER : "rgba(31,58,46,0.22)" }}>{d}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Services & Pricing */}
          <div style={{ marginBottom: sp(2.5) }}>
            <h3 style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 16, fontWeight: 700, color: INK, margin: "0 0 10px" }}>Services & Pricing</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: sp(1) }}>
              {provider.services.map(svc => (
                <div key={svc.id} style={{ borderRadius: 16, backgroundColor: SURFACE, padding: "14px 16px", border: "1px solid rgba(31,58,46,0.07)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ flex: 1, minWidth: 0, marginRight: 12 }}>
                    <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 700, color: INK, marginBottom: 2 }}>{svc.name}</div>
                    <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, color: MUTED, marginBottom: 5, lineHeight: 1.4 }}>{svc.description}</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                      <Clock size={10} color={MUTED} />
                      <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, color: MUTED }}>{svc.duration}</span>
                    </div>
                  </div>
                  <div style={{ textAlign: "right", flexShrink: 0 }}>
                    <div style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 17, fontWeight: 700, color: INK, marginBottom: 7 }}>₹{svc.price}</div>
                    <button
                      onClick={() => navigate("service-booking", { viewingServiceId: provider.id, bookingServiceId: svc.id })}
                      style={{ backgroundColor: ORANGE, border: "none", borderRadius: 10, padding: "6px 14px", fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 800, color: "#fff", cursor: "pointer" }}
                    >Book</button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Reviews */}
          <div style={{ marginBottom: sp(3) }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: sp(1.25) }}>
              <h3 style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 16, fontWeight: 700, color: INK, margin: 0 }}>Reviews</h3>
              <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                <Star size={12} color={AMBER} fill={AMBER} />
                <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 800, color: INK }}>{provider.rating}</span>
                <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, color: MUTED }}>· {provider.reviews}</span>
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: sp(1.25) }}>
              {provider.reviewItems.map((r, i) => (
                <div key={i} style={{ backgroundColor: SURFACE, borderRadius: 16, padding: "14px", border: "1px solid rgba(31,58,46,0.07)" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                    <img src={r.avatar} alt={r.author} style={{ width: 34, height: 34, borderRadius: "50%", objectFit: "cover", display: "block" }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, fontWeight: 700, color: INK }}>{r.author}</div>
                      <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, color: MUTED }}>{r.time}</div>
                    </div>
                    <div style={{ display: "flex", gap: 2 }}>
                      {Array.from({ length: 5 }).map((_, j) => (
                        <Star key={j} size={10} color={j < r.rating ? AMBER : "rgba(31,58,46,0.15)"} fill={j < r.rating ? AMBER : "rgba(31,58,46,0.15)"} />
                      ))}
                    </div>
                  </div>
                  <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, color: MUTED, lineHeight: 1.6, margin: 0 }}>{r.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Sticky CTA */}
      <div style={{ flexShrink: 0, padding: `${sp(1.5)}px ${sp(2.5)}px ${sp(2.5)}px`, borderTop: "1px solid rgba(31,58,46,0.08)", backgroundColor: PAPER, display: "flex", gap: sp(1.5) }}>
        <button style={{ width: 46, height: 46, borderRadius: 14, backgroundColor: SURFACE, border: "1.5px solid rgba(31,58,46,0.12)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0 }}>
          <Phone size={18} color={INK} />
        </button>
        <button
          onClick={() => navigate("service-booking", { viewingServiceId: provider.id, bookingServiceId: provider.services[0].id })}
          style={{ flex: 1, height: 46, borderRadius: 14, backgroundColor: ORANGE, border: "none", fontFamily: "'Nunito',sans-serif", fontSize: 15, fontWeight: 800, color: "#fff", cursor: "pointer", boxShadow: `0 4px 18px ${ORANGE}44` }}
        >
          Book a Session
        </button>
      </div>
    </div>
  );
}

// ─── Service Booking ──────────────────────────────────────────────────────────

export function ServiceBookingScreen({ providerId, serviceId, state, dispatch, onBack }: {
  providerId: number;
  serviceId: number | null;
  state: AppState;
  dispatch: React.Dispatch<Action>;
  onBack: () => void;
}) {
  const provider = SERVICE_PROVIDERS.find(p => p.id === providerId);
  const [selServiceId, setSelServiceId] = useState<number>(serviceId ?? provider?.services[0]?.id ?? 1);
  const [selDateIdx, setSelDateIdx] = useState(0);
  const [selTime, setSelTime] = useState<string | null>(null);
  const [notes, setNotes] = useState("");

  if (!provider) { onBack(); return null; }
  const selService = provider.services.find(s => s.id === selServiceId) ?? provider.services[0];

  const today = new Date();
  const DAYS7 = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
  const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const availDays = Array.from({ length: 14 }).map((_, i) => {
    const d = new Date(today); d.setDate(today.getDate() + i + 1);
    return { d, day: DAYS7[d.getDay()], label: `${d.getDate()} ${MONTHS[d.getMonth()]}`, avail: provider.availability.includes(DAYS7[d.getDay()]) };
  }).filter(x => x.avail).slice(0, 7);

  const SLOTS = ["9:00 AM","10:00 AM","11:00 AM","12:00 PM","2:00 PM","3:00 PM","4:00 PM","5:00 PM"];

  const handleConfirm = () => {
    const booking: BookingRecord = {
      id: Date.now(),
      providerId: provider.id,
      providerName: provider.name,
      serviceId: selService.id,
      serviceName: selService.name,
      date: availDays[selDateIdx]?.label ?? "",
      time: selTime ?? "",
      price: `₹${selService.price}`,
      petName: state.petProfile.name || "Biscuit",
      status: "confirmed",
    };
    dispatch({ type: "CONFIRM_BOOKING", booking });
    dispatch({ type: "NAV", screen: "booking-confirm", extra: { bookingProviderId: provider.id } });
  };

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", backgroundColor: PAPER, overflow: "hidden" }}>
      <StatusBar />

      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: `0 ${sp(2.5)}px ${sp(1.5)}px`, flexShrink: 0 }}>
        <button onClick={onBack} style={{ width: 36, height: 36, borderRadius: "50%", backgroundColor: SURFACE, border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
          <ChevronLeft size={18} color={INK} />
        </button>
        <div>
          <h2 style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 18, fontWeight: 700, color: INK, margin: 0 }}>Book a Session</h2>
          <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, color: MUTED }}>{provider.name}</span>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: "auto" }}>
        <div style={{ padding: `0 ${sp(2.5)}px` }}>

          {/* Select service */}
          <h3 style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 16, fontWeight: 700, color: INK, margin: "0 0 10px" }}>Select Service</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: sp(2.5) }}>
            {provider.services.map(svc => {
              const on = selServiceId === svc.id;
              return (
                <div key={svc.id} onClick={() => setSelServiceId(svc.id)} style={{ borderRadius: 14, padding: "12px 14px", backgroundColor: on ? INK : SURFACE, border: `1.5px solid ${on ? INK : "rgba(31,58,46,0.1)"}`, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "space-between", transition: "all 0.15s" }}>
                  <div>
                    <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 700, color: on ? PAPER : INK }}>{svc.name}</div>
                    <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, color: on ? "rgba(236,239,226,0.55)" : MUTED, marginTop: 2 }}>{svc.duration}</div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 16, fontWeight: 700, color: on ? PAPER : INK }}>₹{svc.price}</span>
                    {on && <Check size={15} color={ORANGE} strokeWidth={3} />}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Select date */}
          <h3 style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 16, fontWeight: 700, color: INK, margin: "0 0 10px" }}>Select Date</h3>
          <div style={{ overflowX: "auto", marginLeft: -sp(2.5), marginBottom: sp(2.5) }}>
            <div style={{ display: "flex", gap: 8, width: "max-content", padding: `0 ${sp(2.5)}px` }}>
              {availDays.map((item, i) => {
                const on = i === selDateIdx;
                return (
                  <div key={i} onClick={() => { setSelDateIdx(i); setSelTime(null); }} style={{ width: 58, borderRadius: 16, padding: "10px 0", textAlign: "center", backgroundColor: on ? INK : SURFACE, border: `1.5px solid ${on ? INK : "rgba(31,58,46,0.1)"}`, cursor: "pointer", flexShrink: 0, transition: "all 0.15s" }}>
                    <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, fontWeight: 600, color: on ? "rgba(236,239,226,0.5)" : MUTED, marginBottom: 4 }}>{item.day}</div>
                    <div style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 17, fontWeight: 700, color: on ? PAPER : INK }}>{item.d.getDate()}</div>
                    <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, color: on ? "rgba(236,239,226,0.5)" : MUTED }}>{MONTHS[item.d.getMonth()]}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Select time */}
          <h3 style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 16, fontWeight: 700, color: INK, margin: "0 0 10px" }}>Select Time</h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 8, marginBottom: sp(2.5) }}>
            {SLOTS.map(t => {
              const on = selTime === t;
              return (
                <div key={t} onClick={() => setSelTime(t)} style={{ borderRadius: 12, padding: "9px 0", textAlign: "center", backgroundColor: on ? ORANGE : SURFACE, border: `1.5px solid ${on ? ORANGE : "rgba(31,58,46,0.1)"}`, cursor: "pointer", transition: "all 0.15s" }}>
                  <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: on ? "#fff" : INK }}>{t}</span>
                </div>
              );
            })}
          </div>

          {/* Pet */}
          <h3 style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 16, fontWeight: 700, color: INK, margin: "0 0 10px" }}>Pet</h3>
          <div style={{ borderRadius: 14, backgroundColor: SURFACE, border: "1.5px solid rgba(31,58,46,0.1)", padding: "12px 14px", display: "flex", alignItems: "center", gap: 12, marginBottom: sp(2.5) }}>
            <img src={state.petProfile.photo || MY_PET.photo} alt="" style={{ width: 42, height: 42, borderRadius: "50%", objectFit: "cover", display: "block" }} />
            <div>
              <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 700, color: INK }}>{state.petProfile.name || "Biscuit"}</div>
              <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, color: MUTED }}>{state.petProfile.breed}</div>
            </div>
            <div style={{ marginLeft: "auto" }}><Check size={16} color={TEAL} strokeWidth={3} /></div>
          </div>

          {/* Notes */}
          <h3 style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 16, fontWeight: 700, color: INK, margin: "0 0 10px" }}>Notes (optional)</h3>
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="Any special instructions…"
            rows={3}
            style={{ width: "100%", borderRadius: 14, backgroundColor: SURFACE, border: "1.5px solid rgba(31,58,46,0.1)", padding: "12px 14px", fontFamily: "'Nunito',sans-serif", fontSize: 13, color: INK, outline: "none", resize: "none", lineHeight: 1.5, marginBottom: sp(2.5), boxSizing: "border-box" }}
          />

          {/* Summary */}
          <div style={{ borderRadius: 18, backgroundColor: SURFACE, border: "1.5px solid rgba(31,58,46,0.1)", padding: "14px 16px", marginBottom: sp(2) }}>
            <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: MUTED, marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.06em" }}>Booking Summary</div>
            {[
              { label: "Service",  value: selService.name },
              { label: "Provider", value: provider.name },
              { label: "Date",     value: availDays[selDateIdx]?.label ?? "—" },
              { label: "Time",     value: selTime ?? "—" },
              { label: "Duration", value: selService.duration },
              { label: "Pet",      value: state.petProfile.name || "Biscuit" },
            ].map(({ label, value }) => (
              <div key={label} style={{ display: "flex", justifyContent: "space-between", padding: "5px 0", borderBottom: "1px solid rgba(31,58,46,0.06)" }}>
                <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, color: MUTED }}>{label}</span>
                <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, fontWeight: 700, color: INK }}>{value}</span>
              </div>
            ))}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 10 }}>
              <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 700, color: INK }}>Total</span>
              <span style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 20, fontWeight: 700, color: INK }}>₹{selService.price}</span>
            </div>
          </div>
        </div>
        <div style={{ height: sp(2) }} />
      </div>

      {/* Confirm CTA */}
      <div style={{ flexShrink: 0, padding: `${sp(1.5)}px ${sp(2.5)}px ${sp(2.5)}px`, borderTop: "1px solid rgba(31,58,46,0.08)", backgroundColor: PAPER }}>
        <button
          onClick={handleConfirm}
          disabled={!selTime}
          style={{ width: "100%", height: 50, borderRadius: 16, backgroundColor: selTime ? ORANGE : "rgba(31,58,46,0.1)", border: "none", fontFamily: "'Nunito',sans-serif", fontSize: 15, fontWeight: 800, color: selTime ? "#fff" : MUTED, cursor: selTime ? "pointer" : "not-allowed", transition: "all 0.2s", boxShadow: selTime ? `0 4px 18px ${ORANGE}44` : "none" }}
        >
          {selTime ? "Confirm Booking" : "Select a time to continue"}
        </button>
      </div>
    </div>
  );
}

// ─── Booking Confirmation ─────────────────────────────────────────────────────

export function BookingConfirmScreen({ state, navigateRoot }: {
  state: AppState;
  navigateRoot: (s: Screen) => void;
}) {
  const booking = (state.confirmedBookings ?? [])[0];
  const provider = SERVICE_PROVIDERS.find(p => p.id === state.bookingProviderId);
  const cat = provider ? SERVICE_CATEGORIES.find(c => c.slug === provider.categorySlug) : null;

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", backgroundColor: PAPER, overflow: "hidden" }}>
      <StatusBar />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: `${sp(3)}px`, overflowY: "auto" }}>

        {/* Success checkmark */}
        <div style={{ width: 84, height: 84, borderRadius: "50%", background: `linear-gradient(135deg,${TEAL},#0FA46C)`, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: sp(2.5), boxShadow: `0 8px 32px ${TEAL}44`, animation: "popIn 0.5s ease both" }}>
          <Check size={38} color="#fff" strokeWidth={3} />
        </div>

        <h2 style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 26, fontWeight: 700, color: INK, margin: "0 0 8px", textAlign: "center" }}>Booking Confirmed!</h2>
        <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 14, color: MUTED, textAlign: "center", lineHeight: 1.6, margin: "0 0 32px", maxWidth: 280 }}>
          Your session with {booking?.providerName ?? "the provider"} is confirmed. You'll get a reminder 1 hour before.
        </p>

        {/* Booking card */}
        {booking && (
          <div style={{ width: "100%", borderRadius: 20, backgroundColor: SURFACE, border: "1.5px solid rgba(31,58,46,0.1)", overflow: "hidden", marginBottom: sp(3), boxShadow: "0 4px 16px rgba(31,58,46,0.09)" }}>
            {provider && (
              <div style={{ height: 96, position: "relative" }}>
                <img src={provider.photos[0]} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom,transparent,rgba(0,0,0,0.55))" }} />
                <div style={{ position: "absolute", bottom: 10, left: 14, display: "flex", alignItems: "center", gap: 8 }}>
                  {cat && <span style={{ fontSize: 18 }}>{cat.emoji}</span>}
                  <span style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 15, fontWeight: 700, color: "#fff" }}>{provider.name}</span>
                </div>
              </div>
            )}
            <div style={{ padding: "14px 16px" }}>
              {[
                { label: "Service",     value: booking.serviceName },
                { label: "Date & Time", value: `${booking.date} · ${booking.time}` },
                { label: "Pet",         value: booking.petName },
                { label: "Total",       value: booking.price },
              ].map(({ label, value }) => (
                <div key={label} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid rgba(31,58,46,0.06)" }}>
                  <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, color: MUTED }}>{label}</span>
                  <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, fontWeight: 700, color: INK }}>{value}</span>
                </div>
              ))}
              <div style={{ display: "flex", alignItems: "center", gap: 6, paddingTop: 10 }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: "#4ADE80", animation: "pulse 1.5s ease infinite" }} />
                <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: TEAL }}>Confirmed · Ref #{booking.id.toString().slice(-6)}</span>
              </div>
            </div>
          </div>
        )}

        {/* Actions */}
        <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: sp(1.25) }}>
          <button onClick={() => navigateRoot("services")} style={{ width: "100%", height: 50, borderRadius: 16, backgroundColor: ORANGE, border: "none", fontFamily: "'Nunito',sans-serif", fontSize: 14, fontWeight: 800, color: "#fff", cursor: "pointer", boxShadow: `0 4px 18px ${ORANGE}44` }}>
            Browse More Services
          </button>
          <button onClick={() => navigateRoot("home")} style={{ width: "100%", height: 46, borderRadius: 16, backgroundColor: "transparent", border: "1.5px solid rgba(31,58,46,0.15)", fontFamily: "'Nunito',sans-serif", fontSize: 14, fontWeight: 700, color: INK, cursor: "pointer" }}>
            Back to Home
          </button>
        </div>
      </div>
    </div>
  );
}

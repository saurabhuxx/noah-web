import React, { useState } from "react";
import { Heart, MapPin, Star, ArrowRight, Sparkles, ChevronRight, Scissors, BadgeCheck, CalendarDays, PawPrint, Plus, Shield, Bell, Zap, Clock } from "lucide-react";
import { INK, PAPER, SURFACE, ORANGE, TEAL, MUTED, INPUT_BG, AMBER, ROSE, sp } from "./tokens";
import type { AppState, Action, Screen } from "./types";
import { StatusBar, BottomNav, SectionHeader, StarRating } from "./SharedComponents";
import { HOME_SERVICES, HOME_SHOP, HOME_EVENTS, HOME_ADOPTION, DISCOVER_PETS, AUTO_ACCEPT_IDS, MY_PET } from "./data";

export function HomeScreen({ state, dispatch, navigate, navigateRoot }: { state: AppState; dispatch: React.Dispatch<Action>; navigate: (s: Screen, extra?: Partial<AppState>) => void; navigateRoot: (s: Screen) => void }) {
  const petName = state.petProfile.name || "Biscuit";
  const petPhoto = state.petProfile.photo || MY_PET.photo;
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  const nearbyPets = DISCOVER_PETS.filter(p => !state.matches.has(p.id));
  const topMatch = DISCOVER_PETS.find(p => p.compatibility >= 87 && !state.matches.has(p.id));
  const secondMatch = DISCOVER_PETS.find(p => p.compatibility >= 78 && !state.matches.has(p.id) && p.id !== topMatch?.id);

  const SERVICE_ICONS = [
    { label: "Grooming", emoji: "✂️" },
    { label: "Vet", emoji: "🩺" },
    { label: "Boarding", emoji: "🏠" },
    { label: "Walking", emoji: "🦮" },
    { label: "Training", emoji: "🎓" },
    { label: "Pet Taxi", emoji: "🚖" },
  ];

  const featuredService = HOME_SERVICES[1]; // Dr. Sharma — highest rated
  const featuredProduct = HOME_SHOP[0];
  const adoptionHero = HOME_ADOPTION[0];
  const adoptionSecondaries = HOME_ADOPTION.slice(1, 3);

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", backgroundColor: PAPER, overflow: "hidden" }}>
      <StatusBar />

      {/* Top bar */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: `0 ${sp(2.5)}px ${sp(1)}px`, flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 7, backgroundColor: INK, borderRadius: 999, padding: "5px 14px 5px 9px" }}>
          <PawPrint size={13} color={ORANGE} strokeWidth={2.5} />
          <span style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 16, fontWeight: 700, color: PAPER, letterSpacing: "0.01em" }}>noah</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: sp(1) }}>
          <div style={{ display: "flex", alignItems: "center", gap: 4, backgroundColor: `${ORANGE}16`, borderRadius: 999, padding: "4px 10px" }}>
            <div style={{ width: 5, height: 5, borderRadius: "50%", backgroundColor: ORANGE, animation: "pulse 1.5s ease infinite" }} />
            <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: ORANGE }}>1.2k nearby</span>
          </div>
          <button onClick={() => navigate("notifications")} style={{ position: "relative", width: 36, height: 36, borderRadius: 11, backgroundColor: SURFACE, border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Bell size={17} color={INK} />
            <div style={{ position: "absolute", top: 8, right: 8, width: 6, height: 6, backgroundColor: ORANGE, borderRadius: "50%", border: `1.5px solid ${PAPER}` }} />
          </button>
        </div>
      </div>

      {/* Scrollable dashboard */}
      <div style={{ flex: 1, overflowY: "auto" }}>

        {/* ① HERO — rich personal card */}
        <div style={{ margin: `0 ${sp(2.5)}px ${sp(3.5)}px`, borderRadius: 24, position: "relative", overflow: "hidden", background: `linear-gradient(145deg,#1A3028 0%,${INK} 55%,#0E2019 100%)`, minHeight: 148 }}>
          {/* Decorative orbs */}
          <div style={{ position: "absolute", top: -32, right: -32, width: 140, height: 140, borderRadius: "50%", background: "radial-gradient(circle,rgba(232,84,10,0.22) 0%,transparent 70%)", pointerEvents: "none" }} />
          <div style={{ position: "absolute", bottom: -20, left: 30, width: 100, height: 100, borderRadius: "50%", background: "radial-gradient(circle,rgba(26,140,106,0.18) 0%,transparent 70%)", pointerEvents: "none" }} />
          <div style={{ position: "absolute", top: 20, right: 20, width: 56, height: 56, borderRadius: "50%", background: "radial-gradient(circle,rgba(245,166,35,0.14) 0%,transparent 70%)", pointerEvents: "none" }} />

          <div style={{ padding: `${sp(2.5)}px`, position: "relative" }}>
            {/* Top row: avatar + greeting */}
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
              <div style={{ position: "relative", flexShrink: 0 }}>
                <div style={{ width: 52, height: 52, borderRadius: "50%", overflow: "hidden", border: "2.5px solid rgba(232,84,10,0.7)" }}>
                  <img src={petPhoto} alt={petName} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                </div>
                <div style={{ position: "absolute", bottom: 1, right: 1, width: 13, height: 13, borderRadius: "50%", backgroundColor: "#4ADE80", border: "2px solid #1A3028" }} />
              </div>
              <div>
                <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, fontWeight: 600, color: "rgba(236,239,226,0.55)", margin: 0 }}>{greeting}</p>
                <h2 style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 20, fontWeight: 700, color: PAPER, margin: "2px 0 0", lineHeight: 1.15 }}>{petName}'s world</h2>
              </div>
            </div>

            {/* Stat pills row */}
            <div style={{ display: "flex", gap: 7 }}>
              {[
                { label: `${nearbyPets.length} nearby`, icon: "🐾", action: () => navigateRoot("discover") },
                { label: `${state.receivedRequests.size} requests`, icon: "💌", action: () => { dispatch({ type: "SET_MESSAGES_TAB", tab: "received" }); navigateRoot("messages"); } },
                { label: "3 events", icon: "🎉", action: () => {} },
              ].map(({ label, icon, action }) => (
                <button key={label} onClick={action} style={{ backgroundColor: "rgba(255,255,255,0.09)", borderRadius: 10, padding: "7px 10px", display: "flex", alignItems: "center", gap: 5, backdropFilter: "blur(10px)", border: "1px solid rgba(255,255,255,0.1)", cursor: "pointer" }}>
                  <span style={{ fontSize: 11 }}>{icon}</span>
                  <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: "rgba(255,255,255,0.85)" }}>{label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ② NEARBY PETS — floating portrait gallery */}
        <div style={{ marginBottom: sp(3.5) }}>
          <SectionHeader title="Nearby Pets" action="View All" onAction={() => navigateRoot("discover")} />
          <div style={{ overflowX: "auto", paddingLeft: sp(2.5) }}>
            <div style={{ display: "flex", gap: sp(2.5), width: "max-content", paddingRight: sp(2.5), paddingBottom: 4 }}>
              {nearbyPets.slice(0, 7).map(pet => (
                <div key={pet.id} onClick={() => navigate("pet-detail", { viewingPetId: pet.id })} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, cursor: "pointer", flexShrink: 0 }}>
                  {/* Portrait */}
                  <div style={{ position: "relative" }}>
                    <div style={{ width: 76, height: 76, borderRadius: "50%", overflow: "hidden", boxShadow: "0 6px 20px rgba(31,58,46,0.16), 0 2px 6px rgba(31,58,46,0.08)" }}>
                      <img src={pet.photos[0]} alt={pet.name} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                    </div>
                    {/* Online indicator */}
                    <div style={{ position: "absolute", bottom: 3, right: 3, width: 14, height: 14, borderRadius: "50%", backgroundColor: "#4ADE80", border: "2.5px solid #ECEFE2", boxShadow: "0 1px 4px rgba(0,0,0,0.15)" }} />
                  </div>
                  {/* Name */}
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 13, fontWeight: 700, color: INK }}>{pet.name}</div>
                    <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, color: MUTED, marginTop: 1 }}>{pet.distance}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ③ TOP MATCHES — editorial featured card(s) */}
        {topMatch && (
          <div style={{ marginBottom: sp(3.5) }}>
            <SectionHeader title="Your Best Match" action="Explore More" onAction={() => navigateRoot("discover")} />
            <div style={{ padding: `0 ${sp(2.5)}px` }}>
              {/* Primary featured card */}
              <div onClick={() => navigate("pet-detail", { viewingPetId: topMatch.id })} style={{ borderRadius: 22, overflow: "hidden", position: "relative", height: 220, cursor: "pointer", boxShadow: "0 8px 28px rgba(31,58,46,0.16)", marginBottom: secondMatch ? 10 : 0 }}>
                <img src={topMatch.photos[0]} alt={topMatch.name} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom,rgba(0,0,0,0.04) 0%,rgba(0,0,0,0.72) 100%)" }} />
                {/* Match % badge */}
                <div style={{ position: "absolute", top: 14, right: 14, display: "flex", alignItems: "center", gap: 4, backgroundColor: TEAL, borderRadius: 999, padding: "5px 12px", boxShadow: `0 2px 12px ${TEAL}55` }}>
                  <Zap size={11} color="#fff" fill="#fff" />
                  <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, fontWeight: 800, color: "#fff" }}>{topMatch.compatibility}% match</span>
                </div>
                {/* Match reason */}
                <div style={{ position: "absolute", top: 14, left: 14, backgroundColor: "rgba(0,0,0,0.35)", backdropFilter: "blur(8px)", borderRadius: 999, padding: "4px 11px" }}>
                  <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 600, color: "rgba(255,255,255,0.9)" }}>Both love {topMatch.interests[0]}</span>
                </div>
                {/* Info */}
                <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: `0 ${sp(2)}px ${sp(2)}px` }}>
                  <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
                    <div>
                      <div style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 26, fontWeight: 700, color: "#fff", lineHeight: 1.1 }}>{topMatch.name}</div>
                      <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, color: "rgba(255,255,255,0.75)", marginTop: 3 }}>{topMatch.breed} · {topMatch.age} · {topMatch.distance}</div>
                      <div style={{ display: "flex", gap: 5, marginTop: 8 }}>
                        {topMatch.personality.map(t => (
                          <span key={t} style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, fontWeight: 700, color: "rgba(255,255,255,0.9)", backgroundColor: "rgba(255,255,255,0.15)", backdropFilter: "blur(4px)", borderRadius: 999, padding: "3px 9px" }}>{t}</span>
                        ))}
                      </div>
                    </div>
                    <button onClick={e => { e.stopPropagation(); dispatch({ type: "SEND_REQUEST", id: topMatch.id }); if (AUTO_ACCEPT_IDS.has(topMatch.id)) setTimeout(() => dispatch({ type: "REQUEST_ACCEPTED", id: topMatch.id }), 1800); }} style={{ backgroundColor: ORANGE, border: "none", borderRadius: 14, padding: "11px 18px", fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 800, color: "#fff", cursor: "pointer", display: "flex", alignItems: "center", gap: 6, flexShrink: 0, boxShadow: `0 4px 16px ${ORANGE}55` }}>
                      <PawPrint size={14} color="#fff" fill="#fff" strokeWidth={1.5} />
                      Connect
                    </button>
                  </div>
                </div>
              </div>

              {/* Secondary match — compact horizontal */}
              {secondMatch && (
                <div onClick={() => navigate("pet-detail", { viewingPetId: secondMatch.id })} style={{ borderRadius: 16, overflow: "hidden", backgroundColor: SURFACE, display: "flex", height: 90, cursor: "pointer", boxShadow: "0 3px 12px rgba(31,58,46,0.09)" }}>
                  <img src={secondMatch.photos[0]} alt={secondMatch.name} style={{ width: 90, height: 90, objectFit: "cover", flexShrink: 0 }} />
                  <div style={{ padding: "12px 14px", flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                      <span style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 16, fontWeight: 700, color: INK }}>{secondMatch.name}</span>
                      <div style={{ display: "flex", alignItems: "center", gap: 3, backgroundColor: `${TEAL}15`, borderRadius: 999, padding: "2px 8px" }}>
                        <Zap size={9} color={TEAL} fill={TEAL} />
                        <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, fontWeight: 800, color: TEAL }}>{secondMatch.compatibility}%</span>
                      </div>
                    </div>
                    <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, color: MUTED }}>{secondMatch.breed} · {secondMatch.distance}</div>
                    <div style={{ display: "flex", gap: 4, marginTop: 6 }}>
                      {secondMatch.personality.slice(0, 2).map(t => <span key={t} style={{ fontFamily: "'Nunito',sans-serif", fontSize: 9, fontWeight: 700, color: ORANGE, backgroundColor: `${ORANGE}14`, borderRadius: 999, padding: "2px 7px" }}>{t}</span>)}
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", paddingRight: 14 }}>
                    <ArrowRight size={16} color={MUTED} />
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ④ PET SERVICES — icon hub + featured service */}
        <div style={{ marginBottom: sp(3.5) }}>
          <SectionHeader title="Pet Services" action="Browse All" />
          {/* Icon grid */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(6,1fr)", gap: 0, padding: `0 ${sp(2)}px`, marginBottom: sp(2) }}>
            {SERVICE_ICONS.map(({ label, emoji }) => (
              <div key={label} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, padding: `${sp(1)}px ${sp(0.5)}px`, cursor: "pointer" }}>
                <div style={{ width: 48, height: 48, borderRadius: 16, backgroundColor: SURFACE, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 2px 8px rgba(31,58,46,0.07)", border: "1px solid rgba(31,58,46,0.06)" }}>
                  <span style={{ fontSize: 22 }}>{emoji}</span>
                </div>
                <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, fontWeight: 600, color: MUTED, textAlign: "center", lineHeight: 1.2 }}>{label}</span>
              </div>
            ))}
          </div>
          {/* Featured service card */}
          <div style={{ margin: `0 ${sp(2.5)}px`, borderRadius: 20, overflow: "hidden", backgroundColor: SURFACE, boxShadow: "0 4px 18px rgba(31,58,46,0.1)", display: "flex", height: 110 }}>
            <div style={{ position: "relative", width: 110, flexShrink: 0 }}>
              <img src={featuredService.image} alt={featuredService.name} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to right,transparent 60%,rgba(245,247,238,0.9))" }} />
            </div>
            <div style={{ padding: "14px 16px", flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                  <Shield size={11} color={TEAL} fill={TEAL} strokeWidth={1.5} />
                  <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, fontWeight: 700, color: TEAL }}>GPID Verified</span>
                </div>
                <div style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 15, fontWeight: 700, color: INK, lineHeight: 1.25, marginBottom: 3 }}>{featuredService.name}</div>
                <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, color: MUTED }}>{featuredService.provider}</div>
              </div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                  <StarRating rating={featuredService.rating} />
                  <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, fontWeight: 700, color: INK }}>{featuredService.price}</span>
                </div>
                <button style={{ backgroundColor: ORANGE, border: "none", borderRadius: 10, padding: "6px 14px", fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 800, color: "#fff", cursor: "pointer" }}>Book Now</button>
              </div>
            </div>
          </div>
        </div>

        {/* ⑤ PREMIUM NATIVE BANNER — membership */}
        <div style={{ margin: `0 ${sp(2.5)}px ${sp(3.5)}px` }}>
          <div style={{ borderRadius: 20, overflow: "hidden", position: "relative", backgroundColor: "#EEF3F0", border: "1px solid rgba(26,140,106,0.15)" }}>
            {/* Subtle texture lines */}
            <div style={{ position: "absolute", top: 0, right: 0, bottom: 0, width: "45%", background: "linear-gradient(135deg,transparent 0%,rgba(26,140,106,0.07) 100%)", pointerEvents: "none" }} />
            <div style={{ padding: `${sp(2)}px ${sp(2.5)}px` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 10 }}>
                <div style={{ width: 28, height: 28, borderRadius: 9, backgroundColor: TEAL, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Shield size={14} color="#fff" strokeWidth={2} />
                </div>
                <div>
                  <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 800, color: TEAL, letterSpacing: "0.04em" }}>NOAH CARE+</div>
                  <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, color: MUTED }}>Limited time · Save 40%</div>
                </div>
              </div>
              <div style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 17, fontWeight: 700, color: INK, marginBottom: 4 }}>Free vet visit this month</div>
              <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, color: MUTED, marginBottom: 14, lineHeight: 1.5 }}>Exclusive for GPID-registered pets. Includes annual wellness check.</div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <button style={{ flex: 1, backgroundColor: TEAL, border: "none", borderRadius: 12, padding: "10px 0", fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 800, color: "#fff", cursor: "pointer" }}>Claim Offer</button>
                <button style={{ backgroundColor: "transparent", border: `1.5px solid rgba(26,140,106,0.3)`, borderRadius: 12, padding: "10px 16px", fontFamily: "'Nunito',sans-serif", fontSize: 12, fontWeight: 700, color: TEAL, cursor: "pointer" }}>Learn More</button>
              </div>
            </div>
          </div>
        </div>

        {/* ⑥ SHOP SPOTLIGHT — 1-2 products, large + spacious */}
        <div style={{ marginBottom: sp(3.5) }}>
          <SectionHeader title={`Shop for ${petName}`} action="View All" />
          <div style={{ padding: `0 ${sp(2.5)}px`, display: "flex", flexDirection: "column", gap: sp(1.5) }}>
            {/* Hero product */}
            <div style={{ borderRadius: 20, overflow: "hidden", backgroundColor: SURFACE, boxShadow: "0 4px 18px rgba(31,58,46,0.09)" }}>
              <div style={{ position: "relative", height: 160 }}>
                <img src={featuredProduct.image} alt={featuredProduct.name} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                {featuredProduct.tag && (
                  <div style={{ position: "absolute", top: 12, left: 12, backgroundColor: ROSE, borderRadius: 999, padding: "4px 12px" }}>
                    <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 800, color: "#fff" }}>{featuredProduct.tag}</span>
                  </div>
                )}
                <button style={{ position: "absolute", top: 12, right: 12, width: 34, height: 34, borderRadius: "50%", backgroundColor: "rgba(255,255,255,0.85)", backdropFilter: "blur(8px)", border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
                  <Heart size={15} color={ROSE} />
                </button>
              </div>
              <div style={{ padding: `${sp(1.5)}px ${sp(2)}px ${sp(2)}px`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div>
                  <div style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 16, fontWeight: 700, color: INK, marginBottom: 3 }}>{featuredProduct.name}</div>
                  <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, color: MUTED, marginBottom: 6 }}>{featuredProduct.brand}</div>
                  <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                    <span style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 20, fontWeight: 700, color: INK }}>{featuredProduct.price}</span>
                    {featuredProduct.originalPrice && <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, color: MUTED, textDecoration: "line-through" }}>{featuredProduct.originalPrice}</span>}
                  </div>
                </div>
                <button style={{ backgroundColor: INK, border: "none", borderRadius: 14, padding: "12px 18px", fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 800, color: PAPER, cursor: "pointer" }}>Add to Cart</button>
              </div>
            </div>

            {/* Secondary product — horizontal compact */}
            {HOME_SHOP[2] && (
              <div style={{ borderRadius: 16, overflow: "hidden", backgroundColor: SURFACE, display: "flex", height: 84, boxShadow: "0 2px 10px rgba(31,58,46,0.07)" }}>
                <div style={{ width: 84, flexShrink: 0, position: "relative" }}>
                  <img src={HOME_SHOP[2].image} alt={HOME_SHOP[2].name} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                  {HOME_SHOP[2].tag && (
                    <div style={{ position: "absolute", top: 6, left: 6, backgroundColor: AMBER, borderRadius: 6, padding: "2px 6px" }}>
                      <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 8, fontWeight: 800, color: "#fff" }}>{HOME_SHOP[2].tag}</span>
                    </div>
                  )}
                </div>
                <div style={{ padding: "12px 14px", flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
                  <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 700, color: INK, marginBottom: 2 }}>{HOME_SHOP[2].name}</div>
                  <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, color: MUTED, marginBottom: 6 }}>{HOME_SHOP[2].brand}</div>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
                      <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 14, fontWeight: 800, color: INK }}>{HOME_SHOP[2].price}</span>
                      {HOME_SHOP[2].originalPrice && <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, color: MUTED, textDecoration: "line-through" }}>{HOME_SHOP[2].originalPrice}</span>}
                    </div>
                    <button style={{ position: "relative", width: 28, height: 28, borderRadius: "50%", backgroundColor: `${ORANGE}14`, border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
                      <Plus size={14} color={ORANGE} strokeWidth={2.5} />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ⑦ EVENTS — compact horizontal scroll with date badge */}
        <div style={{ marginBottom: sp(3.5) }}>
          <SectionHeader title="Upcoming Events" action="See All" />
          <div style={{ overflowX: "auto", paddingLeft: sp(2.5) }}>
            <div style={{ display: "flex", gap: sp(1.5), width: "max-content", paddingRight: sp(2.5) }}>
              {HOME_EVENTS.map(evt => (
                <div key={evt.id} style={{ width: 200, flexShrink: 0, borderRadius: 18, overflow: "hidden", backgroundColor: SURFACE, boxShadow: "0 3px 12px rgba(31,58,46,0.09)", cursor: "pointer" }}>
                  <div style={{ position: "relative", height: 110 }}>
                    <img src={evt.image} alt={evt.name} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom,transparent 50%,rgba(0,0,0,0.45))" }} />
                    {/* Date badge */}
                    <div style={{ position: "absolute", top: 10, left: 10, backgroundColor: "#fff", borderRadius: 11, padding: "4px 10px", textAlign: "center" }}>
                      <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 9, fontWeight: 800, color: ORANGE, lineHeight: 1 }}>{evt.date.split(",")[0].toUpperCase()}</div>
                      <div style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 13, fontWeight: 700, color: INK, lineHeight: 1.1 }}>{evt.date.split(", ")[1]}</div>
                    </div>
                    {/* Price pill */}
                    <div style={{ position: "absolute", bottom: 8, right: 10, backgroundColor: evt.price === "Free" ? TEAL : "rgba(0,0,0,0.5)", borderRadius: 999, padding: "3px 9px" }}>
                      <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, fontWeight: 800, color: "#fff" }}>{evt.price}</span>
                    </div>
                  </div>
                  <div style={{ padding: "10px 12px 12px" }}>
                    <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 700, color: INK, marginBottom: 4, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{evt.name}</div>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                        <MapPin size={10} color={MUTED} />
                        <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, color: MUTED, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 110 }}>{evt.location}</span>
                      </div>
                      <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, color: MUTED, flexShrink: 0 }}>{evt.attendees} going</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ⑧ ADOPTION — emotional storytelling layout */}
        <div style={{ marginBottom: sp(3.5) }}>
          {/* Section header */}
          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", padding: `0 ${sp(2.5)}px`, marginBottom: sp(1.75) }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 3 }}>
                <Heart size={16} color={ROSE} fill={ROSE} />
                <div style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 18, fontWeight: 700, color: INK }}>Find Their Forever Home</div>
              </div>
              <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, color: MUTED }}>Every day waiting is a day too long</div>
            </div>
            <button onClick={() => navigate("discover")} style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, fontWeight: 700, color: ROSE, background: "none", border: "none", cursor: "pointer", padding: 0 }}>See All →</button>
          </div>

          {/* ── Hero adoption story card ── */}
          <div style={{ margin: `0 ${sp(2.5)}px`, borderRadius: 24, overflow: "hidden", boxShadow: "0 8px 32px rgba(31,58,46,0.16)", marginBottom: 12, cursor: "pointer" }} onClick={() => navigate("send-adoption-request", { viewingAdoptionPetId: adoptionHero.id })}>
            <div style={{ position: "relative", height: 300 }}>
              <img src={adoptionHero.image} alt={adoptionHero.name} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom,rgba(0,0,0,0.08) 0%,rgba(0,0,0,0.3) 40%,rgba(0,0,0,0.88) 100%)" }} />

              {/* Badges row */}
              <div style={{ position: "absolute", top: 14, left: 14, right: 14, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                {adoptionHero.urgent ? (
                  <div style={{ display: "flex", alignItems: "center", gap: 5, backgroundColor: ROSE, borderRadius: 999, padding: "5px 12px" }}>
                    <div style={{ width: 5, height: 5, borderRadius: "50%", backgroundColor: "#fff" }} />
                    <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, fontWeight: 800, color: "#fff", letterSpacing: "0.04em" }}>URGENT · NEEDS A HOME</span>
                  </div>
                ) : <div />}
                <div style={{ display: "flex", alignItems: "center", gap: 4, backgroundColor: "rgba(0,0,0,0.5)", backdropFilter: "blur(8px)", borderRadius: 999, padding: "5px 12px" }}>
                  <Clock size={10} color="rgba(255,255,255,0.8)" />
                  <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: "#fff" }}>Day {adoptionHero.daysWaiting}</span>
                </div>
              </div>

              {/* Bottom overlay content */}
              <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: `${sp(2.5)}px` }}>
                {/* Story quote */}
                <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, fontStyle: "italic", color: "rgba(255,255,255,0.82)", lineHeight: 1.65, margin: `0 0 ${sp(1.25)}px`, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                  "{adoptionHero.story}"
                </p>
                {/* Name row */}
                <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: sp(0.75) }}>
                  <span style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 26, fontWeight: 700, color: "#fff" }}>{adoptionHero.name}</span>
                  <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 14, color: "rgba(255,255,255,0.7)" }}>{adoptionHero.breed} · {adoptionHero.age}</span>
                </div>
                {/* Shelter */}
                <div style={{ display: "flex", alignItems: "center", gap: 5, marginBottom: sp(2) }}>
                  <Shield size={11} color="rgba(255,255,255,0.6)" />
                  <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, color: "rgba(255,255,255,0.65)" }}>{adoptionHero.shelter} · {adoptionHero.location}</span>
                </div>
                {/* CTA */}
                <button onClick={e => { e.stopPropagation(); navigate("send-adoption-request", { viewingAdoptionPetId: adoptionHero.id }); }} style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, backgroundColor: ROSE, border: "none", borderRadius: 16, padding: "13px 0", fontFamily: "'Nunito',sans-serif", fontSize: 14, fontWeight: 800, color: "#fff", cursor: "pointer", boxShadow: `0 4px 18px ${ROSE}55` }}>
                  <Heart size={15} color="#fff" fill="#fff" />
                  Send Adoption Request
                </button>
              </div>
            </div>
          </div>

          {/* ── Secondary story cards ── */}
          <div style={{ display: "flex", flexDirection: "column", gap: 8, margin: `0 ${sp(2.5)}px` }}>
            {adoptionSecondaries.map(pet => (
              <div key={pet.id} onClick={() => navigate("send-adoption-request", { viewingAdoptionPetId: pet.id })} style={{ display: "flex", gap: 0, borderRadius: 18, overflow: "hidden", backgroundColor: SURFACE, border: "1px solid rgba(31,58,46,0.08)", cursor: "pointer", boxShadow: "0 2px 10px rgba(31,58,46,0.06)" }}>
                <div style={{ position: "relative", flexShrink: 0 }}>
                  <img src={pet.image} alt={pet.name} style={{ width: 96, height: 110, objectFit: "cover", display: "block" }} />
                  {pet.urgent && (
                    <div style={{ position: "absolute", top: 6, left: 6, backgroundColor: ROSE, borderRadius: 999, padding: "2px 7px" }}>
                      <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 8, fontWeight: 800, color: "#fff" }}>URGENT</span>
                    </div>
                  )}
                </div>
                <div style={{ flex: 1, padding: "12px 14px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 3 }}>
                      <span style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 16, fontWeight: 700, color: INK }}>{pet.name}</span>
                      <div style={{ display: "flex", alignItems: "center", gap: 3, color: MUTED }}>
                        <Clock size={9} color={ROSE} />
                        <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, fontWeight: 700, color: ROSE }}>Day {pet.daysWaiting}</span>
                      </div>
                    </div>
                    <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, color: MUTED, marginBottom: 6 }}>{pet.breed} · {pet.age}</div>
                    <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, color: INK, lineHeight: 1.55, margin: 0, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{pet.story}</p>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 8 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                      <Shield size={9} color={MUTED} />
                      <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, color: MUTED }}>{pet.shelter}</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 3, color: ROSE }}>
                      <Heart size={10} color={ROSE} fill={ROSE} />
                      <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: ROSE }}>Adopt me →</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ height: sp(2) }} />
      </div>

      <BottomNav active="home" navigateRoot={navigateRoot} pendingCount={state.receivedRequests.size} cartCount={(state.cart ?? []).reduce((s, i) => s + i.qty, 0)} />
    </div>
  );
}

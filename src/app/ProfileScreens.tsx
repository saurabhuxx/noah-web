import React, { useState } from "react";
import {
  Heart, MapPin, Star, Shield, ChevronLeft, ChevronRight, Check, X,
  PawPrint, Activity, Stethoscope, Syringe, Weight,
  Scissors, CalendarDays, Truck, RotateCcw, Receipt, ExternalLink,
  ShoppingBag, Package, Download, Plus, Settings, Bell, LogOut, HelpCircle,
  ClipboardList, Clock, AlertCircle, MoreHorizontal, Pencil, Trash2, User,
} from "lucide-react";
import { INK, PAPER, SURFACE, ORANGE, TEAL, MUTED, INPUT_BG, AMBER, ROSE, NAV_BG, sp } from "./tokens";
import type { AppState, Action, Screen, BookingRecord, OrderRecord, PetProfile, SentAdoptionRequest, OwnerPet } from "./types";
import { StatusBar, BottomNav, GPIDBadge, Tag, SectionLabel, DetailCard, StatusPill, ActionChip } from "./SharedComponents";
import { SERVICE_CATEGORIES, SHOP_PRODUCTS, HOME_ADOPTION } from "./data";

function BackBtn({ onClick }: { onClick: () => void }) {
  return (
    <button onClick={onClick} style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 40, height: 40, borderRadius: 13, backgroundColor: "rgba(31,58,46,0.08)", border: "none", cursor: "pointer", flexShrink: 0 }}>
      <ChevronLeft size={20} color={INK} strokeWidth={2.5} />
    </button>
  );
}

// ─── Inline nav row (used in list views) ──────────────────────────────────────
function ListViewHeader({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: sp(1.5), padding: `0 ${sp(2.5)}px ${sp(2)}px`, flexShrink: 0 }}>
      <BackBtn onClick={onBack} />
      <span style={{ fontFamily: "'Zilla Slab',serif", fontSize: 20, fontWeight: 700, color: INK }}>{title}</span>
    </div>
  );
}

// ─── Order row (full list) ─────────────────────────────────────────────────────
function OrderRow({ order, idx, dispatch, navigateRoot }: {
  order: OrderRecord; idx: number;
  dispatch: React.Dispatch<Action>;
  navigateRoot: (s: Screen) => void;
}) {
  const items = order.items.map(ci => ({ ...ci, product: SHOP_PRODUCTS.find(p => p.id === ci.productId) })).filter(ci => ci.product);
  const status = idx === 0 ? "in-transit" : "delivered";
  const dateStr = new Date(order.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  const first = items[0]?.product;
  return (
    <div style={{ marginBottom: sp(2) }}>
      <div style={{ backgroundColor: SURFACE, borderRadius: 18, overflow: "hidden", border: "1px solid rgba(31,58,46,0.07)" }}>
        <div style={{ padding: `${sp(2)}px ${sp(2)}px ${sp(1.5)}px`, display: "flex", gap: sp(1.5) }}>
          {first && (
            <div style={{ width: 52, height: 52, borderRadius: 12, overflow: "hidden", flexShrink: 0 }}>
              <img src={first.image} alt={first.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
          )}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 3 }}>
              <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 14, fontWeight: 700, color: INK, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 160 }}>
                {items.length === 1 ? first?.name : `${first?.name} +${items.length - 1} more`}
              </div>
              <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 14, fontWeight: 800, color: INK, flexShrink: 0, marginLeft: 8 }}>₹{order.total.toLocaleString()}</div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
              <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, color: MUTED }}>{dateStr}</span>
              <span style={{ color: "rgba(31,58,46,0.2)" }}>·</span>
              <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, color: MUTED }}>#{String(order.id).slice(-6)}</span>
            </div>
            <StatusPill status={status} />
          </div>
        </div>
        <div style={{ padding: "0 12px 10px", display: "flex", gap: 6, overflowX: "auto", scrollbarWidth: "none" }}>
          {status === "in-transit" && <ActionChip label="Track Order" icon={Truck} accent />}
          <ActionChip label="Buy Again" icon={RotateCcw} onClick={() => { items.forEach(i => dispatch({ type: "ADD_TO_CART", productId: i.productId })); navigateRoot("shop"); }} />
          {status === "delivered" && <ActionChip label="Rate & Review" icon={Star} />}
          <ActionChip label="Invoice" icon={Download} />
        </div>
      </div>
    </div>
  );
}

// ─── Booking row (full list) ───────────────────────────────────────────────────
function BookingRow({ booking, navigate }: {
  booking: BookingRecord;
  navigate: (s: Screen, extra?: Partial<AppState>) => void;
}) {
  const catEmoji = SERVICE_CATEGORIES.find(c => booking.serviceName.toLowerCase().includes(c.slug))?.emoji ?? "🐾";
  const isUpcoming  = booking.status === "confirmed";
  const isCancelled = booking.status === "cancelled";
  return (
    <div style={{ marginBottom: sp(2) }}>
      <div style={{ backgroundColor: SURFACE, borderRadius: 18, overflow: "hidden", border: `1.5px solid ${isUpcoming ? TEAL + "22" : "rgba(31,58,46,0.07)"}` }}>
        <div style={{ padding: `${sp(2)}px ${sp(2)}px ${sp(1.5)}px`, display: "flex", gap: sp(1.5) }}>
          <div style={{ width: 52, height: 52, borderRadius: 14, backgroundColor: isUpcoming ? `${TEAL}12` : `${MUTED}10`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: 24 }}>
            {catEmoji}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 3 }}>
              <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 14, fontWeight: 700, color: INK, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 160 }}>{booking.serviceName}</div>
              <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 14, fontWeight: 800, color: INK, flexShrink: 0, marginLeft: 8 }}>{booking.price}</div>
            </div>
            <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, color: MUTED, marginBottom: 3 }}>{booking.providerName}</div>
            <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, color: MUTED, marginBottom: 6 }}>{booking.date} · {booking.time} · {booking.petName}</div>
            <StatusPill status={booking.status} />
          </div>
        </div>
        <div style={{ padding: "0 12px 10px", display: "flex", gap: 6, overflowX: "auto", scrollbarWidth: "none" }}>
          {isUpcoming && <ActionChip label="View Details" icon={ExternalLink} accent onClick={() => navigate("service-detail", { viewingServiceId: booking.providerId })} />}
          {!isCancelled && <ActionChip label="Rebook" icon={RotateCcw} onClick={() => navigate("service-booking", { viewingServiceId: booking.providerId, bookingServiceId: booking.serviceId })} />}
          {booking.status === "completed" && <ActionChip label="Rate & Review" icon={Star} />}
          <ActionChip label="Receipt" icon={Receipt} />
        </div>
      </div>
    </div>
  );
}

// ─── Orders list view ──────────────────────────────────────────────────────────
function OrdersListView({ state, dispatch, navigateRoot, onBack }: {
  state: AppState; dispatch: React.Dispatch<Action>;
  navigateRoot: (s: Screen) => void; onBack: () => void;
}) {
  const orders = state.orders ?? [];
  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", backgroundColor: PAPER, overflow: "hidden" }}>
      <StatusBar />
      <ListViewHeader title="My Orders" onBack={onBack} />
      <div style={{ flex: 1, overflowY: "auto", padding: `0 ${sp(2.5)}px ${sp(12)}px` }}>
        {orders.length === 0 ? (
          <div style={{ textAlign: "center", paddingTop: sp(6), display: "flex", flexDirection: "column", alignItems: "center", gap: sp(2) }}>
            <ShoppingBag size={48} color={MUTED} strokeWidth={1.4} />
            <div style={{ fontFamily: "'Zilla Slab',serif", fontSize: 18, fontWeight: 700, color: INK }}>No orders yet</div>
            <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, color: MUTED }}>Your purchases will appear here</div>
            <button onClick={() => { onBack(); navigateRoot("shop"); }} style={{ height: 44, borderRadius: 12, backgroundColor: ORANGE, border: "none", cursor: "pointer", padding: "0 24px", fontFamily: "'Nunito',sans-serif", fontSize: 14, fontWeight: 700, color: "#fff" }}>Browse Shop</button>
          </div>
        ) : orders.map((order, i) => (
          <OrderRow key={order.id} order={order} idx={i} dispatch={dispatch} navigateRoot={navigateRoot} />
        ))}
      </div>
    </div>
  );
}

// ─── Bookings list view ────────────────────────────────────────────────────────
function BookingsListView({ state, navigate, onBack, navigateRoot }: {
  state: AppState;
  navigate: (s: Screen, extra?: Partial<AppState>) => void;
  navigateRoot: (s: Screen) => void;
  onBack: () => void;
}) {
  const bookings = state.confirmedBookings ?? [];
  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", backgroundColor: PAPER, overflow: "hidden" }}>
      <StatusBar />
      <ListViewHeader title="My Bookings" onBack={onBack} />
      <div style={{ flex: 1, overflowY: "auto", padding: `0 ${sp(2.5)}px ${sp(12)}px` }}>
        {bookings.length === 0 ? (
          <div style={{ textAlign: "center", paddingTop: sp(6), display: "flex", flexDirection: "column", alignItems: "center", gap: sp(2) }}>
            <CalendarDays size={48} color={MUTED} strokeWidth={1.4} />
            <div style={{ fontFamily: "'Zilla Slab',serif", fontSize: 18, fontWeight: 700, color: INK }}>No bookings yet</div>
            <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, color: MUTED }}>Service bookings will appear here</div>
            <button onClick={() => { onBack(); navigateRoot("services"); }} style={{ height: 44, borderRadius: 12, backgroundColor: TEAL, border: "none", cursor: "pointer", padding: "0 24px", fontFamily: "'Nunito',sans-serif", fontSize: 14, fontWeight: 700, color: "#fff" }}>Browse Services</button>
          </div>
        ) : bookings.map(booking => (
          <BookingRow key={booking.id} booking={booking} navigate={navigate} />
        ))}
      </div>
    </div>
  );
}

// ─── Adoption status config ────────────────────────────────────────────────────
function adoptionStatusConfig(status: SentAdoptionRequest["status"]) {
  if (status === "approved")  return { color: TEAL, bg: `${TEAL}14`,  borderColor: `${TEAL}30`,  dot: "#4ADE80", label: "Approved"  };
  if (status === "declined")  return { color: ROSE, bg: `${ROSE}14`,  borderColor: `${ROSE}30`,  dot: ROSE,      label: "Declined"  };
  if (status === "cancelled") return { color: MUTED, bg: `${MUTED}10`, borderColor: `${MUTED}25`, dot: MUTED,    label: "Cancelled" };
  return                             { color: AMBER, bg: `${AMBER}12`, borderColor: `${AMBER}28`, dot: AMBER,    label: "Pending"   };
}

// ─── Adoption timeline stepper ─────────────────────────────────────────────────
function AdoptionTimeline({ request }: { request: SentAdoptionRequest }) {
  const { status, stage = "submitted", sentAt, updatedAt, shelterNotes } = request;
  const stageOrder = ["submitted", "under-review", "info-requested", "decided"] as const;
  const currentIdx = stageOrder.indexOf(stage as typeof stageOrder[number]);

  const fmtDate = (iso: string | undefined) =>
    iso ? new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : undefined;

  type StepId = "submitted" | "under-review" | "info-requested" | "decided";
  type Step = { id: StepId; label: string; desc: string };
  const allSteps: Step[] = [
    { id: "submitted",      label: "Request Submitted",    desc: "Your request was received by the shelter" },
    { id: "under-review",   label: "Under Review",          desc: "The shelter is reviewing your application" },
    { id: "info-requested", label: "More Info Requested",   desc: "The shelter needs additional details" },
    { id: "decided",        label: "Decision",              desc: "Final decision by shelter" },
  ];
  const steps = allSteps.filter(s => s.id !== "info-requested" || currentIdx >= stageOrder.indexOf("info-requested"));

  return (
    <div style={{ padding: `${sp(2)}px ${sp(2.5)}px` }}>
      {steps.map((step, idx) => {
        const stepIdx = stageOrder.indexOf(step.id as typeof stageOrder[number]);
        const isCompleted = stepIdx < currentIdx || (stepIdx === currentIdx && (status === "approved" || status === "declined" || status === "cancelled"));
        const isCurrent   = step.id === stage && status === "pending";
        const isFinal     = step.id === "decided" && stepIdx === currentIdx && status !== "pending";
        const isFuture    = !isCompleted && !isCurrent && !isFinal;
        const isApproved  = isFinal && status === "approved";
        const isDeclined  = isFinal && status === "declined";
        const isLast      = idx === steps.length - 1;

        const dotColor = isDeclined ? ROSE : (isCompleted || isApproved) ? TEAL : isCurrent ? AMBER : "transparent";
        const lineColor = isCompleted ? TEAL : "rgba(31,58,46,0.1)";

        const displayLabel = isFinal
          ? (isApproved ? "Application Approved 🎉" : isDeclined ? "Not Approved" : "Request Cancelled")
          : step.label;

        const displayDesc = (isFinal && shelterNotes)
          ? shelterNotes
          : isCurrent && step.id === "under-review"
          ? "Your application is being reviewed. This typically takes 2–3 business days."
          : isFuture ? undefined : step.desc;

        const dateToShow = step.id === "submitted" ? fmtDate(sentAt) : (isCompleted || isFinal) ? fmtDate(updatedAt) : undefined;

        return (
          <div key={step.id} style={{ display: "flex", gap: 14, position: "relative", paddingBottom: isLast ? 0 : sp(3) }}>
            {!isLast && (
              <div style={{ position: "absolute", left: 10, top: 24, bottom: 0, width: 2, backgroundColor: lineColor, borderRadius: 1 }} />
            )}
            <div style={{ width: 22, height: 22, borderRadius: "50%", backgroundColor: isFuture ? "transparent" : dotColor, border: isFuture ? "2px solid rgba(31,58,46,0.15)" : "none", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, zIndex: 1, marginTop: 2 }}>
              {(isCompleted || isApproved) && <Check size={11} color="#fff" strokeWidth={3} />}
              {isDeclined    && <X    size={9}  color="#fff" strokeWidth={3} />}
              {isCurrent     && <div style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: "#fff" }} />}
            </div>
            <div style={{ flex: 1, minWidth: 0, paddingTop: 2 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4, flexWrap: "wrap" }}>
                <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 700, color: isFuture ? "rgba(31,58,46,0.28)" : isDeclined ? ROSE : isApproved ? TEAL : isCurrent ? AMBER : INK }}>
                  {displayLabel}
                </span>
                {isCurrent && (
                  <div style={{ height: 16, padding: "0 6px", borderRadius: 999, backgroundColor: `${AMBER}18`, display: "flex", alignItems: "center" }}>
                    <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 9, fontWeight: 800, color: AMBER, textTransform: "uppercase", letterSpacing: "0.06em" }}>In Progress</span>
                  </div>
                )}
                {dateToShow && <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, color: MUTED, marginLeft: "auto" }}>{dateToShow}</span>}
              </div>
              {displayDesc && !isFuture && (
                <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, color: isApproved ? TEAL : isDeclined ? ROSE : MUTED, margin: `0 0 ${sp(0.5)}px`, lineHeight: 1.65 }}>
                  {displayDesc}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─── Adoption request card (list item) ────────────────────────────────────────
function AdoptionRequestCard({ req, onTap }: { req: SentAdoptionRequest; onTap: () => void }) {
  const cfg = adoptionStatusConfig(req.status);
  const stage = req.stage ?? "submitted";
  const stageOrder = ["submitted", "under-review", "info-requested", "decided"];
  const currentIdx = stageOrder.indexOf(stage);
  const progressPct = Math.round(((currentIdx + 1) / 4) * 100);
  const petPhoto = HOME_ADOPTION.find(p => p.id === req.petId)?.image ?? req.petPhoto;
  const dateStr = new Date(req.sentAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  const stageLabels: Record<string, string> = {
    "submitted": "Submitted", "under-review": "Under Review",
    "info-requested": "Info Requested",
    "decided": req.status === "approved" ? "Approved ✓" : req.status === "declined" ? "Decision Made" : "Decided",
  };

  return (
    <button onClick={onTap} style={{ width: "100%", marginBottom: sp(2), borderRadius: 20, backgroundColor: SURFACE, border: `1.5px solid ${cfg.borderColor}`, overflow: "hidden", textAlign: "left", cursor: "pointer", padding: 0, display: "block" }}>
      <div style={{ padding: `${sp(2)}px ${sp(2)}px ${sp(1.25)}px`, display: "flex", gap: sp(1.5) }}>
        <div style={{ position: "relative", flexShrink: 0 }}>
          <img src={petPhoto} alt={req.petName} style={{ width: 60, height: 60, borderRadius: 16, objectFit: "cover" }} />
          <div style={{ position: "absolute", bottom: -3, right: -3, width: 15, height: 15, borderRadius: "50%", backgroundColor: cfg.dot, border: "2.5px solid " + PAPER }} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 4 }}>
            <div style={{ fontFamily: "'Zilla Slab',serif", fontSize: 17, fontWeight: 700, color: INK }}>{req.petName}</div>
            <div style={{ display: "flex", alignItems: "center", backgroundColor: cfg.bg, borderRadius: 999, padding: "3px 10px", flexShrink: 0, marginLeft: 8 }}>
              <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, fontWeight: 800, color: cfg.color }}>{cfg.label}</span>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 4, marginBottom: 3 }}>
            <Shield size={10} color={MUTED} />
            <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, color: MUTED }}>{req.shelter}</span>
          </div>
          <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, color: MUTED }}>Sent {dateStr} · {req.livingSituation}</div>
        </div>
      </div>
      <div style={{ padding: `0 ${sp(2)}px ${sp(1.75)}px` }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
          <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: MUTED }}>{stageLabels[stage] ?? "Submitted"}</span>
          <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: cfg.color }}>View details →</span>
        </div>
        <div style={{ height: 5, borderRadius: 999, backgroundColor: "rgba(31,58,46,0.08)", overflow: "hidden" }}>
          <div style={{ height: "100%", width: `${progressPct}%`, borderRadius: 999, backgroundColor: req.status === "declined" ? ROSE : cfg.color }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 5 }}>
          {["Submitted", "In Review", "Decision"].map((s, i) => (
            <span key={s} style={{ fontFamily: "'Nunito',sans-serif", fontSize: 9, fontWeight: 600, color: (i / 2) <= (currentIdx / 3) ? cfg.color : "rgba(31,58,46,0.2)" }}>{s}</span>
          ))}
        </div>
      </div>
    </button>
  );
}

// ─── Adoption request detail view ─────────────────────────────────────────────
function AdoptionRequestDetailView({ req, onBack, navigateRoot }: {
  req: SentAdoptionRequest; onBack: () => void; navigateRoot: (s: Screen) => void;
}) {
  const cfg = adoptionStatusConfig(req.status);
  const petPhoto = HOME_ADOPTION.find(p => p.id === req.petId)?.image ?? req.petPhoto;
  const sentStr = new Date(req.sentAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", backgroundColor: PAPER, overflow: "hidden" }}>
      <StatusBar />
      <div style={{ display: "flex", alignItems: "center", gap: sp(1.5), padding: `0 ${sp(2.5)}px ${sp(2)}px`, flexShrink: 0 }}>
        <BackBtn onClick={onBack} />
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: "'Zilla Slab',serif", fontSize: 20, fontWeight: 700, color: INK }}>Adoption Request</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 5, backgroundColor: cfg.bg, borderRadius: 999, padding: "5px 13px" }}>
          <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 800, color: cfg.color }}>{cfg.label}</span>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: "auto" }}>
        {/* Pet + shelter card */}
        <div style={{ margin: `0 ${sp(2.5)}px ${sp(2)}px`, borderRadius: 20, overflow: "hidden", backgroundColor: SURFACE, border: `1.5px solid ${cfg.borderColor}` }}>
          <div style={{ display: "flex", gap: sp(2), padding: sp(2) }}>
            <img src={petPhoto} alt={req.petName} style={{ width: 72, height: 72, borderRadius: 18, objectFit: "cover", flexShrink: 0 }} />
            <div style={{ flex: 1, minWidth: 0, paddingTop: 3 }}>
              <div style={{ fontFamily: "'Zilla Slab',serif", fontSize: 22, fontWeight: 700, color: INK, marginBottom: 4 }}>{req.petName}</div>
              <div style={{ display: "flex", alignItems: "center", gap: 5, marginBottom: 4 }}>
                <Shield size={12} color={TEAL} />
                <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, color: MUTED }}>{req.shelter}</span>
              </div>
              <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, color: MUTED }}>Submitted {sentStr}</div>
            </div>
          </div>
          {req.shelterNotes && (
            <div style={{ margin: `0 ${sp(2)}px ${sp(2)}px`, padding: sp(1.75), borderRadius: 14, backgroundColor: req.status === "approved" ? `${TEAL}08` : req.status === "declined" ? `${ROSE}08` : `${AMBER}08`, border: `1px solid ${cfg.color}22` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
                <Shield size={11} color={cfg.color} />
                <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, fontWeight: 800, color: cfg.color, textTransform: "uppercase", letterSpacing: "0.07em" }}>From {req.shelter}</span>
              </div>
              <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, color: INK, margin: 0, lineHeight: 1.7 }}>{req.shelterNotes}</p>
            </div>
          )}
        </div>

        {/* Timeline */}
        <div style={{ margin: `0 ${sp(2.5)}px ${sp(2)}px`, borderRadius: 20, backgroundColor: SURFACE, border: "1px solid rgba(31,58,46,0.07)" }}>
          <div style={{ padding: `${sp(1.75)}px ${sp(2.5)}px`, borderBottom: "1px solid rgba(31,58,46,0.07)" }}>
            <span style={{ fontFamily: "'Zilla Slab',serif", fontSize: 16, fontWeight: 700, color: INK }}>Request Timeline</span>
          </div>
          <AdoptionTimeline request={req} />
        </div>

        {/* Your application details */}
        <div style={{ margin: `0 ${sp(2.5)}px ${sp(2)}px`, borderRadius: 20, backgroundColor: SURFACE, border: "1px solid rgba(31,58,46,0.07)" }}>
          <div style={{ padding: `${sp(1.75)}px ${sp(2.5)}px`, borderBottom: "1px solid rgba(31,58,46,0.07)" }}>
            <span style={{ fontFamily: "'Zilla Slab',serif", fontSize: 16, fontWeight: 700, color: INK }}>Your Application</span>
          </div>
          <div style={{ padding: sp(2.5) }}>
            <div style={{ marginBottom: sp(2) }}>
              <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 6 }}>Your Message</div>
              <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, color: INK, lineHeight: 1.7, margin: 0, fontStyle: "italic" }}>"{req.message}"</p>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: sp(1.5) }}>
              <div style={{ borderRadius: 13, padding: sp(1.75), backgroundColor: INPUT_BG }}>
                <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 5 }}>Living Situation</div>
                <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 700, color: INK }}>{req.livingSituation}</div>
              </div>
              <div style={{ borderRadius: 13, padding: sp(1.75), backgroundColor: INPUT_BG }}>
                <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 5 }}>Experience</div>
                <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 700, color: INK }}>{req.priorExperience}</div>
              </div>
            </div>
          </div>
        </div>

        {/* CTAs */}
        <div style={{ padding: `0 ${sp(2.5)}px ${sp(5)}px`, display: "flex", flexDirection: "column", gap: sp(1.5) }}>
          {req.status === "approved" && (
            <button onClick={() => navigateRoot("services")} style={{ height: 54, borderRadius: 16, backgroundColor: TEAL, border: "none", cursor: "pointer", fontFamily: "'Nunito',sans-serif", fontSize: 15, fontWeight: 800, color: "#fff" }}>
              Contact Shelter →
            </button>
          )}
          {req.status === "declined" && (
            <button onClick={() => { onBack(); navigateRoot("home"); }} style={{ height: 54, borderRadius: 16, backgroundColor: ROSE, border: "none", cursor: "pointer", fontFamily: "'Nunito',sans-serif", fontSize: 15, fontWeight: 800, color: "#fff" }}>
              Find Other Pets →
            </button>
          )}
          {req.status === "pending" && (
            <div style={{ height: 54, borderRadius: 16, backgroundColor: `${AMBER}12`, border: `1px solid ${AMBER}30`, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
              <Clock size={15} color={AMBER} />
              <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 700, color: AMBER }}>Awaiting shelter response</span>
            </div>
          )}
          <button onClick={onBack} style={{ height: 44, borderRadius: 14, backgroundColor: INPUT_BG, border: "none", cursor: "pointer", fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 700, color: MUTED }}>
            Back to All Requests
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Adoption requests list view (with sub-tabs + detail drill-down) ──────────
function AdoptionRequestsListView({ state, navigateRoot, onBack }: {
  state: AppState; navigateRoot: (s: Screen) => void; onBack: () => void;
}) {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<"all" | "pending" | "approved" | "declined">("all");
  const requests = state.sentAdoptionRequests ?? [];

  if (selectedId !== null) {
    const req = requests.find(r => r.id === selectedId);
    if (req) return <AdoptionRequestDetailView req={req} onBack={() => setSelectedId(null)} navigateRoot={navigateRoot} />;
  }

  type Tab = { id: "all" | "pending" | "approved" | "declined"; label: string };
  const tabs: Tab[] = [
    { id: "all",      label: `All (${requests.length})` },
    { id: "pending",  label: `Pending (${requests.filter(r => r.status === "pending").length})` },
    { id: "approved", label: `Approved (${requests.filter(r => r.status === "approved").length})` },
    { id: "declined", label: `Declined (${requests.filter(r => r.status === "declined").length})` },
  ];
  const filtered = activeTab === "all" ? requests : requests.filter(r => r.status === activeTab);

  const tabEmoji: Record<string, string> = { pending: "⏳", approved: "✅", declined: "❌" };

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", backgroundColor: PAPER, overflow: "hidden" }}>
      <StatusBar />
      <ListViewHeader title="Adoption Requests" onBack={onBack} />

      {/* Sub-tabs */}
      <div style={{ padding: `0 ${sp(2.5)}px ${sp(1.5)}px`, display: "flex", gap: 6, overflowX: "auto", scrollbarWidth: "none", flexShrink: 0 }}>
        {tabs.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{ height: 32, borderRadius: 999, padding: "0 14px", backgroundColor: activeTab === tab.id ? INK : SURFACE, border: `1.5px solid ${activeTab === tab.id ? INK : "rgba(31,58,46,0.1)"}`, cursor: "pointer", fontFamily: "'Nunito',sans-serif", fontSize: 12, fontWeight: 700, color: activeTab === tab.id ? PAPER : MUTED, whiteSpace: "nowrap", flexShrink: 0 }}>
            {tab.label}
          </button>
        ))}
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: `${sp(0.5)}px ${sp(2.5)}px ${sp(12)}px` }}>
        {requests.length === 0 ? (
          <div style={{ textAlign: "center", paddingTop: sp(6), display: "flex", flexDirection: "column", alignItems: "center", gap: sp(2) }}>
            <Heart size={48} color={MUTED} strokeWidth={1.4} />
            <div style={{ fontFamily: "'Zilla Slab',serif", fontSize: 18, fontWeight: 700, color: INK }}>No requests sent yet</div>
            <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, color: MUTED, lineHeight: 1.65, margin: 0, maxWidth: 240 }}>When you send adoption requests to shelter pets, they'll appear here with their status.</p>
            <button onClick={() => { onBack(); navigateRoot("home"); }} style={{ height: 44, borderRadius: 12, backgroundColor: ROSE, border: "none", cursor: "pointer", padding: "0 24px", fontFamily: "'Nunito',sans-serif", fontSize: 14, fontWeight: 700, color: "#fff" }}>Browse Adoptable Pets</button>
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: "center", paddingTop: sp(5) }}>
            <div style={{ fontSize: 36, marginBottom: sp(1.5) }}>{tabEmoji[activeTab] ?? "📋"}</div>
            <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 14, fontWeight: 700, color: INK, marginBottom: 4 }}>No {activeTab} requests</div>
            <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, color: MUTED }}>Switch tabs to view other statuses</div>
          </div>
        ) : (
          filtered.map(req => <AdoptionRequestCard key={req.id} req={req} onTap={() => setSelectedId(req.id)} />)
        )}
      </div>
    </div>
  );
}

// ─── Settings list item ────────────────────────────────────────────────────────
function SettingsRow({ icon: Icon, label, value, accent, onPress }: {
  icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
  label: string; value?: string; accent?: string; onPress?: () => void;
}) {
  return (
    <button onClick={onPress} style={{ width: "100%", display: "flex", alignItems: "center", gap: sp(2), padding: `${sp(1.75)}px ${sp(2)}px`, backgroundColor: "transparent", border: "none", cursor: "pointer", textAlign: "left", borderBottom: "1px solid rgba(31,58,46,0.06)" }}>
      <div style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: accent ? accent + "14" : INPUT_BG, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <Icon size={16} color={accent ?? MUTED} strokeWidth={2} />
      </div>
      <span style={{ flex: 1, fontFamily: "'Nunito',sans-serif", fontSize: 14, fontWeight: 600, color: accent ? accent : INK }}>{label}</span>
      {value && <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, color: MUTED, marginRight: 4 }}>{value}</span>}
      <ChevronRight size={14} color={MUTED} />
    </button>
  );
}

// ─── MyPetScreen ──────────────────────────────────────────────────────────────
export function MyPetScreen({ state, navigate, navigateRoot, dispatch }: {
  state: AppState; navigate: (s: Screen, extra?: Partial<AppState>) => void;
  navigateRoot: (s: Screen) => void; dispatch: React.Dispatch<Action>;
}) {
  const [tab, setTab] = useState<"about" | "posts">("about");
  const [view, setView] = useState<"main" | "orders" | "bookings" | "adoption-requests">("main");
  const p = state.petProfile;
  const goToOwner = () => navigate("owner-profile");
  const orders           = state.orders ?? [];
  const bookings         = state.confirmedBookings ?? [];
  const adoptionRequests = state.sentAdoptionRequests ?? [];
  const cartCount = (state.cart ?? []).reduce((s, i) => s + i.qty, 0);

  // ── Sub-views ──────────────────────────────────────────────────────────────
  if (view === "orders")             return <OrdersListView            state={state} dispatch={dispatch} navigateRoot={navigateRoot} onBack={() => setView("main")} />;
  if (view === "bookings")           return <BookingsListView           state={state} navigate={navigate} navigateRoot={navigateRoot} onBack={() => setView("main")} />;
  if (view === "adoption-requests")  return <AdoptionRequestsListView  state={state} navigateRoot={navigateRoot} onBack={() => setView("main")} />;

  const upcomingBooking = bookings.find(b => b.status === "confirmed");
  const latestOrder     = orders[0];
  const latestOrderItems = latestOrder
    ? latestOrder.items.map(ci => ({ ...ci, product: SHOP_PRODUCTS.find(p => p.id === ci.productId) })).filter(ci => ci.product)
    : [];

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", backgroundColor: PAPER, overflow: "hidden" }}>
      <StatusBar />
      <div style={{ flex: 1, overflowY: "auto" }}>

        {/* ── Cover hero ── */}
        <div style={{ position: "relative" }}>
          <img src={p.coverPhoto} alt={p.name} style={{ width: "100%", height: 200, objectFit: "cover", display: "block" }} />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom,rgba(31,58,46,0) 30%,rgba(25,38,32,0.82) 100%)" }} />

          {/* Back to owner profile */}
          <button onClick={goToOwner} style={{ position: "absolute", top: 14, left: 14, display: "flex", alignItems: "center", gap: 5, height: 32, borderRadius: 999, padding: "0 12px 0 8px", backgroundColor: "rgba(0,0,0,0.36)", backdropFilter: "blur(8px)", border: "1px solid rgba(255,255,255,0.15)", cursor: "pointer" }}>
            <ChevronLeft size={14} color="#fff" strokeWidth={2.5} />
            <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, fontWeight: 700, color: "#fff" }}>Profile</span>
          </button>
          {/* Edit button */}
          <button onClick={() => navigate("edit-pet")} style={{ position: "absolute", top: 14, right: 14, display: "flex", alignItems: "center", gap: 5, height: 32, borderRadius: 999, padding: "0 12px", backgroundColor: "rgba(0,0,0,0.36)", backdropFilter: "blur(8px)", border: "1px solid rgba(255,255,255,0.15)", cursor: "pointer" }}>
            <span style={{ fontSize: 11 }}>✏️</span>
            <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, fontWeight: 700, color: "#fff" }}>Edit</span>
          </button>

          {/* Identity overlay */}
          <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: `0 ${sp(2.5)}px ${sp(2)}px`, display: "flex", alignItems: "flex-end", gap: sp(2) }}>
            <img src={p.photo} alt={p.name} style={{ width: 68, height: 68, borderRadius: "50%", objectFit: "cover", border: "3px solid rgba(236,239,226,0.35)", flexShrink: 0 }} />
            <div style={{ flex: 1, paddingBottom: 4 }}>
              <h1 style={{ fontFamily: "'Zilla Slab',serif", fontSize: 26, fontWeight: 700, color: "#fff", margin: "0 0 2px", lineHeight: 1.15 }}>{p.name}</h1>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, color: "rgba(236,239,226,0.75)" }}>{p.breed}</span>
                <span style={{ color: "rgba(236,239,226,0.3)" }}>·</span>
                <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, color: "rgba(236,239,226,0.75)" }}>{p.age}</span>
                <span style={{ color: "rgba(236,239,226,0.3)" }}>·</span>
                <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, color: "rgba(236,239,226,0.75)" }}>{p.gender}</span>
              </div>
            </div>
          </div>
        </div>

        {/* ── GPID + stats strip ── */}
        <div style={{ margin: `${sp(2)}px ${sp(2.5)}px 0`, backgroundColor: SURFACE, borderRadius: 18, padding: `${sp(1.5)}px ${sp(2)}px`, border: "1px solid rgba(31,58,46,0.08)", display: "flex", alignItems: "center", gap: sp(2) }}>
          <GPIDBadge gpid={p.gpid} />
          <div style={{ display: "flex", alignItems: "center", gap: 4, marginLeft: "auto" }}>
            <div style={{ width: 7, height: 7, borderRadius: "50%", backgroundColor: "#4ADE80" }} />
            <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: TEAL }}>Verified</span>
          </div>
        </div>

        {/* ── Quick stat row ── */}
        <div style={{ display: "flex", margin: `${sp(1.5)}px ${sp(2.5)}px 0`, gap: sp(1.5) }}>
          {[
            { label: "Matches",  value: state.matches.size },
            { label: "Requests", value: state.sentRequests.size },
            { label: "Posts",    value: p.posts.length },
          ].map(({ label, value }) => (
            <div key={label} style={{ flex: 1, backgroundColor: SURFACE, borderRadius: 14, padding: `${sp(1.25)}px ${sp(1)}px`, textAlign: "center", border: "1px solid rgba(31,58,46,0.07)" }}>
              <div style={{ fontFamily: "'Zilla Slab',serif", fontSize: 20, fontWeight: 700, color: INK, lineHeight: 1.2 }}>{value}</div>
              <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.05em", marginTop: 2 }}>{label}</div>
            </div>
          ))}
        </div>

        {/* ════════════════════════════════════════════════════
            MY ACTIVITY — prominent primary section
        ════════════════════════════════════════════════════ */}
        <div style={{ margin: `${sp(2.5)}px ${sp(2.5)}px 0` }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: sp(1.5) }}>
            <span style={{ fontFamily: "'Zilla Slab',serif", fontSize: 17, fontWeight: 700, color: INK }}>My Activity</span>
            <div style={{ display: "flex", gap: 5 }}>
              <button onClick={() => setView("orders")} style={{ display: "flex", alignItems: "center", gap: 3, height: 28, borderRadius: 999, padding: "0 10px", backgroundColor: INPUT_BG, border: "none", cursor: "pointer" }}>
                <ShoppingBag size={10} color={MUTED} />
                <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, fontWeight: 700, color: MUTED }}>Orders</span>
                {orders.length > 0 && <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 9, fontWeight: 800, color: ORANGE }}>{orders.length}</span>}
              </button>
              <button onClick={() => setView("bookings")} style={{ display: "flex", alignItems: "center", gap: 3, height: 28, borderRadius: 999, padding: "0 10px", backgroundColor: INPUT_BG, border: "none", cursor: "pointer" }}>
                <CalendarDays size={10} color={MUTED} />
                <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, fontWeight: 700, color: MUTED }}>Bookings</span>
                {bookings.length > 0 && <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 9, fontWeight: 800, color: TEAL }}>{bookings.length}</span>}
              </button>
              <button onClick={() => setView("adoption-requests")} style={{ display: "flex", alignItems: "center", gap: 3, height: 28, borderRadius: 999, padding: "0 10px", backgroundColor: adoptionRequests.length > 0 ? `${ROSE}10` : INPUT_BG, border: adoptionRequests.length > 0 ? `1px solid ${ROSE}28` : "none", cursor: "pointer" }}>
                <Heart size={10} color={adoptionRequests.length > 0 ? ROSE : MUTED} />
                <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, fontWeight: 700, color: adoptionRequests.length > 0 ? ROSE : MUTED }}>Adopt</span>
                {adoptionRequests.length > 0 && <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 9, fontWeight: 800, color: ROSE }}>{adoptionRequests.length}</span>}
              </button>
            </div>
          </div>

          {/* ── Upcoming Booking card ── */}
          {upcomingBooking ? (
            <div style={{ borderRadius: 18, background: `linear-gradient(135deg, ${TEAL}0A 0%, ${TEAL}05 100%)`, border: `1.5px solid ${TEAL}28`, marginBottom: sp(1.5), overflow: "hidden" }}>
              <div style={{ padding: `${sp(1.75)}px ${sp(2)}px` }}>
                <div style={{ display: "flex", alignItems: "center", gap: 5, marginBottom: sp(1.25) }}>
                  <CalendarDays size={12} color={TEAL} />
                  <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, fontWeight: 800, color: TEAL, textTransform: "uppercase", letterSpacing: "0.08em" }}>Upcoming Booking</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: sp(1.5) }}>
                  <div style={{ width: 44, height: 44, borderRadius: 13, backgroundColor: `${TEAL}14`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: 22 }}>
                    {SERVICE_CATEGORIES.find(c => upcomingBooking.serviceName.toLowerCase().includes(c.slug))?.emoji ?? "🐾"}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 15, fontWeight: 700, color: INK, marginBottom: 2 }}>{upcomingBooking.serviceName}</div>
                    <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, color: MUTED }}>{upcomingBooking.providerName}</div>
                    <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, color: MUTED, marginTop: 2 }}>{upcomingBooking.date} · {upcomingBooking.time} · {upcomingBooking.petName}</div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 4, backgroundColor: `${TEAL}15`, borderRadius: 999, padding: "4px 10px", flexShrink: 0 }}>
                    <div style={{ width: 5, height: 5, borderRadius: 999, backgroundColor: "#4ADE80" }} />
                    <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: TEAL }}>Confirmed</span>
                  </div>
                </div>
              </div>
              <div style={{ padding: `0 ${sp(2)}px ${sp(1.5)}px`, display: "flex", gap: 6 }}>
                <ActionChip label="View Details" icon={ExternalLink} accent onClick={() => navigate("service-detail", { viewingServiceId: upcomingBooking.providerId })} />
                <ActionChip label="Rebook" icon={RotateCcw} onClick={() => navigate("service-booking", { viewingServiceId: upcomingBooking.providerId, bookingServiceId: upcomingBooking.serviceId })} />
                <button onClick={() => setView("bookings")} style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 4, border: "none", background: "none", cursor: "pointer", color: TEAL, fontFamily: "'Nunito',sans-serif", fontSize: 12, fontWeight: 700 }}>
                  All bookings <ChevronRight size={13} color={TEAL} />
                </button>
              </div>
            </div>
          ) : (
            <button onClick={() => setView("bookings")} style={{ width: "100%", borderRadius: 16, padding: `${sp(1.5)}px ${sp(2)}px`, backgroundColor: `${TEAL}07`, border: `1.5px dashed ${TEAL}28`, cursor: "pointer", display: "flex", alignItems: "center", gap: sp(1.5), marginBottom: sp(1.5) }}>
              <CalendarDays size={18} color={TEAL} />
              <div style={{ textAlign: "left" }}>
                <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 700, color: TEAL }}>No upcoming bookings</div>
                <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, color: MUTED }}>View past bookings →</div>
              </div>
            </button>
          )}

          {/* ── Latest Order card ── */}
          {latestOrder && latestOrderItems.length > 0 ? (
            <div style={{ borderRadius: 18, backgroundColor: SURFACE, border: "1.5px solid rgba(31,58,46,0.08)", overflow: "hidden" }}>
              <div style={{ padding: `${sp(1.75)}px ${sp(2)}px` }}>
                <div style={{ display: "flex", alignItems: "center", gap: 5, marginBottom: sp(1.25) }}>
                  <Package size={12} color={ORANGE} />
                  <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, fontWeight: 800, color: ORANGE, textTransform: "uppercase", letterSpacing: "0.08em" }}>Latest Order</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: sp(1.5) }}>
                  <div style={{ width: 44, height: 44, borderRadius: 12, overflow: "hidden", flexShrink: 0 }}>
                    <img src={latestOrderItems[0].product!.image} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 14, fontWeight: 700, color: INK, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {latestOrderItems.length === 1 ? latestOrderItems[0].product!.name : `${latestOrderItems[0].product!.name} +${latestOrderItems.length - 1} more`}
                    </div>
                    <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, color: MUTED, marginTop: 2 }}>
                      {new Date(latestOrder.date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })} · #{String(latestOrder.id).slice(-6)}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 15, fontWeight: 800, color: INK, textAlign: "right" }}>₹{latestOrder.total.toLocaleString()}</div>
                    <StatusPill status="in-transit" />
                  </div>
                </div>
              </div>
              <div style={{ padding: `0 ${sp(2)}px ${sp(1.5)}px`, display: "flex", gap: 6 }}>
                <ActionChip label="Track Order" icon={Truck} accent />
                <ActionChip label="Buy Again" icon={RotateCcw} onClick={() => { latestOrderItems.forEach(i => dispatch({ type: "ADD_TO_CART", productId: i.productId })); navigateRoot("shop"); }} />
                <button onClick={() => setView("orders")} style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 4, border: "none", background: "none", cursor: "pointer", color: ORANGE, fontFamily: "'Nunito',sans-serif", fontSize: 12, fontWeight: 700 }}>
                  All orders <ChevronRight size={13} color={ORANGE} />
                </button>
              </div>
            </div>
          ) : (
            <button onClick={() => navigateRoot("shop")} style={{ width: "100%", borderRadius: 16, padding: `${sp(1.5)}px ${sp(2)}px`, backgroundColor: `${ORANGE}07`, border: `1.5px dashed ${ORANGE}28`, cursor: "pointer", display: "flex", alignItems: "center", gap: sp(1.5) }}>
              <ShoppingBag size={18} color={ORANGE} />
              <div style={{ textAlign: "left" }}>
                <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 700, color: ORANGE }}>No orders yet</div>
                <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, color: MUTED }}>Browse the pet shop →</div>
              </div>
            </button>
          )}

          {/* ── Adoption Requests card ── */}
          {(() => {
            const pending   = adoptionRequests.filter(r => r.status === "pending").length;
            const approved  = adoptionRequests.filter(r => r.status === "approved").length;
            const latest    = adoptionRequests[0];
            if (!latest) return (
              <button onClick={() => navigateRoot("home")} style={{ width: "100%", borderRadius: 16, padding: `${sp(1.5)}px ${sp(2)}px`, backgroundColor: `${ROSE}07`, border: `1.5px dashed ${ROSE}28`, cursor: "pointer", display: "flex", alignItems: "center", gap: sp(1.5), marginTop: sp(1.5) }}>
                <Heart size={18} color={ROSE} />
                <div style={{ textAlign: "left" }}>
                  <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 700, color: ROSE }}>No adoption requests yet</div>
                  <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, color: MUTED }}>Browse pets available for adoption →</div>
                </div>
              </button>
            );
            const cfg = adoptionStatusConfig(latest.status);
            const shelterPhoto = HOME_ADOPTION.find(p => p.id === latest.petId)?.image ?? latest.petPhoto;
            const stageOrder = ["submitted", "under-review", "info-requested", "decided"];
            const stageIdx = stageOrder.indexOf(latest.stage ?? "submitted");
            const progressPct = Math.round(((stageIdx + 1) / 4) * 100);
            const stageLabel: Record<string, string> = { "submitted": "Submitted", "under-review": "Under Review", "info-requested": "Info Requested", "decided": latest.status === "approved" ? "Approved" : "Decided" };
            return (
              <div style={{ borderRadius: 18, backgroundColor: SURFACE, border: `1.5px solid ${cfg.borderColor}`, overflow: "hidden", marginTop: sp(1.5) }}>
                <div style={{ padding: `${sp(1.75)}px ${sp(2)}px` }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 5, marginBottom: sp(1.25) }}>
                    <Heart size={12} color={ROSE} fill={ROSE} />
                    <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, fontWeight: 800, color: ROSE, textTransform: "uppercase", letterSpacing: "0.08em" }}>Adoption Requests</span>
                    {approved > 0 && <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, fontWeight: 700, color: TEAL, marginLeft: "auto" }}>{approved} approved! 🎉</span>}
                    {approved === 0 && pending > 0 && <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, fontWeight: 700, color: AMBER, marginLeft: "auto" }}>{pending} pending</span>}
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: sp(1.5) }}>
                    <div style={{ position: "relative", flexShrink: 0 }}>
                      <img src={shelterPhoto} alt={latest.petName} style={{ width: 44, height: 44, borderRadius: 12, objectFit: "cover" }} />
                      <div style={{ position: "absolute", bottom: -2, right: -2, width: 12, height: 12, borderRadius: "50%", backgroundColor: cfg.dot, border: "2px solid " + PAPER }} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 14, fontWeight: 700, color: INK, marginBottom: 2 }}>{latest.petName}</div>
                      <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, color: MUTED }}>{latest.shelter}</div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 4, backgroundColor: cfg.bg, borderRadius: 999, padding: "4px 10px", flexShrink: 0 }}>
                      <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 800, color: cfg.color }}>{cfg.label}</span>
                    </div>
                  </div>
                  {/* Mini progress bar */}
                  <div style={{ marginTop: sp(1.25) }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                      <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, fontWeight: 700, color: cfg.color }}>{stageLabel[latest.stage ?? "submitted"] ?? "Submitted"}</span>
                      <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, color: MUTED }}>{progressPct}% complete</span>
                    </div>
                    <div style={{ height: 4, borderRadius: 999, backgroundColor: "rgba(31,58,46,0.08)", overflow: "hidden" }}>
                      <div style={{ height: "100%", width: `${progressPct}%`, borderRadius: 999, backgroundColor: latest.status === "declined" ? ROSE : cfg.color }} />
                    </div>
                  </div>
                </div>
                <div style={{ padding: `0 ${sp(2)}px ${sp(1.5)}px`, display: "flex", gap: 6, alignItems: "center" }}>
                  {latest.status === "pending" && (
                    <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                      <Clock size={11} color={AMBER} />
                      <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, color: AMBER, fontWeight: 600 }}>Awaiting shelter review</span>
                    </div>
                  )}
                  {latest.status === "approved" && <ActionChip label="Contact Shelter" icon={ExternalLink} accent onClick={() => navigateRoot("services")} />}
                  {latest.status === "declined" && <ActionChip label="Find Other Pets" icon={Heart} onClick={() => navigateRoot("home")} />}
                  <button onClick={() => setView("adoption-requests")} style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 4, border: "none", background: "none", cursor: "pointer", fontFamily: "'Nunito',sans-serif", fontSize: 12, fontWeight: 700, color: ROSE }}>
                    All ({adoptionRequests.length}) <ChevronRight size={13} color={ROSE} />
                  </button>
                </div>
              </div>
            );
          })()}
        </div>

        {/* ── Thin divider ── */}
        <div style={{ height: 1, backgroundColor: "rgba(31,58,46,0.07)", margin: `${sp(2.5)}px ${sp(2.5)}px 0` }} />

        {/* ── Tabs: About | Posts ── */}
        <div style={{ display: "flex", margin: `${sp(2)}px ${sp(2.5)}px 0`, gap: 3, backgroundColor: INPUT_BG, borderRadius: 999, padding: 4 }}>
          {([
            { id: "about" as const, label: "About" },
            { id: "posts" as const, label: `Posts · ${p.posts.length}` },
          ]).map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{ flex: 1, height: 34, borderRadius: 999, backgroundColor: tab === t.id ? INK : "transparent", border: "none", cursor: "pointer", fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 700, color: tab === t.id ? PAPER : MUTED, transition: "background 0.2s" }}>
              {t.label}
            </button>
          ))}
        </div>

        {/* ── About tab ── */}
        {tab === "about" && (
          <>
            <div style={{ margin: `${sp(2)}px ${sp(2.5)}px 0` }}>
              <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 14, color: MUTED, margin: 0, lineHeight: 1.75 }}>{p.bio}</p>
            </div>

            <div style={{ margin: `${sp(2)}px ${sp(2.5)}px 0` }}>
              <SectionLabel>Personality</SectionLabel>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>{p.personality.map(t => <Tag key={t} label={t} color={TEAL} />)}</div>
            </div>

            <div style={{ margin: `${sp(2)}px ${sp(2.5)}px 0` }}>
              <SectionLabel>Interests</SectionLabel>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>{p.interests.map(t => <Tag key={t} label={"🐾 " + t} color={ORANGE} />)}</div>
            </div>

            <div style={{ margin: `${sp(2)}px ${sp(2.5)}px 0` }}>
              <SectionLabel>Health</SectionLabel>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: sp(1.5) }}>
                {[
                  { label: "Last Checkup", value: "March 2026", icon: Stethoscope, color: TEAL },
                  { label: "Vaccinations", value: p.vaccinated ? "Up to date ✓" : "Not recorded", icon: Shield, color: p.vaccinated ? TEAL : MUTED },
                  { label: "Weight",       value: p.weight,     icon: Weight,      color: MUTED  },
                  { label: "Activity",     value: "Excellent",  icon: Activity,    color: ORANGE },
                ].map(({ label, value, icon: Icon, color }) => (
                  <div key={label} style={{ borderRadius: 14, padding: sp(1.75), backgroundColor: SURFACE, border: "1px solid rgba(31,58,46,0.07)" }}>
                    <Icon size={16} color={color} />
                    <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, fontWeight: 700, color: MUTED, margin: `${sp(0.75)}px 0 ${sp(0.5)}px`, textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}</p>
                    <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 700, color: INK, margin: 0 }}>{value}</p>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ margin: `${sp(2)}px ${sp(2.5)}px 0`, display: "grid", gridTemplateColumns: "1fr 1fr", gap: sp(1.5) }}>
              <DetailCard icon="📍" label="Location" value={p.location} />
              <DetailCard icon="🎯" label="Looking for" value={p.lookingFor} accent={ORANGE} />
              <DetailCard icon="💉" label="Vaccinated" value={p.vaccinated ? "Yes ✓" : "No"} accent={p.vaccinated ? TEAL : undefined} />
              <DetailCard icon="🏠" label="Adoption" value={p.adoptionAvailable ? "Available" : "Not listed"} accent={p.adoptionAvailable ? TEAL : undefined} />
            </div>

            {/* Visibility */}
            <div style={{ margin: `${sp(2)}px ${sp(2.5)}px 0`, borderRadius: 13, padding: `${sp(1.25)}px ${sp(2)}px`, backgroundColor: p.visible ? `${TEAL}10` : `${MUTED}12`, border: `1px solid ${p.visible ? TEAL : MUTED}22`, display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ width: 7, height: 7, borderRadius: "50%", backgroundColor: p.visible ? "#4ADE80" : MUTED, flexShrink: 0 }} />
              <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, fontWeight: 600, color: p.visible ? TEAL : MUTED }}>
                {p.visible ? "Profile visible to nearby pets" : "Profile hidden from discovery"}
              </span>
              <button onClick={() => navigate("edit-pet")} style={{ marginLeft: "auto", border: "none", background: "none", cursor: "pointer", fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: TEAL }}>Change</button>
            </div>

            {/* Gallery */}
            <div style={{ margin: `${sp(2)}px ${sp(2.5)}px 0` }}>
              <SectionLabel>Gallery</SectionLabel>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 5 }}>
                {p.posts.map(post => (
                  <div key={post.id} style={{ borderRadius: 10, overflow: "hidden", aspectRatio: "1" }}>
                    <img src={post.image} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                  </div>
                ))}
              </div>
            </div>

            {/* Settings section */}
            <div style={{ margin: `${sp(2.5)}px ${sp(2.5)}px 0` }}>
              <SectionLabel>Account</SectionLabel>
              <div style={{ backgroundColor: SURFACE, borderRadius: 16, overflow: "hidden", border: "1px solid rgba(31,58,46,0.07)" }}>
                <SettingsRow icon={Bell}       label="Notifications"      value="All on"  />
                <SettingsRow icon={Shield}     label="Privacy Settings"               />
                <SettingsRow icon={HelpCircle} label="Help & Support"                 />
                <SettingsRow icon={LogOut}     label="Sign Out" accent={ROSE}          />
              </div>
            </div>
          </>
        )}

        {/* ── Posts tab ── */}
        {tab === "posts" && (
          <div style={{ margin: `${sp(1.5)}px ${sp(2.5)}px 0` }}>
            <div style={{ display: "flex", flexDirection: "column", gap: sp(2) }}>
              {p.posts.map(post => (
                <div key={post.id} style={{ borderRadius: 18, overflow: "hidden", backgroundColor: SURFACE, border: "1px solid rgba(31,58,46,0.07)" }}>
                  <img src={post.image} alt={post.caption} style={{ width: "100%", height: 220, objectFit: "cover", display: "block" }} />
                  <div style={{ padding: `${sp(1.5)}px ${sp(2)}px` }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 600, color: INK, margin: 0 }}>{post.caption}</p>
                      <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, color: MUTED }}>{post.time}</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 6 }}>
                      <Heart size={13} color={ROSE} fill={ROSE} />
                      <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, fontWeight: 700, color: MUTED }}>{post.likes} likes</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div style={{ height: sp(4) }} />
      </div>

      <BottomNav active="owner-profile" navigateRoot={navigateRoot} pendingCount={state.receivedRequests.size} cartCount={cartCount} />
    </div>
  );
}

// ─── Edit Pet Profile ─────────────────────────────────────────────────────────

export const PERSONALITY_OPTIONS = ["Friendly", "Playful", "Gentle", "Loyal", "Energetic", "Curious", "Calm", "Protective", "Goofy", "Athletic", "Affectionate", "Independent"];
export const INTEREST_OPTIONS    = ["Park runs", "Swimming", "Fetch", "Cuddles", "Agility", "Training", "Hiking", "Socialising", "Treats", "Running", "Sunbathing"];
export const LOOKING_FOR_OPTIONS = ["Playmate", "Playdate", "Walking Buddy", "Running Buddy", "Companion", "Breeding"];

export function ToggleChip({ label, active, onToggle, color = TEAL }: { label: string; active: boolean; onToggle: () => void; color?: string }) {
  return (
    <button onClick={onToggle} style={{ height: 34, borderRadius: 999, padding: "0 14px", backgroundColor: active ? color : SURFACE, border: `1.5px solid ${active ? color : "rgba(31,58,46,0.12)"}`, cursor: "pointer", fontFamily: "'Nunito',sans-serif", fontSize: 12, fontWeight: 700, color: active ? "#fff" : MUTED, transition: "all 0.18s", whiteSpace: "nowrap" }}>
      {label}
    </button>
  );
}

export function EditField({ label, value, onChange, multiline = false, placeholder = "" }: { label: string; value: string; onChange: (v: string) => void; multiline?: boolean; placeholder?: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <label style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: MUTED, letterSpacing: "0.06em", textTransform: "uppercase" }}>{label}</label>
      {multiline ? (
        <textarea value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} rows={3} style={{ borderRadius: 14, backgroundColor: INPUT_BG, border: "1.5px solid rgba(31,58,46,0.1)", padding: "12px 16px", fontFamily: "'Nunito',sans-serif", fontSize: 14, color: INK, outline: "none", resize: "none", lineHeight: 1.6 }} />
      ) : (
        <input type="text" value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} style={{ height: 52, borderRadius: 14, backgroundColor: INPUT_BG, border: "1.5px solid rgba(31,58,46,0.1)", padding: "0 16px", fontFamily: "'Nunito',sans-serif", fontSize: 15, color: INK, outline: "none" }} />
      )}
    </div>
  );
}

export function EditToggle({ label, description, value, onChange }: { label: string; description: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: `${sp(1.5)}px ${sp(2)}px`, borderRadius: 16, backgroundColor: SURFACE, border: "1px solid rgba(31,58,46,0.07)" }}>
      <div>
        <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 14, fontWeight: 700, color: INK, margin: `0 0 2px` }}>{label}</p>
        <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, color: MUTED, margin: 0 }}>{description}</p>
      </div>
      <button onClick={() => onChange(!value)} style={{ width: 48, height: 28, borderRadius: 999, backgroundColor: value ? ORANGE : "rgba(31,58,46,0.15)", border: "none", cursor: "pointer", position: "relative", transition: "background 0.25s", flexShrink: 0 }}>
        <div style={{ position: "absolute", top: 3, left: value ? 23 : 3, width: 22, height: 22, borderRadius: "50%", backgroundColor: "#fff", boxShadow: "0 1px 4px rgba(0,0,0,0.2)", transition: "left 0.25s" }} />
      </button>
    </div>
  );
}

export function EditSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ padding: `${sp(2.5)}px ${sp(2.5)}px 0` }}>
      <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: MUTED, letterSpacing: "0.07em", textTransform: "uppercase", margin: `0 0 ${sp(1.5)}px` }}>{title}</p>
      <div style={{ display: "flex", flexDirection: "column", gap: sp(1.5) }}>{children}</div>
    </div>
  );
}

export function EditPetScreen({ profile, dispatch, onBack }: { profile: PetProfile; dispatch: React.Dispatch<Action>; onBack: () => void }) {
  const [draft, setDraft] = useState<PetProfile>({ ...profile });
  const [saved, setSaved] = useState(false);

  const patch = (key: keyof PetProfile, val: unknown) => setDraft(d => ({ ...d, [key]: val }));

  const toggleItem = (key: "personality" | "interests", item: string) => {
    const arr = draft[key] as string[];
    patch(key, arr.includes(item) ? arr.filter(x => x !== item) : [...arr, item]);
  };

  const handleSave = () => {
    dispatch({ type: "UPDATE_PROFILE", patch: draft });
    setSaved(true);
    setTimeout(() => { setSaved(false); onBack(); }, 800);
  };

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", backgroundColor: PAPER, overflow: "hidden" }}>
      <div style={{ flexShrink: 0, backgroundColor: SURFACE, borderBottom: "1px solid rgba(31,58,46,0.08)" }}>
        <StatusBar />
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: `${sp(0.75)}px ${sp(2.5)}px ${sp(1.5)}px` }}>
          <div style={{ display: "flex", alignItems: "center", gap: sp(1.5) }}>
            <BackBtn onClick={onBack} />
            <h2 style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 20, fontWeight: 700, color: INK, margin: 0 }}>Edit Profile</h2>
          </div>
          <button onClick={handleSave} style={{ height: 36, borderRadius: 999, padding: "0 20px", backgroundColor: saved ? TEAL : ORANGE, border: "none", cursor: "pointer", fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 800, color: "#fff", display: "flex", alignItems: "center", gap: 5, transition: "background 0.2s" }}>
            {saved ? <><Check size={14} color="#fff" strokeWidth={3} />Saved!</> : "Save Changes"}
          </button>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: "auto" }}>
        <EditSection title="Basic Info">
          <EditField label="Pet's Name" value={draft.name} onChange={v => patch("name", v)} />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: sp(1.5) }}>
            <EditField label="Breed" value={draft.breed} onChange={v => patch("breed", v)} />
            <EditField label="Age" value={draft.age} onChange={v => patch("age", v)} placeholder="e.g. 4 years" />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: sp(1.5) }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <label style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: MUTED, letterSpacing: "0.06em", textTransform: "uppercase" }}>Gender</label>
              <div style={{ display: "flex", gap: 8 }}>
                {["Male", "Female"].map(g => (
                  <button key={g} onClick={() => patch("gender", g)} style={{ flex: 1, height: 44, borderRadius: 12, backgroundColor: draft.gender === g ? ORANGE : INPUT_BG, border: `1.5px solid ${draft.gender === g ? ORANGE : "rgba(31,58,46,0.1)"}`, cursor: "pointer", fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 700, color: draft.gender === g ? "#fff" : INK }}>{g}</button>
                ))}
              </div>
            </div>
            <EditField label="Weight" value={draft.weight} onChange={v => patch("weight", v)} placeholder="e.g. 28 kg" />
          </div>
          <EditField label="Location" value={draft.location} onChange={v => patch("location", v)} placeholder="e.g. Bandra, Mumbai" />
        </EditSection>

        <EditSection title="Bio">
          <EditField label="About your pet" value={draft.bio} onChange={v => patch("bio", v)} multiline placeholder="Tell the world what makes your pet special..." />
        </EditSection>

        <EditSection title="Personality">
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {PERSONALITY_OPTIONS.map(opt => (
              <ToggleChip key={opt} label={opt} active={draft.personality.includes(opt)} onToggle={() => toggleItem("personality", opt)} color={TEAL} />
            ))}
          </div>
        </EditSection>

        <EditSection title="Interests">
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {INTEREST_OPTIONS.map(opt => (
              <ToggleChip key={opt} label={"🐾 " + opt} active={draft.interests.includes(opt)} onToggle={() => toggleItem("interests", opt)} color={ORANGE} />
            ))}
          </div>
        </EditSection>

        <EditSection title="Favourite Activities">
          {draft.activities.map((a, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: sp(1) }}>
              <input type="text" value={a} onChange={e => { const arr = [...draft.activities]; arr[i] = e.target.value; patch("activities", arr); }} style={{ flex: 1, height: 48, borderRadius: 12, backgroundColor: INPUT_BG, border: "1.5px solid rgba(31,58,46,0.1)", padding: "0 14px", fontFamily: "'Nunito',sans-serif", fontSize: 14, color: INK, outline: "none" }} />
              <button onClick={() => patch("activities", draft.activities.filter((_, j) => j !== i))} style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: `${ROSE}18`, border: `1px solid ${ROSE}33`, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <span style={{ fontSize: 14, color: ROSE, lineHeight: 1 }}>✕</span>
              </button>
            </div>
          ))}
          <button onClick={() => patch("activities", [...draft.activities, ""])} style={{ height: 44, borderRadius: 12, backgroundColor: INPUT_BG, border: "1.5px dashed rgba(31,58,46,0.2)", cursor: "pointer", fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 700, color: MUTED, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
            <Plus size={15} color={MUTED} /> Add Activity
          </button>
        </EditSection>

        <EditSection title="Looking For">
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {LOOKING_FOR_OPTIONS.map(opt => (
              <ToggleChip key={opt} label={opt} active={draft.lookingFor === opt} onToggle={() => patch("lookingFor", opt)} color={ORANGE} />
            ))}
          </div>
        </EditSection>

        <EditSection title="Health">
          <EditToggle label="Vaccinated" description="All vaccinations are up to date" value={draft.vaccinated} onChange={v => patch("vaccinated", v)} />
          <EditField label="Weight" value={draft.weight} onChange={v => patch("weight", v)} placeholder="e.g. 28.4 kg" />
        </EditSection>

        <EditSection title="Preferences">
          <EditToggle label="Available for Adoption" description="Other users can see an adoption badge on your profile" value={draft.adoptionAvailable} onChange={v => patch("adoptionAvailable", v)} />
          <EditToggle label="Profile Visible" description="Show Biscuit in discovery and nearby pet feeds" value={draft.visible} onChange={v => patch("visible", v)} />
        </EditSection>

        <EditSection title="Services">
          {draft.services.map((s, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: sp(1) }}>
              <input type="text" value={s} onChange={e => { const arr = [...draft.services]; arr[i] = e.target.value; patch("services", arr); }} style={{ flex: 1, height: 48, borderRadius: 12, backgroundColor: INPUT_BG, border: "1.5px solid rgba(31,58,46,0.1)", padding: "0 14px", fontFamily: "'Nunito',sans-serif", fontSize: 14, color: INK, outline: "none" }} />
              <button onClick={() => patch("services", draft.services.filter((_, j) => j !== i))} style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: `${ROSE}18`, border: `1px solid ${ROSE}33`, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <span style={{ fontSize: 14, color: ROSE, lineHeight: 1 }}>✕</span>
              </button>
            </div>
          ))}
          <button onClick={() => patch("services", [...draft.services, ""])} style={{ height: 44, borderRadius: 12, backgroundColor: INPUT_BG, border: "1.5px dashed rgba(31,58,46,0.2)", cursor: "pointer", fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 700, color: MUTED, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
            <Plus size={15} color={MUTED} /> Add Service
          </button>
        </EditSection>

        <div style={{ height: sp(5) }} />
      </div>
    </div>
  );
}

// ─── Owner Profile Screen ─────────────────────────────────────────────────────

function PetManagementCard({ pet, onTap, onEdit, onRemove }: {
  pet: OwnerPet;
  onTap: () => void;
  onEdit: () => void;
  onRemove: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const speciesEmoji = pet.species === "dog" ? "🐶" : pet.species === "cat" ? "🐱" : pet.species === "rabbit" ? "🐰" : pet.species === "bird" ? "🦜" : "🐾";

  return (
    <div style={{ position: "relative", flexShrink: 0 }}>
      {/* Card */}
      <div
        onClick={() => { if (!menuOpen) onTap(); }}
        style={{ width: 148, borderRadius: 20, overflow: "hidden", backgroundColor: SURFACE, border: "1px solid rgba(31,58,46,0.08)", cursor: "pointer", boxShadow: "0 2px 10px rgba(31,58,46,0.07)" }}
      >
        {/* Photo */}
        <div style={{ position: "relative" }}>
          <img src={pet.photo} alt={pet.name} style={{ width: "100%", height: 148, objectFit: "cover", display: "block" }} />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom,transparent 55%,rgba(25,38,32,0.72) 100%)" }} />
          {/* Species badge */}
          <div style={{ position: "absolute", top: 8, left: 8, width: 26, height: 26, borderRadius: "50%", backgroundColor: "rgba(0,0,0,0.45)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13 }}>
            {speciesEmoji}
          </div>
          {/* Overflow menu trigger */}
          <button
            onClick={e => { e.stopPropagation(); setMenuOpen(m => !m); }}
            style={{ position: "absolute", top: 7, right: 7, width: 26, height: 26, borderRadius: "50%", backgroundColor: "rgba(0,0,0,0.45)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", border: "none", cursor: "pointer" }}
          >
            <MoreHorizontal size={13} color="#fff" />
          </button>
          {/* Name overlay */}
          <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "8px 10px" }}>
            <p style={{ fontFamily: "'Zilla Slab',serif", fontSize: 15, fontWeight: 700, color: "#fff", margin: 0, lineHeight: 1.2 }}>{pet.name}</p>
          </div>
        </div>
        {/* Meta row */}
        <div style={{ padding: "9px 10px 11px" }}>
          <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, color: MUTED, margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{pet.breed}</p>
          <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: ORANGE, margin: "3px 0 0" }}>{pet.age}</p>
        </div>
      </div>

      {/* Overflow dropdown */}
      {menuOpen && (
        <>
          <div onClick={() => setMenuOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 90 }} />
          <div style={{ position: "absolute", top: 40, right: 0, zIndex: 100, backgroundColor: SURFACE, borderRadius: 14, border: "1px solid rgba(31,58,46,0.1)", boxShadow: "0 8px 24px rgba(0,0,0,0.14)", minWidth: 140, overflow: "hidden" }}>
            <button onClick={() => { setMenuOpen(false); onEdit(); }} style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "12px 16px", background: "none", border: "none", borderBottom: "1px solid rgba(31,58,46,0.07)", cursor: "pointer" }}>
              <Pencil size={14} color={TEAL} />
              <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 700, color: INK }}>Edit Pet</span>
            </button>
            <button onClick={() => { setMenuOpen(false); setConfirmRemove(true); }} style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "12px 16px", background: "none", border: "none", cursor: "pointer" }}>
              <Trash2 size={14} color={ROSE} />
              <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 700, color: ROSE }}>Remove Pet</span>
            </button>
          </div>
        </>
      )}

      {/* Confirm remove overlay */}
      {confirmRemove && (
        <>
          <div onClick={() => setConfirmRemove(false)} style={{ position: "fixed", inset: 0, zIndex: 90, backgroundColor: "rgba(0,0,0,0.4)" }} />
          <div style={{ position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)", width: 390, zIndex: 100, backgroundColor: PAPER, borderRadius: "24px 24px 0 0", padding: sp(3), boxSizing: "border-box" }}>
            <p style={{ fontFamily: "'Zilla Slab',serif", fontSize: 18, fontWeight: 700, color: INK, margin: `0 0 ${sp(1)}px`, textAlign: "center" }}>Remove {pet.name}?</p>
            <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, color: MUTED, textAlign: "center", margin: `0 0 ${sp(3)}px`, lineHeight: 1.6 }}>This will remove {pet.name} from your pets list. This action cannot be undone.</p>
            <div style={{ display: "flex", gap: sp(1.5) }}>
              <button onClick={() => setConfirmRemove(false)} style={{ flex: 1, height: 50, borderRadius: 14, backgroundColor: INPUT_BG, border: "none", cursor: "pointer", fontFamily: "'Nunito',sans-serif", fontSize: 15, fontWeight: 700, color: INK }}>Cancel</button>
              <button onClick={() => { setConfirmRemove(false); onRemove(); }} style={{ flex: 1, height: 50, borderRadius: 14, backgroundColor: ROSE, border: "none", cursor: "pointer", fontFamily: "'Nunito',sans-serif", fontSize: 15, fontWeight: 700, color: "#fff" }}>Remove</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// ─── Settings sub-page shell ─────────────────────────────────────────────────
function SettingsPage({ title, onBack, children }: { title: string; onBack: () => void; children: React.ReactNode }) {
  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", backgroundColor: PAPER, overflow: "hidden" }}>
      <StatusBar />
      <div style={{ display: "flex", alignItems: "center", gap: sp(1.5), padding: `0 ${sp(2.5)}px ${sp(2)}px`, flexShrink: 0 }}>
        <button onClick={onBack} style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 40, height: 40, borderRadius: 13, backgroundColor: "rgba(31,58,46,0.08)", border: "none", cursor: "pointer", flexShrink: 0 }}>
          <ChevronLeft size={20} color={INK} strokeWidth={2.5} />
        </button>
        <span style={{ fontFamily: "'Zilla Slab',serif", fontSize: 20, fontWeight: 700, color: INK }}>{title}</span>
      </div>
      <div style={{ flex: 1, overflowY: "auto", padding: `0 ${sp(2.5)}px ${sp(5)}px` }}>
        {children}
      </div>
    </div>
  );
}

function ToggleRow({ label, description, value, onChange }: { label: string; description?: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: `${sp(1.75)}px 0`, borderBottom: "1px solid rgba(31,58,46,0.06)" }}>
      <div style={{ flex: 1, minWidth: 0, paddingRight: sp(2) }}>
        <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 14, fontWeight: 700, color: INK, margin: 0 }}>{label}</p>
        {description && <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, color: MUTED, margin: "2px 0 0", lineHeight: 1.5 }}>{description}</p>}
      </div>
      <button onClick={() => onChange(!value)} style={{ width: 46, height: 26, borderRadius: 999, backgroundColor: value ? ORANGE : "rgba(31,58,46,0.15)", border: "none", cursor: "pointer", position: "relative", flexShrink: 0, transition: "background 0.22s" }}>
        <div style={{ position: "absolute", top: 3, left: value ? 22 : 3, width: 20, height: 20, borderRadius: "50%", backgroundColor: "#fff", boxShadow: "0 1px 4px rgba(0,0,0,0.2)", transition: "left 0.22s" }} />
      </button>
    </div>
  );
}

function SectionBlock({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: sp(3) }}>
      <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: MUTED, margin: `0 0 ${sp(1.25)}px`, textTransform: "uppercase", letterSpacing: "0.07em" }}>{title}</p>
      {children}
    </div>
  );
}

// ─── Notifications page ───────────────────────────────────────────────────────
function NotificationsPage({ onBack }: { onBack: () => void }) {
  const [prefs, setPrefs] = useState({
    playdateRequests:  true,
    matchAlerts:       true,
    bookingReminders:  true,
    orderUpdates:      true,
    adoptionUpdates:   true,
    newMessages:       true,
    promotions:        false,
    weeklyDigest:      true,
    pushEnabled:       true,
    emailEnabled:      true,
  });
  const set = (k: keyof typeof prefs) => (v: boolean) => setPrefs(p => ({ ...p, [k]: v }));
  const allOn = Object.values(prefs).every(Boolean);

  return (
    <SettingsPage title="Notifications" onBack={onBack}>
      {/* Master toggle */}
      <div style={{ backgroundColor: SURFACE, borderRadius: 16, padding: `${sp(1.5)}px ${sp(2)}px`, border: "1px solid rgba(31,58,46,0.08)", marginBottom: sp(2.5), display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 15, fontWeight: 800, color: INK, margin: 0 }}>All Notifications</p>
          <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, color: MUTED, margin: "2px 0 0" }}>{allOn ? "Everything is on" : "Some notifications off"}</p>
        </div>
        <button onClick={() => setPrefs(p => Object.fromEntries(Object.keys(p).map(k => [k, !allOn])) as typeof p)} style={{ width: 46, height: 26, borderRadius: 999, backgroundColor: allOn ? ORANGE : "rgba(31,58,46,0.15)", border: "none", cursor: "pointer", position: "relative", flexShrink: 0, transition: "background 0.22s" }}>
          <div style={{ position: "absolute", top: 3, left: allOn ? 22 : 3, width: 20, height: 20, borderRadius: "50%", backgroundColor: "#fff", boxShadow: "0 1px 4px rgba(0,0,0,0.2)", transition: "left 0.22s" }} />
        </button>
      </div>

      <SectionBlock title="Delivery">
        <div style={{ backgroundColor: SURFACE, borderRadius: 16, padding: `0 ${sp(2)}px`, border: "1px solid rgba(31,58,46,0.08)" }}>
          <ToggleRow label="Push Notifications"  description="Alerts on your device"         value={prefs.pushEnabled}  onChange={set("pushEnabled")} />
          <ToggleRow label="Email Notifications" description="Updates to your inbox"          value={prefs.emailEnabled} onChange={set("emailEnabled")} />
        </div>
      </SectionBlock>

      <SectionBlock title="Activity">
        <div style={{ backgroundColor: SURFACE, borderRadius: 16, padding: `0 ${sp(2)}px`, border: "1px solid rgba(31,58,46,0.08)" }}>
          <ToggleRow label="Playdate Requests"  description="When another pet wants to meet"  value={prefs.playdateRequests} onChange={set("playdateRequests")} />
          <ToggleRow label="Match Alerts"       description="New compatible pets nearby"       value={prefs.matchAlerts}      onChange={set("matchAlerts")} />
          <ToggleRow label="New Messages"       description="Chat messages from pet owners"   value={prefs.newMessages}      onChange={set("newMessages")} />
          <ToggleRow label="Adoption Updates"   description="Status changes on your requests" value={prefs.adoptionUpdates}  onChange={set("adoptionUpdates")} />
        </div>
      </SectionBlock>

      <SectionBlock title="Services & Orders">
        <div style={{ backgroundColor: SURFACE, borderRadius: 16, padding: `0 ${sp(2)}px`, border: "1px solid rgba(31,58,46,0.08)" }}>
          <ToggleRow label="Booking Reminders"  description="24h before your appointment"    value={prefs.bookingReminders} onChange={set("bookingReminders")} />
          <ToggleRow label="Order Updates"      description="Shipping and delivery alerts"   value={prefs.orderUpdates}     onChange={set("orderUpdates")} />
        </div>
      </SectionBlock>

      <SectionBlock title="From Noah">
        <div style={{ backgroundColor: SURFACE, borderRadius: 16, padding: `0 ${sp(2)}px`, border: "1px solid rgba(31,58,46,0.08)" }}>
          <ToggleRow label="Weekly Digest"  description="A summary of your pet's week"       value={prefs.weeklyDigest} onChange={set("weeklyDigest")} />
          <ToggleRow label="Promotions"     description="Deals and featured services"        value={prefs.promotions}   onChange={set("promotions")} />
        </div>
      </SectionBlock>
    </SettingsPage>
  );
}

// ─── Privacy settings page ────────────────────────────────────────────────────
function PrivacyPage({ onBack }: { onBack: () => void }) {
  const [prefs, setPrefs] = useState({
    profileVisible:    true,
    locationSharing:   true,
    showInSearch:      true,
    activityStatus:    false,
    shareHealthData:   false,
    allowTagging:      true,
    dataAnalytics:     true,
  });
  const set = (k: keyof typeof prefs) => (v: boolean) => setPrefs(p => ({ ...p, [k]: v }));

  return (
    <SettingsPage title="Privacy Settings" onBack={onBack}>
      <SectionBlock title="Profile Visibility">
        <div style={{ backgroundColor: SURFACE, borderRadius: 16, padding: `0 ${sp(2)}px`, border: "1px solid rgba(31,58,46,0.08)" }}>
          <ToggleRow label="Public Profile"     description="Let other owners discover your pets"    value={prefs.profileVisible}  onChange={set("profileVisible")} />
          <ToggleRow label="Show in Search"     description="Appear in nearby pet searches"          value={prefs.showInSearch}    onChange={set("showInSearch")} />
          <ToggleRow label="Activity Status"    description="Show when you were last active"         value={prefs.activityStatus}  onChange={set("activityStatus")} />
          <ToggleRow label="Allow Tagging"      description="Let others tag your pets in posts"      value={prefs.allowTagging}    onChange={set("allowTagging")} />
        </div>
      </SectionBlock>

      <SectionBlock title="Location">
        <div style={{ backgroundColor: SURFACE, borderRadius: 16, padding: `0 ${sp(2)}px`, border: "1px solid rgba(31,58,46,0.08)" }}>
          <ToggleRow label="Location Sharing"   description="Share your neighbourhood for discovery" value={prefs.locationSharing}  onChange={set("locationSharing")} />
        </div>
      </SectionBlock>

      <SectionBlock title="Data & Personalisation">
        <div style={{ backgroundColor: SURFACE, borderRadius: 16, padding: `0 ${sp(2)}px`, border: "1px solid rgba(31,58,46,0.08)" }}>
          <ToggleRow label="Share Health Data"  description="Help improve vet recommendations"       value={prefs.shareHealthData}  onChange={set("shareHealthData")} />
          <ToggleRow label="Analytics"          description="Help Noah improve with usage data"      value={prefs.dataAnalytics}    onChange={set("dataAnalytics")} />
        </div>
      </SectionBlock>

      {/* Data actions */}
      <SectionBlock title="Your Data">
        <div style={{ backgroundColor: SURFACE, borderRadius: 16, overflow: "hidden", border: "1px solid rgba(31,58,46,0.08)" }}>
          {[
            { label: "Download My Data",   desc: "Get a copy of all your data",      color: TEAL   },
            { label: "Delete My Account",  desc: "Permanently remove your account",  color: ROSE   },
          ].map(({ label, desc, color }) => (
            <button key={label} style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", padding: `${sp(1.75)}px ${sp(2)}px`, background: "none", border: "none", borderBottom: "1px solid rgba(31,58,46,0.06)", cursor: "pointer", textAlign: "left" }}>
              <div>
                <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 14, fontWeight: 700, color, margin: 0 }}>{label}</p>
                <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, color: MUTED, margin: "2px 0 0" }}>{desc}</p>
              </div>
              <ChevronRight size={15} color={MUTED} />
            </button>
          ))}
        </div>
      </SectionBlock>
    </SettingsPage>
  );
}

// ─── Help & Support page ──────────────────────────────────────────────────────
function HelpSupportPage({ onBack }: { onBack: () => void }) {
  const faqs = [
    { q: "How do I verify my pet's GPID?",           a: "Go to your pet's profile and tap the GPID badge. Follow the verification steps to get your pet's global ID verified by our team." },
    { q: "Can I transfer my pet's GPID to a new owner?", a: "Yes. Visit your pet's profile → Settings → Transfer Ownership. The new owner will receive an email to accept the transfer." },
    { q: "How do playdate requests work?",            a: "Swipe right on a pet in Discover. If the other owner also swipes right, it's a match and you can arrange a playdate in Messages." },
    { q: "How do I cancel a service booking?",        a: "Go to My Pet → Bookings, tap the booking, then select Cancel. Cancellations within 24 hours may incur a fee." },
    { q: "Is my data shared with third parties?",     a: "We never sell your personal data. Read our full Privacy Policy for details on how your information is used." },
  ];
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <SettingsPage title="Help & Support" onBack={onBack}>
      {/* Contact cards */}
      <SectionBlock title="Contact Us">
        <div style={{ display: "flex", flexDirection: "column", gap: sp(1.5) }}>
          {[
            { emoji: "📧", label: "Email Support",  value: "support@noahpet.app",  sub: "We reply within 24 hours",    href: "mailto:support@noahpet.app" },
            { emoji: "📞", label: "Phone Support",  value: "+91 98765 43210",       sub: "Mon – Sat, 9 AM – 6 PM IST",  href: "tel:+919876543210" },
            { emoji: "💬", label: "Live Chat",      value: "Chat with an agent",   sub: "Avg. wait time: 5 minutes",   href: undefined },
          ].map(({ emoji, label, value, sub, href }) => (
            <div key={label} style={{ backgroundColor: SURFACE, borderRadius: 16, padding: `${sp(1.75)}px ${sp(2)}px`, border: "1px solid rgba(31,58,46,0.08)", display: "flex", alignItems: "center", gap: sp(1.5), cursor: "pointer" }}>
              <div style={{ width: 44, height: 44, borderRadius: 13, backgroundColor: `${ORANGE}10`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>{emoji}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 700, color: MUTED, margin: 0, textTransform: "uppercase", letterSpacing: "0.04em", fontSize: 11 }}>{label}</p>
                <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 15, fontWeight: 700, color: ORANGE, margin: "2px 0 1px" }}>{value}</p>
                <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, color: MUTED, margin: 0 }}>{sub}</p>
              </div>
              <ChevronRight size={15} color={MUTED} />
            </div>
          ))}
        </div>
      </SectionBlock>

      {/* FAQs */}
      <SectionBlock title="Frequently Asked Questions">
        <div style={{ backgroundColor: SURFACE, borderRadius: 16, overflow: "hidden", border: "1px solid rgba(31,58,46,0.08)" }}>
          {faqs.map((faq, i) => (
            <div key={i} style={{ borderBottom: i < faqs.length - 1 ? "1px solid rgba(31,58,46,0.06)" : "none" }}>
              <button onClick={() => setOpenFaq(openFaq === i ? null : i)} style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", gap: sp(1.5), padding: `${sp(1.75)}px ${sp(2)}px`, background: "none", border: "none", cursor: "pointer", textAlign: "left" }}>
                <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 14, fontWeight: 700, color: INK, flex: 1 }}>{faq.q}</span>
                <ChevronRight size={15} color={MUTED} style={{ transform: openFaq === i ? "rotate(90deg)" : "none", transition: "transform 0.2s", flexShrink: 0 }} />
              </button>
              {openFaq === i && (
                <div style={{ padding: `0 ${sp(2)}px ${sp(1.75)}px` }}>
                  <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, color: MUTED, margin: 0, lineHeight: 1.65 }}>{faq.a}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </SectionBlock>

      {/* App info */}
      <div style={{ textAlign: "center", paddingTop: sp(1) }}>
        <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, color: MUTED, margin: 0 }}>Noah · Version 2.4.1</p>
        <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, color: MUTED, margin: "4px 0 0" }}>
          <span style={{ color: ORANGE, fontWeight: 600 }}>Terms of Service</span>
          {"  ·  "}
          <span style={{ color: ORANGE, fontWeight: 600 }}>Privacy Policy</span>
        </p>
      </div>
    </SettingsPage>
  );
}

const OWNER_AVATAR_OPTIONS = [
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=face",
  "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop&crop=face",
  "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop&crop=face",
  "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&h=200&fit=crop&crop=face",
  "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&h=200&fit=crop&crop=face",
  "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=200&h=200&fit=crop&crop=face",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop&crop=face",
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop&crop=face",
];

export function OwnerProfileScreen({ state, dispatch, navigate, navigateRoot }: {
  state: AppState;
  dispatch: React.Dispatch<Action>;
  navigate: (s: Screen, extra?: Partial<AppState>) => void;
  navigateRoot: (s: Screen) => void;
}) {
  const owner     = state.ownerProfile ?? { name: "Alex Johnson", email: "alex@example.com" };
  const ownerPets = state.ownerPets ?? [];
  const cartCount = (state.cart ?? []).reduce((s, i) => s + i.qty, 0);

  // All hooks must be declared before any early return
  const [settingsView, setSettingsView] = useState<null | "notifications" | "privacy" | "help">(null);
  const [editing,      setEditing]      = useState(false);
  const [draftName,    setDraftName]    = useState(owner.name);
  const [draftEmail,   setDraftEmail]   = useState(owner.email);
  const [draftPhoto,   setDraftPhoto]   = useState(owner.photo ?? "");

  // Derive initials for avatar fallback
  const initials = owner.name.trim().split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase();

  const openEdit   = () => { setDraftName(owner.name); setDraftEmail(owner.email); setDraftPhoto(owner.photo ?? ""); setEditing(true); };
  const cancelEdit = () => setEditing(false);
  const saveEdit   = () => {
    dispatch({ type: "UPDATE_OWNER_PROFILE", patch: { name: draftName.trim() || owner.name, email: draftEmail.trim() || owner.email, photo: draftPhoto || undefined } });
    setEditing(false);
  };

  // Sub-page early returns — safe now that all hooks are above
  if (settingsView === "notifications") return <NotificationsPage onBack={() => setSettingsView(null)} />;
  if (settingsView === "privacy")       return <PrivacyPage       onBack={() => setSettingsView(null)} />;
  if (settingsView === "help")          return <HelpSupportPage   onBack={() => setSettingsView(null)} />;

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", backgroundColor: PAPER, overflow: "hidden" }}>
      <StatusBar />
      <div style={{ flex: 1, overflowY: "auto" }}>

        {/* ── Owner header ── */}
        <div style={{ backgroundColor: SURFACE, borderBottom: "1px solid rgba(31,58,46,0.07)", padding: `${sp(2)}px ${sp(2.5)}px ${sp(2.5)}px` }}>

          {/* ── View mode ── */}
          {!editing && (
            <div style={{ display: "flex", alignItems: "center", gap: sp(2) }}>
              {/* Avatar: photo or initials */}
              <div style={{ position: "relative", flexShrink: 0 }}>
                {owner.photo
                  ? <img src={owner.photo} alt={owner.name} style={{ width: 68, height: 68, borderRadius: "50%", objectFit: "cover", border: `2.5px solid ${ORANGE}30` }} />
                  : <div style={{ width: 68, height: 68, borderRadius: "50%", background: `linear-gradient(135deg,${ORANGE} 0%,#C4410A 100%)`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 4px 16px ${ORANGE}40` }}>
                      <span style={{ fontFamily: "'Zilla Slab',serif", fontSize: 26, fontWeight: 700, color: "#fff", lineHeight: 1 }}>{initials}</span>
                    </div>
                }
              </div>

              <div style={{ flex: 1, minWidth: 0 }}>
                <h1 style={{ fontFamily: "'Zilla Slab',serif", fontSize: 22, fontWeight: 700, color: INK, margin: "0 0 3px", lineHeight: 1.2 }}>{owner.name}</h1>
                <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, color: MUTED, margin: 0 }}>{owner.email}</p>
                {ownerPets.length > 0 && (
                  <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 6 }}>
                    <PawPrint size={11} color={ORANGE} fill={ORANGE} />
                    <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: ORANGE }}>{ownerPets.length} pet{ownerPets.length !== 1 ? "s" : ""}</span>
                  </div>
                )}
              </div>

              <button onClick={openEdit} style={{ height: 36, borderRadius: 12, padding: "0 14px", backgroundColor: INPUT_BG, border: "1.5px solid rgba(31,58,46,0.1)", cursor: "pointer", fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 700, color: INK, display: "flex", alignItems: "center", gap: 5, flexShrink: 0 }}>
                <Pencil size={12} color={MUTED} />
                Edit
              </button>
            </div>
          )}

          {/* ── Edit mode ── */}
          {editing && (
            <div style={{ display: "flex", flexDirection: "column", gap: sp(2) }}>

              {/* Avatar picker */}
              <div>
                <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: MUTED, letterSpacing: "0.06em", textTransform: "uppercase", margin: `0 0 ${sp(1)}px` }}>Profile Photo</p>
                <div style={{ display: "flex", gap: 10, overflowX: "auto", paddingBottom: 4, scrollbarWidth: "none" }}>
                  {/* "None" option — initials */}
                  <button
                    onClick={() => setDraftPhoto("")}
                    style={{ flexShrink: 0, width: 56, height: 56, borderRadius: "50%", background: `linear-gradient(135deg,${ORANGE},#C4410A)`, display: "flex", alignItems: "center", justifyContent: "center", border: draftPhoto === "" ? `3px solid ${INK}` : "3px solid transparent", cursor: "pointer", boxShadow: draftPhoto === "" ? `0 0 0 2px ${INK}22` : "none", padding: 0 }}
                  >
                    <span style={{ fontFamily: "'Zilla Slab',serif", fontSize: 18, fontWeight: 700, color: "#fff" }}>{initials}</span>
                  </button>
                  {OWNER_AVATAR_OPTIONS.map((url, i) => (
                    <button
                      key={i}
                      onClick={() => setDraftPhoto(url)}
                      style={{ flexShrink: 0, width: 56, height: 56, borderRadius: "50%", border: draftPhoto === url ? `3px solid ${INK}` : "3px solid transparent", cursor: "pointer", padding: 0, overflow: "hidden", boxShadow: draftPhoto === url ? `0 0 0 2px ${INK}22` : "none" }}
                    >
                      <img src={url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                    </button>
                  ))}
                </div>
              </div>

              {/* Name field */}
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <label style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: MUTED, letterSpacing: "0.06em", textTransform: "uppercase" }}>Full Name</label>
                <input
                  value={draftName}
                  onChange={e => setDraftName(e.target.value)}
                  placeholder="Your name"
                  style={{ height: 48, borderRadius: 13, backgroundColor: INPUT_BG, border: `1.5px solid rgba(31,58,46,0.12)`, padding: "0 14px", fontFamily: "'Nunito',sans-serif", fontSize: 15, color: INK, outline: "none" }}
                />
              </div>

              {/* Email field */}
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <label style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: MUTED, letterSpacing: "0.06em", textTransform: "uppercase" }}>Email Address</label>
                <input
                  type="email"
                  value={draftEmail}
                  onChange={e => setDraftEmail(e.target.value)}
                  placeholder="you@example.com"
                  style={{ height: 48, borderRadius: 13, backgroundColor: INPUT_BG, border: `1.5px solid rgba(31,58,46,0.12)`, padding: "0 14px", fontFamily: "'Nunito',sans-serif", fontSize: 15, color: INK, outline: "none" }}
                />
              </div>

              {/* Action buttons */}
              <div style={{ display: "flex", gap: sp(1.5) }}>
                <button onClick={cancelEdit} style={{ flex: 1, height: 46, borderRadius: 13, backgroundColor: INPUT_BG, border: "none", cursor: "pointer", fontFamily: "'Nunito',sans-serif", fontSize: 14, fontWeight: 700, color: MUTED }}>
                  Cancel
                </button>
                <button
                  onClick={saveEdit}
                  disabled={!draftName.trim() || !draftEmail.trim()}
                  style={{ flex: 2, height: 46, borderRadius: 13, backgroundColor: (!draftName.trim() || !draftEmail.trim()) ? "rgba(31,58,46,0.1)" : ORANGE, border: "none", cursor: (!draftName.trim() || !draftEmail.trim()) ? "not-allowed" : "pointer", fontFamily: "'Nunito',sans-serif", fontSize: 14, fontWeight: 800, color: (!draftName.trim() || !draftEmail.trim()) ? MUTED : "#fff", transition: "background 0.2s" }}
                >
                  Save Changes
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ── My Pets ── */}
        <div style={{ margin: `${sp(2.5)}px 0 0` }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: `0 ${sp(2.5)}px`, marginBottom: sp(1.5) }}>
            <span style={{ fontFamily: "'Zilla Slab',serif", fontSize: 19, fontWeight: 700, color: INK }}>My Pets</span>
            <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, fontWeight: 700, color: MUTED }}>{ownerPets.length} pet{ownerPets.length !== 1 ? "s" : ""}</span>
          </div>

          {/* Horizontally scrollable cards */}
          <div style={{ display: "flex", gap: sp(2), overflowX: "auto", padding: `0 ${sp(2.5)}px ${sp(1)}px`, scrollbarWidth: "none" }}>
            {ownerPets.map(pet => (
              <PetManagementCard
                key={pet.id}
                pet={pet}
                onTap={() => navigate("my-pet")}
                onEdit={() => navigate("edit-pet")}
                onRemove={() => dispatch({ type: "REMOVE_OWNER_PET", id: pet.id })}
              />
            ))}

            {/* Add Pet card */}
            <button
              onClick={() => navigate("add-pet", { addPetFromOwner: true })}
              style={{ width: 148, minHeight: 194, flexShrink: 0, borderRadius: 20, backgroundColor: `${ORANGE}0D`, border: `2px dashed ${ORANGE}40`, cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: sp(1) }}
            >
              <div style={{ width: 44, height: 44, borderRadius: "50%", backgroundColor: `${ORANGE}18`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Plus size={20} color={ORANGE} strokeWidth={2.5} />
              </div>
              <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 700, color: ORANGE }}>Add Pet</span>
            </button>
          </div>
        </div>

        {/* ── Quick stats from active pet ── */}
        {ownerPets.length > 0 && (
          <div style={{ display: "flex", margin: `${sp(2)}px ${sp(2.5)}px 0`, gap: sp(1.5) }}>
            {[
              { label: "Matches",  value: state.matches.size,                    color: TEAL,   onClick: () => navigate("messages") },
              { label: "Requests", value: state.sentRequests.size,               color: ORANGE, onClick: () => navigate("messages", { messagesTab: "sent" as const }) },
              { label: "Bookings", value: (state.confirmedBookings ?? []).length, color: MUTED,  onClick: () => navigate("my-pet") },
            ].map(({ label, value, color, onClick }) => (
              <button key={label} onClick={onClick} style={{ flex: 1, backgroundColor: SURFACE, borderRadius: 14, padding: `${sp(1.5)}px ${sp(1)}px`, textAlign: "center", border: "1px solid rgba(31,58,46,0.07)", cursor: "pointer", background: SURFACE }}>
                <div style={{ fontFamily: "'Zilla Slab',serif", fontSize: 22, fontWeight: 700, color, lineHeight: 1.2 }}>{value}</div>
                <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.05em", marginTop: 2 }}>{label}</div>
              </button>
            ))}
          </div>
        )}

        {/* ── Account settings ── */}
        <div style={{ margin: `${sp(2.5)}px ${sp(2.5)}px 0` }}>
          <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: MUTED, margin: `0 0 ${sp(1)}px`, textTransform: "uppercase", letterSpacing: "0.07em" }}>Account</p>
          <div style={{ backgroundColor: SURFACE, borderRadius: 16, overflow: "hidden", border: "1px solid rgba(31,58,46,0.07)" }}>
            <SettingsRow icon={Bell}       label="Notifications"   value="All on" onPress={() => setSettingsView("notifications")} />
            <SettingsRow icon={Shield}     label="Privacy Settings"              onPress={() => setSettingsView("privacy")} />
            <SettingsRow icon={HelpCircle} label="Help & Support"                onPress={() => setSettingsView("help")} />
            <SettingsRow icon={LogOut}     label="Sign Out" accent={ROSE}        onPress={() => navigateRoot("welcome")} />
          </div>
        </div>

        <div style={{ height: sp(4) }} />
      </div>

      <BottomNav active="owner-profile" navigateRoot={navigateRoot} pendingCount={state.receivedRequests.size} cartCount={cartCount} />
    </div>
  );
}

import React, { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { CalendarDays, Check, Clock, Heart, Shield, ShoppingBag, X } from "lucide-react";

import { HOME_ADOPTION } from "../../app/data";
import type { SentAdoptionRequest } from "../../app/types";
import { useAppStore } from "../store/AppStore";
import { formatDate, inr, orderLines } from "../store/selectors";
import { useQueryState } from "../hooks/useQueryState";
import { useToast } from "../hooks/useToast";
import { PageHeader, usePageTitle } from "../components/layout/PageHeader";
import { Badge, ProgressBar, StatusPill, TabPanel, Tabs } from "../components/ui/Primitives";
import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/Feedback";
import { BookingCard, OrderCard } from "../components/domain/CommerceCards";

/* ═══ Orders ═══════════════════════════════════════════════════════════════ */

export function OrdersPage() {
  usePageTitle("My orders");
  const { state, dispatch } = useAppStore();
  const navigate = useNavigate();
  const toast = useToast();
  const orders = state.orders ?? [];

  return (
    <div className="container container--medium">
      <PageHeader
        title="My orders"
        subtitle={`${orders.length} ${orders.length === 1 ? "order" : "orders"}`}
        crumbs={[{ label: "Profile", to: "/profile" }, { label: "Orders" }]}
      />

      {orders.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag size={30} />}
          title="No orders yet"
          body="Anything you buy from the pet shop shows up here, with tracking and easy reordering."
          action={
            <Link className="btn btn--primary" to="/shop">
              Browse the shop
            </Link>
          }
        />
      ) : (
        <ul className="stack">
          {orders.map((order, i) => (
            <li key={order.id}>
              <OrderCard
                order={order}
                // Most recent order is still on its way; older ones have landed.
                status={i === 0 ? "in-transit" : "delivered"}
                onBuyAgain={() => {
                  orderLines(order.items).forEach((line) =>
                    dispatch({ type: "ADD_TO_CART", productId: line.productId }),
                  );
                  toast.success("Added to cart", "Your previous items are ready to reorder.");
                  navigate("/cart");
                }}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ═══ Bookings ═════════════════════════════════════════════════════════════ */

type BookingFilter = "all" | "confirmed" | "completed" | "cancelled";
const BOOKING_FILTERS = ["all", "confirmed", "completed", "cancelled"] as const;

export function BookingsPage() {
  usePageTitle("My bookings");
  const { state } = useAppStore();
  const [filter, setFilter] = useQueryState<BookingFilter>("status", "all", BOOKING_FILTERS);

  const bookings = state.confirmedBookings ?? [];
  const filtered = filter === "all" ? bookings : bookings.filter((b) => b.status === filter);

  const counts = {
    confirmed: bookings.filter((b) => b.status === "confirmed").length,
    completed: bookings.filter((b) => b.status === "completed").length,
    cancelled: bookings.filter((b) => b.status === "cancelled").length,
  };

  return (
    <div className="container container--medium">
      <PageHeader
        title="My bookings"
        subtitle={`${bookings.length} total · ${counts.confirmed} upcoming`}
        crumbs={[{ label: "Profile", to: "/profile" }, { label: "Bookings" }]}
        actions={
          <Link className="btn btn--primary" to="/services">
            Book a service
          </Link>
        }
      />

      {bookings.length === 0 ? (
        <EmptyState
          icon={<CalendarDays size={30} />}
          title="No bookings yet"
          body="Grooming, vet visits, walks and boarding you book will be listed here with reminders."
          action={
            <Link className="btn btn--primary" to="/services">
              Browse services
            </Link>
          }
        />
      ) : (
        <>
          <Tabs
            idPrefix="bookings"
            label="Filter bookings by status"
            value={filter}
            onChange={setFilter}
            items={[
              { id: "all", label: "All", count: bookings.length },
              { id: "confirmed", label: "Upcoming", count: counts.confirmed },
              { id: "completed", label: "Completed", count: counts.completed },
              { id: "cancelled", label: "Cancelled", count: counts.cancelled },
            ]}
          />

          <div style={{ marginTop: "var(--sp-5)" }}>
            {filtered.length === 0 ? (
              <EmptyState
                icon={<CalendarDays size={30} />}
                title={`No ${filter} bookings`}
                body="Switch tabs to see bookings with a different status."
                action={
                  <Button variant="secondary" onClick={() => setFilter("all")}>
                    Show all bookings
                  </Button>
                }
              />
            ) : (
              <ul className="stack">
                {filtered.map((booking) => (
                  <li key={booking.id}>
                    <BookingCard booking={booking} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  );
}

/* ═══ Adoption requests ════════════════════════════════════════════════════ */

const STAGE_ORDER = ["submitted", "under-review", "info-requested", "decided"] as const;

const STAGE_LABEL: Record<string, string> = {
  submitted: "Submitted",
  "under-review": "Under review",
  "info-requested": "Info requested",
  decided: "Decided",
};

function adoptionTone(status: SentAdoptionRequest["status"]) {
  if (status === "approved") return { color: "var(--trust-text)", tone: "trust" as const };
  if (status === "declined") return { color: "var(--danger-text)", tone: "danger" as const };
  if (status === "cancelled") return { color: "var(--text-muted)", tone: "neutral" as const };
  return { color: "var(--warn-text)", tone: "warn" as const };
}

function AdoptionTimeline({ request }: { request: SentAdoptionRequest }) {
  const stage = request.stage ?? "submitted";
  const currentIdx = STAGE_ORDER.indexOf(stage);
  const decided = request.status !== "pending";

  const steps = [
    { id: "submitted", label: "Request submitted", desc: "Your request was received by the shelter" },
    { id: "under-review", label: "Under review", desc: "The shelter is reviewing your application" },
    { id: "info-requested", label: "More info requested", desc: "The shelter needs additional details" },
    { id: "decided", label: "Decision", desc: "Final decision by the shelter" },
  ].filter(
    (s) => s.id !== "info-requested" || currentIdx >= STAGE_ORDER.indexOf("info-requested"),
  );

  return (
    <ol className="timeline">
      {steps.map((step) => {
        const idx = STAGE_ORDER.indexOf(step.id as (typeof STAGE_ORDER)[number]);
        const isFinal = step.id === "decided" && idx === currentIdx && decided;
        const isDone = idx < currentIdx || isFinal;
        const isCurrent = step.id === stage && request.status === "pending";
        const isFuture = !isDone && !isCurrent;

        const approved = isFinal && request.status === "approved";
        const declined = isFinal && request.status === "declined";

        const tone = declined
          ? "danger"
          : isDone || approved
            ? "done"
            : isCurrent
              ? "current"
              : "future";

        const label = isFinal
          ? approved
            ? "Application approved 🎉"
            : declined
              ? "Not approved"
              : "Request cancelled"
          : step.label;

        const desc =
          isFinal && request.shelterNotes
            ? request.shelterNotes
            : isCurrent && step.id === "under-review"
              ? "Your application is being reviewed. This typically takes 2–3 business days."
              : isFuture
                ? undefined
                : step.desc;

        const date =
          step.id === "submitted"
            ? formatDate(request.sentAt, { day: "numeric", month: "short" })
            : (isDone || isFinal) && request.updatedAt
              ? formatDate(request.updatedAt, { day: "numeric", month: "short" })
              : undefined;

        return (
          <li className="timeline__step" key={step.id} data-done={isDone}>
            <span className="timeline__dot" data-tone={tone} aria-hidden="true">
              {(isDone || approved) && !declined && <Check size={12} strokeWidth={3} />}
              {declined && <X size={11} strokeWidth={3} />}
              {isCurrent && (
                <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#fff" }} />
              )}
            </span>
            <span className="timeline__body">
              <span
                className="timeline__label"
                style={{
                  color: declined
                    ? "var(--danger)"
                    : approved
                      ? "var(--trust)"
                      : isCurrent
                        ? "var(--warn)"
                        : isFuture
                          ? "var(--text-muted)"
                          : "var(--text)",
                }}
              >
                {label}
                {isCurrent && <Badge tone="warn">In progress</Badge>}
                {date && <span className="timeline__date">{date}</span>}
              </span>
              {desc && <span className="timeline__desc">{desc}</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

type AdoptionFilter = "all" | "pending" | "approved" | "declined";
const ADOPTION_FILTERS = ["all", "pending", "approved", "declined"] as const;

export function AdoptionRequestsPage() {
  usePageTitle("Adoption requests");
  const { state } = useAppStore();
  const [filter, setFilter] = useQueryState<AdoptionFilter>("status", "all", ADOPTION_FILTERS);

  const requests = state.sentAdoptionRequests ?? [];
  const filtered = filter === "all" ? requests : requests.filter((r) => r.status === filter);

  const counts = {
    pending: requests.filter((r) => r.status === "pending").length,
    approved: requests.filter((r) => r.status === "approved").length,
    declined: requests.filter((r) => r.status === "declined").length,
  };

  return (
    <div className="container container--medium">
      <PageHeader
        title="Adoption requests"
        subtitle={`${requests.length} sent · ${counts.pending} awaiting a decision`}
        crumbs={[{ label: "Profile", to: "/profile" }, { label: "Adoption requests" }]}
        actions={
          <Link className="btn btn--primary" to="/discover?tab=adopt">
            Browse adoptable pets
          </Link>
        }
      />

      {requests.length === 0 ? (
        <EmptyState
          icon={<Heart size={30} />}
          tone="danger"
          title="No requests sent yet"
          body="When you send adoption requests to shelter pets, they'll appear here with their live status and the shelter's reply."
          action={
            <Link className="btn btn--danger" to="/discover?tab=adopt">
              Browse adoptable pets
            </Link>
          }
        />
      ) : (
        <>
          <Tabs
            idPrefix="adoptions"
            label="Filter adoption requests"
            value={filter}
            onChange={setFilter}
            items={[
              { id: "all", label: "All", count: requests.length },
              { id: "pending", label: "Pending", count: counts.pending },
              { id: "approved", label: "Approved", count: counts.approved },
              { id: "declined", label: "Declined", count: counts.declined },
            ]}
          />

          <div style={{ marginTop: "var(--sp-5)" }}>
            {filtered.length === 0 ? (
              <EmptyState
                emoji={filter === "approved" ? "✅" : filter === "declined" ? "❌" : "⏳"}
                title={`No ${filter} requests`}
                body="Switch tabs to view requests with a different status."
                action={
                  <Button variant="secondary" onClick={() => setFilter("all")}>
                    Show all requests
                  </Button>
                }
              />
            ) : (
              <ul className="stack">
                {filtered.map((request) => {
                  const stage = request.stage ?? "submitted";
                  const pct = Math.round(
                    ((STAGE_ORDER.indexOf(stage as (typeof STAGE_ORDER)[number]) + 1) / 4) * 100,
                  );
                  const tone = adoptionTone(request.status);
                  const photo =
                    HOME_ADOPTION.find((p) => p.id === request.petId)?.image ?? request.petPhoto;

                  return (
                    <li key={request.id}>
                      <Link
                        className="card card--interactive card--pad stack"
                        to={`/activity/adoptions/${request.id}`}
                      >
                        <div className="row row--wrap" style={{ gap: "var(--sp-4)" }}>
                          <img
                            src={photo}
                            alt=""
                            loading="lazy"
                            style={{
                              width: 64,
                              height: 64,
                              borderRadius: "var(--r-md)",
                              objectFit: "cover",
                              flex: "0 0 auto",
                            }}
                          />
                          <div className="grow" style={{ minWidth: 180 }}>
                            <div className="row row--between row--wrap" style={{ gap: "var(--sp-2)" }}>
                              <span className="display" style={{ fontSize: "1.125rem" }}>
                                {request.petName}
                              </span>
                              <StatusPill status={request.status} />
                            </div>
                            <p className="row muted text-sm" style={{ gap: 5 }}>
                              <Shield size={12} aria-hidden="true" />
                              {request.shelter}
                            </p>
                            <p className="muted text-xs">
                              Sent {formatDate(request.sentAt, { day: "numeric", month: "short" })} ·{" "}
                              {request.livingSituation}
                            </p>
                          </div>
                        </div>

                        <div>
                          <div className="row row--between text-xs" style={{ marginBottom: 6 }}>
                            <span className="xbold" style={{ color: tone.color }}>
                              {STAGE_LABEL[stage]}
                            </span>
                            <span className="muted">{pct}% complete</span>
                          </div>
                          <ProgressBar
                            value={pct}
                            label={`${request.petName} request progress`}
                            tone={request.status === "declined" ? "danger" : "trust"}
                            thin
                          />
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  );
}

/* ═══ Adoption request detail ══════════════════════════════════════════════ */

export function AdoptionRequestDetailPage() {
  const { requestId } = useParams();
  const { state } = useAppStore();

  const request = (state.sentAdoptionRequests ?? []).find((r) => String(r.id) === requestId);
  usePageTitle(request ? `${request.petName} — adoption request` : "Adoption request");

  if (!request) {
    return (
      <div className="container container--narrow">
        <EmptyState
          icon={<Heart size={30} />}
          title="We couldn't find that request"
          body="It may have been withdrawn. All of your adoption requests are listed under My activity."
          action={
            <Link className="btn btn--primary" to="/activity/adoptions">
              View all requests
            </Link>
          }
        />
      </div>
    );
  }

  const photo = HOME_ADOPTION.find((p) => p.id === request.petId)?.image ?? request.petPhoto;
  const tone = adoptionTone(request.status);

  return (
    <div className="container container--medium">
      <PageHeader
        title="Adoption request"
        subtitle={`${request.petName} · ${request.shelter}`}
        crumbs={[
          { label: "Profile", to: "/profile" },
          { label: "Adoption requests", to: "/activity/adoptions" },
          { label: request.petName },
        ]}
        actions={<StatusPill status={request.status} />}
      />

      <div className="stack stack--lg">
        {/* Pet + shelter */}
        <div className="card card--flush">
          <div className="card__header">
            <img
              src={photo}
              alt=""
              loading="lazy"
              style={{ width: 72, height: 72, borderRadius: "var(--r-md)", objectFit: "cover" }}
            />
            <div className="grow">
              <h2 className="display" style={{ fontSize: "1.375rem" }}>
                {request.petName}
              </h2>
              <p className="row muted text-sm" style={{ gap: 5 }}>
                <Shield size={13} color="var(--trust-text)" aria-hidden="true" />
                {request.shelter}
              </p>
              <p className="muted text-xs">
                Submitted {formatDate(request.sentAt, { day: "numeric", month: "long", year: "numeric" })}
              </p>
            </div>
          </div>

          {request.shelterNotes && (
            <div className="card__body">
              <div
                className="callout"
                style={{
                  background: `color-mix(in srgb, ${tone.color} 8%, transparent)`,
                  borderColor: `color-mix(in srgb, ${tone.color} 25%, transparent)`,
                }}
              >
                <div>
                  <p
                    className="text-2xs xbold"
                    style={{
                      color: tone.color,
                      textTransform: "uppercase",
                      letterSpacing: "0.07em",
                      marginBottom: 6,
                    }}
                  >
                    From {request.shelter}
                  </p>
                  <p className="text-sm" style={{ lineHeight: 1.7 }}>
                    {request.shelterNotes}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Timeline */}
        <section className="card card--flush">
          <div className="card__header">
            <h2 className="card__title">Request timeline</h2>
          </div>
          <div className="card__body">
            <AdoptionTimeline request={request} />
          </div>
        </section>

        {/* Application */}
        <section className="card card--flush">
          <div className="card__header">
            <h2 className="card__title">Your application</h2>
          </div>
          <div className="card__body stack">
            <div>
              <h3 className="section-label">Your message</h3>
              <p className="quote prose">“{request.message}”</p>
            </div>
            <div className="grid grid--2">
              <div className="detail-tile">
                <span className="detail-tile__label">Living situation</span>
                <span className="detail-tile__value">{request.livingSituation}</span>
              </div>
              <div className="detail-tile">
                <span className="detail-tile__label">Experience</span>
                <span className="detail-tile__value">{request.priorExperience}</span>
              </div>
            </div>
          </div>
        </section>

        {/* Status-dependent next step */}
        <div className="stack stack--sm">
          {request.status === "approved" && (
            <a className="btn btn--trust btn--lg btn--block" href="tel:+911124351111">
              Contact {request.shelter}
            </a>
          )}
          {request.status === "declined" && (
            <Link className="btn btn--danger btn--lg btn--block" to="/discover?tab=adopt">
              Find other pets looking for a home
            </Link>
          )}
          {request.status === "pending" && (
            <div className="callout callout--warn" role="status">
              <Clock size={17} className="callout__icon" aria-hidden="true" />
              <span className="text-sm bold">
                Awaiting a response from {request.shelter}. They typically reply within 2–3 business
                days.
              </span>
            </div>
          )}
          <Link className="btn btn--quiet btn--block" to="/activity/adoptions">
            Back to all requests
          </Link>
        </div>
      </div>
    </div>
  );
}

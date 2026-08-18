import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import {
  BadgeCheck,
  CalendarDays,
  Check,
  Clock,
  Heart,
  MapPin,
  Phone,
  Search,
  Shield,
} from "lucide-react";

import { SERVICE_CATEGORIES, SERVICE_PROVIDERS } from "../../app/data";
import type { BookingRecord } from "../../app/types";
import { useAppStore } from "../store/AppStore";
import { inr } from "../store/selectors";
import { useQueryState, useQueryText } from "../hooks/useQueryState";
import { useToast } from "../hooks/useToast";
import { PageHeader, usePageTitle } from "../components/layout/PageHeader";
import { Avatar, Badge, PhotoDots, Rating, SectionHeading } from "../components/ui/Primitives";
import { Button, IconButton } from "../components/ui/Button";
import { SearchInput, TextAreaField } from "../components/ui/Field";
import { Callout, EmptyState, LiveRegion } from "../components/ui/Feedback";
import { ServiceProviderCard, ServiceProviderRow } from "../components/domain/CommerceCards";

const CATEGORY_SLUGS = SERVICE_CATEGORIES.map((c) => c.slug);
const SORTS = ["recommended", "rating", "price", "distance"] as const;
type Sort = (typeof SORTS)[number];

/* ═══ Services directory ═══════════════════════════════════════════════════ */

export function ServicesPage() {
  usePageTitle("Services");
  const [category, setCategory] = useQueryState<string>("category", "", [
    "",
    ...CATEGORY_SLUGS,
  ]);
  const [query, setQuery] = useQueryText("q");
  const [sort, setSort] = useQueryState<Sort>("sort", "recommended", SORTS);

  /**
   * Filtering, search and sort all live in the URL, so a filtered directory is
   * shareable and survives refresh/back — the thing that made the mobile
   * screen's local state feel broken on the web.
   */
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = SERVICE_PROVIDERS.filter((provider) => {
      const matchesCategory = !category || provider.categorySlug === category;
      const matchesQuery =
        !q ||
        provider.name.toLowerCase().includes(q) ||
        provider.category.toLowerCase().includes(q) ||
        provider.tagline.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });

    const priceOf = (p: (typeof SERVICE_PROVIDERS)[number]) =>
      Math.min(...p.services.map((s) => s.price));
    const distanceOf = (p: (typeof SERVICE_PROVIDERS)[number]) =>
      parseFloat(p.distance) || Number.MAX_SAFE_INTEGER;

    const sorted = [...list];
    if (sort === "rating") sorted.sort((a, b) => b.rating - a.rating);
    else if (sort === "price") sorted.sort((a, b) => priceOf(a) - priceOf(b));
    else if (sort === "distance") sorted.sort((a, b) => distanceOf(a) - distanceOf(b));
    else
      sorted.sort(
        (a, b) => Number(Boolean(b.sponsored)) - Number(Boolean(a.sponsored)) || b.rating - a.rating,
      );

    return sorted;
  }, [category, query, sort]);

  const featured = SERVICE_PROVIDERS.filter((p) => p.sponsored || p.badge === "Top Rated");
  const showBrowse = !category && !query.trim();
  const activeCategory = SERVICE_CATEGORIES.find((c) => c.slug === category);

  return (
    <div className="container">
      <PageHeader
        title="Services"
        subtitle={`${SERVICE_PROVIDERS.length} vetted providers near you`}
      />

      {/* ── Filter toolbar ── */}
      <div className="card card--pad stack" style={{ marginBottom: "var(--sp-6)" }}>
        <div className="row row--wrap" style={{ gap: "var(--sp-3)" }}>
          <div className="grow" style={{ minWidth: 240 }}>
            <SearchInput
              label="Search services"
              placeholder="Search grooming, vet, training…"
              value={query}
              onChange={setQuery}
              icon={<Search size={17} />}
              controls="services-results"
            />
          </div>

          <div className="field" style={{ minWidth: 180 }}>
            <label className="sr-only" htmlFor="services-sort">
              Sort providers
            </label>
            <select
              id="services-sort"
              className="select"
              value={sort}
              onChange={(e) => setSort(e.target.value as Sort, { replace: true })}
            >
              <option value="recommended">Recommended</option>
              <option value="rating">Highest rated</option>
              <option value="price">Lowest price</option>
              <option value="distance">Nearest</option>
            </select>
          </div>
        </div>

        <div className="chip-set" role="group" aria-label="Filter by category">
          <button
            type="button"
            className="chip"
            aria-pressed={!category}
            onClick={() => setCategory("", { replace: true })}
          >
            All
          </button>
          {SERVICE_CATEGORIES.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              className="chip"
              aria-pressed={category === cat.slug}
              onClick={() => setCategory(category === cat.slug ? "" : cat.slug, { replace: true })}
            >
              <span aria-hidden="true">{cat.emoji}</span>
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Category browse (default view only) ── */}
      {showBrowse && (
        <section className="section">
          <SectionHeading title="Browse by category" level={2} />
          <ul className="grid grid--compact">
            {SERVICE_CATEGORIES.map((cat) => (
              <li key={cat.slug}>
                <Link className="cat-tile" to={`/services?category=${cat.slug}`}>
                  <span
                    className="cat-tile__icon"
                    style={{ background: `${cat.color}1A`, border: `1.5px solid ${cat.color}33` }}
                    aria-hidden="true"
                  >
                    {cat.emoji}
                  </span>
                  <span className="cat-tile__label">{cat.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* ── Featured ── */}
      {showBrowse && featured.length > 0 && (
        <section className="section">
          <SectionHeading title="Featured providers" subtitle="Top rated and sponsored partners" />
          <ul className="grid grid--cards">
            {featured.map((provider) => (
              <li key={provider.id}>
                <ServiceProviderCard provider={provider} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* ── Results ── */}
      <section className="section" aria-labelledby="results-title">
        <SectionHeading
          title={activeCategory ? activeCategory.label : "All providers"}
          subtitle={`${filtered.length} ${filtered.length === 1 ? "provider" : "providers"} found`}
        />
        <h2 className="sr-only" id="results-title">
          Search results
        </h2>
        <LiveRegion message={`${filtered.length} providers found`} />

        {filtered.length === 0 ? (
          <EmptyState
            emoji="🔍"
            title="No providers match that search"
            body={
              query
                ? `Nothing matched “${query}”. Try a broader term, or clear the filters to see all ${SERVICE_PROVIDERS.length} providers.`
                : "No providers in this category yet. Try another category — we're adding partners every week."
            }
            action={
              <Button
                variant="primary"
                onClick={() => {
                  setQuery("");
                  setCategory("");
                }}
              >
                Clear filters
              </Button>
            }
          />
        ) : (
          <ul className="stack stack--sm" id="services-results">
            {filtered.map((provider) => (
              <li key={provider.id}>
                <ServiceProviderRow provider={provider} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

/* ═══ Provider detail ══════════════════════════════════════════════════════ */

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function ServiceDetailPage() {
  const { providerId } = useParams();
  const toast = useToast();
  const [photoIdx, setPhotoIdx] = useState(0);
  const [saved, setSaved] = useState(false);

  const provider = SERVICE_PROVIDERS.find((p) => p.id === Number(providerId));
  usePageTitle(provider ? provider.name : "Provider not found");

  if (!provider) {
    return (
      <div className="container container--narrow">
        <EmptyState
          emoji="🔍"
          title="We couldn't find that provider"
          body="They may no longer be listed. Browse all services to find another provider nearby."
          action={
            <Link className="btn btn--primary" to="/services">
              Back to services
            </Link>
          }
        />
      </div>
    );
  }

  const category = SERVICE_CATEGORIES.find((c) => c.slug === provider.categorySlug);
  const cheapest = Math.min(...provider.services.map((s) => s.price));

  return (
    <div className="container">
      <PageHeader
        title={provider.name}
        subtitle={provider.tagline}
        crumbs={[
          { label: "Services", to: "/services" },
          { label: category?.label ?? "Provider", to: `/services?category=${provider.categorySlug}` },
          { label: provider.name },
        ]}
        actions={
          <>
            <IconButton
              label={saved ? "Remove from saved providers" : "Save this provider"}
              aria-pressed={saved}
              onClick={() => {
                setSaved((s) => !s);
                toast.success(saved ? "Removed from saved" : "Saved for later");
              }}
            >
              <Heart
                size={18}
                fill={saved ? "var(--danger)" : "none"}
                color={saved ? "var(--danger)" : "currentColor"}
              />
            </IconButton>
            <a className="btn btn--secondary" href="tel:+919876543210">
              <Phone size={16} aria-hidden="true" /> Call
            </a>
            <Link className="btn btn--primary" to={`/services/${provider.id}/book`}>
              Book a session
            </Link>
          </>
        }
      />

      <div className="detail-hero">
        <div className="detail-hero__gallery">
          <div className="detail-hero__main" style={{ aspectRatio: "4 / 3" }}>
            <img src={provider.photos[photoIdx]} alt={`${provider.name}, photo ${photoIdx + 1}`} />
            <span className="media__scrim" aria-hidden="true" />
            <span className="media__topbar">
              {provider.badge && (
                <Badge tone={provider.badge === "GPID Verified" ? "solid-trust" : "overlay"}>
                  {provider.badge}
                </Badge>
              )}
              {provider.sponsored && <Badge tone="overlay">Sponsored</Badge>}
            </span>
            {provider.photos.length > 1 && (
              <span
                style={{
                  position: "absolute",
                  bottom: "var(--sp-4)",
                  left: "50%",
                  transform: "translateX(-50%)",
                }}
              >
                <PhotoDots count={provider.photos.length} index={photoIdx} onSelect={setPhotoIdx} />
              </span>
            )}
          </div>

          {provider.photos.length > 1 && (
            <div className="detail-hero__thumbs" role="tablist" aria-label="Photo gallery">
              {provider.photos.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  role="tab"
                  className="detail-hero__thumb"
                  aria-current={i === photoIdx}
                  aria-selected={i === photoIdx}
                  aria-label={`Show photo ${i + 1}`}
                  onClick={() => setPhotoIdx(i)}
                >
                  <img src={src} alt="" loading="lazy" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="stack stack--lg">
          <div className="row row--wrap" style={{ gap: "var(--sp-3)" }}>
            <Rating value={provider.rating} count={provider.reviews} showStars />
            <span className="row muted text-sm" style={{ gap: 5 }}>
              <MapPin size={14} aria-hidden="true" />
              {provider.distance}
            </span>
            <span className="row muted text-sm" style={{ gap: 5 }}>
              <Clock size={14} aria-hidden="true" />
              {provider.responseTime}
            </span>
            {provider.verified && (
              <Badge tone="trust" icon={<BadgeCheck size={11} />}>
                Verified
              </Badge>
            )}
            {provider.gpidAccepted && (
              <Badge tone="accent" icon={<Shield size={11} />}>
                GPID accepted
              </Badge>
            )}
          </div>

          <div className="grid grid--compact">
            {[
              { label: "Experience", value: `${provider.yearsExp} yrs` },
              { label: "Response", value: provider.responseTime },
              { label: "Location", value: provider.location.split(",")[0] },
              { label: "From", value: inr(cheapest) },
            ].map((item) => (
              <div className="stat" key={item.label}>
                <span className="stat__value" style={{ fontSize: "1.125rem" }}>
                  {item.value}
                </span>
                <span className="stat__label">{item.label}</span>
              </div>
            ))}
          </div>

          <section>
            <h2 className="section-label">About</h2>
            <p className="prose">{provider.about}</p>
          </section>

          <section>
            <h2 className="section-label">Availability</h2>
            <ul className="availability">
              {DAYS.map((day) => {
                const open = provider.availability.includes(day);
                return (
                  <li
                    key={day}
                    className="availability__day"
                    data-open={open}
                    title={`${day}: ${open ? "Open" : "Closed"}`}
                  >
                    <span aria-hidden="true">{day}</span>
                    <span className="sr-only">
                      {day}: {open ? "Open" : "Closed"}
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      </div>

      {/* ── Services & pricing ── */}
      <section className="section">
        <SectionHeading title="Services &amp; pricing" />
        <ul className="stack stack--sm">
          {provider.services.map((service) => (
            <li className="card card--pad row row--wrap" key={service.id}>
              <div className="grow" style={{ minWidth: 220 }}>
                <h3 className="bold">{service.name}</h3>
                <p className="muted text-sm">{service.description}</p>
                <p className="row muted text-xs" style={{ gap: 5, marginTop: 6 }}>
                  <Clock size={12} aria-hidden="true" />
                  {service.duration}
                </p>
              </div>
              <div className="row" style={{ gap: "var(--sp-4)" }}>
                <span className="price" style={{ fontSize: "1.25rem" }}>
                  {inr(service.price)}
                </span>
                <Link
                  className="btn btn--primary btn--sm"
                  to={`/services/${provider.id}/book?service=${service.id}`}
                >
                  Book
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* ── Reviews ── */}
      <section className="section">
        <SectionHeading
          title="Reviews"
          subtitle={`${provider.reviews.toLocaleString("en-IN")} reviews · ${provider.rating.toFixed(1)} average`}
        />
        <ul className="grid grid--cards">
          {provider.reviewItems.map((review, i) => (
            <li key={`${review.author}-${i}`}>
              <article className="card card--pad stack stack--sm">
                <div className="row">
                  <Avatar src={review.avatar} name={review.author} size="sm" />
                  <div className="grow">
                    <p className="bold text-sm">{review.author}</p>
                    <p className="muted text-xs">{review.time}</p>
                  </div>
                  <Rating value={review.rating} showStars />
                </div>
                <p className="muted text-sm" style={{ lineHeight: 1.7 }}>
                  {review.text}
                </p>
              </article>
            </li>
          ))}
        </ul>
      </section>

      <div className="sticky-actions">
        <a className="btn btn--secondary btn--lg" href="tel:+919876543210" aria-label="Call provider">
          <Phone size={18} aria-hidden="true" />
        </a>
        <Link className="btn btn--primary btn--lg grow" to={`/services/${provider.id}/book`}>
          Book a session · from {inr(cheapest)}
        </Link>
      </div>
    </div>
  );
}

/* ═══ Booking ══════════════════════════════════════════════════════════════ */

const SLOTS = ["9:00 AM", "10:00 AM", "11:00 AM", "12:00 PM", "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM"];
const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function ServiceBookingPage() {
  const { providerId } = useParams();
  const [params] = useSearchParams();
  const { state, dispatch } = useAppStore();
  const navigate = useNavigate();
  const toast = useToast();

  const provider = SERVICE_PROVIDERS.find((p) => p.id === Number(providerId));
  usePageTitle(provider ? `Book ${provider.name}` : "Book a session");

  const initialServiceId = Number(params.get("service")) || provider?.services[0]?.id || 0;
  const [serviceId, setServiceId] = useState(initialServiceId);
  const [dateIdx, setDateIdx] = useState(0);
  const [time, setTime] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [placing, setPlacing] = useState(false);
  const [attempted, setAttempted] = useState(false);

  /** Only the provider's open weekdays are offered — same rule as the app. */
  const availableDays = useMemo(() => {
    if (!provider) return [];
    const today = new Date();
    return Array.from({ length: 14 })
      .map((_, i) => {
        const d = new Date(today);
        d.setDate(today.getDate() + i + 1);
        return {
          date: d,
          dow: DOW[d.getDay()],
          label: `${d.getDate()} ${MONTHS[d.getMonth()]}`,
          open: provider.availability.includes(DOW[d.getDay()]),
        };
      })
      .filter((d) => d.open)
      .slice(0, 7);
  }, [provider]);

  if (!provider) {
    return (
      <div className="container container--narrow">
        <EmptyState
          emoji="🔍"
          title="We couldn't find that provider"
          body="They may no longer be listed. Browse all services to book with someone else."
          action={
            <Link className="btn btn--primary" to="/services">
              Back to services
            </Link>
          }
        />
      </div>
    );
  }

  const service = provider.services.find((s) => s.id === serviceId) ?? provider.services[0];
  const selectedDay = availableDays[dateIdx];
  const canConfirm = Boolean(service && selectedDay && time);

  const confirm = () => {
    setAttempted(true);
    if (!canConfirm || !selectedDay) {
      // Send focus to the unmet requirement so the error is reachable.
      document.querySelector<HTMLElement>(".slot")?.focus();
      return;
    }

    setPlacing(true);
    const booking: BookingRecord = {
      id: Date.now(),
      providerId: provider.id,
      providerName: provider.name,
      serviceId: service.id,
      serviceName: service.name,
      date: selectedDay.label,
      time: time!,
      price: inr(service.price),
      petName: state.petProfile.name || "Biscuit",
      status: "confirmed",
    };

    // Small delay so the pending button state is perceivable, matching the
    // app's confirmation feel.
    setTimeout(() => {
      dispatch({ type: "CONFIRM_BOOKING", booking });
      toast.success("Booking confirmed", `${service.name} on ${selectedDay.label}`);
      navigate(`/bookings/${booking.id}`, { replace: true });
    }, 600);
  };

  return (
    <div className="container">
      <PageHeader
        title="Book a session"
        subtitle={provider.name}
        crumbs={[
          { label: "Services", to: "/services" },
          { label: provider.name, to: `/services/${provider.id}` },
          { label: "Book" },
        ]}
      />

      <form
        className="form-layout"
        onSubmit={(e) => {
          e.preventDefault();
          confirm();
        }}
        noValidate
      >
        <div className="stack stack--lg">
          {/* Service */}
          <fieldset>
            <legend className="section-label">Select service</legend>
            <ul className="stack stack--sm" role="radiogroup" aria-label="Select service">
              {provider.services.map((option) => (
                <li key={option.id}>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={serviceId === option.id}
                    className="option-card"
                    onClick={() => setServiceId(option.id)}
                  >
                    <span className="grow">
                      <span className="option-card__title" style={{ display: "block" }}>
                        {option.name}
                      </span>
                      <span className="option-card__desc">{option.duration}</span>
                    </span>
                    <span className="price">{inr(option.price)}</span>
                    {serviceId === option.id && (
                      <Check size={18} className="option-card__check" aria-hidden="true" />
                    )}
                  </button>
                </li>
              ))}
            </ul>
          </fieldset>

          {/* Date */}
          <fieldset>
            <legend className="section-label">Select date</legend>
            <ul className="rail rail--bare" role="radiogroup" aria-label="Select date">
              {availableDays.map((day, i) => (
                <li key={day.label}>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={dateIdx === i}
                    className="date-pill"
                    onClick={() => {
                      setDateIdx(i);
                      setTime(null);
                    }}
                  >
                    <span className="date-pill__dow">{day.dow}</span>
                    <span className="date-pill__num">{day.date.getDate()}</span>
                    <span className="date-pill__mon">{MONTHS[day.date.getMonth()]}</span>
                  </button>
                </li>
              ))}
            </ul>
          </fieldset>

          {/* Time */}
          <fieldset>
            <legend className="section-label">Select time</legend>
            {attempted && !time && (
              <p className="field__error" role="alert" style={{ marginBottom: "var(--sp-2)" }}>
                Choose a time slot to continue
              </p>
            )}
            <ul className="slot-grid" role="radiogroup" aria-label="Select time">
              {SLOTS.map((slot) => (
                <li key={slot}>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={time === slot}
                    className="slot"
                    style={{ width: "100%" }}
                    onClick={() => setTime(slot)}
                  >
                    {slot}
                  </button>
                </li>
              ))}
            </ul>
          </fieldset>

          {/* Pet */}
          <section>
            <h2 className="section-label">Pet</h2>
            <div className="card card--pad row">
              <Avatar src={state.petProfile.photo} name={state.petProfile.name} />
              <div className="grow">
                <p className="bold">{state.petProfile.name || "Biscuit"}</p>
                <p className="muted text-sm">{state.petProfile.breed}</p>
              </div>
              <Check size={18} color="var(--trust-text)" strokeWidth={3} aria-label="Selected" />
            </div>
          </section>

          <TextAreaField
            label="Notes for the provider"
            optionalNote
            rows={3}
            placeholder="Any special instructions…"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            hint="Allergies, temperament, access instructions — anything useful."
          />
        </div>

        {/* Summary */}
        <aside className="form-layout__aside">
          <div className="card card--pad stack">
            <h2 className="section-label">Booking summary</h2>
            <dl className="dl">
              {[
                { key: "Service", val: service.name },
                { key: "Provider", val: provider.name },
                { key: "Date", val: selectedDay?.label ?? "—" },
                { key: "Time", val: time ?? "—" },
                { key: "Duration", val: service.duration },
                { key: "Pet", val: state.petProfile.name || "Biscuit" },
              ].map((row) => (
                <div className="dl__row" key={row.key}>
                  <dt className="dl__key">{row.key}</dt>
                  <dd className="dl__val">{row.val}</dd>
                </div>
              ))}
              <div className="dl__row dl__row--total">
                <dt className="dl__key bold">Total</dt>
                <dd className="dl__val">{inr(service.price)}</dd>
              </div>
            </dl>

            <Button
              type="submit"
              size="lg"
              block
              loading={placing}
              aria-disabled={!canConfirm}
            >
              {canConfirm ? "Confirm booking" : "Select a time to continue"}
            </Button>

            <p className="muted text-xs">
              Free cancellation up to 24 hours before your appointment.
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}

/* ═══ Booking confirmation ═════════════════════════════════════════════════ */

export function BookingConfirmPage() {
  const { bookingId } = useParams();
  const { state } = useAppStore();
  usePageTitle("Booking confirmed");

  const booking =
    (state.confirmedBookings ?? []).find((b) => String(b.id) === bookingId) ??
    (state.confirmedBookings ?? [])[0];
  const provider = booking
    ? SERVICE_PROVIDERS.find((p) => p.id === booking.providerId)
    : undefined;
  const category = provider
    ? SERVICE_CATEGORIES.find((c) => c.slug === provider.categorySlug)
    : undefined;

  if (!booking) {
    return (
      <div className="container container--narrow">
        <EmptyState
          icon={<CalendarDays size={30} />}
          title="No booking to show"
          body="We couldn't find that booking. All of your appointments are listed under My activity."
          action={
            <Link className="btn btn--primary" to="/activity/bookings">
              View my bookings
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="container container--narrow">
      <div className="success">
        <div className="success__mark" aria-hidden="true">
          <Check size={38} strokeWidth={3} />
        </div>

        <h1 style={{ fontSize: "var(--fs-display)" }}>Booking confirmed!</h1>
        <p className="muted" style={{ maxWidth: "44ch" }}>
          Your session with {booking.providerName} is confirmed. You'll get a reminder an hour
          before.
        </p>
      </div>

      <div className="card card--flush" style={{ marginBottom: "var(--sp-6)" }}>
        {provider && (
          <div className="media media--landscape" style={{ maxHeight: 180 }}>
            <img src={provider.photos[0]} alt="" />
            <span className="media__scrim" aria-hidden="true" />
            <span className="media__overlay row" style={{ gap: "var(--sp-2)" }}>
              {category && <span aria-hidden="true">{category.emoji}</span>}
              <span className="display" style={{ fontSize: "1.125rem" }}>
                {provider.name}
              </span>
            </span>
          </div>
        )}
        <div className="card__body">
          <dl className="dl">
            {[
              { key: "Service", val: booking.serviceName },
              { key: "Date & time", val: `${booking.date} · ${booking.time}` },
              { key: "Pet", val: booking.petName },
              { key: "Total", val: booking.price },
            ].map((row) => (
              <div className="dl__row" key={row.key}>
                <dt className="dl__key">{row.key}</dt>
                <dd className="dl__val">{row.val}</dd>
              </div>
            ))}
          </dl>
          <p className="row text-sm bold" style={{ gap: 8, marginTop: "var(--sp-4)", color: "var(--trust-text)" }}>
            <span className="live-dot live-dot--pulse" aria-hidden="true" />
            Confirmed · Ref #{String(booking.id).slice(-6)}
          </p>
        </div>
      </div>

      <div className="stack stack--sm">
        <Link className="btn btn--primary btn--lg btn--block" to="/activity/bookings">
          View my bookings
        </Link>
        <Link className="btn btn--ghost btn--block" to="/services">
          Browse more services
        </Link>
        <Link className="btn btn--quiet btn--block" to="/home">
          Back to home
        </Link>
      </div>
    </div>
  );
}

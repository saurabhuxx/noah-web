import React from "react";
import { Link } from "react-router";
import {
  CalendarDays,
  Download,
  ExternalLink,
  Heart,
  MapPin,
  Plus,
  Receipt,
  RotateCcw,
  Shield,
  Star,
  Truck,
} from "lucide-react";

import type { BookingRecord, OrderRecord } from "../../../app/types";
import type { ServiceProvider, ShopProduct } from "../../../app/data";
import { SERVICE_CATEGORIES } from "../../../app/data";
import { inr, orderLines } from "../../store/selectors";
import { Badge, Rating, StatusPill } from "../ui/Primitives";
import { Button, IconButton } from "../ui/Button";

/* ── Service provider ─────────────────────────────────────────────────────── */

export function ServiceProviderCard({ provider }: { provider: ServiceProvider }) {
  const from = Math.min(...provider.services.map((s) => s.price));
  return (
    <article className="card card--flush svc-card">
      <Link to={`/services/${provider.id}`} className="svc-card__media media media--landscape">
        <img src={provider.photos[0]} alt="" loading="lazy" />
        <span className="media__scrim" aria-hidden="true" />
        <span className="media__topbar">
          {provider.badge && (
            <Badge tone={provider.badge === "GPID Verified" ? "solid-trust" : "overlay"}>
              {provider.badge}
            </Badge>
          )}
          {provider.sponsored && <Badge tone="overlay">Sponsored</Badge>}
        </span>
        <span className="media__overlay text-xs xbold">{provider.category}</span>
      </Link>

      <div className="card__body stack stack--sm">
        <h3 className="display" style={{ fontSize: "1.0625rem" }}>
          <Link to={`/services/${provider.id}`}>{provider.name}</Link>
        </h3>
        <p className="muted text-xs clamp-2">{provider.tagline}</p>

        <div className="row row--between row--wrap" style={{ gap: "var(--sp-2)" }}>
          <Rating value={provider.rating} count={provider.reviews} />
          <span className="text-xs muted row" style={{ gap: 3 }}>
            <MapPin size={11} aria-hidden="true" />
            {provider.distance}
          </span>
        </div>

        <div className="row row--between">
          <span className="text-sm">
            <span className="muted">from </span>
            <span className="xbold">{inr(from)}</span>
          </span>
          {provider.gpidAccepted && (
            <Badge tone="trust" icon={<Shield size={10} />}>
              GPID
            </Badge>
          )}
        </div>
      </div>
    </article>
  );
}

/** Dense row used in the provider list on desktop. */
export function ServiceProviderRow({ provider }: { provider: ServiceProvider }) {
  const from = Math.min(...provider.services.map((s) => s.price));
  return (
    <Link to={`/services/${provider.id}`} className="svc-row card card--interactive">
      <span className="svc-row__thumb">
        <img src={provider.photos[0]} alt="" loading="lazy" />
      </span>
      <span className="grow stack stack--sm">
        <span className="row row--between row--wrap" style={{ gap: "var(--sp-2)" }}>
          <span className="display" style={{ fontSize: "1rem" }}>
            {provider.name}
          </span>
          {provider.gpidAccepted && (
            <Badge tone="trust" icon={<Shield size={10} />}>
              GPID
            </Badge>
          )}
        </span>
        <span className="muted text-xs">{provider.category}</span>
        <span className="row row--wrap" style={{ gap: "var(--sp-3)" }}>
          <Rating value={provider.rating} count={provider.reviews} />
          <span className="text-xs muted row" style={{ gap: 3 }}>
            <MapPin size={11} aria-hidden="true" />
            {provider.distance}
          </span>
          <span className="text-xs muted">{provider.responseTime}</span>
        </span>
      </span>
      <span className="svc-row__price">
        <span className="muted text-xs">from</span>
        <span className="price">{inr(from)}</span>
      </span>
    </Link>
  );
}

/* ── Product ──────────────────────────────────────────────────────────────── */

interface ProductCardProps {
  product: ShopProduct;
  wishlisted: boolean;
  onToggleWishlist: () => void;
  onAddToCart: () => void;
}

export function ProductCard({
  product,
  wishlisted,
  onToggleWishlist,
  onAddToCart,
}: ProductCardProps) {
  return (
    <article className="card card--flush product-card">
      <div className="product-card__media media media--square">
        <Link to={`/shop/${product.id}`} aria-label={`View ${product.name}`}>
          <img src={product.image} alt={product.name} loading="lazy" />
        </Link>
        {product.badge && (
          <span className="product-card__badge">
            <Badge tone="solid-accent">{product.badge}</Badge>
          </span>
        )}
        <span className="product-card__wish">
          <IconButton
            label={wishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
            size="sm"
            aria-pressed={wishlisted}
            onClick={onToggleWishlist}
          >
            <Heart
              size={16}
              fill={wishlisted ? "var(--danger)" : "none"}
              color={wishlisted ? "var(--danger)" : "currentColor"}
            />
          </IconButton>
        </span>
        {!product.inStock && <span className="product-card__oos">Out of stock</span>}
      </div>

      <div className="card__body stack stack--sm">
        <p className="muted text-xs bold">{product.brand}</p>
        <h3 className="text-sm bold clamp-2">
          <Link to={`/shop/${product.id}`}>{product.name}</Link>
        </h3>
        <Rating value={product.rating} count={product.reviews} />
        <div className="row row--between">
          <span className="row row--baseline" style={{ gap: "var(--sp-2)" }}>
            <span className="price" style={{ fontSize: "1.125rem" }}>
              {inr(product.price)}
            </span>
            {product.originalPrice && (
              <span className="strike text-xs">{inr(product.originalPrice)}</span>
            )}
          </span>
          <IconButton
            label={`Add ${product.name} to cart`}
            size="sm"
            onClick={onAddToCart}
            disabled={!product.inStock}
            style={{ background: "var(--accent-soft)", color: "var(--accent-text)" }}
          >
            <Plus size={16} strokeWidth={2.5} />
          </IconButton>
        </div>
      </div>
    </article>
  );
}

/* ── Booking ──────────────────────────────────────────────────────────────── */

export function BookingCard({ booking }: { booking: BookingRecord }) {
  const emoji =
    SERVICE_CATEGORIES.find((c) => booking.serviceName.toLowerCase().includes(c.slug))?.emoji ??
    "🐾";
  const isUpcoming = booking.status === "confirmed";
  const isCancelled = booking.status === "cancelled";

  return (
    <article className="card record-card" data-upcoming={isUpcoming}>
      <div className="record-card__main">
        <span className="record-card__icon" aria-hidden="true">
          {emoji}
        </span>
        <div className="grow stack stack--sm">
          <div className="row row--between row--top" style={{ gap: "var(--sp-3)" }}>
            <h3 className="text-sm bold">{booking.serviceName}</h3>
            <span className="xbold">{booking.price}</span>
          </div>
          <p className="muted text-xs">{booking.providerName}</p>
          <p className="muted text-xs">
            {booking.date} · {booking.time} · {booking.petName}
          </p>
          <StatusPill status={booking.status} />
        </div>
      </div>

      <div className="card__footer">
        {isUpcoming && (
          <Link className="btn btn--primary btn--sm btn--pill" to={`/services/${booking.providerId}`}>
            <ExternalLink size={13} aria-hidden="true" /> View details
          </Link>
        )}
        {!isCancelled && (
          <Link
            className="btn btn--secondary btn--sm btn--pill"
            to={`/services/${booking.providerId}/book?service=${booking.serviceId}`}
          >
            <RotateCcw size={13} aria-hidden="true" /> Rebook
          </Link>
        )}
        {booking.status === "completed" && (
          <Button variant="secondary" size="sm" pill icon={<Star size={13} />}>
            Rate &amp; review
          </Button>
        )}
        <Button variant="quiet" size="sm" pill icon={<Receipt size={13} />}>
          Receipt
        </Button>
      </div>
    </article>
  );
}

/* ── Order ────────────────────────────────────────────────────────────────── */

export function OrderCard({
  order,
  status,
  onBuyAgain,
}: {
  order: OrderRecord;
  status: "in-transit" | "delivered";
  onBuyAgain: () => void;
}) {
  const lines = orderLines(order.items);
  const first = lines[0]?.product;

  return (
    <article className="card record-card">
      <div className="record-card__main">
        {first && (
          <span className="record-card__thumb">
            <img src={first.image} alt="" loading="lazy" />
          </span>
        )}
        <div className="grow stack stack--sm">
          <div className="row row--between row--top" style={{ gap: "var(--sp-3)" }}>
            <h3 className="text-sm bold clamp-2">
              {lines.length === 1 ? first?.name : `${first?.name} +${lines.length - 1} more`}
            </h3>
            <span className="xbold">{inr(order.total)}</span>
          </div>
          <p className="muted text-xs">
            {new Date(order.date).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
            <span aria-hidden="true"> · </span>
            <span className="sr-only">Order number </span>#{String(order.id).slice(-6)}
          </p>
          <StatusPill status={status} />
        </div>
      </div>

      <div className="card__footer">
        {status === "in-transit" && (
          <Button variant="primary" size="sm" pill icon={<Truck size={13} />}>
            Track order
          </Button>
        )}
        <Button variant="secondary" size="sm" pill icon={<RotateCcw size={13} />} onClick={onBuyAgain}>
          Buy again
        </Button>
        {status === "delivered" && (
          <Button variant="secondary" size="sm" pill icon={<Star size={13} />}>
            Rate &amp; review
          </Button>
        )}
        <Button variant="quiet" size="sm" pill icon={<Download size={13} />}>
          Invoice
        </Button>
      </div>
    </article>
  );
}

/* ── Event ────────────────────────────────────────────────────────────────── */

export function EventCard({
  event,
}: {
  event: { id: number; name: string; date: string; location: string; image: string; attendees: number; price: string };
}) {
  const [weekday, day] = event.date.split(", ");
  return (
    <article className="card card--flush event-card">
      <div className="event-card__media media media--landscape">
        <img src={event.image} alt="" loading="lazy" />
        <span className="media__scrim" aria-hidden="true" />
        <span className="event-card__date">
          <span className="event-card__weekday">{weekday?.toUpperCase()}</span>
          <span className="event-card__day">{day}</span>
        </span>
        <span className="event-card__price">
          <Badge tone={event.price === "Free" ? "solid-trust" : "overlay"}>{event.price}</Badge>
        </span>
      </div>
      <div className="card__body stack stack--sm">
        <h3 className="text-sm bold clamp-2">{event.name}</h3>
        <div className="row row--between muted text-xs" style={{ gap: "var(--sp-2)" }}>
          <span className="row truncate" style={{ gap: 4 }}>
            <MapPin size={11} aria-hidden="true" />
            <span className="truncate">{event.location}</span>
          </span>
          <span style={{ flexShrink: 0 }}>{event.attendees} going</span>
        </div>
        <Button variant="secondary" size="sm" block icon={<CalendarDays size={14} />}>
          I'm interested
        </Button>
      </div>
    </article>
  );
}

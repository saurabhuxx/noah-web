import React from "react";
import { Link } from "react-router";
import { Check, Clock, MapPin, PawPrint, Zap } from "lucide-react";

import type { DiscoverPet, RequestStatus } from "../../../app/types";
import { Badge } from "../ui/Primitives";
import { Button } from "../ui/Button";
import { cx } from "../ui/cx";

/* ── Small round portrait used in the "Nearby" gallery rail ───────────────── */

export function PetPortrait({ pet }: { pet: DiscoverPet }) {
  return (
    <Link
      to={`/pets/${pet.id}`}
      className="pet-portrait"
      aria-label={`${pet.name}, ${pet.breed}, ${pet.distance} away`}
    >
      <span className="pet-portrait__frame">
        <img src={pet.photos[0]} alt="" loading="lazy" />
        <span className="pet-portrait__dot" aria-hidden="true" />
      </span>
      <span className="pet-portrait__name">{pet.name}</span>
      <span className="pet-portrait__meta">{pet.distance}</span>
    </Link>
  );
}

/* ── Standard pet card for grids ──────────────────────────────────────────── */

interface PetCardProps {
  pet: DiscoverPet;
  requestStatus: RequestStatus | null;
  isMatched: boolean;
  onSendRequest?: () => void;
}

export function PetCard({ pet, requestStatus, isMatched, onSendRequest }: PetCardProps) {
  return (
    <article className="pet-card card card--flush">
      <Link to={`/pets/${pet.id}`} className="pet-card__media media media--portrait">
        <img src={pet.photos[0]} alt={`${pet.name}, a ${pet.breed}`} loading="lazy" />
        <span className="media__scrim" aria-hidden="true" />

        <span className="media__topbar">
          <Badge tone="overlay" icon={<Zap size={11} fill="var(--n-amber)" color="var(--n-amber)" />}>
            {pet.compatibility}% match
          </Badge>
          {isMatched ? (
            <Badge tone="solid-trust" icon={<Check size={11} strokeWidth={3} />}>
              Matched
            </Badge>
          ) : requestStatus === "pending" ? (
            <Badge tone="warn" icon={<Clock size={11} />}>
              Request sent
            </Badge>
          ) : null}
        </span>

        <span className="media__overlay">
          <span className="pet-card__name">
            {pet.name}
            <span className="pet-card__age">{pet.age}</span>
          </span>
          <span className="pet-card__meta">
            {pet.breed}
            <span aria-hidden="true"> · </span>
            <MapPin size={11} aria-hidden="true" />
            {pet.distance}
          </span>
          <span className="pet-card__tags">
            {pet.personality.slice(0, 3).map((trait) => (
              <span key={trait} className="pet-card__tag">
                {trait}
              </span>
            ))}
          </span>
        </span>
      </Link>

      {onSendRequest && (
        <div className="pet-card__actions">
          {isMatched ? (
            <Button variant="trust" size="sm" block icon={<Check size={15} />} disabled>
              Matched
            </Button>
          ) : requestStatus === "pending" ? (
            <Button variant="secondary" size="sm" block icon={<Clock size={15} />} disabled>
              Request pending
            </Button>
          ) : (
            <Button
              variant="primary"
              size="sm"
              block
              icon={<PawPrint size={15} fill="currentColor" strokeWidth={1.5} />}
              onClick={onSendRequest}
            >
              Send a paw
            </Button>
          )}
        </div>
      )}
    </article>
  );
}

/* ── Editorial "best match" hero ──────────────────────────────────────────── */

export function FeaturedMatchCard({
  pet,
  onConnect,
  requestStatus,
  isMatched,
}: {
  pet: DiscoverPet;
  onConnect: () => void;
  requestStatus: RequestStatus | null;
  isMatched: boolean;
}) {
  return (
    <article className="feature-match">
      <Link
        to={`/pets/${pet.id}`}
        className="feature-match__media"
        aria-label={`View ${pet.name}'s profile`}
      >
        <img src={pet.photos[0]} alt={`${pet.name}, a ${pet.breed}`} loading="lazy" />
        <span className="media__scrim media__scrim--strong" aria-hidden="true" />
      </Link>

      <div className="feature-match__body">
        <div className="row row--wrap" style={{ gap: "var(--sp-2)" }}>
          <Badge tone="solid-trust" icon={<Zap size={11} fill="currentColor" />}>
            {pet.compatibility}% match
          </Badge>
          {pet.interests[0] && <Badge tone="neutral">Both love {pet.interests[0]}</Badge>}
        </div>

        <h3 className="feature-match__name">
          <Link to={`/pets/${pet.id}`}>{pet.name}</Link>
        </h3>
        <p className="muted text-sm">
          {pet.breed} · {pet.age} · {pet.distance}
        </p>
        <p className="clamp-3 muted text-sm feature-match__bio">{pet.bio}</p>

        <div className="chip-set">
          {pet.personality.map((trait) => (
            <Badge key={trait} tone="neutral">
              {trait}
            </Badge>
          ))}
        </div>

        <div className="row row--wrap feature-match__actions">
          {isMatched ? (
            <Button variant="trust" icon={<Check size={16} />} disabled>
              Matched
            </Button>
          ) : requestStatus === "pending" ? (
            <Button variant="secondary" icon={<Clock size={16} />} disabled>
              Request pending
            </Button>
          ) : (
            <Button
              variant="primary"
              icon={<PawPrint size={16} fill="currentColor" strokeWidth={1.5} />}
              onClick={onConnect}
            >
              Connect with {pet.name}
            </Button>
          )}
          <Link className="btn btn--ghost" to={`/pets/${pet.id}`}>
            View profile
          </Link>
        </div>
      </div>
    </article>
  );
}

/* ── Compact horizontal row (secondary match, search results) ─────────────── */

export function PetRow({
  pet,
  trailing,
}: {
  pet: DiscoverPet;
  trailing?: React.ReactNode;
}) {
  return (
    <Link to={`/pets/${pet.id}`} className="pet-row card card--interactive">
      <span className="pet-row__thumb">
        <img src={pet.photos[0]} alt="" loading="lazy" />
      </span>
      <span className="grow">
        <span className="row" style={{ gap: "var(--sp-2)" }}>
          <span className="display" style={{ fontSize: "1.0625rem" }}>
            {pet.name}
          </span>
          <Badge tone="trust" icon={<Zap size={10} fill="currentColor" />}>
            {pet.compatibility}%
          </Badge>
        </span>
        <span className="muted text-sm truncate" style={{ display: "block" }}>
          {pet.breed} · {pet.distance}
        </span>
        <span className="chip-set" style={{ marginTop: "var(--sp-2)" }}>
          {pet.personality.slice(0, 2).map((trait) => (
            <Badge key={trait} tone="accent">
              {trait}
            </Badge>
          ))}
        </span>
      </span>
      {trailing}
    </Link>
  );
}

/* ── Adoption story cards ─────────────────────────────────────────────────── */

interface AdoptableLike {
  id: number;
  name: string;
  breed: string;
  age: string;
  shelter: string;
  image: string;
  story: string;
  daysWaiting: number;
  location: string;
  urgent?: boolean;
}

export function AdoptionHeroCard({ pet }: { pet: AdoptableLike }) {
  return (
    <article className="adopt-hero">
      <div className="adopt-hero__media">
        <img src={pet.image} alt={`${pet.name}, a ${pet.breed} looking for a home`} loading="lazy" />
        <span className="media__scrim media__scrim--strong" aria-hidden="true" />
        <span className="media__topbar">
          {pet.urgent ? (
            <Badge tone="solid-danger">URGENT · NEEDS A HOME</Badge>
          ) : (
            <span />
          )}
          <Badge tone="overlay" icon={<Clock size={11} />}>
            Day {pet.daysWaiting}
          </Badge>
        </span>
      </div>

      <div className="adopt-hero__body">
        <p className="quote clamp-3 adopt-hero__story">“{pet.story}”</p>
        <h3 className="adopt-hero__name">
          {pet.name}
          <span className="muted text-sm" style={{ fontFamily: "var(--font-body)", fontWeight: 400 }}>
            {" "}
            {pet.breed} · {pet.age}
          </span>
        </h3>
        <p className="text-xs adopt-hero__shelter">
          {pet.shelter} · {pet.location}
        </p>
        <Link className="btn btn--danger btn--block" to={`/adopt/${pet.id}/request`}>
          Send adoption request
        </Link>
      </div>
    </article>
  );
}

export function AdoptionStoryCard({ pet }: { pet: AdoptableLike }) {
  return (
    <Link to={`/adopt/${pet.id}/request`} className="adopt-row card card--interactive">
      <span className="adopt-row__thumb">
        <img src={pet.image} alt="" loading="lazy" />
        {pet.urgent && (
          <span className="adopt-row__urgent">
            <Badge tone="solid-danger">URGENT</Badge>
          </span>
        )}
      </span>
      <span className="grow stack stack--sm">
        <span className="row row--between">
          <span className="display" style={{ fontSize: "1.0625rem" }}>
            {pet.name}
          </span>
          <span className="text-2xs xbold" style={{ color: "var(--danger-text)" }}>
            Day {pet.daysWaiting}
          </span>
        </span>
        <span className="muted text-xs">
          {pet.breed} · {pet.age}
        </span>
        <span className="clamp-2 text-xs" style={{ lineHeight: 1.6 }}>
          {pet.story}
        </span>
        <span className="row row--between text-xs">
          <span className="muted truncate">{pet.shelter}</span>
          <span className="xbold" style={{ color: "var(--danger-text)" }}>
            Adopt me →
          </span>
        </span>
      </span>
    </Link>
  );
}

/* ── Compatibility meter ──────────────────────────────────────────────────── */

export function CompatibilityMeter({ pet, myPetName }: { pet: DiscoverPet; myPetName: string }) {
  return (
    <div className={cx("card", "card--pad", "compat")}>
      <div className="row row--between" style={{ marginBottom: "var(--sp-2)" }}>
        <span className="row" style={{ gap: "var(--sp-2)" }}>
          <Zap size={15} fill="var(--n-amber)" color="var(--n-amber)" aria-hidden="true" />
          <span className="text-sm bold">Compatibility with {myPetName}</span>
        </span>
        <span className="display" style={{ fontSize: "1.25rem", color: "var(--accent-text)" }}>
          {pet.compatibility}%
        </span>
      </div>
      <div
        className="progress progress--thin"
        role="progressbar"
        aria-valuenow={pet.compatibility}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Compatibility between ${myPetName} and ${pet.name}`}
      >
        <div className="progress__bar" style={{ width: `${pet.compatibility}%` }} />
      </div>
    </div>
  );
}

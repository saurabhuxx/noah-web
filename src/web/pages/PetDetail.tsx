import React, { useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router";
import {
  Check,
  Clock,
  Heart,
  Lock,
  MapPin,
  MessageCircle,
  PawPrint,
  Shield,
} from "lucide-react";

import { AUTO_ACCEPT_IDS } from "../../app/data";
import { useAppStore } from "../store/AppStore";
import { findPet } from "../store/selectors";
import { PageHeader, usePageTitle } from "../components/layout/PageHeader";
import {
  Badge,
  DetailTile,
  PhotoDots,
  SectionHeading,
  TabPanel,
  Tabs,
} from "../components/ui/Primitives";
import { Button } from "../components/ui/Button";
import { Callout, EmptyState } from "../components/ui/Feedback";
import { CompatibilityMeter } from "../components/domain/PetCards";
import { useToast } from "../hooks/useToast";
import { cx } from "../components/ui/cx";

const ACTIVITY_EMOJI = ["🏃", "🏖️", "🎯", "🎓"];

export function PetDetailPage() {
  const { petId } = useParams();
  const { state, dispatch } = useAppStore();
  const toast = useToast();
  const [photoIdx, setPhotoIdx] = useState(0);
  const [tab, setTab] = useState<"profile" | "posts">("profile");

  const id = Number(petId);
  const pet = Number.isFinite(id) ? findPet(id) : undefined;

  usePageTitle(pet ? pet.name : "Pet not found");

  if (!pet) {
    return (
      <div className="container container--narrow">
        <EmptyState
          emoji="🐾"
          title="We couldn't find that pet"
          body="This profile may have been removed, or the link may be out of date. Browse Discover to find pets near you."
          action={
            <Link className="btn btn--primary" to="/discover">
              Back to Discover
            </Link>
          }
        />
      </div>
    );
  }

  const isMatched = state.matches.has(pet.id);
  const requestStatus = state.sentRequests.get(pet.id) ?? null;
  const myPetName = state.petProfile.name || "your pet";

  const sendRequest = () => {
    dispatch({ type: "SEND_REQUEST", id: pet.id });
    toast.success(`Paw sent to ${pet.name}`, "You'll be notified if they paw you back.");
    if (AUTO_ACCEPT_IDS.has(pet.id)) {
      setTimeout(() => dispatch({ type: "REQUEST_ACCEPTED", id: pet.id }), 1800);
    }
  };

  return (
    <div className="container">
      <PageHeader
        title={pet.name}
        subtitle={`${pet.breed} · ${pet.age} · ${pet.gender}`}
        crumbs={[
          { label: "Discover", to: "/discover" },
          { label: pet.name },
        ]}
        actions={
          isMatched ? (
            <Link className="btn btn--trust" to={`/messages/${pet.id}`}>
              <MessageCircle size={16} aria-hidden="true" /> Open chat
            </Link>
          ) : requestStatus === "pending" ? (
            <Button variant="secondary" icon={<Clock size={16} />} disabled>
              Request pending
            </Button>
          ) : (
            <Button
              icon={<PawPrint size={16} fill="currentColor" strokeWidth={1.5} />}
              onClick={sendRequest}
            >
              Send a paw to {pet.name}
            </Button>
          )
        }
      />

      <div className="detail-hero">
        {/* ── Gallery ── */}
        <div className="detail-hero__gallery">
          <div className="detail-hero__main">
            <img src={pet.photos[photoIdx]} alt={`${pet.name}, photo ${photoIdx + 1}`} />
            <span className="media__scrim" aria-hidden="true" />

            <span className="media__topbar">
              <Badge tone="overlay">{pet.compatibility}% match</Badge>
              {isMatched ? (
                <Badge tone="solid-trust" icon={<Check size={11} strokeWidth={3} />}>
                  Matched
                </Badge>
              ) : requestStatus === "pending" ? (
                <Badge tone="warn" icon={<Clock size={11} />}>
                  Request pending
                </Badge>
              ) : null}
            </span>

            {pet.photos.length > 1 && (
              <span
                style={{
                  position: "absolute",
                  bottom: "var(--sp-4)",
                  left: "50%",
                  transform: "translateX(-50%)",
                }}
              >
                <PhotoDots count={pet.photos.length} index={photoIdx} onSelect={setPhotoIdx} />
              </span>
            )}
          </div>

          {pet.photos.length > 1 && (
            <div className="detail-hero__thumbs" role="tablist" aria-label="Photo gallery">
              {pet.photos.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  role="tab"
                  className="detail-hero__thumb"
                  aria-current={i === photoIdx}
                  aria-selected={i === photoIdx}
                  aria-label={`Show photo ${i + 1} of ${pet.photos.length}`}
                  onClick={() => setPhotoIdx(i)}
                >
                  <img src={src} alt="" loading="lazy" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ── Details ── */}
        <div className="stack stack--lg">
          <CompatibilityMeter pet={pet} myPetName={myPetName} />

          <Tabs
            idPrefix="pet"
            label={`${pet.name}'s details`}
            value={tab}
            onChange={setTab}
            items={[
              { id: "profile", label: "Profile" },
              { id: "posts", label: "Posts", count: pet.posts.length },
            ]}
          />

          <TabPanel id="profile" value={tab} idPrefix="pet">
            <div className="stack stack--lg">
              <section>
                <h2 className="section-label">About {pet.name}</h2>
                <p className="prose">{pet.bio}</p>
              </section>

              <section>
                <h2 className="section-label">Personality</h2>
                <div className="chip-set">
                  {pet.personality.map((trait) => (
                    <Badge key={trait} tone="trust">
                      {trait}
                    </Badge>
                  ))}
                </div>
              </section>

              <section>
                <h2 className="section-label">Interests</h2>
                <div className="chip-set">
                  {pet.interests.map((interest) => (
                    <Badge key={interest} tone="accent">
                      🐾 {interest}
                    </Badge>
                  ))}
                </div>
              </section>

              <section>
                <h2 className="section-label">Favourite activities</h2>
                <ul className="stack stack--sm">
                  {pet.activities.map((activity, i) => (
                    <li className="card card--pad row" key={activity}>
                      <span
                        aria-hidden="true"
                        style={{
                          display: "grid",
                          placeItems: "center",
                          width: 34,
                          height: 34,
                          borderRadius: "50%",
                          background: "var(--accent-soft)",
                          flex: "0 0 auto",
                        }}
                      >
                        {ACTIVITY_EMOJI[i % ACTIVITY_EMOJI.length]}
                      </span>
                      <span className="text-sm bold">{activity}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section>
                <h2 className="section-label">Health &amp; details</h2>
                <div className="grid grid--2">
                  <DetailTile
                    icon="💉"
                    label="Vaccinated"
                    value={pet.vaccinated ? "Up to date" : "Unknown"}
                    accent={pet.vaccinated ? "var(--trust-text)" : undefined}
                  />
                  <DetailTile icon="⚖️" label="Weight" value={pet.weight} />
                  <DetailTile icon="🏷️" label="Gender" value={pet.gender} />
                  <DetailTile icon="📍" label="Location" value={pet.location} />
                  <DetailTile
                    icon="🎯"
                    label="Looking for"
                    value={pet.lookingFor}
                    accent="var(--accent-text)"
                  />
                  <DetailTile icon="📏" label="Distance" value={pet.distance} />
                </div>
              </section>

              {pet.adoptionAvailable && (
                <section className="card card--pad stack" style={{ borderColor: "var(--trust)" }}>
                  <div className="row row--wrap" style={{ gap: "var(--sp-2)" }}>
                    <span className="live-dot" aria-hidden="true" />
                    <span
                      className="text-2xs xbold"
                      style={{ color: "var(--trust-text)", letterSpacing: "0.08em", textTransform: "uppercase" }}
                    >
                      Available for adoption
                    </span>
                    {pet.daysWaiting && (
                      <span className="text-xs xbold" style={{ marginLeft: "auto", color: "var(--danger-text)" }}>
                        Day {pet.daysWaiting}
                      </span>
                    )}
                  </div>
                  {pet.adoptionStory && <p className="quote text-sm">“{pet.adoptionStory}”</p>}
                  {pet.shelter && (
                    <p className="row muted text-sm" style={{ gap: 6 }}>
                      <Shield size={13} aria-hidden="true" />
                      {pet.shelter}
                    </p>
                  )}
                  <Link className="btn btn--trust" to={`/adopt/${pet.id}/request`}>
                    <Heart size={16} fill="currentColor" aria-hidden="true" /> Send adoption request
                  </Link>
                </section>
              )}

              {pet.services.length > 0 && (
                <section>
                  <h2 className="section-label">Services offered</h2>
                  <div className="chip-set">
                    {pet.services.map((service) => (
                      <Badge key={service} tone="trust">
                        ✦ {service}
                      </Badge>
                    ))}
                  </div>
                </section>
              )}

              {/* Owner details stay minimal and stay locked until a match —
                  the app's privacy rule, preserved verbatim. */}
              <section className="card card--pad">
                <h2 className="section-label">Owner</h2>
                <div className="row row--between row--wrap" style={{ gap: "var(--sp-3)" }}>
                  <div className="row" style={{ gap: "var(--sp-2)" }}>
                    <span className="bold">{pet.owner.name}</span>
                    {pet.owner.verified && (
                      <Shield size={14} color="var(--trust-text)" strokeWidth={2.5} aria-label="Verified owner" />
                    )}
                    <span className="muted text-sm">· {pet.owner.city}</span>
                  </div>
                  {isMatched ? (
                    <span className="row text-sm bold" style={{ gap: 6, color: "var(--trust-text)" }}>
                      <span className="live-dot" aria-hidden="true" />
                      Responds {pet.owner.responseRate}
                    </span>
                  ) : (
                    <Badge tone="neutral" icon={<Lock size={11} />}>
                      Match to see more
                    </Badge>
                  )}
                </div>
              </section>
            </div>
          </TabPanel>

          <TabPanel id="posts" value={tab} idPrefix="pet">
            {pet.posts.length === 0 ? (
              <EmptyState
                emoji="📷"
                title={`${pet.name} hasn't posted yet`}
                body="When their owner shares photos and moments, they'll show up here."
              />
            ) : (
              <ul className="grid grid--gallery">
                {pet.posts.map((post) => (
                  <li key={post.id}>
                    <figure className="card card--flush">
                      <div className="media media--square">
                        <img src={post.image} alt={post.caption} loading="lazy" />
                      </div>
                      <figcaption className="card__body">
                        <p className="text-sm clamp-2">{post.caption}</p>
                        <p className="row muted text-xs" style={{ gap: 5, marginTop: 6 }}>
                          <Heart size={12} fill="var(--danger)" color="var(--danger-text)" aria-hidden="true" />
                          {post.likes} likes · {post.time}
                        </p>
                      </figcaption>
                    </figure>
                  </li>
                ))}
              </ul>
            )}
          </TabPanel>
        </div>
      </div>

      {/* ── Sticky action bar (primarily for mobile) ── */}
      <div className="sticky-actions">
        {isMatched ? (
          <Link className="btn btn--trust btn--lg btn--block" to={`/messages/${pet.id}`}>
            <MessageCircle size={18} aria-hidden="true" /> Message {pet.name}'s owner
          </Link>
        ) : requestStatus === "pending" ? (
          <Callout tone="warn" icon={<Clock size={16} />}>
            <span className="text-sm bold">
              Match request sent — waiting for {pet.name}'s owner to respond.
            </span>
          </Callout>
        ) : (
          <>
            <Link className="btn btn--secondary btn--lg" to="/discover">
              Skip
            </Link>
            <Button
              size="lg"
              className="grow"
              icon={<PawPrint size={18} fill="currentColor" strokeWidth={1.5} />}
              onClick={sendRequest}
            >
              Send a paw to {pet.name}
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

/* ═══ Match celebration ════════════════════════════════════════════════════ */

export function MatchCelebrationPage() {
  const { petId } = useParams();
  const { state, dispatch } = useAppStore();
  const navigate = useNavigate();

  const id = Number(petId);
  const pet = Number.isFinite(id) ? findPet(id) : undefined;
  const myPet = state.petProfile;

  usePageTitle(pet ? `It's a match with ${pet.name}` : "Match");

  if (!pet) return <Navigate to="/discover" replace />;

  /* Clear the reducer's celebration flag on leave so the shell's
     screen-watcher doesn't bounce the user back here. */
  const leave = (to: string) => {
    dispatch({ type: "NAV", screen: "home", extra: { celebrationPetId: null } });
    navigate(to);
  };

  return (
    <div className="container container--medium">
      <section className="celebrate">
        <div className="celebrate__paws" aria-hidden="true">
          {Array.from({ length: 36 }).map((_, i) => (
            <span key={i} style={{ animationDelay: `${(i % 5) * 0.3}s` }}>
              🐾
            </span>
          ))}
        </div>

        <div className="celebrate__pair">
          <span className="celebrate__face">
            <img src={myPet.photo} alt={myPet.name} />
          </span>
          <span className="celebrate__spark" aria-hidden="true">
            <PawPrint size={20} fill="currentColor" />
          </span>
          <span className="celebrate__face">
            <img src={pet.photos[0]} alt={pet.name} />
          </span>
        </div>

        <div>
          <p
            className="text-sm xbold"
            style={{ color: "var(--accent-text)", letterSpacing: "0.1em", textTransform: "uppercase" }}
          >
            It's a match! 🎉
          </p>
          <h1 className="celebrate__title" style={{ marginTop: "var(--sp-3)" }}>
            {myPet.name} &amp; {pet.name} like each other!
          </h1>
          <p style={{ color: "rgba(236,239,226,0.65)", marginTop: "var(--sp-3)", maxWidth: "44ch" }}>
            Chat is now unlocked. Start a conversation and plan your first meetup.
          </p>
        </div>

        <div className="celebrate__actions">
          <Button variant="danger" size="lg" onClick={() => leave(`/messages/${pet.id}`)}>
            <MessageCircle size={18} aria-hidden="true" /> Send a message
          </Button>
          <Button variant="ghost" size="lg" onClick={() => leave("/messages?tab=chats")}>
            View all chats
          </Button>
        </div>
      </section>
    </div>
  );
}

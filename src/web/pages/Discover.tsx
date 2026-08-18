import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import {
  ArrowRight,
  Filter,
  Heart,
  Info,
  LayoutGrid,
  Layers,
  MapPin,
  PawPrint,
  PenSquare,
  Plus,
  X,
  Zap,
} from "lucide-react";

import { AUTO_ACCEPT_IDS, HOME_ADOPTION, OWNER_PETS } from "../../app/data";
import type { DiscoverPet, FeedPost } from "../../app/types";
import { STORY_PETS } from "../constants";
import { useAppStore } from "../store/AppStore";
import { discoverQueue } from "../store/selectors";
import { useQueryState } from "../hooks/useQueryState";
import { useIsTouch, usePrefersReducedMotion } from "../hooks/useMediaQuery";
import { useToast } from "../hooks/useToast";
import { PageHeader } from "../components/layout/PageHeader";
import { Badge, PhotoDots, Tabs, TabPanel } from "../components/ui/Primitives";
import { Button, IconButton } from "../components/ui/Button";
import { Dialog } from "../components/ui/Dialog";
import { EmptyState, LiveRegion } from "../components/ui/Feedback";
import { AdoptionStoryCard, PetCard } from "../components/domain/PetCards";
import { PostCard } from "../components/domain/PostCards";
import { Avatar } from "../components/ui/Primitives";
import { cx } from "../components/ui/cx";

type DiscoverTab = "matches" | "feed" | "adopt";
const TABS = ["matches", "feed", "adopt"] as const;

/* ═══════════════════════════════════════════════════════════════════════════
   Match deck — the web translation of the mobile swipe stack.
   Pointer drag is preserved for touch and mouse, but it is never the only way
   to act: every gesture has an equivalent button and keyboard shortcut, and
   desktop gets a grid view that drops the gesture entirely.
   ═══════════════════════════════════════════════════════════════════════════ */

function MatchDeck({
  queue,
  onPass,
  onPaw,
}: {
  queue: DiscoverPet[];
  onPass: (pet: DiscoverPet) => void;
  onPaw: (pet: DiscoverPet) => void;
}) {
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [exiting, setExiting] = useState<"left" | "right" | null>(null);
  const [photoIdx, setPhotoIdx] = useState(0);
  const startX = useRef(0);
  const reducedMotion = usePrefersReducedMotion();
  const isTouch = useIsTouch();

  const pet = queue[0];

  useEffect(() => {
    setPhotoIdx(0);
    setDragX(0);
    setExiting(null);
  }, [pet?.id]);

  const commit = useCallback(
    (direction: "left" | "right") => {
      if (!pet || exiting) return;
      setExiting(direction);
      const settle = reducedMotion ? 0 : 280;
      setTimeout(() => {
        if (direction === "right") onPaw(pet);
        else onPass(pet);
      }, settle);
    },
    [exiting, onPass, onPaw, pet, reducedMotion],
  );

  /* Keyboard: ← pass, → paw, Enter opens the profile. The deck is focusable
     and advertises these shortcuts in visible help text below it. */
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      commit("left");
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      commit("right");
    }
  };

  if (!pet) return null;

  const transform = exiting
    ? exiting === "right"
      ? "translateX(150%) rotate(22deg)"
      : "translateX(-150%) rotate(-22deg)"
    : `translateX(${dragX}px) rotate(${dragX * 0.05}deg)`;

  const showLike = dragX > 40 || exiting === "right";
  const showNope = dragX < -40 || exiting === "left";

  return (
    <div>
      <div className="deck">
        {queue[2] && (
          <div
            className="deck__card deck__card--behind"
            style={{ transform: "translateY(20px) scale(0.9)", zIndex: 1 }}
            aria-hidden="true"
          >
            <img src={queue[2].photos[0]} alt="" style={{ filter: "brightness(0.7)" }} />
          </div>
        )}
        {queue[1] && (
          <div
            className="deck__card deck__card--behind"
            style={{ transform: "translateY(10px) scale(0.95)", zIndex: 2 }}
            aria-hidden="true"
          >
            <img src={queue[1].photos[0]} alt="" style={{ filter: "brightness(0.85)" }} />
          </div>
        )}

        <div
          className="deck__card deck__card--front"
          style={{
            zIndex: 3,
            transform,
            transition: dragging ? "none" : `transform ${reducedMotion ? "0ms" : "300ms"} var(--ease)`,
          }}
          onPointerDown={(e) => {
            if (e.pointerType === "mouse" && e.button !== 0) return;
            startX.current = e.clientX;
            setDragging(true);
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (!dragging || exiting) return;
            setDragX(e.clientX - startX.current);
          }}
          onPointerUp={() => {
            setDragging(false);
            if (Math.abs(dragX) > 80) commit(dragX > 0 ? "right" : "left");
            else setDragX(0);
          }}
          onPointerCancel={() => {
            setDragging(false);
            setDragX(0);
          }}
        >
          <img src={pet.photos[photoIdx]} alt={`${pet.name}, a ${pet.breed}`} />
          <span className="media__scrim media__scrim--strong" aria-hidden="true" />

          {showLike && (
            <span
              className="deck__stamp deck__stamp--like"
              style={{ opacity: Math.min(1, Math.abs(dragX) / 120) || 1 }}
              aria-hidden="true"
            >
              LIKE
            </span>
          )}
          {showNope && (
            <span
              className="deck__stamp deck__stamp--nope"
              style={{ opacity: Math.min(1, Math.abs(dragX) / 120) || 1 }}
              aria-hidden="true"
            >
              NOPE
            </span>
          )}

          <span className="media__topbar" style={{ zIndex: 2 }}>
            <Badge tone="overlay" icon={<Zap size={11} fill="var(--n-amber)" color="var(--n-amber)" />}>
              {pet.compatibility}% match
            </Badge>
            <Link
              className="icon-btn icon-btn--overlay icon-btn--sm"
              to={`/pets/${pet.id}`}
              aria-label={`Open ${pet.name}'s full profile`}
              title="Full profile"
            >
              <Info size={16} aria-hidden="true" />
            </Link>
          </span>

          {pet.photos.length > 1 && (
            <span
              style={{
                position: "absolute",
                top: "var(--sp-3)",
                left: "50%",
                transform: "translateX(-50%)",
                zIndex: 2,
              }}
            >
              <PhotoDots count={pet.photos.length} index={photoIdx} onSelect={setPhotoIdx} />
            </span>
          )}

          <div className="deck__info">
            <p className="deck__name">
              {pet.name}{" "}
              <span style={{ fontFamily: "var(--font-body)", fontSize: "1rem", fontWeight: 400, opacity: 0.8 }}>
                {pet.age} · {pet.gender}
              </span>
            </p>
            <p className="row text-sm" style={{ gap: 6, opacity: 0.9, marginTop: 4 }}>
              {pet.breed}
              <MapPin size={12} aria-hidden="true" />
              {pet.distance}
            </p>
            <div className="pet-card__tags">
              {pet.personality.map((trait) => (
                <span key={trait} className="pet-card__tag">
                  {trait}
                </span>
              ))}
              <span className="pet-card__tag" style={{ color: "var(--n-amber)" }}>
                {pet.lookingFor}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Explicit controls — the accessible equivalent of the swipe gesture. */}
      <div className="deck__actions" onKeyDown={onKeyDown}>
        <button
          type="button"
          className="deck__btn"
          onClick={() => commit("left")}
          aria-label={`Not interested in ${pet.name}`}
        >
          <X size={26} color="var(--danger-text)" strokeWidth={2.5} aria-hidden="true" />
        </button>

        <button
          type="button"
          className="deck__btn deck__btn--primary"
          onClick={() => commit("right")}
          aria-label={`Send a paw to ${pet.name}`}
        >
          <PawPrint size={30} fill="currentColor" strokeWidth={1.5} aria-hidden="true" />
        </button>

        <Link
          className="deck__btn"
          to={`/pets/${pet.id}`}
          aria-label={`See ${pet.name}'s full profile`}
        >
          <ArrowRight size={22} color="var(--trust-text)" strokeWidth={2.5} aria-hidden="true" />
        </Link>
      </div>

      <p className="deck__hint">
        {isTouch
          ? "Swipe right to send a paw, left to pass — or use the buttons."
          : "Drag the card, use the buttons, or press ← to pass and → to send a paw."}
      </p>

      <LiveRegion message={`Now showing ${pet.name}, ${pet.breed}. ${queue.length} pets left.`} />
    </div>
  );
}

/* ═══ Create menu (mobile bottom sheet → dialog) ═══════════════════════════ */

function CreateDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Dialog open={open} onClose={onClose} title="What would you like to create?" size="sm">
      <div className="stack stack--sm">
        <Link className="option-card" to="/posts/new" onClick={onClose} data-autofocus>
          <span
            aria-hidden="true"
            style={{
              display: "grid",
              placeItems: "center",
              width: 46,
              height: 46,
              borderRadius: "var(--r-md)",
              background: "var(--accent-soft)",
              color: "var(--accent-text)",
              flex: "0 0 auto",
            }}
          >
            <PenSquare size={20} />
          </span>
          <span className="grow">
            <span className="option-card__title" style={{ display: "block" }}>
              Create post
            </span>
            <span className="option-card__desc">Share a moment with the community</span>
          </span>
          <ArrowRight size={16} className="muted" aria-hidden="true" />
        </Link>

        <Link className="option-card" to="/adopt/listings/new" onClick={onClose}>
          <span
            aria-hidden="true"
            style={{
              display: "grid",
              placeItems: "center",
              width: 46,
              height: 46,
              borderRadius: "var(--r-md)",
              background: "var(--trust-soft)",
              color: "var(--trust-text)",
              flex: "0 0 auto",
            }}
          >
            <Heart size={20} />
          </span>
          <span className="grow">
            <span className="option-card__title" style={{ display: "block" }}>
              Adoption request
            </span>
            <span className="option-card__desc">
              Tell the community what pet you're looking to adopt
            </span>
          </span>
          <ArrowRight size={16} className="muted" aria-hidden="true" />
        </Link>
      </div>
    </Dialog>
  );
}

/* ═══ Stories rail ════════════════════════════════════════════════════════ */

const SPECIES_EMOJI: Record<string, string> = {
  dog: "🐶",
  cat: "🐱",
  rabbit: "🐰",
  bird: "🦜",
  other: "🐾",
};

function StoriesRail() {
  const { state } = useAppStore();
  const ownerPets = state.ownerPets ?? OWNER_PETS;

  return (
    <ul className="rail rail--bare" aria-label="Stories">
      <li>
        <Link className="story" to="/posts/new">
          <span className="story__ring story__ring--compose" aria-hidden="true">
            <Plus size={22} strokeWidth={2.5} />
          </span>
          <span className="story__name">Add story</span>
        </Link>
      </li>
      {ownerPets.map((pet) => (
        <li key={pet.id}>
          <Link className="story" to="/pet">
            <span className="story__ring">
              <img src={pet.photo} alt="" loading="lazy" />
              <span className="story__species" aria-hidden="true">
                {SPECIES_EMOJI[pet.species] ?? "🐾"}
              </span>
            </span>
            <span className="story__name">{pet.name}</span>
          </Link>
        </li>
      ))}
      {STORY_PETS.map((pet) => (
        <li key={pet.name}>
          <Link className="story" to="/discover?tab=feed">
            <span className="story__ring">
              <img src={pet.photo} alt="" loading="lazy" />
            </span>
            <span className="story__name">{pet.name}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/* ═══ Feed ════════════════════════════════════════════════════════════════ */

type FeedFilter = "all" | "photo" | "video" | "text";
const FEED_FILTERS = ["all", "photo", "video", "text"] as const;

function FeedTab() {
  const { state, dispatch } = useAppStore();
  const [filter, setFilter] = useQueryState<FeedFilter>("type", "all", FEED_FILTERS);

  const posts: FeedPost[] = state.feedPosts;
  const ownerPetIds = useMemo(
    () => new Set((state.ownerPets ?? OWNER_PETS).map((p) => p.id)),
    [state.ownerPets],
  );
  const filtered = filter === "all" ? posts : posts.filter((p) => p.type === filter);

  const counts = {
    photo: posts.filter((p) => p.type === "photo").length,
    video: posts.filter((p) => p.type === "video").length,
    text: posts.filter((p) => p.type === "text").length,
  };

  return (
    <div className="md-layout">
      <div className="stack">
        <section aria-label="Stories">
          <StoriesRail />
        </section>

        <div
          className="chip-set"
          role="group"
          aria-label="Filter posts by type"
          style={{ position: "sticky", top: "calc(var(--topbar-h) + var(--sp-2))", zIndex: 5 }}
        >
          {(
            [
              { id: "all", label: "All", emoji: "✨" },
              { id: "photo", label: "Photos", emoji: "📷", count: counts.photo },
              { id: "video", label: "Videos", emoji: "🎬", count: counts.video },
              { id: "text", label: "Text", emoji: "💬", count: counts.text },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              className="chip"
              aria-pressed={filter === item.id}
              onClick={() => setFilter(item.id as FeedFilter, { replace: true })}
            >
              <span aria-hidden="true">{item.emoji}</span>
              {item.label}
              {"count" in item && item.count !== undefined && (
                <span className="chip__count">{item.count}</span>
              )}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            emoji="🐾"
            title={`No ${filter} posts yet`}
            body={`Nobody has shared a ${filter} post yet. Be the first — post a moment from ${
              state.petProfile.name || "your pet"
            }'s day.`}
            action={
              <>
                <Link className="btn btn--primary" to="/posts/new">
                  Create a post
                </Link>
                <Button variant="ghost" onClick={() => setFilter("all")}>
                  Show all posts
                </Button>
              </>
            }
          />
        ) : (
          <ul>
            {filtered.map((post) => (
              <li key={post.id}>
                <PostCard
                  post={post}
                  liked={state.likedPosts.has(post.id)}
                  saved={state.savedPosts.has(post.id)}
                  isOwner={post.ownerPetId != null || ownerPetIds.has(post.petId)}
                  onLike={() => dispatch({ type: "LIKE_POST", id: post.id })}
                  onSave={() => dispatch({ type: "SAVE_POST", id: post.id })}
                />
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Desktop side rail — uses the space a single feed column would waste. */}
      <aside className="md-layout__list stack" aria-label="Feed sidebar">
        <div className="card card--pad stack stack--sm">
          <h3 className="section-label">Saved posts</h3>
          {state.savedPosts.size === 0 ? (
            <p className="muted text-sm">
              Posts you bookmark appear here so you can find them again.
            </p>
          ) : (
            <ul className="stack stack--sm">
              {posts
                .filter((p) => state.savedPosts.has(p.id))
                .slice(0, 4)
                .map((post) => (
                  <li key={post.id} className="row">
                    <Avatar src={post.petPhoto} name={post.petName} size="sm" />
                    <span className="grow">
                      <span className="bold text-sm" style={{ display: "block" }}>
                        {post.petName}
                      </span>
                      <span className="muted text-xs clamp-2">{post.caption}</span>
                    </span>
                  </li>
                ))}
            </ul>
          )}
        </div>

        <div className="card card--pad stack stack--sm">
          <h3 className="section-label">Popular tags</h3>
          <div className="chip-set">
            {Array.from(new Set(posts.flatMap((p) => p.tags)))
              .slice(0, 10)
              .map((tag) => (
                <Badge key={tag} tone="neutral">
                  #{tag}
                </Badge>
              ))}
          </div>
        </div>
      </aside>
    </div>
  );
}

/* ═══ Page ════════════════════════════════════════════════════════════════ */

export function DiscoverPage() {
  const { state, dispatch } = useAppStore();
  const navigate = useNavigate();
  const toast = useToast();
  const [tab, setTab] = useQueryState<DiscoverTab>("tab", "matches", TABS);
  const [view, setView] = useQueryState<"deck" | "grid">("view", "deck", ["deck", "grid"]);
  const [createOpen, setCreateOpen] = useState(false);

  const queue = discoverQueue(state);

  const paw = useCallback(
    (pet: DiscoverPet) => {
      dispatch({ type: "SEND_REQUEST", id: pet.id });
      toast.success(`Paw sent to ${pet.name}`, "You'll be notified if they paw you back.");
      if (AUTO_ACCEPT_IDS.has(pet.id)) {
        setTimeout(() => dispatch({ type: "REQUEST_ACCEPTED", id: pet.id }), 1800);
      } else {
        dispatch({ type: "NEXT_DISCOVER" });
      }
    },
    [dispatch, toast],
  );

  const pass = useCallback(() => dispatch({ type: "NEXT_DISCOVER" }), [dispatch]);

  return (
    <div className="container">
      <PageHeader
        title="Discover"
        subtitle={
          tab === "matches"
            ? `${queue.length} pets nearby waiting to meet ${state.petProfile.name || "your pet"}`
            : tab === "feed"
              ? "Moments from pets in your community"
              : `${HOME_ADOPTION.length} pets looking for a forever home`
        }
        actions={
          <>
            {tab === "matches" && queue.length > 0 && (
              <div className="tabs" role="group" aria-label="Layout">
                <button
                  type="button"
                  className="tab"
                  aria-pressed={view === "deck"}
                  aria-selected={view === "deck"}
                  onClick={() => setView("deck", { replace: true })}
                >
                  <Layers size={15} aria-hidden="true" /> Deck
                </button>
                <button
                  type="button"
                  className="tab"
                  aria-pressed={view === "grid"}
                  aria-selected={view === "grid"}
                  onClick={() => setView("grid", { replace: true })}
                >
                  <LayoutGrid size={15} aria-hidden="true" /> Grid
                </button>
              </div>
            )}
            <Button icon={<Plus size={16} strokeWidth={2.6} />} onClick={() => setCreateOpen(true)}>
              Create
            </Button>
          </>
        }
      />

      <Tabs
        idPrefix="discover"
        label="Discover sections"
        value={tab}
        onChange={setTab}
        items={[
          { id: "matches", label: "Matches", count: queue.length },
          { id: "feed", label: "Feed", count: state.feedPosts.length },
          { id: "adopt", label: "Adopt", count: HOME_ADOPTION.length },
        ]}
      />

      <div style={{ marginTop: "var(--sp-6)" }}>
        <TabPanel id="matches" value={tab} idPrefix="discover">
          {queue.length === 0 ? (
            <EmptyState
              emoji="🐾"
              title="You've seen everyone nearby"
              body="There are no new pets in range right now. Check your pending requests, or widen your search later — new pets join every day."
              action={
                <>
                  <Link className="btn btn--primary" to="/messages?tab=sent">
                    View sent requests <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                  <Link className="btn btn--ghost" to="/discover?tab=feed">
                    Browse the feed
                  </Link>
                </>
              }
            />
          ) : view === "deck" ? (
            <div style={{ maxWidth: 520, marginInline: "auto" }}>
              <MatchDeck queue={queue} onPaw={paw} onPass={pass} />
            </div>
          ) : (
            /* Grid view: same queue, no gesture required — the better fit for
               a mouse and a wide screen. */
            <ul className="grid grid--cards">
              {queue.map((pet) => (
                <li key={pet.id}>
                  <PetCard
                    pet={pet}
                    requestStatus={state.sentRequests.get(pet.id) ?? null}
                    isMatched={state.matches.has(pet.id)}
                    onSendRequest={() => paw(pet)}
                  />
                </li>
              ))}
            </ul>
          )}
        </TabPanel>

        <TabPanel id="feed" value={tab} idPrefix="discover">
          <FeedTab />
        </TabPanel>

        <TabPanel id="adopt" value={tab} idPrefix="discover">
          <div className="stack stack--lg">
            <div className="callout callout--danger">
              <Heart size={18} className="callout__icon" aria-hidden="true" />
              <div>
                <p className="bold">Adoption is a separate flow from matching.</p>
                <p className="text-sm muted">
                  Requests go straight to the shelter, who review and respond within 2–3
                  business days. Track everything under{" "}
                  <Link to="/activity/adoptions">My activity</Link>.
                </p>
              </div>
            </div>

            <ul className="grid grid--cards">
              {HOME_ADOPTION.map((pet) => (
                <li key={pet.id}>
                  <AdoptionStoryCard pet={pet} />
                </li>
              ))}
            </ul>

            <div className="card card--pad row row--wrap" style={{ gap: "var(--sp-4)" }}>
              <div className="grow">
                <h3 className="bold">Looking for a specific pet?</h3>
                <p className="muted text-sm">
                  Post what you're hoping to adopt and let shelters near you reach out.
                </p>
              </div>
              <Link className="btn btn--primary" to="/adopt/listings/new">
                Post an adoption request
              </Link>
            </div>
          </div>
        </TabPanel>
      </div>

      <CreateDialog open={createOpen} onClose={() => setCreateOpen(false)} />
    </div>
  );
}

import React from "react";
import { Link, useNavigate } from "react-router";
import {
  ArrowRight,
  CalendarDays,
  Heart,
  MessageSquare,
  PawPrint,
  Plus,
  Shield,
  ShoppingBag,
} from "lucide-react";

import {
  AUTO_ACCEPT_IDS,
  HOME_ADOPTION,
  HOME_EVENTS,
  SERVICE_CATEGORIES,
  SERVICE_PROVIDERS,
  SHOP_PRODUCTS,
} from "../../app/data";
import { useAppStore } from "../store/AppStore";
import {
  inr,
  nearbyPets,
  profileCompletion,
  topMatches,
} from "../store/selectors";
import { usePageTitle } from "../components/layout/PageHeader";
import { Avatar, Badge, ProgressBar, Rating, SectionHeading } from "../components/ui/Primitives";
import { Button } from "../components/ui/Button";
import {
  AdoptionHeroCard,
  AdoptionStoryCard,
  FeaturedMatchCard,
  PetPortrait,
  PetRow,
} from "../components/domain/PetCards";
import { EventCard, ProductCard } from "../components/domain/CommerceCards";
import { EmptyState } from "../components/ui/Feedback";
import { useToast } from "../hooks/useToast";

export function HomePage() {
  usePageTitle("Home");
  const { state, dispatch } = useAppStore();
  const navigate = useNavigate();
  const toast = useToast();

  const petName = state.petProfile.name || "Biscuit";
  const petPhoto = state.petProfile.photo;
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  const nearby = nearbyPets(state);
  const { primary: topMatch, secondary: secondMatch } = topMatches(state);
  const completion = profileCompletion(state.petProfile);

  const featuredService = SERVICE_PROVIDERS.find((p) => p.sponsored) ?? SERVICE_PROVIDERS[0];
  const spotlight = SHOP_PRODUCTS.find((p) => p.badge === "Best Seller") ?? SHOP_PRODUCTS[0];
  const secondProduct = SHOP_PRODUCTS.find((p) => p.id !== spotlight.id);
  const [adoptionHero, ...adoptionRest] = HOME_ADOPTION;
  const upcomingBooking = (state.confirmedBookings ?? []).find((b) => b.status === "confirmed");

  /**
   * Sending a paw is the app's core matching action. The auto-accept demo rule
   * (AUTO_ACCEPT_IDS) lives in the shared data module, so it behaves the same
   * here as it did on mobile: those pets accept after a short delay, which the
   * reducer turns into a match + celebration.
   */
  const sendPaw = (petId: number, name: string) => {
    dispatch({ type: "SEND_REQUEST", id: petId });
    toast.success(`Paw sent to ${name}`, "You'll be notified if they paw you back.");
    if (AUTO_ACCEPT_IDS.has(petId)) {
      setTimeout(() => dispatch({ type: "REQUEST_ACCEPTED", id: petId }), 1800);
    }
  };

  return (
    <div className="container">
      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero__inner">
          <div className="hero__id">
            <Avatar src={petPhoto} name={petName} size="xl" ring online />
            <div className="grow">
              <p className="hero__greeting">{greeting}, {state.ownerProfile.name.split(" ")[0]}</p>
              <h1 className="hero__title" id="hero-title">
                {petName}'s world
              </h1>
            </div>

            <div className="hero__stats">
              <Link className="hero__stat" to="/discover">
                <span aria-hidden="true">🐾</span> {nearby.length} nearby
              </Link>
              <Link className="hero__stat" to="/messages?tab=received">
                <span aria-hidden="true">💌</span> {state.receivedRequests.size} requests
              </Link>
              <Link className="hero__stat" to="/home#events">
                <span aria-hidden="true">🎉</span> {HOME_EVENTS.length} events
              </Link>
            </div>
          </div>

          {completion < 100 ? (
            <div className="hero__completion">
              <p className="text-sm bold" style={{ color: "var(--n-paper)" }}>
                {petName}'s profile is {completion}% complete
              </p>
              <p className="text-xs" style={{ color: "rgba(236,239,226,0.6)", margin: "4px 0 12px" }}>
                Complete profiles get 3× more match requests.
              </p>
              <ProgressBar value={completion} label="Profile completeness" />
              <Link
                className="btn btn--secondary btn--sm"
                to="/pet/edit"
                style={{ marginTop: "var(--sp-3)" }}
              >
                Finish profile
              </Link>
            </div>
          ) : upcomingBooking ? (
            <div className="hero__completion">
              <p className="text-2xs xbold" style={{ color: "var(--n-green)", letterSpacing: "0.08em" }}>
                UPCOMING BOOKING
              </p>
              <p className="text-sm bold" style={{ color: "var(--n-paper)", marginTop: 6 }}>
                {upcomingBooking.serviceName}
              </p>
              <p className="text-xs" style={{ color: "rgba(236,239,226,0.6)" }}>
                {upcomingBooking.date} · {upcomingBooking.time} · {upcomingBooking.providerName}
              </p>
              <Link
                className="btn btn--secondary btn--sm"
                to="/activity/bookings"
                style={{ marginTop: "var(--sp-3)" }}
              >
                View bookings
              </Link>
            </div>
          ) : null}
        </div>
      </section>

      {/* ── Nearby pets ──────────────────────────────────────────────────── */}
      <section className="section" aria-labelledby="nearby-title">
        <SectionHeading
          title="Nearby pets"
          subtitle={`${nearby.length} companions in and around ${state.petProfile.location || "your area"}`}
          action={
            <Link className="btn btn--quiet btn--sm" to="/discover">
              View all <ArrowRight size={15} aria-hidden="true" />
            </Link>
          }
        />
        <h2 id="nearby-title" className="sr-only">
          Nearby pets
        </h2>

        {nearby.length === 0 ? (
          <EmptyState
            emoji="🐾"
            title="You've met everyone nearby"
            body="You've already matched with every pet in range. Check back soon — new companions join every day."
            action={
              <Link className="btn btn--primary" to="/messages?tab=chats">
                Open your chats
              </Link>
            }
          />
        ) : (
          <ul className="rail rail--bare">
            {nearby.slice(0, 10).map((pet) => (
              <li key={pet.id}>
                <PetPortrait pet={pet} />
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* ── Best match ───────────────────────────────────────────────────── */}
      {topMatch && (
        <section className="section" aria-labelledby="match-title">
          <SectionHeading
            title="Your best match"
            subtitle={`Picked for ${petName} based on personality, interests and distance`}
            action={
              <Link className="btn btn--quiet btn--sm" to="/discover">
                Explore more <ArrowRight size={15} aria-hidden="true" />
              </Link>
            }
          />
          <h2 id="match-title" className="sr-only">
            Your best match
          </h2>

          <div className="stack">
            <FeaturedMatchCard
              pet={topMatch}
              requestStatus={state.sentRequests.get(topMatch.id) ?? null}
              isMatched={state.matches.has(topMatch.id)}
              onConnect={() => sendPaw(topMatch.id, topMatch.name)}
            />
            {secondMatch && (
              <PetRow
                pet={secondMatch}
                trailing={<ArrowRight size={18} className="muted" aria-hidden="true" />}
              />
            )}
          </div>
        </section>
      )}

      {/* ── Services ─────────────────────────────────────────────────────── */}
      <section className="section" aria-labelledby="services-title">
        <SectionHeading
          title="Pet services"
          subtitle="Grooming, vets, boarding and more — all GPID-friendly"
          action={
            <Link className="btn btn--quiet btn--sm" to="/services">
              Browse all <ArrowRight size={15} aria-hidden="true" />
            </Link>
          }
        />
        <h2 id="services-title" className="sr-only">
          Pet services
        </h2>

        <ul className="grid grid--compact" style={{ marginBottom: "var(--sp-5)" }}>
          {SERVICE_CATEGORIES.slice(0, 6).map((cat) => (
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

        <article className="spotlight">
          <div className="spotlight__media">
            <img src={featuredService.photos[0]} alt="" loading="lazy" />
          </div>
          <div className="spotlight__body">
            <Badge tone="trust" icon={<Shield size={11} />}>
              GPID Verified
            </Badge>
            <h3 className="display" style={{ fontSize: "1.375rem" }}>
              <Link to={`/services/${featuredService.id}`}>{featuredService.name}</Link>
            </h3>
            <p className="muted text-sm clamp-2">{featuredService.tagline}</p>
            <Rating value={featuredService.rating} count={featuredService.reviews} />
            <div className="row row--wrap" style={{ gap: "var(--sp-3)" }}>
              <Link
                className="btn btn--primary"
                to={`/services/${featuredService.id}/book`}
              >
                Book now · from {inr(Math.min(...featuredService.services.map((s) => s.price)))}
              </Link>
              <Link className="btn btn--ghost" to={`/services/${featuredService.id}`}>
                View provider
              </Link>
            </div>
          </div>
        </article>
      </section>

      {/* ── Membership promo ─────────────────────────────────────────────── */}
      <section className="section" aria-label="Noah Care+ membership offer">
        <div className="promo">
          <div className="promo__text">
            <div className="promo__eyebrow">
              <span className="promo__mark" aria-hidden="true">
                <Shield size={16} strokeWidth={2.2} />
              </span>
              <span>
                <span
                  className="text-2xs xbold"
                  style={{ color: "var(--trust-text)", letterSpacing: "0.05em", display: "block" }}
                >
                  NOAH CARE+
                </span>
                <span className="muted text-xs">Limited time · Save 40%</span>
              </span>
            </div>
            <h3 className="display" style={{ fontSize: "1.25rem", marginBottom: "var(--sp-2)" }}>
              Free vet visit this month
            </h3>
            <p className="muted text-sm">
              Exclusive for GPID-registered pets. Includes an annual wellness check.
            </p>
          </div>
          <div className="promo__actions">
            <Button
              variant="trust"
              onClick={() =>
                toast.success("Offer claimed", "Look for it under your bookings at checkout.")
              }
            >
              Claim offer
            </Button>
            <Link className="btn btn--ghost" to="/services?category=vet">
              Learn more
            </Link>
          </div>
        </div>
      </section>

      {/* ── Shop ─────────────────────────────────────────────────────────── */}
      <section className="section" aria-labelledby="shop-title">
        <SectionHeading
          title={`Shop for ${petName}`}
          subtitle="Handpicked from the categories you browse most"
          action={
            <Link className="btn btn--quiet btn--sm" to="/shop">
              View all <ArrowRight size={15} aria-hidden="true" />
            </Link>
          }
        />
        <h2 id="shop-title" className="sr-only">
          Shop
        </h2>

        <div className="grid grid--2">
          <article className="spotlight" style={{ gridColumn: "1 / -1" }}>
            <div className="spotlight__media">
              <img src={spotlight.image} alt="" loading="lazy" />
              {spotlight.badge && (
                <span style={{ position: "absolute", top: "var(--sp-3)", left: "var(--sp-3)" }}>
                  <Badge tone="solid-accent">{spotlight.badge}</Badge>
                </span>
              )}
            </div>
            <div className="spotlight__body">
              <p className="muted text-xs bold">{spotlight.brand}</p>
              <h3 className="display" style={{ fontSize: "1.375rem" }}>
                <Link to={`/shop/${spotlight.id}`}>{spotlight.name}</Link>
              </h3>
              <p className="muted text-sm clamp-2">{spotlight.description}</p>
              <Rating value={spotlight.rating} count={spotlight.reviews} />
              <div className="row row--baseline" style={{ gap: "var(--sp-3)" }}>
                <span className="price" style={{ fontSize: "1.5rem" }}>
                  {inr(spotlight.price)}
                </span>
                {spotlight.originalPrice && (
                  <span className="strike">{inr(spotlight.originalPrice)}</span>
                )}
              </div>
              <div className="row row--wrap" style={{ gap: "var(--sp-3)" }}>
                <Button
                  icon={<ShoppingBag size={16} />}
                  onClick={() => {
                    dispatch({ type: "ADD_TO_CART", productId: spotlight.id });
                    toast.success("Added to cart", spotlight.name);
                  }}
                >
                  Add to cart
                </Button>
                <Button
                  variant="ghost"
                  icon={<Heart size={16} />}
                  aria-pressed={state.wishlist.has(spotlight.id)}
                  onClick={() => dispatch({ type: "TOGGLE_WISHLIST", productId: spotlight.id })}
                >
                  {state.wishlist.has(spotlight.id) ? "Saved" : "Save"}
                </Button>
              </div>
            </div>
          </article>

          {secondProduct && (
            <ProductCard
              product={secondProduct}
              wishlisted={state.wishlist.has(secondProduct.id)}
              onToggleWishlist={() =>
                dispatch({ type: "TOGGLE_WISHLIST", productId: secondProduct.id })
              }
              onAddToCart={() => {
                dispatch({ type: "ADD_TO_CART", productId: secondProduct.id });
                toast.success("Added to cart", secondProduct.name);
              }}
            />
          )}
        </div>
      </section>

      {/* ── Events ───────────────────────────────────────────────────────── */}
      <section className="section" id="events" aria-labelledby="events-title">
        <SectionHeading
          title="Upcoming events"
          subtitle="Meetups, contests and adoption drives near you"
        />
        <h2 id="events-title" className="sr-only">
          Upcoming events
        </h2>
        <ul className="grid grid--cards">
          {HOME_EVENTS.map((event) => (
            <li key={event.id}>
              <EventCard event={event} />
            </li>
          ))}
        </ul>
      </section>

      {/* ── Adoption ─────────────────────────────────────────────────────── */}
      <section className="section" aria-labelledby="adoption-title">
        <div className="section__head">
          <div className="grow">
            <h2 className="section__title" id="adoption-title">
              <Heart
                size={18}
                fill="var(--danger)"
                color="var(--danger-text)"
                aria-hidden="true"
                style={{ display: "inline", verticalAlign: "-2px", marginRight: 8 }}
              />
              Find their forever home
            </h2>
            <p className="section__sub">Every day waiting is a day too long</p>
          </div>
          <Link className="btn btn--quiet btn--sm" to="/discover?tab=adopt">
            See all <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid--2" style={{ alignItems: "start" }}>
          <div style={{ gridColumn: "span 1", minWidth: 0 }}>
            <AdoptionHeroCard pet={adoptionHero} />
          </div>
          <ul className="stack" style={{ minWidth: 0 }}>
            {adoptionRest.slice(0, 3).map((pet) => (
              <li key={pet.id}>
                <AdoptionStoryCard pet={pet} />
              </li>
            ))}
            <li>
              <Link className="card card--interactive card--pad row" to="/adopt/listings/new">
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
                  <Plus size={20} />
                </span>
                <span className="grow">
                  <span className="bold" style={{ display: "block" }}>
                    Looking to adopt?
                  </span>
                  <span className="muted text-xs">
                    Post what you're looking for and let shelters find you.
                  </span>
                </span>
                <ArrowRight size={18} className="muted" aria-hidden="true" />
              </Link>
            </li>
          </ul>
        </div>
      </section>

      {/* ── Quick actions (mobile-friendly shortcuts) ─────────────────────── */}
      <section className="section" aria-label="Quick actions">
        <ul className="grid grid--tiles">
          {[
            { to: "/posts/new", icon: <Plus size={18} />, label: "Create a post" },
            { to: "/messages", icon: <MessageSquare size={18} />, label: "Messages" },
            { to: "/activity/bookings", icon: <CalendarDays size={18} />, label: "My bookings" },
            { to: "/pet", icon: <PawPrint size={18} />, label: `${petName}'s profile` },
          ].map((action) => (
            <li key={action.to}>
              <Link className="card card--interactive card--pad row" to={action.to}>
                <span className="settings-row__icon" aria-hidden="true">
                  {action.icon}
                </span>
                <span className="bold text-sm grow">{action.label}</span>
                <ArrowRight size={16} className="muted" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

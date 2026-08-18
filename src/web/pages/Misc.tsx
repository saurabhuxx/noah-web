import React, { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { BadgeCheck, Bell, Heart, PawPrint, Search, Stethoscope } from "lucide-react";

import { DISCOVER_PETS, SERVICE_PROVIDERS, SHOP_PRODUCTS } from "../../app/data";
import { useAppStore } from "../store/AppStore";
import { inr } from "../store/selectors";
import { PageHeader, usePageTitle } from "../components/layout/PageHeader";
import { Badge, Rating, SectionHeading } from "../components/ui/Primitives";
import { Button } from "../components/ui/Button";
import { SearchInput } from "../components/ui/Field";
import { EmptyState, LiveRegion } from "../components/ui/Feedback";
import { PetCard } from "../components/domain/PetCards";
import { ProductCard, ServiceProviderRow } from "../components/domain/CommerceCards";

/* ═══ Notifications ════════════════════════════════════════════════════════ */

interface NotificationItem {
  id: number;
  type: "match" | "request" | "health" | "gpid";
  text: string;
  time: string;
  read: boolean;
  to: string;
}

const ICONS: Record<NotificationItem["type"], React.ReactNode> = {
  match: <PawPrint size={16} fill="var(--trust)" color="var(--trust-text)" />,
  request: <Heart size={16} color="var(--accent)" />,
  health: <Stethoscope size={16} color="var(--text-muted)" />,
  gpid: <BadgeCheck size={16} color="var(--trust-text)" />,
};

export function NotificationsPage() {
  usePageTitle("Activity");
  const { state } = useAppStore();
  const petName = state.petProfile.name || "Biscuit";

  const [dismissed, setDismissed] = useState<Set<number>>(new Set());
  const [readAll, setReadAll] = useState(false);

  const items: NotificationItem[] = [
    {
      id: 1,
      type: "match",
      text: "Bruno accepted your paw request! 🎉 Chat is now unlocked.",
      time: "5m ago",
      read: false,
      to: "/messages?tab=chats",
    },
    {
      id: 2,
      type: "request",
      text: `Mango's owner sent ${petName} a paw request — check it out!`,
      time: "18m ago",
      read: false,
      to: "/messages?tab=received",
    },
    {
      id: 3,
      type: "request",
      text: `Oreo wants to connect with ${petName} 🐾`,
      time: "1h ago",
      read: false,
      to: "/messages?tab=received",
    },
    {
      id: 4,
      type: "health",
      text: `${petName}'s annual vaccination is due in 7 days.`,
      time: "3h ago",
      read: true,
      to: "/services?category=vet",
    },
    {
      id: 5,
      type: "gpid",
      text: `GPID verification complete. ${petName} is globally registered.`,
      time: "1d ago",
      read: true,
      to: "/pet",
    },
  ];

  const visible = items.filter((item) => !dismissed.has(item.id));
  const unread = visible.filter((item) => !item.read && !readAll).length;

  return (
    <div className="container container--medium">
      <PageHeader
        title="Activity"
        subtitle={unread > 0 ? `${unread} unread` : "You're all caught up"}
        actions={
          unread > 0 && (
            <Button variant="secondary" onClick={() => setReadAll(true)}>
              Mark all as read
            </Button>
          )
        }
      />

      {visible.length === 0 ? (
        <EmptyState
          icon={<Bell size={30} />}
          title="No activity right now"
          body="Match requests, booking reminders and shelter replies will show up here as they happen."
          action={
            <Link className="btn btn--primary" to="/discover">
              Discover pets
            </Link>
          }
        />
      ) : (
        <ul className="stack stack--sm">
          {visible.map((item) => {
            const isRead = item.read || readAll;
            return (
              <li key={item.id}>
                <div
                  className="card card--pad row row--top"
                  style={
                    isRead
                      ? undefined
                      : {
                          borderColor: "color-mix(in srgb, var(--accent) 28%, transparent)",
                          background: "var(--accent-soft)",
                        }
                  }
                >
                  <span
                    aria-hidden="true"
                    style={{
                      display: "grid",
                      placeItems: "center",
                      width: 40,
                      height: 40,
                      borderRadius: "50%",
                      background: "var(--bg-sunken)",
                      flex: "0 0 auto",
                    }}
                  >
                    {ICONS[item.type]}
                  </span>

                  <Link to={item.to} className="grow" style={{ color: "inherit" }}>
                    <span
                      className="text-sm"
                      style={{ fontWeight: isRead ? 400 : 700, display: "block", lineHeight: 1.55 }}
                    >
                      {item.text}
                    </span>
                    <span className="muted text-xs">{item.time}</span>
                    {!isRead && <span className="sr-only"> (unread)</span>}
                  </Link>

                  <Button
                    variant="quiet"
                    size="sm"
                    onClick={() => setDismissed((d) => new Set(d).add(item.id))}
                  >
                    Dismiss
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/* ═══ Global search ════════════════════════════════════════════════════════ */

export function SearchPage() {
  const [params, setParams] = useSearchParams();
  const { state, dispatch } = useAppStore();
  const query = params.get("q") ?? "";

  usePageTitle(query ? `Search: ${query}` : "Search");

  const setQuery = (next: string) => {
    const draft = new URLSearchParams(params);
    if (next.trim()) draft.set("q", next);
    else draft.delete("q");
    setParams(draft, { replace: true });
  };

  /**
   * One search box across all three catalogues — something the mobile app,
   * with its per-screen search fields, had no place for.
   */
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return { pets: [], services: [], products: [] };

    return {
      pets: DISCOVER_PETS.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.breed.toLowerCase().includes(q) ||
          p.personality.some((t) => t.toLowerCase().includes(q)) ||
          p.interests.some((t) => t.toLowerCase().includes(q)),
      ),
      services: SERVICE_PROVIDERS.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.category.toLowerCase().includes(q) ||
          s.tagline.toLowerCase().includes(q),
      ),
      products: SHOP_PRODUCTS.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q)),
      ),
    };
  }, [query]);

  const total = results.pets.length + results.services.length + results.products.length;

  return (
    <div className="container">
      <PageHeader
        title="Search"
        subtitle={query ? `${total} results for “${query}”` : "Search pets, services and products"}
      />

      <div className="card card--pad" style={{ marginBottom: "var(--sp-8)" }}>
        <SearchInput
          label="Search pets, services and products"
          placeholder="Try “grooming”, “Golden Retriever”, or “toys”…"
          value={query}
          onChange={setQuery}
          icon={<Search size={17} />}
        />
      </div>

      <LiveRegion message={query ? `${total} results found` : ""} />

      {!query.trim() ? (
        <EmptyState
          icon={<Search size={30} />}
          title="What are you looking for?"
          body="Search across nearby pets, service providers and shop products from one place."
        />
      ) : total === 0 ? (
        <EmptyState
          icon={<Search size={30} />}
          title={`Nothing matched “${query}”`}
          body="Try a shorter or more general term — for example a breed, a service category, or a product type."
          action={
            <Button variant="secondary" onClick={() => setQuery("")}>
              Clear search
            </Button>
          }
        />
      ) : (
        <div className="stack stack--lg">
          {results.pets.length > 0 && (
            <section className="section">
              <SectionHeading
                title="Pets"
                subtitle={`${results.pets.length} matching`}
                action={
                  <Link className="btn btn--quiet btn--sm" to="/discover">
                    All pets
                  </Link>
                }
              />
              <ul className="grid grid--cards">
                {results.pets.slice(0, 6).map((pet) => (
                  <li key={pet.id}>
                    <PetCard
                      pet={pet}
                      requestStatus={state.sentRequests.get(pet.id) ?? null}
                      isMatched={state.matches.has(pet.id)}
                    />
                  </li>
                ))}
              </ul>
            </section>
          )}

          {results.services.length > 0 && (
            <section className="section">
              <SectionHeading
                title="Services"
                subtitle={`${results.services.length} matching`}
                action={
                  <Link className="btn btn--quiet btn--sm" to={`/services?q=${encodeURIComponent(query)}`}>
                    All services
                  </Link>
                }
              />
              <ul className="stack stack--sm">
                {results.services.slice(0, 5).map((provider) => (
                  <li key={provider.id}>
                    <ServiceProviderRow provider={provider} />
                  </li>
                ))}
              </ul>
            </section>
          )}

          {results.products.length > 0 && (
            <section className="section">
              <SectionHeading
                title="Products"
                subtitle={`${results.products.length} matching`}
                action={
                  <Link className="btn btn--quiet btn--sm" to={`/shop?q=${encodeURIComponent(query)}`}>
                    All products
                  </Link>
                }
              />
              <ul className="grid grid--products">
                {results.products.slice(0, 8).map((product) => (
                  <li key={product.id}>
                    <ProductCard
                      product={product}
                      wishlisted={state.wishlist.has(product.id)}
                      onToggleWishlist={() =>
                        dispatch({ type: "TOGGLE_WISHLIST", productId: product.id })
                      }
                      onAddToCart={() => dispatch({ type: "ADD_TO_CART", productId: product.id })}
                    />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </div>
  );
}

/* ═══ 404 ══════════════════════════════════════════════════════════════════ */

export function NotFoundPage() {
  usePageTitle("Page not found");
  return (
    <div className="container container--narrow">
      <EmptyState
        emoji="🐾"
        as="h1"
        title="This page has wandered off"
        body="The link may be out of date, or the page may have moved. Everything else is still here."
        action={
          <>
            <Link className="btn btn--primary" to="/home">
              Back to home
            </Link>
            <Link className="btn btn--ghost" to="/discover">
              Discover pets
            </Link>
          </>
        }
      />
    </div>
  );
}

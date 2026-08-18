import type { AppState, DiscoverPet } from "../../app/types";
import { DISCOVER_PETS, HOME_ADOPTION, SHOP_PRODUCTS } from "../../app/data";

/**
 * Derived reads shared across pages. Each one mirrors the filtering the mobile
 * screens did inline, so behaviour stays identical while the logic lives in one
 * place instead of being copy-pasted per screen.
 */

/** Pets still eligible for the discovery stack, in the app's original order. */
export function discoverQueue(state: AppState): DiscoverPet[] {
  return DISCOVER_PETS.filter(
    (p) =>
      !state.sentRequests.has(p.id) &&
      !state.matches.has(p.id) &&
      !state.receivedRequests.has(p.id),
  ).slice(state.discoverIndex);
}

/** Pets shown as "nearby" on the dashboard — everything not already matched. */
export function nearbyPets(state: AppState): DiscoverPet[] {
  return DISCOVER_PETS.filter((p) => !state.matches.has(p.id));
}

export function topMatches(state: AppState): {
  primary: DiscoverPet | undefined;
  secondary: DiscoverPet | undefined;
} {
  const primary = DISCOVER_PETS.find(
    (p) => p.compatibility >= 87 && !state.matches.has(p.id),
  );
  const secondary = DISCOVER_PETS.find(
    (p) => p.compatibility >= 78 && !state.matches.has(p.id) && p.id !== primary?.id,
  );
  return { primary, secondary };
}

export function matchedPets(state: AppState): DiscoverPet[] {
  return DISCOVER_PETS.filter((p) => state.matches.has(p.id));
}

export function receivedRequestPets(state: AppState): DiscoverPet[] {
  return DISCOVER_PETS.filter((p) => state.receivedRequests.has(p.id));
}

export function sentRequestPets(
  state: AppState,
): { pet: DiscoverPet; status: "pending" | "accepted" | "declined" }[] {
  return Array.from(state.sentRequests.entries())
    .map(([id, status]) => ({ pet: DISCOVER_PETS.find((p) => p.id === id)!, status }))
    .filter((entry) => Boolean(entry.pet));
}

export function findPet(id: number): DiscoverPet | undefined {
  return DISCOVER_PETS.find((p) => p.id === id);
}

/** Adoption subjects live in two collections; resolve either by id. */
export function findAdoptable(id: number) {
  const discover = DISCOVER_PETS.find((p) => p.id === id);
  const shelter = HOME_ADOPTION.find((p) => p.id === id);
  if (!discover && !shelter) return null;
  return {
    id,
    name: discover?.name ?? shelter?.name ?? "this pet",
    photo: discover?.photos[0] ?? shelter?.image ?? "",
    shelter: discover?.shelter ?? shelter?.shelter ?? "Local Shelter",
    story: discover?.adoptionStory ?? shelter?.story ?? "",
    breed: discover?.breed ?? shelter?.breed ?? "",
    age: discover?.age ?? shelter?.age ?? "",
    daysWaiting: discover?.daysWaiting ?? shelter?.daysWaiting,
    location: discover?.location ?? shelter?.location ?? "",
  };
}

export function cartLines(state: AppState) {
  return (state.cart ?? [])
    .map((line) => ({ ...line, product: SHOP_PRODUCTS.find((p) => p.id === line.productId) }))
    .filter((line): line is typeof line & { product: NonNullable<typeof line.product> } =>
      Boolean(line.product),
    );
}

export function cartCount(state: AppState): number {
  return (state.cart ?? []).reduce((sum, line) => sum + line.qty, 0);
}

/** Cart totals — free delivery above ₹999, matching the mobile checkout. */
export function cartTotals(state: AppState) {
  const lines = cartLines(state);
  const subtotal = lines.reduce((sum, l) => sum + l.product.price * l.qty, 0);
  const delivery = subtotal >= 999 || subtotal === 0 ? 0 : 99;
  return { lines, subtotal, delivery, total: subtotal + delivery };
}

export function orderLines(items: { productId: number; qty: number }[]) {
  return items
    .map((line) => ({ ...line, product: SHOP_PRODUCTS.find((p) => p.id === line.productId) }))
    .filter((line): line is typeof line & { product: NonNullable<typeof line.product> } =>
      Boolean(line.product),
    );
}

/**
 * Profile completeness — the same eight sections the mobile
 * ProfileCompleteScreen scored, reused by the dashboard nudge.
 */
export function profileSections(profile: AppState["petProfile"]) {
  return [
    { key: "bio", emoji: "✍️", label: "Bio", desc: "Tell the world who your pet is", filled: profile.bio.length > 0 },
    { key: "personality", emoji: "🌟", label: "Personality", desc: "Pick personality traits", filled: profile.personality.length > 0 },
    { key: "interests", emoji: "🎾", label: "Interests", desc: "What does your pet love?", filled: profile.interests.length > 0 },
    { key: "activities", emoji: "🏃", label: "Activities", desc: "Favourite things to do", filled: profile.activities.length > 0 },
    { key: "health", emoji: "💉", label: "Health Details", desc: "Weight, vaccination, and more", filled: profile.vaccinated || profile.weight.length > 0 },
    { key: "services", emoji: "🤝", label: "Services", desc: "Playdates, grooming, etc.", filled: profile.services.length > 0 },
    { key: "looking", emoji: "🔍", label: "Looking For", desc: "What kind of connection?", filled: profile.lookingFor.length > 0 },
    { key: "adoption", emoji: "🏡", label: "Adoption", desc: "Mark as available for adoption", filled: profile.adoptionAvailable },
  ];
}

export function profileCompletion(profile: AppState["petProfile"]): number {
  const sections = profileSections(profile);
  return Math.round((sections.filter((s) => s.filled).length / sections.length) * 100);
}

/** Format money the way the mobile app did — Indian grouping, ₹ prefix. */
export function inr(value: number): string {
  return `₹${value.toLocaleString("en-IN")}`;
}

export function formatDate(iso: string, opts?: Intl.DateTimeFormatOptions): string {
  return new Date(iso).toLocaleDateString(
    "en-IN",
    opts ?? { day: "numeric", month: "short", year: "numeric" },
  );
}

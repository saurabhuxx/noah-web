import type { AppState, Action, PetProfile, OwnerProfile } from "./types";
import { MY_PET_INITIAL, INITIAL_FEED, OWNER_PETS } from "./data";

// ─── Reducer ──────────────────────────────────────────────────────────────────
export const INITIAL_STATE: AppState = {
  screen: "splash",
  petProfile: MY_PET_INITIAL,
  sentRequests: new Map(),
  matches: new Set(),
  receivedRequests: new Set([4, 5]),
  viewingPetId: null,
  chattingWithId: null,
  celebrationPetId: null,
  discoverIndex: 0,
  messagesTab: "chats",
  feedPosts: INITIAL_FEED,
  likedPosts: new Set<number>(),
  savedPosts: new Set<number>(),
  viewingServiceId: null,
  bookingProviderId: null,
  bookingServiceId: null,
  confirmedBookings: [
    { id: 3001, providerId: 1, providerName: "Pawfect Grooming Studio", serviceId: 1, serviceName: "Full Grooming Package", date: "18 Jul 2026", time: "10:00 AM", price: "₹1,299", petName: "Biscuit", status: "confirmed" as const },
    { id: 3002, providerId: 2, providerName: "City Paws Vet Clinic",    serviceId: 4, serviceName: "Annual Health Check",    date: "28 Jun 2026", time: "11:30 AM", price: "₹850",   petName: "Biscuit", status: "completed" as const },
    { id: 3003, providerId: 5, providerName: "WalkMate Pro",            serviceId: 2, serviceName: "30-min Dog Walk",         date: "5 Jun 2026",  time: "7:00 AM",  price: "₹299",   petName: "Biscuit", status: "cancelled" as const },
  ],
  viewingProductId: null,
  cart: [],
  wishlist: new Set<number>(),
  sentAdoptionRequests: [
    {
      id: 5001,
      petId: 10,
      petName: "Rocky",
      petPhoto: "https://images.unsplash.com/photo-1558788353-f76d92427f16?w=300&h=300&fit=crop",
      shelter: "PAWS Mumbai",
      message: "I have a spacious 2BHK in Bandra with a terrace. I've owned dogs before and would love to give Rocky the forever home he deserves. I work from home so he'll never be alone.",
      livingSituation: "Apartment",
      priorExperience: "3–7 years",
      status: "pending" as const,
      stage: "under-review" as const,
      sentAt: "2026-07-12T10:30:00.000Z",
      updatedAt: "2026-07-13T14:00:00.000Z",
    },
    {
      id: 5002,
      petId: 12,
      petName: "Buddy",
      petPhoto: "https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=300&h=300&fit=crop",
      shelter: "Friendicoes Delhi",
      message: "We have a large house in Vasant Kunj with a garden — Buddy would have space to run. Our family has had dogs for 15 years. My daughter adores him and we can provide excellent care.",
      livingSituation: "House with yard",
      priorExperience: "7+ years / Expert",
      status: "approved" as const,
      stage: "decided" as const,
      sentAt: "2026-06-20T08:00:00.000Z",
      updatedAt: "2026-07-01T11:30:00.000Z",
      shelterNotes: "We are thrilled to approve your application! Buddy is a great match for your family. Please call us at +91-11-2435-1111 to schedule a meet-and-greet visit this week.",
    },
    {
      id: 5003,
      petId: 11,
      petName: "Whiskers",
      petPhoto: "https://images.unsplash.com/photo-1574158622682-e40e69881006?w=300&h=300&fit=crop",
      shelter: "CUPA Bangalore",
      message: "I live alone in a 1BHK in Koramangala and work from home full-time. I have always loved cats and Whiskers seems like a perfect companion for a quiet, loving home.",
      livingSituation: "Apartment",
      priorExperience: "First-time owner",
      status: "declined" as const,
      stage: "decided" as const,
      sentAt: "2026-06-10T09:00:00.000Z",
      updatedAt: "2026-06-18T16:45:00.000Z",
      shelterNotes: "Thank you for your interest in Whiskers. After careful consideration, we have matched her with an applicant who has prior cat ownership experience. We encourage you to apply again — we have other wonderful cats available.",
    },
  ],
  adoptionListings: [],
  viewingAdoptionPetId: null,
  ownerPets: OWNER_PETS,
  ownerProfile: { name: "Alex Johnson", email: "alex@example.com" } satisfies OwnerProfile,
  orders: [
    { id: 9001, items: [{ productId: 1, qty: 1 }, { productId: 3, qty: 2 }], total: 4097, address: "42 Palm Grove, Bandra West, Mumbai 400050", date: "2026-07-10T09:00:00.000Z" },
    { id: 9002, items: [{ productId: 7, qty: 1 }],                           total: 649,  address: "42 Palm Grove, Bandra West, Mumbai 400050", date: "2026-06-25T14:00:00.000Z" },
  ],
};

export function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "NAV":
      return { ...state, screen: action.screen, ...(action.extra || {}) };
    case "SEND_REQUEST": {
      const sent = new Map(state.sentRequests);
      sent.set(action.id, "pending");
      return { ...state, sentRequests: sent };
    }
    case "REQUEST_ACCEPTED": {
      const sent = new Map(state.sentRequests);
      sent.set(action.id, "accepted");
      const matches = new Set(state.matches).add(action.id);
      return { ...state, sentRequests: sent, matches, screen: "match-celebration", celebrationPetId: action.id, discoverIndex: state.discoverIndex + 1 };
    }
    case "ACCEPT_REQUEST": {
      const received = new Set(state.receivedRequests);
      received.delete(action.id);
      const matches = new Set(state.matches).add(action.id);
      return { ...state, receivedRequests: received, matches };
    }
    case "DECLINE_REQUEST": {
      const received = new Set(state.receivedRequests);
      received.delete(action.id);
      return { ...state, receivedRequests: received };
    }
    case "NEXT_DISCOVER":
      return { ...state, discoverIndex: state.discoverIndex + 1 };
    case "MATCH_CELEBRATE":
      return { ...state, screen: "match-celebration", celebrationPetId: action.id };
    case "SET_MESSAGES_TAB":
      return { ...state, messagesTab: action.tab };
    case "UPDATE_PROFILE":
      return { ...state, petProfile: { ...state.petProfile, ...action.patch } };
    case "LIKE_POST": {
      const liked = new Set(state.likedPosts);
      liked.has(action.id) ? liked.delete(action.id) : liked.add(action.id);
      const feedPosts = state.feedPosts.map(p =>
        p.id === action.id ? { ...p, likes: p.likes + (liked.has(action.id) ? 1 : -1) } : p
      );
      return { ...state, likedPosts: liked, feedPosts };
    }
    case "SAVE_POST": {
      const saved = new Set(state.savedPosts);
      saved.has(action.id) ? saved.delete(action.id) : saved.add(action.id);
      return { ...state, savedPosts: saved };
    }
    case "ADD_POST": {
      const profilePost = { id: action.post.id, image: action.post.image ?? "", caption: action.post.caption, likes: 0, time: "just now" };
      return {
        ...state,
        feedPosts: [action.post, ...state.feedPosts],
        petProfile: { ...state.petProfile, posts: [profilePost, ...state.petProfile.posts] },
      };
    }
    case "CONFIRM_BOOKING":
      return { ...state, confirmedBookings: [action.booking, ...(state.confirmedBookings ?? [])] };
    case "ADD_TO_CART": {
      const existing = (state.cart ?? []).find(i => i.productId === action.productId);
      if (existing) {
        return { ...state, cart: state.cart.map(i => i.productId === action.productId ? { ...i, qty: i.qty + 1 } : i) };
      }
      return { ...state, cart: [...(state.cart ?? []), { productId: action.productId, qty: 1 }] };
    }
    case "REMOVE_FROM_CART":
      return { ...state, cart: (state.cart ?? []).filter(i => i.productId !== action.productId) };
    case "UPDATE_QTY":
      if (action.qty <= 0) return { ...state, cart: (state.cart ?? []).filter(i => i.productId !== action.productId) };
      return { ...state, cart: (state.cart ?? []).map(i => i.productId === action.productId ? { ...i, qty: action.qty } : i) };
    case "TOGGLE_WISHLIST": {
      const wl = new Set(state.wishlist ?? []);
      wl.has(action.productId) ? wl.delete(action.productId) : wl.add(action.productId);
      return { ...state, wishlist: wl };
    }
    case "PLACE_ORDER":
      return { ...state, cart: [], orders: [action.order, ...(state.orders ?? [])] };
    case "CLEAR_CART":
      return { ...state, cart: [] };
    case "SEND_ADOPTION_REQUEST":
      return { ...state, sentAdoptionRequests: [action.request, ...(state.sentAdoptionRequests ?? [])] };
    case "ADD_OWNER_PET":
      return { ...state, ownerPets: [...state.ownerPets, action.pet] };
    case "REMOVE_OWNER_PET":
      return { ...state, ownerPets: state.ownerPets.filter(p => p.id !== action.id) };
    case "UPDATE_OWNER_PROFILE":
      return { ...state, ownerProfile: { ...state.ownerProfile, ...action.patch } };
    case "CREATE_ADOPTION_LISTING":
      return { ...state, adoptionListings: [action.listing, ...(state.adoptionListings ?? [])] };
    default:
      return state;
  }
}

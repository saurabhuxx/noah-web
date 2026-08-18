// ─── Types ────────────────────────────────────────────────────────────────────
export type RequestStatus = "pending" | "accepted" | "declined";

export type Screen =
  | "splash" | "welcome" | "signup" | "add-pet" | "gpid-generated" | "profile-complete"
  | "home" | "discover" | "explore" | "social" | "messages" | "my-pet" | "owner-profile" | "services"
  | "pet-detail" | "match-celebration" | "chat" | "notifications" | "edit-pet" | "create-post"
  | "service-detail" | "service-booking" | "booking-confirm"
  | "shop" | "product-detail" | "cart" | "checkout" | "order-confirm"
  | "create-adoption-listing" | "send-adoption-request";

export interface PetProfile {
  name: string; breed: string; gpid: string; age: string; gender: string;
  weight: string; location: string; bio: string;
  personality: string[]; interests: string[]; activities: string[];
  vaccinated: boolean; adoptionAvailable: boolean; services: string[];
  photo: string; coverPhoto: string; posts: PetPost[];
  lookingFor: string; visible: boolean;
}

export interface PetPost {
  id: number; image: string; caption: string; likes: number; time: string;
}

export type PostType = "photo" | "video" | "text";

export interface FeedPost {
  id: number;
  type: PostType;
  petId: number;           // 0 = one of owner's pets
  ownerPetId?: number;     // 1|2|3 → which owner pet; undefined → community
  petName: string;
  petPhoto: string;
  breed?: string;
  ownerName?: string;
  // Photo / Video
  image?: string;
  // Video-specific
  videoThumb?: string;
  videoDuration?: string;
  // Text-specific
  textBg?: string;
  // Common
  caption: string;
  likes: number;
  comments: number;
  fires: number;
  saves: number;
  time: string;
  tags: string[];
  location?: string;
}

export interface OwnerProfile {
  name: string;
  email: string;
  photo?: string;
}

export interface OwnerPet {
  id: number;
  name: string;
  photo: string;
  breed: string;
  age: string;
  species: "dog" | "cat" | "rabbit" | "bird" | "other";
}

export interface DiscoverPet {
  id: number; name: string; breed: string; age: string; gender: string;
  distance: string; compatibility: number; photos: string[]; bio: string;
  personality: string[]; interests: string[]; activities: string[];
  lookingFor: string; vaccinated: boolean; weight: string;
  adoptionAvailable: boolean; services: string[];
  location: string;
  owner: { name: string; city: string; verified: boolean; responseRate: string };
  posts: PetPost[];
  shelter?: string;
  adoptionStory?: string;
  daysWaiting?: number;
}

export interface BookingRecord {
  id: number; providerId: number; providerName: string;
  serviceId: number; serviceName: string;
  date: string; time: string; price: string; petName: string;
  status: "confirmed" | "completed" | "cancelled";
}

export interface CartItem { productId: number; qty: number; }
export interface OrderRecord { id: number; items: CartItem[]; total: number; address: string; date: string; }

export interface SentAdoptionRequest {
  id: number;
  petId: number;
  petName: string;
  petPhoto: string;
  shelter: string;
  message: string;
  livingSituation: string;
  priorExperience: string;
  status: "pending" | "approved" | "declined" | "cancelled";
  stage: "submitted" | "under-review" | "info-requested" | "decided";
  sentAt: string;
  updatedAt?: string;
  shelterNotes?: string;
}

export interface AdoptionListing {
  id: number;
  petType: string;
  preferredBreed: string;
  preferredAge: string;
  preferredGender: string;
  preferredSize: string;
  location: string;
  budget: string;
  notes: string;
  createdAt: string;
}

export interface AppState {
  screen: Screen;
  petProfile: PetProfile;
  sentRequests: Map<number, RequestStatus>;
  matches: Set<number>;
  receivedRequests: Set<number>;
  viewingPetId: number | null;
  chattingWithId: number | null;
  celebrationPetId: number | null;
  discoverIndex: number;
  messagesTab: "chats" | "received" | "sent";
  feedPosts: FeedPost[];
  likedPosts: Set<number>;
  savedPosts: Set<number>;
  viewingServiceId: number | null;
  bookingProviderId: number | null;
  bookingServiceId: number | null;
  confirmedBookings: BookingRecord[];
  viewingProductId: number | null;
  cart: CartItem[];
  wishlist: Set<number>;
  orders: OrderRecord[];
  sentAdoptionRequests: SentAdoptionRequest[];
  adoptionListings: AdoptionListing[];
  viewingAdoptionPetId: number | null;
  ownerPets: OwnerPet[];
  ownerProfile: OwnerProfile;
  addPetFromOwner?: boolean;
}

export type Action =
  | { type: "NAV"; screen: Screen; extra?: Partial<AppState> }
  | { type: "SEND_REQUEST"; id: number }
  | { type: "REQUEST_ACCEPTED"; id: number }
  | { type: "ACCEPT_REQUEST"; id: number }
  | { type: "DECLINE_REQUEST"; id: number }
  | { type: "NEXT_DISCOVER" }
  | { type: "MATCH_CELEBRATE"; id: number }
  | { type: "SET_MESSAGES_TAB"; tab: AppState["messagesTab"] }
  | { type: "UPDATE_PROFILE"; patch: Partial<PetProfile> }
  | { type: "LIKE_POST"; id: number }
  | { type: "SAVE_POST"; id: number }
  | { type: "ADD_POST"; post: FeedPost }
  | { type: "CONFIRM_BOOKING"; booking: BookingRecord }
  | { type: "ADD_TO_CART"; productId: number }
  | { type: "REMOVE_FROM_CART"; productId: number }
  | { type: "UPDATE_QTY"; productId: number; qty: number }
  | { type: "TOGGLE_WISHLIST"; productId: number }
  | { type: "PLACE_ORDER"; order: OrderRecord }
  | { type: "CLEAR_CART" }
  | { type: "SEND_ADOPTION_REQUEST"; request: SentAdoptionRequest }
  | { type: "CREATE_ADOPTION_LISTING"; listing: AdoptionListing }
  | { type: "REMOVE_OWNER_PET"; id: number }
  | { type: "UPDATE_OWNER_PROFILE"; patch: Partial<OwnerProfile> }
  | { type: "ADD_OWNER_PET"; pet: OwnerPet };

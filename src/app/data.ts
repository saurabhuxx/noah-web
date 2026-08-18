import type { PetProfile, PetPost, FeedPost, DiscoverPet, BookingRecord, CartItem, OrderRecord, OwnerPet } from "./types";
import { TEAL, ORANGE, INK, ROSE } from "./tokens";

// ─── Mock data ────────────────────────────────────────────────────────────────
export const MY_PET_INITIAL: PetProfile = {
  name: "Biscuit", breed: "Golden Retriever", gpid: "GPID-2026-7841-KX2M",
  age: "4 years", gender: "Male", weight: "28.4 kg", location: "Bandra, Mumbai",
  bio: "Sun-chaser, tail-wagger, and professional treat enthusiast. Biscuit loves meeting new friends at the park and will absolutely steal your heart (and your snacks).",
  personality: ["Friendly", "Playful", "Gentle", "Loyal"],
  interests: ["Park runs", "Swimming", "Fetch", "Cuddles"],
  activities: ["Morning jogs", "Beach walks", "Puppy yoga", "Agility training"],
  vaccinated: true, adoptionAvailable: false, lookingFor: "Playmate", visible: true,
  services: ["Available for playdates", "Dog-friendly events"],
  photo: "https://images.unsplash.com/photo-1633722715463-d30f4f325e24?w=400&h=400&fit=crop",
  coverPhoto: "https://images.unsplash.com/photo-1552053831-71594a27632d?w=800&h=500&fit=crop",
  posts: [
    { id: 1, image: "https://images.unsplash.com/photo-1633722715463-d30f4f325e24?w=400&h=400&fit=crop", caption: "Golden hour at Bandstand 🌅", likes: 142, time: "2h ago" },
    { id: 2, image: "https://images.unsplash.com/photo-1552053831-71594a27632d?w=400&h=400&fit=crop", caption: "Who said Monday's are ruff? 🐾", likes: 98, time: "1d ago" },
    { id: 3, image: "https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400&h=400&fit=crop", caption: "First swim of the season!", likes: 211, time: "3d ago" },
    { id: 4, image: "https://images.unsplash.com/photo-1558788353-f76d92427f16?w=400&h=400&fit=crop", caption: "Nap time is sacred.", likes: 76, time: "5d ago" },
    { id: 5, image: "https://images.unsplash.com/photo-1537225228614-56cc3556d7ed?w=400&h=400&fit=crop", caption: "Training day ✅", likes: 54, time: "1w ago" },
    { id: 6, image: "https://images.unsplash.com/photo-1518717758536-85ae29035b6d?w=400&h=400&fit=crop", caption: "Made a new friend today 🥰", likes: 189, time: "1w ago" },
  ],
};

// Keep a short alias for places that only need static gpid/photo
export const MY_PET = MY_PET_INITIAL;

export const DISCOVER_PETS: DiscoverPet[] = [
  {
    id: 1, name: "Bruno", breed: "Golden Retriever", age: "2 yrs", gender: "Male",
    distance: "1.2 km", compatibility: 94, location: "Juhu, Mumbai",
    photos: [
      "https://images.unsplash.com/photo-1552053831-71594a27632d?w=700&h=900&fit=crop",
      "https://images.unsplash.com/photo-1633722715463-d30f4f325e24?w=700&h=900&fit=crop",
      "https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=700&h=900&fit=crop",
    ],
    bio: "Loves morning park runs and belly rubs. Super gentle with kids and other dogs. Trained and well-socialised. He's the kind of dog that makes friends with everyone instantly.",
    personality: ["Friendly", "Playful", "Gentle"],
    interests: ["Park runs", "Fetch", "Cuddles"],
    activities: ["Morning jogs", "Frisbee", "Dog park meetups", "Agility classes"],
    lookingFor: "Playmate", vaccinated: true, weight: "28 kg",
    adoptionAvailable: false, services: ["Available for playdates"],
    owner: { name: "Meena", city: "Mumbai", verified: true, responseRate: "98%" },
    posts: [
      { id: 1, image: "https://images.unsplash.com/photo-1552053831-71594a27632d?w=400&h=400&fit=crop", caption: "Best day at Juhu beach 🌊", likes: 203, time: "1d ago" },
      { id: 2, image: "https://images.unsplash.com/photo-1633722715463-d30f4f325e24?w=400&h=400&fit=crop", caption: "Golden boy vibes only ✨", likes: 178, time: "3d ago" },
      { id: 3, image: "https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400&h=400&fit=crop", caption: "Sunday zoomies 🐕", likes: 95, time: "1w ago" },
    ],
  },
  {
    id: 2, name: "Coco", breed: "Toy Poodle", age: "1 yr", gender: "Female",
    distance: "0.8 km", compatibility: 87, location: "Andheri, Mumbai",
    photos: [
      "https://images.unsplash.com/photo-1606425271394-c3ca9aa1fc06?w=700&h=900&fit=crop",
      "https://images.unsplash.com/photo-1583337130417-3346a1be7dee?w=700&h=900&fit=crop",
    ],
    bio: "Tiny but full of personality. Loves other dogs and is always the life of the park. Don't let her size fool you — she has the energy of a pack of Huskies.",
    personality: ["Energetic", "Curious", "Affectionate"],
    interests: ["Agility", "Socialising", "Treats"],
    activities: ["Agility training", "Puppy classes", "Café outings", "Trick learning"],
    lookingFor: "Playdate", vaccinated: true, weight: "4 kg",
    adoptionAvailable: false, services: [],
    owner: { name: "Dev", city: "Mumbai", verified: true, responseRate: "91%" },
    posts: [
      { id: 1, image: "https://images.unsplash.com/photo-1606425271394-c3ca9aa1fc06?w=400&h=400&fit=crop", caption: "Fluffy and fabulous 💅", likes: 312, time: "4h ago" },
      { id: 2, image: "https://images.unsplash.com/photo-1583337130417-3346a1be7dee?w=400&h=400&fit=crop", caption: "Conquered the agility course!", likes: 147, time: "2d ago" },
    ],
  },
  {
    id: 3, name: "Luna", breed: "Persian Cat", age: "3 yrs", gender: "Female",
    distance: "2.1 km", compatibility: 72, location: "Koregaon Park, Pune",
    photos: [
      "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=700&h=900&fit=crop",
      "https://images.unsplash.com/photo-1518717758536-85ae29035b6d?w=700&h=900&fit=crop",
    ],
    bio: "Calm, regal, and surprisingly playful. Prefers indoor adventures and sunlit windowsills. Luna judges everyone silently and we love her for it.",
    personality: ["Calm", "Regal", "Independent"],
    interests: ["Sunbathing", "Bird watching", "Yarn toys"],
    activities: ["Window watching", "Napping in sunbeams", "Slow-blinking contests"],
    lookingFor: "Companion", vaccinated: true, weight: "4.2 kg",
    adoptionAvailable: false, services: [],
    owner: { name: "Sana", city: "Pune", verified: false, responseRate: "85%" },
    posts: [
      { id: 1, image: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=400&h=400&fit=crop", caption: "Resting regal face 👑", likes: 428, time: "6h ago" },
      { id: 2, image: "https://images.unsplash.com/photo-1518717758536-85ae29035b6d?w=400&h=400&fit=crop", caption: "Supervising the household.", likes: 201, time: "4d ago" },
    ],
  },
  {
    id: 4, name: "Mango", breed: "Labrador Mix", age: "2 yrs", gender: "Male",
    distance: "0.4 km", compatibility: 91, location: "Powai, Mumbai",
    photos: [
      "https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=700&h=900&fit=crop",
      "https://images.unsplash.com/photo-1558788353-f76d92427f16?w=700&h=900&fit=crop",
    ],
    bio: "Water-obsessed, treat-motivated, and always ready for an adventure. Mango is great with kids, cats, and basically anyone who has food.",
    personality: ["Adventurous", "Loyal", "Goofy"],
    interests: ["Swimming", "Hiking", "Fetch"],
    activities: ["Lake swims", "Trail hikes", "Weekend road trips", "Fetch marathons"],
    lookingFor: "Walking Buddy", vaccinated: true, weight: "22 kg",
    adoptionAvailable: true, services: ["Available for group walks"],
    shelter: "PAWS Mumbai", daysWaiting: 23,
    adoptionStory: "Mango was rescued from the streets of Powai. He is fully trained, great with kids, and just waiting for the right family to take him swimming.",
    owner: { name: "Priya", city: "Mumbai", verified: true, responseRate: "95%" },
    posts: [
      { id: 1, image: "https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400&h=400&fit=crop", caption: "Lake day was a success 🏊", likes: 167, time: "2d ago" },
      { id: 2, image: "https://images.unsplash.com/photo-1558788353-f76d92427f16?w=400&h=400&fit=crop", caption: "Found the best trail 🌿", likes: 89, time: "1w ago" },
    ],
  },
  {
    id: 5, name: "Oreo", breed: "Dalmatian", age: "4 yrs", gender: "Male",
    distance: "1.8 km", compatibility: 78, location: "Thane West",
    photos: [
      "https://images.unsplash.com/photo-1518717758536-85ae29035b6d?w=700&h=900&fit=crop",
      "https://images.unsplash.com/photo-1606425271394-c3ca9aa1fc06?w=700&h=900&fit=crop",
    ],
    bio: "Spotted, speedy, and sweet. Loves long runs and is great with other large breeds. Oreo has never met a stranger and runs like the wind.",
    personality: ["Athletic", "Alert", "Friendly"],
    interests: ["Running", "Training", "Play fighting"],
    activities: ["10km runs", "Obstacle courses", "Fetch sprints", "Dog park racing"],
    lookingFor: "Running Buddy", vaccinated: true, weight: "27 kg",
    adoptionAvailable: true, services: [],
    shelter: "Friendicoes Delhi", daysWaiting: 38,
    adoptionStory: "Oreo came to us from a family that could no longer keep a large dog in their apartment. He's healthy, energetic, and needs a home with room to run.",
    owner: { name: "Jake", city: "Thane", verified: true, responseRate: "88%" },
    posts: [
      { id: 1, image: "https://images.unsplash.com/photo-1518717758536-85ae29035b6d?w=400&h=400&fit=crop", caption: "10km done. Barely broke a sweat. 💨", likes: 234, time: "1d ago" },
      { id: 2, image: "https://images.unsplash.com/photo-1606425271394-c3ca9aa1fc06?w=400&h=400&fit=crop", caption: "Race you to the park 🏁", likes: 118, time: "5d ago" },
    ],
  },
];

// Pets that auto-accept our request (for demo flow)
export const AUTO_ACCEPT_IDS = new Set([1, 2]);
// Pets that have already sent us a request (pre-seeded received requests)
export const INITIAL_RECEIVED = new Set([4, 5]);

// ─── Owner's multi-pet roster ─────────────────────────────────────────────────
export const OWNER_PETS: OwnerPet[] = [
  { id: 1, name: "Biscuit", photo: "https://images.unsplash.com/photo-1633722715463-d30f4f325e24?w=200&h=200&fit=crop", breed: "Golden Retriever", age: "4 yrs", species: "dog" },
  { id: 2, name: "Cheddar", photo: "https://images.unsplash.com/photo-1574158622682-e40e69881006?w=200&h=200&fit=crop", breed: "Orange Tabby",     age: "2 yrs", species: "cat" },
  { id: 3, name: "Pebbles", photo: "https://images.unsplash.com/photo-1425082661705-1834bfd09dca?w=200&h=200&fit=crop", breed: "Mini Lop Rabbit",  age: "1 yr",  species: "rabbit" },
];

// ─── Seed feed posts ──────────────────────────────────────────────────────────
export const INITIAL_FEED: FeedPost[] = [
  // ── Photo posts ──────────────────────────────────────────────────────────────
  {
    id: 201, type: "photo",
    petId: 0, ownerPetId: 1, petName: "Biscuit", petPhoto: "https://images.unsplash.com/photo-1633722715463-d30f4f325e24?w=120&h=120&fit=crop",
    breed: "Golden Retriever", ownerName: "Alex",
    image: "https://images.unsplash.com/photo-1552053831-71594a27632d?w=700&h=875&fit=crop",
    caption: "Golden hour at Bandstand. Some days are just made for this. 🌅",
    likes: 142, comments: 18, fires: 31, saves: 27,
    time: "2h ago", tags: ["Beach", "GoldenHour"], location: "Bandstand, Mumbai",
  },
  {
    id: 204, type: "photo",
    petId: 3, petName: "Luna", petPhoto: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=120&h=120&fit=crop",
    breed: "Persian Cat", ownerName: "Sana",
    image: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=700&h=875&fit=crop",
    caption: "Sunday sunbeam sessions. Disturb me and lose a finger. 😤☀️",
    likes: 534, comments: 71, fires: 143, saves: 112,
    time: "8h ago", tags: ["CatNap", "Sunday"], location: "Koregaon Park, Pune",
  },
  {
    id: 207, type: "photo",
    petId: 5, petName: "Oreo", petPhoto: "https://images.unsplash.com/photo-1518717758536-85ae29035b6d?w=120&h=120&fit=crop",
    breed: "Dalmatian", ownerName: "Rahul",
    image: "https://images.unsplash.com/photo-1537225228614-56cc3556d7ed?w=700&h=875&fit=crop",
    caption: "Sprint intervals at Carter Road. 8.2 km today. Who's keeping up? ⚡",
    likes: 198, comments: 31, fires: 62, saves: 44,
    time: "2d ago", tags: ["Running", "Fitness"], location: "Carter Road, Mumbai",
  },
  {
    id: 209, type: "photo",
    petId: 4, petName: "Mango", petPhoto: "https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=120&h=120&fit=crop",
    breed: "Labrador Mix", ownerName: "Priya",
    image: "https://images.unsplash.com/photo-1558788353-f76d92427f16?w=700&h=875&fit=crop",
    caption: "Found the best trail in Powai. He led the whole way. 🌿",
    likes: 167, comments: 29, fires: 54, saves: 38,
    time: "3d ago", tags: ["Hiking", "Adventure"], location: "Powai, Mumbai",
  },
  // ── Video posts ──────────────────────────────────────────────────────────────
  {
    id: 202, type: "video",
    petId: 1, petName: "Bruno", petPhoto: "https://images.unsplash.com/photo-1552053831-71594a27632d?w=120&h=120&fit=crop",
    breed: "Golden Retriever", ownerName: "Meena",
    videoThumb: "https://images.unsplash.com/photo-1601758124510-52d02ddb7cbd?w=800&h=450&fit=crop",
    videoDuration: "0:42",
    caption: "First time catching the frisbee on the run. Future agility champion? 🥏",
    likes: 289, comments: 42, fires: 87, saves: 61,
    time: "4h ago", tags: ["Fetch", "Training"], location: "Juhu Beach, Mumbai",
  },
  {
    id: 205, type: "video",
    petId: 2, petName: "Coco", petPhoto: "https://images.unsplash.com/photo-1606425271394-c3ca9aa1fc06?w=120&h=120&fit=crop",
    breed: "Toy Poodle", ownerName: "Dev",
    videoThumb: "https://images.unsplash.com/photo-1583337130417-3346a1be7dee?w=800&h=450&fit=crop",
    videoDuration: "1:06",
    caption: "Conquered the full agility circuit without a single knock. We trained for this 🏆",
    likes: 413, comments: 58, fires: 121, saves: 87,
    time: "1d ago", tags: ["Agility", "Training"], location: "Andheri, Mumbai",
  },
  {
    id: 210, type: "video",
    petId: 0, ownerPetId: 3, petName: "Pebbles", petPhoto: "https://images.unsplash.com/photo-1425082661705-1834bfd09dca?w=120&h=120&fit=crop",
    breed: "Mini Lop Rabbit", ownerName: "Alex",
    videoThumb: "https://images.unsplash.com/photo-1425082661705-1834bfd09dca?w=800&h=450&fit=crop",
    videoDuration: "0:31",
    caption: "Pebbles has been perfecting her hop-stop-flop routine and it's everything 🐰✨",
    likes: 308, comments: 47, fires: 91, saves: 66,
    time: "4d ago", tags: ["Rabbit", "Cute"],
  },
  // ── Text posts ───────────────────────────────────────────────────────────────
  {
    id: 203, type: "text",
    petId: 2, petName: "Coco", petPhoto: "https://images.unsplash.com/photo-1606425271394-c3ca9aa1fc06?w=120&h=120&fit=crop",
    breed: "Toy Poodle", ownerName: "Dev",
    textBg: "linear-gradient(145deg,#1A8C6A 0%,#0D5A44 100%)",
    caption: "Every walk is a new adventure. Every stranger is a friend you haven't sniffed yet.",
    likes: 411, comments: 67, fires: 108, saves: 89,
    time: "6h ago", tags: ["Wisdom"],
  },
  {
    id: 206, type: "text",
    petId: 0, ownerPetId: 2, petName: "Cheddar", petPhoto: "https://images.unsplash.com/photo-1574158622682-e40e69881006?w=120&h=120&fit=crop",
    breed: "Orange Tabby", ownerName: "Alex",
    textBg: "linear-gradient(145deg,#7C3AED 0%,#4C1D95 100%)",
    caption: "Sleep is not laziness. It is an Olympic sport and I am the defending gold medallist.",
    likes: 621, comments: 94, fires: 178, saves: 134,
    time: "1d ago", tags: ["CatLife", "Monday"],
  },
  {
    id: 208, type: "text",
    petId: 0, ownerPetId: 1, petName: "Biscuit", petPhoto: "https://images.unsplash.com/photo-1633722715463-d30f4f325e24?w=120&h=120&fit=crop",
    breed: "Golden Retriever", ownerName: "Alex",
    textBg: "linear-gradient(145deg,#E8540A 0%,#B83E00 100%)",
    caption: "Life is short. Fetch more balls. Eat more treats. Love harder.",
    likes: 892, comments: 134, fires: 243, saves: 198,
    time: "3d ago", tags: ["Motivation"],
  },
];

// ─── Services marketplace data ────────────────────────────────────────────────

export interface ServiceOffering { id: number; name: string; duration: string; price: number; description: string; }
export interface ReviewItem { author: string; avatar: string; rating: number; text: string; time: string; }
export interface ServiceProvider {
  id: number; name: string; category: string; categorySlug: string;
  tagline: string; rating: number; reviews: number; distance: string;
  location: string; responseTime: string; yearsExp: number;
  verified: boolean; gpidAccepted: boolean; sponsored?: boolean; badge?: string;
  photos: string[]; about: string;
  services: ServiceOffering[];
  reviewItems: ReviewItem[];
  availability: string[];
}

export const SERVICE_CATEGORIES = [
  { slug: "grooming",    label: "Grooming",      emoji: "✂️",  color: "#9B6DD9" },
  { slug: "vet",         label: "Veterinary",    emoji: "🩺",  color: TEAL },
  { slug: "boarding",    label: "Boarding",      emoji: "🏠",  color: "#3B82F6" },
  { slug: "walking",     label: "Dog Walking",   emoji: "🦮",  color: ORANGE },
  { slug: "sitting",     label: "Pet Sitting",   emoji: "🛋️", color: "#F59E0B" },
  { slug: "training",    label: "Training",      emoji: "🎓",  color: INK },
  { slug: "taxi",        label: "Pet Taxi",       emoji: "🚖",  color: "#EF4444" },
  { slug: "daycare",     label: "Day Care",      emoji: "☀️",  color: "#F97316" },
  { slug: "emergency",   label: "Emergency",     emoji: "🚨",  color: ROSE },
  { slug: "photography", label: "Photography",   emoji: "📷",  color: "#6B7280" },
];

export const SERVICE_PROVIDERS: ServiceProvider[] = [
  {
    id: 1, name: "PawSpa Mumbai", category: "Grooming", categorySlug: "grooming",
    tagline: "Luxury grooming for dogs & cats",
    rating: 4.9, reviews: 328, distance: "0.9 km", location: "Bandra West, Mumbai",
    responseTime: "~15 min", yearsExp: 8, verified: true, gpidAccepted: true, sponsored: true, badge: "Top Rated",
    photos: [
      "https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=700&h=450&fit=crop",
      "https://images.unsplash.com/photo-1552053831-71594a27632d?w=700&h=450&fit=crop",
    ],
    about: "Mumbai's most-loved pet grooming salon. We use only organic, pet-safe products. Each session includes a full body massage, nail trim, ear cleaning, and a blueberry facial. Our groomers are certified with 40+ collective years of experience.",
    services: [
      { id: 1, name: "Basic Bath & Brush", duration: "60 min", price: 499, description: "Shampoo, blow-dry, brush out, and ear cleaning." },
      { id: 2, name: "Full Groom Package", duration: "90 min", price: 799, description: "Bath, breed-specific haircut, nail trim, ear cleaning, blueberry facial." },
      { id: 3, name: "De-shedding Treatment", duration: "75 min", price: 649, description: "Deep conditioning + de-shed treatment for heavy shedders." },
      { id: 4, name: "Puppy's First Groom", duration: "45 min", price: 399, description: "Gentle introduction to grooming for pups under 6 months." },
    ],
    reviewItems: [
      { author: "Meena R.", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=60&h=60&fit=crop", rating: 5, text: "Bruno looks and smells amazing. The team is so gentle and loving. Will never go anywhere else!", time: "2 days ago" },
      { author: "Priya K.", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=60&h=60&fit=crop", rating: 5, text: "Mango absolutely loves coming here. The de-shedding treatment is a lifesaver.", time: "1 week ago" },
      { author: "Arun S.", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=60&h=60&fit=crop", rating: 4, text: "Great service, friendly staff. Parking can be tricky on weekends.", time: "2 weeks ago" },
    ],
    availability: ["Mon","Tue","Wed","Thu","Fri","Sat"],
  },
  {
    id: 2, name: "Dr. Sharma Pet Clinic", category: "Veterinary", categorySlug: "vet",
    tagline: "Comprehensive care for your companions",
    rating: 4.8, reviews: 512, distance: "1.4 km", location: "Juhu, Mumbai",
    responseTime: "~5 min", yearsExp: 15, verified: true, gpidAccepted: true, badge: "GPID Verified",
    photos: [
      "https://images.unsplash.com/photo-1614583225154-5fcdda07019e?w=700&h=450&fit=crop",
      "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=700&h=450&fit=crop",
    ],
    about: "Dr. Ravi Sharma brings 15 years of veterinary expertise. Full-spectrum care including diagnostics, surgery, vaccination, dental care, and nutrition counselling. GPID health records auto-sync after every visit.",
    services: [
      { id: 1, name: "General Consultation", duration: "30 min", price: 499, description: "Full physical exam + health assessment + prescription if needed." },
      { id: 2, name: "Vaccination Package", duration: "20 min", price: 899, description: "Core + non-core vaccines + GPID health record update." },
      { id: 3, name: "Dental Cleaning", duration: "60 min", price: 2499, description: "Ultrasonic scaling, polishing, and post-care guidance." },
      { id: 4, name: "Annual Wellness Check", duration: "45 min", price: 1299, description: "Comprehensive wellness exam + blood panel + nutrition review." },
    ],
    reviewItems: [
      { author: "Dev M.", avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=60&h=60&fit=crop", rating: 5, text: "Dr. Sharma is the best. He explains everything so clearly and Coco loves him.", time: "3 days ago" },
      { author: "Sana T.", avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=60&h=60&fit=crop", rating: 5, text: "The GPID sync is so convenient. Luna's records are always up to date.", time: "5 days ago" },
    ],
    availability: ["Mon","Tue","Wed","Thu","Fri"],
  },
  {
    id: 3, name: "Alpha Paws Training", category: "Training", categorySlug: "training",
    tagline: "Science-based positive reinforcement",
    rating: 4.7, reviews: 194, distance: "2.1 km", location: "Powai, Mumbai",
    responseTime: "~1 hr", yearsExp: 6, verified: true, gpidAccepted: false,
    photos: [
      "https://images.unsplash.com/photo-1552053831-71594a27632d?w=700&h=450&fit=crop",
      "https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=700&h=450&fit=crop",
    ],
    about: "Certified trainers using only positive reinforcement — no choke chains, no e-collars, no fear. We help dogs become happy, confident, and well-mannered members of your family.",
    services: [
      { id: 1, name: "Puppy Basics (4 sessions)", duration: "45 min each", price: 2999, description: "Sit, stay, come, leave it, leash walking fundamentals." },
      { id: 2, name: "Behaviour Correction", duration: "60 min", price: 1499, description: "Targeted session for reactivity, aggression, or anxiety." },
      { id: 3, name: "Advanced Obedience", duration: "60 min", price: 1299, description: "Off-leash reliability, advanced commands, distraction training." },
    ],
    reviewItems: [
      { author: "Jake F.", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=60&h=60&fit=crop", rating: 5, text: "Oreo was pulling like crazy. After 4 sessions he's a different dog. Absolutely worth every rupee.", time: "1 week ago" },
    ],
    availability: ["Tue","Thu","Sat","Sun"],
  },
  {
    id: 4, name: "Happy Tails Boarding", category: "Boarding", categorySlug: "boarding",
    tagline: "Home-away-from-home for your pet",
    rating: 4.6, reviews: 267, distance: "1.8 km", location: "Andheri West, Mumbai",
    responseTime: "~30 min", yearsExp: 4, verified: true, gpidAccepted: true, badge: "New",
    photos: [
      "https://images.unsplash.com/photo-1518717758536-85ae29035b6d?w=700&h=450&fit=crop",
      "https://images.unsplash.com/photo-1558788353-f76d92427f16?w=700&h=450&fit=crop",
    ],
    about: "Boutique pet boarding with only 10 guests at a time — so your pet always gets personal attention. Includes daily walks, playtime, meals, and bedtime cuddles. Photo updates sent every evening.",
    services: [
      { id: 1, name: "Overnight Boarding", duration: "Per night", price: 899, description: "Includes 2 walks, meals, playtime, and an evening update photo." },
      { id: 2, name: "Weekend Getaway", duration: "2 nights", price: 1599, description: "Discounted 2-night stay with a bath on departure day." },
      { id: 3, name: "Day Care", duration: "8 hrs", price: 499, description: "Drop off and pick up same day. Includes meals and play." },
    ],
    reviewItems: [
      { author: "Priya K.", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=60&h=60&fit=crop", rating: 5, text: "The photo updates every evening put my mind at ease completely. Mango came back so happy.", time: "4 days ago" },
      { author: "Meena R.", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=60&h=60&fit=crop", rating: 4, text: "Very attentive and professional. Bruno came back happy and well-fed.", time: "2 weeks ago" },
    ],
    availability: ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"],
  },
  {
    id: 5, name: "WalkMyPet", category: "Dog Walking", categorySlug: "walking",
    tagline: "GPS-tracked walks & adventure outings",
    rating: 4.5, reviews: 441, distance: "0.5 km", location: "Khar, Mumbai",
    responseTime: "~10 min", yearsExp: 3, verified: true, gpidAccepted: false, sponsored: true,
    photos: [
      "https://images.unsplash.com/photo-1558788353-f76d92427f16?w=700&h=450&fit=crop",
      "https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=700&h=450&fit=crop",
    ],
    about: "GPS-tracked walks with live location sharing. All walkers are background-verified, pet-first-aid certified, and dog-behaviour trained. We cover Khar, Bandra, Santacruz, and Juhu.",
    services: [
      { id: 1, name: "Solo Walk", duration: "30 min", price: 299, description: "One-on-one walk with GPS tracking and photo update." },
      { id: 2, name: "Group Walk (up to 4)", duration: "45 min", price: 199, description: "Small group walk — great for socialisation." },
      { id: 3, name: "Adventure Outing", duration: "90 min", price: 549, description: "Longer park or beach outing with enrichment activities." },
    ],
    reviewItems: [
      { author: "Arun S.", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=60&h=60&fit=crop", rating: 5, text: "The GPS tracking is brilliant. I can watch the route in real time. Biscuit comes back tired and happy every time.", time: "1 day ago" },
    ],
    availability: ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"],
  },
  {
    id: 6, name: "Cozy Paws Sitting", category: "Pet Sitting", categorySlug: "sitting",
    tagline: "In-home care when you're away",
    rating: 4.8, reviews: 156, distance: "1.1 km", location: "Santacruz West, Mumbai",
    responseTime: "~20 min", yearsExp: 5, verified: true, gpidAccepted: true,
    photos: [
      "https://images.unsplash.com/photo-1606425271394-c3ca9aa1fc06?w=700&h=450&fit=crop",
      "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=700&h=450&fit=crop",
    ],
    about: "Professional in-home pet sitting so your pet stays comfortable in their own environment. Includes feeding, playtime, toilet breaks, and regular photo updates throughout the day.",
    services: [
      { id: 1, name: "Drop-in Visit", duration: "30 min", price: 249, description: "Feeding, toilet break, and playtime. Perfect for busy days." },
      { id: 2, name: "Half-day Sitting", duration: "4 hrs", price: 599, description: "Extended in-home care with multiple meals and walks." },
      { id: 3, name: "Overnight Sitting", duration: "12 hrs", price: 1299, description: "Sitter stays overnight at your home. Full care and companionship." },
    ],
    reviewItems: [
      { author: "Sana T.", avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=60&h=60&fit=crop", rating: 5, text: "Luna doesn't even notice I'm gone. The sitter sends the most adorable photos.", time: "3 days ago" },
    ],
    availability: ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"],
  },
  {
    id: 7, name: "PetCab Mumbai", category: "Pet Taxi", categorySlug: "taxi",
    tagline: "Safe, stress-free pet transport",
    rating: 4.4, reviews: 98, distance: "2.3 km", location: "Vile Parle, Mumbai",
    responseTime: "~25 min", yearsExp: 2, verified: true, gpidAccepted: false,
    photos: [
      "https://images.unsplash.com/photo-1558788353-f76d92427f16?w=700&h=450&fit=crop",
    ],
    about: "AC vehicles with professional pet handlers for vet visits, grooming appointments, or airport transfers. All cabs are equipped with secure crates and calming accessories.",
    services: [
      { id: 1, name: "Local Transfer", duration: "Up to 10 km", price: 349, description: "Door-to-door pet transport within the city." },
      { id: 2, name: "Vet Shuttle", duration: "Round trip", price: 549, description: "Round trip with wait time for vet appointments." },
      { id: 3, name: "Airport Transfer", duration: "Fixed route", price: 999, description: "Pet-friendly airport drop or pickup with handler support." },
    ],
    reviewItems: [
      { author: "Dev M.", avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=60&h=60&fit=crop", rating: 4, text: "Coco was calm the whole ride. The handler was super professional and gentle.", time: "1 week ago" },
    ],
    availability: ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"],
  },
  {
    id: 8, name: "PetSnap Photography", category: "Photography", categorySlug: "photography",
    tagline: "Pet portraits you'll treasure forever",
    rating: 4.9, reviews: 87, distance: "3.2 km", location: "Colaba, Mumbai",
    responseTime: "~2 hrs", yearsExp: 5, verified: false, gpidAccepted: false,
    photos: [
      "https://images.unsplash.com/photo-1552053831-71594a27632d?w=700&h=450&fit=crop",
      "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=700&h=450&fit=crop",
    ],
    about: "Specialising exclusively in pet portraiture. Every session is relaxed and pet-paced — we shoot on location at parks, beaches, or your home to capture your pet naturally.",
    services: [
      { id: 1, name: "Mini Session", duration: "45 min", price: 2499, description: "15 edited digital photos at 1 location." },
      { id: 2, name: "Full Session", duration: "2 hrs", price: 4999, description: "40+ edited digital photos at 2 locations + printed album." },
      { id: 3, name: "Family + Pet Portrait", duration: "90 min", price: 3999, description: "Family session including pets + 25 edited photos." },
    ],
    reviewItems: [
      { author: "Sana T.", avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=60&h=60&fit=crop", rating: 5, text: "Absolutely stunning photos. Luna cooperated better than expected and the results are breathtaking.", time: "3 weeks ago" },
    ],
    availability: ["Sat","Sun"],
  },
];

// ─── Dashboard mock data ──────────────────────────────────────────────────────

export interface ServiceCard { id: number; name: string; category: string; provider: string; rating: number; reviews: number; price: string; image: string; sponsored?: boolean; badge?: string; }
export interface ShopItem { id: number; name: string; brand: string; price: string; originalPrice?: string; image: string; rating: number; tag?: string; }
export interface EventItem { id: number; name: string; date: string; location: string; image: string; attendees: number; price: string; }
export interface AdoptablePet {
  id: number; name: string; breed: string; age: string; shelter: string; image: string;
  urgent?: boolean; story: string; daysWaiting: number; location: string;
}

export const HOME_SERVICES: ServiceCard[] = [
  { id: 1, name: "Premium Dog Grooming", category: "Grooming", provider: "PawSpa Mumbai", rating: 4.9, reviews: 328, price: "₹799", image: "https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=300&h=200&fit=crop", badge: "Top Rated" },
  { id: 2, name: "Vet Consultation", category: "Veterinary", provider: "Dr. Sharma Clinic", rating: 4.8, reviews: 512, price: "₹499", image: "https://images.unsplash.com/photo-1614583225154-5fcdda07019e?w=300&h=200&fit=crop", badge: "GPID Verified", sponsored: true },
  { id: 3, name: "Dog Training Session", category: "Training", provider: "Alpha Paws", rating: 4.7, reviews: 194, price: "₹1,299", image: "https://images.unsplash.com/photo-1552053831-71594a27632d?w=300&h=200&fit=crop" },
  { id: 4, name: "Pet Boarding", category: "Boarding", provider: "Happy Tails Stay", rating: 4.6, reviews: 267, price: "₹899/night", image: "https://images.unsplash.com/photo-1518717758536-85ae29035b6d?w=300&h=200&fit=crop", badge: "New" },
  { id: 5, name: "Dog Walking", category: "Walking", provider: "WalkMyPet", rating: 4.5, reviews: 441, price: "₹299/walk", image: "https://images.unsplash.com/photo-1558788353-f76d92427f16?w=300&h=200&fit=crop", sponsored: true },
];

export const HOME_SHOP: ShopItem[] = [
  { id: 1, name: "Orthopedic Dog Bed", brand: "PawComfort", price: "₹2,499", originalPrice: "₹3,299", image: "https://images.unsplash.com/photo-1560807707-8cc77767d783?w=200&h=200&fit=crop", rating: 4.8, tag: "Best Seller" },
  { id: 2, name: "Grain-Free Kibble 5kg", brand: "NutriPaw", price: "₹1,899", image: "https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=200&h=200&fit=crop", rating: 4.7 },
  { id: 3, name: "Interactive Puzzle Toy", brand: "BrainBone", price: "₹699", originalPrice: "₹999", image: "https://images.unsplash.com/photo-1552053831-71594a27632d?w=200&h=200&fit=crop", rating: 4.6, tag: "30% Off" },
  { id: 4, name: "LED Safety Collar", brand: "SafeGlow", price: "₹549", image: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=200&h=200&fit=crop", rating: 4.5 },
];

export const HOME_EVENTS: EventItem[] = [
  { id: 1, name: "Pawsome Pet Carnival", date: "Sat, 19 Jul", location: "Juhu Beach, Mumbai", image: "https://images.unsplash.com/photo-1558788353-f76d92427f16?w=300&h=180&fit=crop", attendees: 342, price: "Free" },
  { id: 2, name: "Dog Agility Championship", date: "Sun, 20 Jul", location: "MMRDA Grounds", image: "https://images.unsplash.com/photo-1552053831-71594a27632d?w=300&h=180&fit=crop", attendees: 128, price: "₹200" },
  { id: 3, name: "Adoption Awareness Walk", date: "Sat, 26 Jul", location: "Bandstand, Bandra", image: "https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=300&h=180&fit=crop", attendees: 89, price: "Free" },
];

export const HOME_ADOPTION: AdoptablePet[] = [
  {
    id: 10, name: "Rocky", breed: "Indie Mix", age: "1 yr", shelter: "PAWS Mumbai",
    image: "https://images.unsplash.com/photo-1558788353-f76d92427f16?w=600&h=800&fit=crop",
    urgent: true, daysWaiting: 47, location: "Bandra, Mumbai",
    story: "Found alone near the railway tracks. Rocky is gentle, loves everyone he meets, and still wags his tail every single morning. He just needs someone to take him home.",
  },
  {
    id: 11, name: "Whiskers", breed: "Tabby Cat", age: "2 yrs", shelter: "Cat Café Trust",
    image: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=600&h=800&fit=crop",
    daysWaiting: 29, location: "Andheri, Mumbai",
    story: "Whiskers came to us after her previous family relocated. She is calm, affectionate, and spends hours just watching the world go by from the windowsill.",
  },
  {
    id: 12, name: "Buddy", breed: "Beagle Mix", age: "3 yrs", shelter: "Friendicoes Delhi",
    image: "https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=600&h=800&fit=crop",
    urgent: true, daysWaiting: 61, location: "Hauz Khas, Delhi",
    story: "Buddy waited 61 days and counting. He greets every visitor with the same hopeful eyes, never giving up. He's trained, vaccinated, and so ready to love you.",
  },
  {
    id: 13, name: "Mittens", breed: "Persian Mix", age: "4 yrs", shelter: "PAWS Mumbai",
    image: "https://images.unsplash.com/photo-1606425271394-c3ca9aa1fc06?w=600&h=800&fit=crop",
    daysWaiting: 18, location: "Powai, Mumbai",
    story: "Mittens is a serene soul who loves slow mornings and soft blankets. She was surrendered by her elderly owner and is looking for a quiet home where she can finally settle.",
  },
];

// Photo options for post creation
export const POST_PHOTO_OPTIONS = [
  "https://images.unsplash.com/photo-1552053831-71594a27632d?w=600&h=600&fit=crop",
  "https://images.unsplash.com/photo-1633722715463-d30f4f325e24?w=600&h=600&fit=crop",
  "https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=600&h=600&fit=crop",
  "https://images.unsplash.com/photo-1606425271394-c3ca9aa1fc06?w=600&h=600&fit=crop",
  "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=600&h=600&fit=crop",
  "https://images.unsplash.com/photo-1518717758536-85ae29035b6d?w=600&h=600&fit=crop",
  "https://images.unsplash.com/photo-1537225228614-56cc3556d7ed?w=600&h=600&fit=crop",
  "https://images.unsplash.com/photo-1558788353-f76d92427f16?w=600&h=600&fit=crop",
  "https://images.unsplash.com/photo-1583337130417-3346a1be7dee?w=600&h=600&fit=crop",
];

// ─── Shop Data ───────────────────────────────────────────────────────────────
export const SHOP_CATEGORIES = [
  { slug: "food",       label: "Food",            emoji: "🥣", color: "#E8540A" },
  { slug: "treats",     label: "Treats",          emoji: "🦴", color: "#F5A623" },
  { slug: "toys",       label: "Toys",            emoji: "🎾", color: "#3B82F6" },
  { slug: "accessories",label: "Accessories",     emoji: "🎀", color: "#9B6DD9" },
  { slug: "clothing",   label: "Clothing",        emoji: "👕", color: "#EF4444" },
  { slug: "grooming",   label: "Grooming",        emoji: "✂️", color: "#1A8C6A" },
  { slug: "health",     label: "Health",          emoji: "💊", color: "#06B6D4" },
  { slug: "beds",       label: "Beds",            emoji: "🛏️", color: "#8B5CF6" },
  { slug: "collars",    label: "Collars",         emoji: "🔗", color: "#F97316" },
  { slug: "leashes",    label: "Leashes",         emoji: "🪢", color: "#6B7280" },
];

export interface ShopProduct {
  id: number; name: string; brand: string; category: string; price: number; originalPrice?: number;
  rating: number; reviews: number; image: string; images: string[];
  description: string; tags: string[]; inStock: boolean; badge?: string;
  variants?: string[];
}

export const SHOP_PRODUCTS: ShopProduct[] = [
  {
    id: 1, name: "Royal Canin Golden Retriever Adult", brand: "Royal Canin", category: "food",
    price: 2499, originalPrice: 2999, rating: 4.8, reviews: 1243,
    image: "https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=400&h=400&fit=crop",
    images: [
      "https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=600&h=600&fit=crop",
      "https://images.unsplash.com/photo-1601758003122-53c40e686a19?w=600&h=600&fit=crop",
    ],
    description: "Breed-specific dry food tailored for Golden Retrievers. Supports healthy joints, heart, and a shiny coat. Made with high-quality proteins and omega-3 fatty acids.",
    tags: ["Dry Food", "Adult", "Golden Retriever", "Vet Recommended"],
    inStock: true, badge: "Best Seller", variants: ["3kg", "6kg", "12kg"],
  },
  {
    id: 2, name: "Himalaya Healthy Pet Snacks", brand: "Himalaya", category: "treats",
    price: 349, originalPrice: 399, rating: 4.5, reviews: 567,
    image: "https://images.unsplash.com/photo-1568640347023-a616a30bc3bd?w=400&h=400&fit=crop",
    images: ["https://images.unsplash.com/photo-1568640347023-a616a30bc3bd?w=600&h=600&fit=crop"],
    description: "Natural grain-free treats with real chicken. Perfect for training and rewarding good behaviour. No artificial colours or preservatives.",
    tags: ["Grain Free", "Natural", "Training Treats"],
    inStock: true, badge: "20% Off",
  },
  {
    id: 3, name: "Kong Classic Fetch Ball", brand: "Kong", category: "toys",
    price: 799, rating: 4.9, reviews: 2108,
    image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=400&fit=crop",
    images: ["https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&h=600&fit=crop"],
    description: "The iconic bouncy ball that dogs love. Made from ultra-durable natural rubber. Floats in water, perfect for fetch and chewing.",
    tags: ["Interactive", "Fetch", "Durable", "Rubber"],
    inStock: true, badge: "Top Rated", variants: ["Small", "Medium", "Large"],
  },
  {
    id: 4, name: "Ruffwear Front Range Harness", brand: "Ruffwear", category: "accessories",
    price: 3499, originalPrice: 3999, rating: 4.7, reviews: 891,
    image: "https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400&h=400&fit=crop",
    images: ["https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=600&h=600&fit=crop"],
    description: "Everyday harness with two attachment points for control and safety. Padded chest and belly panels for all-day comfort. Reflective trim for low-light visibility.",
    tags: ["Harness", "No-Pull", "Reflective", "Padded"],
    inStock: true, variants: ["XS", "S", "M", "L", "XL"],
  },
  {
    id: 5, name: "Pawsome Cozy Winter Jacket", brand: "Pawsome", category: "clothing",
    price: 1299, originalPrice: 1599, rating: 4.3, reviews: 342,
    image: "https://images.unsplash.com/photo-1583337130417-3346a1be7dee?w=400&h=400&fit=crop",
    images: ["https://images.unsplash.com/photo-1583337130417-3346a1be7dee?w=600&h=600&fit=crop"],
    description: "Warm, waterproof jacket with fleece lining. Easy velcro closure for fuss-free dressing. Available in multiple colours. Keeps your pet cosy in cold weather.",
    tags: ["Winter", "Waterproof", "Fleece", "Warm"],
    inStock: true, badge: "Winter Pick", variants: ["S", "M", "L", "XL"],
  },
  {
    id: 6, name: "Wahl Pet Grooming Kit Pro", brand: "Wahl", category: "grooming",
    price: 2199, originalPrice: 2799, rating: 4.6, reviews: 720,
    image: "https://images.unsplash.com/photo-1601758003122-53c40e686a19?w=400&h=400&fit=crop",
    images: ["https://images.unsplash.com/photo-1601758003122-53c40e686a19?w=600&h=600&fit=crop"],
    description: "Complete professional grooming kit with 9-piece attachment set. Low-noise motor for stress-free grooming. Cordless with 4-hour battery life.",
    tags: ["Clippers", "Cordless", "Professional", "Low Noise"],
    inStock: true,
  },
  {
    id: 7, name: "Beaphar Tick & Flea Spot-On", brand: "Beaphar", category: "health",
    price: 649, originalPrice: 799, rating: 4.4, reviews: 1085,
    image: "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=400&h=400&fit=crop",
    images: ["https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=600&h=600&fit=crop"],
    description: "Fast-acting spot-on treatment that kills and repels fleas and ticks for up to 4 weeks. Safe for dogs over 2kg. Vet recommended formula.",
    tags: ["Flea Treatment", "Tick", "Spot-On", "Vet Approved"],
    inStock: true, badge: "Vet Pick", variants: ["Small Dogs", "Large Dogs"],
  },
  {
    id: 8, name: "FurHaven Orthopedic Sofa Bed", brand: "FurHaven", category: "beds",
    price: 3999, originalPrice: 4999, rating: 4.8, reviews: 445,
    image: "https://images.unsplash.com/photo-1524594152303-9fd13543fe6e?w=400&h=400&fit=crop",
    images: ["https://images.unsplash.com/photo-1524594152303-9fd13543fe6e?w=600&h=600&fit=crop"],
    description: "Memory foam orthopedic bed with egg-crate foam base. Ideal for senior pets or those with joint issues. Removable, machine-washable cover.",
    tags: ["Orthopedic", "Memory Foam", "Washable", "Senior Pets"],
    inStock: true, badge: "Premium", variants: ["Medium", "Large", "Jumbo"],
  },
  {
    id: 9, name: "Halo Rechargeable LED Safety Collar", brand: "Halo", category: "collars",
    price: 1499, rating: 4.6, reviews: 612,
    image: "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=400&h=400&fit=crop",
    images: ["https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=600&h=600&fit=crop"],
    description: "USB rechargeable LED collar for night visibility. Waterproof with 3 light modes. Adjustable and comfortable for all-day wear.",
    tags: ["LED", "Night Safety", "Rechargeable", "Waterproof"],
    inStock: true, variants: ["S", "M", "L"],
  },
  {
    id: 10, name: "EzyDog Zero Shock Leash", brand: "EzyDog", category: "leashes",
    price: 1899, originalPrice: 2199, rating: 4.7, reviews: 389,
    image: "https://images.unsplash.com/photo-1452570053594-1b985d6ea890?w=400&h=400&fit=crop",
    images: ["https://images.unsplash.com/photo-1452570053594-1b985d6ea890?w=600&h=600&fit=crop"],
    description: "Shock-absorbing bungee leash that reduces sudden jerks. Comfortable neoprene handle. Reflective stitching and sturdy carabiner clip.",
    tags: ["Bungee", "Shock Absorb", "Reflective", "Neoprene Handle"],
    inStock: true,
  },
  {
    id: 11, name: "Acana Grain-Free Puppy Large Breed", brand: "Acana", category: "food",
    price: 3299, originalPrice: 3799, rating: 4.9, reviews: 876,
    image: "https://images.unsplash.com/photo-1601758003122-53c40e686a19?w=400&h=400&fit=crop",
    images: ["https://images.unsplash.com/photo-1601758003122-53c40e686a19?w=600&h=600&fit=crop"],
    description: "60% quality animal ingredients. Grain-free formula with WholePrey ratios of fresh meat, organs, and bone. Supports healthy growth.",
    tags: ["Puppy", "Grain Free", "Large Breed", "High Protein"],
    inStock: true, badge: "Premium", variants: ["2kg", "6kg", "11.4kg"],
  },
  {
    id: 12, name: "Trixie Activity Flip Board", brand: "Trixie", category: "toys",
    price: 1199, rating: 4.5, reviews: 534,
    image: "https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400&h=400&fit=crop",
    images: ["https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=600&h=600&fit=crop"],
    description: "Mental stimulation puzzle with flaps, wheels, and cones. Hide treats to keep your dog engaged and mentally sharp. Dishwasher safe.",
    tags: ["Puzzle", "Mental Stimulation", "Interactive", "Dishwasher Safe"],
    inStock: true,
  },
];

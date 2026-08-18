/**
 * Static option lists used by the web forms.
 *
 * These mirror the constants declared inside the mobile screen modules
 * (src/app/OnboardingScreens.tsx and src/app/ProfileScreens.tsx). They are
 * re-declared here rather than imported because those modules are whole
 * screens — importing one drags ~1,500 lines of mobile UI, its icon set and
 * its sibling screens into the web bundle just to read an array of strings.
 *
 * They are presentation option lists, not business logic: the reducer and seed
 * data in src/app remain the single source of truth for everything behavioural.
 * If you add an option in the mobile app, add it here too.
 */

/** Sample pet avatars offered during registration. */
export const ONBOARDING_PHOTOS = [
  "https://images.unsplash.com/photo-1633722715463-d30f4f325e24?w=400&h=400&fit=crop",
  "https://images.unsplash.com/photo-1552053831-71594a27632d?w=400&h=400&fit=crop",
  "https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400&h=400&fit=crop",
  "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=400&h=400&fit=crop",
  "https://images.unsplash.com/photo-1606425271394-c3ca9aa1fc06?w=400&h=400&fit=crop",
  "https://images.unsplash.com/photo-1518717758536-85ae29035b6d?w=400&h=400&fit=crop",
];

export const PERSONALITY_OPTIONS = [
  "Friendly",
  "Playful",
  "Gentle",
  "Loyal",
  "Energetic",
  "Curious",
  "Calm",
  "Protective",
  "Goofy",
  "Athletic",
  "Affectionate",
  "Independent",
];

export const INTEREST_OPTIONS = [
  "Park runs",
  "Swimming",
  "Fetch",
  "Cuddles",
  "Agility",
  "Training",
  "Hiking",
  "Socialising",
  "Treats",
  "Running",
  "Sunbathing",
];

export const LOOKING_FOR_OPTIONS = [
  "Playmate",
  "Playdate",
  "Walking Buddy",
  "Running Buddy",
  "Companion",
  "Breeding",
];

/** Owner avatar choices on the profile editor. */
export const OWNER_AVATAR_OPTIONS = [
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=face",
  "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop&crop=face",
  "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop&crop=face",
  "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&h=200&fit=crop&crop=face",
  "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&h=200&fit=crop&crop=face",
  "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=200&h=200&fit=crop&crop=face",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop&crop=face",
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop&crop=face",
];

/** Community pets shown in the stories rail. */
export const STORY_PETS = [
  { name: "Bruno", photo: "https://images.unsplash.com/photo-1552053831-71594a27632d?w=100&h=100&fit=crop" },
  { name: "Coco", photo: "https://images.unsplash.com/photo-1606425271394-c3ca9aa1fc06?w=100&h=100&fit=crop" },
  { name: "Luna", photo: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=100&h=100&fit=crop" },
  { name: "Mango", photo: "https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=100&h=100&fit=crop" },
  { name: "Oreo", photo: "https://images.unsplash.com/photo-1518717758536-85ae29035b6d?w=100&h=100&fit=crop" },
];

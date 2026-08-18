# Noah Pet App — React Mobile UI Implementation Plan

## Context

The user wants a high-fidelity mobile UI for **NOAH** — a global pet ID and welfare platform combining pet social networking, a Global Pet ID (GPID) registry, and a vetted services marketplace. The design must follow the NOAH design system extracted from the attached PDF and implement the pet owner primary user flow from the user flow HTML document.

The deliverable is a single self-contained React app (`src/app/App.tsx`) that simulates a mobile app experience in the browser, with screen navigation driven by React state. We design feature-by-feature starting from onboarding.

---

## Design System Tokens (from NOAH.pdf)

### Fonts
- **Display/Headings**: Zilla Slab Bold (Google Fonts)
- **Body/UI**: Nunito Regular / SemiBold / Bold (Google Fonts)

### Color Palette (to replace theme.css tokens)
- `--background`: `#ECEFE2` (warm paper)
- `--foreground`: `#1F3A2E` (deep ink green)
- `--card`: `#F5F7EE` (surface default — slightly lighter paper)
- `--primary`: `#E8540A` (amber orange — CTA, action)
- `--primary-foreground`: `#FFFFFF`
- `--secondary`: `#F0EAD6` (surface warm — social accent)
- `--muted`: `#D4D8C8` (subtle borders)
- `--muted-foreground`: `#5A7260` (secondary text)
- `--accent`: `#1A8C6A` (teal — TRUST/GPID only)
- `--accent-foreground`: `#FFFFFF`
- `--destructive`: `#C0392B`
- `--border`: `rgba(31, 58, 46, 0.12)`
- Noah-specific semantic vars added inline via CSS custom properties in App.tsx

### Typography Scale
- Display: Zilla Slab Bold, 40px / 1.15
- H1: Zilla Slab Bold, 28px / 1.3
- H2: Zilla Slab Bold, 22px / 1.3
- H3: Nunito Bold, 18px / 1.4
- Body: Nunito Regular, 15px / 1.6
- Caption: Nunito SemiBold, 12px / 1.5, 0.06em tracking

### Spacing: 8pt grid (8, 16, 24, 32, 40, 48, 64)
### Border Radius: xs=4, sm=8, md=12, lg=16, xl=24, full=9999

---

## Feature Scope (Phase 1 — this implementation)

Focus: **Pet Owner primary user flow** (most critical persona)

### Screens to implement (state-driven navigation):

**Onboarding Group**
1. `splash` — Noah logo + tagline animation, auto-advance
2. `welcome` — value props (3 swipeable cards), CTA to sign up
3. `signup` — email + password form, social login options
4. `add-pet` — Pet registration wizard (name, species, breed, DOB)
5. `pet-photo` — Upload/take photo step
6. `gpid-generated` — Success: GPID card reveal with teal badge

**Home Group**
7. `home` — Feed with story strip + post cards + bottom nav
8. `explore` — Browse nearby pets/events (bottom nav tab)
9. `services` — Services marketplace grid (bottom nav tab)
10. `pet-profile` — Own pet profile with GPID, health summary, gallery
11. `notifications` — Activity feed

**Service Detail**
12. `service-detail` — Service provider profile + booking CTA
13. `booking-confirm` — Booking summary + confirm

**Playdate Group**
14. `playdate-browse` — Map + list of nearby compatible pets
15. `playdate-request` — Send request with message

---

## Implementation Approach

### File changes:
1. **`src/styles/fonts.css`** — Add Google Fonts imports for Zilla Slab + Nunito
2. **`src/styles/theme.css`** — Update color tokens to Noah palette, preserve all token names + `@theme inline` block
3. **`src/app/App.tsx`** — Full implementation (single file, ~900-1200 lines)

### Architecture in App.tsx:
- `type Screen = 'splash' | 'welcome' | 'signup' | ...` union type
- `useAppState()` hook managing `currentScreen` + `petData` + `userData`
- `<MobileShell>` wrapper — 390×844 centered frame, phone chrome, overflow hidden
- One component per screen, all in one file
- `<BottomNav>` — 5 tabs (Home, Explore, Services, Profile, Notifications)
- `<StatusBar>` — time + battery icons at top
- Shared sub-components: `<PetCard>`, `<StoryRing>`, `<GPIDBadge>`, `<ServiceCard>`, `<PostCard>`, `<InputField>`, `<PrimaryButton>`

### Navigation:
- `navigate(screen: Screen)` function passed via prop
- Back buttons use `navigate(previousScreen)`
- Bottom nav always visible on home group screens

### Data:
- Hardcoded realistic mock data (pets, posts, services, users) as constants
- Pet owner: "Alex" with a Golden Retriever named "Biscuit"
- GPID format: `GPID-2026-XXXX-XXXX`

### Visual craft priorities:
- Warm paper (#ECEFE2) background throughout
- Orange CTAs with large 56px touch targets
- Teal GPID badge reserved exclusively for verified identity
- Nunito body text, Zilla Slab for display/headings
- Card shadows: `0 2px 8px rgba(31,58,46,0.08)`
- Story rings in orange gradient
- Empty states with friendly illustrations (SVG inline)
- Smooth CSS transitions between screens (slide-in from right)

---

## Critical Files to Modify

| File | Change |
|------|--------|
| `src/styles/fonts.css` | Add Google Fonts @import for Zilla Slab + Nunito |
| `src/styles/theme.css` | Replace color tokens with Noah palette (keep all token names) |
| `src/app/App.tsx` | Full replacement with 15-screen mobile app |

## Existing UI components available (from src/app/components/ui/):
- `badge.tsx`, `button.tsx`, `card.tsx`, `input.tsx`, `avatar.tsx`, `tabs.tsx`, `progress.tsx`, `scroll-area.tsx`, `dialog.tsx`, `sheet.tsx` — use selectively

---

## Verification

1. App renders as a centered phone frame (390px wide)
2. All 15 screens are reachable via navigation
3. GPID badge renders in teal (never orange)
4. All CTAs are 44px+ touch targets
5. Fonts load: Zilla Slab for headings, Nunito for body
6. Warm paper background visible throughout
7. Bottom nav correctly highlights active tab
8. Onboarding flow: splash → welcome → signup → add-pet → gpid-generated → home
9. Service booking flow: services → service-detail → booking-confirm

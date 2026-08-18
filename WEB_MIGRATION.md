# Noah — mobile → web migration

This repo now contains two front-ends over one shared domain layer:

| Path | What it is |
| --- | --- |
| `src/app/**` | The original Figma Make **mobile prototype** — a 390×844 phone frame. **Untouched** apart from one type fix (noted below). |
| `src/web/**` | The **responsive web application**. This is what `src/main.tsx` mounts. |
| `src/app/{types,data,reducer,tokens}.ts` | **Shared domain layer.** Imported by both. Not forked. |

---

## 1. What the audit found

The repository is a Figma Make export: React 18 + Vite 6 + Tailwind v4 + TypeScript.

* **There is no backend.** `src/app/data.ts` is static seed data; `src/app/reducer.ts` is the
  entire business logic. That reducer *is* the API contract, so the web app imports and
  reuses it verbatim rather than reimplementing matching, cart maths or the adoption
  request lifecycle.
* **Navigation was a string union** (`state.screen`) plus a manual history array — no URLs,
  so nothing was linkable, refreshable or back-button-aware.
* **Styling was inline `style={{}}` objects** with hardcoded hex values. The shadcn/ui
  components under `src/app/components/ui/` were installed but never imported.
* **Everything assumed 390px**: fixed heights (420px cards, 340px heroes), `overflow: hidden`
  frames, a simulated status bar and a notch.

## 2. Architecture

```
src/web/
  App.tsx              route tree, code-split per page group
  constants.ts         static option lists (see note below)
  store/
    AppStore.tsx       wraps the shared reducer + session + persistence
    persist.ts         localStorage with Map/Set-safe serialisation
    selectors.ts       derived reads shared across pages
  hooks/               media queries, focus trap, toasts, theme, URL state
  components/
    layout/            AppShell, nav config, guards, page header, error boundary
    ui/                Button, Field, Dialog, Menu, Primitives, Feedback
    domain/            PetCards, PostCards, CommerceCards
  pages/               one file per route group
  styles/              tokens → base → layout → components → domain
```

**State.** `AppStoreProvider` runs the shared `reducer` with the shared `INITIAL_STATE`.
On top it adds only what the web needs: debounced `localStorage` persistence (flushed on
`pagehide`, so a reload never loses the last change) and an explicit session.

`AppState.screen` is still produced by the reducer — `REQUEST_ACCEPTED` sets it to
`match-celebration`. Rather than duplicate that rule, `AppShell` watches it and turns it
into a real navigation.

**Auth.** The prototype had no auth, but it did gate entry behind
splash → welcome → signup → add pet → GPID. That is modelled explicitly as
`{ authenticated, onboardedAt }` with three guards: `RequireAuth`, `RequirePet` and
`RedirectIfAuthed`. Guests deep-linking to a protected page are bounced to `/welcome`
with the destination remembered, and returned there after signing in.

**Note on `src/web/constants.ts`.** Four option lists (onboarding photos, personality,
interests, looking-for) lived inside the mobile *screen* modules. Importing them would
have pulled ~1,500 lines of mobile UI plus its icon set into the web bundle to read an
array of strings, so they are re-declared with a pointer back to the source. Everything
behavioural still comes from the shared modules.

## 3. Feature parity map

Every mobile screen, and where it went.

| Mobile screen | Web route | Interaction translation |
| --- | --- | --- |
| `splash` | *(removed)* | A 2.4s artificial delay is hostile on the web; the app boots straight to its first real screen. |
| `welcome` (3-slide swipe carousel) | `/welcome` | All three value props render at once — no hidden state, no swipe dependency. Marketing panel + form is a two-column layout that collapses to one. |
| `signup` | `/signup` | Real `<form>`, labelled fields, inline validation, autocomplete attributes, focus moved to the first invalid control. |
| `add-pet` (3-step wizard) | `/onboarding/pet` (`?owner=1`) | Wizard preserved. The `addPetFromOwner` flag became a query param so the flow is linkable and survives refresh. |
| `gpid-generated` | `/onboarding/gpid` | Reveal animation kept; honours `prefers-reduced-motion`. |
| `profile-complete` | `/onboarding/complete` | Checklist becomes a responsive grid; each item deep-links to its editor section. |
| `home` dashboard | `/home` | All 8 sections kept (hero, nearby, best match, services hub, promo, shop, events, adoption). Multi-column on desktop; horizontal rails stay rails. |
| `discover` / `explore` / `social` (hub with 2 tabs) | `/discover?tab=matches\|feed\|adopt` | Tab state moved into the URL. **Swipe deck preserved** for pointer + touch, and every gesture also has a button and an arrow-key shortcut; desktop additionally gets `?view=grid`, which drops the gesture entirely. |
| `pet-detail` | `/pets/:petId` | Two-column master layout with a sticky gallery. Owner details still locked until matched. |
| `match-celebration` | `/pets/:petId/match` | Kept as a real route, so it is linkable and the back button behaves. |
| `messages` (3 tabs) | `/messages?tab=received\|sent\|chats` | Master–detail on desktop (list + open thread side by side); full-screen thread on mobile, as on the phone. |
| `chat` | `/messages/:petId` | Enter sends, Shift+Enter newlines, typing indicator announced politely. Still locked until a match. |
| `notifications` | `/notifications` | Adds mark-as-read and dismiss. |
| `my-pet` + its 3 sub-views | `/pet`, `/activity/{orders,bookings,adoptions}` | The nested `view` state became real routes, so each is linkable and back works. |
| `edit-pet` (8 sections) | `/pet/edit` | Every section kept, each with an `id` so the completion checklist can link into it. Unsaved-state aware ("No changes to save"). |
| `owner-profile` | `/profile` | Pet cards keep their overflow menu — now a keyboard-navigable `role="menu"` instead of long-press — and the confirm sheet is an accessible dialog. |
| Settings sub-pages (notifications / privacy / help) | `/profile/settings/*` | Real routes rather than local component state. |
| `services` | `/services?category=&q=&sort=` | Search, category and sort all in the URL. Added sort (the mobile screen had none) since desktop shows far more rows at once. |
| `service-detail` | `/services/:id` | Availability strip, pricing list and reviews kept; reviews become a responsive grid. |
| `service-booking` | `/services/:id/book?service=` | Service/date/time/pet/notes preserved; summary becomes a sticky sidebar on desktop. |
| `booking-confirm` | `/bookings/:bookingId` | Now addressable by id instead of "most recent". |
| `shop` | `/shop?category=&q=&sort=&saved=1` | Adds sort and a wishlist filter. |
| `product-detail` | `/shop/:productId` | Adds a quantity stepper before adding to cart. |
| `cart` / `checkout` / `order-confirm` | `/cart`, `/checkout`, `/orders/:orderId` | Same totals logic (free delivery ≥ ₹999), same payment options, same tracking timeline. |
| `create-post` | `/posts/new` | Live preview moved into a sticky sidebar on desktop. |
| `create-adoption-listing` | `/adopt/listings/new` | All fields preserved. |
| `send-adoption-request` | `/adopt/:petId/request` | Same three validated fields, same success + tracking hand-off. |
| Create bottom sheet | Dialog on desktop, bottom sheet under 600px | Same two options. |
| Bottom tab bar | Sidebar (≥1200px) → icon rail (900–1199px) → bottom tab bar (<900px) | Same six destinations; Services moves into the drawer on mobile to keep tap targets comfortable. |
| — | `/search?q=` | **New.** One search across pets, services and products — the mobile app only had per-screen search boxes. |

### Deliberately not carried over

* The **simulated status bar** (`9:41`, battery, signal) and the **phone notch** — these
  imitate device chrome the browser already provides.
* The **splash delay** — see above.
* `overflow: hidden` scroll containers and hidden scrollbars — the web version scrolls the
  document and shows slim themed scrollbars, because hiding them removes a pointer
  affordance desktop users rely on.

## 4. Responsive strategy

Three breakpoints do the work; fluid `clamp()` type and `auto-fill` grids handle the rest.

| Range | Layout |
| --- | --- |
| ≥1200px | Persistent sidebar + top bar, multi-column, master–detail |
| 900–1199px | Sidebar collapses to an icon rail |
| <900px | Top bar + bottom tab bar + slide-in drawer; single column |
| <600px | Dialogs become bottom sheets |

Verified at 320 / 375 / 390 / 430 / 768 / 1024 / 1280 / 1440 / 1920 across all 29 routes,
with zero horizontal overflow.

## 5. Accessibility

* Semantic landmarks, one `<h1>` per page, document titles updated per route.
* Focus is moved to `<main>` and scroll reset on every route change.
* Skip link is the first tab stop.
* Dialogs: `role="dialog"`, `aria-modal`, focus trap, Escape, focus restored to the trigger,
  background scroll locked.
* Tabs and menus implement the expected arrow/Home/End keys with roving `tabindex`.
* The swipe deck is fully operable by button and by ← / → keys.
* Every form control has a real `<label for>`; errors use `role="alert"` and
  `aria-describedby`; submit buttons use `aria-disabled` (not `disabled`) so they stay
  focusable and can explain what is missing.
* Status is never colour-only — every pill carries a text label.
* `prefers-reduced-motion` collapses all animation.
* Touch targets are ≥44px; the 6px photo dots get an invisible 44px hit area.

### Colour

The brand palette is preserved, but white-on-brand text measured ~2.8–3.7:1. Rather than
change the identity, the tokens gained two derived families:

* `--*-strong` — darkened fills used wherever text sits **on** the colour.
* `--*-text` — readable ink used for coloured text **on a tinted** background.

`--accent`, `--trust`, `--warn` and `--danger` keep their original vivid values for rings,
bars, borders and iconography. Result: **0 contrast failures** across both themes,
measured with real alpha compositing.

## 6. Commands

```bash
npm install
npm run dev        # http://localhost:5173
npm run build
npm run typecheck
npm test           # requires `npm run dev` running in another terminal
```

`npm test` runs four Playwright suites in `tests/`:

| Suite | Covers |
| --- | --- |
| `responsive-a11y.mjs` | 29 routes × 9 widths: overflow, headings, alt text, control names, labels, console errors |
| `flows.mjs` | signup → onboarding → match → chat, cart → checkout → order, booking, adoption, URL state, auth guards |
| `keyboard.mjs` | skip link, focus rings, dialog trap/restore, tab & menu keys, deck shortcuts, reduced motion |
| `contrast.mjs` | WCAG AA over 11 routes in light **and** dark |

## 7. Changes to shared/mobile code

Kept to the minimum:

1. **`src/app/reducer.ts`** — one line. `ADD_POST` copied `FeedPost.image` (optional; text
   and video posts have none) into `PetPost.image` (required), so the value could be
   `undefined`. Now `?? ""`. Photo posts — the only kind either front-end creates — are
   unaffected.
2. **`src/main.tsx`** — mounts the web app inside `BrowserRouter`.
3. **`index.html`** — real metadata, theme-color, and a pre-paint theme script to avoid a
   light flash for dark-mode users.
4. **`package.json`** — added `typecheck`/`test` scripts; promoted `react`/`react-dom` from
   optional peer deps to real dependencies (they are required at runtime).
5. **`tsconfig.json`** — new. Scoped to `src/web`, `src/main.tsx` and the four shared
   domain modules. The mobile screen modules and the unused shadcn components are excluded:
   they predate any tsconfig, and making them compile would mean editing working mobile
   code to satisfy a check it never had.

Nothing in `src/app/*Screens.tsx`, `src/app/HomeScreen.tsx`, `src/app/App.tsx` or
`src/app/components/**` was modified.

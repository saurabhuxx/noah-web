# Noah — Pet Ecosystem (Web)

Noah is a pet platform: discover compatible pets nearby, match with their owners, book
vetted services, shop essentials, and support adoption — with every pet carrying a
verified **Global Pet ID (GPID)**.

This repository holds the **responsive web application** (`src/web`) alongside the
original mobile prototype it was built from (`src/app`), both running on one shared
domain layer.

## Getting started

```bash
npm install
npm run dev
```

Then open http://localhost:5173 and choose **Sign in to the demo account** — the seeded
account already has pets, bookings, orders and adoption requests to explore.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Vite dev server on port 5173 |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Serve the production build |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Playwright suites — needs `npm run dev` running |

## Layout

```
src/
  main.tsx                 entry — mounts the web app
  app/                     original mobile prototype (unchanged)
    types.ts  data.ts      ┐ shared domain layer, imported by the web app
    reducer.ts  tokens.ts  ┘ business logic + seed data live here
  web/                     the web application
    App.tsx                routes
    store/ hooks/          state, persistence, session, theme, toasts
    components/            layout · ui · domain
    pages/                 one file per route group
    styles/                design tokens and component CSS
tests/                     responsive, a11y, workflow and contrast suites
```

There is no server: `src/app/data.ts` is seed data and `src/app/reducer.ts` is the
business logic. State persists to `localStorage`, so a reload keeps your cart, matches and
bookings. **Reset demo data** in the account menu clears it.

## Notes

* Dark mode follows your OS by default and can be overridden from the top bar.
* Every significant screen has its own URL; filters, tabs and search live in the query
  string, so pages are shareable and the back button works.
* See [`WEB_MIGRATION.md`](./WEB_MIGRATION.md) for the full mobile→web feature-parity map,
  the responsive and accessibility strategy, and the list of changes made to shared code.

## Attribution

See [`ATTRIBUTIONS.md`](./ATTRIBUTIONS.md). Photography from
[Unsplash](https://unsplash.com); the original design bundle came from
[Figma Make](https://www.figma.com/design/FJA3BiFRw1svOdliiGOcBd/Design-Noah-Pet-App).

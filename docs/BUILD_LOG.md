# Build log

## 2026-11-29 - first version of all four apps

**Done:** `shared/` core and theme, React, Vue, Next.js and Angular apps, build and preview scripts, tests.

**Decisions**
- No pagination (the API has none) and no Symfony version.
- Served from `/react/`, `/vue/`, `/next/`, `/angular/`; uploaded by hand.
- View state lives in the query string, so the host needs no rewrite rules.
- Next.js is a static export: the host runs no Node.

**Version constraints (local Node 25)**
- Angular 21, not 22: Angular CLI 22 does not support Node 25. Angular 21 needs TypeScript 5.9.
- The other apps use TypeScript 6.0 (not 7.x).
- `jsdom` 31 prints an engine warning on Node 25; tests pass.

**Issues fixed**
- Angular output names `search`, `reset` and `change` would collide with native DOM events bubbling into the component; named `submitted`, `recent`, `valueChange`.
- `StationNames` made partial after Angular flagged a needless `??`.
- Date input was taller than the selects next to it.

**Verified:** 19 unit tests; all four builds clicked through in a browser against live data (search, filter, back, reset, shared link, mobile width, light and dark) with no console errors.

## 2026-12-01

Removed the footer from all four apps; the title now links to the main page. Tests and builds pass.

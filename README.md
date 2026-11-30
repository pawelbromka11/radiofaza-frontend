# radiofaza-frontend

One small app, built four times: the [radiofaza.pl](https://radiofaza.pl) search for "what was played on the radio", in React, Vue, Next.js and Angular. The UI is in Polish.

| Folder | Stack | Served at | State and data |
|---|---|---|---|
| `react/` | React 19, TypeScript, Vite | `/react/` | custom hooks |
| `vue/` | Vue 3, TypeScript, Vite | `/vue/` | composables |
| `next/` | Next.js 16 (static export) | `/next/` | App Router, `useSearchParams` |
| `angular/` | Angular 21, TypeScript | `/angular/` | signals, `resource`, `linkedSignal` |

`shared/` holds what is not framework-specific: the API client, URL state, date helpers (`radio.ts`) and the stylesheet (`theme.css`).

## Features

Same in every version: recently played tracks, search by artist or title, filter by station, day and hours, shareable URLs (query string only), loading, empty and error states, light and dark theme, mobile layout.

## API

All versions use one existing endpoint, `/api.php`:

| `action` | Parameters |
|---|---|
| `stations` | - |
| `recent` | `limit` |
| `search` | `q`, `limit` |
| `plays` | `station`, `from`, `to`, `limit` |

It sends no CORS headers, so the dev servers proxy `/api.php` to `https://radiofaza.pl`.

## Run

```bash
npm run setup     # install all four apps
npm run test      # tests of all four
npm run build     # build/react, build/vue, build/next, build/angular
npm run preview   # serve build/ at http://127.0.0.1:8120/react/
```

A single app: `npm --prefix vue run dev`.

## Deploy

Upload the folders from `build/` to the web root of a static host that serves `/api.php`. No server-side code and no rewrite rules needed.

The Next.js version is a static export, so it does not use server-side rendering at request time.

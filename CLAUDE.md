# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Essential Commands

### Development
```bash
npm run dev          # Start development server (Vite frontend + tsx backend)
npm run build        # Build for production (Vite + ESBuild)
npm start            # Run production server
npm run check        # TypeScript type checking
```

### Database
```bash
npm run db:push      # Update database schema using Drizzle Kit
```

## Git routine
- One branch per change, cut from a fresh `origin/main`. Open a PR, then
  `gh pr merge <n> --merge --delete-branch`: merging to main redeploys kpow.xyz.
- No CI here: run `npm run build` before merging.
- A worktree (`.worktrees/<name>`) goes as soon as its PR merges (`git worktree remove`).
- Nothing stays only on the Mac: push the branch the day it's made, and close a PR
  you won't merge rather than leaving it open.

## Architecture Overview

This is a full-stack personal digital footprint platform that aggregates data from multiple APIs:

### Frontend (`/client`)
- **React 18 + TypeScript** with Vite
- **Tailwind CSS + ShadCN UI** for styling and components
- **TanStack Query** for data fetching and caching
- **Wouter** for client-side routing
- **Leaflet** for interactive maps
- **Recharts** for data visualization

### Backend (`/server`)
- **Express.js** API server
- **Drizzle ORM** with PostgreSQL (DigitalOcean managed)
- **Passport.js** for session-based authentication
- Multiple API integrations organized by route:
  - `/api/phish/*` - Phish.net API v5
  - `/api/lastfm/*` - Last.fm music data
  - `/api/goodreads/*` - Goodreads book data
  - `/api/yelp/*` - Yelp Fusion API
  - `/api/feedbin/*` - RSS feed integration
  - `/api/showz*` - k-shows concert clips (see below)
  - `/api/youtube/*` - YouTube API
  - `/api/github/*` - GitHub activity
  - `/api/admin/*` - Protected admin routes

### Database Schema (`/db/schema.ts`)
Main tables:
- `users` - Authentication with approval system
- `artists`, `songs`, `plays` - Music tracking itunes
- `books`, `authors`, `shelves` - Book tracking from Goodreads
- Many-to-many: `bookAuthors`, `bookShelves`
- `showz_nights`, `showz_clips`, `showz_meta` - k-shows (raw SQL in `server/lib/showz-store.ts`, not in the Drizzle schema)

### Key Features
1. **Donut Shop Explorer** - Interactive map-based search using Yelp API
2. **Phashboard** - Phish shows + PhantasyFish games (`/phashboard/:tab?`, see below)
3. **Music Tracking** - Last.fm integration with play history
4. **Book Management** - Goodreads integration with shelves
5. **k-shows** - concert phone clips: `/shows` and the home carousel
6. **Admin Panel** - one dark admin at `/admin` (Shows, Books, Music, Phashboard)

### Development Notes
- Environment variables required for all API integrations (see README)
- Authentication uses Express sessions with PostgreSQL store
- All API routes proxy external services to protect keys
- Frontend routes defined in `/client/src/App.tsx`
- Shared TypeScript types in `/types` directory
## Build Log (`/builds`)

The only section with **no database behind it**. Content lives as markdown +
committed images in a separate repo, https://github.com/kpow/kpow-buildlog, and is
baked in at build time.

```
kpow-buildlog (markdown + jpgs)
  -> scripts/sync-buildlog.mjs      (runs first in `npm run build`)
  -> client/public/builds.json      + client/public/buildlog/<slug>/media/
  -> React reads /builds.json
```

- `npm run buildlog` runs the sync on its own. It prefers `BUILDLOG_PATH`, then a
  local checkout beside this repo, then a shallow clone of `BUILDLOG_URL` — so
  production always takes the latest push and a content push republishes the site.
- Both outputs are generated and gitignored. Never hand-edit `builds.json`.
- Routes: `/builds`, `/builds/recently`, `/builds/:slug` (recently must stay
  ordered before `:slug` in `App.tsx` — wouter takes the first match).
- Styling is in `client/src/components/buildlog/buildlog.css`. The section's
  gemtone purple is **scoped** — every rule sits under `.buildlog`, so the rest of
  the site keeps its blue accent. Keep it that way.
- Design source of truth: `comps/design-b-light-photos.html` in the content repo.

## k-shows (`/shows`, `/admin/shows`)

Concert phone clips, a band tagged on every clip. Replaced the old Instagram
feed (Sep 2026). The data lives in Postgres; the video is made on the owner's
Mac by the **showz namer** (`~/projects/showz/namer`, not in this repo; its
README is the how-to).

```
iPhone -> namer on the Mac (import, name, publish)
            |  video: 720p + stills -> kfiles Space, showz/clips/<id>.{mp4,jpg,full.jpg}
            |  data:  PUT /api/showz/sync (Bearer SHOWZ_SYNC_TOKEN, rev-checked)
            v
          Postgres showz_nights / showz_clips  <- PATCH from /admin/shows
            -> GET /api/showz (public JSON, 60 s cache) -> /shows + home carousel
```

- `server/lib/showz-store.ts` owns the tables (created on first use with
  CREATE TABLE IF NOT EXISTS). **Never run `npm run db:push`**: it would offer
  to drop the session table, and these tables aren't in `db/schema.ts`.
- `server/routes/showz-routes.ts`: `GET /api/showz` (public; falls back to the
  Space's `showz/shows.json`, read from the *origin* not the CDN, whose edge
  caches for an hour), `GET/PATCH /api/admin/showz*` (logged-in approved
  user), `GET/PUT /api/showz/sync` (namer; 409 if `rev` moved, writes only
  changed rows). `server/index.ts` lets only that sync path take a 5 MB body.
- Public: a clip is shown only if `published` (its media is on the CDN), the
  night isn't `hidden`, and it has a band that isn't `(not a show)`. `notes` are
  private and never leave the admin.
- Client: `lib/showz.ts` (fetch + map a night to the old Instagram post shape),
  `lib/showz-stats.ts` (numbers, runs, records for `/shows`),
  `components/showz/` (ShowCard/ShowCarousel/ShowModal keep the Instagram look
  on purpose; `journal/` is the `/shows` page), `components/admin/shows/` (the
  admin; design comps in `~/projects/showz/comps/admin/option-c-stage.html`).
- `/admin` is a dark card: `Layout.tsx` skips its white card on `/admin/*`, and
  dark styles are scoped under `.admin-dark` in `index.css`. Add a section in
  `SECTIONS` in `pages/AdminPage.tsx`.
- Env: `SHOWZ_SYNC_TOKEN` (required for the namer), optional `SHOWZ_JSON_URL`,
  `SHOWZ_CDN_BASE`. Forgot the admin password? `node --env-file=.env scripts/set-password.mjs`.
- DigitalOcean replaces a 503 from the app with its own "failed to forward"
  504 page; a 504 on `/api/showz/sync` usually means the token isn't set.

## Music plays (`/itunez`, home "listening", `/admin/music`)

All plays live in `plays` (+ `songs`, `artists`), merged from three sources by
`server/lib/music/`:

- `plays.source` is `apple` | `spotify`; `plays.via` is `apple-export` (privacy
  export, 2016 → Feb 2025, includes skips), `lastfm` (krakap scrobbles, taken as
  Apple) or `spotify-api` (recently-played). Columns are added by
  `ensureMusicTables()` (ALTER … IF NOT EXISTS), not in `db/schema.ts`.
  **Never run `npm run db:push`.**
- A listen = `LISTEN_SQL` (`via` lastfm/spotify-api, or >= 30 s). Every stats
  query in `routes/music-routes.ts` uses it.
- `sync.ts` polls every 30 min in production (`MUSIC_SYNC=on|off` to override):
  Spotify first (its API only keeps the last 50), then Last.fm. A Spotify play
  and its Last.fm scrobble (same artist + track within 10 min) become one row.
- `GET /api/music/plays` (`plays.ts`, public, CORS open) is the listening mirror
  kpow-dash, kpow-mcp and spotify-mcp read instead of Spotify: plays from Postgres
  + one shared currently-playing call, cached 2 min. The home feed
  `/api/lastfm/recent-tracks` (`recent.ts`) uses the same data, merged with live
  Last.fm. Never add a Spotify call to a request path. The vizSpot control page
  (`client/public/vizspot/`) talks to Spotify itself: leave it alone.
- The Spotify app is shared (vizSpot board, kpow-dash, spotify-mcp) and rate
  limited. `spotifyGet` honors 429 + Retry-After per endpoint, kept in
  `music_sync` row `spotify_cooldown`; `/api/admin/music` shows `rate_limited_until`.
- Env: `SPOTIFY_CLIENT_ID`, the vizSpot Spotify app (PKCE, no secret); connect
  once at `/admin/music`. That app also lists the redirect URI
  `https://kpow.xyz/api/admin/spotify/callback`.

## Phashboard (`/phashboard`, `/admin/phashboard`)

Phish shows koolyp attended plus kpow's PhantasyFish games. No phish.net calls
per page view: the server builds everything and caches it.

```
phish.net attendance (PHISH_API_KEY) ─┐
phish.in v2 setlists/lengths/gaps     ├─ server/lib/phashboard/build.ts
phantasyfish.net public API (user 6) ─┘        │
                                   phashboard_cache (5 parts) + phashboard_http (upstream copies)
                                               │
GET /api/phashboard/{core,songs,shows,phantasy} · /api/phashboard/onthisday/MM-DD
                                               │
            client/src/pages/Phashboard.tsx + components/phashboard/* (d3)
```

- Tables are created on first use (CREATE TABLE IF NOT EXISTS). **Never run
  `npm run db:push`.**
- A part older than 6 h is served and rebuilt in the background; the first
  request after a deploy with an empty cache waits for a full build (~1 min).
  `/admin/phashboard` shows build times and has "Rebuild now".
- Upstream responses are cached per URL in `phashboard_http`: shows older than
  21 days for 30 days, recent ones for 3 h. A failed fetch falls back to the
  last copy.
- Env (optional): `PHASHBOARD_PHISHNET_USER` (koolyp), `PHASHBOARD_PF_USER` (6),
  `PHANTASYFISH_URL` (https://phantasyfish.net).
- Styles are scoped under `.phashboard` in `components/phashboard/phashboard.css`
  (kpow.xyz palette). Tabs: overview, phantasy, songs, shows, venues, onthisday.
- What's left in `routes/phish-routes.ts` serves only the home page's
  guess-the-setlist game (`/api/shows/all`, `/api/setlists/:showId`).

## Page titles and link previews (`lib/page-meta.ts`)

Crawlers (iMessage, Slack, Discord, X, Facebook) don't run JS, so the server
writes each page's tags into index.html.

- Copy for every route lives in `client/src/lib/page-meta.ts` (`STATIC_PAGES`,
  plus `buildMeta` / `showsMeta` / `phashboardMeta` for pages with data). Pages
  render `<SEO />` (or `<SEO meta={…} />`); never hard-code a title in a page.
- `server/page-meta.ts` swaps the `<!--page-meta-->` block in `client/index.html`
  (dev and production), 404s unknown routes and missing files, and serves
  `/sitemap.xml`. Add a route to `App.tsx` → add it to `STATIC_PAGES` too, or it
  goes out as a noindex 404.
- Share images are 1200×630 cards in `client/public/og/`, drawn from page photos
  by `node scripts/og-cards/serve.mjs` (open the URL it prints).
- Check every route the way a crawler sees it:
  `node scripts/check-page-meta.mjs http://localhost:5000` (or `https://kpow.xyz`).

## tinyradar (`/tinyradar`, `/tinyradar/round…`, `/tinyradar/touch…`, `/tinyradar/update`)

The desk plane radar, called Plane Radar until Nov 2026 (its repo is still the
private kpow/ESP32-Plane-Radar). Two radars: **tinyradar round** (round screen,
range button, light ring; build `s3-4mb`) and **tinyradar touch** (the 3.5" touch
screen with map and ticket; build `cyd35`). Visitors only see "round" and "touch".
Design is direction A of `docs/comps/tinyradar-section/` (spec.md, copy.md).

- `/tinyradar` is the overview and "which one do you have?" picker (remembers the
  last radar in `localStorage tr-device`). Each radar has set up / use / help /
  update pages: `/tinyradar/round`, `/round/use`, `/round/help`, `/round/update`,
  and the same under `/tinyradar/touch`. `/tinyradar/update` asks which radar.
- Old URLs are on printed gift cards and all mean the round radar:
  `/tinyradar/guide`, `/use`, `/help` (and `/tinyradar/guide#anchors` via
  `MOVED_ANCHORS`) forward to the round pages in `pages/TinyRadarRedirect.tsx`;
  `/plane-radar` goes to `/tinyradar`. Keep them working.
- Copy: `client/src/content/tinyradar.ts` (shared, overview, SLOTS, redirects),
  `tinyradar-round.ts` and `tinyradar-touch.ts`, each fact citing its radar-repo
  file. Guide copy never says "firmware", "OTA", "CYD" or "env".
- Drawings: `components/tinyradar/RadarArt.tsx` is the port of the comps'
  `art.js` (both cabinets, the round scope, the touch screen, the phone), built
  from the firmware's geometry, colours and words. `kit/ring.ts` is a port of the
  firmware's `led_ring.cpp` (keep it in step); `kit/` also has RingDevice,
  RingPlayground and RoundScreen (status_screens.cpp words). Shared page pieces
  are in `Doc.tsx`, `Setup.tsx`, `Update.tsx`; the shell and sub-nav in
  `TinyRadarShell.tsx`. Styles are scoped under `.tinyradar`
  (`tinyradar.css`, green accent; Slackey, Roboto, Roboto Mono, Nunito for the
  device's own words). Photos still to shoot are `SLOTS` (`src: null` shows a
  marked box in dev only).
- Updates: each update page offers only its own radar's build from the manifest
  (`builds["s3-4mb"]` round, `builds.cyd35` touch). Until `cyd35` exists the touch
  page says it's up to date, and it switches to the offer by itself once the build
  is published. Never offer one radar's file on the other's page; never add a
  `cyd` entry.
- Share cards are drawn (`scripts/og-cards/tinyradar-svgs.tsx`, then serve.mjs
  `?only=tinyradar`, `tinyradar-round`, `tinyradar-touch`).

**Living pages.** Any owner-visible radar change (screens, settings, its web page,
setup, update flow) updates `tinyradar-round.ts` / `tinyradar-touch.ts` and, if it
changes what a screen looks like, `RadarArt.tsx`, in the same task.

- The radar's own web page (`http://tinyradar.local`) reads
  `https://kpow.xyz/tinyradar/firmware/manifest.json` and downloads the `.bin`
  it names. Older firmware reads `/plane-radar/firmware/`. `server/routes/tinyradar-routes.ts`
  serves `firmware/tinyradar/` at both paths with
  `Access-Control-Allow-Origin: *` (the radar's page is `http://` on the home
  network). Keep both paths working: gift radars depend on them.
- Publishing a release: `node scripts/publish-tinyradar-firmware.mjs vX.Y.Z`
  (uses your `gh` login, checks size and md5), then commit on a branch. Merging to
  main redeploys and every radar offers the update next time its page opens.
- Never put Wi-Fi names (other than TinyRadar-Setup), IPs (other than
  192.168.4.1), MACs or home coordinates on these pages, and no screenshots or
  share cards of the bench radar's map: it shows the owner's home.

## tinyfun (`/tinyfun`, `/tinyfun/1`, `/tinyfun/2`, `/tinyfun/update`)

Two tiny game consoles from the kFun repo (private, kpow/kfun): **tinyfun 1.0**
(three buttons; branch `tinyfun-v2`, app `tinyfun/`) and **tinyfun 2.0** (five
buttons; branch `tinyfun-2.0`, app `tinyfun2/`). Visitors only ever see the names
1.0 / 2.0, never "3-button" / "5-button". `/tinyfun` is the "which one do you have?" picker, `/tinyfun/1`
and `/tinyfun/2` are the guides, and `/tinyfun/update` asks which device first,
then goes to `/tinyfun/1/update` or `/tinyfun/2/update` (the old
`/tinyfun/3` and `/tinyfun/5` paths redirect). Copy lives in
`client/src/content/tinyfun.ts` (shared), `tinyfun1.ts` and `tinyfun2.ts`, each
fact citing its firmware file and branch. Styles are scoped under `.tinyfun`
(`components/tinyfun/tinyfun.css`). Readers are kids and friends who got one as a
gift: keep it short and plain, and never say "firmware", "OTA" or "M1" in guide copy.

**Living pages.** Any player-visible firmware change (games, controls, help text,
launcher, Settings, update flow) updates `tinyfun1.ts` / `tinyfun2.ts` in the same
task, and re-renders the changed game cards with the kFun repo's
`tools/cardshots/render.sh` into `client/public/tinyfun-cards/{1,2}/`. Never create
a `client/public/tinyfun/` folder (see below).

- Never offer the tinyfun 1.0 `.bin` on tinyfun 2.0 pages: the 2.0 accepts any
  image, and the wrong one leaves it with a dark screen.
- tinyfun has no internet. `/tinyfun/update` offers the `.bin` from
  `/tinyfun/firmware/manifest.json` (`{version, notes, builds.s3.{url,size,md5}}`);
  the phone then joins the console's own hotspot and uploads it at `192.168.4.1`.
  `server/routes/tinyfun-routes.ts` serves `firmware/tinyfun/` (not client/public:
  a folder there makes production 301 the page route).
- Publishing a release: `node scripts/publish-tinyfun-firmware.mjs tinyfun-vX.Y.Z [--notes "…"]`
  (uses your `gh` login, checks size and md5), then commit on a branch.
- `/tinyfun-m1/index.html` is a separate static 3D page in `client/public/`; link
  it with a plain `<a>` and the `index.html` (no directory index is served).

## vizBot (`/vizbot`, `/guide`, `/voice`, `/touch`, `/web`, `/releases`)

Copy lives in `client/src/content/vizbot*.ts`, styles are scoped under `.vizbot`
(`components/vizbot/vizbot.css`, yellow accent), the drawn bots are `BotArt`.
Design source: `docs/comps/vizbot-section/` (copy deck, spec, comps).

- The vizpow repo is **private**: never link visitors to GitHub (source, issues,
  releases, READMEs) and never fetch from it at request time.
- Updates are hosted here. After a vizpow release, run
  `node scripts/publish-vizbot-firmware.mjs vX.Y.Z` (your `gh` login): it puts the
  1.69, CoreS3 and StackChan `.bin` + `-factory.bin` in `firmware/vizbot/`
  (replacing the last release's) and rewrites `firmware/vizbot/releases.json`
  (every release's notes, files on the newest). Commit on a branch; merging to
  main redeploys. `server/routes/vizbot-routes.ts` serves `/api/vizbot/releases`
  and `/vizbot/firmware/*` from that folder.
- Photos still to shoot are `SLOTS` in `content/vizbot.ts`: they show as FPO
  boxes on the live site on purpose until `src` is set.
- vizbrain install links (`/vb/<code>`, `server/routes/vizbrain-routes.ts`) serve
  the installer, the source tarball and constraints from the private repo with
  `VIZPOW_READ_TOKEN` (read-only on kpow/vizpow), each behind the invite code.
  A friend's Mac never talks to GitHub. Without the token every link says
  "can't be reached".

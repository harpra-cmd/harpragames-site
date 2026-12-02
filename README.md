# harpragames.com — source

The studio site, kept here so it changes together with the app. Plain static
files: no build step, no fonts or scripts from other sites, no cookies.
Published to the public repo `harpra-cmd/harpragames-site` (GitHub Pages,
HTTPS enforced since 2026-10-25): copy changed files there and push.

**Design rule (2026-10-25 redesign, from the designer's spec): the app is the
source of truth.** `site.css` uses the app's own tokens — navy `#0b1020`, the
gold metal gradient its titles are lettered in, Cinzel capitals for section
bands, Outfit for headings, Inter for reading text, pillow-faced cards with a
thin gold edge, the gold Upgrade button. Every feature claim is checked against
the code (comments at the top of each page say where).

| Path | What it is |
|---|---|
| `/` (`index.html`) | Harpra Games home — no game links in its header or footer (everything about Knighted! is reached through the featured card); two sections: the studio (logo, promise, philosophy), then one featured card for Knighted! (its board and one Explore button; the features live on /getknighted, 2026-11-30) |
| `/getknighted` (`getknighted.html`) | **The Knighted! page and the store chooser.** Every share link and the card QR point here (`src/sharelink.js`). **This address must never change or break.** Phones arriving from a share link or QR scan go straight to their store; everyone else sees the page with both store badges |
| `/knighted/knights-tour` | "What is the Knight's Tour?": how the knight moves, open vs closed, history, the maths, solving strategies and facts (every claim sourced, list at the foot), with boards in the app's own look, a tour played Guide me style with play/pause/step/restart, the knight's graph, a Warnsdorff worked example and two FAQs, only what the article does not already answer (also FAQPage structured data: change both together); practical solving is the Codex's; the search-friendly way into Knighted! (2026-10-26, rewritten to the content brief 2026-11-17). Has its own store row with the same `PLAY_LIVE` / `APP_STORE` switches |
| (one job per page, owner and designer 2026-11-30) | Home introduces the studio; Get Knighted! sells the game; the Knight's Tour explains the puzzle; the Codex teaches solving; Help & Support answers questions about the app; Privacy explains data. Say a thing on the page whose job it is, and link to it from the others |
| `/knighted/how-to-solve` | **The Knight's Codex**: eight solving habits for players, each one small animated board in three steps (the problem, the wrong way, the right way), played by `knighted/codex-stories.js` from the page's JSON block. **Run `node scripts/check-codex.mjs` before publishing it**: every hop and claim is verified. The app will link here from How to play and the Guide |
| `/knighted/support` | Help & Support (Apple requires a support URL) |
| `/knighted/privacy` | The privacy policy both stores link to, and `PRIVACY_POLICY_URL` in `src/ui.js`. Source draft: `docs/PRIVACY_POLICY.md` — change both together |
| `/app-ads.txt` | AdMob's file: one line for publisher pub-6410707045255857 (covers Android and iPhone) |
| `analytics.js` | Cookie-free counting with **Umami** (on since 2026-10-26) — see below |
| `robots.txt`, `sitemap.xml` | For search engines: every page may be indexed; **add each new page to the sitemap** |
| `knighted/og-knighted.jpg`, `brand/og-harpra.jpg` | Link-preview images (1200×630) shown by WhatsApp, Facebook, X and others; made from the app's logo and Daily screenshot |
| `fonts/` | Inter 400/600, Outfit 600, Cinzel 700 (latin), copied from the app's `public/fonts` |
| `knighted/google-play-badge.svg` | Google's official "Get it on Google Play" badge (English, web colour), unaltered, from its Partner Marketing Hub (2026-10-25). Keep it at least 28px tall on a plain background; the footer carries Google's trademark line |
| `knighted/knighted-logo.webp` | The app's wordmark (`public/knighted_logo_rich.webp`) at 900 px wide |
| `knighted/favicon.*`, `knighted/apple-touch-icon.png` | The app's own K icon: the tab icon of the Knighted! pages |
| `knighted/shots/` | Screens and the board in all eight themes, taken from the app through the harness routes (`scripts/lib/app-routes.mjs`, `gotoRoute`, 412x915 at 2x, as a Premium player so no ad slot shows), resized to WebP. Retake them when the app's look changes, with `scripts/site-shots.mjs`: it sets a believable game clock and one consistent returning player, because a route plays its moves in a blink (the Daily shot read 11 moves in 00:02 until 2026-11-28). `knighted/og-knighted.jpg` shows the Daily shot, so change it with it |
| `knighted/art/` | The app's medal art (`public/medals/v2`, shown only where it means medals) and two board crops from the shots. Card icons are inline line icons in the app's Premium-tile style |
| `brand/` | Harpra Games: the logo (from `public/harpra_transparent.png`) and its "H" on navy as the studio pages' tab icon |
| `CNAME`, `.nojekyll` | GitHub Pages: the custom domain, and serve files as they are |

A future game gets `/get<name>` and `/<name>/privacy`, `/<name>/support`.

## Tracking: how players arrive
`getknighted.html` works out where each visitor came from and passes it on:

| Arrival | Tag | Play install referrer | Analytics event |
|---|---|---|---|
| Card QR scan | `?src=qr` (`src/sharelink.js` `QR_LINK`) | `utm_source=qr` | `arrive/qr` |
| Share link | `?src=<context>&look=<card>` | `utm_source=share&utm_medium=<context>&utm_content=<card>` | `arrive/share-<context>` |
| From this site | (referrer) | `utm_source=site` | `arrive/site` |
| Typed / other | none | `utm_source=direct` | `arrive/direct` |

Store searches are reported by the stores themselves (Play Console: "Google
Play search"; App Store Connect: "App Store search"). Taps on store buttons are
`tap: <name>` events; an iPhone seeing "Coming soon" is `view: iphone-soon`; a Help
question opened is `open: <question>`. **Search crawlers and visitors arriving from a
search are never redirected**, or Google could not index `/getknighted`.

## Analytics (Umami, on since 2026-10-26)
Owner's Umami Cloud account on harpragames@gmail.com (free plan); the dashboard is
at cloud.umami.is. Chosen over Google Analytics because it needs no cookies, so no
consent banner: every arrival on `/getknighted` is counted before the redirect,
and the site still sets no cookies. `analytics.js` sends counts to Umami's
endpoint itself (no Umami script is loaded) and only from harpragames.com, never a
local preview. The privacy policy's section 8 "This website" says exactly what
is counted: **change it in the same change as `analytics.js`**.

## SEO
Every page has a canonical address, a description, link-preview tags with an
image, and (home and `/getknighted`) structured data for Harpra Games and the
game. **Google Search Console is set up** (Domain property harpragames.com,
owner's account; seen with data by 2026-11-17): search queries, indexing and
the sitemap live there. After a new or rewritten page, resubmit
`sitemap.xml` and use URL inspection, Request indexing. Bing Webmaster Tools:
not yet (it can import the site from Search Console in one click).

## Launch day (both stores, 2026-12-02; planned for 12-07, moved up once Apple approved) -- PREPARED 2026-12-01
The launch edits are already made in this folder (do NOT publish them early):
- `getknighted.html`, `knighted/knights-tour.html`, `knighted/how-to-solve.html`:
  `PLAY_LIVE = true` and `APP_STORE = 'https://apps.apple.com/app/id6834007501'`.
  Google's badge and Apple's badge (`knighted/app-store-badge.svg`: Apple's own
  "Download on the App Store" badge from its badge tool, unaltered, black, US
  English) replace the two "Coming soon" buttons, and the footers carry Apple's
  trademark line beside Google's.
- `getknighted.html` sends on **only share links and QR scans** (owner,
  2026-11-28): `sendOn` requires `src` (the `?src=` every card and QR
  carries), so a typed address or a link with no `?src=` (a social bio, an
  email) sees the page and its store buttons.
- Home (`index.html`): "Free on Google Play and the App Store." Help
  (`knighted/support.html`), "Which phones can play?": both stores, linked.
- `sitemap.xml`: those five pages dated 2026-12-02.
- Proved by `docs/qa/site-launch/check.mjs` (QR and share links reach each store;
  typed visits, desktops and the other two pages show both badges).

On the day, **after both listings open in a browser**: copy the changed files to
`harpra-cmd/harpragames-site` and push; scan a share card's QR with an Android
phone and an iPhone (each should land on its store); resubmit `sitemap.xml` in
Search Console. Optional later: Apple's campaign token (`?pt=...&ct=...` from App
Store Connect, App Analytics) on `APP_STORE`, so arrivals are tagged there too.

## Still to do
- A completion/medal screenshot (the harness has no finished-board route yet).

## Preview locally
Serve this folder so that `/getknighted` maps to `getknighted.html` (as GitHub
Pages does), e.g. any static server with clean URLs, and open `/getknighted`.

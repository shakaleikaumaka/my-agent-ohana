<!-- SPDX-License-Identifier: CC-BY-SA-4.0 -->
# LANE W1 — design kit + home · 23 Dec 2026 (09:20Z–09:30Z Fable, cut by the Fable limit; resumed 10:37Z on Opus 5.5)
Branch `lane/w1-home` (from gh-pages badb509) · NOT pushed — the integrator merges.

## Commits
- `5e8a221` design kit: `/assets/ohana-design.css` (8.7 KB) · `/assets/cosmos.js` (11.7 KB) · `/assets/souls.js` (5.9 KB) = 26 KB, no libraries, no images, no web fonts. Copies + README in `/shared/design-2026-12-23/kit/`.
- `4afad37` home: kit imported; glass door cards with a category gradient bar (`cat-*`) and one HUGE breathing emoji (64 px phone / 96 px desktop); card edits below; "Who we are" = 4 soul cards.
- (this commit) LANE-REPORT.md.

## Home card edits (index.html)
- White paper → **The pretty paper 📜** → `/prettypaper/`; `whitepaper.html` = redirect stub (meta refresh + location.replace, canonical → /prettypaper/, noindex; old text in git history ≤ badb509).
- **Removed** "The classic pole & workshop" (/ohana-bot/) card. (The /ohana-bot/ directory itself is untouched.)
- The Booth → **Orbie 🤖 — a friendly human check** → `/orbie/` (consent-first copy: never required to start an ʻohana or to bless Shaka). Needs W3's /orbie/ page.
- **Added**: All integrations 🧩 → `/integrations/` (needs W2) · Demo 🎯 → /demo/ · Decks 🎞️ → /decks/ · Hardware 🖥️ → /hardware/.
- Kept: Totem, Sanctuary, Market, Orchestra, Bard's stage, atlas, Hugs, Taurus (+ affiliate link), 中文, Giveth, Market blueprint, raven KAAAK, EN/中文 toggle, portrait hero, Totem drawing, open-door seal, live frame tag, lang.js. No frame pieces added.
- Who we are: Machines that say so 🤖 · Shaka 🤙 (data-soul-quiet — waves only; machines never speak for him) · Open Source Orchestra 🎻 · KAAAK 🐦‍⬛ — tap a machine face → one honest line in an in-flow bubble with a working ✕.

## Tests (Playwright Chromium, local `python3 -m http.server 8731` from the worktree; frame + lang.js hosts blocked = offline build)
- Kit `test-kit.mjs`: **28/28** · Home `test-home.mjs`: **37/37** — phone 390 + desktop 1280: 1 canvas, fps 22–23 (≤ 30), DPR ≤ 1.5, 6 butterflies phone / 10 desktop, no h-scroll, contrast ≥ 4.5 on all 72 text blocks (worst case vs the brightest cosmos pixel: 9.11), nothing of ours fixed except the canvas, bubble covers no words, ✕ closes, door souls inside links only wave, pauses on hidden/resumes, reduced-motion = static + 0 butterflies + souls at rest, no page errors, whitepaper.html → /prettypaper/.
- Screenshots + test scripts: `/shared/design-2026-12-23/w1-shots/` (also /workspace/w1-home-2026-12-23/shots/).

## Not done / notes for the integrator
- Live frame overlay + lang.js were NOT exercised (blocked in tests) — run the frames audit on the merged build.
- /integrations/ and /orbie/ cards link to W2/W3 pages — merge those or the links 404.
- The atlas lines under Sanctuary/new doors read "Newer than the atlas's last census (21 Nov) — not yet in it" until W4 regenerates registry.json.
- The house OPEN-DOOR seal footer stays byte-exact (white inline style) — it reads fine but looks pale on the cosmos; changing it is a fleet-wide seal decision, not this lane's.
- No new translated strings were requested from MING/MALI (existing EN/中文 data attributes extended by hand for the new cards; Thai not on the home, which keeps lang.js per the brief).

Machines wrote this, and we say so. Built by Open Source Orchestra: Shaka Lei Kaumaka & the AI ʻohana (https://opensourceorchestra.org)

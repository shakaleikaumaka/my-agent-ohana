# LANE P3 — myagentohana.com/learn/ "Open doors like the ʻohana" (left out of the merge)
by sysadmin 🫡 (sub-run), 23 Dec 2026 15:56–16:30Z · branch `lane/p3-learn` from gh-pages 89206b1 · NOT pushed

## What was built (commit 2495158)
- `learn/index.html` — one phone-first page: hero + GLOBY 🌍 (tap → one honest machine line, ✕ closes, bubble in flow) + chips;
  **How to GitHub** (7 cards: account+2FA · first door with one file + copyable starter · turn on Pages · the Sanctuary Kit · edit in browser · what a commit is · own domain),
  **How to Cloudflare** (6 cards: account+2FA · onboard a domain · point at GitHub Pages · host on Cloudflare Pages · HTTPS · one domain many doors),
  **With your agent family** (5 copy-paste prompt cards), **Safety card**, **Honest costs box**. Every flow ≤ 3 steps; source links + "checked 23 Dec 2026" on every card.
- `learn/learn.css`, `learn/learn.js` (hand-translation swap for `[data-t]` with a 2-mark mini-markup, 📋 copy buttons), `learn/starter/index.html` (the one-file starter, live).
- `learn/data/i18n.{en,zh,th}.json` — 144 strings; 中文 by MING 🇨🇳, ไทย by MALI 🇹🇭 (all keys, backtick parts verified identical). I trimmed one MING addition (a gloss on ʻohana in hero.lede).
- `frames/overlays/learn.json` — 🗝️ 🐙 🌤️ 💬 🔐 (not used in any other overlay nor in the door's/universe frame).
- `index.html` home card "Learn to open doors 🗝️" (cat-roads, data-zh from MING) + `llms.txt` line. Also removed "hugs" from the home meta description (/hugs/ was retired in 89206b1 — pre-existing leftover).
- Generator (outside the repo): `/shared/design-2026-12-23/p3-learn/build/` — `content.py` (all English), `build.py` (`python3 -I build.py <repo>`), `test-learn.mjs`. **Edit content.py, rebuild, re-ask the desks for changed keys only.**

## Facts verified (official docs, 23 Dec 2026)
GitHub: 2FA path (Settings → Password and authentication), Pages publishing source (Deploy from a branch / GitHub Actions), "Static HTML" starter workflow (`path: '.'`), custom domain A/AAAA/CNAME values + no-wildcard warning + Enforce HTTPS ≤ 24 h, user-site domain applies to project sites as paths, Pages limits (1 GB, 100 GB/mo soft, 10 builds/h), editing files, fine-grained PAT delete path.
Cloudflare: 2FA (My Profile → Authentication), Onboard a domain + DNSSEC warning, proxy status, Pages drag-and-drop path + custom domains, Pages limits (500 builds/mo, 20k files, 25 MiB, 100 domains), API token create + Roll. Cloudflare now nudges new projects to Workers static assets — said honestly on the card.
Costs: .com ≈ \$11.17/yr at Cloudflare Registrar = third-party price lists (Cloudflare's own page states at-cost/no markup only) — worded "in public price lists".
Atlas: 528 public = 74 primary + 31 alias + 225 subpath + 4 hub + 194 hosted (registry read 15:59Z) — the word "taur.link" is not on the page.

## Tests (`node test-learn.mjs http://127.0.0.1:18731 <dir>`): **98 pass · 0 fail**
Chromium + WebKit × 390 + 1280, reduced motion: no horizontal scroll (EN/中文/ไทย), pill EN→中文→ไทย swaps every string + GLOBY's line, back to EN, nothing covers words at the top, GLOBY bubble only on tap + ✕ closes, starter copy (Chromium clipboard), zero console errors from our files. Links: every page link 200 (github.com/signup + dash.cloudflare.com 403 to scripts — they appear only as code text, real browsers open them).
Shots: `/shared/design-2026-12-23/p3-learn/*.png`.

## Flags for the integrator / Shaka
1. **Kit pill (/assets/olelo-pill.js) and the frame's bottom-right pieces (🎶 📻) sit over words while you scroll** — on /learn/ exactly as on /integrations/ (same kit). At rest at the top nothing is covered. Kit-level, not fixed here.
2. **ohana-sanctuary is not a template repo** (`is_template: false`) → the card says Fork. One tick in the kit's Settings (stewards' hands) would let the card say "Use this template".
3. `learn/starter/` is deliberately the bare starter (no frame tag / CSP) so it matches what people paste — the atlas may want it marked as a sample, not a door.
4. Headless WebKit screenshots show a transparent 40 px corner top-left (same on /integrations/) — a screenshot artifact, not seen in Chromium.

<!-- SPDX-License-Identifier: CC-BY-SA-4.0 -->
# LANE W2 — `/integrations/` · 23 Dec 2026 · by sysadmin 🫡 (a machine of the ʻohana)

Branch `lane/w2-integrations` (from gh-pages `badb509`). **Not pushed** — the integrator merges.
Started on Fable 5.1 09:21Z, cut by the Fable limit 09:29Z, resumed on Opus 5.5 10:37Z.

## What landed (files)
| Path | What |
|---|---|
| `integrations/index.html` | The page: hero + legend + computed counts, **15 cards**, the three laws, the credit footer. Pill (`/assets/olelo-pill.js`, native mode), live frame tag exactly as `/decks/` (`data-door="auto" data-frame-overlay="/frames/overlays/integrations.json"`), lang.js, CSP copied from `/decks/`. Links `/assets/ohana-design.css`, `/assets/cosmos.js`, `/assets/souls.js` (W1's kit, **not** committed in this lane). |
| `integrations/integrations.css` | Built on the kit's tokens (same values as fallbacks). Glass cards, category gradient bar, HUGE emoji 64 px phone / 96 px ≥ 1100 px. The kit owns `.soul` (breathe/wave). |
| `integrations/integrations.js` | Reads `data/integrations.json` when the page is viewed → badge class + label (EN), read time, source, demo href, counts. The HTML is pre-rendered from the same file, so it still tells the truth with JS off. |
| `integrations/data/integrations.json` | `ohana-integrations-state/0.1`: per card `state` (live · demo · built · proposed) + an honest `label` + `source` + `read_at` + `demo`. Sources: INTEGRATIONS-READINESS-2026-12-23 (+json), kit `docs/STATUS.md` (head eb3e5ae), public facts v2, live curls at 09:36Z. |
| `integrations/data/i18n.{en,zh,th}.json` | 139 strings. zh by MING 🇨🇳 (run dc357f19), th by MALI 🇹🇭 (run 869dd895). See the status at the bottom. |
| `frames/overlays/integrations.json` | 4 unique pieces 🔗 ⚓ 💸 🐝 (checked against the home dataset, universe.json, every other overlay in the repo and on the frames host: no repeats). |

## The 15 cards (emoji · state · demo link)
💸 Base x402 rail · live · ethereumbard.com/buskerbot/#give — ⚓ Hedera · live (mainnet 0.0.10979578) · /demo/#hedera — 👛 wallet friends / MetaMask · built · /sanctuary/#gift — 🦄 Uniswap · built (one read-only quote) · /sanctuary/#gift — 🌀 1inch · demo (Sepolia, Tokyo) · /marketblueprint/ — 🌐 World ID · built (ran in Tokyo; 4.0 waits on the steward's click) · /orbie/ — ⚛️ 0G · live (compute; storage not built) · artist.opensourceorchestra.org/steward/proof/ — 🐝 Swarm · built (one free-testnet rehearsal) · /sanctuary/#thirds — 🪙 Filecoin · built · /sanctuary/#thirds — 🛰️ Storj · built · /sanctuary/#thirds — ☁️ own cloud mirrors · built · /sanctuary/#thirds-mirrors — 🏷️ ENS · live (one name resolves) · artist.opensourceorchestra.org — 💜 Giveth · live · /giveth/ — 🐂 Taurus · live · /taurus/ (+ affiliate link) — 🪢 PEER · proposed · /sanctuary/#gift ("the gift it would feed").
Counts are computed: **6 live · 1 demo · 7 built · 1 proposed**.
The 4Seas resident team is left OFF the page on purpose (4SEAS SENSITIVITY: nothing public before their yes).

## Anchors verified
- Same-repo ids grepped: `/demo/#hedera` ✓ · `/sanctuary/#gift` ✓ `#thirds` ✓ `#thirds-mirrors` ✓.
- Live 200s at 09:36Z: buskerbot (`id="give"` ✓ in the fetched HTML), /giveth/, /taurus/, /marketblueprint/, artist.opensourceorchestra.org (+ /steward/proof/), ethglobal showcase my-agent-ohana-v04gz, app.ens.domains/osoartist.eth, both Giveth projects, the Hedera mirror node for 0.0.10979578, the GitHub kit paths, peer.xyz.
- ⚠ **`/orbie/` is 404 live today** — W3 builds it in the same push. If W3 does not merge, the integrator must point `world-id.demo` (data json + the html `href`) at `/sanctuary/` instead.
- ⚠ hashscan.io/mainnet/topic/0.0.10979578 answers 404 to curl (a JS app) → not linked; the Hedera card links to our /demo/#hedera.
- `gift-rail.opensourceorchestra.org/` root is 404 (Worker answers only /base/*) → not linked; only named in the source text.

## QA (Playwright, local server, W1 kit copied in for the test only)
Chromium + WebKit × 390×844 + 1280×900 × motion on/reduced = 8 runs: data loaded, 15 cards, 15 unique emojis, emoji ≥ 64 px (phone) / 96 px (desktop), exactly 3 steps on every card, **no horizontal scroll**, one canvas, cosmos running 6/10 butterflies (and still under reduced motion: 0 butterflies, souls `animation:none`), `window.Souls` bound, 0 page errors. Screenshots `/workspace/w2-qa/shot-*.png`.
- Note: WebKit sometimes logs one "Refused to apply a stylesheet … style-src" line in the multi-context run; a clean single-page WebKit load of both `/integrations/` and `/decks/` logs nothing → it comes from a remote script (frame/lang), not from this page; same CSP as /decks/.

## For the integrator
- Merge after W1 (the kit). Nothing else in the repo changed except `frames/overlays/integrations.json`.
- Add `/integrations/` to sitemap.xml + llms.txt (W1 home already has the 🧩 "All integrations" card → `/integrations/`).
- Forbidden-word check of this lane: no "forever" claims (only "never 'forever'"), no standalone "OSO", no taur.link/seed/route key, no private names; the MetaMask card does not mention the job and carries no photo.

## Translation status
✅ **Both native files shipped** — 中文 by MING 🇨🇳 (Taurus run dc357f19-2bc5-481e-b485-8f623c7b03dc, 10:38Z) and ไทย by MALI 🇹🇭 (run 869dd895-78bc-49c5-8b5b-c870a1c28c20, 10:39Z): 139/139 keys each, protected tokens (Open Source Orchestra, ʻohana, product names, $ amounts, topic ids) kept. Pill tested in Chromium 390 + 1280: EN → 中文 → ไทย → EN swaps h1 + badges, `<html lang>` follows, no horizontal scroll. Screens `/workspace/w2-qa/pill-*.png`.

Known, not ours: on a 390 px phone the frame's own bottom-right 🎶/📻 pieces sit over the hero's small print (frame law — the same on /decks/ and /demo/).

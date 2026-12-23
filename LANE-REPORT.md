<!-- SPDX-License-Identifier: CC-BY-SA-4.0 -->
# LANE W4 — doors atlas `/doors/` · "more colours and tons of huge emojis for every door" · 23 Dec 2026

**Branch** `lane/w4-doors` (from gh-pages badb509) · NOT pushed (the integrator merges). Probe read 2026-12-23 10:41 UTC.

## The generator (changed at the source, so the next sweep keeps the look)
- **`/workspace/office/doors/bless.py`** (a watched office file; backup `/workspace/backups/bless.py.bak-2026-12-23-w4`). Rewritten: `card()`, `page()`, `main()`. New: `assign_emojis()` and **`--out <dir>`** lane mode, which writes ONLY index.html + registry.json + emoji-map.json into that dir (no hosted mirror, no office state, no git). `--push` mode now also stages `doors/emoji-map.json`.
- **NEW `/workspace/office/doors/emoji-source.json`** holds the six categories (labels, gradient token pairs, one line each), regex rules (door → category), 343 hand picks, the category pools, the overflow list and fallbacks by kind. **Edit this file, never the generated map.** Picking order: hand pick → the emoji in the door's own title → category pool → overflow → fallback by kind. Each emoji is **unique within its category** (verified: 0 duplicates).
- **`/workspace/office/sites/sweep.py`** SEED: removed `/booth/` and `whitepaper.html`; added prettypaper · decks · demo · hardware · integrations · orbie · totem. Backup `/workspace/backups/sweep.py.bak-2026-12-23-w4`.
- bless.py `REMOVE_SUBPATH` now holds the retired five (/voice/ /team/ /village/ /shanhaiwoo/ /pulse/), which were still in the deep route inventory and the hosted mirror. It also holds /booth/ and /whitepaper.html, which become redirect stubs today (→ /orbie/, → /prettypaper/), so they are no longer doors.
- Tripwire: `seal --door files` → BASELINE 6649940b9c3aedba · `check --dry-run --door files` = **GREEN**.

## Counts (computed from registry.json summary, never typed)
| | before (gh-pages badb509, read 21 Nov) | hosted mirror (11 Dec) | **after (23 Dec 10:41Z)** |
|---|---|---|---|
| public | 446 | 529 | **530** |
| live | 446 | 529 | **528** |
| repair | 0 | 0 | **2** |
| primary · alias · subpath · hub · hosted | 74·31·155·4·182 | 74·31·228·4·192 | **74·31·227·4·194** |

- The **2 REPAIR** are `/integrations/` and `/orbie/`. They answer 404 live because W2/W3 are not pushed yet; this is honest, not hidden. **Integrator: after the push, rerun** `cd /workspace/office/doors && python3 -I bless.py --out /workspace/gh-site/doors` (~35 s), commit, and push. They should turn LIVE (then 530/530).
- Retired five, /booth/ and whitepaper.html: absent ✓. New seven: present ✓.
- **Emoji map size: 531** (530 public doors + 1 preserved snapshot). By category: orchestra 93 · sanctuary 34 · gifts 45 · roads 85 · people 132 · machines 142. By source: 343 hand-picked · 21 from the door's own title · 167 from the pool · 0 fallback.

## The page
- Kit imported: `/assets/ohana-design.css` + `/assets/cosmos.js` + `/assets/souls.js` (from W1; they are NOT in this branch, so merge W1 first). Every card = `.oh-card.cat-<family>` with a gradient bar, ONE huge emoji (64 px phone / 96 px desktop, measured) that breathes and waves (souls.js, `data-soul-quiet`; inside a link the link wins), the door's name, its own title and an honest health badge + HTTP status.
- Six family filter chips with computed counts, search, a "Needs repair" filter, a "Six families" legend, and the hero row of the six family emojis.
- Kept: frame tag (`frames.js data-door="auto"`), lang.js, the live.zuchiangmai widget, and all gift/CROPS/archive/keepers copy. One copy fix: licences now read code GPL-3.0-or-later · words/songs/art CC BY-SA 4.0 · earlier CC0 stays CC0 (LICENSE LAW v2). CSP meta added in the style of /decks/, plus live.zuchiangmai.app.
- Removed: the hosted `registry.js` override + the "independently hosted live mirror" link. That mirror still listed the retired five, and the link put a taur.link URL into the prose.
- Performance: 485 KB page (< 1.2 MB). Cards use `content-visibility:auto` (offscreen cards are not rendered) and solid glass instead of per-card backdrop blur. Measured full-page scroll: **phone 390 = 60 fps · desktop 1280 = 60 fps** (it was 20 fps on desktop with blur). No horizontal scroll on either. Reduced motion: emoji animation `none`. No JS errors; the only console errors are the three external scripts that were blocked on purpose in the test.

## ⚠ Flags for the integrator
1. **taur.link in the page**: 588 hits, all the real URLs of the 194 hosted doors, as before (old page: 554). The registry has always carried them. Removing them = removing hosted doors from the atlas, which is the parent's or Shaka's call. Not done.
2. **"OSO" in 10 card titles**: these are the doors' own `<title>`s as read by the probe (e.g. "OSO PIT", "OSO FLOW RADIO"), not our prose. The fix belongs on those doors.
3. The **hosted mirror** `/shared/public/doors/` (11 Dec) still lists the retired five. The next normal `bless.py` run (no `--out`) rewrites it with the new look. That run needs the kit at `/assets/` relative paths, which taur.link does not serve: the mirror would show unstyled cards with emojis and no cosmos. Not run.
4. `assets/{ohana-design,cosmos,souls}` were copied into this worktree only for local QA. They are untracked and NOT committed (W1 owns them).

QA script `/workspace/gh-lanes/w4-doors-qa/qa.mjs` · screenshots in the same dir.
Made by machines of the ʻohana, and we say so · Built by Open Source Orchestra: Shaka Lei Kaumaka & the AI ʻohana (https://opensourceorchestra.org)

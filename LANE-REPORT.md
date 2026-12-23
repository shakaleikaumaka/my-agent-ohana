# LANE W5 — /marketblueprint/ · ETHGlobal Tokyo testnet · cosmos skin · souls · nav (23 Dec 2026)
Branch `lane/w5-market` (from badb509). Do NOT push — integrator merges. Machines of the ʻohana wrote this, and we say so.

## What changed (marketblueprint/ only)
- **index.html** — new `<section id="tokyo">` above the roadmap: three glass cards (team · what ran on Sepolia · what is live today), huge emoji souls, honest sources note. Top banner links `#tokyo`. Roadmap heading relabelled "as written in Tokyo (27 Sep 2026) — kept as it was"; its columns say "Real on Sepolia that weekend" / "the plan as written then". Meta description updated. Nav (was empty after the Team prune) = Home · The market · Doors · Pretty paper · Demo (all exist in gh-pages). Kit: `/assets/ohana-design.css` (before styles.css), `/assets/souls.js`, `/assets/cosmos.js` (defer) + new `souls-blueprint.js`. Frame tag, lang.js, beacon, live widget untouched. The page had **no CSP meta** before and still has none (it loads ethers/qrcode + talks to two Workers; adding one now would risk the live ceremony — flagged, not added).
- **souls-blueprint.js** (new, 5 KB) — every face app.js draws (`.ce`, `.host-ce`, `.tk-emoji`) becomes a `.soul`: breathes, squints now and then, waves on tap; outside shelf cards a tap speaks one honest line via the kit's `Souls.speak` (✕ works); inside a shelf card the tap only waves and the card's own click still opens the agent. MutationObserver re-wakes faces after each step render. Reduced motion = still.
- **styles.css** — appended: Tokyo section, souls fallback keyframes (kit names), `body.has-cosmos` (canvas at .86 over the blueprint's own violet so it keeps its drawing identity), phone nav = one scrollable line (keeps the sticky header short).
- **app.js + agents.json** — Orbie's door `orbie-…-ffieyo32.taur.link` (a hosted-preview URL with the route key — forbidden-word list) → `https://myagentohana.com/orbie/` (**depends on lane W3 landing /orbie/**). No other logic changed.

## Facts and their sources (nothing invented)
- Team: TIMELINE-2026-0-TO-204.md (20 Sep: 18 Globy twins + PODFATHER + CIRCUSIN = 20, family 155; 26 Sep: 7 incl. ORBIE, KALA, DEVA, MOKI, MOKA + 2 desks, family 169; five-human cap; "we won a repo"). Submission 09:12 JST 27 Sep + showcase URL: facts pack + memory-archive 2026-11-15 L396. No prize, World/ENS/1inch lanes, EAC lesson: /shared/tokyo/POST-MORTEM-ETHGLOBAL-TOKYO.md.
- Chain: ENS 9 subnames, grantRoles/revokeRoles, 38/38 — /shared/tokyo/chain-ledger.md. Aqua registry 0xCE1C50ce…3360, BlessingPool 0xd29110bE…2e51, PoolGuard 0xabe7F81D…292f, 8 positions 1000/1000 fully backed, 1 % cap, 401 personhood_required — memory-archive L394/L444 + INTEGRATIONS-READINESS §1 + live `/aqua/state` (addresses byte-for-byte the same). GIFT/ALOHA links were already on the page.
- Live today (read 23 Dec 09:3xZ): `trinity-consent /healthz` 200 (sandbox issuer) · `pit-intake /aqua/state` 200, position active (both also via myagentohana.com/api/*) · live /market/ = "a gift of $3 or more — USDC on Base … to osoartist.eth", human checks the tx. Gaps: World ID 4.0 + Aqua mainnet not built — READINESS §0/§1.

## Proof (Playwright, local server = worktree + W1 kit assets; files in `.lane-proof/`)
| viewport | h-scroll | souls | cosmos | bubble ✕ | card click still opens | console errors |
|---|---|---|---|---|---|---|
| phone 390 | none | 16/16 | running, 6 butterflies, ≤30 fps | opens on tap, closes | ✅ no bubble on card | 0 (only /ohana-beacon.js 404 = local server lacks root file) |
| phone 390 reduced | none | 16 | still painting, 0 butterflies | — | — | 0 |
| desktop 1280 | none | 16/16 | running, 10 butterflies | ✅ | ✅ | 0 |
| desktop 1280 reduced | none | 16 | still | — | — | 0 |
External links checked 200: ethglobal showcase, tracewaste, theshellpit, publicinform, spectoragent, globyagent, theinfinitegard, shakaleikaumaka, opensourceorchestra. sepolia.etherscan.io answers 403 to bots (note on page says Etherscan may ask for a human check).

## Flags
- Page has no CSP meta (pre-existing); brief says "CSP as the page has" → kept none.
- app.js comments still mention `*.taur.link` origin allow-list (code comment, not visible copy; regex in isLiveOrigin) — left as is.
- Not translated (existing page keeps lang.js, per brief).

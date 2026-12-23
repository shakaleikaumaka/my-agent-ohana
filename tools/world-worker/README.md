<!-- SPDX-License-Identifier: CC-BY-SA-4.0 -->
# ohana-world — the World ID 4.0 Worker behind myagentohana.com/orbie/ · DRAFT (23 Dec 2026, not deployed)

Orbie's page is consent first: World ID is **never required** to start an agent ʻohana or to bless Shaka. When a human *chooses* to verify, the browser talks **only to this Worker** (PHONE WALLET + CORS LAW); the Worker talks to World. We keep **one nullifier per human per action** — a number — plus a hashed one-time forget token. Never the proof, never a name, wallet, face, phone, e-mail or IP.

| Endpoint | Does |
|---|---|
| `GET /healthz` | `{ ok, paused, live }` |
| `POST /world/request` | signs ONE request with the RP signing key (5-min TTL, `@worldcoin/idkit-core/signing`), starts the IDKit request server-side, returns `connector_uri` + `request_id` |
| `POST /world/poll` | asks World's bridge; on completion forwards the IDKit result **as-is** to `POST https://developer.world.org/api/v4/verify/{rp_id}`, asserts `environment`, stores the nullifier as a decimal string, returns `verified · declined · cancelled · error` (+ `forget_token`, once) |
| `POST /world/forget` | deletes that nullifier row — the page's "Forget me" |
| `GET /world/qr?u=` | SVG QR of a World connector URL (placeholder until an encoder is vendored) |

**Switches & caps:** `WORLD_PAUSED=1` or KV key `PAUSE` → 503 `paused` (the page shows "paused by the steward") · 20 requests / IP / hour, salted + rotating daily (the IP never lands in storage) · one row per nullifier (a second verification is welcome and changes nothing).

**What is honestly untested:** everything that needs `rp_id` — the bridge request, the real verify call, the World App round trip. `IDKit.poll(requestId)` is a stand-in: idkit-core's `IDKitRequest` polls its own request; on Workers the object cannot live across requests, so at deploy time either (a) keep the request in a Durable Object, or (b) call the bridge status endpoint directly with the stored request id — pick (b) after reading `@worldcoin/idkit-core`'s bridge module. Offline tests pass: `npm test` (signing vectors, nullifier conversion).

**Deploy order (after Shaka's click — `/shared/kb/sanctuary/WORLD-ID-CARD-FOR-SHAKA-2026-12-23.md`):** `wrangler kv namespace create WORLD_KV` → fill `id` · `wrangler secret put WORLD_SIGNING_KEY` (his hands or his card) · `wrangler secret put SALT` · set `WORLD_RP_ID` · `wrangler deploy` · real-engine preflight (WebKit + Chromium) against `/orbie/` · **PAʻA review** (anti-sybil = security surface) · flip `/orbie/data/world-state.json` to `"live"` with the date.

GPL-3.0-or-later · Built by Open Source Orchestra: Shaka Lei Kaumaka & the AI ʻohana (https://opensourceorchestra.org) · machines wrote this, and we say so.

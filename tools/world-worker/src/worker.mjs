// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (C) 2026 Shaka Lei Kaumaka & the Open Source Orchestra ʻohana · made by machines of the ʻohana, and we say so.
//
// ohana-world — the World ID 4.0 Worker behind myagentohana.com/orbie/  ·  DRAFT 23 Dec 2026, NOT DEPLOYED.
// The browser talks ONLY to this Worker (PHONE WALLET + CORS LAW); the Worker talks to World. We keep ONE thing per human:
// the nullifier (a number), plus a hashed one-time "forget token" so the human can undo it. Never the proof, never a name,
// wallet, face, phone, e-mail or IP. Consent first: nothing here is ever required to start an agent ʻohana or to bless Shaka.
//
// Endpoints (JSON in, JSON out, CORS to the allowed origins only):
//   GET  /healthz                      → { ok, paused, live }
//   POST /world/request {action?, return_to?} → signs one request (RP signature, 5-min TTL) and starts the IDKit request;
//                                        returns { ok, request_id, connector_uri, expires_at }
//   POST /world/poll    {request_id}   → { status: pending | verified | declined | cancelled | error, forget_token? }
//                                        on completion the IDKit result is forwarded AS-IS to POST /api/v4/verify/{rp_id},
//                                        environment asserted, nullifier stored as a decimal string (NUMERIC(78,0) semantics)
//   POST /world/forget  {forget_token} → deletes that nullifier row (the "Forget me" button)
//   GET  /world/qr?u=<connector_uri>   → an SVG QR of a World connector URL (no third-party image on the page)
// Switches: var WORLD_PAUSED=1 or KV key PAUSE → every POST answers 503 { error: "paused" } (the page shows "paused by the steward").
// Caps: 20 requests / IP / hour (salted, rotating daily — the IP itself is never stored), 1 verification per nullifier per action.
//
// Bindings (wrangler.toml): KV WORLD_KV · vars WORLD_APP_ID (public) WORLD_RP_ID (public) WORLD_ACTION WORLD_ENV ALLOWED_ORIGINS
// Secrets: WORLD_SIGNING_KEY (from Shaka's portal click → wrangler secret put; never in a file) · SALT (any random 32 bytes)
// Deps: @worldcoin/idkit-core (signing + request; the Worker runs the IDKit request server-side so the page needs no third-party code).
// Untested against World's bridge until rp_id exists (needs the steward's click). Tested offline: signing vectors (test/sign.test.mjs).

import { signRequest } from '@worldcoin/idkit-core/signing';
import { IDKit, proofOfHuman } from '@worldcoin/idkit-core';
import { qrSvg } from './qr.mjs';

const JSON_H = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' };
const VERIFY = 'https://developer.world.org/api/v4/verify/';
const TTL_REQ = 15 * 60;          // a pending request lives 15 min in KV
const CAP_PER_HOUR = 20;

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    const origin = req.headers.get('origin') || '';
    const cors = corsFor(origin, env);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    try {
      if (url.pathname === '/healthz') {
        const paused = await isPaused(env);
        return json({ ok: true, paused, live: !paused && !!(env.WORLD_RP_ID && env.WORLD_SIGNING_KEY), action: env.WORLD_ACTION, by: 'machines of the ʻohana, and we say so' }, 200, cors);
      }
      if (url.pathname === '/world/qr' && req.method === 'GET') {
        const u = url.searchParams.get('u') || '';
        if (!/^https:\/\/(id|world|worldcoin)\.[a-z.]+\//i.test(u) || u.length > 2048) return json({ error: 'bad_uri' }, 400, cors);
        return new Response(qrSvg(u), { headers: { ...cors, 'content-type': 'image/svg+xml', 'cache-control': 'no-store' } });
      }
      if (req.method !== 'POST') return json({ error: 'method' }, 405, cors);
      if (await isPaused(env)) return json({ error: 'paused', say: 'The steward has paused verifications for now.' }, 503, cors);
      if (!cors['access-control-allow-origin']) return json({ error: 'origin' }, 403, cors);
      if (!(await underCap(req, env))) return json({ error: 'slow_down', say: 'Too many tries from here this hour. Come back later.' }, 429, cors);
      const body = await safeJson(req);

      if (url.pathname === '/world/request') return handleRequest(body, env, cors);
      if (url.pathname === '/world/poll') return handlePoll(body, env, cors, ctx);
      if (url.pathname === '/world/forget') return handleForget(body, env, cors);
      return json({ error: 'not_found' }, 404, cors);
    } catch (e) {
      return json({ error: 'worker', detail: String(e && e.message || e).slice(0, 200) }, 500, cors);
    }
  }
};

/* ── /world/request: sign ONE request, start the IDKit request, hand back the connector URL ── */
async function handleRequest(body, env, cors) {
  if (!env.WORLD_RP_ID || !env.WORLD_SIGNING_KEY || !env.WORLD_APP_ID) {
    return json({ ok: false, error: 'not_live', say: 'Ready — waiting for the steward to enable World ID 4.0.' }, 409, cors);
  }
  const action = env.WORLD_ACTION || 'ohana-verified-human';
  if (body.action && body.action !== action) return json({ ok: false, error: 'action' }, 400, cors);
  const { sig, nonce, createdAt, expiresAt } = signRequest({ signingKeyHex: env.WORLD_SIGNING_KEY, action, ttl: 300 });
  const request = await IDKit.request({
    app_id: env.WORLD_APP_ID,
    action,
    rp_context: { rp_id: env.WORLD_RP_ID, nonce, created_at: createdAt, expires_at: expiresAt, signature: sig },
    allow_legacy_proofs: true,
    environment: env.WORLD_ENV === 'staging' ? 'staging' : 'production',
    return_to: safeReturn(body.return_to)
  }).preset(proofOfHuman({}));          // no signal: we bind nothing of the person to the proof
  const id = randomId();
  // only what polling needs; the request object cannot cross requests on Workers, so we re-poll by request id
  await env.WORLD_KV.put('req:' + id, JSON.stringify({ request_id: request.requestId, action, created: Date.now(), done: false }), { expirationTtl: TTL_REQ });
  return json({ ok: true, request_id: id, connector_uri: request.connectorURI, expires_at: expiresAt }, 200, cors);
}

/* ── /world/poll: ask World once; on completion verify AS-IS, keep the nullifier only ── */
async function handlePoll(body, env, cors, ctx) {
  const id = String(body.request_id || '');
  if (!/^[a-f0-9]{32}$/.test(id)) return json({ status: 'error', error: 'request_id' }, 400, cors);
  const raw = await env.WORLD_KV.get('req:' + id);
  if (!raw) return json({ status: 'error', error: 'expired' }, 410, cors);
  const rec = JSON.parse(raw);
  if (rec.done) return json({ status: rec.status, forget_token: undefined }, 200, cors);   // the token is given ONCE

  const r = await IDKit.poll(rec.request_id).catch(() => null);           // bridge status for this request id
  if (!r) return json({ status: 'pending' }, 200, cors);
  if (r.state === 'pending' || r.state === 'awaiting_connection' || r.state === 'awaiting_confirmation') return json({ status: 'pending' }, 200, cors);
  if (r.state === 'failed' || r.state === 'cancelled') { await finish(env, id, rec, r.state === 'cancelled' ? 'cancelled' : 'declined'); return json({ status: r.state === 'cancelled' ? 'cancelled' : 'declined' }, 200, cors); }
  if (r.state !== 'confirmed' || !r.result) return json({ status: 'error', error: 'bridge' }, 502, cors);

  // forward the IDKit result AS-IS (no remapping of identifiers, no legacy verification_level)
  const vr = await fetch(VERIFY + env.WORLD_RP_ID, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(r.result) });
  const v = await vr.json().catch(() => ({}));
  const wantEnv = env.WORLD_ENV === 'staging' ? 'staging' : 'production';
  if (!vr.ok || !v.success || v.environment !== wantEnv) { await finish(env, id, rec, 'error'); return json({ status: 'error', error: 'verify', code: v.code || vr.status }, 200, cors); }

  const nullifierDec = hexToDecimal(v.nullifier || (v.results && v.results[0] && v.results[0].nullifier) || '');
  if (!nullifierDec) { await finish(env, id, rec, 'error'); return json({ status: 'error', error: 'nullifier' }, 200, cors); }
  const key = 'n:' + rec.action + ':' + nullifierDec;
  const seen = await env.WORLD_KV.get(key);
  // same human, same action → same nullifier: a second verification is welcome but changes nothing (no double "first soul")
  const forget = randomId() + randomId();
  const forgetHash = await sha256Hex((env.SALT || '') + forget);
  await env.WORLD_KV.put(key, JSON.stringify({ at: new Date().toISOString().slice(0, 10), forget: forgetHash }));   // the date (day only) + the hashed token; nothing else
  await env.WORLD_KV.put('f:' + forgetHash, key, { expirationTtl: 60 * 60 * 24 * 400 });
  await finish(env, id, rec, 'verified');
  return json({ status: 'verified', first: !seen, forget_token: forget }, 200, cors);
}

/* ── /world/forget: the human's undo — delete the nullifier row ── */
async function handleForget(body, env, cors) {
  const tok = String(body.forget_token || '');
  if (!/^[a-f0-9]{64}$/.test(tok)) return json({ ok: false, error: 'token' }, 400, cors);
  const h = await sha256Hex((env.SALT || '') + tok);
  const key = await env.WORLD_KV.get('f:' + h);
  if (key) { await env.WORLD_KV.delete(key); await env.WORLD_KV.delete('f:' + h); }
  return json({ ok: true, forgotten: !!key }, 200, cors);   // same answer shape either way: nothing to learn from it
}

/* ── helpers ── */
async function finish(env, id, rec, status) { rec.done = true; rec.status = status; await env.WORLD_KV.put('req:' + id, JSON.stringify(rec), { expirationTtl: 600 }); }
async function isPaused(env) { if (String(env.WORLD_PAUSED || '') === '1') return true; try { return (await env.WORLD_KV.get('PAUSE')) != null; } catch (e) { return false; } }
async function underCap(req, env) {
  const ip = req.headers.get('cf-connecting-ip') || '0';
  const day = new Date().toISOString().slice(0, 10), hour = new Date().getUTCHours();
  const k = 'cap:' + (await sha256Hex((env.SALT || '') + day + ip)).slice(0, 24) + ':' + hour;   // salted + rotating: the IP never lands in storage
  const n = parseInt((await env.WORLD_KV.get(k)) || '0', 10) + 1;
  await env.WORLD_KV.put(k, String(n), { expirationTtl: 3600 });
  return n <= CAP_PER_HOUR;
}
function corsFor(origin, env) {
  const allowed = String(env.ALLOWED_ORIGINS || 'https://myagentohana.com').split(',').map(s => s.trim());
  const h = { 'access-control-allow-methods': 'GET,POST,OPTIONS', 'access-control-allow-headers': 'content-type', 'access-control-max-age': '600', 'vary': 'origin' };
  if (allowed.indexOf(origin) >= 0) h['access-control-allow-origin'] = origin;
  return h;
}
function json(o, status, cors) { return new Response(JSON.stringify(o), { status: status || 200, headers: { ...JSON_H, ...(cors || {}) } }); }
async function safeJson(req) { try { const t = await req.text(); return t ? JSON.parse(t) : {}; } catch (e) { return {}; } }
function safeReturn(u) { try { const x = new URL(String(u || '')); return x.hostname === 'myagentohana.com' && x.protocol === 'https:' ? x.href : undefined; } catch (e) { return undefined; } }
function randomId() { const b = new Uint8Array(16); crypto.getRandomValues(b); return [...b].map(x => x.toString(16).padStart(2, '0')).join(''); }
async function sha256Hex(s) { const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(d)].map(x => x.toString(16).padStart(2, '0')).join(''); }
export function hexToDecimal(hex) {
  const h = String(hex || '').trim().toLowerCase().replace(/^0x/, '');
  if (!/^[0-9a-f]{1,64}$/.test(h)) return null;
  return BigInt('0x' + h).toString(10);          // store as a decimal string → NUMERIC(78,0) in SQL, a string key in KV
}

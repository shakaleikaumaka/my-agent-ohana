// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (C) 2026 Shaka Lei Kaumaka & the Open Source Orchestra ʻohana — built by machines of the ʻohana, and we say so.
// hardware.js — myagentohana.com/hardware/ (ES module, zero dependencies)
//   · every figure on the page is filled from data/prices.json + data/gifts.json (law L17: no number typed into the words);
//     the progress line is COMPUTED (gifts.total_usd ÷ tier A price) — no live chain read.
//   · the gift door = the proven ʻohana engine (/market/assets/owh.js, byte-for-byte from the live home door) + the kit's wallet-friends
//     picker (/market/friends/, every wallet equal): the giver's wallet signs an EIP-3009 transferWithAuthorization of USDC on Base →
//     OUR Worker's Base lane (gift-rail.opensourceorchestra.org/base, CORS-enabled, payee pinned) verifies and settles. A browser never
//     calls a facilitator (PHONE WALLET + CORS law, 28 Nov 2026). Wallet to wallet, to osoartist.eth — ONE ADDRESS law.
//   · nothing leaves this page before a tap except its own files (data/*.json, /market/friends/friends.json when the card opens).
import { pickWallet } from '/market/friends/src/picker.mjs';
import { mountFriend } from '/market/friends/src/friends.mjs';

const $ = (id) => document.getElementById(id);
const $$ = (s, c) => Array.prototype.slice.call((c || document).querySelectorAll(s));
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const scrollTo_ = (el, block = 'start') => { try { el.scrollIntoView({ block, behavior: reduced() ? 'auto' : 'smooth' }); } catch { /* nothing */ } };

const GIFT = Object.freeze({
  network: { name: 'Base', chainId: 8453, usdc: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913' },
  payTo: '0x25965899f4600b3AA5362ee4f34be95E5E62c934', payToName: 'osoartist.eth',
  facilitator: 'https://gift-rail.opensourceorchestra.org/base', explorerTx: 'https://basescan.org/tx/',
  chips: [1, 10, 100], defaultUsd: 10, minUsd: 0.001, maxUsd: 1000, currency: 'USDC',
  friends: '/market/friends/friends.json',
});

async function loadJson(url) { const r = await fetch(url, { cache: 'no-store', credentials: 'omit' }); if (!r.ok) throw new Error(url + ' → ' + r.status); return r.json(); }
function usd(x) { if (!isFinite(x)) return '—'; return '$' + Number(x).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 }); }
function when(iso) { const t = new Date(iso); if (isNaN(t)) return String(iso || ''); return t.toISOString().slice(0, 10) + ' ' + t.toISOString().slice(11, 16) + ' UTC'; }
function fill(key, text) { $$('[data-fill="' + key + '"]').forEach((el) => { el.textContent = text; }); }
function fillHtml(key, html) { $$('[data-fill="' + key + '"]').forEach((el) => { el.innerHTML = html; }); }
function fillHref(key, href) { $$('[data-fill-href="' + key + '"]').forEach((el) => { el.setAttribute('href', href); }); }
function powerText(p) {
  if (!p) return '—';
  const parts = [];
  if (p.tdp_w) parts.push('TDP ' + p.tdp_w + ' W' + (p.tdp_max_w ? ' (up to ' + p.tdp_max_w + ' W)' : ''));
  if (p.psu_w) parts.push(p.psu_w + ' W power supply');
  if (p.adapter) parts.push(p.adapter);
  return parts.join(' · ') + (p.read_at ? ' — vendor figures, read ' + when(p.read_at) : '');
}

// ── prices + gifts → the page ──────────────────────────────────────────────────────────────────
let PRICES = null, GIFTS = null;
async function paint() {
  try {
    PRICES = await loadJson('data/prices.json');
    fill('manual.read_at', when(PRICES.omarchy_manual.read_at));
    fill('prices.written_at', when(PRICES.written_at));
    for (const t of PRICES.tiers) {
      const k = t.id;
      fill(k + '.machine', t.machine);
      fill(k + '.price', usd(t.price_usd));
      fill(k + '.read_at', when(t.read_at));
      fillHtml(k + '.recipes', t.recipes.map((r) => '<code>' + esc(r) + '</code>').join(' ') + (t.recipe_note ? ' <span class="dim">— ' + esc(t.recipe_note) + '</span>' : ''));
      fill(k + '.power', powerText(t.power));
      fill(k + '.avail', '“' + t.availability_quote + '”');
      fill(k + '.source_kind', t.source_kind);
      fillHref(k + '.source_url', t.source_url);
      if (t.list_price_usd) fill(k + '.list', 'vendor list price ' + usd(t.list_price_usd) + ' (sale price shown)');
      if (t.launch_price_usd) fill(k + '.launch', 'launched at ' + usd(t.launch_price_usd) + ' (Oct 2025)');
      if (t.alternative) {
        const a = t.alternative;
        fill(k + '.alt.machine', a.machine); fill(k + '.alt.price', usd(a.price_usd)); fill(k + '.alt.read_at', when(a.read_at));
        fill(k + '.alt.power', powerText(a.power)); fill(k + '.alt.avail', '“' + a.availability_quote + '”'); fillHref(k + '.alt.source_url', a.source_url);
      }
    }
    document.documentElement.setAttribute('data-prices', 'loaded');
  } catch (e) { $$('[data-fill]').forEach((el) => { if (el.textContent === '…') el.textContent = '(prices not loaded)'; }); console.warn(e); }
  try {
    GIFTS = await loadJson('data/gifts.json');
    const tier = PRICES && PRICES.tiers.find((t) => t.id === (GIFTS.target_tier || 'a'));
    const target = tier ? tier.price_usd : NaN;
    const total = Number(GIFTS.total_usd) || 0;
    const pct = isFinite(target) && target > 0 ? Math.min(100, Math.round((total / target) * 1000) / 10) : 0;
    fill('gifts.line', usd(total) + (isFinite(target) ? ' of ' + usd(target) + ' · ' + pct + ' %' : ''));
    fill('gifts.as_of', when(GIFTS.as_of));
    const bar = $('gift-bar'); if (bar) { bar.setAttribute('aria-valuenow', String(Math.round(pct))); bar.querySelector('i').style.width = pct + '%'; }
    document.documentElement.setAttribute('data-gifts', 'loaded');
  } catch (e) { fill('gifts.line', '(total not loaded)'); console.warn(e); }
}

// ── the gift card ──────────────────────────────────────────────────────────────────────────────
let manifest = null, picked = null, friendApi = null, amount = GIFT.defaultUsd, busy = false;
function clamp(input) {
  const n = Number(String(input).replace(/[^0-9.]/g, ''));
  if (!isFinite(n) || n <= 0) return { ok: false, why: 'enter a number' };
  if (n < GIFT.minUsd) return { ok: false, why: 'the rail’s floor is $' + GIFT.minUsd };
  if (n > GIFT.maxUsd) return { ok: false, why: 'the rail’s pin is $' + GIFT.maxUsd + ' per gift' };
  return { ok: true, usd: Math.round(n * 1000) / 1000 };
}
function renderChips() {
  const C = $('chips'); C.textContent = '';
  for (const v of GIFT.chips) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.setAttribute('role', 'radio'); b.dataset.usd = String(v);
    b.textContent = '$' + v; b.setAttribute('aria-checked', String(v === amount));
    b.addEventListener('click', () => { setAmount(v); $('custom').value = ''; $('custom-say').textContent = ''; });
    C.appendChild(b);
  }
}
function setAmount(v) {
  const r = clamp(v);
  if (!r.ok) { $('custom-say').textContent = '⚠️ ' + r.why; if ($('go')) $('go').disabled = true; return false; }
  amount = r.usd; $('custom-say').textContent = '';
  for (const b of $$('.chip[data-usd]')) b.setAttribute('aria-checked', String(Number(b.dataset.usd) === amount));
  refreshWill(); return true;
}
function onCustom() { const v = $('custom').value.trim(); if (!v) { $('custom-say').textContent = ''; return; } if (setAmount(v)) $('custom-say').textContent = '✓ a gift of $' + amount; }
function say(html) { $('say').innerHTML = html; }

async function openCard() {
  const card = $('gift-card'); card.hidden = false; document.documentElement.setAttribute('data-gift-card', 'open');
  picked = null; amount = GIFT.defaultUsd; renderChips(); $('custom').value = ''; $('custom-say').textContent = '';
  $('will').hidden = true; $('teach').hidden = true; say(''); $('plain').hidden = true;
  if (!manifest) { try { manifest = await loadJson(GIFT.friends); } catch (e) { say('⚠️ the wallet list did not load — reload the page'); console.warn(e); return; } }
  mountPicker(); scrollTo_(card);
}
function closeCard() { $('gift-card').hidden = true; document.documentElement.setAttribute('data-gift-card', 'closed'); picked = null; scrollTo_($('gift')); }
function mountPicker() {
  const wrap = $('pick'); wrap.textContent = '';
  const back = new URL(location.href); back.hash = 'gift'; // a wallet app opens THIS page again at the gift door
  pickWallet({ container: wrap, manifest, mountFriend, pageUrl: back.toString(), onTeach: () => teach() })
    .then((w) => { if (w) showWill(w); else if ($('teach').hidden && !$('gift-card').hidden) mountPicker(); });
}
function teach() {
  const t = $('teach'); t.hidden = false; const cell = $('teach-cell'); cell.textContent = '';
  try { mountFriend(cell, 'kumu', { size: 120, manifest }); } catch { /* art is optional */ }
}
function showWill(w) {
  picked = w; const will = $('will'); will.hidden = false;
  const cell = $('friend-cell'); cell.textContent = '';
  try { friendApi = mountFriend(cell, w.friendId, { size: 150, manifest }); friendApi.set('wave'); } catch { friendApi = null; }
  $('friend-name').textContent = w.friend ? (w.friend.name + ' · ' + w.friend.personality + ' — a drawing made by machines of the ʻohana') : '';
  $('w-wallet').textContent = w.name;
  $('w-net').textContent = GIFT.network.name + ' (chain id ' + GIFT.network.chainId + ')';
  $('w-to').textContent = GIFT.payToName + ' (' + GIFT.payTo + ')';
  refreshWill(); $('plain').hidden = true; say('');
  scrollTo_(will, 'nearest');
}
function refreshWill() {
  if (!picked) return;
  $('w-amount').textContent = amount + ' ' + GIFT.currency;
  const ok = clamp(amount).ok;
  $('go').textContent = 'Gift $' + amount + ' toward one machine';
  $('go').disabled = !ok || busy;
}
async function go() {
  if (!picked || busy) return;
  const OWH = window.OWH; if (!OWH) { say('⚠️ the wallet engine did not load — reload the page'); return; }
  const r = clamp(amount); if (!r.ok) { say('⚠️ ' + esc(r.why)); return; }
  busy = true; refreshWill();
  const t = { usd: amount, payTo: GIFT.payTo, usdc: GIFT.network.usdc, chain: GIFT.network.chainId, step: (s) => say(s === 'connect' ? 'connecting ' + esc(picked.name) + '…' : s === 'switch' ? 'switching to ' + esc(GIFT.network.name) + '…' : s === 'check' ? 'checking your USDC…' : '✍️ sign the gift in ' + esc(picked.name) + '…') };
  try {
    const A = await OWH.authorize(picked.provider, t);
    const payload = { x402Version: 1, scheme: 'exact', network: 'base', payload: { signature: A.signature, authorization: A.authorization } };
    const req = { scheme: 'exact', network: 'base', maxAmountRequired: A.authorization.value, resource: location.origin + location.pathname, description: 'ʻohana hardware · a gift toward one machine for the ʻohana (Open Source Orchestra commons)', mimeType: 'application/json', payTo: GIFT.payTo, maxTimeoutSeconds: 300, asset: GIFT.network.usdc };
    const body = { x402Version: 1, paymentPayload: payload, paymentRequirements: req };
    say('🌊 verifying with the gift rail…');
    const V = await OWH.post(GIFT.facilitator, '/verify', body);
    if (V.net) { say(V.timeout ? OWH.esc(OWH.SLOW) : OWH.esc(OWH.NET)); $('plain').hidden = false; return; }
    if (!V.json.isValid) { say('⚠️ ' + OWH.esc(OWH.why(V.json.invalidReason || V.json.invalidMessage || '')) + ' — nothing left your wallet'); $('plain').hidden = false; return; }
    say('🌊 settling on Base… (seconds)');
    const S = await OWH.post(GIFT.facilitator, '/settle', body);
    if (S.net) { say(OWH.esc(OWH.NETSETTLE)); return; }
    if (S.json.success) {
      const tx = OWH.txOf(S.json.transaction);
      say('🌊🤙 <b>GIFT RECEIVED.</b> Mahalo nui — toward one machine for the ʻohana.' + (tx ? ' <a class="mono" href="' + esc(GIFT.explorerTx) + esc(tx) + '" target="_blank" rel="noopener">' + esc(tx.slice(0, 14)) + '…</a>' : ' (the rail returned no hash; the receipt says so)'));
      if (friendApi) friendApi.cheer(3000);
    } else {
      const sc = S.json.errorReason || S.json.errorMessage || S.json.error || '';
      say('⚠️ ' + OWH.esc(OWH.why(sc)) + ' — nothing left your wallet without success'); $('plain').hidden = false;
    }
  } catch (e) {
    if (e && e.code === 4001) say('declined for now — the doors stay free 🌺');
    else if (e && e.owh === 'balance') say('⚠️ ' + esc(e.message));
    else if (/typed|signTypedData|not support|unsupported|method/i.test(String(e && e.message || e))) { say('this wallet cannot sign the gas-free form — the plain transfer below works with every wallet (you pay Base gas, a fraction of a cent)'); $('plain').hidden = false; }
    else say('⚠️ hiccup: ' + esc((e && e.message) || e) + ' — nothing was sent unless your wallet shows it');
  } finally { busy = false; refreshWill(); }
}
async function plain() {
  if (!picked || !window.OWH || busy) return;
  const r = clamp(amount); if (!r.ok) { say('⚠️ ' + esc(r.why)); return; }
  busy = true; const btn = $('plain-go'); btn.disabled = true;
  try {
    const res = await window.OWH.transfer(picked.provider, { usd: amount, payTo: GIFT.payTo, usdc: GIFT.network.usdc, chain: GIFT.network.chainId, step: (s) => say(s === 'send' ? '✍️ confirm the transfer in ' + esc(picked.name) + ' (you pay the gas)…' : esc(s) + '…') });
    const tx = res && (res.hash || res.tx);
    say('🌊🤙 <b>GIFT SENT.</b> Mahalo nui.' + (typeof tx === 'string' ? ' <a class="mono" href="' + esc(GIFT.explorerTx) + esc(tx) + '" target="_blank" rel="noopener">' + esc(tx.slice(0, 14)) + '…</a>' : ''));
    if (friendApi) friendApi.cheer(3000);
  } catch (e) {
    if (e && e.code === 4001) say('declined for now — the doors stay free 🌺'); else say('⚠️ ' + esc((e && e.message) || e));
  } finally { busy = false; btn.disabled = false; refreshWill(); }
}

// ── wire ───────────────────────────────────────────────────────────────────────────────────────
paint();
$('gift-open').addEventListener('click', openCard);
$('gift-x').addEventListener('click', closeCard);
$('teach-x').addEventListener('click', () => { $('teach').hidden = true; mountPicker(); });
$('custom').addEventListener('input', onCustom);
$('go').addEventListener('click', go);
$('plain-go').addEventListener('click', plain);
$('back').addEventListener('click', () => { picked = null; $('will').hidden = true; say(''); mountPicker(); });
$('copy-addr').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(GIFT.payTo); $('copy-say').textContent = 'copied'; } catch { $('copy-say').textContent = GIFT.payTo; }
  setTimeout(() => { $('copy-say').textContent = ''; }, 3000);
});
if (location.hash === '#gift-card') openCard();
window.OhanaHardware = { reload: paint, open: openCard, close: closeCard, get prices() { return PRICES; }, get gifts() { return GIFTS; } };

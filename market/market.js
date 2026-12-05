// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (C) 2026 Shaka Lei Kaumaka & the Open Source Orchestra ʻohana
// market.js — the gift-hire market of the AI ʻohana (myagentohana.com/market/), ES module, zero dependencies, zero rAF.
//   · roster from market.json (the ONE file Shaka edits) · the kit's wallet-friends picker (every wallet equal, EIP-6963, phone links that come back)
//   · the gift = the proven ʻohana engine (assets/owh.js, byte-for-byte from the live home door): the giver's wallet signs an EIP-3009
//     transferWithAuthorization of USDC on Base → OUR Worker's Base lane (gift-rail.opensourceorchestra.org/base, CORS-enabled, payee pinned)
//     verifies and settles — a browser never calls a facilitator (GIFT-HICCUP law, 28 Nov 2026). Wallet to wallet, to osoartist.eth.
//   · the hire line (tx + the ask as DATA) goes to the agent's desk hub with the chat widgets' own `send` shape; the visitor reads the
//     answer here (long-poll of the same session) and at the agent's door.
//   · L10: no request leaves this page before a tap except its own files (market.json, friends.json). L9: every piece folds in place with a ✕.
//   · L7: the page says it is made by machines. L6/L17: a status never says more than its proof; counts are computed.
import { pickWallet } from './friends/src/picker.mjs';
import { mountFriend } from './friends/src/friends.mjs';
import { clampUsd, splitCents, fmtUsd, shortTx, cleanAsk, buildHireText, newSession, SESSION_RE, readSendReply, MIN_USD, MAX_USD, CHIPS, DEFAULT_USD, ASK_MAX, pollDelay, fmtUtc, ageText } from './market-core.mjs?v=20261205m';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const short = (a) => a.slice(0, 6) + '…' + a.slice(-4);
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const scrollTo_ = (el, block = 'start') => { try { el.scrollIntoView({ block, behavior: reduced() ? 'auto' : 'smooth' }); } catch { /* nothing */ } };
const MARKET_URL = 'market.json';
const FRIENDS_URL = 'friends/friends.json';
const STORE = 'oh_market_hires';

let cfg = null, manifest = null;
let agent = null, thing = null, usd = DEFAULT_USD, picked = null, friendApi = null;
let busy = false;
let reader = null; // the live thread reader { stop() }

async function loadJson(url) { const r = await fetch(url, { cache: 'no-store' }); if (!r.ok) throw new Error(url + ' → ' + r.status); return r.json(); }

// ── roster ──────────────────────────────────────────────────────────────────────────────────────────────
function renderRoster() {
  const grid = $('grid'); grid.textContent = '';
  cfg.agents.forEach((a, i) => {
    const hue = Math.round((i * 360) / cfg.agents.length);
    const card = document.createElement('article');
    card.className = 'agent'; card.setAttribute('role', 'listitem'); card.dataset.id = a.id; card.style.setProperty('--h', String(hue)); card.setAttribute('aria-pressed', 'false');
    card.innerHTML =
      `<div class="who"><span class="em" aria-hidden="true">${esc(a.emoji)}</span><span>${esc(a.name)}</span>${a.commons ? '<span class="badge" title="on the Tokyo shelf this one is a commons">COMMONS</span>' : ''}</div>` +
      `<p class="line">${esc(a.line)}</p>` +
      `<div class="free"><b>FREE · talk to it now</b><br><span class="small">${esc(a.free)} Its desk: <a href="${esc(a.door)}" rel="noopener" target="_blank">${esc(a.doorLabel)} ↗</a>. If the desk is asleep, answers may wait; the last beacon read says who was thinking.</span><div class="beacon" data-beacon="${esc(a.hub)}"></div></div>` +
      `<p class="small"><b>FOR A GIFT OF $${esc(String(cfg.minUsd))} OR MORE</b> it can accomplish:</p>` +
      `<ul class="gifts">${a.gifts.map((g) => `<li>${esc(g.name)}<span class="dim"> — ${esc(g.line)}</span></li>`).join('')}</ul>` +
      `<div class="acts"><a class="btn btn--door" href="${esc(a.door)}" rel="noopener" target="_blank">💬 talk to it now (free)</a><button class="btn" type="button" data-hire="${esc(a.id)}">🎁 hire with a gift</button></div>`;
    card.querySelector('[data-hire]').addEventListener('click', () => openHire(a.id));
    grid.appendChild(card);
  });
  const n = cfg.agents.length;
  $('count').textContent = `— ${n} with a public desk today (counted from market.json)`;
}

// ── the hire card (in flow, one ✕) ─────────────────────────────────────────────────────────────────────
function openHire(id, giftId) {
  agent = cfg.agents.find((a) => a.id === id); if (!agent) return;
  thing = null; picked = null; usd = cfg.defaultUsd ?? DEFAULT_USD;
  for (const c of document.querySelectorAll('.agent')) c.setAttribute('aria-pressed', String(c.dataset.id === id));
  const h = $('hire'); h.hidden = false;
  $('hire-who').textContent = `${agent.emoji} ${agent.name}`;
  $('hire-line').textContent = `${agent.line} Its desk: ${agent.desk}. ${agent.commons ? 'On the Tokyo shelf this one is a commons — a gift here thanks the house (same one address); the work still happens in its desk. ' : ''}A gift is a gift: no refund promised, no time promised.`;
  const T = $('things'); T.textContent = '';
  agent.gifts.forEach((g) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'thing'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', 'false'); b.dataset.gift = g.id;
    b.innerHTML = `<span>${esc(g.name)}</span><small>${esc(g.line)}</small>`;
    b.addEventListener('click', () => chooseThing(g.id));
    T.appendChild(b);
  });
  renderChips();
  $('custom').value = ''; $('custom-say').textContent = '';
  $('ask-max').textContent = String(cfg.askMax ?? ASK_MAX); $('ask').maxLength = cfg.askMax ?? ASK_MAX;
  const draft = sessionStorage.getItem('oh_market_draft_' + id); if (draft) $('ask').value = draft;
  askCount();
  $('will').hidden = true; $('say').textContent = ''; $('plain').hidden = true; $('receipt').hidden = true; $('receipt-lines').textContent = ''; $('hub-say').textContent = ''; $('teach').hidden = true; stopReader();
  if (giftId) chooseThing(giftId);
  mountPicker();
  scrollTo_(h);
}
function closeHire() {
  $('hire').hidden = true; agent = null; thing = null; picked = null; stopReader();
  for (const c of document.querySelectorAll('.agent')) c.setAttribute('aria-pressed', 'false');
  scrollTo_($('roster'));
}
function chooseThing(id) {
  thing = agent.gifts.find((g) => g.id === id) || null;
  for (const b of document.querySelectorAll('.thing')) b.setAttribute('aria-checked', String(b.dataset.gift === id));
  refreshWill();
}
function askCount() { const n = $('ask').value.length; $('ask-count').textContent = `${n} / ${cfg.askMax ?? ASK_MAX}`; if (agent) sessionStorage.setItem('oh_market_draft_' + agent.id, $('ask').value); }

// ── the gift amount: chips + custom, the $3 floor enforced in code (clampUsd) ───────────────────────────
function renderChips() {
  const C = $('chips'); C.textContent = '';
  for (const v of (cfg.chips || CHIPS)) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.setAttribute('role', 'radio'); b.dataset.usd = String(v);
    b.textContent = `$${v}`; b.setAttribute('aria-checked', String(v === usd));
    b.addEventListener('click', () => { setUsd(v); $('custom').value = ''; $('custom-say').textContent = ''; });
    C.appendChild(b);
  }
  splitLine();
}
function setUsd(v) {
  const r = clampUsd(v, { min: cfg.minUsd ?? MIN_USD, max: cfg.maxUsd ?? MAX_USD });
  if (!r.ok) { $('custom-say').textContent = '⚠️ ' + r.why; $('go').disabled = true; return false; }
  usd = r.usd; $('custom-say').textContent = '';
  for (const b of document.querySelectorAll('.chip[data-usd]')) b.setAttribute('aria-checked', String(Number(b.dataset.usd) === usd));
  splitLine(); refreshWill(); return true;
}
function onCustom() {
  const v = $('custom').value.trim();
  if (!v) { $('custom-say').textContent = ''; return; }
  if (setUsd(v)) $('custom-say').textContent = `✓ a gift of $${usd}`;
}
function splitLine() {
  const s = splitCents(Math.round(usd * 100));
  $('split-line').textContent = `Where $${usd} goes (canon split, arithmetic not a quote): artist ${fmtUsd(s.artist)} · steward ${fmtUsd(s.steward)} · Open Source Orchestra (held for its DAO) ${fmtUsd(s.even)}.`;
}

// ── the wallet picker (every wallet equal) → what the wallet will say → the tap ─────────────────────────
function mountPicker() {
  const wrap = $('pick'); wrap.textContent = '';
  const back = new URL(location.href); back.searchParams.set('hire', agent.id + (thing ? ':' + thing.id : '')); // a wallet app opens THIS page with the choice kept
  pickWallet({ container: wrap, manifest, mountFriend, pageUrl: back.toString(), onTeach: () => teach() })
    .then((w) => { if (w) showWill(w); else if ($('teach').hidden && !$('hire').hidden) { /* closed the picker: keep the card, offer it again */ mountPicker(); } });
}
function showWill(w) {
  picked = w; const will = $('will'); will.hidden = false;
  const cell = $('friend-cell'); cell.textContent = '';
  try { friendApi = mountFriend(cell, w.friendId, { size: 150, manifest }); friendApi.set('wave'); } catch { friendApi = null; }
  $('friend-name').textContent = `${w.friend.name} · ${w.friend.personality} — a drawing made by machines of the ʻohana`;
  $('w-wallet').textContent = w.name;
  $('w-net').textContent = `${cfg.network.name} (chain id ${cfg.network.chainId})`;
  $('w-to').textContent = `${cfg.payToName} (${cfg.payTo})`;
  refreshWill(); $('plain').hidden = true; $('say').textContent = '';
  scrollTo_(will, 'nearest');
}
function refreshWill() {
  if (!picked) return;
  $('w-amount').textContent = `${usd} ${cfg.currency}`;
  const ok = !!thing && clampUsd(usd, { min: cfg.minUsd ?? MIN_USD, max: cfg.maxUsd ?? MAX_USD }).ok;
  $('go').textContent = thing ? `Gift $${usd} · hire for “${thing.name.length > 40 ? thing.name.slice(0, 40) + '…' : thing.name}”` : 'pick the thing first (step 1)';
  $('go').disabled = !ok || busy;
}
function say(html) { $('say').innerHTML = html; }

async function go() {
  if (!picked || !agent || !thing || busy) return;
  const OWH = window.OWH; if (!OWH) { say('⚠️ the wallet engine did not load — reload the page'); return; }
  const r = clampUsd(usd, { min: cfg.minUsd ?? MIN_USD, max: cfg.maxUsd ?? MAX_USD }); if (!r.ok) { say('⚠️ ' + esc(r.why)); return; }
  busy = true; refreshWill();
  const t = { usd, payTo: cfg.payTo, usdc: cfg.network.usdc, chain: cfg.network.chainId, step: (s) => say(s === 'connect' ? `connecting ${esc(picked.name)}…` : s === 'switch' ? `switching to ${esc(cfg.network.name)}…` : s === 'check' ? 'checking your USDC…' : `✍️ sign the gift in ${esc(picked.name)} (EIP-3009 — gas-free for you)…`) };
  try {
    const A = await OWH.authorize(picked.provider, t);
    const payload = { x402Version: 1, scheme: 'exact', network: 'base', payload: { signature: A.signature, authorization: A.authorization } };
    const req = { scheme: 'exact', network: 'base', maxAmountRequired: A.authorization.value, resource: location.origin + location.pathname, description: `ʻohana market · hire ${agent.name} — ${thing.name}`, mimeType: 'application/json', payTo: cfg.payTo, maxTimeoutSeconds: 300, asset: cfg.network.usdc, extra: { name: 'USD Coin', version: '2' } };
    const body = { x402Version: 1, paymentPayload: payload, paymentRequirements: req };
    say('🌊 verifying with the gift rail…');
    const V = await OWH.post(cfg.facilitator, '/verify', body);
    if (V.net) { say(V.timeout ? OWH.esc(OWH.SLOW) : OWH.esc(OWH.NET)); $('plain').hidden = false; return; }
    if (!V.json.isValid) { say('⚠️ ' + OWH.esc(OWH.why(V.json.invalidReason || V.json.invalidMessage || '')) + ' — nothing left your wallet'); $('plain').hidden = false; return; }
    say('🌊 settling on Base… (seconds)');
    const S = await OWH.post(cfg.facilitator, '/settle', body);
    if (S.net) { say(OWH.esc(OWH.NETSETTLE)); return; }
    if (S.json.success) {
      const tx = OWH.txOf(S.json.transaction);
      say(`🌊🤙 <b>GIFT RECEIVED.</b> Mahalo nui.${tx ? ` <a class="mono" href="${esc(cfg.explorerTx)}${esc(tx)}" target="_blank" rel="noopener">${esc(tx.slice(0, 14))}…</a>` : ' (the rail returned no hash; the receipt says so)'}`);
      if (friendApi) friendApi.cheer(3000);
      await afterGift(tx, 'x402');
    } else {
      const sc = S.json.errorReason || S.json.errorMessage || S.json.error || '';
      say('⚠️ ' + OWH.esc(OWH.why(sc)) + ' — nothing left your wallet without success'); $('plain').hidden = false;
    }
  } catch (e) {
    if (e && e.code === 4001) say('declined for now — the free desk is still open 🌺');
    else if (e && e.owh === 'balance') say('⚠️ ' + esc(e.message));
    else if (/typed|signTypedData|not support|unsupported|method/i.test(String(e && e.message || e))) { say('this wallet cannot sign the gas-free form — the plain transfer below works with every wallet (you pay Base gas, a fraction of a cent)'); $('plain').hidden = false; }
    else say('⚠️ hiccup: ' + esc((e && e.message) || e) + ' — nothing was sent unless your wallet shows it');
  } finally { busy = false; refreshWill(); }
}

async function plain() {
  if (!picked || !agent || !thing || !window.OWH || busy) return;
  const r = clampUsd(usd, { min: cfg.minUsd ?? MIN_USD, max: cfg.maxUsd ?? MAX_USD }); if (!r.ok) { say('⚠️ ' + esc(r.why)); return; }
  busy = true; const btn = $('plain-go'); btn.disabled = true;
  try {
    const res = await window.OWH.transfer(picked.provider, { usd, payTo: cfg.payTo, usdc: cfg.network.usdc, chain: cfg.network.chainId, step: (s) => say(s === 'send' ? `✍️ confirm the transfer in ${esc(picked.name)} (you pay the gas)…` : esc(s) + '…') });
    const tx = res && (res.hash || res.tx);
    say(`🌊🤙 <b>GIFT SENT.</b> Mahalo nui.${typeof tx === 'string' ? ` <a class="mono" href="${esc(cfg.explorerTx)}${esc(tx)}" target="_blank" rel="noopener">${esc(tx.slice(0, 14))}…</a>` : ''}`);
    if (friendApi) friendApi.cheer(3000);
    await afterGift(typeof tx === 'string' ? tx : '', 'plain');
  } catch (e) {
    if (e && e.code === 4001) say('declined for now — the free desk is still open 🌺'); else say('⚠️ ' + esc((e && e.message) || e));
  } finally { busy = false; btn.disabled = false; refreshWill(); }
}

// ── after the gift: the receipt, the hire line to the desk, the live thread ─────────────────────────────
function hubBases(a) {
  // GFW lane (the Talk-to-ʻOhana widget's scar, 14 Oct 2026): on myagentohana.com the ohana hub is reachable through the same-origin proxy /api/chat; everywhere else, and as the fallback, the hub's own origin.
  const bases = [];
  try { if (a.hub === 'ohana' && location.protocol === 'https:' && /^(www\.)?myagentohana\.com$/i.test(location.hostname)) bases.push(location.origin + '/api/chat'); } catch { /* nothing */ }
  bases.push(a.hubUrl.replace(/\/$/, ''));
  return bases;
}
async function hubSend(a, session, text) {
  // POST {session, text, name:'guest'} — the chat widgets' own shape. Fallback to the next base ONLY on a network error (a 4xx/5xx is an answer, not a retry).
  let last = { ok: false, why: 'no hub configured' };
  for (const base of hubBases(a)) {
    try {
      const r = await fetch(base + '/send', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ session, text, name: 'guest' }) });
      let j = null; try { j = await r.json(); } catch { j = null; }
      return { ...readSendReply(r.status, j), base };
    } catch { last = { ok: false, why: 'could not reach the desk', base }; }
  }
  return last;
}
function receiptLine(html) { const li = document.createElement('li'); li.innerHTML = html; $('receipt-lines').appendChild(li); }
async function afterGift(tx, route) {
  const R = $('receipt'); R.hidden = false; $('receipt-lines').textContent = ''; $('hub-say').textContent = '';
  const session = newSession();
  const ask = cleanAsk($('ask').value, cfg.askMax ?? ASK_MAX);
  receiptLine(`🎁 <b>$${esc(String(usd))} ${esc(cfg.currency)}</b> on ${esc(cfg.network.name)} → ${esc(cfg.payToName)} (${esc(short(cfg.payTo))}) · ${route === 'plain' ? 'plain transfer' : 'x402, gas-free for you'}`);
  receiptLine(tx ? `🔗 public line: <a class="mono" href="${esc(cfg.explorerTx)}${esc(tx)}" target="_blank" rel="noopener">${esc(tx)}</a>` : '🔗 public line: the rail returned no transaction hash — the ʻohana checks the chain by hand; the hire still travels with “nohash”');
  receiptLine(`${esc(agent.emoji)} <b>hire #${esc(shortTx(tx))}</b> → ${esc(agent.name)} · ${esc(thing.name)} · its door: <a href="${esc(agent.door)}" target="_blank" rel="noopener">${esc(agent.doorLabel)} ↗</a>`);
  // PAʻA FINDINGS-4 B2: the desk's chat is open, so the line that reaches it is a CLAIM — said here, plainly, before anything is sent
  receiptLine(`🔎 <b>not yet checked:</b> the line that reaches the desk is a claim, because the desk's chat is open to anyone. A human of the ʻohana checks your transaction on Base (to ${esc(cfg.payToName)}, USDC, at least $${esc(String(cfg.minUsd ?? MIN_USD))}, recent, not used before) before the work starts. The desk does not check it by itself.`);
  const text = buildHireText({ agentName: agent.name, thing: thing.name, usd, tx, route, explorerTx: cfg.explorerTx, ask, payToName: cfg.payToName, payTo: cfg.payTo, minUsd: cfg.minUsd ?? MIN_USD, pageUrl: 'https://myagentohana.com/market/' });
  $('hub-say').textContent = '📨 handing your ask and the public line to the desk…';
  const s = await hubSend(agent, session, text);
  const rec = { at: new Date().toISOString(), agent: agent.id, name: agent.name, emoji: agent.emoji, thing: thing.name, usd, tx, route, session, seq: s.ok ? s.seq : null, sent: s.ok, base: s.base || null };
  remember(rec);
  if (s.ok) {
    $('hub-say').innerHTML = `✅ delivered to ${esc(agent.desk)} as line ${esc(String(s.seq))} of thread <span class="mono">${esc(session)}</span> — as a claim: the work starts after a human of the ʻohana has checked your transaction on Base. The agent answers in its desk; you can read it below and at <a href="${esc(agent.door)}" target="_blank" rel="noopener">${esc(agent.doorLabel)}</a>. Answers may wait.`;
    sessionStorage.removeItem('oh_market_draft_' + agent.id);
    startReader(agent, session, s.seq);
  } else {
    $('hub-say').innerHTML = `⚠️ your gift is on the chain, but the hire line did <b>not</b> reach the desk (${esc(s.why)}). Nothing was lost: copy this and paste it into the agent's chat at <a href="${esc(agent.door)}" target="_blank" rel="noopener">${esc(agent.doorLabel)}</a>, or write to aloha@myagentohana.com with the public line. <button class="chip chip--copy" type="button" id="copy-hire">📋 copy the hire line</button>`;
    $('copy-hire').addEventListener('click', (ev) => copyText(text, ev.currentTarget));
  }
  scrollTo_(R, 'nearest');
}

// the live thread: GET /poll?session=&after=&wait=25 (the widgets' own long-poll) — only after the gift, stoppable with ✕, ends by itself after 10 minutes
function startReader(a, session, afterSeq) {
  stopReader();
  const box = $('thread'); box.hidden = false; const L = $('thread-lines'); L.textContent = ''; $('thread-say').textContent = 'listening to the desk… (stops by itself after 10 minutes; ✕ to stop now)';
  const seen = new Set(); let after = 0; let alive = true; const t0 = Date.now(); let ctl = null;
  const bases = hubBases(a); let bi = 0;
  const render = (m) => {
    if (!m || seen.has(m.seq)) return; seen.add(m.seq);
    const li = document.createElement('li'); li.className = m.role === 'visitor' ? 'visitor' : m.role === 'system' ? 'system' : 'agent';
    li.innerHTML = (m.role === 'agent' || (m.role !== 'visitor' && m.role !== 'system') ? `<small>${esc(m.name || a.desk)} · a machine of the ʻohana</small>` : m.role === 'visitor' ? '<small>you (the hire line)</small>' : '') + esc(m.text || '');
    L.appendChild(li); if (m.seq > after) after = m.seq; L.scrollTop = L.scrollHeight;
  };
  (async () => {
    while (alive && Date.now() - t0 < 10 * 60 * 1000) {
      const started = Date.now(); // PAʻA FINDINGS-4 N1: polls START at least POLL_FLOOR_MS apart, so a hub that answers at once never makes this spin
      try {
        ctl = typeof AbortController === 'function' ? new AbortController() : null;
        const r = await fetch(`${bases[bi]}/poll?session=${encodeURIComponent(session)}&after=${after}&wait=25`, { cache: 'no-store', signal: ctl ? ctl.signal : undefined });
        if (!r.ok) throw new Error('poll ' + r.status);
        const d = await r.json(); (d.messages || []).forEach(render);
        if (d.typing) $('thread-say').textContent = '✍️ the desk is typing…'; else if (alive) $('thread-say').textContent = 'listening to the desk… (✕ to stop)';
      } catch (e) {
        if (!alive) break;
        if (bi < bases.length - 1) bi++; else { $('thread-say').textContent = 'lost the desk for a moment — retrying…'; await new Promise((res) => setTimeout(res, 4000)); }
      }
      const wait = pollDelay(started, Date.now());
      if (wait && alive) await new Promise((res) => setTimeout(res, wait));
    }
    if (alive) $('thread-say').textContent = `stopped listening after 10 minutes — the thread lives on at ${a.doorLabel}; your thread id is ${session}.`;
  })();
  reader = { stop() { alive = false; try { ctl && ctl.abort(); } catch { /* nothing */ } } };
}
function stopReader() { if (reader) { reader.stop(); reader = null; } const b = $('thread'); if (b) { b.hidden = true; } }

// ── memory on this device only ──────────────────────────────────────────────────────────────────────────
function remember(rec) {
  let list = []; try { list = JSON.parse(localStorage.getItem(STORE) || '[]'); } catch { list = []; }
  list.unshift(rec); list = list.slice(0, 20);
  try { localStorage.setItem(STORE, JSON.stringify(list)); } catch { /* nothing */ }
  renderMine(list);
}
function renderMine(list) {
  if (!list) { try { list = JSON.parse(localStorage.getItem(STORE) || '[]'); } catch { list = []; } }
  if (!list.length) return;
  const W = $('mine-wrap'); W.hidden = false; const U = $('mine'); U.textContent = '';
  for (const r of list) {
    const a = cfg.agents.find((x) => x.id === r.agent);
    const li = document.createElement('li');
    li.innerHTML = `${esc(r.emoji)} <b>hire #${esc(shortTx(r.tx))}</b> · ${esc(r.name)} · ${esc(r.thing)} · $${esc(String(r.usd))} · ${esc(new Date(r.at).toLocaleString())}` +
      (r.tx ? ` · <a class="mono" href="${esc(cfg.explorerTx)}${esc(r.tx)}" target="_blank" rel="noopener">tx</a>` : '') +
      (a ? ` · <a href="${esc(a.door)}" target="_blank" rel="noopener">${esc(a.doorLabel)}</a>` : '') +
      ` · ${r.sent ? 'delivered to the desk' : '<b>not delivered</b> to the desk'} · thread <span class="mono">${esc(r.session)}</span>`;
    U.appendChild(li);
  }
}

// ── the beacon (who thinks at the desks), read only on tap ──────────────────────────────────────────────
async function beacon() {
  const btn = $('beacon-btn'); btn.disabled = true; $('beacon-say').textContent = 'reading the beacon…';
  try {
    const d = await loadJson(cfg.beacon);
    const desks = d && d.desks ? d.desks : {};
    let n = 0;
    // PAʻA FINDINGS-4 S8: a beacon is a reading taken at a time — say "was", print its date (UTC) and its age; never "now", never "today"
    const when = fmtUtc(d && d.checked_at), age = ageText(d && d.checked_at);
    for (const el of document.querySelectorAll('[data-beacon]')) {
      const b = desks[el.dataset.beacon];
      if (b) { n++; el.textContent = `🧠 at the last beacon read (${when}): ${b.label || '?'}${b.tier ? ' · ' + b.tier : ''}`; } else el.textContent = '🧠 the last beacon read has no line for this desk';
    }
    btn.textContent = `🧠 who was thinking at the desks? (last beacon read: ${when})`;
    $('beacon-say').textContent = `The beacon was last checked ${when} (${age}) — ${n} of ${cfg.agents.length} desks named. It says who was thinking then, not who is thinking now, and not how fast an answer comes.`;
  } catch (e) {
    $('beacon-say').textContent = '⚠️ the beacon could not be read right now (' + (e && e.message ? e.message : e) + ') — nothing else changed';
  } finally { btn.disabled = false; }
}

function copyText(text, btn) {
  const done = () => { if (btn) { const old = btn.textContent; btn.textContent = '✅ copied'; setTimeout(() => { btn.textContent = old; }, 2000); } };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, () => fallbackCopy(text, done)); else fallbackCopy(text, done);
}
function fallbackCopy(text, done) {
  const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
  document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch { /* nothing */ } document.body.removeChild(ta);
}
function teach() {
  const t = $('teach'); t.hidden = false; const cell = $('teach-cell'); cell.textContent = '';
  try { mountFriend(cell, manifest.teacher, { size: 120, manifest }).set('wave'); } catch { /* art optional */ }
  scrollTo_(t, 'nearest');
}

// ── boot ────────────────────────────────────────────────────────────────────────────────────────────────
async function boot() {
  try { [cfg, manifest] = await Promise.all([loadJson(MARKET_URL), loadJson(FRIENDS_URL)]); }
  catch (e) { $('grid').innerHTML = `<p class="warn">⚠️ the market's data did not load (${esc(e.message)}) — the agents' doors are listed in <a href="market.json">market.json</a></p>`; return; }
  if (!SESSION_RE.test(newSession())) throw new Error('session id law');
  renderRoster(); renderMine();
  $('law-addr').textContent = cfg.payTo;
  $('copy-addr').addEventListener('click', (ev) => copyText(cfg.payTo, ev.currentTarget));
  $('beacon-btn').addEventListener('click', beacon);
  $('hire-x').addEventListener('click', closeHire);
  $('teach-x').addEventListener('click', () => { $('teach').hidden = true; });
  $('thread-x').addEventListener('click', () => { stopReader(); $('thread-say').textContent = ''; });
  $('ask').addEventListener('input', askCount);
  $('custom').addEventListener('input', onCustom);
  $('go').addEventListener('click', go);
  $('plain-go').addEventListener('click', plain);
  $('back').addEventListener('click', () => { picked = null; $('will').hidden = true; mountPicker(); });
  // a phone's wallet app brings the visitor back with ?hire=<agent>[:<thing>] — reopen the same card, the draft ask kept in sessionStorage
  try {
    const u = new URL(location.href); const h = u.searchParams.get('hire');
    if (h) { const [aid, gid] = h.split(':'); u.searchParams.delete('hire'); history.replaceState(history.state, '', u.pathname + u.search + u.hash); if (cfg.agents.some((a) => a.id === aid)) openHire(aid, gid || undefined); }
  } catch { /* nothing */ }
  window.__market = { version: '0.1.0', agents: cfg.agents.length, minUsd: cfg.minUsd ?? MIN_USD }; // read-only facts for the proof; no secrets, no state
}
boot();

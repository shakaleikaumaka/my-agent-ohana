/*! myagentohana.com/orbie · SPDX-License-Identifier: GPL-3.0-or-later
 *  Copyright (C) 2026 Shaka Lei Kaumaka & the Open Source Orchestra ʻohana — built by machines of the ʻohana, and we say so.
 *
 *  Three screens (hello → learn → verify) driven by the hash, so every step has an address and the frame's pieces can
 *  point at one. Nothing auto-opens: Orbie speaks only when tapped. The third screen reads data/world-state.json and
 *  tells the truth in words: "waiting-steward" = the button cannot open the World App and does not pretend to;
 *  "paused" = the steward's kill switch; "live" = our Worker (tools/world-worker) hands out a connector URL, the browser
 *  talks ONLY to our Worker (PHONE WALLET + CORS LAW), and the only thing anyone keeps is one nullifier.
 *  No third-party script on this page. Zero requests until the third screen is opened (one same-origin JSON then). */
(function () {
  'use strict';
  var D = document, W = window;
  var $ = function (id) { return D.getElementById(id); };
  var SCREENS = ['hello', 'learn', 'verify'];
  var KEY_BADGE = 'ohana-orbie-verified', KEY_FORGET = 'ohana-orbie-forget';
  var state = null, stateLoaded = false, pollTimer = null, cancelled = false;

  /* ── screens ── */
  function show(name) {
    if (name === 'around') { name = 'hello'; }
    if (SCREENS.indexOf(name) < 0) name = 'hello';
    for (var i = 0; i < SCREENS.length; i++) {
      var s = $(SCREENS[i]); if (!s) continue;
      if (SCREENS[i] === name) s.removeAttribute('hidden'); else s.setAttribute('hidden', '');
    }
    var items = D.querySelectorAll('.steps li');
    var idx = SCREENS.indexOf(name);
    for (var j = 0; j < items.length; j++) {
      items[j].classList.toggle('on', j === idx);
      items[j].classList.toggle('done', j < idx);
    }
    if (name === 'verify') loadState();
    var sec = $(name); if (sec && W.scrollY > 40) { try { sec.scrollIntoView({ block: 'start' }); } catch (e) {} }
  }
  function route() {
    var h = (location.hash || '#hello').slice(1);
    if (h === 'around') {
      show('hello');
      var a = $('around'); if (a) { a.removeAttribute('hidden'); try { a.scrollIntoView({ block: 'nearest' }); } catch (e) {} }
      return;
    }
    show(h);
  }
  W.addEventListener('hashchange', route);
  route();

  /* ── Orbie, a soul: breathe + blink are CSS; wave on hover/tap; speak only on tap (never auto) ── */
  var orbie = $('orbie'), bubble = $('orbie-bubble');
  if (orbie) {
    orbie.addEventListener('click', function () {
      orbie.classList.remove('wave', 'speak');
      void orbie.offsetWidth;              // restart the animations
      orbie.classList.add('wave', 'speak');
      if (bubble) bubble.hidden = !bubble.hidden;
      setTimeout(function () { orbie.classList.remove('wave', 'speak'); }, 2000);
    });
    // The shared kit (/assets/souls.js) may know richer moves; if it is here, let it adopt Orbie too.
    if (W.OhanaSouls && typeof W.OhanaSouls.adopt === 'function') { try { W.OhanaSouls.adopt(orbie, { name: 'Orbie', emoji: '🤖', line: bubble ? bubble.textContent : '' }); } catch (e) {} }
  }

  /* ── third screen: the truth, read from data/world-state.json ── */
  function setBadge(st) {
    var b = $('state-badge'); if (!b) return;
    b.setAttribute('data-state', st);
    var key = st === 'live' ? 'verify.state.live.badge' : st === 'paused' ? 'verify.state.paused.badge' : 'verify.state.waiting.badge';
    var span = b.querySelector('[data-i18n]'); if (span) span.setAttribute('data-i18n', key);
    var words = { 'verify.state.live.badge': 'live', 'verify.state.paused.badge': 'paused by the steward', 'verify.state.waiting.badge': 'ready — waiting for the steward' };
    if (span && W.OhanaPill && typeof W.OhanaPill.t === 'function') span.textContent = W.OhanaPill.t(key) || words[key]; else if (span) span.textContent = words[key];
  }
  function applyState() {
    var st = (state && state.state) || 'waiting-steward';
    setBadge(st === 'live' ? 'live' : st === 'paused' ? 'paused' : 'waiting-steward');
    $('st-waiting').hidden = st !== 'waiting-steward';
    $('st-paused').hidden = st !== 'paused';
    $('st-live').hidden = st !== 'live';
    var read = $('state-read'); if (read && state && state.read_at) read.textContent = '· read ' + state.read_at + (state.note ? ' · ' + state.note : '');
    var badge = store(KEY_BADGE);
    if (badge) { $('res-ok').hidden = false; $('forget').hidden = false; }
  }
  function loadState() {
    if (stateLoaded) { applyState(); return; }
    stateLoaded = true;
    fetch('data/world-state.json', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { state = j || null; applyState(); }).catch(function () { state = null; applyState(); });
  }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }

  /* the not-live button explains; it never pretends */
  var wb = $('verify-btn-waiting');
  if (wb) wb.addEventListener('click', function (e) { e.preventDefault(); var n = $('waiting-note'); if (n) { n.style.outline = '2px solid var(--sun, #ffd166)'; n.style.outlineOffset = '4px'; setTimeout(function () { n.style.outline = ''; }, 1600); try { n.scrollIntoView({ block: 'nearest' }); } catch (err) {} } });

  /* ── live flow (only when world-state.json says "live"; the browser talks to OUR Worker only) ── */
  function worker() { return (state && state.worker) || 'https://ohana-world.shakaverse.workers.dev'; }
  function jpost(path, body) {
    return fetch(worker() + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body || {}) })
      .then(function (r) { return r.json().then(function (j) { return { status: r.status, j: j }; }); });
  }
  function showResult(which) {
    ['res-ok', 'res-no', 'res-err'].forEach(function (id) { $(id).hidden = id !== which; });
    $('qr').hidden = true; $('verify-btn').hidden = which === 'res-ok';
  }
  var vb = $('verify-btn');
  if (vb) vb.addEventListener('click', function () {
    cancelled = false; showResult(null);
    jpost('/world/request', { action: (state && state.action) || 'ohana-verified-human', return_to: location.href.split('#')[0] + '#verify' }).then(function (r) {
      if (!r.j || !r.j.ok || !r.j.connector_uri) { showResult('res-err'); return; }
      var uri = r.j.connector_uri;
      var mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
      if (mobile) { location.href = uri; }
      $('qr').hidden = false; vb.hidden = true;
      $('qr-img').src = worker() + '/world/qr?u=' + encodeURIComponent(uri);  // our Worker draws the QR (no third-party image)
      poll(r.j.request_id, 0);
    }).catch(function () { showResult('res-err'); });
  });
  function poll(id, n) {
    if (cancelled) return;
    if (n > 90) { showResult('res-err'); return; }
    pollTimer = setTimeout(function () {
      jpost('/world/poll', { request_id: id }).then(function (r) {
        var j = r.j || {};
        if (j.status === 'pending') { poll(id, n + 1); return; }
        if (j.status === 'verified') { store(KEY_BADGE, '1'); if (j.forget_token) store(KEY_FORGET, j.forget_token); showResult('res-ok'); $('forget').hidden = false; return; }
        if (j.status === 'declined' || j.status === 'cancelled') { showResult('res-no'); return; }
        showResult('res-err');
      }).catch(function () { poll(id, n + 3); });
    }, 2000);
  }
  var cb = $('cancel-btn');
  if (cb) cb.addEventListener('click', function () { cancelled = true; if (pollTimer) clearTimeout(pollTimer); $('qr').hidden = true; if (vb) vb.hidden = false; });

  /* ── undo: the badge leaves this device; the Worker forgets the nullifier (one-time token, no PII) ── */
  var fb = $('forget-btn');
  if (fb) fb.addEventListener('click', function () {
    var tok = store(KEY_FORGET);
    store(KEY_BADGE, null); store(KEY_FORGET, null);
    $('res-ok').hidden = true; fb.hidden = true; $('forget-done').hidden = false;
    if (tok && state && state.state === 'live') { jpost('/world/forget', { forget_token: tok }).catch(function () {}); }
  });
})();

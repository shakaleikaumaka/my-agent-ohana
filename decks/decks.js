/*! myagentohana.com/decks — the deck engine · SPDX-License-Identifier: GPL-3.0-or-later
 *  Copyright (C) 2026 Shaka Lei Kaumaka & the Open Source Orchestra ʻohana — built by machines of the ʻohana, and we say so.
 *  No libraries. Keyboard ← → Space PageUp/Down Home End · swipe · F fullscreen · N speaker notes · ?print = every slide on one PDF-able grid.
 *  Numbers: every [data-num="path.to.value"] is filled from data/numbers.json (read_at + source per group); the curve is drawn from
 *  data/timeline-2026-curve.json; the rent/fee figures are COMPUTED here from data/costs.json + data/endowment-2026-12-22.json
 *  (formulas copied from those files) — no figure is typed into HTML. */
(function () {
  'use strict';
  var d = document, W = window;
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  function getJSON(p) { return fetch(p, { credentials: 'omit', cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(p + ' ' + r.status); return r.json(); }); }
  function usd(x, digits) { if (!isFinite(x)) return '—'; var dg = digits != null ? digits : (x < 1 ? 2 : (x < 100 ? 2 : 0)); return '$' + Number(x).toFixed(dg).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function dateShort(iso) { var t = new Date(iso); if (isNaN(t)) return iso || ''; return t.toISOString().slice(0, 10) + ' ' + t.toISOString().slice(11, 16) + ' UTC'; }
  function fill(sel, text) { $$(sel).forEach(function (el) { el.textContent = text; }); }
  function get(obj, path) { return String(path).split('.').reduce(function (o, k) { return (o != null && k in Object(o)) ? o[k] : undefined; }, obj); }
  var DATA = (d.body && d.body.getAttribute('data-data')) || 'data/';

  /* ── numbers from the data file ── */
  getJSON(DATA + 'numbers.json').then(function (N) {
    $$('[data-num]').forEach(function (el) {
      var v = get(N, el.getAttribute('data-num'));
      if (v === undefined) { el.textContent = '?'; el.setAttribute('title', 'missing in data/numbers.json'); return; }
      var fmt = el.getAttribute('data-fmt');
      if (fmt === 'usd') v = usd(+v); else if (fmt === 'date') v = dateShort(v); else if (typeof v === 'number') v = v.toLocaleString('en-US');
      el.textContent = String(v);
    });
    d.documentElement.setAttribute('data-numbers', 'loaded');
  }).catch(function (e) { $$('[data-num]').forEach(function (el) { el.textContent = '(data not loaded)'; }); if (W.console) console.warn(e); });

  /* ── the growth curve (deck a) ── */
  var curve = $('#curve');
  if (curve) {
    getJSON(DATA + 'timeline-2026-curve.json').then(function (t) {
      var months = t.months || [];
      var x0 = 40, x1 = 580, yTop = 50, yBase = 230, n = months.length;
      var max = months.reduce(function (m, p) { return Math.max(m, +p.cumulative || 0); }, 0) || 1;
      function X(i) { return x0 + (x1 - x0) * i / Math.max(1, n - 1); }
      function Y(v) { return yBase - (yBase - yTop) * v / max; }
      var pts = months.map(function (p, i) { return [X(i), Y(+p.cumulative || 0)]; });
      var path = pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' ');
      $('#curve-line').setAttribute('d', path);
      $('#curve-area').setAttribute('d', path + ' L' + x1 + ' ' + yBase + ' L' + x0 + ' ' + yBase + ' Z');
      var g = $('#curve-ticks'); g.textContent = '';
      var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      months.forEach(function (p, i) {
        var tx = d.createElementNS('http://www.w3.org/2000/svg', 'text');
        tx.setAttribute('x', X(i).toFixed(1)); tx.setAttribute('y', yBase + 18); tx.setAttribute('text-anchor', 'middle'); tx.setAttribute('font-size', '11'); tx.setAttribute('fill', '#c9b8ee');
        tx.textContent = MON[parseInt(String(p.month).slice(5, 7), 10) - 1] || ''; g.appendChild(tx);
        var c = d.createElementNS('http://www.w3.org/2000/svg', 'text');
        c.setAttribute('x', X(i).toFixed(1)); c.setAttribute('y', (Y(+p.cumulative) - 10).toFixed(1)); c.setAttribute('text-anchor', 'middle'); c.setAttribute('font-size', '13'); c.setAttribute('font-weight', '700'); c.setAttribute('fill', '#e8c476');
        c.textContent = String(p.cumulative); g.appendChild(c);
        var dot = d.createElementNS('http://www.w3.org/2000/svg', 'circle');
        dot.setAttribute('cx', X(i).toFixed(1)); dot.setAttribute('cy', Y(+p.cumulative).toFixed(1)); dot.setAttribute('r', '4'); dot.setAttribute('fill', '#fbf7ff'); g.appendChild(dot);
      });
      fill('[data-curve="final"]', String(t.total)); fill('[data-curve="read_at"]', dateShort(t.read_at));
      fill('[data-curve="line"]', months.map(function (p) { return p.cumulative; }).join(' → '));
    }).catch(function () { fill('[data-curve]', '(curve data not loaded)'); });
  }

  /* ── rent + fee + endowment, computed from the dated readings (deck b) ── */
  if ($('[data-cost]')) {
    getJSON(DATA + 'costs.json').then(function (c) {
      var s = c.sides.swarm.inputs, f = c.sides.filecoin.inputs, j = c.sides.storj.inputs;
      var swarm = s.chunks_per_gib * s.overhead * s.plur_per_chunk_per_block * s.blocks_per_month / s.plur_per_bzz * s.bzz_usd;
      var filecoin = 1 * f.copies * f.usd_per_tib_month_per_copy / f.gib_per_tib + f.datasets * f.usd_per_dataset_month;
      var storj = 1 * j.gib_in_gb * j.usd_per_tb_month / j.gb_per_tb;
      var rent = swarm + filecoin + storj;                       // one GiB-month on the triangle
      fill('[data-cost="read_at"]', dateShort(c.read_at));
      fill('[data-cost="rent_gib"]', '≈ ' + usd(rent));
      fill('[data-cost="swarm"]', '≈ ' + usd(swarm)); fill('[data-cost="filecoin"]', '≈ ' + usd(filecoin)); fill('[data-cost="storj"]', '≈ ' + usd(storj));
      return getJSON(DATA + 'plan.json').then(function (P) {        // the plan's inputs (his words → numbers with their source)
        var fam = P.family, rentFam = rent * fam.gib;
        fill('[data-cost="plan_usd"]', usd(fam.usd_month, 0)); fill('[data-cost="plan_gib"]', String(fam.gib)); fill('[data-cost="plan_agents"]', String(fam.agents));
        fill('[data-cost="plan_rent"]', '≈ ' + usd(rentFam));
        fill('[data-cost="plan_margin"]', '≈ ' + Math.round((1 - rentFam / fam.usd_month) * 100) + ' %');
        fill('[data-cost="fee"]', usd(P.fee_per_transaction_usd));
        fill('[data-cost="fee_rent_absorbed"]', '≈ ' + usd(rent));
        fill('[data-cost="plan_read_at"]', dateShort(P.read_at));
        return getJSON(DATA + 'endowment-2026-12-22.json').then(function (e) {
          var a = e.arweave.inputs, perGib = a.winston_per_gib / a.winston_per_ar * a.ar_usd, sz = e.soul_sizes;
          var lo = sz.min_mib / sz.mib_per_gib * perGib, hi = sz.max_mib / sz.mib_per_gib * perGib;
          fill('[data-cost="end_per_gib"]', usd(perGib)); fill('[data-cost="end_soul"]', usd(lo) + '–' + usd(hi)); fill('[data-cost="end_read_at"]', dateShort(e.read_at));
          fill('[data-cost="end_breakeven"]', (perGib / (rent * 12)).toFixed(1));
        });
      });
    }).catch(function (e) { fill('[data-cost]', '(reading not loaded)'); if (W.console) console.warn(e); });
  }

  /* ── the deck engine ── */
  var deck = $('.deck');
  if (!deck) return;
  var slides = $$('.slide', deck), i = 0, printMode = /[?&]print\b/.test(location.search);
  var pos = $('#pos'), notesOn = false;
  function show(k, push) {
    k = Math.max(0, Math.min(slides.length - 1, k)); i = k;
    slides.forEach(function (s, idx) { s.hidden = idx !== k; });
    if (pos) pos.textContent = (k + 1) + ' / ' + slides.length;
    try { if (push !== false) history.replaceState(null, '', '#' + (k + 1)); } catch (e) {}
    var h = slides[k].querySelector('h1,h2'); if (h) { d.title = (h.textContent || '').trim() + ' · ' + deck.getAttribute('data-title'); }
    W.scrollTo(0, 0);
  }
  function fromHash() { var m = /^#(\d+)$/.exec(location.hash); return m ? parseInt(m[1], 10) - 1 : 0; }
  if (printMode) { d.documentElement.classList.add('print'); d.body.classList.add('print'); slides.forEach(function (s) { s.hidden = false; }); deck.classList.add('notes-on'); return; }
  show(fromHash(), false);
  W.addEventListener('hashchange', function () { show(fromHash(), false); });
  d.addEventListener('keydown', function (ev) {
    if (ev.altKey || ev.ctrlKey || ev.metaKey) return;
    var t = ev.target; if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
    switch (ev.key) {
      case 'ArrowRight': case 'PageDown': case ' ': case 'Enter': ev.preventDefault(); show(i + 1); break;
      case 'ArrowLeft': case 'PageUp': case 'Backspace': ev.preventDefault(); show(i - 1); break;
      case 'Home': ev.preventDefault(); show(0); break;
      case 'End': ev.preventDefault(); show(slides.length - 1); break;
      case 'f': case 'F': toggleFull(); break;
      case 'n': case 'N': toggleNotes(); break;
    }
  });
  var tx = null, ty = null;
  d.addEventListener('touchstart', function (ev) { var t = ev.changedTouches[0]; tx = t.clientX; ty = t.clientY; }, { passive: true });
  d.addEventListener('touchend', function (ev) {
    if (tx == null) return; var t = ev.changedTouches[0], dx = t.clientX - tx, dy = t.clientY - ty; tx = ty = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) { if (ev.target && ev.target.closest && ev.target.closest('#oso-frames,.opill,.notes,.bar')) return; show(dx < 0 ? i + 1 : i - 1); }
  }, { passive: true });
  function toggleFull() { var el = d.documentElement; if (!d.fullscreenElement) { if (el.requestFullscreen) el.requestFullscreen().catch(function () {}); } else if (d.exitFullscreen) d.exitFullscreen(); }
  function toggleNotes() { notesOn = !notesOn; deck.classList.toggle('notes-on', notesOn); var b = $('#b-notes'); if (b) b.setAttribute('aria-pressed', notesOn ? 'true' : 'false'); }
  var bp = $('#b-prev'), bn = $('#b-next'), bf = $('#b-full'), bno = $('#b-notes');
  if (bp) bp.addEventListener('click', function () { show(i - 1); });
  if (bn) bn.addEventListener('click', function () { show(i + 1); });
  if (bf) bf.addEventListener('click', toggleFull);
  if (bno) bno.addEventListener('click', toggleNotes);
  $$('.notes').forEach(function (n) { if (!n.getAttribute('data-label')) n.setAttribute('data-label', 'Speaker notes (N)'); });
  W.OhanaDeck = { show: show, count: slides.length, index: function () { return i; } };
})();

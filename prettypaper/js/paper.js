/* SPDX-License-Identifier: GPL-3.0-or-later · Copyright (C) 2026 Shaka Lei Kaumaka & the Open Source Orchestra ʻohana
   THE AGENT ʻOHANA — a pretty paper. Small, dependency-free, same-origin only.
   1) the alpha banner's ✕ remembers on this device  2) "pause the pictures" toggle  3) every figure on the page is COMPUTED
   here from the dated data files in data/ (law: no dollar figure typed into HTML)  4) chapter 1b's growth curve from a data copy.
   Nothing here connects anywhere but this site. No cookies; localStorage only for the two reader preferences. */
(function () {
  'use strict';
  var d = document, root = d.documentElement;
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  /* 1 · banner */
  var banner = $('#banner'), bx = $('#banner-x');
  if (banner && store('ohana-paper-banner') === 'hidden') banner.hidden = true;
  if (bx) bx.addEventListener('click', function () { banner.hidden = true; store('ohana-paper-banner', 'hidden'); });

  /* 2 · pause the pictures (also honours prefers-reduced-motion via CSS) */
  var pb = $('#pause-anim');
  function setPaused(on) {
    root.classList.toggle('paused', on);
    if (pb) { pb.setAttribute('aria-pressed', on ? 'true' : 'false'); pb.textContent = on ? (pb.getAttribute('data-label-on') || '▶ play the pictures') : (pb.getAttribute('data-label-off') || '⏸ pause the pictures'); }
  }
  if (store('ohana-paper-paused') === '1') setPaused(true);
  if (pb) pb.addEventListener('click', function () { var on = !root.classList.contains('paused'); setPaused(on); store('ohana-paper-paused', on ? '1' : '0'); });

  /* helpers */
  function usd(x, digits) {
    if (!isFinite(x)) return '—';
    if (digits === undefined) digits = x < 0.1 ? 3 : 2;
    return '$' + x.toFixed(digits);
  }
  function dateShort(iso) { var t = new Date(iso); if (isNaN(t)) return iso; return t.toISOString().slice(0, 10) + ' ' + t.toISOString().slice(11, 16) + ' UTC'; }
  function fill(attr, key, text) { $$('[data-' + attr + '="' + key + '"]').forEach(function (el) { el.textContent = text; }); }
  function failAll(attr, msg) { $$('[data-' + attr + ']').forEach(function (el) { el.textContent = msg; }); }
  function getJSON(path) { return fetch(path, { credentials: 'omit', cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }

  /* 3a · triangle rent per GiB-month — formulas copied from costs.json and written out */
  getJSON('data/costs.json').then(function (c) {
    var s = c.sides.swarm.inputs, f = c.sides.filecoin.inputs, j = c.sides.storj.inputs;
    var swarm = s.chunks_per_gib * s.overhead * s.plur_per_chunk_per_block * s.blocks_per_month / s.plur_per_bzz * s.bzz_usd;
    var filecoin = 1 * f.copies * f.usd_per_tib_month_per_copy / f.gib_per_tib + f.datasets * f.usd_per_dataset_month;
    var storj = 1 * j.gib_in_gb * j.usd_per_tb_month / j.gb_per_tb;
    var total = swarm + filecoin + storj;
    fill('cost', 'read_at', dateShort(c.read_at));
    fill('cost', 'swarm', '≈ ' + usd(swarm));
    fill('cost', 'filecoin', '≈ ' + usd(filecoin));
    fill('cost', 'storj', '≈ ' + usd(storj));
    fill('cost', 'total', '≈ ' + usd(total));
    root.dataset.rentGibMonth = String(total);
    /* 3b · endowment reading (needs the rent for break-even) */
    return getJSON('data/endowment-2026-12-22.json').then(function (e) {
      var a = e.arweave.inputs, arPerGib = a.winston_per_gib / a.winston_per_ar, perGib = arPerGib * a.ar_usd;
      var sz = e.soul_sizes, lo = sz.min_mib / sz.mib_per_gib * perGib, hi = sz.max_mib / sz.mib_per_gib * perGib;
      fill('end', 'read_at', dateShort(e.read_at));
      fill('end', 'read_at_short', dateShort(e.read_at));
      fill('end', 'per_gib', usd(perGib));
      fill('end', 'ar_per_gib', arPerGib.toFixed(2));
      fill('end', 'ar_usd', usd(a.ar_usd));
      fill('end', 'min_mib', String(sz.min_mib));
      fill('end', 'max_mib', String(sz.max_mib));
      fill('end', 'soul_range', usd(lo) + '–' + usd(hi));
      fill('end', 'breakeven', (perGib / (total * 12)).toFixed(1));
    });
  }).catch(function () { failAll('cost', '(reading not loaded — see data/costs.json)'); failAll('end', '(reading not loaded — see data/endowment-2026-12-22.json)'); });

  /* 3c · HOME MESH proposal costs (28 Nov 2026 reading) */
  getJSON('data/home-mesh-2026-11-28.json').then(function (h) {
    var b = h.swarm_batch.inputs;
    function batchYear(depth) { return Math.pow(2, depth) * b.plur_per_chunk_per_block * b.blocks_per_year / b.plur_per_bzz * b.bzz_usd; }
    var d19 = b.depths[0], d20 = b.depths[1];
    var allFree = h.free_pieces.every(function (p) { return p.usd_month === 0; });
    fill('hm', 'read_at', dateShort(h.read_at));
    fill('hm', 'free', allFree ? 'all read as $0 a month' : 'read with a cost');
    fill('hm', 'd19vol', d19.effective_volume_mb + ' MB');
    fill('hm', 'd20vol', d20.effective_volume_mb + ' MB');
    fill('hm', 'd19', usd(batchYear(d19.depth)));
    fill('hm', 'd20', usd(batchYear(d20.depth)));
    fill('hm', 'fil', usd(h.filecoin_quoted.usd_year_as_read) + ' (as read)');
  }).catch(function () { failAll('hm', '(reading not loaded — see data/home-mesh-2026-11-28.json)'); });

  /* 4 · chapter 1b — the growth curve from the copied timeline data */
  var curveSvg = $('#curve');
  if (curveSvg) {
    getJSON('data/timeline-2026-curve.json').then(function (t) {
      var months = t.months || t.monthly || [];
      if (!months.length) throw new Error('no months');
      var W = 600, x0 = 50, x1 = 570, yTop = 64, yBase = 226;
      var max = months.reduce(function (m, p) { return Math.max(m, +p.agents || +p.cumulative || 0); }, 0) || 1;
      var n = months.length;
      function X(i) { return x0 + (x1 - x0) * i / Math.max(1, n - 1); }
      function Y(v) { return yBase - (yBase - yTop) * v / max; }
      var pts = months.map(function (p, i) { return [X(i), Y(+p.agents || +p.cumulative || 0)]; });
      var dPath = pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' ');
      var line = $('#curve-line'), area = $('#curve-area');
      if (line) line.setAttribute('d', dPath);
      if (area) area.setAttribute('d', dPath + ' L' + x1 + ' ' + yBase + ' L' + x0 + ' ' + yBase + ' Z');
      var ticks = $('#curve-ticks');
      if (ticks) {
        ticks.textContent = '';
        months.forEach(function (p, i) {
          var tx = d.createElementNS('http://www.w3.org/2000/svg', 'text');
          tx.setAttribute('x', X(i).toFixed(1)); tx.setAttribute('y', yBase + 16); tx.setAttribute('text-anchor', 'middle');
          tx.setAttribute('class', 'svgt'); tx.setAttribute('font-size', '9'); tx.setAttribute('fill', '#c9b8ee');
          var mi = parseInt(String(p.month || '').slice(5, 7), 10); tx.textContent = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][mi - 1] || String(p.month || '').slice(0, 3);
          ticks.appendChild(tx);
          var cnt = d.createElementNS('http://www.w3.org/2000/svg', 'text');
          cnt.setAttribute('x', X(i).toFixed(1)); cnt.setAttribute('y', (Y(+p.agents || +p.cumulative || 0) - 8).toFixed(1)); cnt.setAttribute('text-anchor', 'middle');
          cnt.setAttribute('class', 'svgm cnt'); cnt.setAttribute('font-size', '9'); cnt.setAttribute('fill', '#e8c476');
          cnt.style.animationDelay = (12 * 0.92 * i / Math.max(1, n - 1)) + 's';
          cnt.textContent = String(p.agents || p.cumulative || 0);
          ticks.appendChild(cnt);
        });
      }
      var last = months[n - 1];
      fill('tl', 'final', String(last.agents || last.cumulative || ''));
      fill('tl', 'source', 'roster read ' + (t.read_at ? dateShort(t.read_at) : ''));
      var stopsEl = $('#curve-stops');
      if (stopsEl && t.stops) {
        stopsEl.textContent = '';
        var stops = t.stops.filter(function (s) { return s.road; }).slice(0, 7), m = stops.length;
        stops.forEach(function (s, i) {
          var cx = 70 + (480 * i / Math.max(1, m - 1)), cy = 262;
          var g = d.createElementNS('http://www.w3.org/2000/svg', 'g');
          var c = d.createElementNS('http://www.w3.org/2000/svg', 'circle');
          c.setAttribute('cx', cx); c.setAttribute('cy', cy); c.setAttribute('r', 7); c.setAttribute('class', 'stone s' + (i + 1)); c.setAttribute('stroke', '#e8c476');
          g.appendChild(c);
          function line(y, cls, size, color, text) {
            var el = d.createElementNS('http://www.w3.org/2000/svg', 'text');
            el.setAttribute('x', cx); el.setAttribute('y', y); el.setAttribute('text-anchor', 'middle'); el.setAttribute('class', cls); el.setAttribute('font-size', size); el.setAttribute('fill', color);
            el.textContent = text; g.appendChild(el);
          }
          line(cy + 19, 'svgt', 9, '#fbf7ff', (s.label || s.name || '').toString().split(' · ')[0].slice(0, 14));
          line(cy + 30, 'svgm', 7.5, '#c9b8ee', (s.date_label || s.date || '').toString().slice(0, 16));
          line(cy + 41, 'svgm', 7.5, '#e8c476', (s.agents_at_end !== undefined ? s.agents_at_end + ' agents' : '') + (s.to_confirm ? ' · to confirm' : ''));
          stopsEl.appendChild(g);
        });
      }
    }).catch(function () {
      var note = $('#curve-note'); if (note) note.textContent = 'The curve data could not be loaded — see data/timeline-2026-curve.json.';
    });
  }
})();

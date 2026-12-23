/*! myagentohana.com/integrations — SPDX-License-Identifier: GPL-3.0-or-later · Copyright (C) 2026 Shaka Lei Kaumaka & the Open Source Orchestra ʻohana
 *  built by machines of the ʻohana, and we say so. Reads data/integrations.json at view time and paints every badge, label, read time, source,
 *  demo link and count from it; the HTML was pre-rendered from the same file, so the page tells the truth with JavaScript off too. */
(function () {
  'use strict';
  var d = document;
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  function dateShort(iso) { var t = new Date(iso); if (isNaN(t)) return iso || ''; return t.toISOString().slice(0, 10) + ' ' + t.toISOString().slice(11, 16) + ' UTC'; }
  function isEnglish() { var l = d.documentElement.getAttribute('data-olelo-pill'); return !l || l === 'en'; }
  fetch('data/integrations.json', { credentials: 'omit', cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(String(r.status)); return r.json(); }).then(function (S) {
    var legend = S.legend || {}, counts = { live: 0, demo: 0, built: 0, proposed: 0 };
    (S.cards || []).forEach(function (c) {
      if (counts[c.state] !== undefined) counts[c.state]++;
      var b = d.querySelector('[data-card-state="' + c.id + '"]');
      if (b) {
        b.className = 'badge ' + c.state;
        var span = b.querySelector('[data-i18n]');
        if (span && isEnglish()) span.textContent = c.label || legend[c.state] || c.state;
      }
      var tm = d.querySelector('[data-card-read="' + c.id + '"]'); if (tm) { tm.setAttribute('datetime', c.read_at); tm.textContent = dateShort(c.read_at); }
      var src = d.getElementById('src-' + c.id); if (src) src.textContent = c.source;
      var a = d.querySelector('[data-card-demo="' + c.id + '"]'); if (a && c.demo) a.setAttribute('href', c.demo);
      var card = d.querySelector('[data-card="' + c.id + '"]'); if (card) card.setAttribute('data-state', c.state);
    });
    Object.keys(counts).forEach(function (k) { var el = d.querySelector('[data-count="' + k + '"]'); if (el) el.textContent = String(counts[k]); });
    var cw = d.querySelector('[data-counts]'); if (cw) cw.hidden = false;
    var w = d.querySelector('[data-state-written]'); if (w) { w.setAttribute('datetime', S.written_at); w.textContent = dateShort(S.written_at); }
    d.documentElement.setAttribute('data-state', 'loaded');
  }).catch(function () { d.documentElement.setAttribute('data-state', 'failed'); });
  $$('.src-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      var p = d.getElementById('src-' + b.getAttribute('data-src-for')); if (!p) return;
      p.hidden = !p.hidden; b.setAttribute('aria-expanded', p.hidden ? 'false' : 'true');
    });
  });
  // Souls: if the shared kit (/assets/souls.js, lane W1) is present, let it breathe the emojis; our CSS already does so without it.
  function souls() { var K = window.OhanaSouls || window.ohanaSouls; if (!K) return false; try { if (typeof K.init === 'function') K.init(); else if (typeof K.breathe === 'function') $$('.soul').forEach(function (el) { K.breathe(el); }); } catch (e) { } return true; }
  if (!souls()) window.addEventListener('load', souls);
})();

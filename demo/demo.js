/*! myagentohana.com/demo — SPDX-License-Identifier: GPL-3.0-or-later · Copyright (C) 2026 Shaka Lei Kaumaka & the Open Source Orchestra ʻohana
 *  built by machines of the ʻohana, and we say so. Reads data/state.json at view time and paints every badge, read time and number from it;
 *  the HTML was pre-rendered from the same file, so the page tells the truth with JavaScript off too. */
(function () {
  'use strict';
  var d = document;
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  function dateShort(iso) { var t = new Date(iso); if (isNaN(t)) return iso || ''; return t.toISOString().slice(0, 10) + ' ' + t.toISOString().slice(11, 16) + ' UTC'; }
  fetch('data/state.json', { credentials: 'omit', cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(String(r.status)); return r.json(); }).then(function (S) {
    var legend = S.legend || {};
    (S.cards || []).forEach(function (c) {
      var b = d.querySelector('[data-card-state="' + c.id + '"]');
      if (b) { b.className = 'badge ' + c.state; var span = b.querySelector('[data-i18n]'); if (span) { span.setAttribute('data-i18n', 'state.' + c.state); if (!d.documentElement.getAttribute('data-olelo-pill') || d.documentElement.getAttribute('data-olelo-pill') === 'en') span.textContent = legend[c.state] || c.state; } }
      var tm = d.querySelector('[data-card-read="' + c.id + '"]'); if (tm) { tm.setAttribute('datetime', c.read_at); tm.textContent = dateShort(c.read_at); }
      var src = d.getElementById('src-' + c.id); if (src) src.textContent = c.source;
      if (c.numbers) Object.keys(c.numbers).forEach(function (n) { $$('[data-card-num="' + c.id + '.' + n + '"]').forEach(function (el) { el.textContent = String(c.numbers[n]); }); });
    });
    var w = d.querySelector('[data-state-written]'); if (w) { w.setAttribute('datetime', S.written_at); w.textContent = dateShort(S.written_at); }
    d.documentElement.setAttribute('data-state', 'loaded');
  }).catch(function () { d.documentElement.setAttribute('data-state', 'failed'); });
  $$('.src-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      var p = d.getElementById('src-' + b.getAttribute('data-src-for')); if (!p) return;
      p.hidden = !p.hidden; b.setAttribute('aria-expanded', p.hidden ? 'false' : 'true');
    });
  });
})();

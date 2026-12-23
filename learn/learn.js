/*! myagentohana.com/learn — SPDX-License-Identifier: GPL-3.0-or-later · Copyright (C) 2026 Shaka Lei Kaumaka & the Open Source Orchestra ʻohana
 *  built by machines of the ʻohana, and we say so. Two small jobs, no libraries:
 *  1) the hand-translated words: every [data-t="key"] (and [data-t-attr="attr:key"]) is swapped from data/i18n.zh.json / i18n.th.json when the
 *     language pill (/assets/olelo-pill.js) says so — strings carry a two-mark mini-markup (`code`, **bold**), rendered here after escaping.
 *  2) 📋 copy buttons for the starter file and the prompt cards (copies what you SEE, in the language you chose). */
(function () {
  'use strict';
  var d = document, FILES = { 'zh-CN': 'data/i18n.zh.json', 'th': 'data/i18n.th.json' }, cache = {}, dicts = {}, orig = new Map(), current = 'en';
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function md(s) {
    return String(s).split(/(`[^`]+`)/).map(function (p) {
      if (p.length > 1 && p.charAt(0) === '`' && p.charAt(p.length - 1) === '`') return '<code translate="no">' + esc(p.slice(1, -1)) + '</code>';
      return esc(p).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
    }).join('');
  }
  function all(s) { return Array.prototype.slice.call(d.querySelectorAll(s)); }
  function remember() {
    all('[data-t]').forEach(function (el) { if (!orig.has(el)) orig.set(el, { html: el.innerHTML, attrs: {} }); });
    all('[data-t-attr]').forEach(function (el) {
      if (!orig.has(el)) orig.set(el, { html: null, attrs: {} });
      var o = orig.get(el);
      el.getAttribute('data-t-attr').split(/\s+/).forEach(function (pair) { var a = pair.split(':')[0]; if (a && !(a in o.attrs)) o.attrs[a] = el.getAttribute(a); });
    });
  }
  function apply(dict) {
    remember();
    all('[data-t]').forEach(function (el) {
      var k = el.getAttribute('data-t'), v = dict && typeof dict[k] === 'string' ? dict[k] : null;
      el.innerHTML = v != null ? md(v) : orig.get(el).html;
    });
    all('[data-t-attr]').forEach(function (el) {
      var o = orig.get(el);
      el.getAttribute('data-t-attr').split(/\s+/).forEach(function (pair) {
        var p = pair.split(':'), a = p[0], k = p[1], v = dict && k && typeof dict[k] === 'string' ? dict[k] : null;
        if (!a) return; el.setAttribute(a, v != null ? v.replace(/`/g, '').replace(/\*\*/g, '') : o.attrs[a]);
      });
    });
  }
  function norm(c) { c = String(c || 'en').toLowerCase(); return c.indexOf('zh') === 0 ? 'zh-CN' : (c === 'th' ? 'th' : 'en'); }
  function setLang(code) {
    code = norm(code); current = code;
    if (code === 'en' || !FILES[code]) { apply(null); return; }
    var p = cache[code] || (cache[code] = fetch(FILES[code], { credentials: 'omit' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (j) { dicts[code] = j.strings || {}; return dicts[code]; }));
    p.then(function (dict) { if (current === code) apply(dict); }).catch(function () { delete cache[code]; if (current === code) apply(null); });
  }
  d.addEventListener('ohana-pill:change', function (ev) { setLang(ev && ev.detail && ev.detail.lang); });
  function start() {
    remember();
    var l = d.documentElement.getAttribute('data-olelo-pill'); if (l && l !== 'en') setLang(l);
    all('button.copy').forEach(function (b) {
      b.addEventListener('click', function () {
        var src = d.querySelector(b.getAttribute('data-copy')); if (!src) return;
        var text = src.textContent.replace(/ /g, ' ');
        var label = b.querySelector('[data-t]'), dict = dicts[current] || {};
        var okLine = dict['ui.copied'] || '✅ Copied', noLine = dict['ui.copy-fail'] || 'Select the text and copy it by hand';
        function say(line) { if (!label) return; clearTimeout(b.__t); label.textContent = line; b.__t = setTimeout(function () { var k = label.getAttribute('data-t'); var v = (dicts[current] || {})[k]; label.innerHTML = v ? md(v) : orig.get(label).html; }, 1800); }
        function fallbackCopy() {
          try { var r = d.createRange(); r.selectNodeContents(src); var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r); var ok = d.execCommand('copy'); say(ok ? okLine : noLine); }
          catch (e) { say(noLine); }
        }
        if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(function () { say(okLine); }, fallbackCopy);
        else fallbackCopy();
      });
    });
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', start); else start();
})();

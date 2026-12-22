/*! ʻohana language pill · EN · 中文 · ไทย · v1.0 (23 Dec 2026)
 *  SPDX-License-Identifier: GPL-3.0-or-later
 *  Copyright (C) 2026 Shaka Lei Kaumaka & the Open Source Orchestra ʻohana — built by machines of the ʻohana, and we say so.
 *
 *  One small fixed pill at the top-right of a door: EN · 中文 · ไทย, and a tiny ✕ that folds it to a dot (remembered on this
 *  device). It never moves on scroll; the page reserves room for it (.op-reserve / padding-top) so no words run under it.
 *  Native strings: every element with data-i18n="key" (text) or data-i18n-attr="title:key aria-label:key2" is swapped from
 *  <base>/i18n.zh.json or i18n.th.json ({ "strings": { key: "…" } }), hand-translated by the ʻohana's language desks.
 *  Two modes (data-mode on this script tag):
 *    native — the whole page is hand-translated. We tell the ʻŌlelo bridge (lang.js) so by window.oleloNative, so its 🌐 drives
 *             the same strings and never machine-translates these three languages (other languages still go through it).
 *    mixed  — only the chrome + headings are hand-translated; the long prose is left to lang.js's engine (Google Translate,
 *             loaded by lang.js only after a visitor chooses). Our hand-translated nodes carry translate="no" so the engine
 *             leaves them alone. The pill calls window.olelo.set(code) so the choice travels to every ʻohana door.
 *  Zero requests until a language is chosen; then one same-origin JSON. No trackers.
 */
(function () {
  'use strict';
  if (window.OhanaPill) return;
  var D = document, W = window;
  var S = D.currentScript || (function () { var s = D.querySelectorAll('script[src*="olelo-pill"]'); return s[s.length - 1]; })();
  var BASE = (S && S.getAttribute('data-i18n-base')) || 'data/';
  var MODE = (S && S.getAttribute('data-mode')) === 'mixed' ? 'mixed' : 'native';
  var LANGS = [['en', 'EN', 'English', 'en'], ['zh-CN', '中文', '中文（简体）', 'zh-Hans'], ['th', 'ไทย', 'ไทย', 'th']];
  var FILES = { 'zh-CN': 'i18n.zh.json', 'th': 'i18n.th.json' };
  var KEY_LANG = 'ohana-pill-lang', KEY_FOLD = 'ohana-pill-fold';
  var dicts = {}, current = 'en', originals = (typeof Map === 'function') ? new Map() : null, pill, dot, ready = false;

  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function norm(c) {
    if (!c) return null; var l = String(c).trim().toLowerCase();
    if (l === 'zh' || l === 'zh-cn' || l === 'zh-hans' || l === 'zh_cn') return 'zh-CN';
    if (l === 'th') return 'th';
    if (l === 'en' || l.indexOf('en-') === 0) return 'en';
    return null;
  }
  function htmlLang(code) { for (var i = 0; i < LANGS.length; i++) if (LANGS[i][0] === code) return LANGS[i][3]; return 'en'; }
  function nodes() { return D.querySelectorAll('[data-i18n],[data-i18n-attr]'); }
  function remember(el) {
    if (!originals || originals.has(el)) return;
    var o = { text: el.hasAttribute('data-i18n') ? el.textContent : null, attrs: {} };
    var a = el.getAttribute('data-i18n-attr');
    if (a) a.split(/\s+/).forEach(function (pair) { var attr = pair.split(':')[0]; if (attr) o.attrs[attr] = el.getAttribute(attr); });
    originals.set(el, o);
  }
  function applyDict(dict) {       // dict === null → the page's own English
    var list = nodes();
    for (var i = 0; i < list.length; i++) {
      var el = list[i]; remember(el); var o = originals ? originals.get(el) : null; if (!o) continue;
      if (el.hasAttribute('data-i18n')) {
        var k = el.getAttribute('data-i18n'), v = dict && typeof dict[k] === 'string' ? dict[k] : null;
        el.textContent = v != null ? v : o.text;
      }
      var a = el.getAttribute('data-i18n-attr');
      if (a) a.split(/\s+/).forEach(function (pair) {
        var p = pair.split(':'), attr = p[0], key = p[1]; if (!attr) return;
        var v2 = dict && key && typeof dict[key] === 'string' ? dict[key] : null;
        if (v2 != null) el.setAttribute(attr, v2); else if (o.attrs[attr] != null) el.setAttribute(attr, o.attrs[attr]);
      });
      if (MODE === 'mixed') { if (dict) { el.setAttribute('translate', 'no'); el.classList.add('notranslate'); } else { el.removeAttribute('translate'); el.classList.remove('notranslate'); } }
    }
  }
  function fire() { try { D.dispatchEvent(new CustomEvent('ohana-pill:change', { detail: { lang: current } })); } catch (e) {} }
  function refresh() {
    if (!pill) return;
    var bs = pill.querySelectorAll('button[data-l]');
    for (var i = 0; i < bs.length; i++) bs[i].setAttribute('aria-pressed', bs[i].getAttribute('data-l') === current ? 'true' : 'false');
    if (dot) { var chip = 'EN'; for (var j = 0; j < LANGS.length; j++) if (LANGS[j][0] === current) chip = LANGS[j][1]; dot.setAttribute('title', 'Language · 语言 · ภาษา — ' + chip); }
  }
  function setLang(code) {
    code = norm(code) || 'en'; current = code; store(KEY_LANG, code);
    if (MODE === 'native') D.documentElement.setAttribute('lang', htmlLang(code));   // mixed: <html lang> stays the page's base — lang.js reads it as the text's source language, and the prose IS still English until its engine runs
    D.documentElement.setAttribute('data-olelo-pill', code);
    refresh();
    if (code === 'en') { if (MODE === 'native') D.documentElement.setAttribute('lang', 'en'); applyDict(null); fire(); return Promise.resolve(); }
    if (dicts[code]) { applyDict(dicts[code]); fire(); return Promise.resolve(); }
    var want = code;
    return fetch(BASE + FILES[code], { credentials: 'omit' })
      .then(function (r) { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
      .then(function (j) { dicts[want] = (j && j.strings) || j || {}; if (current === want) { applyDict(dicts[want]); fire(); } })
      .catch(function () { /* the English stays — honest and readable */ });
  }
  function choose(code) {
    code = norm(code) || 'en';
    if (W.olelo && typeof W.olelo.set === 'function') {
      try { W.olelo.set(code); } catch (e) {}       // the choice travels to every ʻohana door; in native mode lang.js calls us back
    } else {
      try { localStorage.setItem('olelo', code); } catch (e) {}   // lang.js reads this key when it arrives (it is its own travel key)
    }
    setLang(code);
  }
  function fold(on) {
    if (!pill || !dot) return;
    pill.hidden = !!on; dot.hidden = !on; store(KEY_FOLD, on ? '1' : '0');
  }
  function build() {
    if (pill) return;
    pill = D.createElement('div'); pill.id = 'ohana-pill'; pill.className = 'opill'; pill.setAttribute('translate', 'no'); pill.classList.add('notranslate');
    pill.setAttribute('role', 'group'); pill.setAttribute('aria-label', 'Language · 语言 · ภาษา');
    LANGS.forEach(function (L) {
      var b = D.createElement('button'); b.type = 'button'; b.setAttribute('data-l', L[0]); b.setAttribute('lang', L[3]);
      b.textContent = L[1]; b.setAttribute('title', L[2]); b.setAttribute('aria-label', L[2]); b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', function () { choose(L[0]); });
      pill.appendChild(b);
    });
    var x = D.createElement('button'); x.type = 'button'; x.className = 'opill-x'; x.textContent = '✕';
    x.setAttribute('aria-label', 'Fold the language pill to a dot (remembered on this device)'); x.setAttribute('title', 'Fold to a dot');
    x.addEventListener('click', function () { fold(true); });
    pill.appendChild(x);
    dot = D.createElement('button'); dot.type = 'button'; dot.id = 'ohana-pill-dot'; dot.className = 'opill-dot'; dot.hidden = true;
    dot.setAttribute('translate', 'no'); dot.classList.add('notranslate');
    dot.setAttribute('aria-label', 'Language · 语言 · ภาษา — unfold'); dot.setAttribute('title', 'Language · 语言 · ภาษา');
    dot.addEventListener('click', function () { fold(false); });
    D.body.appendChild(pill); D.body.appendChild(dot);
    if (store(KEY_FOLD) === '1') fold(true);
    refresh();
  }
  function initialLang() {
    var q = null; try { q = new URLSearchParams(W.location.search).get('olelo'); } catch (e) {}
    var fromOlelo = null; try { fromOlelo = localStorage.getItem('olelo'); } catch (e) {}
    if (norm(q)) return norm(q);
    if (fromOlelo) return norm(fromOlelo) || 'en';   // a language chosen on another door that we do not hand-translate → our English, lang.js does the rest
    return norm(store(KEY_LANG)) || 'en';
  }
  if (MODE === 'native' && !W.oleloNative) {
    W.oleloNative = { base: 'en', langs: ['en', 'zh-CN', 'th'], set: function (c) { if (ready) setLang(c); else current = norm(c) || 'en'; } };
  }
  D.addEventListener('olelo:change', function (ev) {
    var c = ev && ev.detail && ev.detail.lang; var n = norm(c);
    if (MODE === 'mixed') setLang(n || 'en');         // en: our strings back; other languages: English + the engine translates all
    else if (!n) setLang('en');                       // native: lang.js already called oleloNative.set for our three
  });
  function start() {
    build(); ready = true;
    setLang(initialLang());
  }
  if (D.body) start(); else D.addEventListener('DOMContentLoaded', start);
  W.OhanaPill = { version: '1.0', mode: MODE, get: function () { return current; }, set: choose, fold: fold, langs: LANGS.map(function (L) { return L[0]; }) };
})();

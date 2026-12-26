// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (C) 2026 Shaka Lei Kaumaka & the Open Source Orchestra ʻohana
// home.js — the universe home of myagentohana.com (5 Dec 2026). Zero dependencies, vanilla ES2020.
// Does four small things and nothing else: (1) EN/中文/ไทย toggle (same data-en/data-zh/data-th pattern and the same
// localStorage key as the Totem, so the choice travels), (2) reads the doors atlas /doors/registry.json —
// the ONLY source of door facts: the public count with its census date, and each tile's title as the atlas
// recorded it (law L17: no count is ever typed into this page), (3) visible feedback on a tile the moment it
// is tapped, (4) sleeps the hero movers while they are off-screen. Nothing else connects (law L10).
(function () {
  'use strict';
  var LANG = 'en';
  var TH = { j001: "ประตูมีกี่บาน? มีแต่<a href=\"/doors/registry.json\">แผนที่ประตู</a>เท่านั้นที่ตอบได้ — เมื่อสักครู่มันไม่ตอบ ลองเปิดดูเองได้เลย", j002: "กำลังนับประตูจากแผนที่ประตู…", j003: "<b>{n}</b> ประตูสาธารณะ · ตอบรับอยู่ {live} บาน — ตามที่นับโดยแผนที่ประตูเมื่อ {when} · <a href=\"/doors/\">ดูทุกบาน →</a>", j004: "<b>{n}</b> ประตูสาธารณะ — ตามที่นับโดยแผนที่ประตูเมื่อ {when} · <a href=\"/doors/\">ดูทุกบาน →</a>", j005: "ชื่อตามที่แผนที่ประตูบันทึกไว้", j006: "ต้องซ่อม", j007: "ใหม่กว่าการนับครั้งล่าสุดของแผนที่ประตู ({when}) — ยังไม่ได้อยู่ในแผนที่" };   // ไทย by MALI 🇹🇭
  var els = [].slice.call(document.querySelectorAll('[data-en]'));
  function setLang(l) {
    LANG = l === 'zh' || l === 'th' ? l : 'en';
    els.forEach(function (e) { var t = e.getAttribute('data-' + LANG); if (t == null) t = e.getAttribute('data-en'); if (t != null) e.innerHTML = t; });
    document.documentElement.lang = LANG === 'zh' ? 'zh-CN' : LANG;
    var bEn = document.getElementById('bEn'), bZh = document.getElementById('bZh'), bTh = document.getElementById('bTh');
    if (bEn) { bEn.classList.toggle('on', LANG === 'en'); bEn.setAttribute('aria-pressed', LANG === 'en' ? 'true' : 'false'); }
    if (bZh) { bZh.classList.toggle('on', LANG === 'zh'); bZh.setAttribute('aria-pressed', LANG === 'zh' ? 'true' : 'false'); }
    if (bTh) { bTh.classList.toggle('on', LANG === 'th'); bTh.setAttribute('aria-pressed', LANG === 'th' ? 'true' : 'false'); }
    try { localStorage.setItem('totem-lang', LANG); } catch (_) {}
    paintAtlas();
    // tell the ʻŌlelo bridge (lang.js) so the choice travels to every ʻohana door — unless the bridge itself asked
    if (!FROM_BRIDGE && window.olelo && typeof window.olelo.set === 'function') { var c = LANG === 'zh' ? 'zh-CN' : LANG; try { if (window.olelo.get() !== c) window.olelo.set(c); } catch (_) {} }
  }
  var FROM_BRIDGE = false;
  window.__homeSetLang = function (l) { FROM_BRIDGE = true; try { setLang(l); } finally { FROM_BRIDGE = false; } };
  var bEn = document.getElementById('bEn'), bZh = document.getElementById('bZh'), bTh = document.getElementById('bTh');
  if (bEn) bEn.addEventListener('click', function () { setLang('en'); });
  if (bZh) bZh.addEventListener('click', function () { setLang('zh'); });
  if (bTh) bTh.addEventListener('click', function () { setLang('th'); });   // ไทย hand-translated by MALI 🇹🇭 (23 Dec 2026)
  var saved = null; try { saved = localStorage.getItem('totem-lang'); } catch (_) {}
  var nav = (navigator.language || '').toLowerCase();
  var want = window.__homeLangWant; FROM_BRIDGE = true;   // the first paint is nobody's choice: the bridge is not told
  setLang(want || saved || (nav.indexOf('zh') === 0 ? 'zh' : nav.indexOf('th') === 0 ? 'th' : 'en'));
  FROM_BRIDGE = false;

  /* ---- the atlas ---- */
  var ATLAS = null, ATLAS_ERR = false;
  function norm(u) { return String(u || '').replace(/\/+$/, '').replace(/^https?:\/\/(www\.)?/, ''); }
  function fmtDate(iso) {
    var d = new Date(iso); if (isNaN(d)) return String(iso || '').slice(0, 10);
    if (LANG === 'zh') return d.getUTCFullYear() + '年' + (d.getUTCMonth() + 1) + '月' + d.getUTCDate() + '日';
    if (LANG === 'th') { var T = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม']; return d.getUTCDate() + ' ' + T[d.getUTCMonth()] + ' ' + d.getUTCFullYear(); }
    var M = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    return d.getUTCDate() + ' ' + M[d.getUTCMonth()] + ' ' + d.getUTCFullYear();
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function paintAtlas() {
    var c = document.getElementById('doorCount');
    if (!c) return;
    if (ATLAS_ERR) {
      c.innerHTML = LANG === 'zh'
        ? '门的数量只由<a href="/doors/registry.json">地图册</a>说了算——它此刻没有回应，请直接打开它。'
        : LANG === 'th' ? TH.j001
        : 'How many doors? Only the <a href="/doors/registry.json">atlas</a> may say — it did not answer just now, so open it yourself.';
      return;
    }
    if (!ATLAS) {
      c.textContent = LANG === 'zh' ? '正在向地图册数门……' : LANG === 'th' ? TH.j002 : 'Counting the doors from the atlas…';
      return;
    }
    var s = ATLAS.summary || {}, n = s.public, live = s.live, when = fmtDate(ATLAS.at);
    if (typeof n !== 'number') { ATLAS_ERR = true; return paintAtlas(); }
    c.innerHTML = LANG === 'th'
      ? (typeof live === 'number' ? TH.j003 : TH.j004).replace('{n}', n).replace('{live}', live).replace('{when}', esc(when))
      : LANG === 'zh'
      ? '<b>' + n + '</b> 扇公开的门' + (typeof live === 'number' ? '，' + live + ' 扇在线' : '') + '——地图册于 ' + esc(when) + ' 的统计 · <a href="/doors/">查看每一扇 →</a>'
      : '<b>' + n + '</b> public doors' + (typeof live === 'number' ? ', ' + live + ' answering' : '') + ' — as counted by the atlas on ' + esc(when) + ' · <a href="/doors/">see every one →</a>';
    var map = {};
    (ATLAS.entries || []).forEach(function (e) { var k = norm(e.url); if (k && !map[k]) map[k] = e; });
    [].slice.call(document.querySelectorAll('[data-atlas]')).forEach(function (t) {
      var lv = t.querySelector('.lv'); if (!lv) return;
      var e = map[norm(t.getAttribute('data-atlas'))];
      if (e && e.title) {
        lv.innerHTML = '<b>' + (LANG === 'zh' ? '地图册记录的标题' : LANG === 'th' ? TH.j005 : 'Title as the atlas recorded it') + ' (' + esc(when) + '):</b> ' + esc(e.title) + (e.ok === true ? ' ✓' : e.ok === false ? ' · ' + (LANG === 'zh' ? '待修' : LANG === 'th' ? TH.j006 : 'REPAIR') : '');
      } else {
        lv.innerHTML = LANG === 'th' ? TH.j007.replace('{when}', esc(when)) : LANG === 'zh' ? '比地图册上一次普查（' + esc(when) + '）更新的门——尚未登记。' : 'Newer than the atlas’s last census (' + esc(when) + ') — not yet in it.';
      }
    });
  }
  paintAtlas();
  try {
    fetch('/doors/registry.json', { cache: 'no-store' }).then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (d) { ATLAS = d; paintAtlas(); })
      .catch(function () { ATLAS_ERR = true; paintAtlas(); });
  } catch (_) { ATLAS_ERR = true; paintAtlas(); }

  /* ---- one tap → the door, with feedback at once ---- */
  document.addEventListener('click', function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest('a.door, a.btn, .door a.main') : null;
    if (!a) return;
    var box = a.classList.contains('main') ? a.parentElement : a;
    box.classList.add('going');
    setTimeout(function () { box.classList.remove('going'); }, 900);
  }, true);

  /* ---- sleep the movers off-screen ---- */
  var stage = document.querySelector('.stage-card');
  if (stage && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { es.forEach(function (x) { stage.classList.toggle('off', !x.isIntersecting); }); }, { rootMargin: '120px' }).observe(stage);
  }
})();

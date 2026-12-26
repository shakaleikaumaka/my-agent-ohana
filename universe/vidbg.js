/* SPDX-License-Identifier: GPL-3.0-or-later
 * 26 Dec 2026 — ambient background video for the middle section (Shaka's order 08:49:43Z).
 * Muted loop, never fetches until section approaches viewport, pauses off-screen, respects reduced motion,
 * user pause choice remembered for the session, accessible pause/play button label trilingual via data-* (home.js compatible).
 */
(function () {
  var v = document.getElementById('start-bgvid');
  var btn = document.getElementById('vidbg-toggle');
  var lbl = document.getElementById('vidbg-toggle-label');
  if (!v || !btn || !lbl) return;
  var userPaused = false;
  var loaded = false;
  var inView = false;
  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

  function labels(playing) {
    var en = playing ? 'Pause background motion' : 'Play background motion';
    var th = playing ? 'หยุดภาพเคลื่อนไหวพื้นหลัง' : 'เล่นภาพเคลื่อนไหวพื้นหลัง';
    var zh = playing ? '暂停背景动画' : '播放背景动画';
    lbl.setAttribute('data-en', en); lbl.setAttribute('data-th', th); lbl.setAttribute('data-zh', zh);
    var lang = document.documentElement.getAttribute('lang') || 'en';
    lbl.textContent = lang.indexOf('th') === 0 ? th : (lang.indexOf('zh') === 0 ? zh : en);
    btn.setAttribute('aria-pressed', playing ? 'false' : 'true');
  }

  function ensureSrc() {
    if (!loaded) {
      loaded = true;
      v.src = v.getAttribute('data-src');
      try { v.load(); } catch (e) {}
    }
  }

  function sync() {
    if (userPaused || mq.matches || !inView) {
      try { v.pause(); } catch (e) {}
      labels(false);
      return;
    }
    ensureSrc();
    var p = v.play();
    if (p && typeof p.then === 'function') {
      p.then(function () { labels(true); }).catch(function () { labels(false); });
    } else { labels(!v.paused); }
  }

  btn.addEventListener('click', function () {
    if (v.paused) { userPaused = false; mq.matches = false; sync(); ensureSrc(); var pr = v.play(); if (pr && pr.catch) pr.catch(function(){}); userPaused = false; labels(true); }
    else { userPaused = true; try { v.pause(); } catch (e) {} labels(false); }
  });
  v.addEventListener('playing', function () { labels(true); });
  v.addEventListener('pause', function () { if (v.paused) labels(false); });

  // Watch home.js language swaps so our label keeps matching language without clobbering it
  var obs = new MutationObserver(function () {
    var expectedEn = v.paused ? 'Play background motion' : 'Pause background motion';
    if (lbl.getAttribute('data-en') !== expectedEn) labels(!v.paused);
  });
  obs.observe(lbl, { attributes: true, attributeFilter: ['data-en'] });

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        inView = entries[i].isIntersecting && entries[i].intersectionRatio >= 0.15;
      }
      sync();
    }, { threshold: [0, 0.15, 0.5], rootMargin: '150px 0px' });
    io.observe(v);
  } else { inView = true; sync(); }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { try { v.pause(); } catch (e) {} }
    else sync();
  });
  labels(false);
})();

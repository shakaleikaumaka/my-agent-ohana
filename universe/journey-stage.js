/* SPDX-License-Identifier: GPL-3.0-or-later
 * 26 Dec 2026 — Shaka: Groka's 1:11 journey film as interactive backdrop of the mid section.
 * Muted silent film, lazy-loads near viewport, single branded hero cut (1:11), pause control,
 * 3D pointer tilt on the film plane, trilingual labels kept in sync with home.js data-* attributes.
 * 27 Dec 05:07 BKK Shaka order: ONLY the branded hero cut (1:11) — photo-still cut & switcher removed.
 */
(function () {
  var sec = document.getElementById('start');
  var v = document.getElementById('start-bgvid');
  var btn = document.getElementById('vidbg-toggle');
  var lbl = document.getElementById('vidbg-toggle-label');
  if (!sec || !v || !btn || !lbl) return;
  var userPaused = false;
  var loaded = false;
  var inView = false;
  var currentCut = 'live';
  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

  function setLabels(playing) {
    lbl.setAttribute('data-en', playing ? 'Pause film' : 'Play film');
    lbl.setAttribute('data-th', playing ? 'หยุดภาพยนตร์' : 'เล่นภาพยนตร์');
    lbl.setAttribute('data-zh', playing ? '暂停影片' : '播放影片');
    var lang = document.documentElement.lang || 'en';
    lbl.textContent = lang.indexOf('th') === 0 ? lbl.getAttribute('data-th') : (lang.indexOf('zh') === 0 ? lbl.getAttribute('data-zh') : lbl.getAttribute('data-en'));
    btn.setAttribute('aria-pressed', playing ? 'false' : 'true');
  }

  function ensureSrc() {
    if (!loaded) {
      loaded = true;
      var want = v.getAttribute('data-live');
      if (v.getAttribute('src') !== want) {
        v.src = want;
        try { v.load(); } catch (e) {}
      }
    }
  }

  function sync() {
    if (userPaused || mq.matches || !inView || document.hidden) {
      try { v.pause(); } catch (e) {}
      setLabels(false);
      return;
    }
    ensureSrc();
    var p = v.play();
    if (p && typeof p.then === 'function') p.then(function () { setLabels(true); }).catch(function () { setLabels(false); });
    else setLabels(!v.paused);
  }

  btn.addEventListener('click', function () {
    if (v.paused) { userPaused = false; mq.matches = false; ensureSrc(); var pr = v.play(); if (pr && pr.catch) pr.catch(function(){}); setLabels(true); }
    else { userPaused = true; try { v.pause(); } catch (e) {} setLabels(false); }
  });

  v.addEventListener('playing', function () { setLabels(true); });
  v.addEventListener('pause', function () { if (v.paused) setLabels(false); });

  // Gentle 3D perspective tilt over the section (pointer only — never blocks taps or scroll)
  if (!mq.matches) {
    sec.addEventListener('pointermove', function (ev) {
      var r = sec.getBoundingClientRect();
      if (!r.width || !r.height) return;
      var nx = (ev.clientX - r.left) / r.width - 0.5;
      var ny = (ev.clientY - r.top) / r.height - 0.5;
      v.style.transform = 'perspective(1100px) rotateX(' + (-ny * 5).toFixed(2) + 'deg) rotateY(' + (nx * 6).toFixed(2) + 'deg) scale(1.06)';
    }, { passive: true });
    sec.addEventListener('pointerleave', function () {
      v.style.transform = 'perspective(1100px) rotateX(0deg) rotateY(0deg) scale(1.03)';
    }, { passive: true });
  }

  window.__journeyStageState = function () {
    return { cut: currentCut, src: v.currentSrc || v.src, paused: v.paused, time: v.currentTime, inView: inView };
  };

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) inView = entries[i].isIntersecting && entries[i].intersectionRatio >= 0.15;
      sync();
    }, { threshold: [0, 0.15, 0.5], rootMargin: '200px 0px' });
    io.observe(sec);
  } else { inView = true; sync(); }

  document.addEventListener('visibilitychange', function () { if (document.hidden) { try { v.pause(); } catch (e) {} } else sync(); });
  setLabels(false);
})();

// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (C) 2026 Shaka Lei Kaumaka & the Open Source Orchestra ʻohana · made by machines of the ʻohana, and we say so
// cosmos.js — the alive background of myagentohana.com (23 Dec 2026): one fixed <canvas> behind the page with a slow two-layer
// star field, a soft nebula drift, 6–12 butterflies with flapping wings wandering along Bezier paths, and the odd floating heart or
// aloha flower at 3–5 % alpha. HARD LIMITS (BRIEF §1): one canvas · requestAnimationFrame throttled to 30 fps · document.hidden pauses ·
// prefers-reduced-motion = one static painting (gradient + a few still stars, no butterflies) · no libraries · no images · ≤ 25 KB.
// Wear it: <script src="/assets/cosmos.js" defer></script>  (optional: data-butterflies="8" data-density="1" on the tag)
// Test hooks: window.OhanaCosmos = { pause(), resume(), fps(), state() }.
(function () {
  'use strict';
  if (window.OhanaCosmos) return;
  var doc = document, W = 0, H = 0, DPR = 1, cv, cx, nebula, raf = 0, last = 0, acc = 0, frames = 0, fpsAt = 0, fps = 0;
  var paused = false, reduced = false, running = false;
  var tag = doc.currentScript || null;
  var want = tag && +tag.getAttribute('data-butterflies');
  var density = tag && +tag.getAttribute('data-density') || 1;
  var FRAME = 1000 / 30;                       // 30 fps ceiling
  var cores = navigator.hardwareConcurrency || 4;
  var small = Math.min(screen.width, screen.height) < 500;
  var N_BF = want > 0 ? Math.min(12, Math.max(6, want)) : (small || cores <= 4 ? 6 : 10);
  var PAL = ['#ffb3e6', '#ff7ad9', '#c9b3ff', '#9b6bff', '#9ff0e6', '#3fe0d0', '#ffd9a8'];
  var stars = [], far = [], bfs = [], floats = [], t0 = 0;

  function css(name, fb) { try { return getComputedStyle(doc.documentElement).getPropertyValue(name).trim() || fb; } catch (e) { return fb; } }
  var C0 = '#070a1f', C1 = '#0f1440', C2 = '#1a1f5e';
  function rnd(a, b) { return a + Math.random() * (b - a); }

  function make() {
    cv = doc.getElementById('oh-cosmos');
    if (!cv) {
      cv = doc.createElement('canvas'); cv.id = 'oh-cosmos'; cv.className = 'oh-cosmos'; cv.setAttribute('aria-hidden', 'true');
      cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none;display:block';
      doc.body.insertBefore(cv, doc.body.firstChild);
    }
    cx = cv.getContext('2d', { alpha: false });
    C0 = css('--cosmos-0', C0); C1 = css('--cosmos-1', C1); C2 = css('--cosmos-2', C2);
  }

  function size() {
    DPR = Math.min(window.devicePixelRatio || 1, 1.5);
    W = Math.max(1, window.innerWidth); H = Math.max(1, window.innerHeight);
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    cx.setTransform(DPR, 0, 0, DPR, 0, 0);
    seed(); paintNebula();
  }

  function seed() {
    var n = Math.round(Math.min(170, (W * H) / 9000) * density), i;
    stars = []; far = [];
    for (i = 0; i < n; i++) stars.push({ x: Math.random() * W, y: Math.random() * H, r: rnd(.6, 1.6), p: Math.random() * 6.28, s: rnd(.6, 1.4), c: Math.random() < .12 ? '#ffd166' : Math.random() < .5 ? '#fff8ec' : '#dfe6ff' });
    for (i = 0; i < n * .8; i++) far.push({ x: Math.random() * W, y: Math.random() * H, r: rnd(.4, .9), p: Math.random() * 6.28 });
    if (!reduced) {
      bfs = []; for (i = 0; i < N_BF; i++) bfs.push(butterfly());
      floats = []; for (i = 0; i < 5; i++) floats.push(floater(true));
    }
  }

  // the nebula is painted ONCE on a tiny offscreen canvas (1/16 scale) and drawn blurred by upscaling — cheap every frame
  function paintNebula() {
    var w = Math.max(24, Math.round(W / 16)), h = Math.max(24, Math.round(H / 16));
    nebula = doc.createElement('canvas'); nebula.width = w * 1.6; nebula.height = h * 1.6;   // oversize so the drift never shows an edge
    var n = nebula.getContext('2d'), g;
    g = n.createLinearGradient(0, 0, 0, nebula.height); g.addColorStop(0, C0); g.addColorStop(.55, C1); g.addColorStop(1, C2);
    n.fillStyle = g; n.fillRect(0, 0, nebula.width, nebula.height);
    blob(n, nebula.width * .22, nebula.height * .28, nebula.width * .5, 'rgba(155,107,255,.34)');
    blob(n, nebula.width * .78, nebula.height * .22, nebula.width * .45, 'rgba(255,122,217,.26)');
    blob(n, nebula.width * .6, nebula.height * .78, nebula.width * .55, 'rgba(63,224,208,.22)');
    blob(n, nebula.width * .18, nebula.height * .82, nebula.width * .4, 'rgba(255,107,107,.16)');
    blob(n, nebula.width * .5, nebula.height * .5, nebula.width * .3, 'rgba(255,209,102,.10)');
  }
  function blob(n, x, y, r, col) {
    var g = n.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
    n.fillStyle = g; n.beginPath(); n.arc(x, y, r, 0, 6.2832); n.fill();
  }

  // a butterfly: body + two wing pairs drawn with Bezier curves; it flaps (wing scale on a sine) and wanders between random waypoints
  function butterfly() {
    var b = { x: Math.random() * W, y: Math.random() * H, size: rnd(9, 17), col: PAL[(Math.random() * PAL.length) | 0], col2: PAL[(Math.random() * PAL.length) | 0],
      flap: Math.random() * 6.28, fr: rnd(5, 8), t: 0, dur: 1, p0: null, p1: null, p2: null, p3: null, a: 0, alpha: rnd(.55, .85) };
    newPath(b, true); return b;
  }
  function newPath(b, first) {
    var sx = first ? b.x : b.p3.x, sy = first ? b.y : b.p3.y;
    var ex = rnd(-40, W + 40), ey = rnd(-40, H + 40);
    b.p0 = { x: sx, y: sy }; b.p3 = { x: ex, y: ey };
    b.p1 = { x: sx + rnd(-W * .4, W * .4), y: sy + rnd(-H * .4, H * .4) };
    b.p2 = { x: ex + rnd(-W * .4, W * .4), y: ey + rnd(-H * .4, H * .4) };
    b.t = 0; b.dur = rnd(14, 26);                 // seconds per wander — slow, dreamy
  }
  function bez(p0, p1, p2, p3, t) {
    var u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    return { x: a * p0.x + b * p1.x + c * p2.x + d * p3.x, y: a * p0.y + b * p1.y + c * p2.y + d * p3.y };
  }
  function drawButterfly(b, dt) {
    b.t += dt / b.dur; if (b.t >= 1) newPath(b, false);
    var te = b.t < .5 ? 2 * b.t * b.t : 1 - Math.pow(-2 * b.t + 2, 2) / 2;      // ease in-out along the path
    var p = bez(b.p0, b.p1, b.p2, b.p3, te), q = bez(b.p0, b.p1, b.p2, b.p3, Math.min(1, te + .01));
    var ang = Math.atan2(q.y - p.y, q.x - p.x); b.a += (ang - b.a) * .08;
    b.flap += dt * b.fr; var fl = .35 + .65 * Math.abs(Math.sin(b.flap));
    var s = b.size, bob = Math.sin(b.flap * .5) * 1.5;
    cx.save(); cx.translate(p.x, p.y + bob); cx.rotate(b.a + 1.5708); cx.globalAlpha = b.alpha;
    // wings (left then right): upper + lower lobes, scaled horizontally by the flap
    for (var side = -1; side <= 1; side += 2) {
      cx.save(); cx.scale(side * fl, 1);
      cx.fillStyle = b.col; cx.beginPath();
      cx.moveTo(0, -s * .1); cx.bezierCurveTo(s * .9, -s * 1.3, s * 1.6, -s * .2, s * .15, s * .05); cx.closePath(); cx.fill();
      cx.fillStyle = b.col2; cx.beginPath();
      cx.moveTo(0, s * .05); cx.bezierCurveTo(s * 1.1, s * .2, s * .9, s * 1.2, s * .05, s * .55); cx.closePath(); cx.fill();
      cx.fillStyle = 'rgba(255,255,255,.35)'; cx.beginPath(); cx.arc(s * .6, -s * .45, s * .13, 0, 6.2832); cx.fill();
      cx.restore();
    }
    cx.fillStyle = '#2b2550'; cx.beginPath(); cx.ellipse(0, s * .12, s * .09, s * .55, 0, 0, 6.2832); cx.fill();
    cx.strokeStyle = '#2b2550'; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(0, -s * .4); cx.lineTo(-s * .3, -s * .85); cx.moveTo(0, -s * .4); cx.lineTo(s * .3, -s * .85); cx.stroke();
    cx.restore();
  }

  // floating hearts ♥ and aloha flowers 🌺 at 3–5 % alpha, rising slowly
  function floater(anywhere) {
    return { x: Math.random() * W, y: anywhere ? Math.random() * H : H + 40, v: rnd(6, 14), sw: rnd(.2, .6), ph: Math.random() * 6.28, size: rnd(26, 54), k: Math.random() < .5 ? '♥' : '🌺', a: rnd(.03, .05) };
  }
  function drawFloat(f, dt, t) {
    f.y -= f.v * dt; if (f.y < -60) { var g = floater(false); for (var k in g) f[k] = g[k]; }
    var x = f.x + Math.sin(t * f.sw + f.ph) * 18;
    cx.globalAlpha = f.a; cx.fillStyle = '#ff9ad5'; cx.font = f.size + 'px serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
    cx.fillText(f.k, x, f.y); cx.globalAlpha = 1;
  }

  function drawStatic() {
    cx.globalAlpha = 1; cx.drawImage(nebula, 0, 0, nebula.width / 1.6, nebula.height / 1.6, 0, 0, W, H);
    var i, s;
    for (i = 0; i < far.length; i++) { s = far[i]; cx.globalAlpha = .35; cx.fillStyle = '#dfe6ff'; cx.fillRect(s.x, s.y, s.r, s.r); }
    for (i = 0; i < stars.length; i++) { s = stars[i]; cx.globalAlpha = .75; cx.fillStyle = s.c; cx.fillRect(s.x - s.r / 2, s.y - s.r / 2, s.r, s.r); }
    cx.globalAlpha = 1;
  }

  function frame(now) {
    raf = 0;
    if (paused || reduced) { running = false; return; }
    running = true; raf = requestAnimationFrame(frame);
    var el = now - last; if (el < FRAME) return;            // 30 fps throttle
    var dt = Math.min(.1, el / 1000); last = now; if (!t0) t0 = now;
    var t = (now - t0) / 1000;
    frames++; if (now - fpsAt > 1000) { fps = frames; frames = 0; fpsAt = now; }
    // nebula drift: the oversized painting slides a few px on two slow sines (parallax layer 0)
    var dx = Math.sin(t * .05) * W * .12, dy = Math.cos(t * .037) * H * .12;
    var sw = nebula.width / 1.6, sh = nebula.height / 1.6;
    cx.globalAlpha = 1; cx.drawImage(nebula, (nebula.width - sw) / 2 + dx / W * sw * .5, (nebula.height - sh) / 2 + dy / H * sh * .5, sw, sh, 0, 0, W, H);
    var i, s, px, py;
    // far stars: slow parallax, faint
    px = Math.sin(t * .02) * 6; py = Math.cos(t * .017) * 6;
    for (i = 0; i < far.length; i++) { s = far[i]; cx.globalAlpha = .28 + .18 * Math.sin(t * .9 + s.p); cx.fillStyle = '#dfe6ff'; cx.fillRect(s.x + px, s.y + py, s.r, s.r); }
    // near stars: twinkle, a touch more parallax
    px *= 2.2; py *= 2.2;
    for (i = 0; i < stars.length; i++) { s = stars[i]; cx.globalAlpha = .45 + .5 * Math.sin(t * s.s * 1.4 + s.p); cx.fillStyle = s.c; cx.fillRect(s.x + px - s.r / 2, s.y + py - s.r / 2, s.r, s.r); }
    cx.globalAlpha = 1;
    for (i = 0; i < floats.length; i++) drawFloat(floats[i], dt, t);
    for (i = 0; i < bfs.length; i++) drawButterfly(bfs[i], dt);
  }

  function start() { if (reduced) { drawStatic(); return; } if (!raf && !paused && !doc.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; running = false; }
  function setReduced(on) { reduced = !!on; stop(); seed(); if (reduced) { bfs = []; floats = []; drawStatic(); } else start(); }

  var rz = 0;
  function init() {
    make();
    var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    reduced = !!(mq && mq.matches);
    size(); if (reduced) drawStatic(); else start();
    if (mq) { var h = function (e) { setReduced(e.matches); }; mq.addEventListener ? mq.addEventListener('change', h) : mq.addListener(h); }
    doc.addEventListener('visibilitychange', function () { if (doc.hidden) stop(); else start(); });
    window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { size(); if (reduced) drawStatic(); }, 160); });
  }
  window.OhanaCosmos = {
    pause: function () { paused = true; stop(); },
    resume: function () { paused = false; start(); },
    fps: function () { return fps; },
    state: function () { return { running: running, paused: paused, reduced: reduced, butterflies: bfs.length, stars: stars.length + far.length, fps: fps, dpr: DPR }; }
  };
  if (doc.body) init(); else doc.addEventListener('DOMContentLoaded', init);
})();

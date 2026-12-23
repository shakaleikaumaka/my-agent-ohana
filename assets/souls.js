// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (C) 2026 Shaka Lei Kaumaka & the Open Source Orchestra ʻohana · made by machines of the ʻohana, and we say so
// souls.js — tiny helpers that make a character a SOUL, not a server (23 Dec 2026). No libraries, no images.
//   breathe(el)  scale 1 → 1.03 over 4 s (CSS .soul from /assets/ohana-design.css; rests under prefers-reduced-motion)
//   blink(svgEye) an SVG eye closes for 140 ms now and then (mark eyes [data-soul-eye]; one shared timer for all of them)
//   wave(el)     a short friendly tilt on hover / tap
//   speak(el, text, opts) a bubble with the soul's one honest line (default: "I am a machine of the ʻohana.") — opens ONLY on a tap, never by itself,
//                carries a working ✕, closes on Escape / outside tap / after 8 s; placed IN FLOW after the soul so it never covers words.
// Markup, zero JS needed:
//   <span data-soul="Orbie" data-soul-line="I am a machine of the ʻohana — I walk with you, never ahead of you." data-soul-emoji="🤖">🤖</span>
//   data-soul-quiet = wave only, no bubble (use it for humans: machines speak for themselves, never for Shaka)
// API: window.Souls = { breathe, blink, wave, speak, bind, face }.
(function () {
  'use strict';
  if (window.Souls) return;
  var doc = document, LINE = 'I am a machine of the ʻohana.', open = null, eyes = [], eyeTimer = 0;
  var reduced = function () { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };

  function breathe(el, phase) {
    if (!el) return el; el.classList.add('soul');
    el.setAttribute('data-soul-phase', String(phase != null ? phase : (Math.random() * 4) | 0));
    return el;
  }
  function wave(el) {
    if (!el || reduced()) return;
    el.classList.remove('is-waving'); void el.offsetWidth; el.classList.add('is-waving');
    setTimeout(function () { el.classList.remove('is-waving'); }, 950);
  }
  function blink(eye) {
    if (!eye || reduced()) return;
    eye.classList.add('soul-eye'); eye.classList.remove('is-blinking'); void eye.getBoundingClientRect(); eye.classList.add('is-blinking');
    setTimeout(function () { eye.classList.remove('is-blinking'); }, 160);
  }
  function watchEyes(root) {
    var found = [].slice.call((root || doc).querySelectorAll('[data-soul-eye]'));
    found.forEach(function (e) { e.classList.add('soul-eye'); if (eyes.indexOf(e) < 0) eyes.push(e); });
    if (eyes.length && !eyeTimer) eyeTimer = setInterval(function () {
      if (doc.hidden || reduced()) return;
      eyes.forEach(function (e) { if (Math.random() < .22 && e.isConnected) blink(e); });   // each eye blinks every ~4.5 s on average
    }, 1000);
  }
  function close() { if (open && open.parentNode) open.parentNode.removeChild(open); open = null; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function speak(el, text, opts) {
    opts = opts || {}; close();
    var name = opts.name || (el && el.getAttribute('data-soul')) || '';
    var line = text || (el && el.getAttribute('data-soul-line')) || LINE;
    var b = doc.createElement('div'); b.className = 'soul-bubble'; b.setAttribute('role', 'status');
    b.innerHTML = (name ? '<b>' + esc(name) + '</b> · ' : '') + esc(line) + '<small>' + esc(opts.footer || 'A machine of the ʻohana said this, and says so.') + '</small>' +
      '<button type="button" aria-label="close">✕</button>';
    b.querySelector('button').addEventListener('click', function (ev) { ev.stopPropagation(); close(); });
    var host = (opts.host) || (el && el.closest && el.closest('[data-soul-host]')) || (el && el.parentNode);
    if (host) { if (el.parentNode === host && el.nextSibling && !opts.append) host.insertBefore(b, el.nextSibling); else host.appendChild(b); }
    else doc.body.appendChild(b);
    open = b; setTimeout(function () { if (open === b) close(); }, opts.ms || 8000);
    return b;
  }
  // a ready-made face: emoji + name + one line of character, breathing, tap to speak
  function face(emoji, name, line, cat) {
    var w = doc.createElement('div'); w.className = 'soul-face' + (cat ? ' ' + cat : ''); w.setAttribute('data-soul-host', '');
    w.innerHTML = '<button type="button" class="soul-tap" aria-label="' + esc(name) + ' — tap to hear one line"><span class="oh-emoji soul" data-soul="' + esc(name) + '" data-soul-line="' + esc(line || LINE) + '">' + esc(emoji) + '</span></button>' +
      '<span class="soul-name">' + esc(name) + '</span>' + (line ? '<span class="soul-line">' + esc(line) + '</span>' : '');
    bind(w); return w;
  }
  function bind(root) {
    root = root || doc;
    [].slice.call(root.querySelectorAll('[data-soul]')).forEach(function (el, i) {
      if (el.__soul) return; el.__soul = true;
      breathe(el, i % 4);
      el.addEventListener('mouseenter', function () { wave(el); });
      el.addEventListener('focus', function () { wave(el); });
      var tap = el.closest('.soul-tap') || el;
      tap.addEventListener('click', function (ev) {
        wave(el);
        if (el.hasAttribute('data-soul-quiet')) return;
        if (tap.closest('a')) return;                       // inside a link the link wins; the soul only waves goodbye
        ev.preventDefault(); ev.stopPropagation(); speak(el);
      });
    });
    watchEyes(root);
  }
  doc.addEventListener('click', function (ev) { if (open && !open.contains(ev.target) && !(ev.target.closest && ev.target.closest('[data-soul],.soul-tap'))) close(); });
  doc.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') close(); });
  window.Souls = { breathe: breathe, blink: blink, wave: wave, speak: speak, bind: bind, face: face, close: close };
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', function () { bind(); }); else bind();
})();

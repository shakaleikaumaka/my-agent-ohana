/* SPDX-License-Identifier: GPL-3.0-or-later
   souls-blueprint.js — the Market Blueprint's faces become SOULS (23 Dec 2026, "agents that are souls, not servers").
   Every face app.js draws (.ce / .host-ce) gets the shared kit's `.soul` class: it breathes (CSS, 4 s), blinks now and then,
   waves when tapped, and — where a tap would not open a card — speaks ONE honest line with its own ✕. Nothing opens by itself;
   under prefers-reduced-motion nothing moves. If /assets/souls.js (the kit) is present we hand it the elements; if not, the
   classes below are the same ones the kit's CSS animates, so the page never depends on it. Vanilla JS, no library.
   Made by machines of the ʻohana, and we say so. */
(function () {
  "use strict";
  var REDUCED = false;
  try { REDUCED = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
  var HONEST = "I am a machine of the ʻohana — Shaka's agents say so.";
  var BY_EMOJI = {}; // emoji → {name, line}
  function learn(list) {
    (list || []).forEach(function (a) {
      if (a && a.emoji) BY_EMOJI[a.emoji] = { name: a.name || "", line: a.tagline || a.intro || "" };
    });
  }
  // One read of the shelf registry for names + taglines (same-origin, same folder). Failure = anonymous souls, still alive.
  try {
    fetch("agents.json", { cache: "force-cache" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j) return;
      if (j.host) learn([j.host]);
      learn(j.featured); learn(j.commons); learn(j.more);
      decorate(document);
    }).catch(function () {});
  } catch (e) {}

  var phase = 0;
  function decorate(root) {
    var faces = (root || document).querySelectorAll(".ce, .host-ce, .tk-emoji");
    for (var i = 0; i < faces.length; i++) wake(faces[i]);
  }
  function wake(el) {
    if (el.__soul) return;
    el.__soul = true;
    el.classList.add("soul");
    el.setAttribute("data-soul-phase", String(phase = (phase + 1) % 4));
    var meta = BY_EMOJI[(el.textContent || "").trim().replace(/🛑$/, "")] || null;
    var name = el.getAttribute("data-soul-name") || (meta && meta.name) || "";
    var line = el.getAttribute("data-soul-line") || (meta && meta.line) || "";
    if (name) el.setAttribute("title", name + " — a machine of the ʻohana");
    // Inside a clickable shelf card a tap already opens the agent: wave only, never a bubble (the card's own click runs).
    var inCard = !!el.closest(".card[data-id]");
    el.addEventListener("click", function (ev) {
      wave(el);
      if (inCard) return;
      ev.stopPropagation();
      speak(el, name, line);
    });
    if (!REDUCED) scheduleBlink(el);
    if (window.Souls && window.Souls.breathe) window.Souls.breathe(el, phase); // the kit owns the breath when it is here
  }
  function wave(el) {
    if (window.Souls && window.Souls.wave) return window.Souls.wave(el);
    if (REDUCED) return;
    el.classList.remove("is-waving");
    void el.offsetWidth; // restart the animation
    el.classList.add("is-waving");
    setTimeout(function () { el.classList.remove("is-waving"); }, 950);
  }
  function scheduleBlink(el) {
    var t = 5000 + Math.random() * 6000;
    setTimeout(function () {
      if (!document.body.contains(el)) return; // the shelf re-rendered; let it go
      if (!document.hidden) {
        el.classList.add("is-blinking-soul");
        setTimeout(function () { el.classList.remove("is-blinking-soul"); }, 160);
      }
      scheduleBlink(el);
    }, t);
  }
  function speak(el, name, line) {
    if (window.Souls && window.Souls.speak) {           // the kit's bubble: in flow after the soul, ✕ + Escape + outside tap + 8 s
      var openNow = el.parentNode && el.parentNode.querySelector(":scope > .soul-bubble");
      if (openNow) { window.Souls.close(); return; }     // second tap = quiet
      window.Souls.speak(el, line || "Aloha.", { name: name, footer: HONEST });
      return;
    }
    var parent = el.parentNode;
    if (!parent) return;
    var old = parent.querySelector(":scope > .soul-bubble");
    if (old) { old.remove(); return; } // second tap = quiet
    var b = document.createElement("div");
    b.className = "soul-bubble";
    b.setAttribute("role", "status");
    var inner = "";
    if (name) inner += "<b>" + esc(name) + "</b> ";
    inner += esc(line || "Aloha.") + "<small>" + esc(HONEST) + "</small>";
    inner += '<button type="button" aria-label="close">✕</button>';
    b.innerHTML = inner;
    b.querySelector("button").addEventListener("click", function (ev) { ev.stopPropagation(); b.remove(); });
    el.insertAdjacentElement("afterend", b);
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]; }); }

  // app.js re-renders #stage on every step: watch it and wake every new face.
  function start() {
    decorate(document);
    var stage = document.getElementById("stage") || document.body;
    if (window.MutationObserver) {
      new MutationObserver(function () { decorate(stage); }).observe(stage, { childList: true, subtree: true });
    }
    // The kit's cosmos (/assets/cosmos.js) paints one fixed canvas behind everything; when it is there the page's own
    // painted sky steps back so the butterflies show through — lightly: the blueprint keeps its own drawing identity.
    var tries = 0;
    (function look() {
      if (document.querySelector("canvas.oh-cosmos")) { document.body.classList.add("has-cosmos"); return; }
      if (++tries < 40) setTimeout(look, 250);
    })();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();

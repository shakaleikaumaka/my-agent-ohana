/* KuJo 🦊🎸 — the door's behaviour
   GPL-3.0-or-later · Built by Open Source Orchestra: Shaka Lei Kaumaka & the AI ʻohana
   Nothing here stores or transmits anything. No analytics, no cookie, no server. */

import { mountFox } from './fox.js';

(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- the fox ---------------- */
  let fox = null;
  const setFox = (state) => { try { fox && fox.set(state); } catch (_) {} };

  // the art is optional at runtime: the page must still teach if the module fails.
  (function mountTheFox() {
    const host = $('#fox');
    if (!host) return;
    try { fox = mountFox(host, { size: 'auto', state: 'idle' }); }
    catch (e) { host.textContent = '🦊'; }
  })();

  /* ---------------- lessons ---------------- */
  const lessons = $$('.lesson');
  const dots = $$('#dots li');
  let current = -1;

  const live = (msg) => { const l = $('#live'); if (l) l.textContent = msg; };

  function show(i, { scroll = true } = {}) {
    if (!lessons.length) return;
    current = Math.max(0, Math.min(lessons.length - 1, i));
    lessons.forEach((el, n) => el.classList.toggle('on', n === current));
    dots.forEach((d, n) => {
      d.classList.toggle('on', n === current);
      d.classList.toggle('done', n < current);
    });
    live(`Lesson ${current + 1} of ${lessons.length}`);
    setFox('talk');
    if (scroll) {
      const target = lessons[current];
      const y = target.getBoundingClientRect().top + window.scrollY - 18;
      window.scrollTo({ top: y, behavior: reduceMotion ? 'auto' : 'smooth' });
    }
    // a Next button at the end of each lesson, built once
    lessons.forEach((el, n) => {
      if (el.querySelector('.nextbtn')) return;
      const row = document.createElement('div');
      row.className = 'btnrow';
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn nextbtn';
      b.textContent = n === lessons.length - 1 ? 'To the gateway →' : 'Next lesson →';
      b.addEventListener('click', () => {
        if (n === lessons.length - 1) {
          const gw = $('#gateway');
          gw.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
          setFox('cheer');
        } else {
          show(n + 1);
        }
      });
      row.appendChild(b);
      el.appendChild(row);
    });
  }

  const start = $('#start');
  if (start) start.addEventListener('click', () => show(0));
  const skipTo = $('#skipTo');
  if (skipTo) skipTo.addEventListener('click', () => {
    const gw = $('#gateway');
    gw.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    setFox('cheer');
  });

  /* ---------------- quizzes ---------------- */
  $$('[data-quiz]').forEach((quiz) => {
    const note = $('.note', quiz);
    $$('.opt', quiz).forEach((btn) => {
      btn.addEventListener('click', () => {
        const right = btn.dataset.correct === '1';
        $$('.opt', quiz).forEach((b) => b.classList.remove('right', 'wrong'));
        btn.classList.add(right ? 'right' : 'wrong');
        if (right) {
          note.className = 'note ok';
          note.textContent = 'Yes. That is the rule. 🦊';
          setFox('cheer');
        } else {
          note.className = 'note no';
          note.textContent = 'Not quite — that is exactly the mistake the thieves count on. Read the line above again, then pick the other one.';
          setFox('talk');
        }
      });
    });
  });

  /* ---------------- the scam test ---------------- */
  const scamGo = $('#scamgo');
  if (scamGo) {
    scamGo.addEventListener('click', () => {
      const input = $('#scamwords');
      const verdict = $('#verdict');
      if (input) { input.value = ''; input.setAttribute('placeholder', 'cleared. it was never going anywhere.'); }
      if (verdict) { verdict.classList.add('on'); verdict.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' }); }
      setFox('shield');
    });
  }

  /* ---------------- MetaMask: EIP-6963 discovery, EIP-1193 connect ---------------- */
  const providers = new Map();          // rdns -> {info, provider}
  function discover() {
    window.addEventListener('eip6963:announceProvider', (ev) => {
      const d = ev.detail;
      if (!d || !d.info || !d.provider) return;
      providers.set(d.info.rdns || d.info.uuid, d);
    });
    window.dispatchEvent(new Event('eip6963:requestProvider'));
  }
  discover();

  function pickProvider() {
    for (const d of providers.values()) {
      const rdns = (d.info.rdns || '').toLowerCase();
      const name = (d.info.name || '').toLowerCase();
      if (rdns.includes('metamask') || name.includes('metamask')) return d.provider;
    }
    // legacy injection, still the road most phones take
    const eth = window.ethereum;
    if (eth) {
      if (Array.isArray(eth.providers) && eth.providers.length) {
        return eth.providers.find((p) => p.isMetaMask) || eth.providers[0];
      }
      return eth;
    }
    return null;
  }

  // a cub name that is the same every time for the same address — no server, no storage
  const CUBS = ['Kona', 'Pip', 'Milo', 'Nalu', 'Kai', 'Lulu', 'Bao', 'Taro', 'Suki', 'Mochi', 'Hoku', 'Coco'];
  const cubName = (addr) => {
    let h = 0;
    for (let i = 2; i < addr.length; i++) h = (h * 31 + addr.charCodeAt(i)) >>> 0;
    return CUBS[h % CUBS.length];
  };

  const connect = $('#connect');
  if (connect) {
    connect.addEventListener('click', async () => {
      const who = $('#who');
      const note = $('#humannote');
      const p = pickProvider();
      if (!p) {
        who.textContent = '';
        note.textContent = 'No MetaMask found in this browser. That is fine — lessons 1–5 need nothing. On a phone, open this page inside MetaMask’s own browser, or install it from metamask.io.';
        setFox('talk');
        return;
      }
      try {
        const accounts = await p.request({ method: 'eth_requestAccounts' });
        const addr = accounts && accounts[0];
        if (!addr) throw new Error('no account');
        let chain = '';
        try { chain = await p.request({ method: 'eth_chainId' }); } catch (_) {}
        const short = addr.slice(0, 6) + '…' + addr.slice(-4);
        who.textContent = 'Your fox is ' + cubName(addr) + ' 🦊 — connected as ' + short + (chain ? ' · chain ' + parseInt(chain, 16) : '');
        note.textContent = 'That is a greeting, not a login. We asked for your public address and nothing else — no signature, no permission, no secret, and nothing was stored. Download fox-pack.json to keep your cub.';
        setFox('cheer');
      } catch (err) {
        who.textContent = '';
        note.textContent = 'The wallet did not answer (you may have closed the request — that is allowed, and nothing happened). Try again whenever you like.';
        setFox('talk');
      }
    });
  }

  /* ---------------- what the fox would ask for (ERC-7715), shown in words ---------------- */
  const permission = $('#permission');
  if (permission) {
    permission.addEventListener('click', () => {
      const card = $('#permcard');
      card.classList.add('on');
      card.innerHTML =
        'The fox would ask for exactly this, in words you can read before you sign:' +
        '<br><br><b>“Allow KuJo to send up to 1 USDC per day, for 30 days, only to artists you have chosen. ' +
        'You can stop this at any moment, and any unused part never leaves your account.”</b>' +
        '<span class="small">Technically: ERC-7715 <code>wallet_requestExecutionPermissions</code>, an ERC-20 periodic permission with a spend-limit caveat enforcer, redeemed through ERC-7710. ' +
        'MetaMask 13.23 or later and a smart account are required. <b>We have not run a live grant yet</b> — that needs one human with their own MetaMask, and we will not pretend otherwise.</span>';
      setFox('talk');
    });
  }
})();

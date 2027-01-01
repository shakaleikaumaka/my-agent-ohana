/* Circularity Ledger 2027: living ledger at the top of the page. Plain vanilla JavaScript, no tracking. */
(function () {
  'use strict';
  var root = document.getElementById('cl27');
  if (!root) return;
  var rows = document.getElementById('cl27-rows');
  var seed = document.getElementById('cl27-seed');

  // Add received gifts as rows to #cl27-rows. The seed blooms automatically.
  function renderLedger() {
    var count = rows.querySelectorAll('tr').length;
    var bloomed = count > 0;
    document.getElementById('cl27-empty').hidden = bloomed;
    document.getElementById('cl27-bloom').hidden = !bloomed;
    seed.textContent = bloomed ? '🌺' : '🌱';
    seed.classList.toggle('is-bloom', bloomed);
    if (bloomed) {
      var bloomSeed = document.getElementById('cl27-bloom-seed');
      bloomSeed.classList.add('is-bloom');
    }
    document.getElementById('cl27-count').textContent = count === 0
      ? 'No entries yet · 暂无记录'
      : count + ' received · 已收到 ' + count + ' 笔';
  }


  // Door pages sometimes pad the body or push sections down. Keep the ledger flush with the top and full width.
  if (root.parentElement === document.body) {
    var bs = getComputedStyle(document.body);
    var pt = parseFloat(bs.paddingTop) || 0;
    var pl = parseFloat(bs.paddingLeft) || 0;
    var pr = parseFloat(bs.paddingRight) || 0;
    if (pt > 0) root.style.setProperty('margin-top', (-pt) + 'px', 'important');
    if (pl > 0 || pr > 0) {
      root.style.setProperty('margin-left', (-pl) + 'px', 'important');
      root.style.setProperty('margin-right', (-pr) + 'px', 'important');
      root.style.setProperty('width', 'calc(100% + ' + (pl + pr) + 'px)', 'important');
    }
  }

  renderLedger();
  if ('MutationObserver' in window) {
    new MutationObserver(renderLedger).observe(rows, { childList: true });
  }

  // Rest the garden animations while the ledger is off screen.
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      root.classList.toggle('cl27-asleep', !entries[0].isIntersecting);
    }, { rootMargin: '80px' }).observe(root);
  }


  // Copy the ENS name. No wallet connection and no transaction.
  root.querySelectorAll('.cl27-copy').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var value = btn.getAttribute('data-copy') || '';
      var status = btn.parentElement && btn.parentElement.parentElement
        ? btn.parentElement.parentElement.querySelector('.cl27-copy-status')
        : null;
      function say(ok) {
        if (status) status.textContent = ok ? 'Copied · 已复制' : 'Copy failed · 复制失败';
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(function () { say(true); }, function () { say(false); });
      } else {
        say(false);
      }
    });
  });

  // Old links to the swipe panel now land on the ledger at the top.
  if (location.hash === '#circularity-ledger-2027') {
    root.scrollIntoView({ block: 'start' });
  }
})();

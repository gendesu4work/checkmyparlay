// Quick tour for first-time visitors (most come from ads and have never seen the app).
// Shows once, only to visitors who are not signed in and not Pro, and never on /stats.
// A few steps light up the real parts of the page (search box, games, bet slip); the last one ends on
// "Try it free" (opens Stephen Curry's real stats page) with Pro as the second choice. Skip, Esc or × ends it at any step.
// Settings has "Replay the quick tour" (window.CMPTour.start()).
(function () {
  var root = document.documentElement;
  var DONE = 'cmp-tour-done';
  var get = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var set = function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // First element in the list that is on screen (the phone and desktop layouts put the slip in different places).
  function visible(sel) {
    var els = document.querySelectorAll(sel);
    for (var i = 0; i < els.length; i++) { var r = els[i].getBoundingClientRect(); if (r.width && r.height && getComputedStyle(els[i]).visibility !== 'hidden') return els[i]; }
    return null;
  }

  var STEPS = [
    { center: true, art: 'logo', title: 'Check your parlay before you bet',
      text: 'See how often an NBA player really hit a line in his recent games. Learn it in 30 seconds.',
      next: 'Show me how' },
    { target: '#sbox', n: 1, title: 'Search any player',
      text: 'Type a name, like <b>Stephen Curry</b>, then tap him to open his stats.' },
    { target: '.games .game', n: 2, title: 'Or start from tonight\'s games',
      text: 'Tap a game to see both rosters. Every player is one tap away.' },
    { center: true, art: 'bars', n: 3, title: 'Check the hit rate',
      text: 'Each bar is one game. <b class="t-g">Green</b> means he cleared your line, <b class="t-r">red</b> means he missed. More green, safer bet.' },
    { target: 'nav.tabs [data-tab=slip], .slipbtnh', n: 4, title: 'Build your parlay',
      text: 'Tap <b>+</b> on a player to add a bet. The slip shows how often <b>all</b> your legs hit together. Free slips hold 2 bets.' },
    { center: true, art: 'pro', title: 'You\'re ready',
      text: 'Try it free now. When you want more, Pro unlocks it all for <b>₱249 once</b>, no subscription.',
      pro: ['Today\'s best 3-leg parlay', 'Unlimited bets on your slip', 'Quarter and half stats', 'Value check vs your bookie\'s odds'],
      next: 'Try it free', alt: 'See what Pro unlocks' }
  ];

  var CSS = `
#tour{position:fixed;inset:0;z-index:9000;pointer-events:auto}
#tour .tdim{position:absolute;inset:0;background:rgb(0 0 0 / .72);opacity:0;transition:opacity .25s}
#tour.on .tdim{opacity:1}
#tour.spot .tdim{opacity:0!important}
#tour .thole{position:absolute;border-radius:14px;box-shadow:0 0 0 9999px rgb(0 0 0 / .72),0 0 0 2px var(--acc),0 0 24px 4px rgba(var(--acc-rgb),.45);pointer-events:none;opacity:0;transition:top .3s cubic-bezier(.4,0,.2,1),left .3s cubic-bezier(.4,0,.2,1),width .3s cubic-bezier(.4,0,.2,1),height .3s cubic-bezier(.4,0,.2,1),opacity .2s}
#tour.spot .thole{opacity:1}
#tour .tcard{position:absolute;left:50%;width:min(calc(100vw - 24px),400px);background:var(--panel);color:var(--ink);border:1px solid var(--line);border-radius:20px;padding:20px 20px 16px;box-shadow:0 20px 60px rgb(0 0 0 / .5);transform:translate(-50%,8px);opacity:0;transition:opacity .22s,transform .22s cubic-bezier(.2,.8,.2,1),top .3s,bottom .3s;outline:none}
#tour.on .tcard{opacity:1;transform:translate(-50%,0)}
#tour .tcard.mid{top:50%;transform:translate(-50%,calc(-50% + 8px))}
#tour.on .tcard.mid{transform:translate(-50%,-50%)}
#tour .tx{position:absolute;top:10px;right:10px;width:44px;height:44px;border-radius:12px;display:grid;place-items:center;color:var(--dim);font-size:22px;line-height:1}
#tour .tx:hover{color:var(--ink);background:var(--raise)}
#tour .tstep{margin:0 0 6px;font-size:11px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:var(--acc-tx)}
#tour h2{margin:0 44px 8px 0;font:800 26px/1.05 "Barlow Condensed",sans-serif}
#tour .tcard.mid h2{margin-right:0;text-align:center}
#tour p.tt{margin:0;color:var(--dim);font-size:15px;line-height:1.5}
#tour .tcard.mid p.tt{text-align:center}
#tour p.tt b{color:var(--ink)}
#tour .t-g{color:#3ccf7a!important}#tour .t-r{color:#ff5a5a!important}
#tour .tart{display:grid;place-items:center;margin:4px 0 14px}
#tour .tart img{width:84px;height:84px;filter:drop-shadow(0 0 24px rgba(var(--acc-rgb),.5))}
#tour .tbars{width:100%;background:var(--bg);border:1px solid var(--line);border-radius:14px;padding:12px 14px}
#tour .tbars .th{display:flex;justify-content:space-between;align-items:baseline;font-size:13px;margin-bottom:10px}
#tour .tbars .th b{font-size:14px}#tour .tbars .th span{color:#3ccf7a;font-weight:800}
#tour .tbars .tg{position:relative;display:flex;align-items:flex-end;gap:5px;height:70px}
#tour .tbars .tg i{flex:1;border-radius:4px 4px 2px 2px;background:#3ccf7a;transform-origin:bottom;animation:tgrow .5s cubic-bezier(.2,.8,.2,1) both}
#tour .tbars .tg i.m{background:#ff5a5a}
#tour .tbars .tg u{position:absolute;left:0;right:0;bottom:46%;border-top:2px dashed var(--ink);opacity:.55}
#tour .tbars small{display:block;margin-top:8px;font-size:11px;color:var(--dim);text-align:center}
@keyframes tgrow{from{transform:scaleY(0)}to{transform:scaleY(1)}}
#tour ul.tpro{list-style:none;margin:14px 0 0;padding:12px 14px;display:grid;gap:8px;border-radius:14px;background:rgba(var(--acc-rgb),.08);border:1px solid rgba(var(--acc-rgb),.35);font-size:14px}
#tour ul.tpro li{display:flex;gap:8px;align-items:center}
#tour ul.tpro li:before{content:"✓";font-weight:800;color:var(--acc-tx)}
#tour .tfoot{display:flex;align-items:center;gap:10px;margin-top:18px}
#tour .tdots{display:flex;gap:6px;margin-right:auto}
#tour .tdots i{width:7px;height:7px;border-radius:99px;background:var(--line);transition:width .25s,background .25s}
#tour .tdots i.on{width:20px;background:var(--acc)}
#tour .tbtn{min-height:44px;padding:0 18px;border-radius:12px;font-weight:700;font-size:15px;border:1px solid var(--line);background:var(--raise);color:var(--ink)}
#tour .tbtn.pri{background:var(--acc);border-color:var(--acc-tx);color:var(--acc-ink)}
#tour .tcard.mid .tfoot{flex-wrap:wrap;justify-content:center}
#tour .tcard.mid .tfoot .tbtn.pri{flex:1;min-height:50px;font-size:16px}
#tour .tcard.mid .tfoot .tbtn:not(.pri){min-height:50px}
#tour .tcard.mid{padding-top:44px}
#tour .tcard.mid .tdots{flex:1 1 100%;justify-content:center;margin:0 0 4px;order:-1}
#tour .tlink{flex:1 1 100%;min-height:44px;color:var(--acc-tx);font-weight:700;font-size:14px;background:none;border:0}
#tour .tskip{color:var(--dim);font-weight:600;font-size:14px;min-height:44px;padding:0 8px;background:none;border:0}
#tour .tcard.mid .tskip{flex:1 1 100%}
@media(prefers-reduced-motion:reduce){#tour *{transition:none!important;animation:none!important}}`;

  var el, card, hole, i = 0, target = null, lastFocus = null;

  function build() {
    if (!document.getElementById('tour-css')) { var s = document.createElement('style'); s.id = 'tour-css'; s.textContent = CSS; document.head.appendChild(s); }
    el = document.createElement('div'); el.id = 'tour';
    el.innerHTML = '<div class="tdim"></div><div class="thole"></div><div class="tcard" role="dialog" aria-modal="true" aria-labelledby="tour-h" tabindex="-1"></div>';
    document.body.appendChild(el);
    card = el.querySelector('.tcard'); hole = el.querySelector('.thole');
    el.addEventListener('click', onClick);
    addEventListener('keydown', onKey, true);
    addEventListener('resize', place); addEventListener('scroll', place, true);
  }

  // The steps that make sense right now (no games today means no games step).
  function steps() { return STEPS.filter(function (s) { return !s.target || visible(s.target); }); }

  function art(s) {
    if (s.art === 'logo') return '<div class="tart"><img src="logo-mark.png" alt="" width="84" height="84"></div>';
    if (s.art === 'bars') {
      var g = [1, 1, 0, 1, 1, 1, 0, 1, 1, 1], h = [78, 64, 30, 88, 70, 60, 36, 95, 72, 66];
      return '<div class="tart"><div class="tbars" aria-hidden="true"><div class="th"><b>S. Curry · Over 4.5 threes</b><span>8 of 10</span></div><div class="tg"><u></u>' +
        g.map(function (w, k) { return '<i class="' + (w ? '' : 'm') + '" style="height:' + h[k] + '%;animation-delay:' + (k * 40) + 'ms"></i>'; }).join('') +
        '</div><small>Example: his last 10 games</small></div></div>';
    }
    return '';
  }

  function draw() {
    var list = steps(), s = list[i], last = i === list.length - 1;
    target = s.target ? visible(s.target) : null;
    card.className = 'tcard' + (target ? '' : ' mid');
    card.innerHTML =
      '<button class="tx" data-t="skip" aria-label="Close the tour">×</button>' +
      art(s) +
      (s.n ? '<p class="tstep">Step ' + s.n + ' of 4</p>' : '') +
      '<h2 id="tour-h">' + s.title + '</h2><p class="tt">' + s.text + '</p>' +
      (s.pro ? '<ul class="tpro">' + s.pro.map(function (p) { return '<li>' + p + '</li>'; }).join('') + '</ul>' : '') +
      '<div class="tfoot"><div class="tdots" aria-hidden="true">' + list.map(function (_, k) { return '<i class="' + (k === i ? 'on' : '') + '"></i>'; }).join('') + '</div>' +
      (i > 0 && !last ? '<button class="tbtn" data-t="back">Back</button>' : '') +
      (i === 0 ? '<button class="tskip" data-t="skip">Skip</button>' : '') +
      '<button class="tbtn pri" data-t="' + (last ? 'try' : 'next') + '">' + (s.next || 'Next') + '</button>' +
      (s.alt ? '<button class="tlink" data-t="pro">' + s.alt + ' →</button>' : '') +
      '</div>';
    if (i === 0) { var sk = card.querySelector('.tskip'), pri = card.querySelector('.tbtn.pri'); card.querySelector('.tfoot').insertBefore(pri, sk); }
    el.classList.toggle('spot', !!target);
    if (target) target.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
    place();
    setTimeout(function () { (card.querySelector('.tbtn.pri') || card).focus({ preventScroll: true }); }, 30);
  }

  // Light up the target and put the card on the other half of the screen.
  function place() {
    if (!el || !target) { if (card) { card.style.top = ''; card.style.bottom = ''; } return; }
    var r = target.getBoundingClientRect(), pad = 6, vh = innerHeight;
    hole.style.top = (r.top - pad) + 'px'; hole.style.left = (r.left - pad) + 'px';
    hole.style.width = (r.width + pad * 2) + 'px'; hole.style.height = (r.height + pad * 2) + 'px';
    var below = r.top + r.height / 2 < vh / 2;
    if (below) { card.style.top = Math.min(r.bottom + 18, vh - card.offsetHeight - 12) + 'px'; card.style.bottom = ''; }
    else { card.style.bottom = Math.min(vh - r.top + 18, vh - card.offsetHeight - 12) + 'px'; card.style.top = ''; }
  }

  function close(then) {
    set(DONE, '1');
    if (!el) return;
    removeEventListener('keydown', onKey, true);
    removeEventListener('resize', place); removeEventListener('scroll', place, true);
    el.classList.remove('on');
    var gone = el; el = null;
    setTimeout(function () { gone.remove(); if (then) then(); else if (lastFocus && lastFocus.focus) lastFocus.focus(); }, reduce ? 0 : 220);
  }

  function go(d) { var n = steps().length; i = Math.max(0, Math.min(n - 1, i + d)); draw(); }

  function onClick(e) {
    var b = e.target.closest('[data-t]');
    if (!b) { if (!card.contains(e.target)) e.stopPropagation(); return; }
    var t = b.dataset.t;
    if (t === 'next') go(1);
    else if (t === 'back') go(-1);
    else if (t === 'skip') close();
    else if (t === 'try') close(function () { location.hash = 'p=3975&v=research'; }); // Stephen Curry's stats page: real value in one tap
    else if (t === 'pro') close(function () { var p = document.getElementById('probtn'); if (p) p.click(); });
  }

  function onKey(e) {
    if (!el) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); if (i < steps().length - 1) go(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    else if (e.key === 'Tab') { // keep focus inside the card
      var f = card.querySelectorAll('button'), a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  }

  function start() {
    if (el) return;
    lastFocus = document.activeElement;
    document.querySelectorAll('dialog[open]').forEach(function (d) { d.close(); });
    i = 0; build(); draw();
    requestAnimationFrame(function () { requestAnimationFrame(function () { el && el.classList.add('on'); }); });
  }

  window.CMPTour = { start: start };

  // Who sees it on their own: first visit, not signed in, not Pro, not /stats, not opened on a shared player link.
  function auto() {
    if (root.classList.contains('statsmode') || get(DONE) || get('cmp-account') || get('cmp-pro') === '1') return;
    if (/[#&]p=/.test(location.hash)) return;
    var wait = function () {
      if (root.classList.contains('intro')) return setTimeout(wait, 300); // after the logo animation, if it plays
      setTimeout(start, 700); // let the games load so the page behind the tour is real
    };
    wait();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto); else auto();
})();

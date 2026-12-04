/* Screens, dialogs, tutorials and glue between the modules. */
(function (root) {
  'use strict';
  var T = function (k, v) { return root.I18N.t(k, v); };
  var $ = function (id) { return document.getElementById(id); };
  var S = function () { return root.Store.data; };
  var A = root.Art, P = root.Progress, G = root.Game;

  /* ------------------------------------------------------------ icons */
  var ICON = {
    coin: '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="#FFC93C"/><circle cx="16" cy="16" r="14" fill="none" stroke="#E0A21E" stroke-width="2.5"/><circle cx="16" cy="16" r="10" fill="#FFD966"/><g fill="#D9901A" transform="translate(9.5 9.3) scale(.55)"><use href="#paw"/></g></svg>',
    star: '<svg viewBox="0 0 24 24"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z" fill="#FFC93C" stroke="#E0A21E" stroke-width="1.5" stroke-linejoin="round"/></svg>',
    starOff: '<svg viewBox="0 0 24 24"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z" fill="rgba(107,68,41,.18)"/></svg>',
    lock: '<svg class="lock" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><rect x="5" y="10.5" width="14" height="10" rx="3" fill="currentColor" stroke="none"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="#6B4429"><path d="M12 3.2L2.8 11a1 1 0 0 0 .7 1.8H5V20a1 1 0 0 0 1 1h4v-5h4v5h4a1 1 0 0 0 1-1v-7.2h1.5a1 1 0 0 0 .7-1.8z"/></svg>',
    gear: '<svg viewBox="0 0 24 24" fill="#6B4429"><path d="M19.4 13a7.6 7.6 0 0 0 0-2l2-1.6-2-3.4-2.4 1a7.4 7.4 0 0 0-1.7-1L15 3.5h-4l-.4 2.5a7.4 7.4 0 0 0-1.7 1l-2.4-1-2 3.4 2 1.6a7.6 7.6 0 0 0 0 2l-2 1.6 2 3.4 2.4-1a7.4 7.4 0 0 0 1.7 1l.4 2.5h4l.4-2.5a7.4 7.4 0 0 0 1.7-1l2.4 1 2-3.4zM13 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7z" transform="translate(-1 0)"/></svg>',
    trophy: '<svg viewBox="0 0 24 24"><path d="M7 3h10v5a5 5 0 0 1-10 0z" fill="#FFC93C" stroke="#D99A1E" stroke-width="1.6"/><path d="M7 5H4a3 3 0 0 0 3 4M17 5h3a3 3 0 0 1-3 4" fill="none" stroke="#D99A1E" stroke-width="1.8" stroke-linecap="round"/><path d="M10.5 13h3v3.5h-3z" fill="#D99A1E"/><rect x="7.5" y="16.5" width="9" height="4" rx="1.5" fill="#B9774A"/></svg>',
    undo: '<svg viewBox="0 0 24 24" fill="none" stroke="#6B4429" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg>',
    bulb: '<svg viewBox="0 0 24 24"><path d="M12 2.5a7 7 0 0 0-4 12.7V18h8v-2.8A7 7 0 0 0 12 2.5z" fill="#FFF3B0" stroke="#fff" stroke-width="1.8"/><rect x="8.5" y="19" width="7" height="2.6" rx="1.3" fill="#fff"/><path d="M10 11l2 2 2-2" fill="none" stroke="#F6A55B" stroke-width="1.6" stroke-linecap="round"/></svg>',
    restart: '<svg viewBox="0 0 24 24" fill="none" stroke="#6B4429" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.3-5.7"/><path d="M20 4v5h-5"/></svg>',
    map: '<svg viewBox="0 0 24 24" fill="#fff"><path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zm0 2.2l6 2V18l-6-2z"/></svg>',
    house: '<svg viewBox="0 0 24 24" fill="#fff"><path d="M12 3L2.5 11h2.5v9h5.5v-5.5h3V20H19v-9h2.5z"/><path d="M12 17.8c-1.6-1.3-2.6-2-2.6-3.1a1.3 1.3 0 0 1 2.6-.4 1.3 1.3 0 0 1 2.6.4c0 1.1-1 1.8-2.6 3.1z" fill="#F49AB5"/></svg>',
    calendar: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3.5" fill="#fff"/><rect x="3" y="5" width="18" height="5" rx="2.5" fill="#FFE07A"/><path d="M8 3v4M16 3v4" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><g fill="#8FCB72" transform="translate(8.2 11.5) scale(.32)"><use href="#paw"/></g></svg>',
    music: '<svg viewBox="0 0 24 24" fill="#6B4429"><path d="M9 17.5V5.5l11-2.5v12" fill="none" stroke="#6B4429" stroke-width="2.2"/><circle cx="6.5" cy="17.5" r="3"/><circle cx="17.5" cy="15" r="3"/></svg>',
    sound: '<svg viewBox="0 0 24 24" fill="#6B4429"><path d="M4 9h4l5-4.5v15L8 15H4z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="#6B4429" stroke-width="2.2" stroke-linecap="round"/></svg>',
    vibrate: '<svg viewBox="0 0 24 24" fill="none" stroke="#6B4429" stroke-width="2.2" stroke-linecap="round"><rect x="7.5" y="3" width="9" height="18" rx="2.5"/><path d="M4 8v8M20 8v8M1.5 10v4M22.5 10v4"/></svg>',
    globe: '<svg viewBox="0 0 24 24" fill="none" stroke="#6B4429" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="#6B4429"><path d="M12 2.5l8 3v6c0 5-3.4 8.8-8 10-4.6-1.2-8-5-8-10v-6z"/><path d="M8.5 12l2.5 2.5 4.5-5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="M8.2 10.8l7.6-4M8.2 13.2l7.6 4"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="#6B4429" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="#6B4429" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
    cart: '<svg viewBox="0 0 24 24" fill="#fff"><path d="M4 4h2.5l2 10h9.5l2-7H8" fill="none" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"/><circle cx="10" cy="18.5" r="1.8"/><circle cx="17" cy="18.5" r="1.8"/></svg>',
    tv: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"><rect x="3" y="6" width="18" height="13" rx="3"/><path d="M8 2.5l4 3.5 4-3.5"/><path d="M10 10l5 2.5-5 2.5z" fill="#fff"/></svg>',
    cat: '<svg viewBox="0 0 24 24" fill="#F6A55B"><path d="M4 3l4 5h8l4-5v9a8 8 0 0 1-16 0z"/><circle cx="9" cy="12" r="1.3" fill="#6B4429"/><circle cx="15" cy="12" r="1.3" fill="#6B4429"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="#64A34B" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg>',
    hand: '<svg viewBox="0 0 64 64"><path d="M26 8a5 5 0 0 1 10 0v20l3-1a5 5 0 0 1 6 3l1 1a5 5 0 0 1 6 4v12c0 9-7 15-15 15h-4c-6 0-10-3-13-8l-7-11a4.5 4.5 0 0 1 7-5l6 6z" fill="#FFF3E2" stroke="#6B4429" stroke-width="3" stroke-linejoin="round"/></svg>'
  };
  function icons(scope) {
    (scope || document).querySelectorAll('i[data-icon]').forEach(function (el) {
      var name = el.getAttribute('data-icon');
      if (el.dataset.done === name) return;
      el.outerHTML = ICON[name] || '';
    });
  }
  function stars(n, total) { var h = ''; for (var i = 0; i < (total || 3); i++) h += i < n ? ICON.star : ICON.starOff; return h; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ------------------------------------------------------------ state */
  var UI = { screen: 'splash', modalStack: [], level: 1, mode: 'main', dailyDef: null };
  var modalEl = $('modal');

  UI.vibrate = function (ms) { if (S().settings.vib) root.Platform.vibrate(ms); };
  UI.modalOpen = function () { return !modalEl.classList.contains('hidden'); };

  function click(el, fn, sound) {
    if (typeof el === 'string') el = $(el);
    if (!el) return;
    el.addEventListener('click', function (e) {
      root.Sound.unlock();
      if (sound !== false) root.Sound.play('button');
      fn(e);
    });
  }

  function applyTexts() {
    document.querySelectorAll('[data-t]').forEach(function (el) { el.textContent = T(el.getAttribute('data-t')); });
    document.title = T('title1') + ': ' + T('title2');
  }

  function updateCoins(animate) {
    document.querySelectorAll('.coins-val').forEach(function (el) { el.textContent = S().coins; });
    if (animate) document.querySelectorAll('.chip.coins').forEach(function (el) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); });
  }
  UI.updateCoins = updateCoins;

  /* ------------------------------------------------------------ navigation */
  function show(name) {
    document.querySelectorAll('.screen').forEach(function (s) { if (s.id !== 'splash') s.classList.toggle('on', s.id === name); });
    var prev = UI.screen;
    UI.screen = name;
    if (prev === 'game' && name !== 'game') { G.stop(); BG.stop(); }
    if (prev === 'house' && name !== 'house') root.House.close();
    if (prev === 'menu' && name !== 'menu') MenuScene.stop();
    if (name === 'menu') renderMenu();
    if (name === 'levels') renderLevels();
    if (name === 'house') renderHouse();
    updateCoins();
  }
  UI.show = show;

  UI.back = function () {
    if ($('finale')) { closeFinale(); return; }
    if ($('shop').classList.contains('open')) { $('shop').classList.remove('open'); return; }
    if (UI.modalOpen()) {
      var top = UI.modalStack[UI.modalStack.length - 1];
      if (top && top.onBack) top.onBack(); else closeModal();
      return;
    }
    if (UI.screen === 'game') { show(UI.mode === 'daily' ? 'menu' : 'levels'); return; }
    if (UI.screen === 'levels' || UI.screen === 'house') { show('menu'); return; }
    if (UI.screen === 'menu') root.Platform.exitApp();
  };

  /* ------------------------------------------------------------ modals */
  function openModal(html, opts) {
    opts = opts || {};
    modalEl.innerHTML = '<div class="card">' + (opts.noClose ? '' : '<button class="x" data-close aria-label="close">' + ICON.close + '</button>') + html + '</div>';
    modalEl.classList.remove('hidden');
    UI.modalStack = [opts];
    modalEl.querySelectorAll('[data-close]').forEach(function (b) { click(b, function () { opts.onBack ? opts.onBack() : closeModal(); }); });
    icons(modalEl);
    return modalEl.querySelector('.card');
  }
  function closeModal() { modalEl.classList.add('hidden'); modalEl.innerHTML = ''; UI.modalStack = []; }
  UI.closeModal = closeModal;
  modalEl.addEventListener('click', function (e) {
    if (e.target === modalEl) { var top = UI.modalStack[0]; if (top && !top.sticky) { top.onBack ? top.onBack() : closeModal(); } }
  });

  /* ------------------------------------------------------------ toasts */
  UI.toast = function (html, icon) {
    var t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = (icon ? ICON[icon] : '') + '<span>' + html + '</span>';
    $('toasts').appendChild(t);
    setTimeout(function () { t.classList.add('out'); setTimeout(function () { t.remove(); }, 320); }, 2600);
  };

  function achievementToasts(list) {
    list.forEach(function (a, i) {
      setTimeout(function () {
        UI.toast(esc(T('achUnlocked', { name: T('a_' + a.id) })) + ' &nbsp;<b>+' + a.reward + '</b>', 'trophy');
        root.Sound.play('coin'); updateCoins(true);
      }, 600 + i * 900);
    });
  }

  /* ------------------------------------------------------------ menu */
  function renderMenu() {
    var d = S();
    var next = Math.min(d.last || 1, d.unlocked);
    $('playSub').textContent = T('levelN', { n: next });
    $('dailyBadge').hidden = !P.dailyDoneToday();
    MenuScene.start();
  }

  var MenuScene = (function () {
    var c = $('menuCanvas'), ctx = c.getContext('2d'), on = false, t0 = 0, cats = [], dpr = 1, W = 0, H = 0, hearts = [], hitState = {};
    function layout() {
      var r = c.parentNode.getBoundingClientRect();
      dpr = Math.min(root.devicePixelRatio || 1, 2.5);
      c.width = Math.round(r.width * dpr); c.height = Math.round(r.height * dpr); W = r.width; H = r.height;
    }
    function frame() {
      if (!on) return;
      var now = performance.now(), t = (now - t0) / 1000;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      var s = Math.min(W / 3.2, H / 1.2);
      var cx = W / 2, by = H * 0.5;
      // big cushion
      ctx.fillStyle = 'rgba(120,60,20,.15)'; A.ell(ctx, cx, by + s * 0.45, s * 1.55, s * 0.18); ctx.fill();
      A.ell(ctx, cx, by + s * 0.3, s * 1.45, s * 0.32); ctx.fillStyle = '#F28C6A'; ctx.fill();
      A.ell(ctx, cx, by + s * 0.22, s * 1.3, s * 0.22); ctx.fillStyle = '#F6B26B'; ctx.fill();
      for (var i = 0; i < 8; i++) { var a = i / 8 * Math.PI * 2; A.ell(ctx, cx + Math.cos(a) * s * 0.85, by + s * 0.22 + Math.sin(a) * s * 0.13, s * 0.06, s * 0.035); ctx.fillStyle = '#FFF2D9'; ctx.fill(); }
      cats = [
        { look: 'mama', x: cx, y: by - s * 0.12, sc: 1.05 * s, face: 1 },
        { look: 0, x: cx - s * 0.82, y: by + s * 0.1, sc: s * 0.82, face: 1 },
        { look: 2, x: cx + s * 0.82, y: by + s * 0.1, sc: s * 0.82, face: -1 },
        { look: 4, x: cx - s * 0.38, y: by + s * 0.32, sc: s * 0.72, face: 1 },
        { look: 3, x: cx + s * 0.4, y: by + s * 0.33, sc: s * 0.72, face: -1 }
      ];
      cats.forEach(function (k, i) {
        var hu = hitState[k.look] || 0, happy = now < hu;
        var ht = happy ? ((now - (hu - 1200)) / 400) % 1 : 0;
        var bl = ((t * 1000 + i * 900) % 4200) < 130;
        A.drawCat(ctx, k.look, k.x, k.y, k.sc, { face: k.face, t: t + i, blink: bl, happy: happy, hop: ht, phase: i, scale: 1, look: Math.sin(t * 0.7 + i) * 0.8 });
      });
      for (var j = hearts.length - 1; j >= 0; j--) {
        var hh = hearts[j]; hh.y -= 0.7; hh.life -= 1 / 60;
        if (hh.life <= 0) { hearts.splice(j, 1); continue; }
        ctx.globalAlpha = Math.min(1, hh.life); A.drawHeart(ctx, hh.x, hh.y, 8, '#F49AB5'); ctx.globalAlpha = 1;
      }
      requestAnimationFrame(frame);
    }
    c.addEventListener('pointerdown', function (e) {
      root.Sound.unlock();
      var r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, hit = null;
      cats.forEach(function (k) { if (Math.abs(x - k.x) < k.sc * 0.4 && Math.abs(y - k.y) < k.sc * 0.45) hit = k; });
      if (hit) {
        hitState[hit.look] = performance.now() + 1200;
        root.Sound.play('meow', hit.look === 'mama' ? 0.85 : 1.15);
        hearts.push({ x: hit.x, y: hit.y - hit.sc * 0.4, life: 1.2 });
      }
    });
    return {
      start: function () { layout(); if (!on) { on = true; t0 = performance.now(); requestAnimationFrame(frame); } },
      stop: function () { on = false; },
      layout: layout
    };
  })();

  /* ------------------------------------------------------------ level select */
  function renderLevels() {
    var d = S(), html = '';
    for (var z = 1; z <= 6; z++) {
      var th = A.THEMES[z - 1];
      html += '<div class="zone' + (z === 6 ? ' dark' : '') + '" style="background:linear-gradient(160deg,' + th.bg[0] + ',' + th.bg[1] + ')">';
      html += '<div class="zone-head"><span class="zn">' + z + '</span><h2>' + esc(T('z' + z)) + '</h2><span class="zs">' + T('zoneStars', { a: P.zoneStars(z), b: 30 }) + '</span></div>';
      html += '<div class="lv-grid">';
      for (var i = (z - 1) * 10 + 1; i <= z * 10; i++) {
        var lv = d.levels[i], unlocked = i <= d.unlocked;
        var cur = unlocked && (!lv || !lv.stars) && i === d.unlocked;
        if (!unlocked) html += '<button class="lv locked" data-lv="' + i + '" aria-label="' + esc(T('locked')) + '">' + ICON.lock + '</button>';
        else html += '<button class="lv' + (cur ? ' current' : '') + '" data-lv="' + i + '">' + i + '<span class="st">' + stars(lv ? lv.stars : 0) + '</span></button>';
      }
      html += '</div></div>';
    }
    $('zones').innerHTML = html;
    $('zones').querySelectorAll('.lv').forEach(function (b) {
      click(b, function () {
        var id = +b.getAttribute('data-lv');
        if (id > S().unlocked) { root.Sound.play('bump'); b.animate && b.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(0)' }], { duration: 250 }); return; }
        startLevel(id);
      }, false);
    });
    var curZone = Math.ceil(Math.min(d.unlocked, 60) / 10);
    var zoneEl = $('zones').children[curZone - 1];
    if (zoneEl) $('zones').scrollTop = Math.max(0, zoneEl.offsetTop - 8);
  }

  /* ------------------------------------------------------------ game */
  function setGameTheme(z) {
    var th = A.THEMES[z - 1];
    $('game').classList.toggle('dark-ui', z === 6);
    BG.start(z);
    root.Sound.setTheme(z - 1);
  }

  function startLevel(id) {
    UI.mode = 'main'; UI.level = id;
    var def = P.levelDef(id), z = P.zoneOf(id);
    show('game');
    setGameTheme(z);
    $('gTitle').textContent = T('levelN', { n: id });
    $('gZone').textContent = T('z' + z);
    $('gGoal').innerHTML = ICON.star + ' ≤ <b>' + def.three + '</b>';
    S().last = id; root.Store.save();
    requestAnimationFrame(function () {
      G.start(def, 'main', z - 1);
      refreshGameHud();
      levelTutorial(id);
    });
    if (id % 10 === 1 && id > 1 && !S().tut['zone' + z]) { S().tut['zone' + z] = true; root.Store.save(); UI.toast(esc(T('zoneUnlocked', { z: T('z' + z) })), 'map'); }
  }
  UI.startLevel = startLevel;

  function startDaily() {
    UI.mode = 'daily';
    var def = P.dailyDef(), z = P.zoneOf(def.baseId);
    UI.dailyDef = def;
    show('game');
    setGameTheme(z);
    $('gTitle').textContent = T('dailyTitle');
    $('gZone').textContent = P.today();
    $('gGoal').innerHTML = ICON.star + ' ≤ <b>' + def.three + '</b>';
    requestAnimationFrame(function () { G.start(def, 'daily', z - 1); refreshGameHud(); clearTut(); });
  }

  function refreshGameHud() {
    $('gMoves').textContent = G.state ? G.state.moves : 0;
    $('btnUndo').disabled = !G.canUndo();
    var fh = S().freeHints;
    $('hintBadge').hidden = fh <= 0;
    $('hintBadge').textContent = fh;
  }

  /* ---- tutorials: short, visual, never blocking ---- */
  var tutTimer = null;
  function clearTut() { $('tut').innerHTML = ''; clearTimeout(tutTimer); document.querySelectorAll('.gfoot .glow').forEach(function (b) { b.classList.remove('glow'); }); }
  function bubble(key, where, ms) {
    var b = document.createElement('div');
    b.className = 'bubble ' + (where || 'top');
    b.textContent = T(key);
    $('tut').querySelectorAll('.bubble').forEach(function (o) { o.remove(); });
    $('tut').appendChild(b);
    if (ms) setTimeout(function () { b.remove(); }, ms);
    return b;
  }
  function seen(key) { if (S().tut[key]) return true; S().tut[key] = true; root.Store.save(); return false; }
  function levelTutorial(id) {
    clearTut();
    if (id === 1) {
      // hand that swipes up from the mother cat
      var p = G.cellXY(G.state.cats[0]);
      var hand = document.createElement('div'); hand.className = 'hand'; hand.innerHTML = ICON.hand;
      hand.style.left = (p.x + G.cell * 0.55) + 'px'; hand.style.top = (p.y + 10) + 'px';
      var trail = document.createElement('div'); trail.className = 'hand-trail'; trail.style.left = (p.x + G.cell * 0.55) + 'px'; trail.style.top = (p.y + 60) + 'px';
      $('tut').appendChild(trail); $('tut').appendChild(hand);
      bubble('tapOrSwipe', 'top');
    }
    if (id === 4) bubble('followTip', 'top', 4000);
    if (id === 8) bubble('turnTip', 'top', 4500);
    if (id === 9) {
      if (!S().tut.hint9) { S().tut.hint9 = true; if (S().freeHints < 1) S().freeHints = 1; root.Store.save(); refreshGameHud(); }
      bubble('hintTip', 'bottom', 5000); $('btnHint').classList.add('glow');
      tutTimer = setTimeout(function () { $('btnHint').classList.remove('glow'); }, 5000);
    }
    if (id === 21) bubble('gateTip', 'top', 5000);
    if (id === 31) bubble('keyTip', 'top', 5000);
  }

  G.onMove = function (res) {
    refreshGameHud();
    if (UI.level === 1 && UI.mode === 'main' && res) { $('tut').querySelectorAll('.hand,.hand-trail').forEach(function (e) { e.remove(); }); }
    if (res && $('tut').querySelector('.bubble.stuck')) $('tut').querySelector('.bubble.stuck').remove();
    if (!res) { var st = $('tut').querySelector('.bubble.stuck'); if (st) st.remove(); $('btnUndo').classList.remove('glow'); }
    if (res && UI.level === 1 && UI.mode === 'main') { var b = $('tut').querySelector('.bubble'); if (b) b.remove(); }
  };
  G.onStuck = function () {
    var b = bubble(UI.level === 5 && UI.mode === 'main' ? 'undoTip' : 'stuckTip', 'bottom');
    b.classList.add('stuck');
    $('btnUndo').classList.add('glow');
  };
  G.onBump = function () {};

  G.onWin = function (moves, hintsUsed) {
    clearTut();
    if (UI.mode === 'daily') return dailyWin(moves);
    var id = UI.level;
    var res = P.complete(id, moves, hintsUsed);
    var ach = P.checkAchievements();
    updateCoins(res.coins > 0);
    winModal(id, res);
    achievementToasts(ach);
  };

  function winModal(id, res) {
    var catsTxt = res.rescued ? T('catsRescued', { n: res.rescued }) : T('catsAlready');
    var card = openModal(
      '<div class="win-ribbon">' + esc(res.stars === 3 ? T('rescued') : T('complete')) + '</div>' +
      '<div class="win-stars">' + ICON.star + ICON.star + ICON.star + '</div>' +
      (res.newBest ? '<div class="newbest">' + esc(T('newBest')) + '</div>' : '') +
      '<div class="win-stats"><div class="stat"><div class="k">' + esc(T('moves')) + '</div><div class="v">' + res.moves + '</div></div>' +
      '<div class="stat"><div class="k">' + esc(T('coins')) + '</div><div class="v">' + ICON.coin + '+' + res.coins + '</div></div></div>' +
      '<div class="win-cats"><canvas id="winCats"></canvas><div class="t">' + esc(catsTxt) + '</div></div>' +
      '<div class="btns"><button class="btn green" id="wNext">' + esc(T('next')) + '</button>' +
      '<div class="btns two" style="margin-top:0"><button class="btn white" id="wReplay">' + ICON.restart + esc(T('replay')) + '</button><button class="btn white" id="wMenu">' + ICON.home + esc(T('menu')) + '</button></div></div>',
      { noClose: true, sticky: true, onBack: function () { closeModal(); show('levels'); } });
    var sv = card.querySelectorAll('.win-stars svg');
    for (var i = 0; i < 3; i++) (function (i) {
      if (i < res.stars) setTimeout(function () { sv[i].classList.add('on'); root.Sound.play('star', i); UI.vibrate(10); }, 350 + i * 260);
    })(i);
    if (res.coins) setTimeout(function () { root.Sound.play('coin'); }, 350 + res.stars * 260 + 100);
    drawWinCats($('winCats'), res.looks);
    click('wNext', function () {
      closeModal();
      root.Ads.afterLevel(id, function () {
        if (res.finale || (id === 60 && !S().finale)) return showFinale();
        if (id >= 60) return show('levels');
        startLevel(id + 1);
      });
    });
    click('wReplay', function () { closeModal(); startLevel(id); });
    click('wMenu', function () { closeModal(); show('menu'); });
  }

  function drawWinCats(c, looks) {
    if (!c) return;
    var r = c.getBoundingClientRect(), dpr = Math.min(root.devicePixelRatio || 1, 2.5);
    c.width = r.width * dpr; c.height = r.height * dpr;
    var ctx = c.getContext('2d'), t0 = performance.now(), all = ['mama'].concat(looks);
    var n = all.length, s = Math.min(r.height * 1.05, r.width / (n * 0.8 + 0.4));
    (function f() {
      if (!document.body.contains(c)) return;
      var t = (performance.now() - t0) / 1000;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, r.width, r.height);
      var x0 = r.width / 2 - (n - 1) * s * 0.4;
      all.forEach(function (l, i) {
        var hop = ((t * 1.6 + i * 0.18) % 1.4); hop = hop < 1 ? hop : 0;
        A.drawCat(ctx, l, x0 + i * s * 0.8, r.height * 0.55, s, { face: 1, t: t + i, happy: true, hop: hop * 0.6, phase: i, scale: l === 'mama' ? 0.92 : 0.74 });
      });
      requestAnimationFrame(f);
    })();
  }

  function dailyWin(moves) {
    var res = P.completeDaily(moves);
    var ach = P.checkAchievements();
    updateCoins(res.coins > 0);
    var stars = root.Engine.starsFor({ three: UI.dailyDef.three, two: UI.dailyDef.two }, moves);
    var card = openModal(
      '<div class="win-ribbon">' + esc(T('dailyTitle')) + '</div>' +
      '<div class="win-stars">' + ICON.star + ICON.star + ICON.star + '</div>' +
      '<p>' + esc(T('dailyDone')) + '</p>' +
      '<div class="win-stats"><div class="stat"><div class="k">' + esc(T('moves')) + '</div><div class="v">' + moves + '</div></div>' +
      '<div class="stat"><div class="k">' + esc(T('coins')) + '</div><div class="v">' + ICON.coin + '+' + res.coins + '</div></div></div>' +
      (res.first ? '' : '<div class="note">' + esc(T('dailyAgain')) + '</div>') +
      '<div class="btns"><button class="btn blue" id="dShare">' + ICON.share + esc(T('share')) + '</button>' +
      '<div class="btns two" style="margin-top:0"><button class="btn white" id="dReplay">' + ICON.restart + esc(T('replay')) + '</button><button class="btn white" id="dMenu">' + ICON.home + esc(T('menu')) + '</button></div></div>',
      { noClose: true, sticky: true, onBack: function () { closeModal(); show('menu'); } });
    var sv = card.querySelectorAll('.win-stars svg');
    for (var i = 0; i < stars; i++) (function (i) { setTimeout(function () { sv[i].classList.add('on'); root.Sound.play('star', i); }, 350 + i * 260); })(i);
    click('dShare', function () {
      var text = T('shareText', { n: moves });
      root.Platform.share(text).then(function (r) {
        if (r === 'copied') UI.toast(esc(T('copied')), 'check');
        else if (r === 'manual') openModal('<h2>' + esc(T('share')) + '</h2><p>' + esc(T('shareFail')) + '</p><p style="background:#fff;border-radius:16px;padding:12px;user-select:text;-webkit-user-select:text">' + esc(text) + '</p>', { onBack: function () { dailyWin(moves); } });
      });
    });
    click('dReplay', function () { closeModal(); startDaily(); });
    click('dMenu', function () { closeModal(); show('menu'); });
    achievementToasts(ach);
  }

  /* ---- hint flow: compute first, charge only if a way out exists ---- */
  function hintFlow() {
    if (!G.state || G.winSeq) return;
    var d = S(), dir = G.findHint();
    if (dir < 0) {
      openModal('<h2>' + esc(T('hintTitle')) + '</h2><p>' + esc(T('hintNone')) + '</p><div class="btns two"><button class="btn white" id="hUndo">' + ICON.undo + esc(T('undo')) + '</button><button class="btn" id="hRestart">' + esc(T('restart')) + '</button></div>');
      $('hUndo').disabled = !G.canUndo();
      click('hUndo', function () { closeModal(); G.undo(); });
      click('hRestart', function () { closeModal(); G.restart(); refreshGameHud(); });
      return;
    }
    var adOk = root.Ads.rewardedReady();
    var html = '<h2>' + esc(T('hintTitle')) + '</h2>';
    if (d.freeHints > 0) {
      html += '<p>' + esc(T('hintFree', { n: d.freeHints })) + '</p><div class="btns"><button class="btn green" id="hFree">' + ICON.bulb + esc(T('hintUseFree')) + '</button></div>';
    } else {
      html += '<p>' + esc(T('hintCost', { c: P.HINT_COST })) + ' &nbsp;·&nbsp; ' + ICON.coin.replace('<svg', '<svg style="width:22px;height:22px;vertical-align:-5px"') + ' ' + d.coins + '</p>';
      html += '<div class="btns"><button class="btn" id="hBuy"' + (d.coins < P.HINT_COST ? ' disabled' : '') + '>' + ICON.coin + esc(T('hintBuy', { c: P.HINT_COST })) + '</button>';
      if (d.coins < P.HINT_COST) html += '<div class="note">' + esc(T('hintNoCoins')) + '</div>';
      html += '<button class="btn blue" id="hAd"' + (adOk ? '' : ' disabled') + '>' + ICON.tv + esc(adOk ? T('hintAd') : T('hintAdNo')) + '</button></div>';
    }
    openModal(html);
    var use = function () { closeModal(); G.showHint(dir); refreshGameHud(); root.Sound.play('key'); };
    click('hFree', function () { d.freeHints--; d.stats.hintsUsed++; root.Store.save(); use(); });
    click('hBuy', function () {
      if (d.coins < P.HINT_COST) return;
      d.coins -= P.HINT_COST; d.stats.hintsUsed++; root.Store.save(); updateCoins(true); use();
    });
    click('hAd', function () {
      root.Ads.showRewarded().then(function (ok) {
        if (ok) { d.stats.hintsUsed++; root.Store.save(); UI.toast(esc(T('adReward')), 'check'); use(); }
        else { closeModal(); UI.toast(esc(T('adFailed')), 'close'); }
      });
    });
  }

  function confirmRestart() {
    if (!G.state || !G.state.moves) { G.restart(); refreshGameHud(); return; }
    openModal('<h2>' + esc(T('restartQ')) + '</h2><p>' + esc(T('restartSub')) + '</p><div class="btns two"><button class="btn white" id="rNo">' + esc(T('no')) + '</button><button class="btn" id="rYes">' + esc(T('yes')) + '</button></div>');
    click('rNo', closeModal);
    click('rYes', function () { closeModal(); G.restart(); refreshGameHud(); clearTut(); });
  }

  /* ------------------------------------------------------------ house */
  function renderHouse() {
    var d = S();
    $('houseInfo').innerHTML = ICON.cat.replace('<svg', '<svg style="width:22px;height:22px"') + ' ' + esc(T('houseCats', { n: d.catTotal }));
    $('houseEmpty').hidden = d.catTotal > 0;
    $('houseEmpty').textContent = T('houseEmpty');
    renderShop();
    requestAnimationFrame(function () { root.House.open(); });
    if (d.catTotal > 0 && !seen('houseTap')) setTimeout(function () { UI.toast(esc(T('tapCat')), 'cat'); }, 700);
  }
  function renderShop() {
    var d = S(), html = '';
    if (root.Ads.rewardedReady()) html += '<div class="item" style="grid-column:1/-1"><button class="btn blue" id="adCoins">' + ICON.tv + esc(T('adCoins', { n: P.AD_COINS })) + '</button></div>';
    root.House.items.forEach(function (it) {
      var own = d.items[it.id];
      html += '<div class="item' + (own ? ' own' : '') + '"><canvas data-item="' + it.id + '"></canvas><div class="nm">' + esc(T('it_' + it.id)) + '</div>' +
        (own ? '<button class="btn" disabled style="filter:none">' + ICON.check + esc(T('owned')) + '</button>'
          : '<button class="btn' + (d.coins >= it.price ? '' : '') + '" data-buy="' + it.id + '"' + (d.coins >= it.price ? '' : ' disabled') + '>' + ICON.coin + it.price + '</button>') + '</div>';
    });
    $('shopList').innerHTML = html;
    $('shopList').querySelectorAll('canvas[data-item]').forEach(function (c) { root.House.drawIcon(c, c.getAttribute('data-item')); });
    $('shopList').querySelectorAll('[data-buy]').forEach(function (b) {
      click(b, function () {
        var id = b.getAttribute('data-buy');
        if (P.buyItem(id)) {
          root.Sound.play('purchase'); UI.vibrate(25); updateCoins(true);
          $('shop').classList.remove('open');
          root.House.celebrate(id);
          UI.toast(esc(T('newItem')) + ' ' + esc(T('it_' + id)), 'house');
          renderShop();
          achievementToasts(P.checkAchievements());
        }
      }, false);
    });
    click('adCoins', function () {
      root.Ads.showRewarded().then(function (ok) {
        if (ok) { S().coins += P.AD_COINS; root.Store.save(); updateCoins(true); root.Sound.play('coin'); UI.toast(esc(T('adReward')), 'check'); }
        else UI.toast(esc(T('adFailed')), 'close');
        renderShop();
      });
    });
  }

  /* ------------------------------------------------------------ settings */
  function settingsModal() {
    var s = S().settings;
    var row = function (icon, key, id, on) { return '<div class="set-row"><span class="lbl">' + ICON[icon] + esc(T(key)) + '</span><button class="toggle' + (on ? ' on' : '') + '" id="' + id + '" aria-pressed="' + on + '" aria-label="' + esc(T(key)) + '"></button></div>'; };
    var html = '<h2>' + esc(T('settings')) + '</h2>' +
      row('music', 'music', 'sMusic', s.music) + row('sound', 'sfx', 'sSfx', s.sfx) + row('vibrate', 'vibration', 'sVib', s.vib) +
      '<div class="set-row"><span class="lbl">' + ICON.globe + esc(T('language')) + '</span><div class="seg"><button id="lTr" class="' + (root.I18N.get() === 'tr' ? 'on' : '') + '">TR</button><button id="lEn" class="' + (root.I18N.get() === 'en' ? 'on' : '') + '">EN</button></div></div>' +
      (root.Ads.privacyRequired() ? '<div class="set-row"><span class="lbl">' + ICON.shield + esc(T('privacy')) + '</span><button class="btn white" id="sPrivacy" style="min-height:44px;font-size:16px;padding:2px 14px">›</button></div>' : '') +
      '<div class="btns"><button class="btn green" id="sResume">' + esc(UI.screen === 'game' ? T('resume') : T('close')) + '</button></div>' +
      '<div class="note">' + esc(T('version')) + ' ' + root.APP_VERSION + '</div>';
    openModal(html);
    var tog = function (id, key, fn) { click(id, function () { s[key] = !s[key]; $(id).classList.toggle('on', s[key]); root.Store.save(); fn && fn(s[key]); }); };
    tog('sMusic', 'music', function (v) { root.Sound.setMusic(v); });
    tog('sSfx', 'sfx', function (v) { root.Sound.setSfx(v); });
    tog('sVib', 'vib', function (v) { if (v) UI.vibrate(30); });
    var setLang = function (l) { s.lang = l; root.Store.save(); root.I18N.set(l); applyTexts(); refreshScreenTexts(); settingsModal(); };
    click('lTr', function () { setLang('tr'); });
    click('lEn', function () { setLang('en'); });
    click('sPrivacy', function () { root.Ads.showPrivacy(); });
    click('sResume', closeModal);
  }
  UI.refreshSettings = function () {};

  function refreshScreenTexts() {
    if (UI.screen === 'menu') renderMenu();
    if (UI.screen === 'levels') renderLevels();
    if (UI.screen === 'house') { $('houseInfo').innerHTML = ICON.cat.replace('<svg', '<svg style="width:22px;height:22px"') + ' ' + esc(T('houseCats', { n: S().catTotal })); $('houseEmpty').textContent = T('houseEmpty'); renderShop(); }
    if (UI.screen === 'game') {
      if (UI.mode === 'daily') $('gTitle').textContent = T('dailyTitle');
      else { $('gTitle').textContent = T('levelN', { n: UI.level }); $('gZone').textContent = T('z' + P.zoneOf(UI.level)); }
    }
  }

  function achModal() {
    var d = S(), html = '<h2>' + esc(T('achTitle')) + '</h2><div style="margin-top:10px">';
    P.ACH.forEach(function (a) {
      var p = a.prog(d), done = !!d.ach[a.id], pct = Math.min(100, Math.round(p[0] / p[1] * 100));
      html += '<div class="ach' + (done ? ' done' : '') + '"><div class="ic">' + ICON.trophy + '</div><div class="tx"><b>' + esc(T('a_' + a.id)) + '</b><span>' + esc(T('a_' + a.id + '_d')) + '</span>' +
        (done ? '' : '<div class="bar"><i style="width:' + pct + '%"></i></div>') + '</div><div class="rw">' + (done ? ICON.check : ICON.coin + a.reward) + '</div></div>';
    });
    openModal(html + '</div>');
  }

  /* ------------------------------------------------------------ finale */
  function showFinale() {
    S().finale = true; root.Store.save();
    show('menu');
    var f = document.createElement('div'); f.className = 'finale'; f.id = 'finale';
    f.innerHTML = '<canvas></canvas><h2>' + esc(T('finaleTitle')) + '</h2><p>' + esc(T('finaleSub')) + '</p><button class="btn pink" id="fOk">' + esc(T('ok')) + '</button>';
    $('app').appendChild(f);
    root.Sound.play('fanfare');
    var c = f.querySelector('canvas'), ctx = c.getContext('2d'), dpr = Math.min(root.devicePixelRatio || 1, 2), parts = [], t0 = performance.now();
    var resize = function () { c.width = innerWidth * dpr; c.height = innerHeight * dpr; };
    resize();
    var looks = ['mama', 0, 1, 2, 3, 4, 5, 6];
    (function loop() {
      if (!document.body.contains(c)) return;
      var t = (performance.now() - t0) / 1000, W = innerWidth, H = innerHeight;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      if (Math.random() < 0.08) { var x = Math.random() * W, y = Math.random() * H * 0.5; for (var i = 0; i < 30; i++) { var a = Math.random() * 6.28, sp = 60 + Math.random() * 140; parts.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, l: 1.4, c: ['#FFD25E', '#F49AB5', '#8CC5D9', '#A8D98A'][i % 4] }); } root.Sound.play('star', Math.floor(Math.random() * 3)); }
      for (var j = parts.length - 1; j >= 0; j--) { var p = parts[j]; p.l -= 1 / 60; if (p.l <= 0) { parts.splice(j, 1); continue; } p.vy += 1.5; p.x += p.vx / 60; p.y += p.vy / 60; ctx.globalAlpha = Math.min(1, p.l); A.drawStar(ctx, p.x, p.y, 4, p.c); }
      ctx.globalAlpha = 1;
      var s = Math.min(W / 6, 90);
      looks.forEach(function (l, i) {
        var x = ((t * 60 + i * s * 0.9) % (W + s * 8)) - s * 4 + (i ? 0 : 0);
        x = W / 2 - (looks.length - 1) * s * 0.45 + i * s * 0.9;
        A.drawCat(ctx, l, x, H * 0.82, s, { face: 1, t: t + i, happy: true, hop: ((t * 1.5 + i * 0.15) % 1), phase: i, scale: l === 'mama' ? 0.95 : 0.75 });
      });
      requestAnimationFrame(loop);
    })();
    click('fOk', closeFinale);
  }
  function closeFinale() { var f = $('finale'); if (f) f.remove(); show('menu'); }

  /* ------------------------------------------------------------ ambient background for the game screen */
  var BG = (function () {
    var c = $('bgfx'), ctx = c.getContext('2d'), zone = 0, on = false, parts = [], last = 0, dpr = 1;
    function resize() { dpr = Math.min(root.devicePixelRatio || 1, 1.5); c.width = innerWidth * dpr; c.height = innerHeight * dpr; }
    function spawn(i) {
      var W = innerWidth, H = innerHeight;
      return { x: Math.random() * W, y: Math.random() * H, v: 0.3 + Math.random() * 0.7, s: Math.random(), p: Math.random() * 6.28, i: i };
    }
    function frame(ts) {
      if (!on) return;
      requestAnimationFrame(frame);
      if (ts - last < 33) return; // ~30 fps is plenty for ambience
      var dt = Math.min(0.1, (ts - last) / 1000); last = ts;
      var W = innerWidth, H = innerHeight, th = A.THEMES[zone - 1], t = ts / 1000;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, th.bg[0]); g.addColorStop(1, th.bg[1]);
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      parts.forEach(function (p) {
        if (zone === 1) { // sun beams + dust
          p.y -= p.v * 8 * dt; p.x += Math.sin(t + p.p) * 4 * dt; if (p.y < -5) { p.y = H + 5; p.x = Math.random() * W; }
          ctx.fillStyle = 'rgba(255,250,230,' + (0.35 + 0.3 * Math.sin(t * 2 + p.p)) + ')'; A.ell(ctx, p.x, p.y, 1.5 + p.s * 2, 1.5 + p.s * 2); ctx.fill();
        } else if (zone === 2) { // petals and leaves
          p.y += p.v * 22 * dt; p.x += Math.sin(t * 1.3 + p.p) * 18 * dt; if (p.y > H + 10) { p.y = -10; p.x = Math.random() * W; }
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(t + p.p); ctx.fillStyle = p.i % 3 ? 'rgba(120,190,90,.55)' : 'rgba(250,170,195,.7)'; A.ell(ctx, 0, 0, 5 + p.s * 3, 2.5 + p.s); ctx.fill(); ctx.restore();
        } else if (zone === 3) { // warm bokeh
          p.y -= p.v * 5 * dt; if (p.y < -30) { p.y = H + 30; p.x = Math.random() * W; }
          var r = 10 + p.s * 24, gg = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
          gg.addColorStop(0, 'rgba(255,215,140,' + (0.22 + 0.1 * Math.sin(t + p.p)) + ')'); gg.addColorStop(1, 'rgba(255,215,140,0)');
          ctx.fillStyle = gg; ctx.fillRect(p.x - r, p.y - r, r * 2, r * 2);
        } else if (zone === 4) { // sparkles
          var a = Math.max(0, Math.sin(t * 1.5 + p.p * 3));
          ctx.globalAlpha = a * 0.8; A.drawStar(ctx, p.x, p.y, 3 + p.s * 4, p.i % 2 ? '#FFFFFF' : '#FFE08A'); ctx.globalAlpha = 1;
          if (a < 0.02) { p.x = Math.random() * W; p.y = Math.random() * H; }
        } else if (zone === 5) { // light rain
          p.y += (380 + p.v * 260) * dt; p.x -= 60 * dt; if (p.y > H) { p.y = -20; p.x = Math.random() * (W + 60); }
          ctx.strokeStyle = 'rgba(255,255,255,' + (0.25 + p.s * 0.25) + ')'; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - 3, p.y + 12 + p.s * 8); ctx.stroke();
        } else if (zone === 6) { // stars + fireflies
          if (p.i % 3) { ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * (0.6 + p.s) + p.p)); A.drawStar(ctx, p.x, p.y * 0.7, 1.5 + p.s * 2.5, '#FFF6D0'); }
          else { p.x += Math.sin(t * 0.7 + p.p) * 12 * dt; p.y += Math.cos(t * 0.9 + p.p) * 10 * dt; ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 3 + p.p); ctx.fillStyle = '#FFE58A'; A.ell(ctx, p.x, p.y, 2.2, 2.2); ctx.fill(); }
          ctx.globalAlpha = 1;
        }
      });
      if (zone === 1) { // soft window light
        ctx.fillStyle = 'rgba(255,245,210,0.18)';
        ctx.beginPath(); ctx.moveTo(W * 0.1, 0); ctx.lineTo(W * 0.38, 0); ctx.lineTo(W * 0.8, H); ctx.lineTo(W * 0.45, H); ctx.fill();
      }
      if (zone === 6) { ctx.fillStyle = '#FFF6D0'; A.ell(ctx, W * 0.82, H * 0.08, 22, 22); ctx.fill(); ctx.fillStyle = A.THEMES[5].bg[0]; A.ell(ctx, W * 0.82 + 9, H * 0.08 - 5, 19, 19); ctx.fill(); }
    }
    return {
      start: function (z) { zone = z; resize(); var n = { 1: 26, 2: 18, 3: 12, 4: 22, 5: 45, 6: 40 }[z]; parts = []; for (var i = 0; i < n; i++) parts.push(spawn(i)); if (!on) { on = true; last = 0; requestAnimationFrame(frame); } },
      stop: function () { on = false; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, c.width, c.height); },
      resize: resize
    };
  })();

  /* ------------------------------------------------------------ boot */
  function bind() {
    click('btnPlay', function () { var d = S(); startLevel(Math.min(Math.max(1, d.last || 1), d.unlocked)); });
    click('btnLevels', function () { show('levels'); });
    click('btnHouse', function () { show('house'); });
    click('btnDaily', startDaily);
    click('btnSettings', settingsModal);
    click('btnAch', achModal);
    click('btnGameHome', function () { show(UI.mode === 'daily' ? 'menu' : 'levels'); });
    click('btnUndo', function () { G.undo(); refreshGameHud(); }, false);
    click('btnHint', hintFlow);
    click('btnRestart', confirmRestart);
    click('btnShop', function () { $('shop').classList.add('open'); });
    click('btnShopClose', function () { $('shop').classList.remove('open'); });
    document.querySelectorAll('[data-back]').forEach(function (b) { click(b, UI.back); });
    root.Platform.onBack(UI.back);
    root.Platform.onPause(function (hidden) {
      if (hidden) { root.Store.save(); root.Sound.suspend(); }
      else root.Sound.resume();
    });
    root.addEventListener('pagehide', function () { root.Store.save(); });
    root.addEventListener('resize', function () { if (UI.screen === 'menu') MenuScene.layout(); if (UI.screen === 'game') BG.resize(); });
    document.addEventListener('gesturestart', function (e) { e.preventDefault(); });
    document.addEventListener('dblclick', function (e) { e.preventDefault(); });
    document.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  }

  function boot() {
    icons();
    root.Store.load(function () {
      var d = S();
      root.I18N.set(d.settings.lang || root.I18N.detect());
      applyTexts();
      root.Sound.setMusic(d.settings.music);
      root.Sound.setSfx(d.settings.sfx);
      G.init($('board'), $('stage'));
      root.House.init($('roomCanvas'));
      bind();
      root.Ads.init();
      var go = function () {
        show('menu');
        $('splash').classList.add('hide');
        setTimeout(function () { $('splash').classList.remove('on'); }, 500);
      };
      var wait = Math.max(0, 900 - (performance.now() - (root.BOOT_T || 0)));
      if (document.fonts && document.fonts.ready) Promise.race([document.fonts.ready, new Promise(function (r) { setTimeout(r, 1500); })]).then(function () { setTimeout(go, wait); });
      else setTimeout(go, wait);
      // first touch anywhere unlocks audio (browsers require a gesture)
      var unlock = function () { root.Sound.unlock(); };
      document.addEventListener('pointerdown', unlock, { once: true });
    });
    if ('serviceWorker' in navigator && !root.Platform.isNative() && location.protocol === 'https:') {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    }
  }

  root.APP_VERSION = '1.0.0';
  root.BOOT_T = performance.now();
  root.UI = UI;
  boot();
})(this);

/* The playing screen: board rendering, animation, swipe input, undo, hints. */
(function (root) {
  'use strict';
  var E = root.Engine, A = root.Art;

  var G = {
    L: null, def: null, mode: 'main', state: null, history: [], queue: [],
    canvas: null, ctx: null, boardCache: null, cell: 40, ox: 0, oy: 0, dpr: 1,
    anim: null, bump: null, doorAnim: {}, particles: [], hint: null, running: false,
    visual: [], faces: [], winSeq: null, t0: 0, hintsUsed: 0, blinkAt: [], onWin: null, onMove: null,
    keysHidden: {}, theme: 0
  };

  function now() { return performance.now(); }

  G.init = function (canvas, stage) {
    G.canvas = canvas; G.ctx = canvas.getContext('2d'); G.stage = stage;
    bindInput(stage);
    root.addEventListener('resize', function () { if (G.L) G.layout(); });
  };

  G.start = function (def, mode, theme) {
    G.def = def; G.mode = mode || 'main'; G.theme = theme;
    G.L = E.parse(def);
    G.L.looks = def.looks;
    G.state = E.initialState(G.L);
    G.history = []; G.queue = []; G.anim = null; G.bump = null; G.particles = []; G.hint = null; G.winSeq = null;
    G.doorAnim = {}; G.hintsUsed = 0;
    G.faces = G.state.cats.map(function () { return 1; });
    // kittens face towards the mother at start
    for (var k = 0; k < G.state.cats.length; k++) {
      var a = G.state.cats[k], b = k === 0 ? G.state.cats[1] : G.state.cats[k - 1];
      if (b == null) continue;
      var dx = (a % G.L.w) - (b % G.L.w);
      if (k === 0) G.faces[k] = dx > 0 ? 1 : dx < 0 ? -1 : 1; else G.faces[k] = dx > 0 ? -1 : dx < 0 ? 1 : G.faces[k - 1] || 1;
    }
    G.blinkAt = G.state.cats.map(function () { return now() + 1000 + Math.random() * 3000; });
    G.layout();
    G.running = true;
    G.t0 = now();
    requestAnimationFrame(frame);
  };

  G.stop = function () { G.running = false; };

  G.layout = function () {
    var r = G.stage.getBoundingClientRect();
    var dpr = Math.min(root.devicePixelRatio || 1, 2.5);
    G.dpr = dpr;
    G.canvas.width = Math.round(r.width * dpr); G.canvas.height = Math.round(r.height * dpr);
    G.canvas.style.width = r.width + 'px'; G.canvas.style.height = r.height + 'px';
    var pad = 14;
    var cell = Math.floor(Math.min((r.width - pad * 2) / G.L.w, (r.height - pad * 2) / G.L.h, 78));
    G.cell = Math.max(cell, 18);
    G.ox = Math.round((r.width - G.cell * G.L.w) / 2);
    G.oy = Math.round((r.height - G.cell * G.L.h) / 2);
    G.cssW = r.width; G.cssH = r.height;
    buildBoardCache();
  };

  function cellXY(i) { return { x: G.ox + (i % G.L.w) * G.cell + G.cell / 2, y: G.oy + Math.floor(i / G.L.w) * G.cell + G.cell / 2 }; }
  G.cellXY = cellXY;

  /* static layers (frame, floor, obstacles) drawn once per level/resize */
  function buildBoardCache() {
    var L = G.L, s = G.cell, th = A.THEMES[G.theme], dpr = G.dpr;
    var c = document.createElement('canvas');
    c.width = G.canvas.width; c.height = G.canvas.height;
    var ctx = c.getContext('2d');
    ctx.scale(dpr, dpr);
    var i, x, y, p;
    // frame: union of rounded squares around every cell of the room
    var pad = Math.max(6, s * 0.18);
    ctx.save();
    ctx.shadowColor = 'rgba(70,40,20,0.28)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
    ctx.fillStyle = th.frame;
    for (i = 0; i < L.cells.length; i++) {
      if (L.cells[i] === E.T.VOID) continue;
      p = cellXY(i);
      A.rr(ctx, p.x - s / 2 - pad, p.y - s / 2 - pad, s + pad * 2, s + pad * 2, pad * 1.4); ctx.fill();
    }
    ctx.restore();
    ctx.fillStyle = th.frameLight;
    for (i = 0; i < L.cells.length; i++) {
      if (L.cells[i] === E.T.VOID) continue;
      p = cellXY(i);
      A.rr(ctx, p.x - s / 2 - pad * 0.45, p.y - s / 2 - pad * 0.45, s + pad * 0.9, s + pad * 0.9, pad); ctx.fill();
    }
    // floor
    for (i = 0; i < L.cells.length; i++) {
      if (L.cells[i] === E.T.VOID) continue;
      x = i % L.w; y = Math.floor(i / L.w);
      A.drawFloor(ctx, th, G.ox + x * s, G.oy + y * s, s, x, y, L.id || 0);
    }
    // inner soft vignette along the frame
    ctx.strokeStyle = 'rgba(0,0,0,0.06)'; ctx.lineWidth = 2;
    for (i = 0; i < L.cells.length; i++) {
      if (L.cells[i] === E.T.VOID) continue;
      x = i % L.w; y = Math.floor(i / L.w);
      if (y === 0 || L.cells[i - L.w] === E.T.VOID) { ctx.beginPath(); ctx.moveTo(G.ox + x * s, G.oy + y * s + 1); ctx.lineTo(G.ox + x * s + s, G.oy + y * s + 1); ctx.stroke(); }
    }
    // obstacles, top to bottom so lower ones overlap upper ones
    for (i = 0; i < L.cells.length; i++) {
      if (L.cells[i] !== E.T.WALL) continue;
      p = cellXY(i);
      A.drawObject(ctx, th, p.x, p.y, s, A.hash(i + 3, (L.id || 1) * 31));
    }
    G.boardCache = c;
  }

  /* ---------------------------------------------------------- input */
  var touch = null;
  function bindInput(el) {
    el.addEventListener('pointerdown', function (e) {
      if (!G.running) return;
      touch = { x: e.clientX, y: e.clientY, used: false, id: e.pointerId, t: now() };
      root.Sound && root.Sound.unlock();
    });
    el.addEventListener('pointermove', function (e) {
      if (!touch || touch.used || e.pointerId !== touch.id) return;
      var dx = e.clientX - touch.x, dy = e.clientY - touch.y;
      var th = Math.max(18, G.cell * 0.35);
      if (Math.abs(dx) < th && Math.abs(dy) < th) return;
      touch.used = true;
      G.input(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0));
    });
    var end = function (e) {
      if (!touch || e.pointerId !== touch.id) return;
      if (!touch.used && now() - touch.t < 400) {
        // tap on a cell next to the mother walks there
        var r = G.canvas.getBoundingClientRect();
        var x = e.clientX - r.left - G.ox, y = e.clientY - r.top - G.oy;
        var cx = Math.floor(x / G.cell), cy = Math.floor(y / G.cell);
        var m = G.state.cats[0], mx = m % G.L.w, my = Math.floor(m / G.L.w);
        var ddx = cx - mx, ddy = cy - my;
        if (Math.abs(ddx) + Math.abs(ddy) === 1) G.input(ddx === 1 ? 1 : ddx === -1 ? 3 : ddy === 1 ? 2 : 0);
      }
      touch = null;
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', function () { touch = null; });
    root.addEventListener('keydown', function (e) {
      if (!G.running || root.UI && root.UI.modalOpen()) return;
      var map = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3, w: 0, d: 1, s: 2, a: 3 };
      if (map.hasOwnProperty(e.key)) { e.preventDefault(); G.input(map[e.key]); }
      if (e.key === 'z' || e.key === 'Backspace') G.undo();
    });
  }

  G.input = function (d) {
    if (!G.running || G.winSeq) return;
    if (G.queue.length < 8) G.queue.push(d);
  };

  function processQueue(t) {
    if (G.anim || G.winSeq || !G.queue.length) return;
    var d = G.queue.shift();
    var prev = G.state;
    var res = E.move(G.L, prev, d);
    if (!res) {
      var why = E.blockReason(G.L, prev.cats, prev.keys, d);
      G.bump = { d: d, t: t, why: why, cell: E.neighbor(G.L, prev.cats[0], d) };
      G.queue.length = 0;
      root.Sound && root.Sound.play('bump');
      root.UI && root.UI.vibrate(12);
      G.onBump && G.onBump(why);
      return;
    }
    G.history.push({ state: prev, faces: G.faces.slice() });
    G.state = res.state;
    // facing: horizontal moves turn the cat; kittens inherit the facing of the cat ahead
    var nf = G.faces.slice();
    if (d === 1) nf[0] = 1; else if (d === 3) nf[0] = -1;
    for (var k = G.faces.length - 1; k >= 1; k--) {
      var from = prev.cats[k], to = res.state.cats[k];
      var dx = (to % G.L.w) - (from % G.L.w);
      if (dx > 0) nf[k] = 1; else if (dx < 0) nf[k] = -1;
    }
    G.faces = nf;
    var dur = G.queue.length > 1 ? 65 : G.queue.length ? 90 : 135;
    G.anim = { from: prev.cats, to: res.state.cats, t: t, dur: dur };
    G.hint = null;
    root.Sound && root.Sound.play('move');
    if (res.picked >= 0) {
      var p = cellXY(res.state.cats[0]);
      burst(p.x, p.y, A.KEY_COL[res.picked], 14, 'star');
      root.Sound && root.Sound.play('key');
      root.UI && root.UI.vibrate(20);
      res.opened.forEach(function (di) { G.doorAnim[di] = { t: t + 180 }; });
      setTimeout(function () { root.Sound && root.Sound.play('door'); }, 200);
    }
    G.onMove && G.onMove(res);
    if (res.win) startWin(t);
    else if (!E.hasAnyMove(G.L, G.state)) { G.onStuck && G.onStuck(); }
  }

  G.undo = function () {
    if (G.winSeq || !G.history.length) { root.Sound && root.Sound.play('bump'); return false; }
    G.queue.length = 0;
    var h = G.history.pop();
    var cur = G.state;
    // doors that were opened by the undone move close again
    for (var di in G.doorAnim) if (!(h.state.keys & (1 << G.L.doorColor[di]))) delete G.doorAnim[di];
    G.anim = { from: cur.cats, to: h.state.cats, t: now(), dur: 110 };
    G.state = h.state; G.faces = h.faces; G.hint = null; G.bump = null;
    root.Sound && root.Sound.play('pop');
    G.onMove && G.onMove(null);
    return true;
  };

  G.restart = function () {
    G.start(G.def, G.mode, G.theme);
    G.onMove && G.onMove(null);
  };

  G.canUndo = function () { return G.history.length > 0 && !G.winSeq; };

  /* Next move towards the exit, or -1 if there is no way out from here. */
  G.findHint = function () {
    var sol = E.solve(G.L, G.state, 400000);
    if (!sol || !sol.path.length) return -1;
    return sol.path[0];
  };
  G.showHint = function (d) {
    G.hint = { d: d, t: now(), cell: E.neighbor(G.L, G.state.cats[0], d) };
    G.hintsUsed++;
  };

  function startWin(t) {
    G.winSeq = { t: t + 140, step: 0, cats: G.state.cats.slice(), gone: 0, done: false };
    G.queue.length = 0;
    root.Sound && root.Sound.play('win');
    root.UI && root.UI.vibrate(30);
  }

  function burst(x, y, color, n, type) {
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2, sp = 40 + Math.random() * 110;
      G.particles.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60, life: 0.7 + Math.random() * 0.5, age: 0, color: color, type: type, r: 3 + Math.random() * 4 });
    }
  }
  G.burst = burst;

  /* ---------------------------------------------------------- frame */
  var last = 0;
  function frame(ts) {
    if (!G.running) return;
    var t = now(), dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
    if (G.anim && t - G.anim.t >= G.anim.dur) G.anim = null;
    processQueue(t);
    updateWin(t);
    draw(t, dt);
    requestAnimationFrame(frame);
  }

  function updateWin(t) {
    var W = G.winSeq;
    if (!W || W.done) return;
    var stepDur = 120;
    if (t < W.t) return;
    if (G.anim) return;
    // the cat at the exit goes in, everyone else walks one step along the trail
    var n = W.cats.length;
    if (W.gone >= n) {
      if (t - W.t > 380) { W.done = true; G.onWin && G.onWin(G.state.moves, G.hintsUsed); }
      return;
    }
    var p = cellXY(G.L.exit);
    burst(p.x, p.y - G.cell * 0.2, '#F49AB5', 6, 'heart');
    root.Sound && root.Sound.play('star', Math.min(2, W.gone % 3));
    W.gone++;
    var from = W.cats.slice(), to = W.cats.slice();
    for (var k = n - 1; k >= W.gone; k--) to[k] = from[k - 1];
    W.cats = to;
    if (W.gone < n) G.anim = { from: from, to: to, t: t, dur: stepDur, win: true };
    W.t = t + (W.gone < n ? stepDur : 0);
  }

  function lookFor(k) { return k === 0 ? 'mama' : (G.L.looks ? G.L.looks[k - 1] : (k - 1) % 7); }

  function draw(t, dt) {
    var ctx = G.ctx, s = G.cell, L = G.L, tt = (t - G.t0) / 1000;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, G.canvas.width, G.canvas.height);
    if (G.boardCache) ctx.drawImage(G.boardCache, 0, 0);
    ctx.setTransform(G.dpr, 0, 0, G.dpr, 0, 0);
    var i, p;
    // exit
    p = cellXY(L.exit); A.drawExit(ctx, p.x, p.y, s, tt, A.THEMES[G.theme]);
    // gates
    for (i = 0; i < L.gates.length; i++) { p = cellXY(L.gates[i]); A.drawGate(ctx, p.x, p.y, s, L.gateDir[L.gates[i]], tt); }
    // doors
    for (i = 0; i < L.doors.length; i++) {
      var di = L.doors[i]; p = cellXY(di);
      var open = 0;
      if (G.state.keys & (1 << L.doorColor[di])) {
        var da = G.doorAnim[di];
        open = da ? Math.max(0, Math.min(1, (t - da.t) / 380)) : 1;
      }
      var wob = 0;
      if (G.bump && G.bump.why === 'door' && G.bump.cell === di) wob = Math.sin((t - G.bump.t) / 30) * Math.max(0, 1 - (t - G.bump.t) / 300) * s * 0.04;
      A.drawDoor(ctx, p.x + wob, p.y, s, L.doorColor[di], open);
    }
    // keys not yet collected
    for (i = 0; i < L.keys.length; i++) {
      var ki = L.keys[i];
      if (G.state.keys & (1 << L.keyColor[ki])) continue;
      p = cellXY(ki); A.drawKey(ctx, p.x, p.y, s, L.keyColor[ki], tt + i);
    }
    // bump flash on gates/walls
    if (G.bump && t - G.bump.t < 300 && G.bump.cell >= 0 && (G.bump.why === 'gate' || G.bump.why === 'wall')) {
      p = cellXY(G.bump.cell);
      ctx.fillStyle = 'rgba(255,120,120,' + (0.35 * (1 - (t - G.bump.t) / 300)) + ')';
      A.rr(ctx, p.x - s * 0.45, p.y - s * 0.45, s * 0.9, s * 0.9, s * 0.15); ctx.fill();
    }
    // hint highlight
    if (G.hint && G.hint.cell >= 0) {
      var hp = cellXY(G.hint.cell), mp = cellXY(G.state.cats[0]);
      var pulse = 0.5 + 0.5 * Math.sin((t - G.hint.t) / 160);
      ctx.save();
      ctx.fillStyle = 'rgba(255,230,120,' + (0.35 + pulse * 0.3) + ')';
      ctx.strokeStyle = 'rgba(255,190,60,0.95)'; ctx.lineWidth = 3;
      A.rr(ctx, hp.x - s * 0.46, hp.y - s * 0.46, s * 0.92, s * 0.92, s * 0.18); ctx.fill(); ctx.stroke();
      drawArrow(ctx, mp.x, mp.y, hp.x, hp.y, s, pulse);
      ctx.restore();
    }
    // cats (draw in order of screen y so lower ones overlap)
    var n = G.state.cats.length, list = [];
    var W = G.winSeq, cats = W ? W.cats : G.state.cats;
    var ap = G.anim ? Math.min(1, (t - G.anim.t) / G.anim.dur) : 1;
    var ease = ap < 1 ? 1 - Math.pow(1 - ap, 2.2) : 1;
    for (var k = 0; k < n; k++) {
      if (W && k < W.gone && !(G.anim && G.anim.win && k === W.gone - 1 && ap < 1)) continue;
      var to = cats[k], from = G.anim ? G.anim.from[k] : to;
      var a = cellXY(from), b = cellXY(to);
      var lag = Math.max(0, Math.min(1, (ease * 1.12 - k * 0.025)));
      var x = a.x + (b.x - a.x) * lag, y = a.y + (b.y - a.y) * lag;
      var hop = (from !== to && ap < 1) ? ap : 0;
      var scale = 1;
      if (W && k === W.gone - 1 && G.anim && G.anim.win) scale = 1 - ap;
      list.push({ k: k, x: x, y: y, hop: hop, scale: scale });
    }
    list.sort(function (p1, p2) { return p1.y - p2.y; });
    for (i = 0; i < list.length; i++) {
      var c = list[i], kk = c.k;
      var bx = 0, by = 0;
      if (kk === 0 && G.bump && t - G.bump.t < 200) {
        var bp = (t - G.bump.t) / 200, amt = Math.sin(bp * Math.PI) * s * 0.12;
        bx = E.DX[G.bump.d] * amt; by = E.DY[G.bump.d] * amt;
      }
      if (t > G.blinkAt[kk]) { G.blinkAt[kk] = t + 2200 + Math.random() * 3500; }
      var blink = G.blinkAt[kk] - t > 2200 + 0 && false;
      var bl = (t % 4000 + kk * 700) % 4000 < 120;
      var happy = !!W;
      if (c.scale <= 0.02) continue;
      ctx.save();
      if (c.scale < 1) { ctx.translate(c.x, c.y); ctx.scale(c.scale, c.scale); ctx.translate(-c.x, -c.y); ctx.globalAlpha = c.scale; }
      A.drawCat(ctx, lookFor(kk), c.x + bx, c.y + by - s * 0.04, s, {
        face: G.faces[kk] || 1, t: tt + kk * 0.37, hop: c.hop, blink: bl || blink, happy: happy, phase: kk,
        look: kk === 0 && G.bump && t - G.bump.t < 300 ? (G.faces[0] || 1) : null,
        tilt: kk === 0 && G.bump && t - G.bump.t < 300 ? Math.sin((t - G.bump.t) / 40) * 0.12 : 0
      });
      ctx.restore();
    }
    // particles
    for (i = G.particles.length - 1; i >= 0; i--) {
      var q = G.particles[i];
      q.age += dt; if (q.age > q.life) { G.particles.splice(i, 1); continue; }
      q.vy += 160 * dt; q.x += q.vx * dt; q.y += q.vy * dt;
      var al = 1 - q.age / q.life;
      ctx.globalAlpha = al;
      if (q.type === 'heart') A.drawHeart(ctx, q.x, q.y, q.r * 1.3, q.color);
      else if (q.type === 'star') A.drawStar(ctx, q.x, q.y, q.r * 1.4, q.color);
      else { ctx.fillStyle = q.color; A.ell(ctx, q.x, q.y, q.r, q.r); ctx.fill(); }
      ctx.globalAlpha = 1;
    }
  }

  function drawArrow(ctx, x1, y1, x2, y2, s, pulse) {
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / len, uy = dy / len;
    var sx = x1 + ux * s * 0.3, sy = y1 + uy * s * 0.3, ex = x2 + ux * s * (0.05 + pulse * 0.08), ey = y2 + uy * s * (0.05 + pulse * 0.08);
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = s * 0.16; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex - ux * s * 0.12, ey - uy * s * 0.12); ctx.stroke();
    ctx.strokeStyle = '#FF9F43'; ctx.lineWidth = s * 0.09;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex - ux * s * 0.12, ey - uy * s * 0.12); ctx.stroke();
    ctx.fillStyle = '#FF9F43'; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = s * 0.04;
    ctx.beginPath(); ctx.moveTo(ex + ux * s * 0.12, ey + uy * s * 0.12);
    ctx.lineTo(ex - ux * s * 0.14 - uy * s * 0.16, ey - uy * s * 0.14 + ux * s * 0.16);
    ctx.lineTo(ex - ux * s * 0.14 + uy * s * 0.16, ey - uy * s * 0.14 - ux * s * 0.16);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  root.Game = G;
})(this);

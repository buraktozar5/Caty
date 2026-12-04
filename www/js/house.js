/* Cat House: a cosy room that fills up with bought items and rescued cats. */
(function (root) {
  'use strict';
  var A = root.Art;

  var ITEM_LIST = [
    { id: 'cushion', price: 60 }, { id: 'ball', price: 80 }, { id: 'flower', price: 100 },
    { id: 'post', price: 150 }, { id: 'bed', price: 200 }, { id: 'window', price: 250 }, { id: 'hut', price: 320 }
  ];
  // spots in room coordinates (0..1); sleep = cats may nap there
  var SPOTS = {
    mat: { x: 0.24, y: 0.8, sleep: true }, bowl: { x: 0.84, y: 0.9 },
    cushion: { x: 0.52, y: 0.9, sleep: true }, ball: { x: 0.4, y: 0.7 }, flower: { x: 0.62, y: 0.53 },
    post: { x: 0.1, y: 0.64 }, bed: { x: 0.72, y: 0.7, sleep: true }, window: { x: 0.3, y: 0.43, sleep: true, high: true },
    hut: { x: 0.8, y: 0.6 }
  };

  var H = {
    canvas: null, ctx: null, running: false, cats: [], particles: [], w: 0, h: 0, dpr: 1, t0: 0, pop: {}, rotateAt: 0
  };

  H.items = ITEM_LIST;

  H.init = function (canvas) {
    H.canvas = canvas; H.ctx = canvas.getContext('2d');
    canvas.addEventListener('pointerdown', onTap);
    root.addEventListener('resize', function () { if (H.running) H.layout(); });
  };

  H.layout = function () {
    var r = H.canvas.parentNode.getBoundingClientRect();
    H.dpr = Math.min(root.devicePixelRatio || 1, 2.5);
    H.canvas.width = Math.round(r.width * H.dpr); H.canvas.height = Math.round(r.height * H.dpr);
    H.canvas.style.width = r.width + 'px'; H.canvas.style.height = r.height + 'px';
    H.w = r.width; H.h = r.height;
  };

  function owned(id) { return id === 'mat' || id === 'bowl' || !!root.Store.data.items[id]; }

  function chooseCats() {
    var types = root.Store.data.catTypes.slice();
    var list = ['mama'];
    // shuffle and show at most 4 kittens at once; the rest take turns
    for (var i = types.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var tmp = types[i]; types[i] = types[j]; types[j] = tmp; }
    H.waiting = types.slice(4);
    types.slice(0, 4).forEach(function (t) { list.push(t); });
    H.cats = list.map(function (look, i) { return newCat(look, i); });
  }

  function newCat(look, i) {
    return { look: look, x: 0.2 + Math.random() * 0.6, y: 0.66 + Math.random() * 0.24, state: 'sit', until: performance.now() + 1500 + Math.random() * 3000,
      face: Math.random() < 0.5 ? 1 : -1, tx: 0, ty: 0, happyUntil: 0, phase: i * 1.7, fade: 0, spot: null, yawnUntil: 0 };
  }

  H.open = function () {
    H.layout();
    chooseCats();
    H.running = true; H.t0 = performance.now(); H.rotateAt = performance.now() + 20000;
    requestAnimationFrame(frame);
  };
  H.close = function () { H.running = false; };

  H.celebrate = function (id) {
    H.pop[id] = performance.now();
    var s = SPOTS[id];
    if (s) confetti(s.x * H.w, s.y * H.h);
  };

  function confetti(x, y) {
    var cols = ['#F49AB5', '#FFD25E', '#8CC5D9', '#A8D98A', '#F6A55B'];
    for (var i = 0; i < 26; i++) {
      var a = Math.random() * Math.PI * 2, sp = 60 + Math.random() * 160;
      H.particles.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 120, age: 0, life: 1 + Math.random() * 0.6, c: cols[i % 5], type: i % 3 ? 'dot' : 'star', r: 3 + Math.random() * 3 });
    }
  }

  function onTap(e) {
    var r = H.canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    root.Sound && root.Sound.unlock();
    var s = catSize();
    for (var i = H.cats.length - 1; i >= 0; i--) {
      var c = H.cats[i], cx = c.x * H.w, cy = c.y * H.h;
      if (Math.abs(x - cx) < s * 0.45 && Math.abs(y - cy) < s * 0.5) {
        c.happyUntil = performance.now() + 1300; c.state = 'sit'; c.until = performance.now() + 1500; c.spot = null;
        root.Sound && root.Sound.play('meow', c.look === 'mama' ? 0.85 : 1.1 + Math.random() * 0.2);
        root.UI && root.UI.vibrate(10);
        for (var k = 0; k < 4; k++) H.particles.push({ x: cx + (Math.random() - 0.5) * s * 0.4, y: cy - s * 0.4, vx: (Math.random() - 0.5) * 40, vy: -60 - Math.random() * 40, age: 0, life: 1.1, c: '#F49AB5', type: 'heart', r: 5, float: true });
        return;
      }
    }
  }

  function catSize() { return Math.min(H.w * 0.24, H.h * 0.17); }

  function think(c, t) {
    if (t < c.until || c.state === 'walk') return;
    var r = Math.random();
    var sleepSpots = Object.keys(SPOTS).filter(function (k) { return SPOTS[k].sleep && owned(k) && !H.cats.some(function (o) { return o !== c && o.spot === k; }); });
    if (r < 0.3 && sleepSpots.length) {
      var k = sleepSpots[Math.floor(Math.random() * sleepSpots.length)];
      c.spot = k; c.state = 'walk'; c.tx = SPOTS[k].x; c.ty = SPOTS[k].y - (SPOTS[k].high ? 0.03 : 0.02); c.next = 'sleep';
    } else if (r < 0.62) {
      c.spot = null; c.state = 'walk'; c.tx = 0.12 + Math.random() * 0.76; c.ty = 0.64 + Math.random() * 0.28; c.next = 'sit';
      if (owned('ball') && Math.random() < 0.4) { c.tx = SPOTS.ball.x + (Math.random() < 0.5 ? -0.12 : 0.12); c.ty = SPOTS.ball.y + 0.04; c.next = 'watch'; }
    } else if (r < 0.75) {
      c.state = 'sit'; c.yawnUntil = t + 1100; c.until = t + 2500;
    } else {
      c.state = 'sit'; c.until = t + 2000 + Math.random() * 3000;
    }
  }

  function update(c, t, dt) {
    c.fade = Math.min(1, c.fade + dt * 2);
    think(c, t);
    if (c.state === 'walk') {
      var dx = c.tx - c.x, dy = c.ty - c.y, d = Math.sqrt(dx * dx + dy * dy);
      if (c.spot === 'window' && d < 0.2) { c.x = c.tx; c.y = c.ty; d = 0; }
      if (d < 0.01) {
        c.state = c.next || 'sit'; c.until = t + (c.state === 'sleep' ? 7000 + Math.random() * 6000 : 2500 + Math.random() * 3000);
      } else {
        var sp = 0.09 * dt;
        c.x += dx / d * Math.min(sp, d); c.y += dy / d * Math.min(sp, d);
        if (Math.abs(dx) > 0.005) c.face = dx > 0 ? 1 : -1;
      }
    }
    if (c.state === 'sleep' && t > c.until) { c.state = 'sit'; c.spot = null; c.yawnUntil = t + 1000; c.until = t + 2000; c.y = Math.max(c.y, 0.64); }
  }

  function frame() {
    if (!H.running) return;
    var t = performance.now(), dt = Math.min(0.05, (t - (H.last || t)) / 1000); H.last = t;
    if (t > H.rotateAt && H.waiting && H.waiting.length) {
      // swap one kitten for another so every rescued cat gets screen time
      var idx = 1 + Math.floor(Math.random() * (H.cats.length - 1));
      var out = H.cats[idx];
      H.waiting.push(out.look);
      H.cats[idx] = newCat(H.waiting.shift(), idx);
      H.rotateAt = t + 20000;
    }
    H.cats.forEach(function (c) { update(c, t, dt); });
    draw(t, dt);
    requestAnimationFrame(frame);
  }

  function drawRoom(ctx, t) {
    var w = H.w, h = H.h, wallH = h * 0.5;
    // wall
    var g = ctx.createLinearGradient(0, 0, 0, wallH);
    g.addColorStop(0, '#FFE7D1'); g.addColorStop(1, '#FBD9BE');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, wallH);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    for (var x = 0; x < w; x += 34) ctx.fillRect(x, 0, 14, wallH);
    for (var yy = 30; yy < wallH - 20; yy += 60) for (var xx = 20 + (yy / 60 % 2) * 30; xx < w; xx += 60) A.drawPaw(ctx, xx, yy, 6, 'rgba(230,160,130,0.25)');
    // window
    var wx = w * 0.3, wy = h * 0.2, ww = Math.min(w * 0.34, 170), wh = h * 0.2;
    A.rr(ctx, wx - ww / 2 - 8, wy - wh / 2 - 8, ww + 16, wh + 16, 14); ctx.fillStyle = '#FFFFFF'; ctx.fill();
    var sky = ctx.createLinearGradient(0, wy - wh / 2, 0, wy + wh / 2);
    sky.addColorStop(0, '#9FD3F0'); sky.addColorStop(1, '#D9F0FB');
    A.rr(ctx, wx - ww / 2, wy - wh / 2, ww, wh, 8); ctx.fillStyle = sky; ctx.fill();
    ctx.save(); A.rr(ctx, wx - ww / 2, wy - wh / 2, ww, wh, 8); ctx.clip();
    var cl = ((t / 1000) * 6) % (ww + 80) - 40;
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    A.ell(ctx, wx - ww / 2 + cl, wy - wh * 0.15, 22, 9); ctx.fill(); A.ell(ctx, wx - ww / 2 + cl + 16, wy - wh * 0.22, 15, 9); ctx.fill();
    ctx.fillStyle = '#9ED68A'; A.ell(ctx, wx, wy + wh * 0.62, ww * 0.7, wh * 0.3); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(wx - 3, wy - wh / 2, 6, wh); ctx.fillRect(wx - ww / 2, wy - 3, ww, 6);
    // curtains
    ctx.fillStyle = '#F49AB5';
    ctx.beginPath(); ctx.moveTo(wx - ww / 2 - 14, wy - wh / 2 - 14); ctx.lineTo(wx - ww / 2 + 16, wy - wh / 2 - 14); ctx.quadraticCurveTo(wx - ww / 2 - 4, wy, wx - ww / 2 + 6, wy + wh / 2 + 10); ctx.lineTo(wx - ww / 2 - 14, wy + wh / 2 + 10); ctx.fill();
    ctx.beginPath(); ctx.moveTo(wx + ww / 2 + 14, wy - wh / 2 - 14); ctx.lineTo(wx + ww / 2 - 16, wy - wh / 2 - 14); ctx.quadraticCurveTo(wx + ww / 2 + 4, wy, wx + ww / 2 - 6, wy + wh / 2 + 10); ctx.lineTo(wx + ww / 2 + 14, wy + wh / 2 + 10); ctx.fill();
    // sunbeam
    ctx.fillStyle = 'rgba(255,240,190,0.22)';
    ctx.beginPath(); ctx.moveTo(wx - ww / 2, wy + wh / 2); ctx.lineTo(wx + ww / 2, wy + wh / 2); ctx.lineTo(wx + ww * 0.9, h * 0.95); ctx.lineTo(wx - ww * 0.1, h * 0.95); ctx.fill();
    // picture frame
    var px = w * 0.72, py = h * 0.19;
    A.rr(ctx, px - 34, py - 26, 68, 52, 6); ctx.fillStyle = '#C58A5C'; ctx.fill();
    A.rr(ctx, px - 28, py - 20, 56, 40, 4); ctx.fillStyle = '#FFF6EA'; ctx.fill();
    A.drawHeart(ctx, px, py + 2, 10, '#F49AB5');
    // baseboard + floor
    ctx.fillStyle = '#E3A877'; ctx.fillRect(0, wallH - 10, w, 12);
    var fg = ctx.createLinearGradient(0, wallH, 0, h);
    fg.addColorStop(0, '#DDA472'); fg.addColorStop(1, '#E9B98A');
    ctx.fillStyle = fg; ctx.fillRect(0, wallH + 2, w, h - wallH);
    ctx.strokeStyle = 'rgba(140,80,40,0.16)'; ctx.lineWidth = 1.5;
    for (var y = wallH + 24, row = 0; y < h; y += 26, row++) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y);
      for (var x2 = (row % 2) * 60; x2 < w; x2 += 120) { ctx.moveTo(x2, y - 26); ctx.lineTo(x2, y); }
      ctx.stroke();
    }
    // rug
    ctx.fillStyle = '#F7C6A3'; A.ell(ctx, w * 0.5, h * 0.79, w * 0.36, h * 0.1); ctx.fill();
    ctx.strokeStyle = '#F2A07B'; ctx.lineWidth = 4; ctx.setLineDash([2, 8]); A.ell(ctx, w * 0.5, h * 0.79, w * 0.32, h * 0.085); ctx.stroke(); ctx.setLineDash([]);
  }

  function draw(t, dt) {
    var ctx = H.ctx, tt = (t - H.t0) / 1000;
    ctx.setTransform(H.dpr, 0, 0, H.dpr, 0, 0);
    drawRoom(ctx, t);
    var s = Math.min(H.w, H.h * 0.8) * 0.3;
    // drawables sorted by y: items + cats
    var list = [];
    Object.keys(SPOTS).forEach(function (id) {
      if (!owned(id)) return;
      var sp = SPOTS[id];
      list.push({ y: sp.y - (id === 'bed' || id === 'cushion' || id === 'mat' ? 0.05 : 0), draw: function () {
        var p = H.pop[id], sc = 1;
        if (p) { var a = (t - p) / 500; sc = a < 1 ? 0.3 + 0.7 * (1 - Math.pow(1 - a, 3)) + Math.sin(a * Math.PI) * 0.15 : 1; }
        ctx.save(); ctx.translate(sp.x * H.w, sp.y * H.h); ctx.scale(sc, sc);
        A.ITEMS[id === 'mat' ? 'mat' : id](ctx, 0, 0, s, tt);
        ctx.restore();
      } });
    });
    var cs = catSize();
    H.cats.forEach(function (c) {
      list.push({ y: c.y + (c.spot === 'window' ? 0.3 : 0.001), draw: function () {
        ctx.save(); ctx.globalAlpha = c.fade;
        var happy = t < c.happyUntil;
        var hop = happy ? ((t - (c.happyUntil - 1300)) / 450) % 1 : (c.state === 'walk' ? ((t / 380 + c.phase) % 1) * 0.35 : 0);
        A.drawCat(ctx, c.look, c.x * H.w, c.y * H.h - cs * 0.12, cs, {
          face: c.face, t: tt + c.phase, happy: happy, sleep: c.state === 'sleep', open: t < c.yawnUntil, hop: hop,
          look: c.state === 'watch' ? (SPOTS.ball.x > c.x ? 1 : -1) : null, phase: c.phase,
          scale: c.look === 'mama' ? 0.95 : 0.78
        });
        if (c.state === 'sleep') {
          ctx.fillStyle = 'rgba(120,100,160,' + (0.5 + 0.3 * Math.sin(tt * 2)) + ')';
          ctx.font = '700 ' + Math.round(cs * 0.16) + 'px "Baloo 2", sans-serif';
          var zz = (tt * 0.6 + c.phase) % 1;
          ctx.fillText('z', c.x * H.w + cs * 0.25, c.y * H.h - cs * (0.35 + zz * 0.25));
          ctx.fillText('z', c.x * H.w + cs * 0.35, c.y * H.h - cs * (0.5 + zz * 0.25));
        }
        ctx.restore();
      } });
    });
    list.sort(function (a, b) { return a.y - b.y; });
    list.forEach(function (d) { d.draw(); });
    for (var i = H.particles.length - 1; i >= 0; i--) {
      var q = H.particles[i];
      q.age += dt; if (q.age > q.life) { H.particles.splice(i, 1); continue; }
      if (!q.float) q.vy += 260 * dt;
      q.x += q.vx * dt; q.y += q.vy * dt;
      ctx.globalAlpha = 1 - q.age / q.life;
      if (q.type === 'heart') A.drawHeart(ctx, q.x, q.y, q.r * 1.4, q.c);
      else if (q.type === 'star') A.drawStar(ctx, q.x, q.y, q.r * 1.6, q.c);
      else { ctx.fillStyle = q.c; ctx.fillRect(q.x - q.r / 2, q.y - q.r / 2, q.r, q.r * 1.6); }
      ctx.globalAlpha = 1;
    }
  }

  /* small preview of an item for the shop list */
  H.drawIcon = function (canvas, id) {
    var dpr = Math.min(root.devicePixelRatio || 1, 2.5), size = 56;
    canvas.width = size * dpr; canvas.height = size * dpr;
    var ctx = canvas.getContext('2d'); ctx.scale(dpr, dpr);
    var yOff = { post: 50, hut: 50, flower: 48, window: 32 }[id] || 34;
    var sc = { post: 48, hut: 50, flower: 60 }[id] || 56;
    A.ITEMS[id](ctx, size / 2, yOff, sc, 0);
  };

  root.House = H;
})(this);

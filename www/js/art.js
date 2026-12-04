/* Original vector art drawn with Canvas 2D: cats, themed floors and furniture.
 * Everything is code-drawn, so it stays sharp on every screen density. */
(function (root) {
  'use strict';

  function hex(c) { c = c.replace('#', ''); return [parseInt(c.substr(0, 2), 16), parseInt(c.substr(2, 2), 16), parseInt(c.substr(4, 2), 16)]; }
  function shade(c, amt) {
    var r = hex(c), f = amt < 0 ? 0 : 255, p = Math.abs(amt);
    return 'rgb(' + Math.round((f - r[0]) * p + r[0]) + ',' + Math.round((f - r[1]) * p + r[1]) + ',' + Math.round((f - r[2]) * p + r[2]) + ')';
  }
  function rgba(c, a) { var r = hex(c); return 'rgba(' + r[0] + ',' + r[1] + ',' + r[2] + ',' + a + ')'; }
  function hash(a, b) { var h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function rr(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function ell(ctx, x, y, rx, ry) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, Math.PI * 2); }

  /* ------------------------------------------------------------ cats */
  var LOOKS = {
    mama: { base: '#F6C08E', light: '#FFF3E2', dark: '#E39A5E', eye: '#6B4A2B', ears: 'point', tail: 'fluffy', mama: true, belly: true, stripes: 'soft' },
    0: { base: '#F7C850', light: '#FFFBF0', dark: '#E2A62C', eye: '#4A3420', ears: 'point', tail: 'thin', belly: true, tipTail: true, socks: true },
    1: { base: '#A2ABB6', light: '#FFFFFF', dark: '#7D8692', eye: '#3D6B4E', ears: 'round', tail: 'fluffy', mask: true, belly: true },
    2: { base: '#3E3A46', light: '#FFFFFF', dark: '#24212A', eye: '#5FA35A', ears: 'point', tail: 'thin', tux: true, belly: true, socks: true, bow: '#E86A7E' },
    3: { base: '#BE8653', light: '#F6E2C8', dark: '#83552F', eye: '#3F5A2A', ears: 'point', tail: 'ringed', stripes: 'tabby', belly: true },
    4: { base: '#FFF0D9', light: '#FFFFFF', dark: '#E8CFAE', eye: '#4C7FB8', ears: 'round', tail: 'fluffy', ribbon: '#F49AB5' },
    5: { base: '#FFFFFF', light: '#FFFFFF', dark: '#D9D2CA', eye: '#6B4A2B', ears: 'point', tail: 'thin', calico: true },
    6: { base: '#8FA3C4', light: '#DCE5F2', dark: '#6A7FA2', eye: '#E6B730', ears: 'round', tail: 'curl', belly: true, collar: '#F2C94C' }
  };
  var KIT_ORDER = [0, 1, 2, 3, 4, 5, 6];

  /* Draw a cat centred at (x, y) in a cell of size s.
   * o: {face:1|-1, t:time, hop:0..1, blink:bool, happy:bool, sleep:bool, look:-1..1, scale} */
  function drawCat(ctx, lookId, x, y, s, o) {
    o = o || {};
    var L = LOOKS[lookId] || LOOKS[0];
    var face = o.face || 1, t = o.t || 0, k = (o.scale || (L.mama ? 0.98 : 0.8)) * s;
    var hop = o.hop || 0, lift = Math.sin(hop * Math.PI) * 0.16 * k;
    var squash = o.squash || (hop > 0 ? 1 - Math.sin(hop * Math.PI) * 0.06 : 1);
    var breathe = o.sleep ? Math.sin(t * 2) * 0.015 : Math.sin(t * 3 + x * 0.1) * 0.01;
    var outline = shade(L.dark, -0.35);
    var lw = Math.max(1, k * 0.028);

    ctx.save();
    // ground shadow
    ctx.fillStyle = 'rgba(60,35,20,' + (0.2 - lift / k * 0.4) + ')';
    ell(ctx, x, y + k * 0.36, k * (0.3 - lift / k * 0.3), k * 0.075); ctx.fill();
    ctx.translate(x, y - lift);
    ctx.scale(1 / squash * (1 + breathe), squash * (1 - breathe));
    ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.lineCap = 'round';

    // tail
    var sway = Math.sin(t * (o.happy ? 9 : 2.4) + (o.phase || 0)) * (o.sleep ? 0.03 : 0.1);
    var tx = -face * 0.2 * k, ty = 0.26 * k;
    ctx.beginPath(); ctx.moveTo(tx, ty);
    var c1x = -face * (0.46 + sway) * k, c1y = 0.3 * k, ex = -face * (0.36 + sway * 1.6) * k, ey = (L.tail === 'curl' ? -0.12 : -0.08) * k;
    if (o.sleep) { c1x = -face * 0.1 * k; c1y = 0.5 * k; ex = face * 0.25 * k; ey = 0.38 * k; }
    ctx.quadraticCurveTo(c1x, c1y, ex, ey);
    var tw = (L.tail === 'fluffy' ? 0.15 : 0.1) * k;
    ctx.strokeStyle = outline; ctx.lineWidth = tw + lw * 2; ctx.stroke();
    ctx.strokeStyle = L.base; ctx.lineWidth = tw; ctx.stroke();
    if (L.tail === 'ringed') {
      ctx.strokeStyle = L.dark; ctx.lineWidth = tw; ctx.setLineDash([tw * 0.5, tw * 0.7]); ctx.stroke(); ctx.setLineDash([]);
    }
    if (L.tipTail || L.calico) { ell(ctx, ex, ey, tw * 0.55, tw * 0.55); ctx.fillStyle = L.calico ? '#2E2A30' : L.light; ctx.fill(); }
    if (L.tail === 'curl' && !o.sleep) { ctx.beginPath(); ctx.arc(ex + face * tw * 0.4, ey - tw * 0.2, tw * 0.6, 0, Math.PI * 1.5); ctx.strokeStyle = L.base; ctx.lineWidth = tw * 0.8; ctx.stroke(); }
    ctx.lineWidth = lw;

    // body
    var by = 0.17 * k, brx = 0.27 * k, bry = (o.sleep ? 0.18 : 0.22) * k;
    ell(ctx, 0, by + (o.sleep ? 0.05 * k : 0), brx, bry);
    ctx.fillStyle = L.base; ctx.fill(); ctx.strokeStyle = outline; ctx.stroke();
    ctx.save(); ell(ctx, 0, by + (o.sleep ? 0.05 * k : 0), brx, bry); ctx.clip();
    if (L.belly || L.tux) { ell(ctx, face * 0.03 * k, by + 0.1 * k, brx * 0.55, bry * 0.85); ctx.fillStyle = L.light; ctx.fill(); }
    if (L.stripes === 'tabby') {
      ctx.strokeStyle = L.dark; ctx.lineWidth = 0.045 * k;
      for (var i = -1; i <= 1; i++) { ctx.beginPath(); ctx.arc(-face * 0.2 * k, by + i * 0.09 * k, 0.12 * k, -0.6, 0.6); ctx.stroke(); }
    }
    if (L.stripes === 'soft') {
      ctx.strokeStyle = rgba(L.dark, 0.55); ctx.lineWidth = 0.035 * k;
      for (i = 0; i < 2; i++) { ctx.beginPath(); ctx.arc(-face * 0.22 * k, by - 0.03 * k + i * 0.09 * k, 0.1 * k, -0.5, 0.5); ctx.stroke(); }
    }
    if (L.calico) {
      ctx.fillStyle = '#E99A4B'; ell(ctx, -face * 0.16 * k, by - 0.08 * k, 0.13 * k, 0.11 * k); ctx.fill();
      ctx.fillStyle = '#2E2A30'; ell(ctx, face * 0.18 * k, by + 0.1 * k, 0.09 * k, 0.08 * k); ctx.fill();
    }
    ctx.restore();

    // paws
    var pawY = 0.36 * k;
    [-1, 1].forEach(function (sd) {
      var step = hop > 0 ? Math.sin(hop * Math.PI * 2 + sd) * 0.03 * k : 0;
      ell(ctx, sd * 0.11 * k + face * 0.02 * k, pawY - Math.max(0, step), 0.075 * k, 0.05 * k);
      ctx.fillStyle = (L.socks || L.tux) ? L.light : L.base; ctx.fill(); ctx.strokeStyle = outline; ctx.stroke();
    });

    // head
    var hx = face * 0.035 * k, hy = (o.sleep ? 0.08 : -0.1) * k, hrx = 0.31 * k, hry = 0.265 * k;
    var tilt = (o.tilt || 0) + (o.sleep ? face * 0.25 : 0);
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(tilt);
    // ears
    var twitch = Math.max(0, Math.sin(t * 1.3 + (o.phase || 0) * 3) - 0.96) * 6;
    [-1, 1].forEach(function (sd) {
      var tipX = sd * 0.24 * k, tipY = -0.42 * k + (sd === face ? twitch * 0.02 * k : 0);
      ctx.beginPath();
      ctx.moveTo(sd * 0.27 * k, -0.06 * k);
      if (L.ears === 'round') {
        ctx.quadraticCurveTo(sd * 0.3 * k, tipY - 0.02 * k, tipX * 0.8, tipY + 0.02 * k);
        ctx.quadraticCurveTo(sd * 0.1 * k, tipY + 0.04 * k, sd * 0.05 * k, -0.22 * k);
      } else {
        ctx.lineTo(tipX, tipY);
        ctx.lineTo(sd * 0.04 * k, -0.22 * k);
      }
      ctx.closePath(); ctx.fillStyle = L.calico && sd === -1 ? '#E99A4B' : (L.tux ? L.base : L.base); ctx.fill(); ctx.strokeStyle = outline; ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(sd * 0.23 * k, -0.12 * k); ctx.lineTo(tipX * 0.92, tipY * 0.82); ctx.lineTo(sd * 0.09 * k, -0.22 * k); ctx.closePath();
      ctx.fillStyle = '#F7A9B4'; ctx.fill();
    });
    // face shape
    ell(ctx, 0, 0, hrx, hry); ctx.fillStyle = L.base; ctx.fill(); ctx.strokeStyle = outline; ctx.stroke();
    ctx.save(); ell(ctx, 0, 0, hrx, hry); ctx.clip();
    if (L.mask) { ctx.beginPath(); ctx.moveTo(0, -0.12 * k); ctx.lineTo(-0.2 * k, 0.3 * k); ctx.lineTo(0.2 * k, 0.3 * k); ctx.closePath(); ctx.fillStyle = L.light; ctx.fill(); }
    if (L.tux) { ell(ctx, 0, 0.14 * k, 0.17 * k, 0.15 * k); ctx.fillStyle = L.light; ctx.fill(); ctx.beginPath(); ctx.moveTo(0, -0.1 * k); ctx.lineTo(-0.06 * k, 0.05 * k); ctx.lineTo(0.06 * k, 0.05 * k); ctx.fill(); }
    if (L.belly && !L.mask && !L.tux) { ell(ctx, 0, 0.12 * k, 0.16 * k, 0.11 * k); ctx.fillStyle = L.light; ctx.fill(); }
    if (L.stripes === 'tabby') {
      ctx.strokeStyle = L.dark; ctx.lineWidth = 0.035 * k;
      ctx.beginPath(); ctx.moveTo(-0.07 * k, -0.24 * k); ctx.lineTo(-0.04 * k, -0.15 * k); ctx.moveTo(0, -0.26 * k); ctx.lineTo(0, -0.15 * k); ctx.moveTo(0.07 * k, -0.24 * k); ctx.lineTo(0.04 * k, -0.15 * k); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-0.31 * k, -0.02 * k); ctx.lineTo(-0.22 * k, 0); ctx.moveTo(0.31 * k, -0.02 * k); ctx.lineTo(0.22 * k, 0); ctx.stroke();
    }
    if (L.stripes === 'soft') {
      ctx.strokeStyle = rgba(L.dark, 0.6); ctx.lineWidth = 0.03 * k;
      ctx.beginPath(); ctx.moveTo(-0.05 * k, -0.25 * k); ctx.lineTo(-0.03 * k, -0.17 * k); ctx.moveTo(0.05 * k, -0.25 * k); ctx.lineTo(0.03 * k, -0.17 * k); ctx.stroke();
    }
    if (L.calico) { ctx.fillStyle = '#E99A4B'; ell(ctx, -0.18 * k, -0.12 * k, 0.15 * k, 0.12 * k); ctx.fill(); ctx.fillStyle = '#2E2A30'; ell(ctx, 0.2 * k, -0.17 * k, 0.11 * k, 0.09 * k); ctx.fill(); }
    ctx.restore();

    // eyes
    var look = (o.look != null ? o.look : face) * 0.018 * k;
    var ey2 = -0.02 * k, ex2 = 0.115 * k;
    var blink = o.blink || o.sleep;
    [-1, 1].forEach(function (sd) {
      var cx = sd * ex2 + look;
      if (o.happy || blink) {
        ctx.beginPath(); ctx.strokeStyle = '#3A2A22'; ctx.lineWidth = 0.032 * k;
        if (o.happy && !o.sleep) ctx.arc(cx, ey2 + 0.02 * k, 0.05 * k, Math.PI * 1.1, Math.PI * 1.9);
        else ctx.arc(cx, ey2 - 0.01 * k, 0.05 * k, Math.PI * 0.15, Math.PI * 0.85);
        ctx.stroke();
      } else {
        var erx = (L.mama ? 0.058 : 0.064) * k, ery = (L.mama ? 0.07 : 0.078) * k;
        ell(ctx, cx, ey2, erx, ery); ctx.fillStyle = '#2B2024'; ctx.fill();
        ell(ctx, cx, ey2 + ery * 0.25, erx * 0.75, ery * 0.55); ctx.fillStyle = L.eye; ctx.fill();
        ell(ctx, cx - erx * 0.3, ey2 - ery * 0.35, erx * 0.38, ery * 0.32); ctx.fillStyle = '#FFFFFF'; ctx.fill();
        ell(ctx, cx + erx * 0.35, ey2 + ery * 0.3, erx * 0.16, ery * 0.14); ctx.fill();
        if (L.mama) { ctx.strokeStyle = '#3A2A22'; ctx.lineWidth = 0.02 * k; ctx.beginPath(); ctx.moveTo(cx + sd * erx * 0.8, ey2 - ery * 0.7); ctx.lineTo(cx + sd * erx * 1.35, ey2 - ery * 1.05); ctx.stroke(); }
      }
    });
    // cheeks
    ctx.fillStyle = 'rgba(247,140,160,0.45)';
    ell(ctx, -0.2 * k + look, 0.07 * k, 0.05 * k, 0.03 * k); ctx.fill();
    ell(ctx, 0.2 * k + look, 0.07 * k, 0.05 * k, 0.03 * k); ctx.fill();
    // nose + mouth
    var nx = look * 1.2, ny = 0.055 * k;
    ctx.beginPath(); ctx.moveTo(nx - 0.028 * k, ny - 0.018 * k); ctx.lineTo(nx + 0.028 * k, ny - 0.018 * k); ctx.lineTo(nx, ny + 0.012 * k); ctx.closePath();
    ctx.fillStyle = '#E87B8C'; ctx.fill();
    ctx.strokeStyle = '#5A3A30'; ctx.lineWidth = 0.02 * k;
    ctx.beginPath();
    if (o.happy || o.open) {
      ctx.moveTo(nx - 0.04 * k, ny + 0.03 * k); ctx.quadraticCurveTo(nx, ny + 0.1 * k, nx + 0.04 * k, ny + 0.03 * k); ctx.closePath();
      ctx.fillStyle = '#C9566A'; ctx.fill(); ctx.stroke();
    } else {
      ctx.arc(nx - 0.022 * k, ny + 0.018 * k, 0.022 * k, 0, Math.PI * 0.9);
      ctx.moveTo(nx + 0.044 * k, ny + 0.018 * k);
      ctx.arc(nx + 0.022 * k, ny + 0.018 * k, 0.022 * k, 0, Math.PI * 0.9);
      ctx.stroke();
    }
    // whiskers
    ctx.strokeStyle = rgba('#5A3A30', 0.45); ctx.lineWidth = 0.012 * k;
    [-1, 1].forEach(function (sd) {
      ctx.beginPath();
      ctx.moveTo(sd * 0.17 * k, 0.06 * k); ctx.lineTo(sd * 0.33 * k, 0.03 * k);
      ctx.moveTo(sd * 0.17 * k, 0.09 * k); ctx.lineTo(sd * 0.33 * k, 0.11 * k);
      ctx.stroke();
    });
    // accessories
    if (L.ribbon) {
      ctx.save(); ctx.translate(0.17 * k, -0.22 * k); ctx.rotate(0.3);
      ctx.fillStyle = L.ribbon; ctx.strokeStyle = shade(L.ribbon, -0.3); ctx.lineWidth = lw * 0.8;
      [-1, 1].forEach(function (sd) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(sd * 0.09 * k, -0.05 * k); ctx.lineTo(sd * 0.09 * k, 0.05 * k); ctx.closePath(); ctx.fill(); ctx.stroke(); });
      ell(ctx, 0, 0, 0.025 * k, 0.025 * k); ctx.fill();
      ctx.restore();
    }
    ctx.restore(); // head

    // collars & bows (on the neck)
    var neckY = hy + 0.24 * k;
    if (L.mama) {
      ctx.strokeStyle = '#E8687F'; ctx.lineWidth = 0.045 * k;
      ctx.beginPath(); ctx.arc(hx, neckY - 0.3 * k, 0.3 * k, Math.PI * 0.32, Math.PI * 0.68); ctx.stroke();
      // heart tag
      var hX = hx, hY = neckY + 0.02 * k, hs = 0.045 * k;
      ctx.fillStyle = '#FFD45E'; ctx.beginPath();
      ctx.moveTo(hX, hY + hs); ctx.bezierCurveTo(hX - hs * 1.6, hY - hs * 0.2, hX - hs * 0.6, hY - hs * 1.3, hX, hY - hs * 0.4);
      ctx.bezierCurveTo(hX + hs * 0.6, hY - hs * 1.3, hX + hs * 1.6, hY - hs * 0.2, hX, hY + hs); ctx.fill();
      ctx.strokeStyle = '#C7952A'; ctx.lineWidth = lw * 0.6; ctx.stroke();
    }
    if (L.collar) {
      ctx.strokeStyle = '#5B6FB0'; ctx.lineWidth = 0.035 * k;
      ctx.beginPath(); ctx.arc(hx, neckY - 0.3 * k, 0.3 * k, Math.PI * 0.34, Math.PI * 0.66); ctx.stroke();
      drawStar(ctx, hx, neckY + 0.02 * k, 0.04 * k, L.collar);
    }
    if (L.bow) {
      ctx.fillStyle = L.bow; var bx = hx, byy = neckY - 0.01 * k;
      [-1, 1].forEach(function (sd) { ctx.beginPath(); ctx.moveTo(bx, byy); ctx.lineTo(bx + sd * 0.08 * k, byy - 0.045 * k); ctx.lineTo(bx + sd * 0.08 * k, byy + 0.045 * k); ctx.closePath(); ctx.fill(); });
      ell(ctx, bx, byy, 0.022 * k, 0.022 * k); ctx.fillStyle = shade(L.bow, -0.2); ctx.fill();
    }
    ctx.restore();
  }

  function drawStar(ctx, x, y, r, color) {
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r * 0.45 : r;
      ctx.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
    }
    ctx.closePath(); ctx.fillStyle = color; ctx.fill();
  }

  /* ------------------------------------------------------------ themes */
  var THEMES = [
    { // 1 cozy home
      bg: ['#FFE9CF', '#F8CFA6'], frame: '#B97A4E', frameLight: '#D99B6A',
      floor: ['#E9B98A', '#E2AF7E'], seam: 'rgba(140,80,40,0.18)', floorType: 'planks',
      objects: ['cushion', 'pot', 'crate', 'books', 'basket'], accent: '#F28C6A'
    },
    { // 2 tiny garden
      bg: ['#E3F6D5', '#B9E3A6'], frame: '#7FAE5B', frameLight: '#9CCB74',
      floor: ['#A8D98A', '#9ED07F'], seam: 'rgba(60,110,40,0.12)', floorType: 'grass',
      objects: ['bush', 'flowers', 'rock', 'bush', 'stump'], accent: '#F5A3B8'
    },
    { // 3 old library
      bg: ['#F4E4CC', '#D9BB94'], frame: '#7A5134', frameLight: '#9A6B47',
      floor: ['#D8B38A', '#CDA67C'], seam: 'rgba(90,55,25,0.2)', floorType: 'parquet',
      objects: ['shelf', 'shelf', 'bookstack', 'globe', 'lamp'], accent: '#E8B04A'
    },
    { // 4 sweet shop
      bg: ['#FFE8EE', '#F9C9D6'], frame: '#D98AA0', frameLight: '#EFA9BC',
      floor: ['#FFF4EA', '#FBE3E6'], seam: 'rgba(200,120,140,0.14)', floorType: 'tiles',
      objects: ['shelfShop', 'gift', 'jar', 'gift', 'cake'], accent: '#7FC8C2'
    },
    { // 5 rainy street
      bg: ['#C9D3EE', '#8E96C8'], frame: '#5C6494', frameLight: '#7880B2',
      floor: ['#B5BDD8', '#ABB3D0'], seam: 'rgba(60,60,110,0.2)', floorType: 'cobble',
      objects: ['crateBlue', 'umbrella', 'planter', 'mailbox', 'barrel'], accent: '#FFC872'
    },
    { // 6 starry park
      bg: ['#3A3F7A', '#1F2350'], frame: '#2C3166', frameLight: '#4A4F8E',
      floor: ['#5E8F6E', '#578868'], seam: 'rgba(20,40,40,0.2)', floorType: 'nightgrass',
      objects: ['tree', 'lampPost', 'bushNight', 'bench', 'tree'], accent: '#FFD56B'
    }
  ];

  function drawFloor(ctx, th, x, y, s, gx, gy, seed) {
    var alt = (gx + gy) % 2;
    ctx.fillStyle = th.floor[alt]; ctx.fillRect(x, y, s + 0.5, s + 0.5);
    ctx.strokeStyle = th.seam; ctx.lineWidth = Math.max(1, s * 0.025);
    var h = hash(gx * 13 + seed, gy * 7);
    switch (th.floorType) {
      case 'planks':
        ctx.fillStyle = th.floor[(gy % 2)]; ctx.fillRect(x, y, s + 0.5, s + 0.5);
        ctx.beginPath(); ctx.moveTo(x, y + s * 0.5); ctx.lineTo(x + s, y + s * 0.5);
        var off = ((gy * 2) % 3) * 0.33;
        ctx.moveTo(x + s * off, y); ctx.lineTo(x + s * off, y + s * 0.5);
        ctx.moveTo(x + s * ((off + 0.5) % 1), y + s * 0.5); ctx.lineTo(x + s * ((off + 0.5) % 1), y + s);
        ctx.stroke();
        break;
      case 'grass':
        if (h < 0.5) {
          ctx.strokeStyle = 'rgba(70,130,50,0.35)'; ctx.beginPath();
          var gxp = x + s * (0.2 + h), gyp = y + s * (0.3 + h * 0.8);
          ctx.moveTo(gxp, gyp); ctx.lineTo(gxp - s * 0.04, gyp - s * 0.1); ctx.moveTo(gxp, gyp); ctx.lineTo(gxp + s * 0.04, gyp - s * 0.11);
          ctx.stroke();
        }
        if (h > 0.9) { drawFlowerDot(ctx, x + s * 0.7, y + s * 0.7, s * 0.05, '#FFFFFF'); }
        else if (h > 0.84) { drawFlowerDot(ctx, x + s * 0.3, y + s * 0.75, s * 0.05, '#F9D65C'); }
        break;
      case 'parquet':
        ctx.beginPath();
        if (alt) { ctx.moveTo(x, y + s / 3); ctx.lineTo(x + s, y + s / 3); ctx.moveTo(x, y + 2 * s / 3); ctx.lineTo(x + s, y + 2 * s / 3); }
        else { ctx.moveTo(x + s / 3, y); ctx.lineTo(x + s / 3, y + s); ctx.moveTo(x + 2 * s / 3, y); ctx.lineTo(x + 2 * s / 3, y + s); }
        ctx.stroke();
        break;
      case 'tiles':
        ctx.strokeRect(x + 1, y + 1, s - 2, s - 2);
        if (alt) { ctx.fillStyle = 'rgba(255,255,255,0.5)'; ell(ctx, x + s / 2, y + s / 2, s * 0.06, s * 0.06); ctx.fill(); }
        break;
      case 'cobble':
        ctx.fillStyle = 'rgba(255,255,255,0.13)';
        for (var i = 0; i < 4; i++) {
          var cx = x + s * (0.27 + (i % 2) * 0.46 + (gy % 2 ? 0.1 : 0) * (i < 2 ? 1 : -1)), cy = y + s * (0.27 + Math.floor(i / 2) * 0.46);
          rr(ctx, cx - s * 0.19, cy - s * 0.17, s * 0.38, s * 0.34, s * 0.12); ctx.fill(); ctx.stroke();
        }
        if (h > 0.86) { ctx.fillStyle = 'rgba(140,170,230,0.45)'; ell(ctx, x + s * 0.5, y + s * 0.6, s * 0.3, s * 0.12); ctx.fill(); }
        break;
      case 'nightgrass':
        if (h < 0.4) {
          ctx.strokeStyle = 'rgba(30,70,50,0.45)'; ctx.beginPath();
          var nx = x + s * (0.25 + h), ny = y + s * (0.4 + h);
          ctx.moveTo(nx, ny); ctx.lineTo(nx - s * 0.04, ny - s * 0.1); ctx.moveTo(nx, ny); ctx.lineTo(nx + s * 0.04, ny - s * 0.11); ctx.stroke();
        }
        if (h > 0.93) drawFlowerDot(ctx, x + s * 0.65, y + s * 0.3, s * 0.045, '#C9B8FF');
        break;
    }
  }

  function drawFlowerDot(ctx, x, y, r, c) {
    ctx.fillStyle = c;
    for (var i = 0; i < 5; i++) { var a = i * Math.PI * 0.4; ell(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.8, r * 0.8); ctx.fill(); }
    ctx.fillStyle = '#F2B33D'; ell(ctx, x, y, r * 0.7, r * 0.7); ctx.fill();
  }

  function softShadow(ctx, x, y, w, h) {
    ctx.fillStyle = 'rgba(60,30,20,0.18)';
    ell(ctx, x, y, w, h); ctx.fill();
  }

  /* furniture / obstacle drawers: (ctx, cx, cy, s, h=random 0..1) */
  var OBJ = {
    cushion: function (ctx, x, y, s, h) {
      var c = ['#F28C6A', '#F6B26B', '#8CC5D9', '#E59BB5'][Math.floor(h * 4)];
      softShadow(ctx, x, y + s * 0.3, s * 0.42, s * 0.12);
      rr(ctx, x - s * 0.4, y - s * 0.3, s * 0.8, s * 0.62, s * 0.22); ctx.fillStyle = c; ctx.fill();
      ctx.strokeStyle = shade(c, -0.25); ctx.lineWidth = s * 0.03; ctx.stroke();
      rr(ctx, x - s * 0.32, y - s * 0.24, s * 0.64, s * 0.2, s * 0.1); ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fill();
      ell(ctx, x, y + s * 0.02, s * 0.05, s * 0.05); ctx.fillStyle = shade(c, -0.2); ctx.fill();
    },
    pot: function (ctx, x, y, s, h) {
      softShadow(ctx, x, y + s * 0.36, s * 0.3, s * 0.08);
      var leaf = h > 0.5 ? '#6DB36A' : '#5FA267';
      ctx.fillStyle = leaf;
      for (var i = 0; i < 6; i++) {
        var a = -Math.PI / 2 + (i - 2.5) * 0.45;
        ctx.save(); ctx.translate(x, y - s * 0.02); ctx.rotate(a + Math.PI / 2);
        ell(ctx, 0, -s * 0.22, s * 0.08, s * 0.22); ctx.fill(); ctx.restore();
      }
      ctx.beginPath(); ctx.moveTo(x - s * 0.26, y); ctx.lineTo(x + s * 0.26, y); ctx.lineTo(x + s * 0.2, y + s * 0.38); ctx.lineTo(x - s * 0.2, y + s * 0.38); ctx.closePath();
      ctx.fillStyle = '#D9774F'; ctx.fill(); ctx.strokeStyle = '#A9533A'; ctx.lineWidth = s * 0.03; ctx.stroke();
      rr(ctx, x - s * 0.3, y - s * 0.04, s * 0.6, s * 0.1, s * 0.03); ctx.fillStyle = '#E58A5F'; ctx.fill(); ctx.stroke();
    },
    crate: function (ctx, x, y, s, h) {
      softShadow(ctx, x, y + s * 0.38, s * 0.42, s * 0.08);
      rr(ctx, x - s * 0.38, y - s * 0.34, s * 0.76, s * 0.72, s * 0.08); ctx.fillStyle = '#D6A16B'; ctx.fill();
      ctx.strokeStyle = '#A4733F'; ctx.lineWidth = s * 0.035; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - s * 0.38, y - s * 0.1); ctx.lineTo(x + s * 0.38, y - s * 0.1); ctx.moveTo(x - s * 0.38, y + s * 0.14); ctx.lineTo(x + s * 0.38, y + s * 0.14); ctx.stroke();
      if (h > 0.5) { ctx.fillStyle = '#F2E2C2'; rr(ctx, x - s * 0.12, y - s * 0.05, s * 0.24, s * 0.14, s * 0.03); ctx.fill(); }
    },
    books: function (ctx, x, y, s, h) {
      softShadow(ctx, x, y + s * 0.34, s * 0.38, s * 0.08);
      var cols = ['#E07A5F', '#81B29A', '#F2CC8F', '#6C8EBF', '#C98BB9'];
      for (var i = 0; i < 4; i++) {
        var w = s * (0.7 - i * 0.07), yy = y + s * 0.26 - i * s * 0.15;
        rr(ctx, x - w / 2 + (i % 2 ? s * 0.03 : -s * 0.03), yy - s * 0.07, w, s * 0.14, s * 0.03);
        ctx.fillStyle = cols[(i + Math.floor(h * 5)) % 5]; ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = s * 0.02; ctx.stroke();
      }
    },
    basket: function (ctx, x, y, s, h) {
      softShadow(ctx, x, y + s * 0.34, s * 0.38, s * 0.08);
      ell(ctx, x - s * 0.12, y - s * 0.08, s * 0.14, s * 0.14); ctx.fillStyle = '#E86A7E'; ctx.fill();
      ell(ctx, x + s * 0.12, y - s * 0.1, s * 0.13, s * 0.13); ctx.fillStyle = '#7FB8D9'; ctx.fill();
      ell(ctx, x, y - s * 0.16, s * 0.12, s * 0.12); ctx.fillStyle = '#F6C453'; ctx.fill();
      rr(ctx, x - s * 0.36, y - s * 0.04, s * 0.72, s * 0.38, s * 0.12); ctx.fillStyle = '#C58A50'; ctx.fill();
      ctx.strokeStyle = '#94612F'; ctx.lineWidth = s * 0.03; ctx.stroke();
      ctx.beginPath(); for (var i = 1; i < 5; i++) { ctx.moveTo(x - s * 0.36 + i * s * 0.144, y - s * 0.02); ctx.lineTo(x - s * 0.36 + i * s * 0.144, y + s * 0.32); } ctx.stroke();
    },
    bush: function (ctx, x, y, s, h) {
      softShadow(ctx, x, y + s * 0.34, s * 0.42, s * 0.1);
      var g = ['#5FAE5A', '#6BBB63', '#58A456'];
      [[-0.18, 0.06, 0.24], [0.18, 0.06, 0.24], [0, -0.12, 0.27], [0, 0.14, 0.24]].forEach(function (b, i) {
        ell(ctx, x + b[0] * s, y + b[1] * s, b[2] * s, b[2] * s); ctx.fillStyle = g[i % 3]; ctx.fill();
      });
      ctx.fillStyle = 'rgba(255,255,255,0.18)'; ell(ctx, x - s * 0.08, y - s * 0.2, s * 0.12, s * 0.07); ctx.fill();
      if (h > 0.4) { drawFlowerDot(ctx, x + s * 0.15, y - s * 0.05, s * 0.045, h > 0.7 ? '#F7A8C0' : '#FFFFFF'); drawFlowerDot(ctx, x - s * 0.17, y + s * 0.12, s * 0.04, '#FFE07A'); }
    },
    flowers: function (ctx, x, y, s, h) {
      softShadow(ctx, x, y + s * 0.36, s * 0.32, s * 0.08);
      ctx.strokeStyle = '#5FA05A'; ctx.lineWidth = s * 0.04;
      var cols = ['#F7A8C0', '#FFD25E', '#B9A2F2', '#FF9C7A'];
      for (var i = 0; i < 3; i++) {
        var fx = x + (i - 1) * s * 0.18, fy = y - s * 0.12 - (i === 1 ? s * 0.08 : 0);
        ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(x + (i - 1) * s * 0.08, y + s * 0.1); ctx.stroke();
        drawFlowerDot(ctx, fx, fy, s * 0.07, cols[(i + Math.floor(h * 4)) % 4]);
      }
      rr(ctx, x - s * 0.26, y + s * 0.06, s * 0.52, s * 0.3, s * 0.08); ctx.fillStyle = '#E39A6E'; ctx.fill();
      ctx.strokeStyle = '#B5704A'; ctx.lineWidth = s * 0.03; ctx.stroke();
    },
    rock: function (ctx, x, y, s, h) {
      softShadow(ctx, x, y + s * 0.3, s * 0.4, s * 0.09);
      ctx.beginPath(); ctx.moveTo(x - s * 0.36, y + s * 0.28); ctx.quadraticCurveTo(x - s * 0.4, y - s * 0.2, x - s * 0.05, y - s * 0.28);
      ctx.quadraticCurveTo(x + s * 0.38, y - s * 0.3, x + s * 0.36, y + s * 0.28); ctx.closePath();
      ctx.fillStyle = '#B9B2A8'; ctx.fill(); ctx.strokeStyle = '#8E877E'; ctx.lineWidth = s * 0.03; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.3)'; ell(ctx, x - s * 0.1, y - s * 0.12, s * 0.12, s * 0.06); ctx.fill();
      ctx.fillStyle = '#7FB86A'; ell(ctx, x + s * 0.2, y + s * 0.22, s * 0.1, s * 0.05); ctx.fill();
    },
    stump: function (ctx, x, y, s, h) {
      softShadow(ctx, x, y + s * 0.34, s * 0.36, s * 0.08);
      rr(ctx, x - s * 0.28, y - s * 0.12, s * 0.56, s * 0.46, s * 0.06); ctx.fillStyle = '#A8754A'; ctx.fill();
      ctx.strokeStyle = '#7C5232'; ctx.lineWidth = s * 0.03; ctx.stroke();
      ell(ctx, x, y - s * 0.12, s * 0.28, s * 0.12); ctx.fillStyle = '#E2B887'; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(x, y - s * 0.12, s * 0.14, s * 0.06, 0, 0, Math.PI * 2); ctx.stroke();
    },
    shelf: function (ctx, x, y, s, h) {
      softShadow(ctx, x, y + s * 0.4, s * 0.44, s * 0.07);
      rr(ctx, x - s * 0.42, y - s * 0.42, s * 0.84, s * 0.82, s * 0.05); ctx.fillStyle = '#8B5E3C'; ctx.fill();
      ctx.strokeStyle = '#5E3D25'; ctx.lineWidth = s * 0.03; ctx.stroke();
      var cols = ['#C9584C', '#5E8C61', '#D9A441', '#4E6E9E', '#A86A9E', '#E0C9A0'];
      for (var r = 0; r < 2; r++) {
        var top = y - s * 0.36 + r * s * 0.38;
        ctx.fillStyle = '#5E3D25'; ctx.fillRect(x - s * 0.36, top + s * 0.32, s * 0.72, s * 0.04);
        var bx = x - s * 0.35;
        for (var b = 0; b < 6 && bx < x + s * 0.3; b++) {
          var bw = s * (0.08 + hash(b + r * 7, h * 100) * 0.06), bh = s * (0.22 + hash(b, r + h * 50) * 0.08);
          ctx.fillStyle = cols[(b + r * 2 + Math.floor(h * 6)) % 6];
          ctx.fillRect(bx, top + s * 0.32 - bh, bw, bh);
          ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(bx + bw * 0.2, top + s * 0.32 - bh * 0.8, bw * 0.15, bh * 0.5);
          bx += bw + s * 0.015;
        }
      }
    },
    bookstack: function (ctx, x, y, s, h) { OBJ.books(ctx, x, y, s, h); },
    globe: function (ctx, x, y, s, h) {
      softShadow(ctx, x, y + s * 0.36, s * 0.26, s * 0.07);
      ctx.fillStyle = '#7A5134'; rr(ctx, x - s * 0.16, y + s * 0.26, s * 0.32, s * 0.1, s * 0.04); ctx.fill();
      ctx.fillRect(x - s * 0.025, y + s * 0.1, s * 0.05, s * 0.18);
      ell(ctx, x, y - s * 0.06, s * 0.26, s * 0.26); ctx.fillStyle = '#7FB6D6'; ctx.fill();
      ctx.fillStyle = '#86B86A'; ell(ctx, x - s * 0.08, y - s * 0.12, s * 0.1, s * 0.07); ctx.fill(); ell(ctx, x + s * 0.1, y + s * 0.04, s * 0.08, s * 0.06); ctx.fill();
      ctx.strokeStyle = '#C79A4A'; ctx.lineWidth = s * 0.035; ctx.beginPath(); ctx.arc(x, y - s * 0.06, s * 0.3, -Math.PI * 0.9, Math.PI * 0.4); ctx.stroke();
    },
    lamp: function (ctx, x, y, s, h) {
      var g = ctx.createRadialGradient(x, y - s * 0.2, 0, x, y - s * 0.2, s * 0.6);
      g.addColorStop(0, 'rgba(255,214,120,0.45)'); g.addColorStop(1, 'rgba(255,214,120,0)');
      ctx.fillStyle = g; ctx.fillRect(x - s * 0.6, y - s * 0.8, s * 1.2, s * 1.2);
      softShadow(ctx, x, y + s * 0.36, s * 0.32, s * 0.07);
      rr(ctx, x - s * 0.3, y + s * 0.02, s * 0.6, s * 0.34, s * 0.06); ctx.fillStyle = '#8B5E3C'; ctx.fill();
      ctx.fillStyle = '#C7952A'; ctx.fillRect(x - s * 0.02, y - s * 0.16, s * 0.04, s * 0.2);
      ctx.beginPath(); ctx.moveTo(x - s * 0.2, y - s * 0.14); ctx.lineTo(x + s * 0.2, y - s * 0.14); ctx.lineTo(x + s * 0.12, y - s * 0.38); ctx.lineTo(x - s * 0.12, y - s * 0.38); ctx.closePath();
      ctx.fillStyle = '#F6D488'; ctx.fill(); ctx.strokeStyle = '#C79A4A'; ctx.lineWidth = s * 0.025; ctx.stroke();
    },
    shelfShop: function (ctx, x, y, s, h) {
      softShadow(ctx, x, y + s * 0.4, s * 0.44, s * 0.07);
      rr(ctx, x - s * 0.42, y - s * 0.42, s * 0.84, s * 0.82, s * 0.08); ctx.fillStyle = '#F6D5DF'; ctx.fill();
      ctx.strokeStyle = '#D98AA0'; ctx.lineWidth = s * 0.035; ctx.stroke();
      var cols = ['#8FD3C9', '#FFD27A', '#F49AB5', '#B6A6F0', '#FFB38A'];
      for (var r = 0; r < 2; r++) {
        var top = y - s * 0.34 + r * s * 0.38;
        ctx.fillStyle = '#D98AA0'; ctx.fillRect(x - s * 0.38, top + s * 0.3, s * 0.76, s * 0.035);
        for (var b = 0; b < 3; b++) {
          var bx = x - s * 0.3 + b * s * 0.24;
          if ((b + r + Math.floor(h * 3)) % 2) { rr(ctx, bx - s * 0.08, top + s * 0.1, s * 0.16, s * 0.2, s * 0.03); ctx.fillStyle = cols[(b + r * 2) % 5]; ctx.fill(); }
          else { ell(ctx, bx, top + s * 0.2, s * 0.08, s * 0.1); ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fill(); ell(ctx, bx, top + s * 0.23, s * 0.06, s * 0.06); ctx.fillStyle = cols[(b + 3) % 5]; ctx.fill(); }
        }
      }
    },
    gift: function (ctx, x, y, s, h) {
      softShadow(ctx, x, y + s * 0.36, s * 0.38, s * 0.08);
      var c = ['#8FD3C9', '#F49AB5', '#B6A6F0', '#FFD27A'][Math.floor(h * 4)];
      rr(ctx, x - s * 0.32, y - s * 0.16, s * 0.64, s * 0.52, s * 0.06); ctx.fillStyle = c; ctx.fill();
      ctx.strokeStyle = shade(c, -0.25); ctx.lineWidth = s * 0.03; ctx.stroke();
      rr(ctx, x - s * 0.36, y - s * 0.26, s * 0.72, s * 0.14, s * 0.05); ctx.fillStyle = shade(c, 0.15); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFFFFF'; ctx.fillRect(x - s * 0.05, y - s * 0.26, s * 0.1, s * 0.62);
      ell(ctx, x - s * 0.1, y - s * 0.32, s * 0.1, s * 0.07); ctx.fill(); ell(ctx, x + s * 0.1, y - s * 0.32, s * 0.1, s * 0.07); ctx.fill();
    },
    jar: function (ctx, x, y, s, h) {
      softShadow(ctx, x, y + s * 0.36, s * 0.3, s * 0.07);
      rr(ctx, x - s * 0.26, y - s * 0.24, s * 0.52, s * 0.6, s * 0.16); ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fill();
      ctx.strokeStyle = '#D98AA0'; ctx.lineWidth = s * 0.03; ctx.stroke();
      var cols = ['#F49AB5', '#8FD3C9', '#FFD27A', '#B6A6F0'];
      for (var i = 0; i < 7; i++) { ell(ctx, x + (hash(i, h * 9) - 0.5) * s * 0.32, y + s * 0.05 + hash(h * 7, i) * s * 0.22, s * 0.07, s * 0.07); ctx.fillStyle = cols[i % 4]; ctx.fill(); }
      rr(ctx, x - s * 0.2, y - s * 0.34, s * 0.4, s * 0.12, s * 0.04); ctx.fillStyle = '#F49AB5'; ctx.fill();
    },
    cake: function (ctx, x, y, s, h) {
      softShadow(ctx, x, y + s * 0.36, s * 0.34, s * 0.08);
      ell(ctx, x, y + s * 0.3, s * 0.36, s * 0.08); ctx.fillStyle = '#FFFFFF'; ctx.fill();
      rr(ctx, x - s * 0.28, y - s * 0.08, s * 0.56, s * 0.36, s * 0.08); ctx.fillStyle = '#FBE0C4'; ctx.fill();
      rr(ctx, x - s * 0.28, y - s * 0.12, s * 0.56, s * 0.14, s * 0.07); ctx.fillStyle = '#F49AB5'; ctx.fill();
      ell(ctx, x, y - s * 0.2, s * 0.07, s * 0.07); ctx.fillStyle = '#E8566A'; ctx.fill();
    },
    crateBlue: function (ctx, x, y, s, h) {
      softShadow(ctx, x, y + s * 0.38, s * 0.42, s * 0.08);
      rr(ctx, x - s * 0.38, y - s * 0.34, s * 0.76, s * 0.72, s * 0.08); ctx.fillStyle = '#9C8E7E'; ctx.fill();
      ctx.strokeStyle = '#6E6256'; ctx.lineWidth = s * 0.035; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - s * 0.38, y - s * 0.34); ctx.lineTo(x + s * 0.38, y + s * 0.38); ctx.stroke();
      if (h > 0.5) { ctx.fillStyle = '#E86A7E'; drawFlowerDot(ctx, x + s * 0.2, y - s * 0.3, s * 0.06, '#F49AB5'); }
    },
    umbrella: function (ctx, x, y, s, h) {
      softShadow(ctx, x, y + s * 0.36, s * 0.24, s * 0.07);
      rr(ctx, x - s * 0.16, y + s * 0.02, s * 0.32, s * 0.34, s * 0.06); ctx.fillStyle = '#5C6494'; ctx.fill();
      var c = h > 0.5 ? '#FFC872' : '#F49AB5';
      ctx.strokeStyle = '#3E446E'; ctx.lineWidth = s * 0.03;
      ctx.beginPath(); ctx.moveTo(x, y + s * 0.05); ctx.lineTo(x, y - s * 0.2); ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y - s * 0.12, s * 0.32, Math.PI, 0);
      for (var i = 0; i < 4; i++) ctx.quadraticCurveTo(x + s * 0.32 - (i + 0.5) * s * 0.16, y - s * 0.18, x + s * 0.32 - (i + 1) * s * 0.16, y - s * 0.12);
      ctx.fillStyle = c; ctx.fill(); ctx.stroke();
    },
    planter: function (ctx, x, y, s, h) {
      softShadow(ctx, x, y + s * 0.36, s * 0.4, s * 0.08);
      ctx.fillStyle = '#6BB36A';
      [[-0.2, -0.05], [0, -0.14], [0.2, -0.05]].forEach(function (p) { ell(ctx, x + p[0] * s, y + p[1] * s, s * 0.18, s * 0.16); ctx.fill(); });
      drawFlowerDot(ctx, x - s * 0.12, y - s * 0.14, s * 0.05, '#F49AB5'); drawFlowerDot(ctx, x + s * 0.14, y - s * 0.08, s * 0.05, '#FFFFFF');
      rr(ctx, x - s * 0.38, y + s * 0.02, s * 0.76, s * 0.32, s * 0.06); ctx.fillStyle = '#7880B2'; ctx.fill();
      ctx.strokeStyle = '#4C5384'; ctx.lineWidth = s * 0.03; ctx.stroke();
    },
    mailbox: function (ctx, x, y, s, h) {
      softShadow(ctx, x, y + s * 0.38, s * 0.22, s * 0.06);
      ctx.fillStyle = '#4C5384'; ctx.fillRect(x - s * 0.04, y, s * 0.08, s * 0.38);
      rr(ctx, x - s * 0.24, y - s * 0.3, s * 0.48, s * 0.34, s * 0.14); ctx.fillStyle = '#E8687F'; ctx.fill();
      ctx.strokeStyle = '#B04A5C'; ctx.lineWidth = s * 0.03; ctx.stroke();
      ctx.fillStyle = '#FFE08A'; ctx.fillRect(x + s * 0.16, y - s * 0.38, s * 0.04, s * 0.16); ctx.fillRect(x + s * 0.16, y - s * 0.38, s * 0.12, s * 0.07);
    },
    barrel: function (ctx, x, y, s, h) {
      softShadow(ctx, x, y + s * 0.36, s * 0.32, s * 0.08);
      rr(ctx, x - s * 0.28, y - s * 0.32, s * 0.56, s * 0.68, s * 0.14); ctx.fillStyle = '#A9805A'; ctx.fill();
      ctx.strokeStyle = '#6E5238'; ctx.lineWidth = s * 0.03; ctx.stroke();
      ctx.fillStyle = '#5C6494'; ctx.fillRect(x - s * 0.28, y - s * 0.18, s * 0.56, s * 0.05); ctx.fillRect(x - s * 0.28, y + s * 0.16, s * 0.56, s * 0.05);
    },
    tree: function (ctx, x, y, s, h) {
      softShadow(ctx, x, y + s * 0.38, s * 0.36, s * 0.08);
      ctx.fillStyle = '#6E4B3A'; ctx.fillRect(x - s * 0.06, y + s * 0.05, s * 0.12, s * 0.33);
      var g = ['#2F6B5A', '#3A7A64', '#346F5E'];
      [[-0.17, -0.02, 0.22], [0.17, -0.02, 0.22], [0, -0.2, 0.26]].forEach(function (b, i) { ell(ctx, x + b[0] * s, y + b[1] * s, b[2] * s, b[2] * s); ctx.fillStyle = g[i]; ctx.fill(); });
      ctx.fillStyle = 'rgba(255,230,150,0.2)'; ell(ctx, x - s * 0.06, y - s * 0.28, s * 0.12, s * 0.07); ctx.fill();
      if (h > 0.6) { ctx.fillStyle = '#FFE58A'; ell(ctx, x + s * 0.18, y - s * 0.12, s * 0.025, s * 0.025); ctx.fill(); ell(ctx, x - s * 0.12, y + s * 0.02, s * 0.02, s * 0.02); ctx.fill(); }
    },
    lampPost: function (ctx, x, y, s, h) {
      var g = ctx.createRadialGradient(x, y - s * 0.28, 0, x, y - s * 0.28, s * 0.75);
      g.addColorStop(0, 'rgba(255,214,107,0.55)'); g.addColorStop(1, 'rgba(255,214,107,0)');
      ctx.fillStyle = g; ctx.fillRect(x - s * 0.8, y - s, s * 1.6, s * 1.6);
      softShadow(ctx, x, y + s * 0.38, s * 0.2, s * 0.06);
      ctx.fillStyle = '#2C3166'; ctx.fillRect(x - s * 0.04, y - s * 0.2, s * 0.08, s * 0.58);
      rr(ctx, x - s * 0.13, y + s * 0.3, s * 0.26, s * 0.08, s * 0.03); ctx.fill();
      ell(ctx, x, y - s * 0.3, s * 0.13, s * 0.13); ctx.fillStyle = '#FFE08A'; ctx.fill();
      ctx.strokeStyle = '#2C3166'; ctx.lineWidth = s * 0.03; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - s * 0.15, y - s * 0.4); ctx.lineTo(x + s * 0.15, y - s * 0.4); ctx.lineTo(x, y - s * 0.48); ctx.closePath(); ctx.fillStyle = '#2C3166'; ctx.fill();
    },
    bushNight: function (ctx, x, y, s, h) {
      softShadow(ctx, x, y + s * 0.34, s * 0.4, s * 0.09);
      var g = ['#3C7A5E', '#468A69', '#3A735A'];
      [[-0.18, 0.06, 0.23], [0.18, 0.06, 0.23], [0, -0.1, 0.26], [0, 0.14, 0.22]].forEach(function (b, i) { ell(ctx, x + b[0] * s, y + b[1] * s, b[2] * s, b[2] * s); ctx.fillStyle = g[i % 3]; ctx.fill(); });
      drawFlowerDot(ctx, x + s * 0.12, y - s * 0.08, s * 0.04, '#C9B8FF');
    },
    bench: function (ctx, x, y, s, h) {
      softShadow(ctx, x, y + s * 0.34, s * 0.42, s * 0.08);
      ctx.fillStyle = '#2C3166'; ctx.fillRect(x - s * 0.34, y + s * 0.08, s * 0.06, s * 0.26); ctx.fillRect(x + s * 0.28, y + s * 0.08, s * 0.06, s * 0.26);
      ctx.fillStyle = '#B98A5E'; ctx.strokeStyle = '#7C5A3A'; ctx.lineWidth = s * 0.025;
      for (var i = 0; i < 3; i++) { rr(ctx, x - s * 0.42, y - s * 0.28 + i * s * 0.13, s * 0.84, s * 0.09, s * 0.03); ctx.fill(); ctx.stroke(); }
    }
  };

  function drawObject(ctx, th, x, y, s, h) {
    var list = th.objects, name = list[Math.floor(h * list.length) % list.length];
    OBJ[name](ctx, x, y, s, (h * 7.13) % 1);
  }

  /* exit: a little house front with a warm glowing cat door */
  function drawExit(ctx, x, y, s, t, th) {
    var glow = 0.5 + Math.sin(t * 3) * 0.2;
    var g = ctx.createRadialGradient(x, y, s * 0.1, x, y, s * 0.75);
    g.addColorStop(0, 'rgba(255,220,120,' + (0.55 * glow) + ')'); g.addColorStop(1, 'rgba(255,220,120,0)');
    ctx.fillStyle = g; ctx.fillRect(x - s, y - s, s * 2, s * 2);
    softShadow(ctx, x, y + s * 0.4, s * 0.4, s * 0.07);
    // walls
    rr(ctx, x - s * 0.36, y - s * 0.12, s * 0.72, s * 0.52, s * 0.06); ctx.fillStyle = '#FFF4E4'; ctx.fill();
    ctx.strokeStyle = '#C58A5C'; ctx.lineWidth = s * 0.035; ctx.stroke();
    // roof
    ctx.beginPath(); ctx.moveTo(x - s * 0.46, y - s * 0.08); ctx.lineTo(x, y - s * 0.46); ctx.lineTo(x + s * 0.46, y - s * 0.08); ctx.closePath();
    ctx.fillStyle = '#E8687F'; ctx.fill(); ctx.strokeStyle = '#B04A5C'; ctx.stroke();
    // door
    ctx.beginPath(); ctx.moveTo(x - s * 0.15, y + s * 0.4); ctx.lineTo(x - s * 0.15, y + s * 0.08); ctx.arc(x, y + s * 0.08, s * 0.15, Math.PI, 0); ctx.lineTo(x + s * 0.15, y + s * 0.4); ctx.closePath();
    var dg = ctx.createLinearGradient(x, y - s * 0.1, x, y + s * 0.4);
    dg.addColorStop(0, '#FFE9A8'); dg.addColorStop(1, '#FFC25E');
    ctx.fillStyle = dg; ctx.fill(); ctx.strokeStyle = '#C58A5C'; ctx.stroke();
    // paw print on door
    drawPaw(ctx, x, y + s * 0.22, s * 0.07, 'rgba(200,120,60,0.6)');
    // heart window
    drawHeart(ctx, x, y - s * 0.2, s * 0.06, '#FFD45E');
  }

  function drawPaw(ctx, x, y, r, c) {
    ctx.fillStyle = c;
    ell(ctx, x, y + r * 0.35, r * 0.75, r * 0.6); ctx.fill();
    [[-0.75, -0.45], [-0.27, -0.85], [0.27, -0.85], [0.75, -0.45]].forEach(function (p) { ell(ctx, x + p[0] * r, y + p[1] * r, r * 0.27, r * 0.33); ctx.fill(); });
  }
  function drawHeart(ctx, x, y, r, c) {
    ctx.beginPath(); ctx.moveTo(x, y + r);
    ctx.bezierCurveTo(x - r * 1.7, y - r * 0.2, x - r * 0.6, y - r * 1.4, x, y - r * 0.45);
    ctx.bezierCurveTo(x + r * 0.6, y - r * 1.4, x + r * 1.7, y - r * 0.2, x, y + r);
    ctx.fillStyle = c; ctx.fill();
  }

  var KEY_COL = ['#F5B940', '#4FC3B5'];
  function drawKey(ctx, x, y, s, color, t) {
    var bob = Math.sin(t * 3) * s * 0.05, c = KEY_COL[color];
    var g = ctx.createRadialGradient(x, y, 0, x, y, s * 0.45);
    g.addColorStop(0, rgba(c, 0.45)); g.addColorStop(1, rgba(c, 0));
    ctx.fillStyle = g; ctx.fillRect(x - s * 0.5, y - s * 0.5, s, s);
    softShadow(ctx, x, y + s * 0.3, s * 0.2, s * 0.05);
    ctx.save(); ctx.translate(x, y + bob); ctx.rotate(-0.6);
    ctx.strokeStyle = shade(c, -0.35); ctx.lineWidth = s * 0.03; ctx.fillStyle = c;
    ell(ctx, -s * 0.14, 0, s * 0.13, s * 0.13); ctx.fill(); ctx.stroke();
    ell(ctx, -s * 0.14, 0, s * 0.05, s * 0.05); ctx.fillStyle = shade(c, -0.3); ctx.fill();
    ctx.fillStyle = c; rr(ctx, -s * 0.03, -s * 0.035, s * 0.32, s * 0.07, s * 0.03); ctx.fill(); ctx.stroke();
    ctx.fillRect(s * 0.18, 0, s * 0.05, s * 0.1); ctx.fillRect(s * 0.25, 0, s * 0.04, s * 0.07);
    ctx.fillStyle = 'rgba(255,255,255,0.6)'; ell(ctx, -s * 0.18, -s * 0.05, s * 0.04, s * 0.025); ctx.fill();
    ctx.restore();
  }

  /* locked door. open: 0 closed .. 1 fully open */
  function drawDoor(ctx, x, y, s, color, open) {
    var c = KEY_COL[color];
    ctx.fillStyle = 'rgba(80,50,30,0.25)'; rr(ctx, x - s * 0.44, y - s * 0.44, s * 0.88, s * 0.88, s * 0.1); ctx.fill();
    if (open >= 1) return;
    var w = s * 0.8 * (1 - open * 0.85);
    ctx.save(); ctx.globalAlpha = 1 - open * 0.6;
    rr(ctx, x - s * 0.4, y - s * 0.4, w, s * 0.8, s * 0.08); ctx.fillStyle = '#B07A4C'; ctx.fill();
    ctx.strokeStyle = '#7A5134'; ctx.lineWidth = s * 0.035; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - s * 0.4, y - s * 0.12); ctx.lineTo(x - s * 0.4 + w, y - s * 0.12); ctx.moveTo(x - s * 0.4, y + s * 0.16); ctx.lineTo(x - s * 0.4 + w, y + s * 0.16); ctx.stroke();
    if (open < 0.3) {
      rr(ctx, x - s * 0.13, y - s * 0.08, s * 0.26, s * 0.24, s * 0.05); ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = shade(c, -0.35); ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y - s * 0.09, s * 0.08, Math.PI, 0); ctx.lineWidth = s * 0.04; ctx.stroke();
      ell(ctx, x, y + s * 0.03, s * 0.03, s * 0.03); ctx.fillStyle = shade(c, -0.5); ctx.fill();
    }
    ctx.restore();
  }

  /* one-way passage: a soft plate with moving chevrons */
  function drawGate(ctx, x, y, s, dir, t) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(dir * Math.PI / 2);
    rr(ctx, -s * 0.42, -s * 0.42, s * 0.84, s * 0.84, s * 0.14); ctx.fillStyle = 'rgba(126,110,214,0.25)'; ctx.fill();
    ctx.strokeStyle = 'rgba(126,110,214,0.6)'; ctx.lineWidth = s * 0.035; ctx.stroke();
    // side rails show that you cannot enter sideways
    ctx.fillStyle = 'rgba(96,80,190,0.55)';
    rr(ctx, -s * 0.44, -s * 0.36, s * 0.07, s * 0.72, s * 0.035); ctx.fill();
    rr(ctx, s * 0.37, -s * 0.36, s * 0.07, s * 0.72, s * 0.035); ctx.fill();
    var ph = (t * 1.2) % 1;
    for (var i = 0; i < 2; i++) {
      var yy = s * (0.2 - (i * 0.3 + ph * 0.3)) ;
      var a = 1 - Math.abs((i * 0.5 + ph * 0.5) - 0.5) * 1.2;
      ctx.strokeStyle = 'rgba(255,255,255,' + Math.max(0.2, a) + ')'; ctx.lineWidth = s * 0.09; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(-s * 0.17, yy + s * 0.1); ctx.lineTo(0, yy - s * 0.06); ctx.lineTo(s * 0.17, yy + s * 0.1); ctx.stroke();
    }
    ctx.restore();
  }

  /* ------------------------------------------------------------ house items */
  var ITEMS = {
    cushion: function (ctx, x, y, s) { // colorful round cushion
      softShadow(ctx, x, y + s * 0.12, s * 0.5, s * 0.1);
      ell(ctx, x, y, s * 0.5, s * 0.2); ctx.fillStyle = '#F28C6A'; ctx.fill();
      ell(ctx, x, y - s * 0.04, s * 0.42, s * 0.14); ctx.fillStyle = '#F6B26B'; ctx.fill();
      for (var i = 0; i < 6; i++) { var a = i * Math.PI / 3; ell(ctx, x + Math.cos(a) * s * 0.26, y - s * 0.04 + Math.sin(a) * s * 0.08, s * 0.04, s * 0.025); ctx.fillStyle = '#FFF2D9'; ctx.fill(); }
    },
    bed: function (ctx, x, y, s) {
      softShadow(ctx, x, y + s * 0.16, s * 0.6, s * 0.12);
      ell(ctx, x, y, s * 0.6, s * 0.26); ctx.fillStyle = '#8CC5D9'; ctx.fill(); ctx.strokeStyle = '#5E9BB3'; ctx.lineWidth = s * 0.03; ctx.stroke();
      ell(ctx, x, y - s * 0.02, s * 0.45, s * 0.16); ctx.fillStyle = '#FFF6EA'; ctx.fill();
    },
    ball: function (ctx, x, y, s, t) {
      var roll = Math.sin(t * 0.8) * s * 0.05;
      softShadow(ctx, x + roll, y + s * 0.12, s * 0.16, s * 0.05);
      ell(ctx, x + roll, y, s * 0.14, s * 0.14); ctx.fillStyle = '#E86A7E'; ctx.fill();
      ctx.strokeStyle = '#FFE08A'; ctx.lineWidth = s * 0.03; ctx.beginPath(); ctx.arc(x + roll, y, s * 0.14, -0.5 + t * 0.5, 1.2 + t * 0.5); ctx.stroke();
      ctx.strokeStyle = '#B04A5C'; ctx.lineWidth = s * 0.02; ell(ctx, x + roll, y, s * 0.14, s * 0.14); ctx.stroke();
    },
    post: function (ctx, x, y, s) {
      softShadow(ctx, x, y + s * 0.05, s * 0.3, s * 0.08);
      rr(ctx, x - s * 0.3, y - s * 0.1, s * 0.6, s * 0.14, s * 0.04); ctx.fillStyle = '#C9A27A'; ctx.fill();
      ctx.fillStyle = '#E8CFA6'; ctx.fillRect(x - s * 0.08, y - s * 0.9, s * 0.16, s * 0.82);
      ctx.strokeStyle = '#B89468'; ctx.lineWidth = s * 0.015;
      for (var i = 0; i < 12; i++) { ctx.beginPath(); ctx.moveTo(x - s * 0.08, y - s * 0.85 + i * s * 0.065); ctx.lineTo(x + s * 0.08, y - s * 0.82 + i * s * 0.065); ctx.stroke(); }
      rr(ctx, x - s * 0.22, y - s * 1.0, s * 0.44, s * 0.12, s * 0.05); ctx.fillStyle = '#A8D0B8'; ctx.fill();
      ell(ctx, x + s * 0.18, y - s * 0.75, s * 0.05, s * 0.05); ctx.fillStyle = '#F6C453'; ctx.fill();
      ctx.beginPath(); ctx.moveTo(x + s * 0.18, y - s * 0.94); ctx.lineTo(x + s * 0.18, y - s * 0.8); ctx.strokeStyle = '#999'; ctx.stroke();
    },
    hut: function (ctx, x, y, s) {
      softShadow(ctx, x, y + s * 0.05, s * 0.48, s * 0.1);
      rr(ctx, x - s * 0.42, y - s * 0.55, s * 0.84, s * 0.6, s * 0.08); ctx.fillStyle = '#F3D3A9'; ctx.fill();
      ctx.strokeStyle = '#B98A5E'; ctx.lineWidth = s * 0.03; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - s * 0.5, y - s * 0.5); ctx.lineTo(x, y - s * 0.95); ctx.lineTo(x + s * 0.5, y - s * 0.5); ctx.closePath(); ctx.fillStyle = '#7FB8D9'; ctx.fill(); ctx.strokeStyle = '#5A93B5'; ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y - s * 0.12, s * 0.2, Math.PI, 0); ctx.lineTo(x + s * 0.2, y + s * 0.05); ctx.lineTo(x - s * 0.2, y + s * 0.05); ctx.closePath(); ctx.fillStyle = '#7A5134'; ctx.fill();
      drawHeart(ctx, x, y - s * 0.62, s * 0.06, '#F49AB5');
    },
    window: function (ctx, x, y, s) { // window bed hangs below a window, drawn by the room
      rr(ctx, x - s * 0.45, y - s * 0.08, s * 0.9, s * 0.2, s * 0.08); ctx.fillStyle = '#F49AB5'; ctx.fill();
      ctx.strokeStyle = '#D9708F'; ctx.lineWidth = s * 0.03; ctx.stroke();
      rr(ctx, x - s * 0.38, y - s * 0.12, s * 0.76, s * 0.1, s * 0.05); ctx.fillStyle = '#FFE3EC'; ctx.fill();
    },
    flower: function (ctx, x, y, s, t) {
      softShadow(ctx, x, y + s * 0.02, s * 0.2, s * 0.05);
      var sw = Math.sin(t * 1.2) * 0.05;
      ctx.save(); ctx.translate(x, y - s * 0.25); ctx.rotate(sw);
      ctx.strokeStyle = '#5FA05A'; ctx.lineWidth = s * 0.03;
      [[-0.12, -0.42], [0, -0.55], [0.13, -0.4]].forEach(function (p, i) {
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(p[0] * s * 0.5, p[1] * s * 0.5, p[0] * s, p[1] * s); ctx.stroke();
        drawFlowerDot(ctx, p[0] * s, p[1] * s, s * 0.06, ['#F49AB5', '#FFD25E', '#B6A6F0'][i]);
      });
      ctx.fillStyle = '#6BB36A'; ctx.save(); ctx.rotate(-0.6); ell(ctx, 0, -s * 0.12, s * 0.04, s * 0.1); ctx.fill(); ctx.restore();
      ctx.restore();
      ctx.beginPath(); ctx.moveTo(x - s * 0.15, y - s * 0.28); ctx.lineTo(x + s * 0.15, y - s * 0.28); ctx.lineTo(x + s * 0.11, y); ctx.lineTo(x - s * 0.11, y); ctx.closePath();
      ctx.fillStyle = '#7FB8D9'; ctx.fill(); ctx.strokeStyle = '#5A93B5'; ctx.lineWidth = s * 0.025; ctx.stroke();
    },
    bowl: function (ctx, x, y, s) {
      softShadow(ctx, x, y + s * 0.06, s * 0.2, s * 0.05);
      ctx.beginPath(); ctx.moveTo(x - s * 0.2, y - s * 0.06); ctx.lineTo(x + s * 0.2, y - s * 0.06); ctx.lineTo(x + s * 0.15, y + s * 0.06); ctx.lineTo(x - s * 0.15, y + s * 0.06); ctx.closePath();
      ctx.fillStyle = '#E8687F'; ctx.fill();
      ell(ctx, x, y - s * 0.06, s * 0.2, s * 0.05); ctx.fillStyle = '#C9845A'; ctx.fill();
      for (var i = 0; i < 5; i++) { ell(ctx, x - s * 0.12 + i * s * 0.06, y - s * 0.075, s * 0.025, s * 0.018); ctx.fillStyle = '#A8653C'; ctx.fill(); }
      drawPaw(ctx, x, y + s * 0.01, s * 0.03, 'rgba(255,255,255,0.8)');
    },
    mat: function (ctx, x, y, s) { // starter plain cushion
      softShadow(ctx, x, y + s * 0.08, s * 0.4, s * 0.08);
      ell(ctx, x, y, s * 0.4, s * 0.14); ctx.fillStyle = '#D9C2A5'; ctx.fill(); ctx.strokeStyle = '#B89E7E'; ctx.lineWidth = s * 0.025; ctx.stroke();
    }
  };

  root.Art = {
    LOOKS: LOOKS, KIT_ORDER: KIT_ORDER, THEMES: THEMES, KEY_COL: KEY_COL, ITEMS: ITEMS,
    drawCat: drawCat, drawFloor: drawFloor, drawObject: drawObject, drawExit: drawExit,
    drawKey: drawKey, drawDoor: drawDoor, drawGate: drawGate, drawStar: drawStar, drawPaw: drawPaw, drawHeart: drawHeart,
    rr: rr, ell: ell, hash: hash, shade: shade, rgba: rgba
  };
})(this);

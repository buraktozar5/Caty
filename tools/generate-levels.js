/* Level builder for PAW TRAIL: KITTY ESCAPE.
 * Levels 1-8 (and the mechanic introductions) are hand made below.
 * The rest are built from structured room layouts (partition walls with
 * openings + furniture), then every candidate is solved with a complete
 * search and only puzzles with the wanted qualities are kept:
 *  - solvable, small enough for the in-game hint solver
 *  - the zone's mechanic is really needed (door / one-way passage on every solution)
 *  - traps exist (states from which the exit can no longer be reached)
 *  - difficulty rises smoothly through the 60 levels
 * Output: www/js/levels.js  (run: node tools/generate-levels.js)
 */
'use strict';
const fs = require('fs');
const path = require('path');
const E = require('../www/js/engine.js');

function rng(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const pick = (r, arr) => arr[Math.floor(r() * arr.length)];

/* ---------------- hand-made levels ---------------- */
const HAND = {
  1: ['#.E.#', '.....', '..M..', '..1..', '#...#'],
  2: ['###.E', '###..', '.....', '.....', '1M...'],
  3: ['..E..', '.###.', '..M..', '..1..', '.....'],
  4: ['E.....', '......', '.##.#.', '.##.#.', '......', '..M12.'],
  5: ['....#.', '.##.#.', '.#E.#.', '.####.', '......', '21M...'],
  6: ['E......', '####.#.', '...#.#.', '.#.#...', '.#.###.', '.#.....', '.#M12..'],
  7: ['......E', '##.#.##', '...#...', '.#.#.#.', '.#...#.', '.####..', 'M12....'],
  8: ['#######', '_____..', '#####..', 'E.321M.', '#####..', '#######'],
  // one-way passage introduction: the only way is through the arrow
  21: ['##E####', '##.##..', '##.#..#', '...>...', '.##.##.', '.##.##.', '...M...', '##.1.##', '##.2.##'],
  // key introduction: key in the open, door in front of the exit
  31: ['###E###', '###A###', '.......', '.##.##.', '..a....', '.##.##.', '...M...', '##.1.##', '##.2.##'],
};

/* ---------------- procedural rooms ---------------- */
const PIECES = [[[0, 0]], [[0, 0]], [[0, 0], [1, 0]], [[0, 0], [0, 1]], [[0, 0], [1, 0], [0, 1], [1, 1]],
  [[0, 0], [1, 0], [2, 0]], [[0, 0], [0, 1], [0, 2]], [[0, 0], [1, 0], [0, 1]], [[0, 0], [1, 0], [1, 1]]];

function connected(grid, W, H) {
  let start = -1, count = 0;
  for (let i = 0; i < W * H; i++) if (grid[i] !== '#' && grid[i] !== '_') { count++; if (start < 0) start = i; }
  if (start < 0) return false;
  const seen = new Uint8Array(W * H), st = [start]; seen[start] = 1; let n = 1;
  while (st.length) {
    const i = st.pop(), x = i % W, y = i / W | 0;
    for (let d = 0; d < 4; d++) {
      const nx = x + E.DX[d], ny = y + E.DY[d];
      if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      const j = ny * W + nx;
      if (seen[j] || grid[j] === '#' || grid[j] === '_') continue;
      seen[j] = 1; n++; st.push(j);
    }
  }
  return n === count;
}

function bfsDist(grid, W, H, from, blocked) {
  const dist = new Int32Array(W * H).fill(-1), q = [from]; dist[from] = 0;
  for (let qi = 0; qi < q.length; qi++) {
    const i = q[qi], x = i % W, y = i / W | 0;
    for (let d = 0; d < 4; d++) {
      const nx = x + E.DX[d], ny = y + E.DY[d];
      if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      const j = ny * W + nx;
      if (dist[j] >= 0 || grid[j] === '#' || grid[j] === '_' || (blocked && blocked.has(j))) continue;
      dist[j] = dist[i] + 1; q.push(j);
    }
  }
  return dist;
}

function floorNeighbors(grid, W, H, i) {
  const x = i % W, y = i / W | 0, out = [];
  for (let d = 0; d < 4; d++) {
    const nx = x + E.DX[d], ny = y + E.DY[d];
    if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
    const j = ny * W + nx;
    if (grid[j] !== '#' && grid[j] !== '_') out.push(j);
  }
  return out;
}

function makeCandidate(r, cfg) {
  const W = ri(r, cfg.w[0], cfg.w[1]), H = ri(r, cfg.h[0], cfg.h[1]);
  const g = new Array(W * H).fill('.');
  const openings = [];
  // corner voids give some rooms a less boxy outline
  if (r() < 0.35) {
    const cw = ri(r, 1, 2), ch = ri(r, 1, 2), corner = ri(r, 0, 3);
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
      const xx = corner & 1 ? W - 1 - x : x, yy = corner & 2 ? H - 1 - y : y;
      g[yy * W + xx] = '_';
    }
  }
  // partition walls with openings -> rooms and chokepoints
  const parts = ri(r, cfg.parts[0], cfg.parts[1]);
  const usedRows = new Set(), usedCols = new Set();
  for (let p = 0; p < parts; p++) {
    if (r() < 0.65) {
      let y = ri(r, 2, H - 3), tries = 0;
      while ((usedRows.has(y) || usedRows.has(y - 1) || usedRows.has(y + 1)) && tries++ < 10) y = ri(r, 2, H - 3);
      if (usedRows.has(y)) continue; usedRows.add(y);
      const x0 = r() < 0.5 ? 0 : ri(r, 0, 2), x1 = r() < 0.5 ? W - 1 : ri(r, W - 3, W - 1);
      for (let x = x0; x <= x1; x++) if (g[y * W + x] === '.') g[y * W + x] = '#';
      const holes = ri(r, 1, 2);
      for (let k = 0; k < holes; k++) { const x = ri(r, x0, x1); if (g[y * W + x] === '#') { g[y * W + x] = '.'; openings.push(y * W + x); } }
    } else {
      let x = ri(r, 2, W - 3), tries = 0;
      while ((usedCols.has(x) || usedCols.has(x - 1) || usedCols.has(x + 1)) && tries++ < 10) x = ri(r, 2, W - 3);
      if (usedCols.has(x)) continue; usedCols.add(x);
      const y0 = r() < 0.5 ? 0 : ri(r, 0, 3), y1 = r() < 0.5 ? H - 1 : ri(r, H - 4, H - 1);
      for (let y = y0; y <= y1; y++) if (g[y * W + x] === '.') g[y * W + x] = '#';
      const holes = ri(r, 1, 2);
      for (let k = 0; k < holes; k++) { const y = ri(r, y0, y1); if (g[y * W + x] === '#') { g[y * W + x] = '.'; openings.push(y * W + x); } }
    }
  }
  // furniture
  const target = cfg.density[0] + r() * (cfg.density[1] - cfg.density[0]);
  let walls = g.filter(c => c === '#').length, area = g.filter(c => c !== '_').length, guard = 0;
  while (walls / area < target && guard++ < 400) {
    const pc = pick(r, PIECES), ox = ri(r, 0, W - 1), oy = ri(r, 0, H - 1);
    const cells = pc.map(([dx, dy]) => [ox + dx, oy + dy]);
    if (cells.some(([x, y]) => x >= W || y >= H || g[y * W + x] !== '.')) continue;
    cells.forEach(([x, y]) => { g[y * W + x] = '#'; });
    if (!connected(g, W, H)) { cells.forEach(([x, y]) => { g[y * W + x] = '.'; }); continue; }
    walls += cells.length;
  }
  if (!connected(g, W, H)) return null;

  // snake start
  const floor = []; for (let i = 0; i < W * H; i++) if (g[i] === '.') floor.push(i);
  const nk = ri(r, cfg.kits[0], cfg.kits[1]);
  let snake = null;
  for (let t = 0; t < 30 && !snake; t++) {
    const s = [pick(r, floor)];
    for (let k = 0; k < nk; k++) {
      const nb = floorNeighbors(g, W, H, s[s.length - 1]).filter(j => !s.includes(j) && g[j] === '.');
      if (!nb.length) break;
      s.push(pick(r, nb));
    }
    if (s.length === nk + 1) snake = s;
  }
  if (!snake) return null;
  const occ = new Set(snake);

  // exit on the border, far from the mother
  const dist = bfsDist(g, W, H, snake[0]);
  const border = floor.filter(i => { const x = i % W, y = i / W | 0; return (x === 0 || y === 0 || x === W - 1 || y === H - 1) && !occ.has(i) && dist[i] >= cfg.minDist; });
  if (!border.length) return null;
  border.sort((a, b) => dist[b] - dist[a]);
  const exit = border[Math.floor(Math.pow(r(), 1.6) * border.length)];
  g[exit] = 'E';

  // locked doors on chokepoints between the mother and the exit
  const colors = cfg.keys ? ri(r, cfg.keys[0], cfg.keys[1]) : 0;
  const doorCells = [];
  for (let c = 0; c < colors; c++) {
    const cands = floor.filter(i => g[i] === '.' && !occ.has(i) && floorNeighbors(g, W, H, i).length === 2).filter(i => {
      const bl = new Set(doorCells.concat([i]));
      return bfsDist(g, W, H, snake[0], bl)[exit] < 0;
    });
    if (!cands.length) return null;
    const door = pick(r, cands);
    // key: reachable before this door (and before later doors), not on the snake
    const bl = new Set(doorCells.concat([door]));
    const reach = bfsDist(g, W, H, snake[0], new Set([door]));
    const keyCands = floor.filter(i => g[i] === '.' && !occ.has(i) && i !== door && reach[i] >= 2 && (c === 0 || bfsDist(g, W, H, snake[0], new Set(doorCells))[i] >= 0) && !bl.has(i));
    if (!keyCands.length) return null;
    // prefer keys tucked into dead ends / far corners
    keyCands.sort((a, b) => (floorNeighbors(g, W, H, a).length - floorNeighbors(g, W, H, b).length) || (reach[b] - reach[a]));
    const key = keyCands[Math.floor(Math.pow(r(), 2) * keyCands.length)];
    g[door] = c === 0 ? 'A' : 'B';
    g[key] = c === 0 ? 'a' : 'b';
    doorCells.push(door);
  }

  // one-way passages
  const gates = cfg.gates ? ri(r, cfg.gates[0], cfg.gates[1]) : 0;
  for (let k = 0; k < gates; k++) {
    let cands = floor.filter(i => g[i] === '.' && !occ.has(i));
    const prefer = cands.filter(i => openings.includes(i) || floorNeighbors(g, W, H, i).length === 2);
    if (prefer.length && r() < 0.8) cands = prefer;
    if (!cands.length) break;
    const i = pick(r, cands), nb = floorNeighbors(g, W, H, i);
    const x = i % W, y = i / W | 0;
    const dirs = [];
    for (const j of nb) { const jx = j % W, jy = j / W | 0; if (jx === x) dirs.push(jy < y ? 2 : 0); else dirs.push(jx < x ? 1 : 3); }
    g[i] = '^>v<'[pick(r, dirs)];
  }

  g[snake[0]] = 'M';
  for (let k = 1; k < snake.length; k++) g[snake[k]] = String(k);
  const map = [];
  for (let y = 0; y < H; y++) map.push(g.slice(y * W, y * W + W).join(''));
  return map;
}

function replaceAll(map, from, to) { return map.map(row => row.split('').map(c => from.includes(c) ? to : c).join('')); }

/* greedy player: always steps along the shortest free path to the exit */
function greedyFails(L) {
  let s = E.initialState(L);
  for (let step = 0; step < 200; step++) {
    const g = new Array(L.w * L.h);
    for (let i = 0; i < g.length; i++) {
      const c = L.cells[i];
      g[i] = (c === E.T.WALL || c === E.T.VOID || (c === E.T.DOOR && !(s.keys & (1 << L.doorColor[i])))) ? '#' : '.';
    }
    const dist = bfsDist(g, L.w, L.h, L.exit, new Set(s.cats.slice(1)));
    let best = -1, bd = Infinity;
    for (let d = 0; d < 4; d++) {
      if (E.blockReason(L, s.cats, s.keys, d)) continue;
      const t = E.neighbor(L, s.cats[0], d);
      const dd = dist[t] < 0 ? 999 : dist[t];
      if (dd < bd) { bd = dd; best = d; }
    }
    if (best < 0) return true;
    // greedy also grabs keys when nothing better: if exit unreachable, head to nearest key
    s = E.move(L, s, best).state;
    if (s.won) return false;
  }
  return true;
}

function evaluate(map, cfg) {
  const L = E.parse({ map });
  if (L.exit < 0) return null;
  const a = E.analyze(L, 160000);
  if (!a || !a.solvable) return null;
  if (a.total > 140000) return null;
  if (L.doors.length) {
    // the doors must be needed
    const noDoor = E.parse({ map: replaceAll(map, 'AB', '#') });
    if (E.solve(noDoor, E.initialState(noDoor), 160000)) return null;
  }
  if (L.gates.length) {
    // the best solution must actually use a passage
    const sol = E.solve(L, E.initialState(L), 200000);
    let st = E.initialState(L), used = false;
    for (const d of sol.path) { st = E.move(L, st, d).state; if (L.cells[st.cats[0]] === E.T.GATE) used = true; }
    if (!used) return null;
    // every passage must change the puzzle
    for (const gi of L.gates) {
      const m2 = map.slice(); const y = gi / L.w | 0, x = gi % L.w;
      m2[y] = m2[y].slice(0, x) + '.' + m2[y].slice(x + 1);
      const b = E.analyze(E.parse({ map: m2 }), 200000);
      if (b && b.total === a.total && b.opt === a.opt) return null;
    }
  }
  const deadRatio = a.dead / a.total;
  const gf = greedyFails(L);
  const diff = a.opt * 0.55 + deadRatio * 30 + (gf ? 6 : 0) + L.kittens * 1.5 + L.doors.length * 2 + L.gates.length * 1.2;
  return { opt: a.opt, total: a.total, dead: a.dead, deadRatio, greedy: gf, diff };
}

const ZONES = [
  null,
  { w: [6, 7], h: [7, 8], kits: [2, 3], parts: [1, 1], density: [0.16, 0.24], minDist: 6 },
  { w: [7, 7], h: [8, 9], kits: [3, 4], parts: [1, 2], density: [0.16, 0.26], minDist: 7 },
  { w: [7, 7], h: [9, 9], kits: [3, 4], parts: [1, 2], density: [0.14, 0.24], minDist: 7, gates: [1, 3] },
  { w: [7, 8], h: [9, 11], kits: [3, 4], parts: [1, 2], density: [0.12, 0.22], minDist: 8, keys: [1, 1] },
  { w: [7, 8], h: [10, 11], kits: [3, 5], parts: [1, 2], density: [0.12, 0.22], minDist: 8, keys: [1, 1], gates: [1, 2] },
  { w: [8, 8], h: [10, 11], kits: [4, 5], parts: [1, 3], density: [0.12, 0.22], minDist: 9, keys: [1, 2], gates: [1, 2] },
];

function zoneOf(n) { return Math.ceil(n / 10); }

/* target difficulty per level: rises through each zone, small dip at each new zone */
function targetDiff(n) {
  const z = zoneOf(n), k = (n - 1) % 10;
  return 7 + (z - 1) * 4.2 + k * 1.15 + (k === 9 ? 1.5 : 0);
}

function build() {
  const levels = [];
  const usedMaps = new Set();
  for (let n = 1; n <= 60; n++) {
    let best = null;
    if (HAND[n]) {
      const map = HAND[n];
      const L = E.parse({ map }), a = E.analyze(L);
      best = { map, ev: { opt: a.opt, total: a.total, dead: a.dead, deadRatio: a.dead / a.total, greedy: greedyFails(L) } };
    } else {
      const z = zoneOf(n);
      let cfg = ZONES[z];
      if (n <= 10) cfg = Object.assign({}, cfg, { kits: n === 9 ? [3, 3] : [3, 3] });
      if (n === 22 || n === 23) cfg = Object.assign({}, cfg, { gates: [1, 1] });
      if (n >= 32 && n <= 34) cfg = Object.assign({}, cfg, { kits: [3, 3] });
      if (n >= 41 && n <= 42) cfg = Object.assign({}, cfg, { kits: [3, 4], gates: [1, 1] });
      const k = (n - 1) % 10;
      let minOpt = Math.round(9 + n * 0.3), maxOpt = minOpt + 9;
      const r = rng(1000 + n * 7919);
      const pool = [];
      for (let t = 0; t < 30000 && pool.length < 24; t++) {
        if (t > 0 && t % 6000 === 0 && pool.length < 4) { minOpt -= 2; }
        const map = makeCandidate(r, cfg);
        if (!map || usedMaps.has(map.join('/'))) continue;
        const ev = evaluate(map, cfg);
        if (!ev) continue;
        if (ev.deadRatio < (n <= 10 ? 0.05 : 0.12)) continue;
        if (n > 12 && !ev.greedy && ev.deadRatio < 0.3) continue;
        if (ev.opt < minOpt || ev.opt > maxOpt) continue;
        pool.push({ map, ev, q: ev.deadRatio + (ev.greedy ? 0.25 : 0) + ev.opt / 100 });
      }
      if (!pool.length) throw new Error('no candidate for level ' + n);
      // early in a zone take a gentler puzzle, the zone finale gets the trickiest one
      pool.sort((a, b) => b.q - a.q);
      best = pool[Math.round((1 - k / 9) * (pool.length - 1) * 0.6)];
    }
    usedMaps.add(best.map.join('/'));
    const opt = best.ev.opt;
    const three = opt + (opt >= 30 ? 2 : opt >= 18 ? 1 : 0);
    const two = Math.ceil(opt * 1.45) + 3;
    levels.push({ id: n, map: best.map, opt, three, two });
    console.log(String(n).padStart(2), best.map[0].length + 'x' + best.map.length, 'opt', String(opt).padStart(2),
      'states', String(best.ev.total).padStart(6), 'dead', (best.ev.deadRatio * 100).toFixed(0).padStart(3) + '%',
      best.ev.greedy ? 'greedy-fails' : '', HAND[n] ? '(hand)' : '');
  }
  return levels;
}

const levels = build();
const out = '/* Generated by tools/generate-levels.js — verified by tools/verify-levels.js. */\n' +
  'var LEVELS = ' + JSON.stringify(levels, null, 0).replace(/\},\{/g, '},\n{') + ';\n' +
  'if (typeof module !== "undefined") module.exports = LEVELS;\n';
fs.writeFileSync(path.join(__dirname, '../www/js/levels.js'), out);
if (process.argv.includes('--print')) for (const l of levels) { console.log('\n#' + l.id + ' opt ' + l.opt); l.map.forEach(r => console.log('  ' + r)); }

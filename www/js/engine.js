/* PAW TRAIL: KITTY ESCAPE — pure game logic (no DOM).
 * Shared by the game (browser global `Engine`) and the Node level tools.
 *
 * Map legend (level.map is an array of strings, one per row):
 *   .  floor            #  obstacle           _  empty space (outside the room)
 *   M  mother cat       1-7 kittens (1 stands next to M, 2 next to 1, ...)
 *   E  exit (cat door)  ^ > v <  one-way passage (enter only moving that way)
 *   a b  key (colour a / b)       A B  locked door (opened by key a / b)
 */
(function (root) {
  'use strict';
  var DX = [0, 1, 0, -1];
  var DY = [-1, 0, 1, 0];
  var DIR_NAMES = ['up', 'right', 'down', 'left'];
  var T = { FLOOR: 0, WALL: 1, VOID: 2, EXIT: 3, GATE: 4, DOOR: 5 };
  var GATE_CH = { '^': 0, '>': 1, 'v': 2, '<': 3 };

  function parse(def) {
    var rows = def.map;
    var h = rows.length, w = 0, i, x, y;
    for (i = 0; i < h; i++) w = Math.max(w, rows[i].length);
    var n = w * h;
    var cells = new Uint8Array(n), gateDir = new Int8Array(n).fill(-1);
    var doorColor = new Int8Array(n).fill(-1), keyColor = new Int8Array(n).fill(-1);
    var mother = -1, kit = [], exit = -1, keys = [], doors = [], gates = [];
    for (y = 0; y < h; y++) {
      for (x = 0; x < w; x++) {
        var c = rows[y][x] || '_', idx = y * w + x;
        if (c === '#') cells[idx] = T.WALL;
        else if (c === '_' || c === ' ') cells[idx] = T.VOID;
        else if (c === 'E') { cells[idx] = T.EXIT; exit = idx; }
        else if (GATE_CH.hasOwnProperty(c)) { cells[idx] = T.GATE; gateDir[idx] = GATE_CH[c]; gates.push(idx); }
        else if (c === 'A' || c === 'B') { cells[idx] = T.DOOR; doorColor[idx] = c === 'A' ? 0 : 1; doors.push(idx); }
        else {
          cells[idx] = T.FLOOR;
          if (c === 'a' || c === 'b') { keyColor[idx] = c === 'a' ? 0 : 1; keys.push(idx); }
          else if (c === 'M') mother = idx;
          else if (c >= '1' && c <= '9') kit[+c - 1] = idx;
        }
      }
    }
    var start = [mother].concat(kit);
    return {
      id: def.id, w: w, h: h, cells: cells, gateDir: gateDir, doorColor: doorColor,
      keyColor: keyColor, keys: keys, doors: doors, gates: gates, exit: exit,
      start: start, kittens: kit.length, looks: def.looks || null,
      opt: def.opt || 0, three: def.three || 0, two: def.two || 0, map: rows
    };
  }

  function initialState(L) { return { cats: L.start.slice(), keys: 0, moves: 0 }; }

  function neighbor(L, i, d) {
    var x = i % L.w + DX[d], y = (i / L.w | 0) + DY[d];
    if (x < 0 || y < 0 || x >= L.w || y >= L.h) return -1;
    return y * L.w + x;
  }

  /* Why the mother cannot step from her cell in direction d (null if she can). */
  function blockReason(L, cats, keys, d) {
    var t = neighbor(L, cats[0], d);
    if (t < 0) return 'edge';
    var c = L.cells[t];
    if (c === T.WALL || c === T.VOID) return 'wall';
    if (c === T.DOOR && !(keys & (1 << L.doorColor[t]))) return 'door';
    if (c === T.GATE && L.gateDir[t] !== d) return 'gate';
    for (var k = 0; k < cats.length; k++) if (cats[k] === t) return 'cat';
    return null;
  }

  /* Apply a move. Returns null for an invalid move (state untouched). */
  function move(L, s, d) {
    if (s.won) return null;
    var why = blockReason(L, s.cats, s.keys, d);
    if (why) return null;
    var t = neighbor(L, s.cats[0], d);
    var cats = new Array(s.cats.length);
    cats[0] = t;
    for (var k = 1; k < cats.length; k++) cats[k] = s.cats[k - 1];
    var keys = s.keys, picked = -1, opened = [];
    var kc = L.keyColor[t];
    if (kc >= 0 && !(keys & (1 << kc))) {
      keys |= 1 << kc; picked = kc;
      for (var j = 0; j < L.doors.length; j++) if (L.doorColor[L.doors[j]] === kc) opened.push(L.doors[j]);
    }
    return {
      state: { cats: cats, keys: keys, moves: s.moves + 1, won: t === L.exit, dir: d },
      picked: picked, opened: opened, win: t === L.exit
    };
  }

  function hasAnyMove(L, s) {
    for (var d = 0; d < 4; d++) if (!blockReason(L, s.cats, s.keys, d)) return true;
    return false;
  }

  /* ---------- solver (breadth-first search, optimal in moves) ---------- */
  function encode(cats, keys, w, P) {
    var code = 0;
    for (var k = cats.length - 1; k >= 1; k--) {
      var a = cats[k - 1], b = cats[k], d;
      if (b === a - w) d = 0; else if (b === a + 1) d = 1; else if (b === a + w) d = 2; else d = 3;
      code = code * 4 + d;
    }
    return ((cats[0] * P) + code) * 4 + keys;
  }
  function decode(code, n, w, P, out) {
    var keys = code % 4; code = (code - keys) / 4;
    var body = code % P, m = (code - body) / P;
    out[0] = m;
    for (var k = 1; k <= n; k++) {
      var d = body % 4; body = (body - d) / 4;
      var a = out[k - 1];
      out[k] = d === 0 ? a - w : d === 1 ? a + 1 : d === 2 ? a + w : a - 1;
    }
    return keys;
  }

  /* Shortest solution from state s. Returns {path:[dirs], explored} or null. */
  function solve(L, s, maxStates) {
    maxStates = maxStates || 600000;
    if (s.won) return { path: [], explored: 0 };
    var n = s.cats.length - 1, w = L.w, P = Math.pow(4, n);
    var startCode = encode(s.cats, s.keys, w, P);
    var seen = new Map(); seen.set(startCode, -1);
    var queue = [startCode], qi = 0, cats = new Array(n + 1);
    while (qi < queue.length) {
      if (seen.size > maxStates) return null;
      var code = queue[qi++];
      var keys = decode(code, n, w, P, cats);
      for (var d = 0; d < 4; d++) {
        if (blockReason(L, cats, keys, d)) continue;
        var t = neighbor(L, cats[0], d);
        var nk = keys, kc = L.keyColor[t];
        if (kc >= 0) nk |= 1 << kc;
        // new body: direction from t back to the old mother, then the old body minus its last link
        var oldBody = Math.floor(code / 4) % P;
        var newBody = n === 0 ? 0 : ((oldBody % (P / 4)) * 4 + (d + 2) % 4);
        var nc = ((t * P) + newBody) * 4 + nk;
        if (seen.has(nc)) continue;
        seen.set(nc, code * 4 + d);
        if (t === L.exit) {
          var path = [], cur = nc;
          while (true) {
            var p = seen.get(cur);
            if (p === -1) break;
            path.push(p % 4); cur = (p - p % 4) / 4;
          }
          path.reverse();
          return { path: path, explored: seen.size };
        }
        queue.push(nc);
      }
    }
    return null;
  }

  /* Full reachability analysis (used by the level tools). */
  function analyze(L, maxStates) {
    maxStates = maxStates || 2000000;
    var s = initialState(L), n = s.cats.length - 1, w = L.w, P = Math.pow(4, n);
    var start = encode(s.cats, s.keys, w, P);
    var index = new Map(); index.set(start, 0);
    var codes = [start], depth = [0], edges = [], wins = [], cats = new Array(n + 1);
    for (var qi = 0; qi < codes.length; qi++) {
      if (codes.length > maxStates) return null;
      var code = codes[qi], keys = decode(code, n, w, P, cats), out = [];
      for (var d = 0; d < 4; d++) {
        if (blockReason(L, cats, keys, d)) continue;
        var t = neighbor(L, cats[0], d), nk = keys, kc = L.keyColor[t];
        if (kc >= 0) nk |= 1 << kc;
        var oldBody = Math.floor(code / 4) % P;
        var newBody = n === 0 ? 0 : ((oldBody % (P / 4)) * 4 + (d + 2) % 4);
        var nc = ((t * P) + newBody) * 4 + nk, id = index.get(nc);
        if (id === undefined) {
          id = codes.length; index.set(nc, id); codes.push(nc); depth.push(depth[qi] + 1);
          if (t === L.exit) wins.push(id);
        }
        out.push(id);
      }
      edges.push(out);
    }
    var total = codes.length, isWin = new Uint8Array(total);
    for (var i = 0; i < wins.length; i++) isWin[wins[i]] = 1;
    for (i = 0; i < total; i++) if (isWin[i]) edges[i] = [];
    // reverse reachability to a win
    var rev = new Array(total);
    for (i = 0; i < total; i++) rev[i] = [];
    for (i = 0; i < total; i++) for (var e = 0; e < edges[i].length; e++) rev[edges[i][e]].push(i);
    var good = new Uint8Array(total), stack = wins.slice();
    for (i = 0; i < wins.length; i++) good[wins[i]] = 1;
    while (stack.length) {
      var v = stack.pop();
      for (e = 0; e < rev[v].length; e++) { var u = rev[v][e]; if (!good[u]) { good[u] = 1; stack.push(u); } }
    }
    var dead = 0, stuck = 0;
    for (i = 0; i < total; i++) { if (!good[i]) dead++; if (!isWin[i] && edges[i].length === 0) stuck++; }
    var opt = Infinity;
    for (i = 0; i < wins.length; i++) opt = Math.min(opt, depth[wins[i]]);
    // how many first moves keep the puzzle solvable vs. lead to a trap
    return { total: total, dead: dead, stuck: stuck, opt: wins.length ? opt : -1, solvable: wins.length > 0, startGood: !!good[0] };
  }

  function starsFor(L, moves) {
    if (moves <= L.three) return 3;
    if (moves <= L.two) return 2;
    return 1;
  }

  var api = {
    T: T, DX: DX, DY: DY, DIR_NAMES: DIR_NAMES, parse: parse, initialState: initialState,
    neighbor: neighbor, blockReason: blockReason, move: move, hasAnyMove: hasAnyMove,
    solve: solve, analyze: analyze, starsFor: starsFor
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Engine = api;
})(this);

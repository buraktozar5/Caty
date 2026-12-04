/* Checks every level and the core rules. Exit code 1 on any problem.
 * node tools/verify-levels.js */
'use strict';
const E = require('../www/js/engine.js');
const LEVELS = require('../www/js/levels.js');
let errors = 0;
const fail = (id, msg) => { errors++; console.log('  FAIL level ' + id + ': ' + msg); };

if (LEVELS.length !== 60) fail('-', 'expected 60 levels, found ' + LEVELS.length);
const seen = new Set();
const T = E.T;

for (const def of LEVELS) {
  const L = E.parse(def), id = def.id;
  const key = def.map.join('/');
  if (seen.has(key)) fail(id, 'duplicate map'); seen.add(key);
  // a mirrored copy of another level also counts as a duplicate
  const mir = def.map.map(r => r.split('').reverse().join('')).join('/');
  if (seen.has(mir) && mir !== key) fail(id, 'mirror of another level');
  if (L.exit < 0) fail(id, 'no exit');
  if (L.start.some(c => c == null || c < 0)) fail(id, 'missing mother or kitten');
  for (let k = 1; k < L.start.length; k++) {
    const a = L.start[k - 1], b = L.start[k];
    const d = Math.abs(a % L.w - b % L.w) + Math.abs(Math.floor(a / L.w) - Math.floor(b / L.w));
    if (d !== 1) fail(id, 'kitten ' + k + ' is not next to the cat ahead of it');
  }
  for (const c of L.start) if (L.cells[c] !== T.FLOOR || L.keyColor[c] >= 0) fail(id, 'a cat starts on a special tile');
  // every key has a door and every door a key
  for (const di of L.doors) if (!L.keys.some(k => L.keyColor[k] === L.doorColor[di])) fail(id, 'door without key');
  // zone mechanics
  const z = Math.ceil(id / 10);
  if (z <= 2 && (L.gates.length || L.doors.length)) fail(id, 'mechanic introduced too early');
  if (z === 3 && !L.gates.length) fail(id, 'library levels need one-way passages');
  if (z === 4 && (!L.doors.length || L.gates.length)) fail(id, 'shop levels use keys and doors');
  if (z >= 5 && !(L.doors.length || L.gates.length)) fail(id, 'late levels should use mechanics');
  // solve and replay with the real move function
  const sol = E.solve(L, E.initialState(L), 2000000);
  if (!sol) { fail(id, 'NOT SOLVABLE'); continue; }
  if (sol.path.length !== def.opt) fail(id, 'stored optimum ' + def.opt + ' but solver found ' + sol.path.length);
  if (def.three < sol.path.length) fail(id, '3-star limit below the optimum');
  if (def.two < def.three) fail(id, '2-star limit below 3-star limit');
  let s = E.initialState(L);
  for (const d of sol.path) {
    const r = E.move(L, s, d);
    if (!r) { fail(id, 'replay hit an invalid move'); break; }
    s = r.state;
  }
  if (!s.won) fail(id, 'replay did not reach the exit');
  if (s.moves !== sol.path.length) fail(id, 'move count mismatch');
  const a = E.analyze(L);
  console.log(String(id).padStart(2) + '  ' + (L.w + 'x' + L.h).padEnd(5) + ' kittens ' + L.kittens +
    '  best ' + String(def.opt).padStart(2) + '  ★★★<=' + String(def.three).padStart(2) + ' ★★<=' + String(def.two).padStart(2) +
    '  keys ' + L.keys.length + ' gates ' + L.gates.length + '  states ' + String(a.total).padStart(5) + '  traps ' + Math.round(a.dead / a.total * 100) + '%');
}

/* ---- rule tests on random play ---- */
function rnd(seed) { let x = seed; return () => (x = (x * 1103515245 + 12345) % 2147483648) / 2147483648; }
const r = rnd(7);
let ruleErrors = 0;
for (const def of LEVELS) {
  const L = E.parse(def);
  let s = E.initialState(L);
  const hist = [];
  for (let step = 0; step < 400; step++) {
    if (r() < 0.25 && hist.length) { // undo restores everything
      const prev = hist.pop();
      s = prev;
      continue;
    }
    const d = Math.floor(r() * 4);
    const res = E.move(L, s, d);
    if (!res) {
      // invalid: nothing changes, no move counted (the state object is untouched)
      continue;
    }
    const n = res.state;
    if (n.moves !== s.moves + 1) { ruleErrors++; console.log('  move count wrong', def.id); }
    // kittens follow: kitten k goes to where cat k-1 was
    for (let k = 1; k < n.cats.length; k++) if (n.cats[k] !== s.cats[k - 1]) { ruleErrors++; console.log('  follow rule broken', def.id); }
    // nobody overlaps, nobody stands in a wall or a closed door
    if (new Set(n.cats).size !== n.cats.length) { ruleErrors++; console.log('  overlap', def.id); }
    for (const c of n.cats) {
      const t = L.cells[c];
      if (t === T.WALL || t === T.VOID) { ruleErrors++; console.log('  cat in wall', def.id); }
      if (t === T.DOOR && !(n.keys & (1 << L.doorColor[c]))) { ruleErrors++; console.log('  cat in closed door', def.id); }
    }
    if (L.cells[n.cats[0]] === T.GATE && L.gateDir[n.cats[0]] !== d) { ruleErrors++; console.log('  entered gate the wrong way', def.id); }
    hist.push(s);
    s = n;
    if (s.won) { s = E.initialState(L); hist.length = 0; }
  }
  // undo all the way back must give the start state with keys reset
  while (hist.length) s = hist.pop();
  if (s.moves !== 0 || s.keys !== 0 || s.cats.join() !== L.start.join()) { ruleErrors++; console.log('  undo to start failed', def.id); }
}
errors += ruleErrors;
console.log(errors ? '\n' + errors + ' PROBLEM(S) FOUND' : '\nAll 60 levels solvable, 3 stars reachable in every level, movement rules OK.');
process.exit(errors ? 1 : 0);

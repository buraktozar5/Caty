/* Rewards, unlocks, achievements and the daily puzzle. Rewards can only be
 * earned once: first clear, each newly earned star, one daily reward per day. */
(function (root) {
  'use strict';
  var E = root.Engine;
  var COIN_FIRST = 30, COIN_STAR = 5, DAILY_COINS = 20, HINT_COST = 25, AD_COINS = 15;

  var ACH = [
    { id: 'first', reward: 20, prog: function (d) { return [d.catTotal > 0 ? 1 : 0, 1]; } },
    { id: 'ten', reward: 50, prog: function (d) { return [cleared(d), 10]; } },
    { id: 'stars10', reward: 60, prog: function (d) { return [threeStars(d), 10]; } },
    { id: 'bed', reward: 40, prog: function (d) { return [d.items.bed ? 1 : 0, 1]; } },
    { id: 'daily3', reward: 60, prog: function (d) { return [d.daily.count, 3]; } },
    { id: 'nohint', reward: 50, prog: function (d) { return [d.noHintFinale ? 1 : 0, 1]; } },
    { id: 'thirty', reward: 100, prog: function (d) { return [cleared(d), 30]; } },
    { id: 'stars30', reward: 150, prog: function (d) { return [threeStars(d), 30]; } },
    { id: 'house', reward: 150, prog: function (d) { return [root.House.items.filter(function (i) { return d.items[i.id]; }).length, root.House.items.length]; } },
    { id: 'all', reward: 300, prog: function (d) { return [cleared(d), 60]; } }
  ];

  function cleared(d) { var n = 0; for (var k in d.levels) if (d.levels[k].stars > 0) n++; return n; }
  function threeStars(d) { var n = 0; for (var k in d.levels) if (d.levels[k].stars >= 3) n++; return n; }

  function looksFor(id, n) { var a = []; for (var k = 0; k < n; k++) a.push((id - 1 + k) % 7); return a; }

  function todayKey(date) {
    var d = date || new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  var P = {
    COIN_FIRST: COIN_FIRST, COIN_STAR: COIN_STAR, HINT_COST: HINT_COST, DAILY_COINS: DAILY_COINS, AD_COINS: AD_COINS,
    ACH: ACH,
    levelDef: function (id) {
      var def = root.LEVELS[id - 1];
      return { id: def.id, map: def.map, opt: def.opt, three: def.three, two: def.two, looks: looksFor(id, countKits(def.map)) };
    },
    zoneOf: function (id) { return Math.ceil(id / 10); },
    cleared: function () { return cleared(root.Store.data); },
    threeStars: function () { return threeStars(root.Store.data); },
    zoneStars: function (z) {
      var d = root.Store.data, n = 0;
      for (var i = (z - 1) * 10 + 1; i <= z * 10; i++) n += d.levels[i] ? d.levels[i].stars : 0;
      return n;
    },
    isUnlocked: function (id) { return id <= root.Store.data.unlocked; },

    /* Record a finished level; returns everything the result screen shows. */
    complete: function (id, moves, hintsUsed) {
      var d = root.Store.data, def = root.LEVELS[id - 1];
      var L = { three: def.three, two: def.two };
      var stars = E.starsFor(L, moves);
      var prev = d.levels[id];
      var first = !prev || !prev.stars;
      var prevStars = prev ? prev.stars : 0;
      var coins = 0;
      if (first) coins += COIN_FIRST;
      var newStars = Math.max(0, stars - prevStars);
      coins += newStars * COIN_STAR;
      var newBest = !prev || !prev.best || moves < prev.best;
      d.levels[id] = { stars: Math.max(stars, prevStars), best: prev && prev.best ? Math.min(prev.best, moves) : moves };
      var prevUnlocked = d.unlocked;
      d.unlocked = Math.max(d.unlocked, Math.min(60, id + 1));
      d.last = Math.min(60, id + 1);
      var kits = countKits(def.map), rescuedNow = 0, newTypes = [];
      if (!d.rescued[id]) {
        d.rescued[id] = true; d.catTotal += kits; rescuedNow = kits;
        looksFor(id, kits).forEach(function (t) { if (d.catTypes.indexOf(t) < 0) { d.catTypes.push(t); newTypes.push(t); } });
      }
      if (id % 10 === 0 && !hintsUsed) d.noHintFinale = true;
      d.coins += coins;
      d.stats.completions++;
      root.Store.save();
      return { stars: stars, coins: coins, moves: moves, first: first, newBest: newBest && !first, rescued: rescuedNow, kits: kits,
        looks: looksFor(id, kits), newTypes: newTypes, zoneUnlocked: d.unlocked > prevUnlocked && d.unlocked % 10 === 1 ? P.zoneOf(d.unlocked) : 0,
        finale: id === 60 && first };
    },

    /* Achievements whose goal is met get their one-time reward. */
    checkAchievements: function () {
      var d = root.Store.data, got = [];
      ACH.forEach(function (a) {
        if (d.ach[a.id]) return;
        var p = a.prog(d);
        if (p[0] >= p[1]) { d.ach[a.id] = true; d.coins += a.reward; got.push(a); }
      });
      if (got.length) root.Store.save();
      return got;
    },

    /* ---- daily puzzle: a level picked from the date, mirrored on odd days ---- */
    today: todayKey,
    dailyDef: function (date) {
      var key = todayKey(date), h = 0;
      for (var i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
      h = (h ^ (h >>> 13)) * 2654435761 >>> 0;
      var id = 6 + (h % 40);                  // levels 6-45: fair for everyone
      var def = P.levelDef(id), mirror = (h >>> 8) & 1;
      if (mirror) def.map = def.map.map(function (row) { return row.split('').reverse().map(function (c) { return c === '<' ? '>' : c === '>' ? '<' : c; }).join(''); });
      def.looks = def.looks.map(function (l, k) { return (l + 3 + (h >>> 4) % 4) % 7; });
      def.daily = key; def.baseId = id;
      return def;
    },
    dailyDoneToday: function () { return root.Store.data.daily.date === todayKey(); },
    completeDaily: function (moves) {
      var d = root.Store.data, key = todayKey(), first = d.daily.date !== key, coins = 0;
      if (first) { d.daily.date = key; d.daily.count++; coins = DAILY_COINS; d.coins += coins; }
      var best = d.daily.best || {};
      best = {}; best[key] = Math.min(moves, (d.daily.best && d.daily.best[key]) || Infinity);
      d.daily.best = best;  // only today's best is kept
      root.Store.save();
      return { coins: coins, first: first };
    },

    buyItem: function (id) {
      var d = root.Store.data, it = root.House.items.filter(function (i) { return i.id === id; })[0];
      if (!it || d.items[id] || d.coins < it.price) return false;
      d.coins -= it.price; d.items[id] = true; root.Store.save();
      return true;
    }
  };

  function countKits(map) { var n = 0; map.forEach(function (r) { for (var i = 0; i < r.length; i++) if (r[i] >= '1' && r[i] <= '9') n++; }); return n; }
  P.countKits = countKits;
  P.looksFor = looksFor;

  root.Progress = P;
})(this);

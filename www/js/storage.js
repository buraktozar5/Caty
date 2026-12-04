/* Save data. Kept in localStorage (two copies, so a write cut off half way
 * never loses progress) and, inside the Android app, mirrored to the
 * Capacitor Preferences store which survives WebView cache clears. */
(function (root) {
  'use strict';
  var KEY = 'pawtrail.save.v1', BAK = 'pawtrail.save.v1.bak';

  function defaults() {
    return {
      v: 1, coins: 0, freeHints: 3, unlocked: 1, last: 1,
      levels: {},            // id -> {stars, best}
      rescued: {},           // level id -> true (kittens of that level are home)
      catTypes: [],          // kitten looks that live in the cat house
      catTotal: 0,           // number of kittens brought home
      items: {},             // cat house items bought
      daily: { date: '', count: 0, best: {} },
      ach: {},               // achievement id -> true (reward paid)
      tut: {},               // tutorial bubbles already shown
      stats: { completions: 0, lastAdAt: 0, sinceAd: 0, hintsUsed: 0 },
      settings: { music: true, sfx: true, vib: true, lang: '' },
      finale: false
    };
  }

  function merge(base, saved) {
    for (var k in saved) {
      if (!saved.hasOwnProperty(k)) continue;
      var v = saved[k];
      if (v && typeof v === 'object' && !Array.isArray(v) && base[k] && typeof base[k] === 'object' && !Array.isArray(base[k])) merge(base[k], v);
      else base[k] = v;
    }
    return base;
  }

  function readLS(key) {
    try { var s = localStorage.getItem(key); return s ? JSON.parse(s) : null; } catch (e) { return null; }
  }

  function prefs() {
    var C = root.Capacitor;
    return C && C.isNativePlatform && C.isNativePlatform() && C.Plugins && C.Plugins.Preferences ? C.Plugins.Preferences : null;
  }

  var Store = {
    data: defaults(),
    load: function (done) {
      var saved = readLS(KEY) || readLS(BAK);
      var P = prefs();
      var finish = function (native) {
        var pick = saved;
        // prefer whichever copy has more progress (native copy survives cache clears)
        if (native && (!pick || (native.stats && pick.stats && native.stats.completions > pick.stats.completions) || (native._t || 0) > (pick._t || 0))) pick = native;
        Store.data = merge(defaults(), pick || {});
        done && done();
      };
      if (!P) return finish(null);
      var timer = setTimeout(function () { timer = null; finish(null); }, 800);
      P.get({ key: KEY }).then(function (r) {
        if (!timer) return; clearTimeout(timer);
        var obj = null; try { obj = r && r.value ? JSON.parse(r.value) : null; } catch (e) { obj = null; }
        finish(obj);
      }).catch(function () { if (timer) { clearTimeout(timer); finish(null); } });
    },
    save: function () {
      Store.data._t = Date.now();
      var s;
      try { s = JSON.stringify(Store.data); } catch (e) { return; }
      try { localStorage.setItem(BAK, s); localStorage.setItem(KEY, s); } catch (e) { /* storage full or blocked */ }
      var P = prefs();
      if (P) { try { P.set({ key: KEY, value: s }).catch(function () {}); } catch (e) {} }
    },
    reset: function () { Store.data = defaults(); Store.save(); }
  };
  root.Store = Store;
})(this);

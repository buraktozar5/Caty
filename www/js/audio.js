/* All sounds and music are synthesized at runtime with the Web Audio API:
 * no audio files, no licensing questions, tiny download. */
(function (root) {
  'use strict';
  var ctx = null, master = null, sfxBus = null, musicBus = null;
  var musicOn = true, sfxOn = true, musicTimer = null, nextTime = 0, step = 0, theme = 0;

  function init() {
    if (ctx) return ctx;
    var AC = root.AudioContext || root.webkitAudioContext;
    if (!AC) return null;
    try { ctx = new AC(); } catch (e) { return null; }
    master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
    var comp = ctx.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3; comp.connect(master);
    sfxBus = ctx.createGain(); sfxBus.gain.value = 0.55; sfxBus.connect(comp);
    musicBus = ctx.createGain(); musicBus.gain.value = 0.0; musicBus.connect(comp);
    return ctx;
  }

  function tone(opt) {
    if (!ctx) return;
    var t = (opt.at || ctx.currentTime), o = ctx.createOscillator(), g = ctx.createGain();
    o.type = opt.type || 'sine';
    o.frequency.setValueAtTime(opt.f, t);
    if (opt.f2) o.frequency.exponentialRampToValueAtTime(opt.f2, t + (opt.glide || opt.d));
    var a = opt.a || 0.005, d = opt.d || 0.2, v = opt.v || 0.3;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
    var node = o;
    if (opt.lp) { var f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = opt.lp; o.connect(f); node = f; }
    node.connect(g); g.connect(opt.bus || sfxBus);
    o.start(t); o.stop(t + a + d + 0.05);
  }

  function noise(opt) {
    if (!ctx) return;
    var t = opt.at || ctx.currentTime, len = Math.floor(ctx.sampleRate * (opt.d || 0.08));
    var buf = ctx.createBuffer(1, len, ctx.sampleRate), data = buf.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var src = ctx.createBufferSource(); src.buffer = buf;
    var f = ctx.createBiquadFilter(); f.type = opt.ft || 'bandpass'; f.frequency.value = opt.ff || 1200; f.Q.value = opt.q || 1;
    var g = ctx.createGain(); g.gain.value = opt.v || 0.2;
    src.connect(f); f.connect(g); g.connect(sfxBus); src.start(t);
  }

  var N = function (semi) { return 440 * Math.pow(2, (semi - 9) / 12); }; // semitones from C4

  var SFX = {
    move: function () {
      var p = 1 + (Math.random() - 0.5) * 0.12;
      tone({ f: 330 * p, f2: 520 * p, d: 0.08, v: 0.16, type: 'triangle', lp: 1800 });
      noise({ d: 0.04, ff: 2200, v: 0.05 });
    },
    bump: function () {
      tone({ f: 190, f2: 140, d: 0.14, v: 0.18, type: 'sine' });
      tone({ f: 120, d: 0.1, v: 0.12, type: 'triangle', at: ctx.currentTime + 0.05 });
    },
    key: function () {
      [0, 4, 7, 12, 16].forEach(function (s, i) { tone({ f: N(s + 24), d: 0.25, v: 0.14, type: 'triangle', at: ctx.currentTime + i * 0.05 }); });
    },
    door: function () {
      tone({ f: 160, f2: 240, d: 0.25, v: 0.2, type: 'sawtooth', lp: 600 });
      noise({ d: 0.06, ff: 900, v: 0.15, at: ctx.currentTime + 0.22 });
      tone({ f: N(19), d: 0.2, v: 0.1, at: ctx.currentTime + 0.25 });
    },
    win: function () {
      [0, 4, 7, 12, 7, 12, 16].forEach(function (s, i) { tone({ f: N(s + 12), d: 0.32, v: 0.16, type: i % 2 ? 'sine' : 'triangle', at: ctx.currentTime + i * 0.085 }); });
    },
    star: function (i) {
      var s = [12, 16, 19][i || 0] + 12;
      tone({ f: N(s), d: 0.5, v: 0.17, type: 'sine' });
      tone({ f: N(s + 12), d: 0.35, v: 0.06, type: 'sine' });
    },
    coin: function () {
      tone({ f: N(28), d: 0.08, v: 0.12, type: 'square', lp: 3000 });
      tone({ f: N(33), d: 0.25, v: 0.12, type: 'square', lp: 3000, at: ctx.currentTime + 0.07 });
    },
    button: function () { tone({ f: 620, f2: 880, d: 0.06, v: 0.1, type: 'sine' }); },
    pop: function () { tone({ f: 500, f2: 1100, d: 0.09, v: 0.12, type: 'sine' }); },
    meow: function (pitch) {
      if (!ctx) return;
      var p = pitch || 1, t = ctx.currentTime, o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(520 * p, t);
      o.frequency.linearRampToValueAtTime(820 * p, t + 0.12);
      o.frequency.linearRampToValueAtTime(560 * p, t + 0.38);
      f.type = 'bandpass'; f.Q.value = 4;
      f.frequency.setValueAtTime(900, t); f.frequency.linearRampToValueAtTime(2200, t + 0.14); f.frequency.linearRampToValueAtTime(1100, t + 0.4);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.22, t + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
      o.connect(f); f.connect(g); g.connect(sfxBus); o.start(t); o.stop(t + 0.45);
    },
    purchase: function () {
      [0, 7, 12, 16, 19, 24].forEach(function (s, i) { tone({ f: N(s + 12), d: 0.3, v: 0.12, type: 'triangle', at: ctx.currentTime + i * 0.06 }); });
    },
    fanfare: function () {
      [[0, 4, 7], [5, 9, 12], [7, 11, 14], [12, 16, 19]].forEach(function (ch, i) {
        ch.forEach(function (s) { tone({ f: N(s + 12), d: 0.6, v: 0.09, type: 'triangle', at: ctx.currentTime + i * 0.28 }); });
      });
    }
  };

  /* ---- gentle generative music: pad + music box + soft bass ---- */
  var PROGS = [
    [[0, 4, 7, 11], [9, 12, 16, 19], [5, 9, 12, 16], [7, 11, 14, 17]],   // Cmaj7 Am7 Fmaj7 G7
    [[2, 5, 9, 12], [7, 11, 14, 17], [0, 4, 7, 11], [9, 12, 16, 19]],    // Dm7 G7 Cmaj7 Am7
    [[5, 9, 12, 16], [4, 7, 11, 14], [2, 5, 9, 12], [7, 11, 14, 19]],    // Fmaj7 Em7 Dm7 G
  ];
  var BPM = 84, STEP = 60 / BPM / 2; // eighth notes
  var MELODY = [0, -1, 2, -1, 1, 3, -1, 2, 3, -1, 2, 1, 0, -1, -1, -1];

  function scheduleStep(t) {
    var prog = PROGS[theme % PROGS.length];
    var bar = Math.floor(step / 8) % 4, pos = step % 8, chord = prog[bar];
    if (pos === 0) {
      chord.forEach(function (s) { tone({ f: N(s), a: 0.5, d: 2.6, v: 0.035, type: 'sine', lp: 900, bus: musicBus, at: t }); });
      tone({ f: N(chord[0] - 12), a: 0.01, d: 0.9, v: 0.12, type: 'triangle', lp: 500, bus: musicBus, at: t });
    }
    if (pos === 4) tone({ f: N(chord[2] - 12), a: 0.01, d: 0.6, v: 0.08, type: 'triangle', lp: 500, bus: musicBus, at: t });
    var phrase = Math.floor(step / 16) % 4;
    var m = MELODY[(step + phrase * 3) % 16];
    if (m >= 0 && !(phrase === 3 && pos > 4)) {
      var note = chord[(m + phrase) % 4] + 12 + (m === 3 && phrase % 2 ? 12 : 0);
      tone({ f: N(note), a: 0.004, d: 0.7, v: 0.07, type: 'sine', bus: musicBus, at: t });
      tone({ f: N(note + 12), a: 0.004, d: 0.25, v: 0.018, type: 'sine', bus: musicBus, at: t });
    }
    step++;
  }

  function tick() {
    if (!ctx) return;
    while (nextTime < ctx.currentTime + 0.35) { scheduleStep(nextTime); nextTime += STEP; }
  }

  var Audio = {
    unlock: function () {
      if (!init()) return;
      if (ctx.state === 'suspended') ctx.resume().catch(function () {});
      if (musicOn) Audio.startMusic();
    },
    setMusic: function (on) { musicOn = on; if (on) Audio.startMusic(); else Audio.stopMusic(); },
    setSfx: function (on) { sfxOn = on; },
    setTheme: function (z) { theme = z; },
    startMusic: function () {
      if (!ctx || !musicOn || musicTimer) return;
      nextTime = ctx.currentTime + 0.1;
      musicBus.gain.cancelScheduledValues(ctx.currentTime);
      musicBus.gain.setValueAtTime(musicBus.gain.value, ctx.currentTime);
      musicBus.gain.linearRampToValueAtTime(0.75, ctx.currentTime + 1.5);
      musicTimer = setInterval(tick, 90);
      tick();
    },
    stopMusic: function () {
      if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
      if (ctx) { musicBus.gain.cancelScheduledValues(ctx.currentTime); musicBus.gain.setValueAtTime(0, ctx.currentTime); }
    },
    suspend: function () { if (ctx && ctx.state === 'running') ctx.suspend().catch(function () {}); },
    resume: function () { if (ctx && ctx.state === 'suspended') ctx.resume().catch(function () {}); },
    play: function (name, arg) {
      if (!sfxOn || !ctx || ctx.state !== 'running' || !SFX[name]) return;
      try { SFX[name](arg); } catch (e) {}
    }
  };
  root.Sound = Audio;
})(this);

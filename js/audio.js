/* CYBER CITY: RUSSIA 2026 — синтезированный звук и музыка (Web Audio API, без файлов) */
(function (CC) {
  'use strict';

  const A = CC.Audio = {
    ctx: null, master: null, musicBus: null, sfxBus: null, noiseBuf: null,
    muted: false, trackName: null, timer: null, step: 0, nextTime: 0, _pendingTrack: null
  };

  const midi = (m) => 440 * Math.pow(2, (m - 69) / 12);

  /* ------- музыкальные паттерны: 32 шага, 16-е доли ------- */
  const B = null;
  const TRACKS = {
    menu: {
      bpm: 82, root: 45, kick: [0, 8, 16, 24], snare: [12, 28], hat: [2, 6, 10, 14, 18, 22, 26, 30],
      bass: [0, B, B, B, 0, B, B, B, 3, B, B, B, 3, B, B, B, 5, B, B, B, 5, B, B, B, 7, B, B, B, 7, B, 3, B],
      lead: [B, B, B, B, 12, B, B, B, B, B, 15, B, B, B, 14, B, B, B, B, B, 12, B, B, B, B, B, 10, B, B, 7, B, B]
    },
    courtyards: {
      bpm: 104, root: 43, kick: [0, 8, 16, 24], snare: [4, 12, 20, 28], hat: [2, 6, 10, 14, 18, 22, 26, 30],
      bass: [0, B, 0, B, 12, B, 0, B, 3, B, 3, B, 7, B, 5, B, 0, B, 0, B, 12, B, 0, B, 8, B, 8, B, 10, B, 7, B],
      lead: [B, B, B, 12, B, B, 15, B, B, B, 14, B, 12, B, B, B, B, B, B, 19, B, B, 17, B, B, B, 15, B, 14, B, 12, B]
    },
    streets: {
      bpm: 112, root: 41, kick: [0, 6, 8, 16, 22, 24], snare: [4, 12, 20, 28], hat: [1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23, 25, 27, 29, 31],
      bass: [0, B, 0, 0, 12, B, 0, 7, 3, B, 3, 3, 7, B, 5, 3, 0, B, 0, 0, 12, B, 0, 7, 8, B, 8, 8, 10, B, 7, 5],
      lead: [B, B, 19, B, B, 17, B, B, B, B, 15, B, B, 14, B, B, B, B, 19, B, B, 22, B, B, 19, B, 17, B, 15, B, 14, B]
    },
    factory: {
      bpm: 118, root: 38, kick: [0, 4, 8, 12, 16, 20, 24, 28], snare: [4, 12, 20, 28], hat: [2, 6, 10, 14, 18, 22, 26, 30], metal: [3, 11, 19, 27],
      bass: [0, 0, B, 0, 0, B, 0, 0, 3, 3, B, 3, 0, B, 0, 0, 0, 0, B, 0, 0, B, 0, 7, 8, 8, B, 8, 7, B, 5, B],
      lead: [B, B, B, B, 12, B, B, 12, B, B, 15, B, B, B, 12, B, B, B, B, B, 17, B, B, 17, B, B, 15, B, 14, B, 12, B]
    },
    center: {
      bpm: 124, root: 40, kick: [0, 4, 8, 12, 16, 20, 24, 28], snare: [4, 12, 20, 28], hat: [2, 6, 10, 14, 18, 22, 26, 30],
      bass: [0, B, 0, B, 12, B, 0, B, 3, B, 3, B, 7, B, 5, B, 0, B, 0, B, 12, B, 0, B, 8, B, 8, B, 10, B, 7, B],
      lead: [B, B, B, 12, B, B, 15, B, B, B, 17, B, 15, B, B, B, B, B, B, 19, B, B, 17, B, B, B, 15, B, 14, B, 12, B]
    },
    boss: {
      bpm: 136, root: 36, kick: [0, 2, 4, 8, 10, 12, 16, 18, 20, 24, 26, 28], snare: [4, 12, 20, 28], hat: [1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23, 25, 27, 29, 31], metal: [6, 14, 22, 30],
      bass: [0, 0, 12, 0, 0, 12, 0, 0, 3, 3, 15, 3, 0, 12, 0, 0, 0, 0, 12, 0, 0, 13, 0, 12, 8, 8, 20, 8, 7, 19, 5, 17],
      lead: [B, 24, B, B, 22, B, B, 19, B, B, 22, B, 24, B, B, B, B, 24, B, B, 27, B, B, 22, B, B, 19, B, 17, B, 19, B]
    }
  };

  A.init = function () {
    if (this.ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try {
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.72;
      this.master.connect(this.ctx.destination);
      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = 0.62;
      this.musicBus.connect(this.master);
      this.sfxBus = this.ctx.createGain();
      this.sfxBus.gain.value = 0.85;
      this.sfxBus.connect(this.master);

      const len = Math.floor(this.ctx.sampleRate * 1.2);
      this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      return true;
    } catch (e) {
      this.ctx = null;
      return false;
    }
  };

  A.unlock = function () {
    if (!this.init()) return;
    if (this.ctx.state === 'suspended') this.ctx.resume();
    if (this._pendingTrack) {
      const t = this._pendingTrack;
      this._pendingTrack = null;
      this.setTrack(t);
    }
  };

  A.setMuted = function (m) {
    this.muted = !!m;
    try { localStorage.setItem('cc_russia_muted', this.muted ? '1' : '0'); } catch (e) { /* ignore */ }
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.72, this.ctx.currentTime, 0.03);
    }
  };

  A.loadMuted = function () {
    try { this.muted = localStorage.getItem('cc_russia_muted') === '1'; } catch (e) { /* ignore */ }
  };

  A.toggleMuted = function () {
    this.unlock();
    this.setMuted(!this.muted);
    if (!this.muted) this.play('ui');
    return this.muted;
  };

  /* ---------------- низкоуровневые генераторы ---------------- */
  function tone(opt) {
    const c = A.ctx; if (!c) return;
    const t0 = c.currentTime + (opt.delay || 0);
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = opt.type || 'square';
    o.frequency.setValueAtTime(Math.max(20, opt.freq), t0);
    if (opt.to) o.frequency.exponentialRampToValueAtTime(Math.max(20, opt.to), t0 + opt.dur);
    const v = opt.vol == null ? 0.15 : opt.vol;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(v, t0 + (opt.attack || 0.004));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + opt.dur);
    let last = o;
    if (opt.filter) {
      const f = c.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = opt.filter; f.Q.value = opt.q || 0.7;
      o.connect(f); last = f;
    }
    last.connect(g);
    g.connect(opt.bus || A.sfxBus);
    o.start(t0); o.stop(t0 + opt.dur + 0.03);
  }

  function noise(opt) {
    const c = A.ctx; if (!c || !A.noiseBuf) return;
    const t0 = c.currentTime + (opt.delay || 0);
    const s = c.createBufferSource();
    s.buffer = A.noiseBuf;
    s.loop = true;
    const f = c.createBiquadFilter();
    f.type = opt.type || 'lowpass';
    f.frequency.setValueAtTime(opt.freq || 1500, t0);
    if (opt.to) f.frequency.exponentialRampToValueAtTime(Math.max(30, opt.to), t0 + opt.dur);
    f.Q.value = opt.q || 0.8;
    const g = c.createGain();
    const v = opt.vol == null ? 0.18 : opt.vol;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(v, t0 + (opt.attack || 0.003));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + opt.dur);
    s.connect(f); f.connect(g); g.connect(opt.bus || A.sfxBus);
    s.start(t0, Math.random() * 0.5); s.stop(t0 + opt.dur + 0.04);
  }

  /* ---------------- SFX ---------------- */
  const SFX = {
    pistol() { noise({ dur: 0.09, vol: 0.22, freq: 2600, to: 500, type: 'bandpass', q: 0.7 }); tone({ freq: 190, to: 60, dur: 0.09, type: 'square', vol: 0.12 }); },
    smg() { noise({ dur: 0.055, vol: 0.13, freq: 3000, to: 700, type: 'bandpass', q: 0.8 }); tone({ freq: 230, to: 80, dur: 0.055, type: 'square', vol: 0.07 }); },
    shotgun() { noise({ dur: 0.28, vol: 0.36, freq: 1500, to: 180, type: 'lowpass', q: 0.7 }); tone({ freq: 115, to: 38, dur: 0.22, type: 'sawtooth', vol: 0.2, filter: 500 }); },
    sniper() { noise({ dur: 0.35, vol: 0.36, freq: 3800, to: 300, type: 'bandpass', q: 0.6 }); tone({ freq: 150, to: 35, dur: 0.3, type: 'sawtooth', vol: 0.2, filter: 600 }); noise({ dur: 0.5, vol: 0.08, freq: 500, to: 200, delay: 0.08 }); },
    plasma() { tone({ freq: 880, to: 160, dur: 0.2, type: 'sine', vol: 0.2 }); tone({ freq: 1320, to: 220, dur: 0.16, type: 'triangle', vol: 0.1 }); noise({ dur: 0.1, vol: 0.08, freq: 4000, to: 1200, type: 'bandpass' }); },
    eshot() { noise({ dur: 0.07, vol: 0.1, freq: 1800, to: 500, type: 'bandpass' }); tone({ freq: 160, to: 70, dur: 0.07, type: 'square', vol: 0.06 }); },
    eshot_heavy() { noise({ dur: 0.2, vol: 0.2, freq: 1100, to: 200, type: 'lowpass' }); tone({ freq: 105, to: 40, dur: 0.18, type: 'sawtooth', vol: 0.12, filter: 400 }); },
    hit() { tone({ freq: 360, to: 120, dur: 0.06, type: 'square', vol: 0.11 }); noise({ dur: 0.05, vol: 0.08, freq: 2400, type: 'bandpass' }); },
    kill() { noise({ dur: 0.2, vol: 0.2, freq: 900, to: 150, type: 'lowpass' }); tone({ freq: 220, to: 55, dur: 0.18, type: 'square', vol: 0.12 }); },
    hurt() { tone({ freq: 170, to: 55, dur: 0.22, type: 'sawtooth', vol: 0.2, filter: 700 }); noise({ dur: 0.12, vol: 0.1, freq: 700 }); },
    dash() { noise({ dur: 0.2, vol: 0.16, freq: 500, to: 4200, type: 'bandpass', q: 1.2 }); tone({ freq: 280, to: 640, dur: 0.15, type: 'sine', vol: 0.08 }); },
    jump() { tone({ freq: 170, to: 300, dur: 0.11, type: 'square', vol: 0.06 }); },
    land() { noise({ dur: 0.09, vol: 0.1, freq: 300, type: 'lowpass' }); },
    reload() { noise({ dur: 0.035, vol: 0.14, freq: 2400, type: 'bandpass', delay: 0.05 }); tone({ freq: 420, to: 280, dur: 0.04, type: 'square', vol: 0.06, delay: 0.06 }); noise({ dur: 0.04, vol: 0.16, freq: 1700, type: 'bandpass', delay: 0.55 }); },
    empty() { tone({ freq: 130, dur: 0.04, type: 'square', vol: 0.07 }); },
    pickup() { tone({ freq: 660, dur: 0.09, type: 'sine', vol: 0.14 }); tone({ freq: 880, dur: 0.09, type: 'sine', vol: 0.12, delay: 0.07 }); tone({ freq: 1320, dur: 0.14, type: 'sine', vol: 0.1, delay: 0.14 }); },
    weapon() { [440, 660, 880, 1320].forEach((f, i) => tone({ freq: f, dur: 0.14, type: 'square', vol: 0.09, delay: i * 0.07, filter: 2200 })); },
    health() { tone({ freq: 520, dur: 0.12, type: 'triangle', vol: 0.14 }); tone({ freq: 780, dur: 0.18, type: 'triangle', vol: 0.12, delay: 0.1 }); },
    explosion() { noise({ dur: 0.55, vol: 0.42, freq: 900, to: 70, type: 'lowpass', q: 0.8 }); tone({ freq: 95, to: 28, dur: 0.5, type: 'sine', vol: 0.28 }); },
    roar() { tone({ freq: 85, to: 32, dur: 0.9, type: 'sawtooth', vol: 0.24, filter: 420 }); tone({ freq: 128, to: 44, dur: 0.85, type: 'square', vol: 0.1, filter: 500 }); noise({ dur: 0.8, vol: 0.16, freq: 260, to: 80, type: 'lowpass' }); },
    charge() { tone({ freq: 120, to: 380, dur: 0.45, type: 'sawtooth', vol: 0.14, filter: 900 }); noise({ dur: 0.45, vol: 0.12, freq: 400, to: 2400, type: 'bandpass' }); },
    ui() { tone({ freq: 620, dur: 0.05, type: 'square', vol: 0.06 }); tone({ freq: 930, dur: 0.07, type: 'square', vol: 0.05, delay: 0.04 }); },
    alarm() { tone({ freq: 440, dur: 0.16, type: 'square', vol: 0.09, filter: 1400 }); tone({ freq: 330, dur: 0.2, type: 'square', vol: 0.09, filter: 1400, delay: 0.18 }); },
    win() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone({ freq: f, dur: 0.34, type: 'triangle', vol: 0.14, delay: i * 0.13 })); [523, 659, 784, 1047].forEach(f => tone({ freq: f, dur: 1.1, type: 'sine', vol: 0.07, delay: 0.7 })); },
    lose() { [392, 330, 262, 196, 131].forEach((f, i) => tone({ freq: f, dur: 0.4, type: 'sawtooth', vol: 0.1, filter: 900, delay: i * 0.18 })); }
  };

  A.play = function (name, vol) {
    if (!this.ctx || this.muted) return;
    if (this.ctx.state === 'suspended') this.ctx.resume();
    const fn = SFX[name];
    if (!fn) return;
    // Громкость: общий регулятор через gain sfxBus
    const old = this.sfxBus.gain.value;
    if (typeof vol === 'number') this.sfxBus.gain.value = old * vol;
    try { fn(); } catch (e) { /* ignore audio errors */ }
    if (typeof vol === 'number') this.sfxBus.gain.value = old;
  };

  /* ---------------- музыка ---------------- */
  A.setTrack = function (name) {
    if (name === this.trackName && (this.timer || !this.ctx)) return;
    this.trackName = name;
    this.stopTimer();
    if (!name) return;
    if (!this.ctx) { this._pendingTrack = name; return; }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    if (!TRACKS[name]) return;
    this.step = 0;
    this.nextTime = this.ctx.currentTime + 0.1;
    this.timer = setInterval(() => this._tick(), 40);
  };

  A.stopMusic = function () {
    this.stopTimer();
    this.trackName = null;
    this._pendingTrack = null;
  };

  A.stopTimer = function () {
    if (this.timer) { clearInterval(this.timer); this.timer = null; }
  };

  A._tick = function () {
    const c = this.ctx;
    if (!c || !this.trackName) return;
    const tr = TRACKS[this.trackName];
    if (!tr) return;
    const stepDur = 60 / tr.bpm / 4;
    if (this.nextTime < c.currentTime - 0.5) this.nextTime = c.currentTime + 0.05;
    while (this.nextTime < c.currentTime + 0.16) {
      this._schedule(tr, this.step, this.nextTime, stepDur);
      this.step = (this.step + 1) % 32;
      this.nextTime += stepDur;
    }
  };

  function mtone(type, freq, t0, dur, vol, bus, filterFreq) {
    const c = A.ctx;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    if (filterFreq) {
      const f = c.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = filterFreq; f.Q.value = 1.2;
      o.connect(f); f.connect(g);
    } else o.connect(g);
    g.connect(bus);
    o.start(t0); o.stop(t0 + dur + 0.05);
  }

  function mnoise(t0, dur, vol, type, freq, bus) {
    const c = A.ctx;
    const s = c.createBufferSource();
    s.buffer = A.noiseBuf; s.loop = true;
    const f = c.createBiquadFilter(); f.type = type || 'highpass'; f.frequency.value = freq || 6000;
    const g = c.createGain();
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(f); f.connect(g); g.connect(bus);
    s.start(t0, Math.random() * 0.4); s.stop(t0 + dur + 0.03);
  }

  A._schedule = function (tr, step, t, stepDur) {
    const c = this.ctx;
    const bus = this.musicBus;
    const bar = Math.floor(step / 16);

    // Pad в начале каждого такта
    if (step % 16 === 0) {
      const padRoot = tr.root + 12 + (bar % 2 ? 3 : 0);
      [0, 7, 12, 15].forEach((iv, i) => {
        const o = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter();
        o.type = 'sawtooth'; o.frequency.value = midi(padRoot + iv) * (i % 2 ? 1.004 : 0.996);
        f.type = 'lowpass'; f.frequency.value = 620; f.Q.value = 0.8;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.035, t + 0.35);
        g.gain.linearRampToValueAtTime(0.025, t + stepDur * 14);
        g.gain.exponentialRampToValueAtTime(0.0001, t + stepDur * 16);
        o.connect(f); f.connect(g); g.connect(bus);
        o.start(t); o.stop(t + stepDur * 16 + 0.1);
      });
    }

    // Бочка
    if (tr.kick.indexOf(step) !== -1) {
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(145, t);
      o.frequency.exponentialRampToValueAtTime(42, t + 0.13);
      g.gain.setValueAtTime(0.32, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.17);
      o.connect(g); g.connect(bus); o.start(t); o.stop(t + 0.2);
    }
    // Снейр
    if (tr.snare.indexOf(step) !== -1) {
      mnoise(t, 0.13, 0.12, 'bandpass', 1900, bus);
      mtone('triangle', 185, t, 0.09, 0.08, bus);
    }
    // Хэты
    if (tr.hat.indexOf(step) !== -1) mnoise(t, 0.035, step % 4 === 0 ? 0.035 : 0.022, 'highpass', 7200, bus);
    if (tr.metal && tr.metal.indexOf(step) !== -1) {
      mnoise(t, 0.12, 0.05, 'bandpass', 3600, bus);
      mtone('square', 820, t, 0.07, 0.025, bus, 2500);
    }
    // Бас
    const bn = tr.bass[step];
    if (bn !== null && bn !== undefined) {
      const f = midi(tr.root + bn);
      const o = c.createOscillator(), g = c.createGain(), flt = c.createBiquadFilter();
      o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t);
      flt.type = 'lowpass'; flt.frequency.setValueAtTime(340, t); flt.frequency.exponentialRampToValueAtTime(180, t + stepDur * 1.7); flt.Q.value = 2.2;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.17, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + stepDur * 1.75);
      o.connect(flt); flt.connect(g); g.connect(bus);
      o.start(t); o.stop(t + stepDur * 1.9 + 0.03);
      // суб-основа
      mtone('square', f / 2, t, stepDur * 1.4, 0.05, bus, 160);
    }
    // Лед
    const ln = tr.lead[step];
    if (ln !== null && ln !== undefined) {
      const f = midi(tr.root + 24 + ln);
      mtone('triangle', f, t, stepDur * 2.2, 0.05, bus, 3200);
      mtone('square', f, t, stepDur * 1.2, 0.014, bus, 2400);
    }
  };

  A.loadMuted();
})(window.CC = window.CC || {});

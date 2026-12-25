/* CYBER CITY: RUSSIA 2026 — ядро игры: состояния, игрок, оружие, UI, звук */
(function (CC) {
  'use strict';
  const W = CC.VIEW_W, H = CC.VIEW_H, GY = CC.GROUND_Y, GRAV = CC.GRAVITY;
  const P = CC.Px, WP = CC.WEAPONS, ORDER = CC.WEAPON_ORDER, LEVELS = CC.LEVELS, THEMES = CC.THEMES, ED = CC.ENEMIES, A = CC.Audio, B = CC.Backdrop;

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rand = (a, b) => a + Math.random() * (b - a);
  const TAU = Math.PI * 2;

  const G = CC.G = {
    state: 'boot', time: 0, stateTime: 0, levelTime: 0,
    levelIndex: 0, level: null, theme: null, bg: null,
    camX: 0, camShake: 0, camShakeX: 0, camShakeY: 0, damageFlash: 0, hitMarker: 0,
    player: null, enemies: [], bullets: [], pickups: [], particles: [], markers: [], snow: [], boss: null,
    gate: { x: 0, open: false, openAnim: 0 }, arena: null, finalTimer: 0, nextId: 1,
    requiredTotal: 0, kills: 0, score: 0, scoreBonus: 0, combo: 0, comboTimer: 0, comboMult: 1,
    retry: null, runStats: { kills: 0, shots: 0, time: 0, deaths: 0 },
    radioShown: {}, subtitle: null, toast: null,
    keys: {}, mouse: { x: W / 2, y: H / 2, down: false, seen: false },
    touch: { active: false, moveId: null, aimId: null, moveX: 0, moveY: 0, moveMag: 0, aimX: 0, aimY: 0, aimMag: 0, aiming: false, jumpHeld: false },
    jumpQueue: 0, jumpHeld: false, musicNow: null, titleBg: null, titleCam: 0,
    best: 0, _acc: 0, _last: 0, _lastTs: 0, _frameCount: 0
  };

  function $(id) { return document.getElementById(id); }
  function formatNum(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function formatTime(sec) {
    sec = Math.max(0, Math.floor(sec));
    const m = Math.floor(sec / 60), s = sec % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }
  function loadBest() { try { return parseInt(localStorage.getItem('cc_russia_best_v1') || '0', 10) || 0; } catch (e) { return 0; } }
  function saveBest(v) {
    if (v <= G.best) return;
    G.best = v;
    try { localStorage.setItem('cc_russia_best_v1', String(v)); } catch (e) { /* ignore */ }
    const el = $('best-score'); if (el) el.textContent = 'ЛУЧШИЙ РЕЗУЛЬТАТ: ' + formatNum(G.best);
  }
  function cloneStats(s) { s = s || {}; return { kills: s.kills || 0, shots: s.shots || 0, time: s.time || 0, deaths: s.deaths || 0 }; }

  /* ================== ЧАСТИЦЫ ================== */
  function addParticle(opt) {
    if (G.particles.length >= 640) G.particles.splice(0, 60);
    const p = Object.assign({ x: 0, y: 0, vx: 0, vy: 0, grav: 0, drag: 0, size: 2, life: 0.5, color: '#eef6ff', kind: 'spark', rot: 0, vr: 0 }, opt);
    if (p.maxLife == null) p.maxLife = p.life;
    G.particles.push(p);
    return p;
  }
  function addText(x, y, text, color, size) {
    addParticle({ kind: 'text', x, y, vx: rand(-7, 7), vy: -32, life: 0.85, text: String(text), color: color || '#eef6ff', size: size || 8 });
  }
  function burst(x, y, count, colors, opt) {
    opt = opt || {};
    const col = Array.isArray(colors) ? colors : [colors];
    for (let i = 0; i < count; i++) {
      const a = rand(0, TAU), sp = rand(opt.min || 40, opt.max || 190);
      addParticle({
        kind: 'spark', x, y, vx: Math.cos(a) * sp + (opt.vx || 0), vy: Math.sin(a) * sp + (opt.vy || 0),
        grav: opt.grav == null ? 300 : opt.grav, drag: opt.drag == null ? 1.0 : opt.drag,
        life: rand(opt.lifeMin || 0.2, opt.lifeMax || 0.5), size: opt.size || 2,
        color: col[i % col.length], glow: !!opt.glow
      });
    }
  }
  function ring(x, y, radius, color, width, life) {
    addParticle({ kind: 'ring', x, y, radius, color, size: width || 2, life: life || 0.32 });
  }
  function smoke(x, y, opt) {
    opt = opt || {};
    addParticle({
      kind: 'smoke', x, y, vx: opt.vx == null ? rand(-8, 8) : opt.vx, vy: opt.vy == null ? rand(-26, -12) : opt.vy,
      size: opt.size || 3, grow: opt.grow || 9, life: opt.life || rand(0.45, 0.85), color: opt.color || '#b8c8da', alpha: opt.alpha || 0.3
    });
  }
  function flash(x, y, r, color, life) {
    addParticle({ kind: 'flash', x, y, r, color, life: life || 0.15 });
  }

  function updateParticles(dt) {
    const arr = G.particles;
    for (let i = arr.length - 1; i >= 0; i--) {
      const p = arr[i];
      p.life -= dt;
      if (p.life <= 0) { arr.splice(i, 1); continue; }
      if (p.kind === 'text') { p.x += p.vx * dt; p.y += p.vy * dt; p.vy *= (1 - 1.6 * dt); continue; }
      if (p.kind === 'smoke') { p.x += p.vx * dt; p.y += p.vy * dt; p.size += (p.grow || 0) * dt; p.vx *= (1 - 1.2 * dt); continue; }
      if (p.kind === 'ring' || p.kind === 'flash') { if (p.vx) { p.x += p.vx * dt; p.y += p.vy * dt; } continue; }
      p.vy += (p.grav || 0) * dt;
      if (p.drag) { const f = Math.max(0, 1 - p.drag * dt); p.vx *= f; p.vy *= f; }
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.rot += (p.vr || 0) * dt;
      if (p.kind === 'casing' && p.y > GY - 1) {
        p.y = GY - 1;
        p.vy *= -0.35; p.vx *= 0.6; p.vr *= 0.5;
        if (Math.abs(p.vy) < 28) { p.vy = 0; p.grav = 0; p.vr = 0; }
      }
      if (p.kind === 'spark' && p.grav > 0 && p.y > GY) { p.y = GY; p.vy *= -0.3; p.vx *= 0.5; }
    }
  }

  /* ================== ИГРОК ================== */
  function newPlayer() {
    return {
      x: 64, y: GY, vx: 0, vy: 0, w: 12, h: 42, facing: 1, aimAngle: 0, onGround: true, coyote: 0,
      phase: 0, moving: false, hp: 100, maxHp: 100, invuln: 0, dashCd: 0, dashT: 0, dashDir: 1,
      hurtFlash: 0, dead: false, deathT: 0, fireCd: 0, reloadT: 0, reloadTotal: 0, autoReloadT: 0,
      weapon: 'smg', flash: 0, flashSize: 6, breathT: 1.4, trail: [], weapons: {
        pistol: { owned: true, mag: 12, reserve: Infinity },
        smg: { owned: true, mag: 35, reserve: 140 },
        shotgun: { owned: false, mag: 0, reserve: 0 },
        sniper: { owned: false, mag: 0, reserve: 0 },
        plasma: { owned: false, mag: 0, reserve: 0 }
      }
    };
  }
  function clonePlayer(p) {
    const c = {};
    for (const k in p) {
      if (k === 'weapons') continue;
      if (k === 'trail') { c.trail = []; continue; }
      c[k] = p[k];
    }
    c.weapons = {};
    for (const id in p.weapons) {
      const s = p.weapons[id];
      c.weapons[id] = { owned: !!s.owned, mag: s.mag || 0, reserve: s.reserve === Infinity ? Infinity : (s.reserve || 0) };
    }
    c.trail = [];
    return c;
  }

  function aliveRequired() {
    let n = 0;
    for (let i = 0; i < G.enemies.length; i++) { const e = G.enemies[i]; if (e.required && !e.dead) n++; }
    return n;
  }

  function toast(text, color, dur) {
    G.toast = { text, color: color || '#eef6ff', t: dur || 2.2, max: dur || 2.2 };
  }
  function subtitle(text, dur) {
    G.subtitle = { text, t: dur || 5, max: dur || 5 };
  }

  /* ================== ЗАГРУЗКА УРОВНЯ / ПОТОК ИГРЫ ================== */
  function loadLevel(idx, savedPlayer, score, stats) {
    const L = LEVELS[idx], theme = THEMES[L.theme];
    G.levelIndex = idx; G.level = L; G.theme = theme;
    G.bg = B.build(L.theme, L.length, idx * 37 + 11);
    G.nextId = 1;
    G.enemies = L.enemies.map((s) => {
      const def = ED[s[0]];
      return {
        id: G.nextId++, type: s[0], def, name: def.name, x: s[1], y: def.flying ? (s[2] || 200) : GY,
        baseY: s[2] || 200, w: def.w, h: def.h, hp: def.hp, maxHp: def.hp,
        active: false, required: true, summoned: false, boss: !!def.boss, facing: -1,
        vx: 0, vy: 0, onGround: true, moving: false, walkPhase: Math.random() * TAU, walkBob: 0,
        aimAngle: Math.PI, flash: 0, hitFlash: 0, fireCd: 0.7 + Math.random() * 0.9, burst: 0, burstT: 0,
        meleeCd: 0.3, attackAnim: 0, aiming: false, aimTime: 0, lockAngle: Math.PI, cigarT: Math.random() * 0.5,
        dead: false, deathT: 0, deathDir: Math.random() < 0.5 ? -1 : 1,
        bossState: 'idle', stateT: 0, nextAttack: 1.5, attackCycle: 0, phase: 0,
        volleyLeft: 0, volleyT: 0, volleyKind: '', chargeDir: 1, chargeHit: false, mortarLeft: 0, sawPlayer: false
      };
    });
    G.requiredTotal = G.enemies.filter(e => e.required).length;
    G.kills = 0;
    G.pickups = L.pickups.map(p => ({
      id: G.nextId++, kind: p[0], value: p[1], x: p[2], y: p[3] == null ? GY : p[3], taken: false, takenT: 0, drop: false
    }));
    G.bullets = []; G.particles = []; G.markers = []; G.boss = null; G.finalTimer = 0;
    G.damageFlash = 0; G.hitMarker = 0; G.camShake = 0; G.camShakeX = 0; G.camShakeY = 0;
    G.combo = 0; G.comboTimer = 0; G.comboMult = 1; G.radioShown = {}; G.subtitle = null; G.toast = null;
    G.levelTime = 0; G.stateTime = 0; G.scoreBonus = 0;
    G.gate = { x: L.exitX, open: false, openAnim: 0 };
    G.arena = L.arena ? { left: L.arena.left, right: L.arena.right, triggerX: L.arena.triggerX, bossX: L.arena.bossX, active: false, triggered: false } : null;
    G.score = score || 0; G.runStats = cloneStats(stats);
    const base = newPlayer();
    if (savedPlayer) {
      const c = clonePlayer(savedPlayer);
      const p = Object.assign(base, c);
      p.weapons = c.weapons;
      G.player = p;
    } else G.player = base;
    const p = G.player;
    p.x = 64; p.y = GY; p.vx = 0; p.vy = 0; p.onGround = true; p.facing = 1; p.aimAngle = 0;
    p.invuln = 1.2; p.dead = false; p.deathT = 0; p.fireCd = 0; p.reloadT = 0; p.reloadTotal = 0; p.autoReloadT = 0;
    p.dashT = 0; p.dashCd = 0; p.flash = 0; p.hurtFlash = 0; p.trail = []; p.phase = 0; p.moving = false; p.breathT = 0.8;
    G.camX = 0;
    G.snow = B.makeSnow(118 + idx * 14);
    G.jumpQueue = 0; G.mouse.down = false; G.keys = {};
    resetTouchInput();
  }

  function Game_PrepareLevel(idx, player, score, stats) {
    const snapP = clonePlayer(player || newPlayer());
    const snapS = cloneStats(stats);
    const base = newPlayer();
    base.x = 64; base.hp = snapP.hp == null ? 100 : snapP.hp;
    const startPlayer = Object.assign(base, clonePlayer(snapP));
    startPlayer.weapons = clonePlayer(snapP).weapons;
    startPlayer.x = 64; startPlayer.y = GY; startPlayer.vx = 0; startPlayer.vy = 0; startPlayer.onGround = true;
    G.retry = { levelIndex: idx, player: clonePlayer(startPlayer), score: score || 0, stats: cloneStats(snapS) };
    loadLevel(idx, G.retry.player, G.retry.score, G.retry.stats);
    G.state = 'briefing'; G.stateTime = 0;
    if (G.musicNow) { A.stopMusic(); G.musicNow = null; }
    const L = LEVELS[idx];
    $('brief-num').textContent = 'РАЙОН ' + L.num + ' / ' + LEVELS.length;
    $('brief-title').textContent = L.title;
    $('brief-sub').textContent = L.subtitle;
    $('brief-objective').textContent = 'ЦЕЛЬ: ' + L.objective;
    $('brief-text').textContent = L.brief;
    hideAllOverlays();
    uiShow('briefing-screen');
    $('touch-ui').classList.add('hidden');
    canvasEl.classList.remove('playing');
    const bar = $('brief-bar'); if (bar) { bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = ''; }
  }

  const Game = CC.Game = {};

  Game.startNew = function () {
    A.unlock();
    G.retry = null;
    const p = newPlayer();
    Game_PrepareLevel(0, p, 0, { kills: 0, shots: 0, time: 0, deaths: 0 });
  };

  Game.dismissBriefing = function () {
    if (G.state !== 'briefing') return;
    A.unlock();
    hideAllOverlays();
    $('touch-ui').classList.toggle('hidden', !G.touch.active);
    canvasEl.classList.add('playing');
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    G.state = 'playing'; G.stateTime = 0; G.levelTime = 0;
    G.mouse.down = false; G.jumpQueue = 0; resetTouchInput();
    const music = LEVELS[G.levelIndex].music || 'courtyards';
    G.musicNow = music; A.setTrack(music);
  };

  Game.retryLevel = function () {
    if (!G.retry) { Game.toTitle(); return; }
    A.unlock();
    const r = G.retry;
    Game_PrepareLevel(r.levelIndex, r.player, r.score, r.stats);
  };

  Game.nextStage = function () {
    const next = G.levelIndex + 1;
    if (next >= LEVELS.length) { Game.victory(); return; }
    const p = clonePlayer(G.player);
    p.hp = Math.min(p.maxHp, p.hp + 25);
    p.dead = false; p.deathT = 0;
    const stats = cloneStats(G.runStats);
    Game_PrepareLevel(next, p, G.score, stats);
  };

  function fillStats(el, includeLevel) {
    const s = G.runStats, acc = s.shots > 0 ? Math.min(100, Math.round(s.kills / s.shots * 100)) : 0;
    const lines = [];
    if (includeLevel) lines.push(['РАЙОН', LEVELS[G.levelIndex].title]);
    lines.push(['ОЧКИ', formatNum(G.score)]);
    lines.push(['УНИЧТОЖЕНО ВРАГОВ', String(s.kills)]);
    lines.push(['ВРЕМЯ ШТУРМА', formatTime(s.time)]);
    lines.push(['ТОЧНОСТЬ', acc + '%']);
    if (el) el.innerHTML = lines.map(l => '<div class="stat-row"><span>' + l[0] + '</span><b>' + l[1] + '</b></div>').join('');
  }

  Game.stageClear = function () {
    if (G.state !== 'playing') return;
    G.state = 'stageclear'; G.stateTime = 0;
    G.score += 500; G.scoreBonus = 500;
    A.stopMusic(); G.musicNow = null; A.play('win');
    $('touch-ui').classList.add('hidden'); canvasEl.classList.remove('playing');
    resetTouchInput(); G.mouse.down = false;
  };

  Game.victory = function () {
    if (G.state === 'victory') return;
    G.state = 'victory'; G.stateTime = 0; G.scoreBonus = 0;
    A.stopMusic(); G.musicNow = null; A.play('win');
    saveBest(G.score);
    const s = G.runStats, acc = s.shots > 0 ? Math.min(100, Math.round(s.kills / s.shots * 100)) : 0;
    const rank = G.score >= 30000 ? 'ЛЕГЕНДА ВДВ' : G.score >= 21000 ? 'ГЕРОЙ РОССИИ' : G.score >= 14000 ? 'ГРОЗА СИНДИКАТА' : G.score >= 8000 ? 'ВЕТЕРАН УЛИЦ' : 'НОВОБРАНЕЦ';
    const el = $('vic-score'); if (el) el.textContent = formatNum(G.score);
    const rk = $('vic-rank'); if (rk) rk.textContent = rank;
    const st = $('vic-stats');
    if (st) st.innerHTML = [
      ['УНИЧТОЖЕНО ВРАГОВ', String(s.kills)],
      ['ВРЕМЯ ШТУРМА', formatTime(s.time)],
      ['ТОЧНОСТЬ', acc + '%'],
      ['СМЕРТЕЙ', String(s.deaths)]
    ].map(l => '<div class="stat-row"><span>' + l[0] + '</span><b>' + l[1] + '</b></div>').join('');
    const b = $('vic-best'); if (b) b.textContent = 'ЛУЧШИЙ РЕЗУЛЬТАТ: ' + formatNum(G.best);
    hideAllOverlays(); uiShow('victory-screen');
    $('touch-ui').classList.add('hidden'); canvasEl.classList.remove('playing');
  };

  Game.gameOver = function () {
    if (G.state === 'gameover' || G.state === 'victory') return;
    G.state = 'gameover'; G.stateTime = 0;
    G.runStats.deaths++;
    if (G.retry) G.retry.stats.deaths++;
    saveBest(G.score);
    A.stopMusic(); G.musicNow = null; A.play('lose');
    fillStats($('go-stats'), true);
    const b = $('go-best'); if (b) b.textContent = 'ЛУЧШИЙ РЕЗУЛЬТАТ: ' + formatNum(G.best);
    const k = $('go-kicker'); if (k) k.textContent = 'РАЙОН ' + LEVELS[G.levelIndex].num + ' · ' + LEVELS[G.levelIndex].title;
    hideAllOverlays(); uiShow('gameover-screen');
    $('touch-ui').classList.add('hidden'); canvasEl.classList.remove('playing');
    resetTouchInput(); G.mouse.down = false;
  };

  Game.pause = function () {
    if (G.state !== 'playing') return;
    G.state = 'paused'; G.stateTime = 0;
    A.stopMusic();
    if (document.pointerLockElement) { /* not used */ }
    hideAllOverlays(); uiShow('pause-screen');
    $('touch-ui').classList.add('hidden'); canvasEl.classList.remove('playing');
    fillStats($('pause-stats'), true);
    resetTouchInput(); G.mouse.down = false; G.keys = {};
  };

  Game.resume = function () {
    if (G.state !== 'paused') return;
    hideAllOverlays();
    $('touch-ui').classList.toggle('hidden', !G.touch.active);
    canvasEl.classList.add('playing');
    G.state = 'playing'; G.stateTime = 0;
    A.unlock();
    if (G.musicNow) A.setTrack(G.musicNow);
    G.mouse.down = false; G.keys = {}; resetTouchInput();
  };

  Game.togglePause = function () {
    if (G.state === 'playing') Game.pause();
    else if (G.state === 'paused') Game.resume();
  };

  Game.toTitle = function () {
    A.stopMusic(); G.musicNow = null;
    hideAllOverlays();
    G.state = 'title'; G.stateTime = 0; G.titleCam = 0;
    G.player = null; G.level = null; G.enemies = []; G.bullets = []; G.particles = []; G.pickups = [];
    G.boss = null; G.subtitle = null; G.toast = null; G.arena = null; G.retry = null;
    G.titleBg = B.build('center', 2400, 21);
    G.snow = B.makeSnow(110);
    uiShow('title-screen');
    $('touch-ui').classList.add('hidden'); canvasEl.classList.remove('playing');
    A.unlock(); G.musicNow = 'menu'; A.setTrack('menu');
    updateSoundUI();
  };

  /* ================== ОРУЖИЕ ИГРОКА ================== */
  function startReload() {
    const p = G.player; if (!p || p.dead) return;
    const w = WP[p.weapon], st = p.weapons[p.weapon];
    if (p.reloadT > 0 || st.mag >= w.mag) return;
    if (st.reserve !== Infinity && st.reserve <= 0) { A.play('empty'); return; }
    p.reloadT = w.reload; p.reloadTotal = w.reload; p.autoReloadT = 0;
    A.play('reload');
  }
  function finishReload() {
    const p = G.player, w = WP[p.weapon], st = p.weapons[p.weapon];
    p.reloadT = 0;
    if (st.reserve === Infinity) st.mag = w.mag;
    else { const take = Math.min(w.mag - st.mag, st.reserve); st.mag += take; st.reserve -= take; }
    if (st.mag <= 0) switchToUsable();
  }
  function switchTo(id) {
    const p = G.player; if (!p || !p.weapons[id] || !p.weapons[id].owned || p.weapon === id) return;
    p.weapon = id; p.reloadT = 0; p.reloadTotal = 0; p.autoReloadT = 0;
    p.fireCd = Math.max(p.fireCd, 0.1);
    const st = p.weapons[id], w = WP[id];
    if (st.mag <= 0 && (st.reserve === Infinity || st.reserve > 0)) p.autoReloadT = 0.22;
    A.play('ui', 0.5);
  }
  function cycleWeapon(dir) {
    const p = G.player; if (!p) return;
    const own = ORDER.filter(id => p.weapons[id].owned);
    if (own.length < 2) return;
    const i = own.indexOf(p.weapon);
    switchTo(own[(i + dir + own.length) % own.length]);
  }
  function selectWeapon(id) {
    const p = G.player; if (p && p.weapons[id] && p.weapons[id].owned) switchTo(id);
  }
  function switchToUsable() {
    const p = G.player;
    for (let i = 0; i < ORDER.length; i++) {
      const id = ORDER[i], st = p.weapons[id];
      if (st.owned && (st.mag > 0 || st.reserve === Infinity || st.reserve > 0)) {
        if (p.weapon !== id) {
          p.weapon = id; p.reloadT = 0;
          toast('ПАТРОНЫ КОНЧИЛИСЬ — ' + WP[id].short, CC.PALETTE.gold, 2.0);
          A.play('empty');
          if (st.mag <= 0) p.autoReloadT = 0.22;
        }
        return;
      }
    }
  }

  function firePlayer() {
    const p = G.player, w = WP[p.weapon], st = p.weapons[p.weapon];
    if (st.mag <= 0) return;
    const rig = P.heroRig(p), a = p.aimAngle;
    const n = w.pellets || 1;
    for (let i = 0; i < n; i++) {
      let ang;
      if (n > 1) ang = a + ((i / (n - 1)) - 0.5) * 2 * w.spread + rand(-0.028, 0.028);
      else ang = a + rand(-w.spread, w.spread);
      const sp = w.speed * (w.id === 'shotgun' ? rand(0.9, 1.06) : 1);
      CC.Combat.addBullet({
        x: rig.mx + Math.cos(a) * 2, y: rig.my + Math.sin(a) * 2,
        vx: Math.cos(ang) * sp + p.vx * 0.12, vy: Math.sin(ang) * sp,
        dmg: w.dmg, owner: 'player', color: w.color, core: w.core, size: w.bulletSize,
        life: w.bulletLife * (w.id === 'shotgun' ? rand(0.85, 1.05) : 1), pierce: w.pierce || 0,
        splash: w.splash || 0, splashDmg: w.splashDmg || 0, weaponId: w.id,
        knock: w.knock || 0, hitIds: null, shape: w.id === 'sniper' ? 'long' : (w.id === 'plasma' ? 'orb' : 'bullet')
      });
    }
    st.mag--;
    p.fireCd = w.fireRate; p.flash = 0.065; p.flashSize = w.flash;
    G.camShake = Math.max(G.camShake, w.shake || 1);
    G.runStats.shots += n;
    // гильза
    if (w.id !== 'plasma') {
      const side = Math.random() < 0.5 ? -1 : 1;
      addParticle({
        kind: 'casing', x: rig.gx, y: rig.gy - 1,
        vx: -Math.sin(a) * 85 * side + Math.cos(a) * -28 + p.vx * 0.3,
        vy: Math.cos(a) * 80 * side + Math.sin(a) * -20 - 55,
        grav: 520, life: 1.5, size: 2, color: w.casing || '#e0b04a', rot: rand(0, 6), vr: rand(-14, 14)
      });
    }
    // дым из ствола
    smoke(rig.mx, rig.my, { vx: Math.cos(a) * 34 + rand(-8, 8), vy: Math.sin(a) * 16 - 12, size: 2, grow: 13, life: rand(0.35, 0.6), alpha: 0.24, color: w.id === 'plasma' ? '#7ee9f5' : '#c6d4e4' });
    if (w.id === 'shotgun') {
      smoke(rig.mx, rig.my, { vx: Math.cos(a) * 20, vy: -18, size: 3, grow: 18, life: 0.7, alpha: 0.22 });
      G.camShake = Math.max(G.camShake, 5);
    }
    if (w.id === 'sniper') {
      for (let k = 0; k < 4; k++) smoke(rig.mx, rig.my, { vx: Math.cos(a) * rand(20, 60) + rand(-10, 10), vy: Math.sin(a) * 20 - rand(10, 28), size: 2, grow: 14, life: rand(0.4, 0.8), alpha: 0.22 });
      burst(rig.mx, rig.my, 4, w.color, { min: 60, max: 180, lifeMax: 0.25, glow: true });
    }
    if (w.id === 'plasma') {
      flash(rig.mx, rig.my, 22, w.color, 0.16);
      burst(rig.mx, rig.my, 5, ['#25e6ff', '#d8fdff'], { min: 30, max: 120, grav: 0, lifeMax: 0.28, glow: true });
    }
    A.play(w.sfx || 'pistol');
    if (st.mag <= 0) p.autoReloadT = 0.24;
  }

  /* ================== ВВОД: КЛАВИАТУРА, МЫШЬ, ТАЧ ================== */
  let canvasEl = null;
  function resetTouchInput() {
    const t = G.touch;
    t.moveId = null; t.aimId = null; t.moveX = 0; t.moveY = 0; t.moveMag = 0; t.aimX = 0; t.aimY = 0; t.aimMag = 0; t.aiming = false; t.jumpHeld = false;
    const sm = document.querySelector('#stick-move .stick-knob'), sa = document.querySelector('#stick-aim .stick-knob');
    if (sm) sm.style.transform = 'translate(0px, 0px)';
    if (sa) sa.style.transform = 'translate(0px, 0px)';
    const a = $('stick-move'), b = $('stick-aim'); if (a) a.classList.remove('active'); if (b) b.classList.remove('active');
    const jb = $('btn-touch-jump'); if (jb) jb.classList.remove('pressed');
  }
  CC.resetTouchInput = resetTouchInput;

  function updateMouse(e) {
    if (!canvasEl) return;
    const r = canvasEl.getBoundingClientRect();
    if (!r.width || !r.height) return;
    G.mouse.x = (e.clientX - r.left) / r.width * W;
    G.mouse.y = (e.clientY - r.top) / r.height * H;
  }

  function setupStick(el, which) {
    if (!el) return;
    const knob = el.querySelector('.stick-knob');
    const getCenter = () => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, r: Math.min(r.width, r.height) / 2 }; };
    const isMine = (e) => (which === 'move' ? G.touch.moveId : G.touch.aimId) === e.pointerId;
    const update = (e) => {
      if (!isMine(e)) return;
      const c = getCenter();
      let dx = (e.clientX - c.x) / c.r, dy = (e.clientY - c.y) / c.r;
      const m = Math.hypot(dx, dy) || 1;
      const mag = Math.min(1, m);
      dx = dx / m * mag; dy = dy / m * mag;
      knob.style.transform = 'translate(' + (dx * 36).toFixed(1) + 'px,' + (dy * 36).toFixed(1) + 'px)';
      if (which === 'move') { G.touch.moveX = dx; G.touch.moveY = dy; G.touch.moveMag = mag; }
      else { G.touch.aimX = dx; G.touch.aimY = dy; G.touch.aimMag = mag; G.touch.aiming = true; }
    };
    const end = (e) => {
      if (!isMine(e)) return;
      if (which === 'move') { G.touch.moveId = null; G.touch.moveX = 0; G.touch.moveY = 0; G.touch.moveMag = 0; }
      else { G.touch.aimId = null; G.touch.aimX = 0; G.touch.aimY = 0; G.touch.aimMag = 0; G.touch.aiming = false; }
      knob.style.transform = 'translate(0px,0px)';
      el.classList.remove('active');
    };
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault(); A.unlock();
      if (which === 'move') { if (G.touch.moveId !== null) return; G.touch.moveId = e.pointerId; }
      else { if (G.touch.aimId !== null) return; G.touch.aimId = e.pointerId; G.touch.aiming = true; }
      try { el.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      el.classList.add('active'); update(e);
    }, { passive: false });
    el.addEventListener('pointermove', (e) => { e.preventDefault(); update(e); }, { passive: false });
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('lostpointercapture', end);
  }

  function hideAllOverlays() {
    ['title-screen', 'briefing-screen', 'pause-screen', 'gameover-screen', 'victory-screen', 'howto-screen'].forEach(id => { const el = $(id); if (el) { el.classList.add('hidden'); el.setAttribute('aria-hidden', 'true'); } });
  }
  function uiShow(id) { const el = $(id); if (el) { el.classList.remove('hidden'); el.setAttribute('aria-hidden', 'false'); } }

  function updateSoundUI() {
    const t = 'ЗВУК: ' + (A.muted ? 'ВЫКЛ' : 'ВКЛ');
    ['btn-sound', 'btn-pause-sound'].forEach(id => { const el = $(id); if (el) el.textContent = t; });
  }
  function toggleSound() {
    A.toggleMuted();
    updateSoundUI();
    if (G.state === 'playing') toast(A.muted ? 'ЗВУК ВЫКЛЮЧЕН' : 'ЗВУК ВКЛЮЧЁН', '#9fb4cc', 1.1);
  }
  function openHowto() { A.play('ui'); uiShow('howto-screen'); }
  function closeHowto() { A.play('ui'); const el = $('howto-screen'); if (el) { el.classList.add('hidden'); el.setAttribute('aria-hidden', 'true'); } }

  function queueJump() { if (G.state === 'playing') G.jumpQueue = 0.13; }
  function tryDash() {
    if (G.state !== 'playing') return;
    const p = G.player; if (!p || p.dead || p.dashCd > 0 || p.dashT > 0) return;
    let dir = p.facing;
    const axis = (G.keys.KeyA || G.keys.ArrowLeft ? -1 : 0) + (G.keys.KeyD || G.keys.ArrowRight ? 1 : 0);
    if (axis !== 0) dir = Math.sign(axis);
    else if (G.touch.active && Math.abs(G.touch.moveX) > 0.25) dir = Math.sign(G.touch.moveX);
    p.dashDir = dir; p.dashT = 0.16; p.dashCd = 1.05; p.facing = dir;
    p.invuln = Math.max(p.invuln, 0.3); p.vy = 0; p.reloadT = p.reloadT; // перезарядка не сбрасывается
    A.play('dash');
    burst(p.x, p.y - 24, 7, ['#25e6ff', '#bff7ff'], { min: 20, max: 110, grav: 0, lifeMax: 0.3, glow: true });
  }

  function handleKeyPress(code, e) {
    if (code === 'KeyM') { toggleSound(); return; }
    if (!$('howto-screen').classList.contains('hidden') && G.state === 'title') {
      if (code === 'Escape' || code === 'Enter') closeHowto();
      return;
    }
    const st = G.state;
    if (st === 'title') { if (code === 'Enter') Game.startNew(); return; }
    if (st === 'briefing') { if (code === 'Enter' || code === 'Space' || code === 'Escape') { e.preventDefault(); Game.dismissBriefing(); } return; }
    if (st === 'paused') { if (code === 'Escape' || code === 'KeyP' || code === 'Enter') Game.resume(); return; }
    if (st === 'gameover') { if (code === 'Enter' || code === 'KeyR') Game.retryLevel(); else if (code === 'Escape') Game.toTitle(); return; }
    if (st === 'victory') { if (code === 'Enter') Game.startNew(); else if (code === 'Escape') Game.toTitle(); return; }
    if (st === 'playing') {
      if (code === 'Escape' || code === 'KeyP') { Game.pause(); return; }
      if (code === 'Space' || code === 'KeyW' || code === 'ArrowUp') { queueJump(); return; }
      if (code === 'ShiftLeft' || code === 'ShiftRight') { tryDash(); return; }
      if (code === 'KeyQ') { cycleWeapon(-1); return; }
      if (code === 'KeyE') { cycleWeapon(1); return; }
      if (code === 'KeyR') { startReload(); return; }
      if (code.indexOf('Digit') === 0) { const n = parseInt(code.slice(5), 10); if (n >= 1 && n <= ORDER.length) selectWeapon(ORDER[n - 1]); }
    }
  }

  /* ================== ОБНОВЛЕНИЕ ИГРОКА ================== */
  function updatePlayer(dt) {
    const p = G.player, L = G.level, t = G.touch;
    if (p.invuln > 0) p.invuln = Math.max(0, p.invuln - dt);
    if (p.fireCd > 0) p.fireCd -= dt;
    if (p.flash > 0) p.flash -= dt;
    if (p.hurtFlash > 0) p.hurtFlash -= dt;
    if (p.dashCd > 0) p.dashCd -= dt;
    if (p.autoReloadT > 0) { p.autoReloadT -= dt; if (p.autoReloadT <= 0) startReload(); }
    if (p.reloadT > 0) { p.reloadT -= dt; if (p.reloadT <= 0) finishReload(); }

    // дыхание паром
    p.breathT -= dt;
    if (p.breathT <= 0) {
      p.breathT = rand(1.9, 2.8);
      addParticle({ kind: 'smoke', x: p.x + p.facing * 8, y: p.y - 37, vx: p.facing * 16 + rand(-4, 4), vy: rand(-16, -8), size: 1.5, grow: 5, life: 0.85, color: '#d7e6f5', alpha: 0.3 });
    }

    // движение по земле
    let axis = 0, analog = false;
    if (G.keys.KeyA || G.keys.ArrowLeft) axis -= 1;
    if (G.keys.KeyD || G.keys.ArrowRight) axis += 1;
    if (axis === 0 && t.active && Math.abs(t.moveX) > 0.18) { axis = t.moveX; analog = true; }
    const mag = analog ? Math.min(1, Math.abs(axis) + 0.15) : (axis !== 0 ? 1 : 0);
    const dir = axis === 0 ? 0 : Math.sign(axis);
    const SPEED = 162;
    G.jumpHeld = !!(G.keys.Space || G.keys.KeyW || G.keys.ArrowUp || t.jumpHeld);
    if (G.jumpQueue > 0) G.jumpQueue -= dt;

    // разворот по направлению ходьбы, если прицел не задан мышью/стиком
    const aimByStick = t.active && t.aiming && t.aimMag > 0.22;
    const aimByMouse = !t.active && G.mouse.seen;
    if (dir !== 0 && !aimByStick && !aimByMouse) p.facing = dir;

    if (p.dashT > 0) {
      p.dashT -= dt;
      p.vx = p.dashDir * 640; p.vy = 0;
      p.x += p.vx * dt;
      p.onGround = p.onGround;
      p.trail.push({ x: p.x, y: p.y, facing: p.facing, aimAngle: p.aimAngle, phase: p.phase, onGround: p.onGround, moving: p.moving, weapon: p.weapon, life: 0.2, max: 0.2 });
      if (p.trail.length > 7) p.trail.shift();
      if (p.dashT <= 0) { p.vx = p.dashDir * 190; }
    } else {
      const targetVx = dir * SPEED * (analog ? mag : 1);
      const acc = p.onGround ? 1700 : 1100;
      if (dir !== 0) {
        if (p.vx < targetVx) p.vx = Math.min(targetVx, p.vx + acc * dt);
        else if (p.vx > targetVx) p.vx = Math.max(targetVx, p.vx - acc * dt);
      } else {
        const fr = (p.onGround ? 1900 : 600) * dt;
        if (Math.abs(p.vx) <= fr) p.vx = 0; else p.vx -= Math.sign(p.vx) * fr;
      }
      // прыжок
      if (p.onGround) p.coyote = 0.1; else if (p.coyote > 0) p.coyote -= dt;
      if (G.jumpQueue > 0 && (p.onGround || p.coyote > 0)) {
        p.vy = -350; p.onGround = false; p.coyote = 0; G.jumpQueue = 0;
        A.play('jump');
        for (let k = 0; k < 3; k++) smoke(p.x + rand(-6, 6), p.y - 1, { vx: rand(-18, 18), vy: rand(-18, -6), size: 2, grow: 7, life: rand(0.25, 0.45), alpha: 0.3, color: '#e6f0fa' });
      }
      if (!G.jumpHeld && p.vy < -150) p.vy += GRAV * 1.9 * dt;
      if (p.vy > 760) p.vy = 760;
      // горизонталь
      p.x += p.vx * dt;
      // вертикаль и платформы (односторонние)
      const prevY = p.y;
      const wasGround = p.onGround;
      p.vy += GRAV * dt;
      let newY = p.y + p.vy * dt;
      let landed = false;
      if (p.vy >= 0) {
        let land = null;
        if (newY >= GY) land = GY;
        const plats = L.platforms;
        for (let i = 0; i < plats.length; i++) {
          const pl = plats[i];
          if (p.x + 5 >= pl.x && p.x - 5 <= pl.x + pl.w && prevY <= pl.y + 0.6 && newY >= pl.y) {
            if (land === null || pl.y < land) land = pl.y;
          }
        }
        if (land !== null) { newY = land; p.vy = 0; p.onGround = true; landed = true; }
        else p.onGround = false;
      } else p.onGround = false;
      p.y = newY;
      if (landed && !wasGround) {
        A.play('land', 0.6);
        for (let k = 0; k < 3; k++) smoke(p.x + rand(-8, 8), p.y - 1, { vx: rand(-24, 24), vy: rand(-16, -5), size: 2, grow: 8, life: rand(0.25, 0.45), alpha: 0.26, color: '#e6f0fa' });
      }
    }

    // границы и арена
    if (G.arena && G.arena.active) p.x = clamp(p.x, G.arena.left + 12, G.arena.right - 14);
    p.x = clamp(p.x, 18, L.length - 18);

    // анимация ходьбы
    p.moving = Math.abs(p.vx) > 24 && p.onGround;
    if (p.moving) p.phase += dt * (Math.abs(p.vx) > 500 ? 30 : 13.5);
    // шлейф рывка
    for (let i = p.trail.length - 1; i >= 0; i--) { p.trail[i].life -= dt; if (p.trail[i].life <= 0) p.trail.splice(i, 1); }

    // прицеливание
    if (t.active) {
      if (t.aiming && t.aimMag > 0.22) {
        let a = Math.atan2(t.aimY, t.aimX);
        // лёгкий авто-прицел по ближайшему врагу в секторе
        const rad = Math.hypot(t.aimX, t.aimY) || 1;
        const nx = t.aimX / rad, ny = t.aimY / rad;
        let best = null, bestScore = 1e9;
        for (let i = 0; i < G.enemies.length; i++) {
          const e = G.enemies[i];
          if (!e.active || e.dead) continue;
          const ex = e.x - p.x, ey = (e.y - (e.def.flying ? 0 : e.h * 0.5)) - (p.y - 24);
          const d = Math.hypot(ex, ey); if (d > 430) continue;
          const dot = (ex * nx + ey * ny) / (d || 1);
          if (dot < 0.9) continue;
          const sc = d * (1.6 - dot);
          if (sc < bestScore) { bestScore = sc; best = Math.atan2(ey, ex); }
        }
        if (best !== null) {
          let diff = best - a;
          while (diff > Math.PI) diff -= TAU;
          while (diff < -Math.PI) diff += TAU;
          if (Math.abs(diff) < 0.34) a += diff * 0.75;
        }
        p.aimAngle = a;
        const c = Math.cos(a);
        if (Math.abs(c) > 0.14) p.facing = c > 0 ? 1 : -1;
      }
    } else if (G.mouse.seen) {
      const dx = (G.mouse.x + G.camX) - (p.x + p.facing * 1);
      const dy = G.mouse.y - (p.y - 31);
      const a = Math.atan2(dy, dx);
      p.aimAngle = a;
      const c = Math.cos(a);
      if (Math.abs(c) > 0.14) p.facing = c > 0 ? 1 : -1;
    } else {
      p.aimAngle = p.facing > 0 ? 0 : Math.PI;
    }

    // стрельба
    const firing = t.active ? (t.aiming && t.aimMag > 0.3) : G.mouse.down;
    if (firing && p.reloadT <= 0 && p.fireCd <= 0) {
      const w = WP[p.weapon], st = p.weapons[p.weapon];
      if (st.mag > 0) firePlayer();
      else if (st.reserve === Infinity || st.reserve > 0) startReload();
      else { switchToUsable(); A.play('empty'); p.fireCd = 0.25; }
    }
  }

  /* ================== ПОДБОР ПРЕДМЕТОВ ================== */
  function canTakePickup(pk, p) {
    if (pk.kind === 'health') return p.hp < p.maxHp;
    if (pk.kind === 'ammo') {
      for (let i = 0; i < ORDER.length; i++) {
        const id = ORDER[i], w = WP[id], st = p.weapons[id];
        if (st.owned && w.reserveMax !== Infinity && st.reserve < w.reserveMax) return true;
      }
      return false;
    }
    if (pk.kind === 'weapon') {
      const w = WP[pk.value], st = p.weapons[pk.value];
      if (!st.owned) return true;
      return st.reserve < w.reserveMax;
    }
    return false;
  }
  function collectPickup(pk, p) {
    pk.taken = true; pk.takenT = 0;
    const col = CC.Sprites.pickupColor(pk);
    if (pk.kind === 'health') {
      const heal = Math.min(30, p.maxHp - p.hp); p.hp += heal;
      addText(p.x, p.y - 48, '+' + Math.round(heal) + ' HP', '#7dffb0', 9);
      A.play('health');
    } else if (pk.kind === 'ammo') {
      let added = 0;
      for (let i = 0; i < ORDER.length; i++) {
        const id = ORDER[i], w = WP[id], st = p.weapons[id];
        if (st.owned && w.reserveMax !== Infinity) {
          const add = Math.ceil(w.reserveMax * 0.22);
          const before = st.reserve; st.reserve = Math.min(w.reserveMax, st.reserve + add); added += st.reserve - before;
        }
      }
      addText(p.x, p.y - 48, '+БОЕПРИПАСЫ', CC.PALETTE.gold, 9);
      A.play('pickup');
    } else if (pk.kind === 'weapon') {
      const w = WP[pk.value], st = p.weapons[pk.value];
      if (!st.owned) {
        st.owned = true; st.mag = w.mag;
        st.reserve = Math.min(w.reserveMax, CC.START_RESERVE[pk.value] || 15);
        p.weapon = pk.value; p.reloadT = 0; p.reloadTotal = 0; p.autoReloadT = 0; p.fireCd = Math.max(p.fireCd, 0.2);
        A.play('weapon');
        toast('НОВОЕ ОРУЖИЕ: ' + w.name, col, 2.8);
        addText(p.x, p.y - 50, '×' + w.short, col, 9);
      } else {
        const before = st.reserve; st.reserve = Math.min(w.reserveMax, st.reserve + Math.ceil(w.reserveMax * 0.4));
        addText(p.x, p.y - 48, '+' + (st.reserve - before) + ' ПАТРОНОВ', col, 9);
        A.play('weapon');
      }
    }
    G.score += 25;
    burst(pk.x, pk.y - 18, 10, [col, '#ffffff'], { min: 30, max: 120, grav: -40, lifeMax: 0.45, glow: true });
    ring(pk.x, pk.y - 18, 26, col, 2, 0.3);
  }
  function updatePickups(dt) {
    const p = G.player;
    for (let i = G.pickups.length - 1; i >= 0; i--) {
      const pk = G.pickups[i];
      if (pk.taken) { pk.takenT += dt; if (pk.takenT > 0.35) G.pickups.splice(i, 1); continue; }
      const dx = pk.x - p.x, dy = Math.abs((pk.y - 16) - (p.y - 22));
      if (Math.abs(dx) < 24 && dy < 38) {
        if (pk.kind === 'health' && p.hp >= p.maxHp) continue;
        if (canTakePickup(pk, p)) collectPickup(pk, p);
      }
    }
  }
  function addPickup(kind, value, x, y, drop) {
    G.pickups.push({ id: G.nextId++, kind, value: value || 0, x: clamp(x, 36, G.level.length - 36), y: y == null ? GY : y, taken: false, takenT: 0, drop: !!drop });
  }

  /* ================== РАДИО И СОБЫТИЯ ================== */
  function updateRadio() {
    const L = G.level, lines = CC.RADIO_LINES[L.id] || [];
    for (let i = 0; i < lines.length; i++) {
      if (!G.radioShown[i] && G.player.x >= lines[i].x) {
        G.radioShown[i] = true;
        subtitle(lines[i].text, 5.2);
        A.play('ui', 0.35);
      }
    }
  }

  function updateArenaTrigger() {
    const ar = G.arena; if (!ar || ar.triggered) return;
    if (G.player.x >= ar.triggerX) {
      ar.triggered = true; ar.active = true;
      CC.Combat.startBoss(ar);
    }
  }

  /* ================== ШАГ ИГРЫ ================== */
  function updateGame(dt) {
    const p = G.player, L = G.level, ar = G.arena;
    G.levelTime += dt; G.runStats.time += dt;
    if (G.camShake > 0) G.camShake = Math.max(0, G.camShake - dt * 26);
    if (G.damageFlash > 0) G.damageFlash = Math.max(0, G.damageFlash - dt * 2.6);
    if (G.hitMarker > 0) G.hitMarker = Math.max(0, G.hitMarker - dt * 5);
    if (G.comboTimer > 0) { G.comboTimer -= dt; if (G.comboTimer <= 0) { G.combo = 0; G.comboMult = 1; } }
    if (G.subtitle) { G.subtitle.t -= dt; if (G.subtitle.t <= 0) G.subtitle = null; }
    if (G.toast) { G.toast.t -= dt; if (G.toast.t <= 0) G.toast = null; }
    if (G.camShakeX) G.camShakeX *= 0.82; if (G.camShakeY) G.camShakeY *= 0.82;

    updatePlayer(dt);
    CC.Combat.updateBullets(dt);
    if (G.state !== 'playing') return;
    CC.Combat.updateEnemies(dt);
    if (G.state !== 'playing') return;
    updatePickups(dt);
    updateParticles(dt);
    CC.Combat.updateMarkers(dt);
    updateRadio();
    updateArenaTrigger();

    // камера
    const W2 = W;
    let target = p.x - 250 + p.facing * 34;
    if (ar && ar.active) {
      const aw = ar.right - ar.left;
      if (aw >= W2) target = clamp(target, ar.left, ar.right - W2);
      else target = (ar.left + ar.right) / 2 - W2 / 2;
    } else target = clamp(target, 0, Math.max(0, L.length - W2));
    G.camX += (target - G.camX) * Math.min(1, dt * 5.2);
    if (G.camShake > 0.1) {
      G.camShakeX = rand(-1, 1) * G.camShake;
      G.camShakeY = rand(-1, 1) * G.camShake * 0.7;
    }

    // ворота
    const open = aliveRequired() === 0;
    G.gate.open = open;
    if (open) G.gate.openAnim = Math.min(1, G.gate.openAnim + dt * 2.4); else G.gate.openAnim = Math.max(0, G.gate.openAnim - dt * 3);

    // финальный таймер после смерти Дона
    if (G.finalTimer > 0) {
      G.finalTimer -= dt;
      if (G.finalTimer <= 0) { Game.victory(); return; }
    }
    // выход
    if (open && !L.final && p.x >= G.gate.x - 6) { Game.stageClear(); return; }
    if (p.dead) { Game.gameOver(); }
  }

  function step(dt) {
    G.time += dt; G.stateTime += dt;
    const st = G.state;
    if (st === 'title') {
      G.titleCam += dt;
    } else if (st === 'briefing') {
      if (G.stateTime > 5.6) Game.dismissBriefing();
    } else if (st === 'playing') {
      updateGame(dt);
    } else if (st === 'stageclear') {
      updateParticles(dt);
      if (G.player && G.player.trail) { for (let i = G.player.trail.length - 1; i >= 0; i--) { G.player.trail[i].life -= dt; if (G.player.trail[i].life <= 0) G.player.trail.splice(i, 1); } }
      if (G.stateTime > 2.3) Game.nextStage();
    } else if (st === 'gameover' || st === 'victory') {
      updateParticles(dt);
      if (G.player) { if (G.player.deathT < 2) G.player.deathT += dt; G.player.flash = 0; }
      if (G.camShake > 0) G.camShake = Math.max(0, G.camShake - dt * 20);
    }
  }
  CC.Game._step = step;

  /* ================== ИНИЦИАЛИЗАЦИЯ UI И ВВОДА ================== */
  Game.init = function () {
    canvasEl = $('game');
    CC.canvas = canvasEl;
    G.best = loadBest();
    // тач-режим
    const params = new URLSearchParams(location.search);
    const coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    const hasTouch = ('ontouchstart' in window) || (navigator.maxTouchPoints || 0) > 0;
    const isMobileUA = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '');
    let touchOn = params.get('touch') === '1' ? true : params.get('touch') === '0' ? false : (coarse || (hasTouch && isMobileUA));
    G.touch.active = !!touchOn;
    document.body.classList.toggle('touch-mode', !!touchOn);

    // кнопки меню
    $('btn-start').addEventListener('click', () => { A.unlock(); A.play('ui'); Game.startNew(); });
    $('btn-howto').addEventListener('click', () => { A.unlock(); openHowto(); });
    $('btn-sound').addEventListener('click', () => { A.unlock(); toggleSound(); });
    $('btn-howto-close').addEventListener('click', closeHowto);
    $('btn-howto-back').addEventListener('click', closeHowto);
    $('howto-screen').addEventListener('click', (e) => { if (e.target === $('howto-screen')) closeHowto(); });
    $('btn-resume').addEventListener('click', () => { A.unlock(); A.play('ui'); Game.resume(); });
    $('btn-restart-level').addEventListener('click', () => { A.unlock(); A.play('ui'); Game.retryLevel(); });
    $('btn-pause-menu').addEventListener('click', () => { A.play('ui'); Game.toTitle(); });
    $('btn-pause-sound').addEventListener('click', () => { A.unlock(); toggleSound(); });
    $('btn-retry').addEventListener('click', () => { A.unlock(); A.play('ui'); Game.retryLevel(); });
    $('btn-go-menu').addEventListener('click', () => { A.play('ui'); Game.toTitle(); });
    $('btn-victory-again').addEventListener('click', () => { A.unlock(); A.play('ui'); Game.startNew(); });
    $('btn-victory-menu').addEventListener('click', () => { A.play('ui'); Game.toTitle(); });
    const bs = $('brief-start'); if (bs) bs.addEventListener('click', (e) => { e.stopPropagation(); A.unlock(); Game.dismissBriefing(); });
    $('briefing-screen').addEventListener('click', (e) => { if (e.target === $('briefing-screen') || e.target.closest('.brief-card')) { A.unlock(); Game.dismissBriefing(); } });

    // глобальный первый жест — запуск аудио
    const unlock = () => { A.unlock(); if (G.state === 'title' && G.musicNow && !A.trackName) A.setTrack(G.musicNow); };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock);

    // клавиатура
    window.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const code = e.code || e.key;
      const block = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'];
      if (block.indexOf(code) !== -1) {
        const st = G.state;
        if (st === 'playing' || st === 'briefing' || st === 'paused' || st === 'gameover' || st === 'victory') e.preventDefault();
      }
      G.keys[code] = true;
      if (e.repeat) return;
      handleKeyPress(code, e);
    });
    window.addEventListener('keyup', (e) => { G.keys[e.code || e.key] = false; });
    window.addEventListener('blur', () => { G.keys = {}; G.mouse.down = false; resetTouchInput(); });

    // мышь
    if (canvasEl) {
      canvasEl.addEventListener('contextmenu', (e) => e.preventDefault());
      canvasEl.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' || e.pointerType === 'pen') { G.mouse.seen = true; updateMouse(e); } });
      canvasEl.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'mouse' || e.pointerType === 'pen') {
          if (e.button !== 0) return;
          e.preventDefault(); A.unlock();
          if (G.state === 'playing') { G.mouse.seen = true; G.mouse.down = true; updateMouse(e); if (canvasEl.setPointerCapture) { try { canvasEl.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ } } }
        }
      });
      window.addEventListener('pointermove', (e) => { if (G.state === 'playing' && (e.pointerType === 'mouse' || e.pointerType === 'pen') && G.mouse.down) updateMouse(e); });
      window.addEventListener('pointerup', (e) => { if (e.pointerType === 'mouse' || e.pointerType === 'pen' || e.pointerType == null) { if (e.button === 0 || e.pointerType === 'mouse') G.mouse.down = false; } });
      window.addEventListener('pointercancel', () => { G.mouse.down = false; });
    }

    // тач-управление
    setupStick($('stick-move'), 'move');
    setupStick($('stick-aim'), 'aim');
    const bindHold = (el, down, up) => {
      if (!el) return;
      el.addEventListener('pointerdown', (e) => { e.preventDefault(); A.unlock(); el.classList.add('pressed'); down(e); }, { passive: false });
      const release = (e) => { el.classList.remove('pressed'); if (up) up(e); };
      el.addEventListener('pointerup', release); el.addEventListener('pointercancel', release); el.addEventListener('pointerleave', release);
    };
    bindHold($('btn-touch-jump'), () => { G.touch.jumpHeld = true; G.jumpQueue = 0.13; }, () => { G.touch.jumpHeld = false; });
    bindHold($('btn-touch-dash'), () => { tryDash(); });
    bindHold($('btn-touch-swap'), () => { cycleWeapon(1); });
    bindHold($('touch-pause'), () => { Game.pause(); });

    // вкладка скрыта — пауза
    document.addEventListener('visibilitychange', () => { if (document.hidden && G.state === 'playing') Game.pause(); });

    // стартовый экран
    G.best = loadBest();
    G.titleBg = B.build('center', 2400, 21);
    G.snow = B.makeSnow(110);
    G.state = 'title'; G.stateTime = 0; G.titleCam = 0;
    uiShow('title-screen');
    updateSoundUI();
    const b = $('best-score'); if (b) b.textContent = 'ЛУЧШИЙ РЕЗУЛЬТАТ: ' + formatNum(G.best);
    A.loadMuted(); G.musicNow = 'menu'; A.setTrack('menu');
  };

  /* ================== ПУБЛИЧНЫЙ API ДЛЯ COMBAT / RENDER ================== */
  CC.api = {
    clamp, rand, TAU, formatNum, formatTime, loadBest, saveBest, clonePlayer, cloneStats, aliveRequired, loadLevel,
    newPlayer, addParticle, addText, burst, ring, smoke, flash, updateParticles, updatePickups, addPickup, toast, subtitle,
    updateArenaTrigger, resetTouchInput, updateSoundUI, toggleSound
  };
  Game.hurtSound = function () { /* зарезервировано */ };
})(window.CC = window.CC || {});

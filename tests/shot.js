/*
 * CYBER CITY: RUSSIA 2026 — сцена для скриншотов (тестовый стенд).
 * Подключается вместо js/main.js в сгенерированной странице _shot.html (см. tools/make_shot.py).
 * rAF-цикл не запускается: кадры прогоняются вручную фиксированным шагом 1/60 (как в main.js),
 * поэтому скриншот фиксирует точный момент сцены.
 *
 * Параметры (?scene=...&...):
 *   title | howto | brief | play | streets | vor | don | pause | gameover | stageclear | victory
 *   level=0..3  x=...  weapon=pistol|smg|shotgun|sniper|plasma  fire=0|1  move=-1|0|1  frames=N
 *   touch=1|0 (пробрасывается в index.html) ; aimx/aimy — смещение прицела от плеча игрока
 *   phase=0|1|2 (боссы) ; t1/t2/frames — кадры смены фаз ; kill — кадр убийства Дона (victory)
 */
(function () {
  'use strict';
  window.requestAnimationFrame = function () { return 0; };

  const q = new URLSearchParams(location.search);
  const scene = q.get('scene') || 'play';
  const num = (k, d) => { const v = q.get(k); return v == null || v === '' ? d : parseFloat(v); };
  const str = (k, d) => { const v = q.get(k); return v == null || v === '' ? d : v; };

  const CC = window.CC, G = CC.G, Game = CC.Game, api = CC.api;
  const $ = (id) => document.getElementById(id);

  const canvas = $('game');
  const ctx = canvas ? canvas.getContext('2d', { alpha: false }) : null;
  if (!canvas || !ctx) { document.title = 'SHOT ERROR: нет canvas'; return; }
  ctx.imageSmoothingEnabled = false;

  Game.init();
  ctx.imageSmoothingEnabled = false; // init мог сбросить настройки контекста
  const touchOn = G.touch.active;

  function windAt(time) {
    return -14 + Math.sin(time * 0.37) * 16 + Math.sin(time * 0.13 + 1.7) * 8;
  }
  function drawOnce() {
    if (G.snow && G.snow.length && G.state !== 'paused') CC.Backdrop.updateSnow(G.snow, 1 / 60, G.time, windAt(G.time));
    CC.Render.frame(ctx);
  }
  function drive(n, each) {
    for (let k = 1; k <= n; k++) {
      CC.Game._step(1 / 60);
      if (G.snow && G.snow.length && G.state !== 'paused' && CC.Backdrop) {
        CC.Backdrop.updateSnow(G.snow, 1 / 60, G.time, windAt(G.time));
      }
      CC.Render.frame(ctx);
      if (each) each(k);
    }
  }
  function zeroStats() { return { kills: 0, shots: 0, time: 0, deaths: 0 }; }
  function allWeapons() {
    const pl = api.newPlayer();
    pl.weapons.shotgun = { owned: true, mag: 6, reserve: 18 };
    pl.weapons.sniper = { owned: true, mag: 5, reserve: 10 };
    pl.weapons.plasma = { owned: true, mag: 10, reserve: 20 };
    return pl;
  }
  function camTarget(p) {
    const L = CC.LEVELS[G.levelIndex], ar = G.arena;
    let target = p.x - 250 + p.facing * 34;
    if (ar && ar.active) {
      const aw = ar.right - ar.left;
      if (aw >= CC.VIEW_W) target = api.clamp(target, ar.left, ar.right - CC.VIEW_W);
      else target = (ar.left + ar.right) / 2 - CC.VIEW_W / 2;
    } else target = api.clamp(target, 0, Math.max(0, L.length - CC.VIEW_W));
    return target;
  }
  function startAt(level, opts) {
    opts = opts || {};
    const pl = allWeapons();
    if (opts.weapon) pl.weapon = opts.weapon;
    api.loadLevel(level, pl, opts.score == null ? 2450 : opts.score, opts.stats || zeroStats());
    G.state = 'briefing';
    Game.dismissBriefing();
    const p = G.player;
    p.x = opts.x; p.y = CC.GROUND_Y; p.vx = 0; p.vy = 0; p.onGround = true;
    p.hp = opts.hp == null ? 100 : opts.hp; p.maxHp = 100;
    p.invuln = opts.invuln == null ? 999 : opts.invuln;
    if (opts.facing) p.facing = opts.facing;
    G.camX = camTarget(p);
    return p;
  }
  function aimAt(p, dx, dy) {
    if (G.touch.active) {
      // виртуальный стик прицела: тянем в сторону цели
      const m = Math.hypot(dx, dy) || 1;
      G.touch.aimId = 7; G.touch.aiming = true;
      G.touch.aimX = dx / m; G.touch.aimY = dy / m; G.touch.aimMag = 0.92;
      const el = $('stick-aim'), knob = el && el.querySelector('.stick-knob');
      if (knob) knob.style.transform = 'translate(' + (G.touch.aimX * 36).toFixed(1) + 'px,' + (G.touch.aimY * 36).toFixed(1) + 'px)';
      if (el) el.classList.add('active');
    } else {
      G.mouse.seen = true;
      G.mouse.x = (p.x - G.camX) + dx;
      G.mouse.y = (p.y - 31) + dy;
    }
  }
  function leanMove(dx, dy) {
    // виртуальный стик движения (тач-скриншоты): dx,dy в [-1..1]
    G.touch.moveId = 5; G.touch.moveX = dx; G.touch.moveY = dy; G.touch.moveMag = Math.min(1, Math.hypot(dx, dy));
    const el = $('stick-move'), knob = el && el.querySelector('.stick-knob');
    if (knob) knob.style.transform = 'translate(' + (dx * 36).toFixed(1) + 'px,' + (dy * 36).toFixed(1) + 'px)';
    if (el) el.classList.add('active');
  }

  try {
    /* ---------------- замер высоты оверлеев (dump-dom) ---------------- */
    if (scene === 'measure') {
      const out = [];
      const cs = W_getComputedStyle(document.documentElement);
      out.push('viewport ' + window.innerWidth + 'x' + window.innerHeight + ' | --du=' + cs.getPropertyValue('--du').trim() + ' | --u=' + cs.getPropertyValue('--u').trim());
      function meas(id, sel) {
        const el = $(id); if (!el) { out.push(id + ': НЕТ ЭЛЕМЕНТА'); return; }
        el.classList.remove('hidden');
        const card = el.querySelector(sel || '.card') || el.firstElementChild;
        const r = card.getBoundingClientRect();
        const over = el.scrollHeight - el.clientHeight;
        out.push(id.padEnd(17) + ' card ' + Math.round(r.width) + 'x' + Math.round(r.height) + ' top=' + Math.round(r.top) + ' bottom=' + Math.round(r.bottom) + ' | screen scrollH=' + el.scrollHeight + ' clientH=' + el.clientHeight + (over > 0 ? '  OVERFLOW +' + over : '  ok'));
        el.classList.add('hidden');
      }
      function W_getComputedStyle(e) { return window.getComputedStyle(e); }
      Game.startNew(); meas('briefing-screen');
      Game.dismissBriefing(); Game.pause(); meas('pause-screen');
      Game.resume(); Game.gameOver(); meas('gameover-screen');
      Game.victory();
      meas('victory-screen');
      { const el = $('victory-screen'); el.classList.remove('hidden'); const c = el.querySelector('.card'); const h = (s) => Math.round(c.querySelector(s).getBoundingClientRect().height); out.push('   victory parts: top=' + h('.card-top') + ' title=' + h('.card-title') + ' sub=' + h('.card-sub') + ' rank=' + h('.rank-row') + ' score=' + h('.score-row') + ' stats=' + h('.stats') + ' best=' + h('.best-line') + ' actions=' + h('.card-actions')); el.classList.add('hidden'); }
      Game.toTitle(); $('btn-howto').click(); meas('howto-screen');
      { const el = $('howto-screen'); el.classList.remove('hidden'); const c = el.querySelector('.card'); const h = (s) => Math.round(c.querySelector(s).getBoundingClientRect().height); out.push('   howto parts: top=' + h('.card-top') + ' title=' + h('.card-title') + ' grid=' + h('.howto-grid') + ' colL=' + Math.round(c.querySelectorAll('.howto-col')[0].getBoundingClientRect().height) + ' colR=' + Math.round(c.querySelectorAll('.howto-col')[1].getBoundingClientRect().height) + ' actions=' + h('.card-actions')); const lis = c.querySelectorAll('.howto-col'); out.push('   howto L li: ' + Array.prototype.map.call(lis[0].querySelectorAll('li'), (li) => Math.round(li.getBoundingClientRect().height)).join(', ') + ' | R li: ' + Array.prototype.map.call(lis[1].querySelectorAll('li'), (li) => Math.round(li.getBoundingClientRect().height)).join(', ') + ' | h3: ' + Array.prototype.map.call(c.querySelectorAll('.howto-col h3'), (x) => Math.round(x.getBoundingClientRect().height)).join(', ')); el.classList.add('hidden'); }
      $('btn-howto').click();
      meas('title-screen', '.title-wrap');
      { const el = $('title-screen'); el.classList.remove('hidden'); const w = el.querySelector('.title-wrap'); out.push('   title parts: ' + Array.prototype.map.call(w.children, (ch) => Math.round(ch.getBoundingClientRect().height)).join(' + ') + ' | wrap=' + Math.round(w.getBoundingClientRect().height) + ' scrollH=' + w.scrollHeight + ' clientH=' + w.clientHeight); el.classList.add('hidden'); }
      const pre = document.createElement('pre');
      pre.id = 'measure';
      pre.textContent = out.join('\n');
      document.body.appendChild(pre);
      drawOnce();
      document.title = 'shot:measure';
      return;
    }

    /* ---------------- статические экраны ---------------- */
    if (scene === 'title' || scene === 'howto') {
      if (scene === 'howto') $('btn-howto').click();
      drawOnce();
      document.title = 'shot:' + scene;
      return;
    }
    if (scene === 'brief') {
      Game.startNew();
      drawOnce();
      document.title = 'shot:brief';
      return;
    }

    /* ---------------- игра / улицы ---------------- */
    if (scene === 'play' || scene === 'streets') {
      const level = scene === 'streets' ? 1 : num('level', 0);
      const defX = [940, 1385, 1500, 1520][level];
      const defW = ['smg', 'sniper', 'shotgun', 'plasma'][level];
      const defAim = [[150, -24], [200, -20], [130, -22], [150, -24]][level];
      const p = startAt(level, {
        x: num('x', defX), weapon: str('weapon', defW), score: num('score', 2450),
        stats: { kills: 7, shots: 38, time: 83, deaths: 0 }, invuln: 999
      });
      const ax = num('aimx', defAim[0]), ay = num('aimy', defAim[1]);
      const move = num('move', 0);
      const fire = num('fire', 1) > 0;
      const frames = num('frames', 34);
      if (touchOn) aimAt(p, ax, ay);
      else {
        aimAt(p, ax, ay);
        if (move !== 0) G.keys[move > 0 ? 'KeyD' : 'KeyA'] = true;
      }
      drive(frames, function (k) {
        if (touchOn) {
          // стик движения: 0.95 вправо (или влево), чуть вверх — бег
          if (move !== 0) leanMove(0.95 * Math.sign(move), -0.1);
          aimAt(p, ax, ay);
        }
        if (k === frames - 2) { p.invuln = 0; p.hp = Math.max(p.hp, 60); }
        const firing = fire && k > frames - 12;
        if (touchOn) { G.touch.aiming = firing; G.touch.aimMag = firing ? 0.92 : 0; }
        G.mouse.down = touchOn ? false : firing;
        // если тач-стик прицела включён, но fire=0 — не стреляем
        if (touchOn && !firing) { G.touch.aiming = false; G.touch.aimMag = 0; }
      });
      document.title = 'shot:' + scene;
      return;
    }

    /* ---------------- боссы ---------------- */
    if (scene === 'vor' || scene === 'don') {
      const isVor = scene === 'vor';
      const level = isVor ? 2 : 3;
      const ar = CC.LEVELS[level].arena;
      const cfg = isVor
        ? { type: 'vor', score: 5600, weapon: 'smg', x: ar.triggerX + 14, introEnd: 90, t1: 175, t2: 0, frames: 330, f1: 0.42, f2: 0.2, aim: [200, -26] }
        : { type: 'don', score: 12400, weapon: 'plasma', x: 1620, introEnd: 100, t1: 200, t2: 330, frames: 470, f1: 0.6, f2: 0.27, aim: [230, -34] };
      const p = startAt(level, { x: num('x', cfg.x), weapon: str('weapon', cfg.weapon), score: num('score', cfg.score), invuln: 999 });
      const ax = num('aimx', cfg.aim[0]), ay = num('aimy', cfg.aim[1]);
      const phase = num('phase', 0);
      const t1 = num('t1', cfg.t1), t2 = num('t2', cfg.t2), frames = num('frames', cfg.frames);
      const fire = num('fire', 1) > 0;
      let done1 = false, done2 = false;
      const getBoss = () => G.enemies.find((e) => e.type === cfg.type);
      if (touchOn) aimAt(p, ax, ay);
      drive(frames, function (k) {
        const b = getBoss();
        if (touchOn) aimAt(p, ax, ay);
        if (phase >= 1 && !done1 && k >= t1 && b && !b.dead) {
          done1 = true;
          CC.Combat.damageEnemy(b, b.hp - b.maxHp * cfg.f1, b.x, b.y - 40, 1, 0);
        }
        if (phase >= 2 && !done2 && k >= t2 && b && !b.dead) {
          done2 = true;
          CC.Combat.damageEnemy(b, b.hp - b.maxHp * cfg.f2, b.x, b.y - 40, 1, 0);
        }
        if (k === frames - 14) { p.invuln = 0; }
        const firing = fire && k > frames - 12 && k >= cfg.introEnd + 4 && b && !b.dead && G.state === 'playing';
        if (touchOn) { G.touch.aiming = firing; G.touch.aimMag = firing ? 0.92 : 0; }
        G.mouse.down = touchOn ? false : firing;
      });
      document.title = 'shot:' + scene;
      return;
    }

    /* ---------------- пауза / поражение ---------------- */
    if (scene === 'pause' || scene === 'gameover') {
      const p = startAt(num('level', 0), { x: num('x', 940), weapon: str('weapon', 'smg'), score: num('score', 3120), invuln: 999 });
      aimAt(p, 150, -22);
      drive(num('frames', 26), function (k) {
        if (touchOn) aimAt(p, 150, -22);
        if (k === 24) { p.invuln = 0; }
        G.mouse.down = !touchOn && k < 18;
        if (touchOn) { G.touch.aiming = k < 18; G.touch.aimMag = k < 18 ? 0.92 : 0; }
      });
      G.mouse.down = false; G.touch.aiming = false;
      if (scene === 'pause') { Game.pause(); drive(1); document.title = 'shot:pause'; return; }
      p.invuln = 0;
      CC.Combat.hurtPlayer(999, p.x - 12, 0);
      drive(num('frames2', 46));
      document.title = 'shot:gameover';
      return;
    }

    /* ---------------- зачистка района ---------------- */
    if (scene === 'stageclear') {
      const L = CC.LEVELS[0];
      const p = startAt(0, { x: num('x', L.exitX - 40), weapon: 'smg', score: num('score', 4830), stats: { kills: 13, shots: 96, time: 148, deaths: 0 }, invuln: 999 });
      const frames = num('frames', 70);
      drive(frames, function (k) {
        if (k === 1) {
          G.enemies.forEach((e) => { if (!e.dead && !e.boss) CC.Combat.damageEnemy(e, 99999, e.x, e.y - 20, 1, 0); });
        }
        if (k === 14) { p.x = L.exitX - 3; p.vx = 0; G.camX = camTarget(p); }
      });
      document.title = 'shot:stageclear';
      return;
    }

    /* ---------------- победа ---------------- */
    if (scene === 'victory') {
      const L = CC.LEVELS[3], ar = L.arena;
      const p = startAt(3, { x: ar.triggerX + 16, weapon: 'smg', score: num('score', 14850), stats: { kills: 23, shots: 190, time: 372, deaths: 1 }, invuln: 999 });
      aimAt(p, 200, -30);
      let killed = false; const killK = num('kill', 150);
      drive(num('frames', 150 + 250), function (k) {
        const don = G.enemies.find((e) => e.type === 'don');
        if (!killed && k >= killK && don && !don.dead) {
          killed = true;
          CC.Combat.damageEnemy(don, 9999999, don.x, don.y - 40, 1, 0);
        }
        if (k < killK + 6) p.invuln = 0;
      });
      document.title = 'shot:victory';
      return;
    }

    throw new Error('неизвестная сцена: ' + scene);
  } catch (e) {
    const pre = document.createElement('pre');
    pre.id = 'shot-error';
    pre.style.cssText = 'position:fixed;left:0;top:0;color:#f66;background:#000;z-index:999;margin:0;padding:4px;font:11px monospace;white-space:pre-wrap';
    pre.textContent = 'SHOT ERROR: ' + ((e && e.stack) || e);
    document.body.appendChild(pre);
    document.title = 'SHOT ERROR';
  }
})();

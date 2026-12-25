/* CYBER CITY: RUSSIA 2026 — боевая система: пули, ИИ врагов, боссы, урон и взрывы */
(function (CC) {
  'use strict';
  const G = CC.G, P = CC.Px, C = CC.PALETTE, A = CC.Audio, ED = CC.ENEMIES, WP = CC.WEAPONS;
  const W = CC.VIEW_W, H = CC.VIEW_H, GY = CC.GROUND_Y, GRAV = CC.GRAVITY, TAU = Math.PI * 2;
  const api = CC.api;
  const rand = api.rand, clamp = api.clamp;

  const Combat = CC.Combat = {};
  Combat.bulletsMax = 320;

  /* ================== ГЕОМЕТРИЯ ================== */
  function segRect(x0, y0, x1, y1, rx, ry, rw, rh) {
    const dx = x1 - x0, dy = y1 - y0;
    let tmin = 0, tmax = 1;
    if (Math.abs(dx) < 1e-9) {
      if (x0 < rx || x0 > rx + rw) return false;
    } else {
      let t1 = (rx - x0) / dx, t2 = (rx + rw - x0) / dx;
      if (t1 > t2) { const s = t1; t1 = t2; t2 = s; }
      if (t1 > tmin) tmin = t1;
      if (t2 < tmax) tmax = t2;
      if (tmin > tmax) return false;
    }
    if (Math.abs(dy) < 1e-9) {
      if (y0 < ry || y0 > ry + rh) return false;
    } else {
      let t1 = (ry - y0) / dy, t2 = (ry + rh - y0) / dy;
      if (t1 > t2) { const s = t1; t1 = t2; t2 = s; }
      if (t1 > tmin) tmin = t1;
      if (t2 < tmax) tmax = t2;
      if (tmin > tmax) return false;
    }
    return true;
  }

  function enemyHitbox(e) {
    if (e.def.flying) return { x: e.x - 14, y: e.y - 10, w: 28, h: 20 };
    if (e.type === 'don') return { x: e.x - 26, y: e.y - 98, w: 52, h: 98 };
    if (e.type === 'vor') return { x: e.x - 18, y: e.y - 70, w: 36, h: 70 };
    return { x: e.x - e.w / 2 - 4, y: e.y - e.h - 4, w: e.w + 8, h: e.h + 4 };
  }
  Combat.enemyHitbox = enemyHitbox;

  function isInvulnerable(e) {
    return !!(e.boss && (e.bossState === 'intro' || e.bossState === 'transition' || e.bossState === 'dying'));
  }
  Combat.isInvulnerable = isInvulnerable;

  function sparkAt(x, y, col) {
    api.burst(x, y, 4, [col || '#ffffff', '#eef6ff'], { min: 30, max: 130, lifeMax: 0.28, glow: true });
  }
  function spark(x, y, col) {
    api.burst(x, y, 2, [col || '#ffc233', '#fff3cf'], { min: 20, max: 90, lifeMax: 0.22, glow: true });
  }

  /* ================== ПУЛИ ================== */
  function addBullet(b) {
    const arr = G.bullets;
    if (arr.length > Combat.bulletsMax) arr.splice(0, 40);
    b.px = b.x; b.py = b.y;
    b.pierceLeft = b.pierce || 0;
    if (!b.hitIds) b.hitIds = [];
    arr.push(b);
    return b;
  }
  Combat.addBullet = addBullet;

  function shootFrom(x, y, angle, opt) {
    const sp = opt.speed;
    addBullet({
      owner: 'enemy', kind: 'bullet', x, y,
      vx: Math.cos(angle) * sp, vy: Math.sin(angle) * sp,
      dmg: opt.dmg, color: opt.color || '#ff5b4d', core: opt.core || '#ffe1d6',
      size: opt.size || 2, life: opt.life || 1.25, shape: opt.shape || 'bullet',
      knock: opt.knock || 0, pierce: 0, splash: 0, hitIds: []
    });
    api.smoke(x, y, { vx: Math.cos(angle) * 34 + rand(-8, 8), vy: Math.sin(angle) * 18 - 8, size: 2, grow: 10, life: 0.32, alpha: 0.2, color: '#cfd9e8' });
  }

  function enemyShoot(e, angle, opt) {
    e.aimAngle = angle;
    if (e.type === 'drone') {
      shootFrom(e.x + Math.cos(angle) * 13, e.y + Math.sin(angle) * 4, angle, opt);
      return;
    }
    const rig = P.enemyRig(e);
    shootFrom(rig.mx + Math.cos(angle) * 3, rig.my + Math.sin(angle) * 3, angle, opt);
  }

  function launchMortar(e, tx, dmg, radius) {
    const rig = P.enemyRig(e);
    const x0 = rig.mx + Math.cos(e.aimAngle) * 4, y0 = rig.my + Math.sin(e.aimAngle) * 4;
    const T = 1.05, g = 780, ty = GY - 2;
    const vx = (tx - x0) / T;
    const vy = (ty - y0 - 0.5 * g * T * T) / T;
    addBullet({
      owner: 'enemy', kind: 'mortar', x: x0, y: y0, vx, vy, grav: g,
      dmg, splash: radius, splashDmg: dmg, color: '#ffb45e', core: '#fff0c4', size: 3,
      life: T, shape: 'mortar', knock: 200, pierce: 0, hitIds: []
    });
    G.markers.push({ kind: 'circle', x: clamp(tx, 24, G.level.length - 24), y: GY, r: radius, life: T, maxLife: T, color: '#ff5b4d' });
    A.play('eshot', 0.9);
  }

  function explode(x, y, radius, dmg, byPlayer, color) {
    const col = color || '#ffb45e';
    api.ring(x, y, radius * 0.9, col, 3, 0.34);
    api.flash(x, y, radius * 1.25, col, 0.2);
    api.burst(x, y, 16, [col, '#fff3cf', '#ff8a2b', '#ffffff'], { min: 60, max: 330, grav: 180, lifeMax: 0.5, glow: true });
    for (let i = 0; i < 5; i++) {
      api.smoke(x + rand(-12, 12), y + rand(-10, 10), { vx: rand(-40, 40), vy: rand(-60, -10), size: 3, grow: 22, life: rand(0.5, 0.9), alpha: 0.3, color: '#b9c4d2' });
    }
    G.camShake = Math.max(G.camShake, 7);
    A.play('explosion', 0.8);
    if (byPlayer) {
      for (let i = 0; i < G.enemies.length; i++) {
        const e = G.enemies[i];
        if (e.dead) continue;
        const cy = e.def.flying ? e.y : e.y - e.h * 0.5;
        const r = e.def.flying ? 14 : Math.max(e.w * 0.5, e.h * 0.28);
        const d = Math.hypot(e.x - x, cy - y);
        if (d > radius + r) continue;
        const fall = clamp(1 - Math.max(0, d - r * 0.5) / (radius + r), 0.45, 1);
        damageEnemy(e, dmg * fall, e.x, cy - 4, e.x >= x ? 1 : -1, 130);
      }
    } else {
      const p = G.player;
      if (p && !p.dead) {
        const d = Math.hypot(p.x - x, (p.y - 21) - y);
        if (d < radius + 6) hurtPlayer(dmg, x, 230);
      }
    }
  }
  Combat.explode = explode;

  function updateBullets(dt) {
    const p = G.player, L = G.level, arr = G.bullets;
    if (!p || !L) return;
    for (let i = arr.length - 1; i >= 0; i--) {
      const b = arr[i];
      if (b.fizzle) {
        if (!b.splash && b.kind !== 'mortar') sparkAt(b.x, b.y, b.color);
        arr.splice(i, 1); continue;
      }
      b.px = b.x; b.py = b.y;
      if (b.grav) b.vy += b.grav * dt;
      b.x += b.vx * dt; b.y += b.vy * dt;
      b.life -= dt;
      // мина/мортира
      if (b.kind === 'mortar') {
        if (b.life <= 0 || b.y >= GY - 1) {
          explode(clamp(b.x, 24, L.length - 24), GY - 6, b.splash || 46, b.splashDmg || b.dmg, false, b.color);
          arr.splice(i, 1);
        }
        continue;
      }
      // границы мира
      if (b.life <= 0 || b.x < G.camX - 140 || b.x > G.camX + W + 160 || b.y < -90 || b.y > H + 40) {
        if (b.splash && b.owner === 'player') explode(b.x, Math.min(b.y, GY - 2), b.splash, b.splashDmg || b.dmg, true, b.color);
        arr.splice(i, 1); continue;
      }
      // земля
      if (b.y >= GY - 1 && b.vy >= 0) {
        if (b.splash) explode(b.x, GY - 6, b.splash, b.splashDmg || b.dmg, b.owner === 'player', b.color);
        else {
          const col = b.owner === 'player' ? b.color : '#ffb45e';
          api.burst(b.x, GY - 2, 3, [col, '#eef6ff'], { min: 20, max: 95, grav: 160, lifeMax: 0.25, glow: b.owner === 'player' });
          api.smoke(b.x, GY - 3, { vx: rand(-10, 10), vy: -16, size: 2, grow: 9, life: 0.32, alpha: 0.26, color: '#dce8f5' });
          if (b.owner === 'player') A.play('land', 0.22);
        }
        arr.splice(i, 1); continue;
      }
      if (b.owner === 'player') {
        let removed = false;
        for (let k = 0; k < G.enemies.length; k++) {
          const e = G.enemies[k];
          if (e.dead || b.hitIds.indexOf(e.id) !== -1) continue;
          const hb = enemyHitbox(e), pad = (b.size || 2) * 0.5;
          if (!segRect(b.px, b.py, b.x, b.y, hb.x - pad, hb.y - pad, hb.w + pad * 2, hb.h + pad * 2)) continue;
          if (b.splash) {
            explode(b.x - b.vx * dt * 0.4, b.y - b.vy * dt * 0.4, b.splash, b.splashDmg || b.dmg, true, b.color);
            arr.splice(i, 1); removed = true; break;
          }
          if (isInvulnerable(e)) {
            sparkAt(b.x, b.y, '#b8d8ee'); arr.splice(i, 1); removed = true; break;
          }
          b.hitIds.push(e.id);
          const dir = b.vx >= 0 ? 1 : -1;
          damageEnemy(e, b.dmg, b.x, b.y, dir, b.knock || 0);
          if (b.pierceLeft > 0) { b.pierceLeft--; b.dmg *= 0.8; continue; }
          arr.splice(i, 1); removed = true; break;
        }
        if (removed) continue;
      } else if (!p.dead) {
        if (segRect(b.px, b.py, b.x, b.y, p.x - 6, p.y - 41, 12, 41)) {
          if (b.splash) {
            explode(b.x, b.y, b.splash, b.splashDmg || b.dmg, false, b.color);
            arr.splice(i, 1); continue;
          }
          if (p.invuln <= 0) {
            hurtPlayer(b.dmg, b.x - b.vx * 0.2, b.knock || 0);
            api.burst(b.x, b.y, 4, [b.color, '#ffffff'], { min: 30, max: 140, lifeMax: 0.25, glow: true });
            arr.splice(i, 1); continue;
          }
        }
      }
    }
  }

  /* ================== УРОН ИГРОКУ ================== */
  function hurtPlayer(dmg, srcX, knock) {
    const p = G.player;
    if (!p || p.dead || p.invuln > 0) return false;
    dmg = Math.max(1, Math.round(dmg));
    p.hp -= dmg;
    p.hurtFlash = 0.28; p.invuln = 0.55;
    G.damageFlash = Math.min(1, G.damageFlash + 0.55 + Math.min(0.35, dmg * 0.015));
    G.camShake = Math.max(G.camShake, 5 + Math.min(9, dmg * 0.3));
    const dir = p.x >= srcX ? 1 : -1;
    if (knock) { p.vx += dir * knock; if (p.onGround && Math.abs(knock) > 180) p.vy = -130; }
    if (G.combo > 0) { G.combo = 0; G.comboTimer = 0; G.comboMult = 1; }
    A.play('hurt');
    api.burst(p.x, p.y - 26, 7, ['#ff2e3f', '#ff8a2b', '#ffd0d4'], { min: 30, max: 170, lifeMax: 0.4, glow: true });
    api.addText(p.x, p.y - 50, '-' + dmg, '#ff5b5b', 9);
    if (p.hp <= 0) {
      p.hp = 0; p.dead = true; p.deathT = 0;
      G.camShake = 13; G.damageFlash = 1;
      api.burst(p.x, p.y - 24, 26, ['#25e6ff', '#ff2e3f', '#eef6ff', '#4b5430'], { min: 50, max: 320, grav: 320, lifeMax: 0.8, glow: true });
      api.ring(p.x, p.y - 24, 46, '#25e6ff', 3, 0.5);
    }
    return true;
  }
  Combat.hurtPlayer = hurtPlayer;

  /* ================== УРОН ВРАГАМ ================== */
  function damageEnemy(e, dmg, x, y, dir, knock) {
    if (e.dead) return false;
    if (isInvulnerable(e)) { sparkAt(x, y, '#9fd8ff'); return false; }
    dmg = Math.max(1, Math.round(dmg));
    e.hp -= dmg;
    e.hitFlash = 0.12;
    if (knock && !e.boss) e.knockVx = (e.knockVx || 0) + dir * knock * (e.type === 'brute' ? 0.3 : e.type === 'drone' ? 0.8 : 1);
    const col = e.def.blood || '#ff2e3f';
    api.burst(x, y, e.boss ? 2 : 4, [col, '#ffffff'], { min: 30, max: e.boss ? 120 : 160, lifeMax: 0.32, glow: true });
    if (dmg >= 12 || Math.random() < 0.35) {
      api.addText(x + rand(-6, 6), y - 5, String(dmg), dmg >= 30 ? '#ffc233' : '#ffffff', dmg >= 30 ? 10 : 8);
    }
    G.hitMarker = Math.max(G.hitMarker, 0.18);
    if (!e._hitSfx || G.time - e._hitSfx > 0.055) { A.play('hit', 0.5); e._hitSfx = G.time; }
    if (e.hp <= 0) { e.hp = 0; killEnemy(e, dir); }
    return true;
  }
  Combat.damageEnemy = damageEnemy;

  function dropLoot(e) {
    const x = clamp(e.x, 40, G.level.length - 40);
    if (e.summoned) {
      if (Math.random() < 0.3) api.addPickup(Math.random() < 0.45 ? 'health' : 'ammo', 0, x, GY, true);
      return;
    }
    const roll = Math.random();
    if (e.type === 'brute') api.addPickup(roll < 0.55 ? 'health' : 'ammo', 0, x, GY, true);
    else if (e.type === 'mafia') {
      if (roll < 0.45) api.addPickup('health', 0, x, GY, true);
      else if (roll < 0.8) api.addPickup('ammo', 0, x, GY, true);
    } else if (roll < 0.14) api.addPickup('ammo', 0, x, GY, true);
    else if (roll < 0.2) api.addPickup('health', 0, x, GY, true);
  }

  function fizzleEnemyBullets() {
    for (let i = 0; i < G.bullets.length; i++) {
      const b = G.bullets[i];
      if (b.owner === 'enemy') b.fizzle = true;
    }
    for (let i = G.markers.length - 1; i >= 0; i--) { G.markers[i].life = Math.min(G.markers[i].life, 0.15); }
  }

  function bossDeath(e) {
    G.boss = null;
    G.camShake = 18;
    api.burst(e.x, e.y - e.h * 0.6, 36, [C.gold, C.orange, C.red, '#eef6ff'], { min: 80, max: 430, lifeMax: 0.9, glow: true });
    api.ring(e.x, e.y - e.h * 0.6, 110, C.gold, 4, 0.7);
    fizzleEnemyBullets();
    if (e.type === 'don') {
      e.bossState = 'dying';
      G.finalTimer = 4.0;
      for (let i = 0; i < G.enemies.length; i++) {
        const o = G.enemies[i];
        if (o !== e && !o.dead) { o.hp = 0; killEnemy(o, 1); }
      }
      api.subtitle('МЕХ-ДОН: Невозможно… Город… мой…', 3.4);
      A.play('roar'); A.play('explosion');
    } else {
      api.subtitle('МЕХ-ВОР: Аркадий… не… так…', 2.8);
      A.play('roar'); A.play('explosion');
      api.addPickup('health', 0, e.x - 44, GY, true);
      api.addPickup('ammo', 0, e.x, GY, true);
      api.addPickup('ammo', 0, e.x + 44, GY, true);
      api.toast('ВОР В ЗАКОНЕ ПОВЕРЖЕН! ДОБЕЙ СВОРУ И УХОДИ К ВОРОТАМ', C.gold, 3.4);
    }
  }

  function killEnemy(e, dir) {
    if (e.dead) return;
    e.dead = true; e.deathT = 0; e.deathDir = dir || 1; e.hp = 0; e.vx = 0; e.burst = 0; e.aiming = false;
    G.runStats.kills++;
    G.combo++;
    G.comboTimer = 3.4;
    G.comboMult = 1 + Math.min(2, Math.floor((G.combo - 1) / 2) * 0.25);
    const pts = Math.round((e.def.score || 100) * G.comboMult);
    G.score += pts;
    const col = e.def.blood || '#ff2e3f';
    const cy = e.def.flying ? e.y : e.y - e.h * 0.5;
    api.burst(e.x, cy, e.boss ? 34 : 14, [col, '#eef6ff', '#ff8a2b'], { min: 40, max: e.boss ? 360 : 230, lifeMax: 0.6, glow: true });
    api.ring(e.x, cy, e.boss ? 84 : 30, col, e.boss ? 4 : 2, e.boss ? 0.6 : 0.3);
    for (let i = 0; i < (e.boss ? 10 : 3); i++) {
      api.smoke(e.x + rand(-10, 10), cy + rand(-12, 12), { vx: rand(-34, 34), vy: rand(-44, -10), size: 3, grow: 16, life: rand(0.5, 0.9), alpha: 0.3, color: '#c6d2e0' });
    }
    if (e.type === 'drone') api.flash(e.x, e.y, 34, '#ffb45e', 0.18);
    api.addText(e.x, e.y - e.h - 14, '+' + pts, e.boss ? C.gold : '#9ff7ff', e.boss ? 12 : 9);
    A.play('kill', 0.8);
    if (e.boss) { bossDeath(e); return; }
    dropLoot(e);
  }
  Combat.killEnemy = killEnemy;

  function updateMarkers(dt) {
    for (let i = G.markers.length - 1; i >= 0; i--) {
      const m = G.markers[i];
      m.life -= dt;
      if (m.life <= 0) G.markers.splice(i, 1);
    }
  }

  /* ================== СОЗДАНИЕ ВРАГОВ ================== */
  function baseEnemy(type, x, y) {
    const def = ED[type];
    return {
      id: G.nextId++, type, def, name: def.name, x, y: def.flying ? (y || 200) : GY,
      baseY: def.flying ? (y || 200) : 0, homeX: x, w: def.w, h: def.h, hp: def.hp, maxHp: def.hp,
      active: false, required: true, summoned: false, boss: !!def.boss, facing: -1, vx: 0, vy: 0, onGround: true,
      moving: false, walkPhase: Math.random() * TAU, walkBob: 0, aimAngle: Math.PI, flash: 0, hitFlash: 0,
      fireCd: rand(0.7, 1.5), burst: 0, burstT: 0, heavy: false, meleeCd: 0.3, attackAnim: 0, aiming: false,
      aimTime: 0, aimTotal: 1, lockAngle: Math.PI, cigarT: Math.random() * 0.5, dead: false, deathT: 0,
      deathDir: -1, bossState: 'idle', stateT: 0, nextAttack: 1.4, attackCycle: 0, phase: 0, knockVx: 0,
      volleyLeft: 0, volleyT: 0, burstGap: 0.1, chargeDir: 1, chargeHit: false, introDur: 1.2, recoverDur: 0.5
    };
  }

  function spawnEnemy(type, x, y, summoned) {
    const e = baseEnemy(type, x, y);
    if (summoned) {
      e.summoned = true; e.required = false; e.active = true;
      const p = G.player;
      e.facing = p && p.x < x ? -1 : 1;
      e.fireCd = rand(0.7, 1.3);
      const cy = e.def.flying ? e.y : GY - 22;
      api.ring(x, cy, 26, C.red, 2, 0.35);
      api.burst(x, cy, 8, [C.red, '#ffb45e', '#eef6ff'], { min: 30, max: 150, lifeMax: 0.4, glow: true });
      api.smoke(x, cy, { size: 4, grow: 26, life: 0.6, alpha: 0.3, color: '#c6d2e0' });
    }
    G.enemies.push(e);
    return e;
  }
  Combat.spawnEnemy = spawnEnemy;

  function startBoss(ar) {
    let boss = null;
    for (let i = 0; i < G.enemies.length; i++) {
      const e = G.enemies[i];
      if (e.boss && !e.dead && e.x >= ar.left - 60) { boss = e; break; }
    }
    if (!boss) return;
    boss.active = true; boss.required = true; boss.bossState = 'intro'; boss.stateT = 0;
    boss.aiming = false; boss.vx = 0; boss.burst = 0; boss.volleyLeft = 0; boss.phase = 0;
    boss.facing = G.player.x <= boss.x ? -1 : 1;
    boss.introDur = boss.type === 'don' ? 1.6 : 1.25;
    boss.nextAttack = 1.0;
    G.boss = boss;
    G.camShake = 10;
    A.play('roar'); A.play('alarm', 0.6);
    const cy = boss.y - boss.h * 0.55;
    api.ring(boss.x, cy, 90, boss.type === 'don' ? C.red : C.gold, 4, 0.6);
    api.burst(boss.x, cy, 22, [C.red, C.gold, '#eef6ff'], { min: 50, max: 320, lifeMax: 0.7, glow: true });
    api.toast('БОСС: ' + boss.name, boss.type === 'don' ? C.red : C.gold, 2.6);
    api.subtitle(boss.type === 'don'
      ? 'МЕХ-ДОН «БАТЯ»: Добро пожаловать в мой город, берет. Здесь всё куплено. Даже твоя смерть.'
      : 'МЕХ-ВОР «АРКАДИЙ»: Дворовая шпана кончилась, берет. Теперь твой бой — со мной.', 4.2);
  }
  Combat.startBoss = startBoss;

  /* ================== ОБЩАЯ ФИЗИКА ВРАГОВ ================== */
  function integrate(e, dt, ar, L) {
    const k = e.knockVx || 0;
    if (k) {
      e.x += k * dt;
      e.knockVx = k * Math.max(0, 1 - 7 * dt);
      if (Math.abs(e.knockVx) < 8) e.knockVx = 0;
    }
    e.x += (e.vx || 0) * dt;
    if (e.def.flying) {
      if (e.y < 105) e.y = 105; else if (e.y > GY - 26) e.y = GY - 26;
      e.onGround = false;
    } else {
      e.vy = (e.vy || 0) + GRAV * dt;
      e.y += e.vy * dt;
      if (e.y >= GY) { e.y = GY; e.vy = 0; e.onGround = true; } else e.onGround = false;
    }
    if (e.boss && ar) e.x = clamp(e.x, ar.left + 36, ar.right - 36);
    else if (e.summoned && ar) e.x = clamp(e.x, ar.left + 28, ar.right - 28);
    else e.x = clamp(e.x, 20, L.length - 20);

    const moving = Math.abs(e.vx) > 6 && !e.aiming && (e.def.flying || e.onGround);
    e.moving = moving;
    if (moving) {
      e.walkPhase = (e.walkPhase || 0) + dt * (Math.abs(e.vx) * 0.15 + 3.5);
      e.walkBob = Math.abs(Math.sin(e.walkPhase)) * (e.type === 'don' ? 2.6 : 2.2);
    } else {
      e.walkBob += (0 - (e.walkBob || 0)) * Math.min(1, dt * 9);
    }
  }

  /* ================== ОБЫЧНЫЕ ВРАГИ ================== */
  function updateGopnik(e, dt) {
    const p = G.player, dx = p.x - e.x, adx = Math.abs(dx), dir = dx >= 0 ? 1 : -1;
    e.facing = dir;
    const sy = e.y - (e.walkBob || 0) - e.def.gunH;
    e.aimAngle = Math.atan2((p.y - 24) - sy, p.x - (e.x + dir * 2));
    const dy = p.y - e.y;
    if (adx < 28 && dy > -46 && dy < 22) {
      e.vx = 0;
      if (e.meleeCd <= 0) {
        e.meleeCd = 0.8 + Math.random() * 0.28;
        e.attackAnim = 0.26;
        if (adx < 40) hurtPlayer(9, e.x, 160);
      }
    } else if (adx < 6 && dy <= -46) {
      e.vx = 0;
    } else {
      e.vx = dir * e.def.speed * (adx < 140 ? 1.25 : 1);
    }
  }

  function updatePunk(e, dt) {
    const p = G.player, dx = p.x - e.x, adx = Math.abs(dx), dir = dx >= 0 ? 1 : -1;
    e.facing = dir;
    const sx = e.x + dir * 2, sy = e.y - (e.walkBob || 0) - e.def.gunH;
    e.aimAngle = Math.atan2((p.y - 24) - sy, p.x - sx) + Math.sin(G.time * 2.3 + e.id) * 0.035;
    let vx = 0;
    if (adx < 150 && e.burst <= 0) vx = -dir * e.def.speed;
    else if (adx > 250) vx = dir * e.def.speed;
    else if (e.burst <= 0) {
      const s = Math.sin(G.time * 1.2 + e.id * 1.7);
      if (s > 0.5) vx = -dir * e.def.speed * 0.5;
      else if (s < -0.5) vx = dir * e.def.speed * 0.5;
    }
    e.vx = vx;
    if (e.burst > 0) {
      e.burstT -= dt;
      if (e.burstT <= 0) {
        enemyShoot(e, e.aimAngle + rand(-0.045, 0.045), { speed: 370, dmg: 8, color: '#ff6b5a', core: '#ffe3d6', size: 2, life: 1.15, knock: 20 });
        e.burst--; e.burstT = 0.15; e.flash = 0.055;
        A.play('eshot', 0.75);
      }
    } else if (e.fireCd <= 0 && adx < 430) {
      e.burst = 3; e.burstT = 0.06; e.fireCd = rand(1.25, 1.8);
    }
  }

  function updateBrute(e, dt) {
    const p = G.player, dx = p.x - e.x, adx = Math.abs(dx), dir = dx >= 0 ? 1 : -1;
    e.facing = dir;
    const sy = e.y - (e.walkBob || 0) - e.def.gunH;
    const ang = Math.atan2((p.y - 26) - sy, p.x - (e.x + dir * 2));
    const dy = p.y - e.y;
    if (adx < 46 && dy > -52 && dy < 24 && e.meleeCd <= 0 && !e.aiming) {
      e.meleeCd = 1.25; e.attackAnim = 0.26;
      hurtPlayer(14, e.x, 300);
      api.ring(e.x + dir * 16, e.y - 24, 24, '#ffb45e', 2, 0.25);
      A.play('eshot_heavy', 0.7);
    }
    if (e.aiming) {
      e.vx = 0;
      const dur = e.aimTotal || 0.62;
      if (e.aimTime < dur * 0.6) e.lockAngle = ang;
      e.aimAngle = e.lockAngle;
      if (e.aimTime >= dur) {
        e.aiming = false; e.aimTime = 0;
        for (let i = 0; i < 5; i++) {
          const a = e.lockAngle + ((i / 4) - 0.5) * 2 * 0.3 + rand(-0.03, 0.03);
          enemyShoot(e, a, { speed: 560, dmg: 7, color: '#ffb45e', core: '#fff0c4', size: 2, life: 0.8, knock: 40 });
        }
        e.flash = 0.09; G.camShake = Math.max(G.camShake, 4); A.play('eshot_heavy');
        e.fireCd = rand(1.5, 2.0);
      }
      return;
    }
    e.aimAngle = ang;
    if (adx > 175) e.vx = dir * e.def.speed;
    else if (adx < 95) e.vx = -dir * e.def.speed * 0.6;
    else e.vx = 0;
    if (adx < 330 && e.fireCd <= 0) {
      e.aiming = true; e.aimTime = 0; e.aimTotal = 0.62; e.lockAngle = ang; e.vx = 0;
      A.play('charge', 0.28);
    }
  }

  function updateMafia(e, dt) {
    const p = G.player, dx = p.x - e.x, adx = Math.abs(dx), dir = dx >= 0 ? 1 : -1;
    e.facing = dir;
    const sx = e.x + dir * 2, sy = e.y - (e.walkBob || 0) - e.def.gunH;
    e.aimAngle = Math.atan2((p.y - 25) - sy, p.x - sx) + Math.sin(G.time * 1.7 + e.id) * 0.025;
    e.cigarT -= dt;
    if (e.cigarT <= 0) {
      e.cigarT = rand(0.3, 0.55);
      api.smoke(e.x + dir * 8, e.y - 38, { vx: dir * 7 + rand(-4, 4), vy: rand(-20, -10), size: 1.5, grow: 8, life: rand(0.6, 1.0), alpha: 0.24, color: '#cbd6e4' });
    }
    let vx = 0;
    if (e.burst <= 0) {
      if (adx < 175) vx = -dir * e.def.speed;
      else if (adx > 300) vx = dir * e.def.speed;
      else {
        const s = Math.sin(G.time * 0.9 + e.id * 2.1);
        if (s > 0.45) vx = -dir * e.def.speed * 0.6;
        else if (s < -0.45) vx = dir * e.def.speed * 0.6;
      }
    }
    e.vx = vx;
    if (e.burst > 0) {
      e.burstT -= dt;
      if (e.burstT <= 0) {
        if (e.heavy) {
          enemyShoot(e, e.aimAngle, { speed: 410, dmg: 16, color: '#ff2e3f', core: '#ffd0d4', size: 4, shape: 'orb', life: 1.5, knock: 70 });
          A.play('eshot_heavy', 0.55); e.flash = 0.09;
        } else {
          enemyShoot(e, e.aimAngle + rand(-0.035, 0.035), { speed: 470, dmg: 10, color: '#ff2e3f', core: '#ffe1e3', size: 2, life: 1.25, knock: 30 });
          A.play('eshot', 0.8); e.flash = 0.055;
        }
        e.burst--; e.burstT = 0.145; if (e.burst <= 0) e.heavy = false;
      }
    } else if (e.fireCd <= 0 && adx < 500) {
      e.attackCycle++;
      e.heavy = (e.attackCycle % 3 === 0);
      e.burst = e.heavy ? 1 : 3; e.burstT = 0.06; e.fireCd = rand(1.5, 2.0);
    }
  }

  function updateSniper(e, dt) {
    const p = G.player, dx = p.x - e.x, adx = Math.abs(dx), dir = dx >= 0 ? 1 : -1;
    e.facing = dir;
    const sx = e.x + dir * 2, sy = e.y - (e.walkBob || 0) - e.def.gunH;
    const ang = Math.atan2((p.y - 26) - sy, p.x - sx);
    if (e.aiming) {
      e.vx = 0;
      const dur = e.aimTotal || 1.05;
      if (e.aimTime < dur * 0.58) e.lockAngle = ang;
      e.aimAngle = e.lockAngle;
      if (adx < 95) { e.aiming = false; e.aimTime = 0; e.fireCd = Math.max(e.fireCd, 0.9); }
      else if (e.aimTime >= dur) {
        e.aiming = false; e.aimTime = 0;
        enemyShoot(e, e.lockAngle, { speed: 1080, dmg: 26, color: '#ff4d5c', core: '#ffffff', size: 2.5, shape: 'long', life: 0.95, knock: 110 });
        e.flash = 0.1; G.camShake = Math.max(G.camShake, 3.5); A.play('eshot_heavy');
        e.fireCd = rand(2.1, 2.7);
      }
      return;
    }
    e.aimAngle = ang;
    if (adx < 150) e.vx = -dir * 82;
    else if (adx > 430) e.vx = dir * e.def.speed;
    else e.vx = 0;
    if (e.fireCd <= 0 && adx > 95 && adx < 580) {
      e.aiming = true; e.aimTime = 0; e.aimTotal = 1.05; e.lockAngle = ang; e.vx = 0;
      A.play('alarm', 0.28);
    }
  }

  function updateDrone(e, dt) {
    const p = G.player;
    e.facing = p.x >= e.x ? 1 : -1;
    const side = e.x < p.x ? -1 : 1;
    const wantX = p.x + side * 115;
    e.vx = clamp((wantX - e.x) * 3.0, -e.def.speed, e.def.speed);
    const wantY = (e.baseY || 200) + Math.sin(G.time * 1.9 + e.id) * 9;
    e.y += clamp(wantY - e.y, -90 * dt, 90 * dt);
    e.aimAngle = Math.atan2((p.y - 26) - e.y, p.x - e.x) + Math.sin(G.time * 3 + e.id) * 0.05;
    if (e.burst > 0) {
      e.burstT -= dt;
      if (e.burstT <= 0) {
        enemyShoot(e, e.aimAngle + rand(-0.05, 0.05), { speed: 340, dmg: 6, color: '#ff5b4d', core: '#ffe1d6', size: 2, life: 1.1, knock: 15 });
        e.burst--; e.burstT = 0.16; e.flash = 0.05;
        A.play('eshot', 0.7);
      }
    } else if (e.fireCd <= 0 && Math.abs(p.x - e.x) < 440) {
      e.burst = 3; e.burstT = 0.08; e.fireCd = rand(1.4, 2.0);
    }
  }

  /* ================== БОССЫ ================== */
  function updateBoss(e, dt) {
    const p = G.player, ar = G.arena, isDon = e.type === 'don';
    if (!ar) return;
    const face = p.x >= e.x ? 1 : -1;
    const dxp = p.x - (e.x + face * 2);
    const dyp = (p.y - 26) - (e.y - (e.walkBob || 0) - e.def.gunH);
    const ang = Math.atan2(dyp, dxp);
    const adx = Math.abs(p.x - e.x);
    const frac = e.hp / e.maxHp;
    e.stateT += dt;

    // смена фаз
    if (e.bossState !== 'intro' && e.bossState !== 'transition' && e.bossState !== 'dying') {
      const want = isDon ? (frac <= 0.34 ? 2 : frac <= 0.67 ? 1 : 0) : (frac <= 0.5 ? 1 : 0);
      if (want > e.phase) {
        e.phase = want;
        e.bossState = 'transition'; e.stateT = 0; e.aiming = false; e.aimTime = 0; e.vx = 0; e.burst = 0; e.volleyLeft = 0; e.chargeHit = false;
        G.camShake = Math.max(G.camShake, 11);
        A.play('roar'); A.play('alarm', 0.55);
        const cy = e.y - e.h * 0.55;
        api.ring(e.x, cy, 100, C.red, 4, 0.6);
        api.burst(e.x, cy, 24, [C.red, C.gold, '#ffffff'], { min: 60, max: 360, lifeMax: 0.7, glow: true });
        if (isDon) {
          const a1 = clamp(e.x - 104, ar.left + 40, ar.right - 40), a2 = clamp(e.x + 104, ar.left + 40, ar.right - 40);
          if (e.phase === 1) { spawnEnemy('punk', a1, 0, true); spawnEnemy('gopnik', a2, 0, true); }
          else { spawnEnemy('drone', a1, 170, true); spawnEnemy('brute', a2, 0, true); }
          api.subtitle(e.phase === 1 ? 'МЕХ-ДОН: Свора! Взять его!' : 'МЕХ-ДОН: Ты меня разозлил, берет! Сгоришь в огне!', 2.8);
        } else {
          spawnEnemy('gopnik', clamp(e.x - 80, ar.left + 40, ar.right - 40), 0, true);
          spawnEnemy('gopnik', clamp(e.x + 80, ar.left + 40, ar.right - 40), 0, true);
          api.subtitle('МЕХ-ВОР: Гопота, за мной! Порвите берет!', 2.8);
        }
        return;
      }
    }

    /* ---- Вступление и переходы ---- */
    if (e.bossState === 'intro') {
      e.vx = 0; e.facing = face; e.aimAngle = face > 0 ? 0 : Math.PI;
      if (e.stateT >= (e.introDur || 1.2)) { e.bossState = 'idle'; e.stateT = 0; e.nextAttack = 0.85; e.attackCycle = 0; }
      return;
    }
    if (e.bossState === 'transition') {
      e.vx = 0; e.facing = face; e.aimAngle = face > 0 ? -0.5 : Math.PI + 0.5;
      if (e.stateT >= 1.25) { e.bossState = 'idle'; e.stateT = 0; e.nextAttack = 0.45; }
      return;
    }
    if (e.bossState === 'recover') {
      e.vx = 0; e.facing = face; e.aimAngle = ang;
      if (e.stateT >= (e.recoverDur || 0.5)) { e.bossState = 'idle'; e.stateT = 0; }
      return;
    }

    /* ---- Рывок (общий для обоих боссов) ---- */
    if (e.bossState === 'chargeWind') {
      e.vx = 0; e.facing = face;
      e.aiming = false;
      e.aimAngle = face > 0 ? 0 : Math.PI;
      const dur = isDon ? (e.phase === 2 ? 0.46 : 0.58) : (e.phase >= 1 ? 0.48 : 0.62);
      if (e.stateT < dur * 0.62) e.chargeDir = face;
      if (e.stateT >= dur) {
        e.bossState = 'charge'; e.stateT = 0; e.chargeHit = false; e.facing = e.chargeDir;
        A.play('charge'); G.camShake = Math.max(G.camShake, 6);
        api.ring(e.x, e.y - 6, 28, '#ff5b4d', 3, 0.3);
        api.burst(e.x, e.y - 4, 10, ['#eef6ff', '#b8d8ee'], { min: 30, max: 160, lifeMax: 0.35 });
      }
      return;
    }
    if (e.bossState === 'charge') {
      const sp = isDon ? (e.phase === 2 ? 560 : 500) : (e.phase >= 1 ? 520 : 450);
      e.vx = e.chargeDir * sp; e.facing = e.chargeDir; e.aimAngle = e.chargeDir > 0 ? 0 : Math.PI;
      if (Math.random() < dt * 40) {
        api.smoke(e.x - e.chargeDir * 14, e.y - 2, { vx: -e.chargeDir * rand(20, 70), vy: rand(-30, -8), size: 2.5, grow: 16, life: rand(0.3, 0.55), alpha: 0.3, color: '#dbe7f3' });
        spark(e.x - e.chargeDir * 10, e.y - rand(6, e.h * 0.8), C.gold);
      }
      if (!e.chargeHit) {
        const hb = enemyHitbox(e);
        if (segRect(p.x - 7, p.y - 42, p.x + 7, p.y, hb.x, hb.y, hb.w, hb.h)) {
          const dmg = isDon ? 26 + e.phase * 2 : 20 + e.phase * 4;
          if (hurtPlayer(dmg, e.x, isDon ? 430 : 360)) e.chargeHit = true;
        }
      }
      const dur = isDon ? 0.9 : 0.82;
      const hitWall = e.x <= ar.left + 42 || e.x >= ar.right - 42;
      if (hitWall || e.stateT >= dur) {
        e.vx = 0; e.bossState = 'recover'; e.stateT = 0; e.recoverDur = hitWall ? 0.78 : 0.5;
        if (hitWall) { G.camShake = Math.max(G.camShake, 9); A.play('explosion', 0.5); api.ring(e.x, e.y - 8, 34, '#ffb45e', 3, 0.3); }
        api.burst(e.x, e.y - 4, 8, ['#eef6ff', '#b8d8ee'], { min: 30, max: 180, lifeMax: 0.4 });
      }
      return;
    }

    /* ================= МЕХ-ВОР ================= */
    if (!isDon) {
      if (e.bossState === 'aim') {
        e.vx = 0; e.facing = face;
        const dur = e.phase >= 1 ? 0.42 : 0.55;
        if (e.stateT < dur * 0.7) e.lockAngle = ang;
        e.aimAngle = e.lockAngle;
        if (e.stateT >= dur) {
          const n = e.phase >= 1 ? 8 : 6;
          for (let i = 0; i < n; i++) {
            const a = e.lockAngle + ((i / (n - 1)) - 0.5) * 0.54 + rand(-0.02, 0.02);
            enemyShoot(e, a, { speed: 500, dmg: 9, color: '#ffb45e', core: '#fff0c4', size: 2, life: 1.15, knock: 25 });
          }
          e.aiming = false; e.flash = 0.1; G.camShake = Math.max(G.camShake, 5); A.play('eshot_heavy');
          e.bossState = 'recover'; e.stateT = 0; e.recoverDur = e.phase >= 1 ? 0.36 : 0.46;
          e.nextAttack = rand(0.7, 1.1) * (e.phase >= 1 ? 0.8 : 1);
        }
        return;
      }
      // ожидание
      e.aiming = false;
      e.facing = face; e.aimAngle = ang;
      const sp = e.def.speed * (e.phase >= 1 ? 1.35 : 1);
      if (adx > 170) e.vx = face * sp; else if (adx < 105) e.vx = -face * sp * 0.75; else e.vx = 0;
      e.nextAttack -= dt;
      if (e.nextAttack <= 0) {
        e.stateT = 0; e.attackCycle++;
        const wantCharge = e.phase >= 1
          ? (adx < 150 ? Math.random() < 0.8 : e.attackCycle % 2 === 0)
          : (adx < 130 ? Math.random() < 0.65 : e.attackCycle % 2 === 0 && Math.random() < 0.55);
        if (wantCharge) {
          e.bossState = 'chargeWind'; e.lockAngle = face > 0 ? 0 : Math.PI; A.play('charge', 0.5);
        } else {
          e.bossState = 'aim'; e.aiming = true; e.aimTime = 0; e.aimTotal = e.phase >= 1 ? 0.42 : 0.55; e.lockAngle = ang; A.play('alarm', 0.35);
        }
      }
      return;
    }

    /* ================= МЕХ-ДОН ================= */
    if (e.bossState === 'idle') {
      e.facing = face; e.aimAngle = ang;
      const sp = e.def.speed * (1 + e.phase * 0.22);
      if (adx > 255) e.vx = face * sp; else if (adx < 125) e.vx = -face * sp; else e.vx = 0;
      e.nextAttack -= dt;
      if (e.nextAttack <= 0) {
        e.attackCycle++;
        const seqs = [
          ['burst', 'mortar', 'burst', 'mortar', 'burst'],
          ['burst', 'mortar', 'chargeWind', 'burst', 'mortar', 'chargeWind'],
          ['burst', 'mortar', 'chargeWind', 'burst', 'chargeWind', 'mortar', 'burst']
        ];
        const seq = seqs[e.phase] || seqs[0];
        let act = seq[e.attackCycle % seq.length];
        if (act === 'chargeWind' && adx < 140 && Math.random() < 0.4) act = 'burst';
        e.stateT = 0; e.volleyLeft = 0; e.volleyT = 0.05;
        if (act === 'chargeWind') {
          e.bossState = 'chargeWind'; e.lockAngle = face > 0 ? 0 : Math.PI; A.play('charge', 0.6);
        } else if (act === 'burst') {
          e.bossState = 'burst'; e.volleyLeft = 9 + e.phase * 2; e.burstGap = e.phase >= 2 ? 0.068 : 0.082; A.play('alarm', 0.45);
        } else {
          e.bossState = 'mortar'; e.volleyLeft = 3 + e.phase; e.burstGap = 0.15; A.play('alarm', 0.45);
        }
      }
      return;
    }
    if (e.bossState === 'burst') {
      e.vx = 0; e.facing = face;
      e.lockAngle = ang + Math.sin(e.stateT * 5.5) * 0.05;
      e.aimAngle = e.lockAngle;
      if (e.volleyT > 0) e.volleyT -= dt;
      if (e.volleyT <= 0 && e.volleyLeft > 0) {
        e.volleyLeft--; e.volleyT = e.burstGap;
        enemyShoot(e, e.lockAngle + rand(-0.03, 0.03), { speed: 560, dmg: 7, color: '#ff5b4d', core: '#ffe1d6', size: 2, life: 1.2, knock: 18 });
        e.flash = 0.05;
        if (e.volleyLeft % 2 === 0) A.play('eshot', 0.75);
      }
      if (e.volleyLeft <= 0) {
        e.bossState = 'recover'; e.stateT = 0; e.recoverDur = 0.45;
        e.nextAttack = rand(0.65, 1.05) * (e.phase >= 2 ? 0.72 : e.phase >= 1 ? 0.85 : 1);
      }
      return;
    }
    if (e.bossState === 'mortar') {
      e.vx = 0; e.facing = face;
      e.aimAngle = face > 0 ? -0.9 : Math.PI + 0.9;
      if (e.volleyT > 0) e.volleyT -= dt;
      if (e.volleyT <= 0 && e.volleyLeft > 0) {
        e.volleyLeft--; e.volleyT = e.burstGap;
        let tx = p.x + p.vx * 0.22 + rand(-95, 95);
        tx = clamp(tx, ar.left + 44, ar.right - 44);
        launchMortar(e, tx, 19 + e.phase * 2, 44 + e.phase * 3);
        e.flash = 0.07;
      }
      if (e.volleyLeft <= 0) {
        e.bossState = 'recover'; e.stateT = 0; e.recoverDur = 0.5;
        e.nextAttack = rand(0.7, 1.1) * (e.phase >= 2 ? 0.75 : e.phase >= 1 ? 0.88 : 1);
      }
      return;
    }
  }

    /* ================== ОБНОВЛЕНИЕ ВРАГОВ ================== */
  function updateEnemies(dt) {
    const p = G.player, L = G.level, ar = G.arena;
    if (!p || !L) return;
    const arr = G.enemies;
    for (let i = arr.length - 1; i >= 0; i--) {
      const e = arr[i];
      if (e.dead) {
        e.deathT += dt;
        if (e.deathT > 0.65 && !e.boss) arr.splice(i, 1);
        continue;
      }
      if (e.homeX == null) e.homeX = e.x;
      if (!e.active) {
        if (e.boss) continue;
        if (e.x - p.x < 560 && e.x - p.x > -240) e.active = true;
        else continue;
      }
      if (e.hitFlash > 0) e.hitFlash -= dt;
      if (e.flash > 0) e.flash -= dt;
      if (e.fireCd > 0) e.fireCd -= dt;
      if (e.meleeCd > 0) e.meleeCd -= dt;
      if (e.attackAnim > 0) e.attackAnim -= dt;
      if (e.aiming) e.aimTime += dt;

      if (e.boss) {
        updateBoss(e, dt);
      } else if (e.x < p.x - 430 && (e.x < G.camX - 70 || e.x > G.camX + W + 70)) {
        // отставший враг догоняет игрока за кадром
        e.aiming = false; e.burst = 0; e.facing = 1;
        e.vx = e.def.speed * 2.3;
        if (e.def.flying) e.y += (Math.min(GY - 120, e.baseY || 200) - e.y) * Math.min(1, dt * 1.5);
        e.aimAngle = 0;
        integrate(e, dt, ar, L);
        continue;
      } else if (e.type === 'gopnik') updateGopnik(e, dt);
      else if (e.type === 'punk') updatePunk(e, dt);
      else if (e.type === 'brute') updateBrute(e, dt);
      else if (e.type === 'mafia') updateMafia(e, dt);
      else if (e.type === 'sniper') updateSniper(e, dt);
      else if (e.type === 'drone') updateDrone(e, dt);

      integrate(e, dt, ar, L);
    }
  }

  Combat.updateBullets = updateBullets;
  Combat.updateEnemies = updateEnemies;
  Combat.updateMarkers = updateMarkers;
})(window.CC = window.CC || {});

/* CYBER CITY: RUSSIA 2026 — отрисовка мира, персонажей, эффектов, HUD и титульного экрана */
(function (CC) {
  'use strict';
  const G = CC.G, P = CC.Px, C = CC.PALETTE, S = CC.Sprites, B = CC.Backdrop, WP = CC.WEAPONS, ED = CC.ENEMIES, THEMES = CC.THEMES;
  const W = CC.VIEW_W, H = CC.VIEW_H, GY = CC.GROUND_Y, TAU = Math.PI * 2;
  const clamp = CC.api.clamp, fmt = CC.api.formatNum, fmtTime = CC.api.formatTime;
  const R = CC.Render = {};

  /* ================== ВСПОМОГАТЕЛЬНОЕ ================== */
  function drawMuzzle(ctx, x, y, ang, size, color, k) {
    k = clamp(k == null ? 1 : k, 0, 1);
    if (k <= 0) return;
    ctx.save();
    ctx.translate(x, y); ctx.rotate(ang);
    ctx.globalCompositeOperation = 'lighter';
    P.glow(ctx, 0, 0, size * 3.6, color, 0.55 * k);
    const L = size * (1.5 + k);
    P.poly(ctx, color, [[0, -size * 0.45], [L * 0.5, -size * 0.32], [L, 0], [L * 0.5, size * 0.32], [0, size * 0.45]]);
    P.poly(ctx, '#ffffff', [[0, -size * 0.2], [L * 0.5, -size * 0.13], [L * 0.72, 0], [L * 0.5, size * 0.13], [0, size * 0.2]]);
    ctx.restore();
    ctx.fillStyle = color;
  }

  function drawBanner(ctx, text, cx, cy, color, size, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha == null ? 1 : alpha;
    ctx.font = '700 ' + size + 'px "Courier New", monospace';
    const w = Math.ceil(ctx.measureText(text).width) + 22, h = size + 12;
    const x = Math.round(cx - w / 2), y = Math.round(cy - h / 2);
    P.rect(ctx, x, y, w, h, 'rgba(4,8,16,0.86)');
    P.rect(ctx, x, y, w, 1, P.hexToRgba(color, 0.9));
    P.rect(ctx, x, y + h - 1, w, 1, P.hexToRgba(color, 0.5));
    P.rect(ctx, x, y, 2, h, color);
    P.rect(ctx, x + w - 2, y, 2, h, color);
    P.text(ctx, text, cx, cy + size * 0.34, { size, color, align: 'center', weight: 700 });
    ctx.restore();
  }

  function wrapLines(ctx, text, maxW, size) {
    ctx.save();
    ctx.font = '700 ' + size + 'px "Courier New", monospace';
    const words = text.split(' ');
    const lines = [];
    let cur = '';
    for (let i = 0; i < words.length; i++) {
      const test = cur ? cur + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width > maxW && cur) { lines.push(cur); cur = words[i]; }
      else cur = test;
    }
    if (cur) lines.push(cur);
    ctx.restore();
    return lines;
  }

  function drawVignette(ctx) {
    const g = ctx.createRadialGradient(320, 172, 150, 320, 180, 430);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(0.7, 'rgba(0,0,0,0.22)');
    g.addColorStop(1, 'rgba(0,0,0,0.62)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  /* ================== ТИТУЛЬНАЯ СЦЕНА ================== */
  function drawTitle(ctx) {
    const bg = G.titleBg, theme = THEMES.center, t = G.time;
    const cam = 500 + ((G.titleCam * 20) % 1300);
    B.drawScene(ctx, bg, theme, cam, t);
    B.drawGround(ctx, bg, theme, cam, t);

    // неоновые блики у земли
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    P.glow(ctx, 470, GY - 4, 130, C.red, 0.1 + 0.03 * Math.sin(t * 3));
    P.glow(ctx, 180, GY - 4, 150, C.cyan, 0.12);
    ctx.restore();

    const hx = 168, hy = GY;
    const aim = -0.11 + Math.sin(t * 0.8) * 0.035;
    const hero = { x: hx, y: hy, facing: 1, onGround: true, moving: true, phase: t * 9.5, weapon: 'smg', aimAngle: aim, reload: 0 };
    const rig = P.heroRig(hero);
    const firing = ((t * 1.05) % 1) < 0.36;

    // враги
    const walk = Math.sin(t * 7);
    const gop = { id: 11, type: 'gopnik', def: ED.gopnik, x: 392 + Math.sin(t * 0.8) * 26, y: GY, facing: -1, walkPhase: t * 8, moving: true, walkBob: Math.abs(walk) * 2, attackAnim: 0, aimAngle: Math.PI - 0.15 };
    const mafiaAim = Math.PI - 0.1 + Math.sin(t * 2.1) * 0.04;
    const maf = { id: 12, type: 'mafia', def: ED.mafia, x: 508, y: GY, facing: -1, walkPhase: 0, moving: false, walkBob: 0, attackAnim: 0, aimAngle: mafiaAim };
    const dro = { id: 13, type: 'drone', def: ED.drone, x: 462 + Math.sin(t * 0.7) * 14, y: 176 + Math.sin(t * 1.9) * 9, facing: -1, vx: 26, id: 13 };
    const mafRig = P.enemyRig(maf);
    const mafFire = ((t * 0.82 + 0.45) % 1) < 0.24;
    const droFire = ((t * 1.27 + 0.2) % 1) < 0.3;

    // трассеры героя
    if (firing) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 5; i++) {
        const u = (t * 2.7 + i / 5) % 1;
        const bx = rig.mx + u * 300, by = rig.my + u * 10 - Math.sin(u * Math.PI) * 6;
        ctx.strokeStyle = 'rgba(255,210,122,' + (0.8 * (1 - u * 0.55)).toFixed(2) + ')';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(bx - 14, by - 0.5); ctx.lineTo(bx, by); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(bx - 7, by - 0.2); ctx.lineTo(bx, by); ctx.stroke();
      }
      ctx.restore();
    }
    // трассеры врагов
    if (mafFire) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 2; i++) {
        const u = (t * 1.7 + i * 0.5) % 1;
        const bx = mafRig.mx - u * 290, by = mafRig.my - u * 6 + Math.sin(u * Math.PI) * 4;
        ctx.strokeStyle = 'rgba(255,70,80,' + (0.75 * (1 - u * 0.5)).toFixed(2) + ')';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(bx + 10, by); ctx.lineTo(bx, by); ctx.stroke();
      }
      ctx.restore();
    }

    S.enemy(ctx, gop, t);
    S.enemy(ctx, dro, t);
    S.enemy(ctx, maf, t);
    if (mafFire) drawMuzzle(ctx, mafRig.mx, mafRig.my, maf.aimAngle, 5, '#ff5b5b', 0.9);
    if (droFire) drawMuzzle(ctx, dro.x - 12, dro.y + 2, Math.PI, 4, '#ff5b4d', 0.85);
    // герой
    S.hero(ctx, hero);
    if (firing) drawMuzzle(ctx, rig.mx, rig.my, aim, 6, '#ffd27a', 0.65 + 0.35 * Math.abs(Math.sin(t * 70)));

    B.drawSnow(ctx, G.snow, t);
    drawVignette(ctx);

    // нижняя плашка-подпись
    ctx.save();
    const g = ctx.createLinearGradient(0, 330, 0, H);
    g.addColorStop(0, 'rgba(3,5,11,0)');
    g.addColorStop(1, 'rgba(3,5,11,0.92)');
    ctx.fillStyle = g; ctx.fillRect(0, 322, W, 38);
    P.text(ctx, 'ДВОРЫ · УЛИЦЫ · ЗАВОД · ЦЕНТР', 12, 351, { size: 7, color: '#6f88a6' });
    const blink = 0.55 + 0.45 * Math.sin(t * 3.2);
    P.text(ctx, 'ATTRACT MODE // СЕКТОР 26', 628, 351, { size: 7, color: P.hexToRgba(C.cyan, blink), align: 'right' });
    ctx.restore();
  }

  /* ================== МИР ================== */
  function drawWorld(ctx) {
    const L = G.level, theme = G.theme, bg = G.bg, t = G.time;
    if (!L || !bg) return;
    const cam = clamp(G.camX + (G.camShakeX || 0), 0, Math.max(0, L.length - W));

    ctx.save();
    ctx.translate(0, Math.round(G.camShakeY || 0));
    B.drawScene(ctx, bg, theme, cam, t);
    ctx.restore();
    ctx.save();
    ctx.translate(0, Math.round(G.camShakeY || 0));
    B.drawGround(ctx, bg, theme, cam, t);
    ctx.restore();

    ctx.save();
    ctx.translate(-Math.round(cam), Math.round(G.camShakeY || 0));

    // платформы
    for (let i = 0; i < L.platforms.length; i++) {
      const pl = L.platforms[i];
      if (pl.x + pl.w < cam - 30 || pl.x > cam + W + 30) continue;
      B.drawPlatform(ctx, pl, theme, t);
    }
    // ворота выхода
    if (L.exitX && !L.final) {
      if (L.exitX + 80 > cam && L.exitX - 80 < cam + W) B.drawGate(ctx, G.gate, G.gate.open, t, theme);
    }
    // барьер арены
    if (G.arena && G.arena.active) {
      if (G.arena.left + 40 > cam && G.arena.left - 40 < cam + W) B.drawArenaBarrier(ctx, G.arena.left, 24, t, true);
    }
    // маркеры взрывов
    drawMarkers(ctx, t);
    // подбираемые предметы
    for (let i = 0; i < G.pickups.length; i++) {
      const pk = G.pickups[i];
      if (pk.x < cam - 50 || pk.x > cam + W + 50) continue;
      S.pickup(ctx, pk, t);
    }
    // мёртвые враги (затухающие)
    for (let i = 0; i < G.enemies.length; i++) {
      const e = G.enemies[i];
      if (e.dead) drawDeadEnemy(ctx, e);
    }
    // живые враги
    for (let i = 0; i < G.enemies.length; i++) {
      const e = G.enemies[i];
      if (e.dead) continue;
      if (e.x < cam - 90 || e.x > cam + W + 90) continue;
      drawEnemy(ctx, e, t);
    }
    // игрок
    if (G.player) drawPlayer(ctx);
    // пули
    drawBullets(ctx);
    // частицы
    drawParticles(ctx);
    ctx.restore();

    // снег и экранные эффекты
    B.drawSnow(ctx, G.snow, t);
    drawVignette(ctx);

    if (G.damageFlash > 0) {
      ctx.fillStyle = 'rgba(255,30,48,' + (G.damageFlash * 0.26).toFixed(3) + ')';
      ctx.fillRect(0, 0, W, H);
    }
    const p = G.player;
    if (p && !p.dead && G.state === 'playing' && p.hp <= 30) {
      const a = 0.1 + 0.08 * Math.sin(t * 6);
      const g = ctx.createRadialGradient(320, 180, 120, 320, 180, 400);
      g.addColorStop(0, 'rgba(255,0,30,0)'); g.addColorStop(1, 'rgba(255,0,30,' + a.toFixed(3) + ')');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    if (G.finalTimer > 3.2) {
      ctx.fillStyle = 'rgba(255,250,235,' + Math.min(0.85, (G.finalTimer - 3.2) * 2.4).toFixed(3) + ')';
      ctx.fillRect(0, 0, W, H);
    }
  }

    /* ================== МАРКЕРЫ ВЗРЫВОВ ================== */
  function drawMarkers(ctx, t) {
    for (let i = 0; i < G.markers.length; i++) {
      const m = G.markers[i];
      if (!m || m.kind !== 'circle') continue;
      const k = clamp(m.life / (m.maxLife || 1), 0, 1);
      const col = m.color || C.red;
      const blink = k < 0.34 ? (Math.sin(t * 44) > 0 ? 1 : 0.3) : 1;
      const pulse = 0.5 + 0.5 * Math.sin(t * 12 + i);
      const cy = m.y - 4, ry = m.r * 0.5;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(m.x, cy, 2, m.x, cy, m.r);
      g.addColorStop(0, P.hexToRgba(col, 0.24 * k * blink));
      g.addColorStop(1, P.hexToRgba(col, 0.02));
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(m.x, cy, m.r, ry, 0, 0, TAU); ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.strokeStyle = P.hexToRgba(col, (0.55 + 0.35 * pulse) * blink);
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(m.x, cy, m.r, ry, 0, 0, TAU); ctx.stroke();
      ctx.strokeStyle = P.hexToRgba('#ffe1d6', 0.75 * blink);
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.ellipse(m.x, cy, Math.max(2, m.r * k), Math.max(1, ry * k), 0, 0, TAU); ctx.stroke();
      ctx.strokeStyle = P.hexToRgba(col, 0.85 * blink);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(m.x - 6, cy); ctx.lineTo(m.x + 6, cy);
      ctx.moveTo(m.x, cy - 5); ctx.lineTo(m.x, cy + 5);
      ctx.stroke();
      ctx.restore();
    }
  }

  /* ================== МЁРТВЫЕ ВРАГИ ================== */
  function drawDeadEnemy(ctx, e) {
    if (!e) return;
    if (e.x < G.camX - 150 || e.x > G.camX + W + 150) return;
    const dur = e.boss ? 2.6 : 0.65;
    const k = clamp(e.deathT / dur, 0, 1);
    if (k >= 1) return;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - k * k);
    const rot = (e.deathDir || 1) * Math.min(1, e.deathT / 0.42) * (e.boss ? 0.26 : 1.02);
    const cy = e.def.flying ? e.y : e.y - 12;
    ctx.translate(e.x, cy); ctx.rotate(rot); ctx.translate(-e.x, -cy);
    if (e.boss && Math.sin(G.time * 52) > 0.1) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = Math.max(0, 1 - k) * 0.9;
    }
    S.enemy(ctx, e, G.time);
    ctx.restore();
  }

  /* ================== ЖИВЫЕ ВРАГИ ================== */
  function drawEnemy(ctx, e, t) {
    const boss = e.boss;
    const rig = P.enemyRig(e);
    const flick = boss && (e.bossState === 'intro' || e.bossState === 'transition');
    if (flick) {
      const pulse = 0.5 + 0.5 * Math.sin(t * (e.bossState === 'transition' ? 34 : 15));
      P.glow(ctx, e.x, e.y - e.h * 0.55, e.h * (1.05 + 0.12 * pulse), e.type === 'don' ? C.red : C.gold, 0.2 + 0.18 * pulse);
    }
    if (boss && e.bossState === 'dying') {
      P.glow(ctx, e.x, e.y - e.h * 0.55, e.h * 1.3, C.red, 0.3 + 0.1 * Math.sin(t * 40));
    }
    // подсветка рывка
    if (boss && (e.bossState === 'chargeWind' || e.bossState === 'charge')) {
      const cd = e.bossState === 'charge' ? (e.chargeDir || 1) : (e.facing || 1);
      P.glow(ctx, e.x + cd * 12, e.y - e.h * 0.42, e.h * 0.95, '#ffb45e', e.bossState === 'charge' ? 0.3 : 0.15);
    }

    // сам спрайт
    S.enemy(ctx, e, t);

    // вспышка попадания (аддитивный дубль)
    if (e.hitFlash > 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = clamp(e.hitFlash / 0.12, 0, 1) * 0.6;
      S.enemy(ctx, e, t);
      ctx.restore();
    }

    // дрон: вспышка выстрела
    if (e.type === 'drone') {
      if (e.flash > 0) {
        const p = G.player;
        const a = Math.atan2((p ? p.y - 26 : e.y + 20) - e.y, (p ? p.x : e.x - 50) - e.x);
        drawMuzzle(ctx, e.x + Math.cos(a) * 12, e.y + Math.sin(a) * 4 + 1, a, 4, '#ff5b4d', clamp(e.flash / 0.05, 0, 1));
      }
      return;
    }

    // лазер-прицел снайпера
    if (e.type === 'sniper' && e.aiming && e.active) {
      const k = clamp(e.aimTime / (e.aimTotal || 1.05), 0, 1);
      const ang = e.lockAngle;
      const sx = rig.mx, sy = rig.my;
      let len = 900;
      const sa = Math.sin(ang);
      if (sa > 0.001) len = Math.min(len, (GY - 2 - sy) / sa);
      const ca = Math.cos(ang);
      if (Math.abs(ca) > 0.001) {
        const dx = ca > 0 ? (G.camX + W + 80 - sx) : (sx - (G.camX - 80));
        len = Math.min(len, Math.max(20, dx / Math.abs(ca)));
      }
      const ex = sx + Math.cos(ang) * len, ey = sy + Math.sin(ang) * len;
      const blink = 0.6 + 0.4 * Math.sin(t * (9 + k * 34));
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = P.hexToRgba('#ff2e3f', (0.12 + 0.32 * k) * blink);
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.strokeStyle = P.hexToRgba('#ff9aa2', (0.25 + 0.5 * k) * blink);
      ctx.lineWidth = 1;
      ctx.setLineDash([7, 5]);
      ctx.lineDashOffset = -t * 70;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.setLineDash([]);
      P.glow(ctx, ex, ey, 13 + 7 * k, '#ff2e3f', 0.6 * blink);
      P.rect(ctx, ex - 2, ey - 2, 4, 4, '#ffe1e3');
      ctx.restore();
    }

    // веер Мех-вора в фазе прицеливания
    if (e.type === 'vor' && e.bossState === 'aim') {
      const k = clamp(e.stateT / (e.phase >= 1 ? 0.42 : 0.55), 0, 1);
      const n = e.phase >= 1 ? 8 : 6;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < n; i++) {
        const a = e.lockAngle + ((i / (n - 1)) - 0.5) * 0.54;
        const len = 60 + 120 * k;
        ctx.strokeStyle = P.hexToRgba(C.gold, (0.12 + 0.3 * k) * (0.6 + 0.4 * Math.sin(t * 24)));
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(rig.mx, rig.my); ctx.lineTo(rig.mx + Math.cos(a) * len, rig.my + Math.sin(a) * len); ctx.stroke();
      }
      ctx.restore();
    }

    // линия очереди Дона
    if (e.type === 'don' && e.bossState === 'burst') {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = P.hexToRgba(C.red, 0.3 + 0.15 * Math.sin(t * 30));
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 6]);
      ctx.lineDashOffset = -t * 90;
      ctx.beginPath(); ctx.moveTo(rig.mx, rig.my); ctx.lineTo(rig.mx + Math.cos(e.aimAngle) * 380, rig.my + Math.sin(e.aimAngle) * 380); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // вспышка выстрела
    if (e.flash > 0) {
      let fs = 5, col = '#ff5b4d', k = clamp(e.flash / 0.06, 0, 1);
      if (e.type === 'brute') { fs = 8; col = '#ffb45e'; k = clamp(e.flash / 0.09, 0, 1); }
      else if (e.type === 'sniper') { fs = 10; col = '#ff4d5c'; k = clamp(e.flash / 0.1, 0, 1); }
      else if (e.type === 'mafia') { fs = e.heavy ? 9 : 5; col = e.heavy ? '#ff2e3f' : '#ff5b4d'; k = clamp(e.flash / 0.08, 0, 1); }
      else if (e.type === 'vor') { fs = 11; col = '#ffb45e'; k = clamp(e.flash / 0.1, 0, 1); }
      else if (e.type === 'don') { fs = 9; col = '#ff5b4d'; k = clamp(e.flash / 0.07, 0, 1); }
      drawMuzzle(ctx, rig.mx, rig.my, e.aimAngle, fs, col, k);
    }

    // полоска здоровья обычных врагов
    if (!boss && e.active && e.hp < e.maxHp) {
      const bw = Math.max(24, e.w + 10);
      const bx = Math.round(e.x - bw / 2), by = Math.round(e.y - e.h - 13 - (e.def.flying ? 8 : 0));
      const fr = clamp(e.hp / e.maxHp, 0, 1);
      P.rect(ctx, bx - 1, by - 1, bw + 2, 5, 'rgba(4,7,13,0.8)');
      P.rect(ctx, bx, by, bw, 3, '#40161d');
      P.rect(ctx, bx, by, Math.max(1, Math.round(bw * fr)), 3, fr > 0.5 ? '#ff5b5b' : '#ff8a2b');
      P.rect(ctx, bx, by, Math.max(1, Math.round(bw * fr)), 1, 'rgba(255,255,255,0.35)');
    }
  }

  /* ================== ИГРОК ================== */
  function drawPlayer(ctx) {
    const p = G.player;
    if (!p) return;
    const t = G.time, dead = p.dead;

    // шлейф рывка
    if (p.trail && p.trail.length) {
      for (let i = 0; i < p.trail.length; i++) {
        const g = p.trail[i];
        if (g.x < G.camX - 60 || g.x > G.camX + W + 60) continue;
        const k = clamp(g.life / (g.max || 0.2), 0, 1);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.4 * k;
        S.hero(ctx, { x: g.x, y: g.y, facing: g.facing, onGround: g.onGround, phase: g.phase, moving: g.moving, weapon: g.weapon, aimAngle: g.aimAngle, reload: 0 });
        ctx.restore();
      }
    }

    const rig = P.heroRig(p);
    const reloading = p.reloadT > 0;
    const o = {
      x: p.x, y: p.y, facing: p.facing, onGround: p.onGround, phase: p.phase, moving: p.moving,
      weapon: p.weapon, aimAngle: p.aimAngle,
      reload: reloading ? clamp(1 - p.reloadT / (p.reloadTotal || 1), 0.001, 1) : 0
    };

    if (p.dashT > 0) P.glow(ctx, p.x, p.y - 22, 44, C.cyan, 0.26);

    let alpha = 1;
    if (dead) alpha = clamp(1 - p.deathT * 0.5, 0, 1);
    else if (p.invuln > 0 && p.dashT <= 0) alpha = Math.sin(t * 46) > -0.25 ? 1 : 0.45;

    ctx.save();
    ctx.globalAlpha = alpha;
    if (dead) {
      const dy = Math.min(1, p.deathT * 3.2);
      ctx.translate(p.x, p.y); ctx.rotate(dy * p.facing * 1.12); ctx.translate(-p.x, -p.y);
    }
    S.hero(ctx, o);
    ctx.restore();

    // отдача/вспышка выстрела
    if (p.flash > 0 && !dead) {
      const w = WP[p.weapon];
      drawMuzzle(ctx, rig.mx, rig.my, p.aimAngle, p.flashSize || w.flash || 6, w.color, clamp(p.flash / 0.065, 0, 1));
    }

    // перезарядка над головой
    if (reloading && !dead) {
      const bob = P.heroBob(p);
      const bw = 28, bx = Math.round(p.x - bw / 2), by = Math.round(p.y - bob - 58);
      const k = clamp(1 - p.reloadT / (p.reloadTotal || 1), 0, 1);
      P.rect(ctx, bx - 1, by - 1, bw + 2, 5, 'rgba(4,7,13,0.82)');
      P.rect(ctx, bx, by, bw, 3, '#1c2a3c');
      P.rect(ctx, bx, by, Math.max(1, Math.round(bw * k)), 3, C.cyan);
      P.rect(ctx, bx, by, Math.max(1, Math.round(bw * k)), 1, 'rgba(255,255,255,0.45)');
    }

    // короткая линия прицеливания
    if (!dead && G.state === 'playing') {
      const len = 44 + 8 * Math.sin(t * 5);
      const ca = Math.cos(p.aimAngle), sa = Math.sin(p.aimAngle);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = P.hexToRgba(C.cyan, 0.24);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(rig.mx + ca * 14, rig.my + sa * 14);
      ctx.lineTo(rig.mx + ca * len, rig.my + sa * len);
      ctx.stroke();
      ctx.restore();
    }
  }

  /* ================== ПУЛИ ================== */
  function drawBullets(ctx) {
    const arr = G.bullets, cam = G.camX;
    if (!arr.length) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < arr.length; i++) {
      const b = arr[i];
      if (b.fizzle) continue;
      if (b.x < cam - 50 || b.x > cam + W + 50) continue;
      const col = b.color || '#ffd27a', core = b.core || '#ffffff';
      if (b.kind === 'mortar') {
        const tx = b.x - b.vx * 0.055, ty = b.y - b.vy * 0.055;
        ctx.strokeStyle = P.hexToRgba(col, 0.5); ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(b.x, b.y); ctx.stroke();
        P.glow(ctx, b.x, b.y, 22, col, 0.55);
        P.circle(ctx, b.x, b.y, 3.4, col);
        P.circle(ctx, b.x, b.y, 1.8, '#fff6da');
        continue;
      }
      if (b.shape === 'long') {
        const sp = Math.hypot(b.vx, b.vy) || 1;
        const L = b.owner === 'player' ? 48 : 70;
        const tx = b.x - b.vx / sp * L, ty = b.y - b.vy / sp * L;
        P.glow(ctx, b.x, b.y, 13, col, 0.5);
        ctx.strokeStyle = P.hexToRgba(col, 0.5); ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(b.x, b.y); ctx.stroke();
        ctx.strokeStyle = P.hexToRgba(core, 0.95); ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(tx + (b.x - tx) * 0.4, ty + (b.y - ty) * 0.4); ctx.lineTo(b.x, b.y); ctx.stroke();
        continue;
      }
      if (b.shape === 'orb' || b.kind === 'orb') {
        const tx = b.x - b.vx * 0.05, ty = b.y - b.vy * 0.05;
        ctx.strokeStyle = P.hexToRgba(col, 0.45); ctx.lineWidth = 4; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(b.x, b.y); ctx.stroke();
        ctx.lineCap = 'butt';
        P.glow(ctx, b.x, b.y, (b.size || 4) * 7, col, 0.6);
        P.circle(ctx, b.x, b.y, (b.size || 4) * 1.05, col);
        P.circle(ctx, b.x, b.y, (b.size || 4) * 0.6, core);
        P.circle(ctx, b.x, b.y, Math.max(1, (b.size || 4) * 0.3), '#ffffff');
        continue;
      }
      const sz = b.size || 2;
      const tx = b.x - b.vx * 0.02, ty = b.y - b.vy * 0.02;
      P.glow(ctx, b.x, b.y, 6 + sz * 1.6, col, 0.4);
      ctx.lineCap = 'round';
      ctx.strokeStyle = P.hexToRgba(col, 0.85);
      ctx.lineWidth = sz;
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(b.x, b.y); ctx.stroke();
      ctx.strokeStyle = P.hexToRgba(core, 0.95);
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(b.x - b.vx * 0.007, b.y - b.vy * 0.007); ctx.lineTo(b.x, b.y); ctx.stroke();
      ctx.lineCap = 'butt';
    }
    ctx.restore();
  }

  /* ================== ЧАСТИЦЫ ================== */
  function drawParticles(ctx) {
    const arr = G.particles, cam = G.camX;
    if (!arr.length) return;

    // обычный слой: дым, гильзы, цифры урона
    for (let i = 0; i < arr.length; i++) {
      const p = arr[i];
      if (p.x < cam - 70 || p.x > cam + W + 70) continue;
      if (p.kind === 'smoke') {
        const k = clamp(p.life / p.maxLife, 0, 1);
        ctx.save();
        ctx.globalAlpha = Math.min(1, (p.alpha || 0.3) * (0.3 + 0.7 * k));
        ctx.fillStyle = p.color || '#b8c8da';
        ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(1, p.size), 0, TAU); ctx.fill();
        ctx.restore();
      } else if (p.kind === 'casing') {
        const a = clamp(p.life / 0.35, 0, 1);
        ctx.save();
        ctx.globalAlpha = a;
        ctx.translate(p.x, p.y); ctx.rotate(p.rot || 0);
        ctx.fillStyle = p.color || '#e0b04a';
        ctx.fillRect(-2, -1, 4, 2);
        ctx.fillStyle = 'rgba(255,255,255,0.55)';
        ctx.fillRect(-1, -1, 2, 1);
        ctx.restore();
      } else if (p.kind === 'text') {
        const a = clamp(p.life / 0.3, 0, 1);
        P.text(ctx, p.text, p.x, p.y, { size: p.size || 8, color: p.color || '#ffffff', align: 'center', alpha: a });
      }
    }

    // аддитивный слой: искры, кольца, вспышки
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < arr.length; i++) {
      const p = arr[i], km = p.maxLife || 1;
      if (p.x < cam - 80 || p.x > cam + W + 80) continue;
      if (p.kind === 'spark') {
        const k = clamp(p.life / km, 0, 1);
        const col = p.color || '#ffffff';
        const vx = p.vx || 0, vy = p.vy || 0;
        ctx.strokeStyle = P.hexToRgba(col, Math.min(1, 0.95 * k));
        ctx.lineWidth = Math.max(1, (p.size || 2) * 0.75 * (0.4 + 0.6 * k));
        ctx.beginPath();
        ctx.moveTo(p.x - vx * 0.02, p.y - vy * 0.02);
        ctx.lineTo(p.x + vx * 0.003, p.y + vy * 0.003);
        ctx.stroke();
        if (p.glow) P.glow(ctx, p.x, p.y, 5 + (p.size || 2) * 2, col, 0.3 * k);
      } else if (p.kind === 'ring') {
        const k = clamp(p.life / km, 0, 1), prog = 1 - k;
        const r = Math.max(1, (p.radius || 20) * (0.3 + 0.7 * prog));
        ctx.strokeStyle = P.hexToRgba(p.color || '#ffffff', k * 0.9);
        ctx.lineWidth = Math.max(1, (p.size || 2) * (0.35 + 0.65 * k));
        ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.stroke();
      } else if (p.kind === 'flash') {
        const k = clamp(p.life / km, 0, 1);
        P.glow(ctx, p.x, p.y, (p.r || 20) * (0.65 + 0.35 * k), p.color || '#ffffff', 0.68 * k);
        const g = clamp(k * 1.4 - 0.4, 0, 1);
        if (g > 0) {
          ctx.fillStyle = P.hexToRgba('#ffffff', 0.45 * g);
          ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(1, (p.r || 20) * 0.3 * k), 0, TAU); ctx.fill();
        }
      }
    }
    ctx.restore();
  }

    /* ================== HUD ================== */
  const hud = { dt: 0, lastTime: null, player: null, bossKey: '', bossGhost: 1, hpGhost: 100 };

  function drawBar(ctx, x, y, w, h, frac, col, bg) {
    P.rect(ctx, x - 1, y - 1, w + 2, h + 2, 'rgba(4,7,13,0.86)');
    P.rect(ctx, x, y, w, h, bg || '#18222f');
    const fw = Math.round(Math.max(0, Math.min(1, frac)) * w);
    if (fw > 0) {
      P.rect(ctx, x, y, fw, h, col);
      P.rect(ctx, x, y, fw, Math.max(1, Math.floor(h / 3)), 'rgba(255,255,255,0.26)');
      P.rect(ctx, x, y + h - 1, fw, 1, 'rgba(0,0,0,0.3)');
    }
  }

  function drawSubtitleBox(ctx, text, color, baseY, size, maxW, alpha) {
    const lines = wrapLines(ctx, text, maxW, size);
    if (!lines.length) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = '700 ' + size + 'px "Courier New", monospace';
    let mw = 0;
    for (let i = 0; i < lines.length; i++) mw = Math.max(mw, ctx.measureText(lines[i]).width);
    const w = Math.min(W - 16, Math.ceil(mw) + 22), h = lines.length * (size + 3) + 8;
    const x = Math.round((W - w) / 2), y = Math.round(baseY - h + 3);
    P.rect(ctx, x, y, w, h, 'rgba(4,7,13,0.8)');
    P.rect(ctx, x, y, 2, h, color);
    P.rect(ctx, x, y, w, 1, P.hexToRgba(color, 0.4));
    for (let i = 0; i < lines.length; i++) {
      P.text(ctx, lines[i], W / 2, y + 11 + i * (size + 3), { size, color: '#eaf2fb', align: 'center' });
    }
    ctx.restore();
  }

  function drawTopLeft(ctx, p, dt) {
    const L = G.level, accent = (G.theme && G.theme.accent) || C.cyan;
    // сброс при смене игрока/уровня
    if (hud.player !== p) { hud.player = p; hud.hpGhost = p.hp; hud.bossKey = ''; hud.bossGhost = 1; }
    hud.hpGhost = Math.max(p.hp, hud.hpGhost - dt * 26);
    if (hud.hpGhost < p.hp) hud.hpGhost = p.hp;

    // панель
    P.rect(ctx, 8, 8, 198, 70, 'rgba(5,9,16,0.94)');
    P.rect(ctx, 8, 8, 198, 1, P.hexToRgba(accent, 0.55));
    P.rect(ctx, 8, 8, 2, 70, accent);

    // портрет
    P.rect(ctx, 14, 11, 38, 41, P.hexToRgba(accent, 0.5));
    P.rect(ctx, 15, 12, 36, 39, '#0a1019');
    P.rect(ctx, 15, 12, 36, 2, '#1c2a3e');
    S.heroIcon(ctx, 19, 10, 2);

    // имя и здоровье
    P.text(ctx, 'ДЕСАНТНИК', 60, 21, { size: 8, color: '#9fb4cc' });
    const hf = clamp(p.hp / p.maxHp, 0, 1);
    const hpCol = hf > 0.55 ? '#5fe08b' : hf > 0.28 ? C.gold : C.red;
    const hpPulse = hf <= 0.28 ? (0.55 + 0.45 * Math.abs(Math.sin(G.time * 6))) : 1;
    P.text(ctx, Math.max(0, Math.ceil(p.hp)) + ' / ' + p.maxHp, 200, 21, { size: 8, color: hf <= 0.28 ? P.hexToRgba(C.red, hpPulse) : '#e8f1fa', align: 'right' });
    // фантомный след урона + полоса
    P.rect(ctx, 59, 24, 142, 11, 'rgba(4,7,13,0.86)');
    P.rect(ctx, 60, 25, 140, 9, '#1a2433');
    const gw = Math.round(140 * clamp(hud.hpGhost / p.maxHp, 0, 1));
    if (gw > 0) P.rect(ctx, 60, 25, gw, 9, '#ffd9a0');
    const hw = Math.round(140 * hf);
    if (hw > 0) {
      P.rect(ctx, 60, 25, hw, 9, hpCol);
      P.rect(ctx, 60, 25, hw, 3, 'rgba(255,255,255,0.28)');
      P.rect(ctx, 60, 32, hw, 1, 'rgba(0,0,0,0.3)');
    }
    // насечки каждые 25 HP
    for (let i = 1; i < 4; i++) P.rect(ctx, 60 + i * 35, 25, 1, 9, 'rgba(4,7,13,0.55)');
    if (hf <= 0.28) { ctx.save(); ctx.globalAlpha = 0.25 * hpPulse; P.rect(ctx, 60, 25, hw, 9, '#ffffff'); ctx.restore(); }

    // слоты оружия
    const order = CC.WEAPON_ORDER;
    for (let i = 0; i < order.length; i++) {
      const id = order[i], st = p.weapons[id], w = WP[id];
      const bx = 60 + i * 26, by = 40, sw = 23, sh = 13;
      const cur = p.weapon === id, owned = !!st.owned;
      const border = cur ? accent : (owned ? '#31425b' : '#1b2534');
      const bg = cur ? '#17344c' : (owned ? '#111b29' : '#0b1017');
      P.rect(ctx, bx - 1, by - 1, sw + 2, sh + 2, border);
      P.rect(ctx, bx, by, sw, sh, bg);
      P.text(ctx, String(i + 1), bx + Math.floor(sw / 2), by + 10, { size: 8, align: 'center', color: cur ? '#ffffff' : (owned ? '#8fa6c2' : '#33445a') });
      if (owned) P.rect(ctx, bx + 1, by + sh - 3, sw - 2, 2, cur ? w.color : P.hexToRgba(w.color, 0.55));
      if (cur) P.rect(ctx, bx, by, 3, 3, accent);
    }

    // текущее оружие и патроны
    const cw = WP[p.weapon], st = p.weapons[p.weapon];
    const reloading = p.reloadT > 0;
    P.text(ctx, cw.short, 60, 67, { size: 8, color: '#e8f1fa' });
    if (reloading) {
      P.text(ctx, 'ПЕРЕЗАРЯДКА', 200, 67, { size: 8, color: C.cyan, align: 'right' });
      drawBar(ctx, 60, 71, 140, 3, 1 - p.reloadT / (p.reloadTotal || 1), C.cyan, '#12202e');
    } else {
      const low = st.mag <= 0;
      const res = st.reserve === Infinity ? '∞' : String(st.reserve);
      P.text(ctx, st.mag + ' / ' + res, 200, 67, { size: 9, color: low ? C.red : '#ffd98a', align: 'right' });
    }
  }

  function drawTopRight(ctx, p, dt) {
    const accent = (G.theme && G.theme.accent) || C.cyan;
    const L = G.level;
    const px = 470, py = 8, pw = 162, ph = 60;
    P.rect(ctx, px, py, pw, ph, 'rgba(5,9,16,0.94)');
    P.rect(ctx, px, py, pw, 1, P.hexToRgba(accent, 0.55));
    P.rect(ctx, px + pw - 2, py, 2, ph, accent);
    const rx = px + pw - 6;

    // очки
    P.text(ctx, 'ОЧКИ', px + 6, 21, { size: 8, color: '#7890ab' });
    P.text(ctx, fmt(G.score), rx, 22, { size: 12, color: C.gold, align: 'right' });

    // серия / убийства
    if (G.combo >= 2) {
      P.text(ctx, 'СЕРИЯ ×' + G.combo + '  МНОЖ ×' + G.comboMult.toFixed(2), rx, 36, { size: 8, color: '#9ff7ff', align: 'right' });
      const k = clamp(G.comboTimer / 3.4, 0, 1);
      P.rect(ctx, px + 6, 39, pw - 12, 3, '#12202e');
      P.rect(ctx, px + 6, 39, Math.round((pw - 12) * k), 3, C.cyan);
    } else {
      let kills = G.runStats ? G.runStats.kills : 0;
      P.text(ctx, 'УНИЧТОЖЕНО: ' + kills, rx, 36, { size: 8, color: '#9fb4cc', align: 'right' });
    }

    // цель и время
    const left = CC.api.aliveRequired ? CC.api.aliveRequired() : 0;
    P.text(ctx, 'ЦЕЛЬ: ' + (left > 0 ? 'ВРАГОВ ' + left : 'К ВОРОТАМ'), px + 6, 52, { size: 8, color: left > 0 ? '#ff9a8a' : '#7dffb0' });
    P.text(ctx, fmtTime(G.runStats ? G.runStats.time : 0), rx, 52, { size: 8, color: '#cfe0f2', align: 'right' });

    // район
    P.text(ctx, 'РАЙОН ' + L.num + ' · ' + L.title, rx, 63, { size: 7, color: P.hexToRgba(accent, 0.9), align: 'right' });
  }

  function drawBossBar(ctx, dt, t) {
    const b = G.boss;
    if (!b || !b.active || b.dead) return;
    const key = b.type + ':' + b.id;
    if (hud.bossKey !== key) { hud.bossKey = key; hud.bossGhost = 1; }
    const fr = clamp(b.hp / b.maxHp, 0, 1);
    hud.bossGhost = Math.max(fr, hud.bossGhost - dt * 0.16);
    const bc = b.type === 'don' ? C.red : C.gold;
    // панель босса ровно между левой (8..206) и правой (470..632) панелями HUD
    const bx = 214, bw = 244;
    P.rect(ctx, bx - 8, 6, bw + 16, 36, 'rgba(5,8,14,0.92)');
    P.rect(ctx, bx - 8, 6, bw + 16, 1, P.hexToRgba(bc, 0.65));
    P.rect(ctx, bx - 8, 6, 2, 36, bc);
    P.rect(ctx, bx + bw + 6, 6, 2, 36, bc);
    P.text(ctx, b.name, bx, 18, { size: 8, color: '#f4f8fd' });
    if (b.type === 'don') {
      const phTxt = b.bossState === 'transition' ? 'СМЕНА ФАЗЫ' : 'ФАЗА ' + (Math.min(2, b.phase) + 1) + ' / 3';
      P.text(ctx, phTxt, bx + bw, 18, { size: 8, color: bc, align: 'right' });
    } else {
      P.text(ctx, b.phase >= 1 ? 'ЯРОСТЬ' : 'БОСС', bx + bw, 18, { size: 8, color: bc, align: 'right' });
    }
    P.rect(ctx, bx - 1, 23, bw + 2, 12, 'rgba(4,7,13,0.9)');
    P.rect(ctx, bx, 24, bw, 10, '#1e1218');
    const gw = Math.round(bw * clamp(hud.bossGhost, 0, 1));
    if (gw > 0) P.rect(ctx, bx, 24, gw, 10, '#f0cfa8');
    const fw = Math.round(bw * fr);
    if (fw > 0) {
      P.rect(ctx, bx, 24, fw, 10, bc);
      P.rect(ctx, bx, 24, fw, 3, 'rgba(255,255,255,0.32)');
      P.rect(ctx, bx, 32, fw, 2, 'rgba(0,0,0,0.28)');
    }
    if (b.type === 'don') {
      P.rect(ctx, bx + Math.round(bw * 0.34), 24, 1, 10, 'rgba(0,0,0,0.6)');
      P.rect(ctx, bx + Math.round(bw * 0.67), 24, 1, 10, 'rgba(0,0,0,0.6)');
    }
    if (b.bossState === 'transition') {
      ctx.save(); ctx.globalAlpha = 0.35 + 0.3 * Math.sin(t * 30); P.rect(ctx, bx, 24, bw, 10, '#ffffff'); ctx.restore();
    }
  }

  function drawToast(ctx, t) {
    const ts = G.toast;
    if (!ts) return;
    const max = ts.max || 2.2, rem = ts.t;
    const a = Math.min(clamp((max - rem) / 0.2, 0, 1), clamp(rem / 0.35, 0, 1), 1);
    if (a <= 0) return;
    const y = G.boss ? 58 : 26;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.font = '700 9px "Courier New", monospace';
    const tw = ctx.measureText(ts.text).width + 10;
    if (tw > W - 24) {
      // слишком длинный тост — переносим в две строки
      drawSubtitleBox(ctx, ts.text, ts.color || C.gold, y + 22, 9, W - 60, 1);
    } else {
      P.label(ctx, ts.text, 320, y, ts.color || C.gold, 9);
    }
    ctx.restore();
  }

  function drawControlHint(ctx, t) {
    const dur = G.levelIndex === 0 ? 9 : 5;
    if (G.levelTime > dur) return;
    const a = Math.min(clamp(G.levelTime / 0.5, 0, 1), clamp((dur - G.levelTime) / 0.9, 0, 1), 1);
    if (a <= 0) return;
    ctx.save();
    ctx.globalAlpha = a;
    if (G.touch.active) {
      P.text(ctx, 'ЛЕВЫЙ СТИК — ХОД · ПРАВЫЙ СТИК — ПРИЦЕЛ И ОГОНЬ', 320, H - 17, { size: 7, color: '#a9c0d8', align: 'center' });
      P.text(ctx, 'КНОПКИ: ПРЫЖОК · РЫВОК · СМЕНА ОРУЖИЯ · ПАУЗА', 320, H - 7, { size: 7, color: '#7f9ab6', align: 'center' });
    } else {
      P.text(ctx, 'A/D — ХОД · ПРОБЕЛ — ПРЫЖОК · SHIFT — РЫВОК · ЛКМ — ОГОНЬ · R — ПЕРЕЗАРЯДКА', 320, H - 17, { size: 7, color: '#a9c0d8', align: 'center' });
      P.text(ctx, '1–5 / Q / E — ОРУЖИЕ · P — ПАУЗА · M — ЗВУК', 320, H - 7, { size: 7, color: '#7f9ab6', align: 'center' });
    }
    ctx.restore();
  }

  function drawReticle(ctx) {
    const p = G.player;
    if (!p || p.dead) return;
    let rx = 0, ry = 0;
    if (!G.touch.active && G.mouse.seen) {
      rx = G.mouse.x; ry = G.mouse.y;
    } else if (G.touch.active) {
      const cam = clamp(G.camX + (G.camShakeX || 0), 0, Math.max(0, G.level.length - W));
      const dist = 92;
      rx = p.x + Math.cos(p.aimAngle) * dist - cam;
      ry = (p.y - 26) + Math.sin(p.aimAngle) * dist;
    } else return;
    rx = clamp(rx, 8, W - 8); ry = clamp(ry, 8, H - 8);
    const hm = G.hitMarker > 0;
    const col = hm ? '#ff6b6b' : (p.reloadT > 0 ? '#8fa1b8' : C.cyan);
    const r = 7 + (hm ? 3 : 0), len = 5;
    ctx.save();
    // тень
    ctx.strokeStyle = 'rgba(0,0,0,0.7)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(rx - r - len, ry); ctx.lineTo(rx - r, ry);
    ctx.moveTo(rx + r, ry); ctx.lineTo(rx + r + len, ry);
    ctx.moveTo(rx, ry - r - len); ctx.lineTo(rx, ry - r);
    ctx.moveTo(rx, ry + r); ctx.lineTo(rx, ry + r + len);
    ctx.stroke();
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(rx - r - len, ry); ctx.lineTo(rx - r, ry);
    ctx.moveTo(rx + r, ry); ctx.lineTo(rx + r + len, ry);
    ctx.moveTo(rx, ry - r - len); ctx.lineTo(rx, ry - r);
    ctx.moveTo(rx, ry + r); ctx.lineTo(rx, ry + r + len);
    ctx.stroke();
    P.rect(ctx, rx - 1, ry - 1, 2, 2, '#ffffff');
    if (hm) {
      const k = clamp(G.hitMarker / 0.18, 0, 1);
      ctx.save();
      ctx.translate(rx, ry); ctx.rotate(Math.PI / 4);
      ctx.strokeStyle = P.hexToRgba('#ff5b5b', 0.55 + 0.45 * k);
      ctx.lineWidth = 2;
      const q = 5 + 4 * k;
      ctx.beginPath();
      ctx.moveTo(-q, -q); ctx.lineTo(-q + 4, -q + 4);
      ctx.moveTo(q, -q); ctx.lineTo(q - 4, -q + 4);
      ctx.moveTo(-q, q); ctx.lineTo(-q + 4, q - 4);
      ctx.moveTo(q, q); ctx.lineTo(q - 4, q - 4);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawHud(ctx, t) {
    const p = G.player;
    if (!p) return;
    drawTopLeft(ctx, p, hud.dt);
    drawTopRight(ctx, p, hud.dt);
    drawBossBar(ctx, hud.dt, t);
    drawToast(ctx, t);
    drawControlHint(ctx, t);
    // радиопереговоры
    const sub = G.subtitle;
    if (sub) {
      const a = Math.min(clamp((sub.max - sub.t) / 0.25, 0, 1), clamp(sub.t / 0.4, 0, 1), 1);
      drawSubtitleBox(ctx, sub.text, C.cyan, H - 36, 8, 560, a);
    }
  }

  function drawStageClear(ctx) {
    const k = clamp(G.stateTime / 0.35, 0, 1);
    ctx.fillStyle = 'rgba(3,5,11,' + (0.45 * k).toFixed(3) + ')';
    ctx.fillRect(0, 0, W, H);
    const cy = 150 + (1 - k) * 16;
    ctx.save();
    ctx.globalAlpha = k;
    P.rect(ctx, 132, cy - 48, 376, 108, 'rgba(5,9,16,0.92)');
    P.rect(ctx, 132, cy - 48, 376, 2, C.cyan);
    P.rect(ctx, 132, cy - 48, 2, 108, C.cyan);
    P.rect(ctx, 506, cy - 48, 2, 108, C.cyan);
    P.rect(ctx, 132, cy + 58, 376, 2, P.hexToRgba(C.cyan, 0.4));
    P.text(ctx, 'РАЙОН ЗАЧИЩЕН', 320, cy - 18, { size: 19, color: '#eef6ff', align: 'center', weight: 700 });
    P.text(ctx, (G.level ? '«' + G.level.title + '»' : '') + ' — ВЫХОД ОТКРЫТ', 320, cy + 3, { size: 9, color: C.cyan, align: 'center' });
    P.text(ctx, 'БОНУС ЗА ЗАЧИСТКУ: +' + (G.scoreBonus || 500), 320, cy + 22, { size: 10, color: C.gold, align: 'center' });
    P.text(ctx, 'ОЧКИ: ' + fmt(G.score) + '   ВРЕМЯ: ' + fmtTime(G.runStats ? G.runStats.time : 0), 320, cy + 41, { size: 8, color: '#9fb4cc', align: 'center' });
    const nx = G.levelIndex + 1;
    const nt = CC.LEVELS[nx] ? CC.LEVELS[nx].title : '';
    P.text(ctx, nt ? 'ДАЛЬШЕ: ' + nt : '', 320, cy + 55, { size: 8, color: '#ffb45e', align: 'center' });
    ctx.restore();
  }

  /* ================== КАДР ================== */
  R.frame = function (ctx) {
    ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    const now = G.time;
    hud.dt = Math.min(0.1, Math.max(0, now - (hud.lastTime == null ? now : hud.lastTime)));
    hud.lastTime = now;
    const st = G.state;
    if (st === 'title' || !G.player || !G.level) { drawTitle(ctx); return; }
    drawWorld(ctx);
    if (st === 'playing' || st === 'paused' || st === 'stageclear') {
      drawHud(ctx, now);
      if (st === 'playing') drawReticle(ctx);
      if (st === 'stageclear') drawStageClear(ctx);
    }
  };
})(window.CC = window.CC || {});

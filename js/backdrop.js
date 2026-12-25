/* CYBER CITY: RUSSIA 2026 — параллакс-фоны, снег, земля, платформы, ворота */
(function (CC) {
  'use strict';
  const P = CC.Px, C = CC.PALETTE, W = 640, H = 360;
  const B = CC.Backdrop = {};

  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  const R = (r, a, b) => a + r() * (b - a);
  const RI = (r, a, b) => Math.floor(R(r, a, b + 1));
  const pick = (r, arr) => arr[Math.floor(r() * arr.length)];

  /* ================== ПОСТРОЕНИЕ СЛОЯ ================== */
  function buildFar(theme, length, r) {
    const p = 0.14, total = length * p + W + 200, items = [];
    let x = -40;
    while (x < total) {
      const w = RI(r, 36, 98), h = RI(r, 46, 138);
      const b = { x: Math.round(x), w, h, baseY: 294, color: theme.farColor, kind: 'block', wins: [], deco: RI(r, 0, 3) };
      if (r() < 0.17) {
        b.kind = 'tower'; b.w = RI(r, 30, 44); b.h = RI(r, 100, 172);
        if (theme.id === 'factory') b.kind = 'stack';
      }
      const cols = Math.floor((b.w - 6) / 8), rows = Math.floor((b.h - 12) / 10);
      const prob = b.kind === 'tower' || b.kind === 'stack' ? 0.22 : 0.13;
      for (let cy = 0; cy < rows; cy++) {
        for (let cx = 0; cx < cols; cx++) {
          if (r() < prob) {
            b.wins.push({ dx: 4 + cx * 8, dy: 8 + cy * 10, l: r() < 0.28 ? 3 : (r() < 0.5 ? 1 : 2), cw: 2, ch: 3 });
          }
        }
      }
      items.push(b);
      x += b.w + RI(r, 2, 16);
    }
    return { p, items };
  }

  function buildMid(theme, length, r) {
    const p = 0.36, total = length * p + W + 240, items = [], signs = [];
    const palette = theme.midColors;
    let x = -70, count = 0;
    while (x < total) {
      const w = RI(r, 86, 148), h = RI(r, 98, 188);
      const b = {
        x: Math.round(x), w, h, baseY: 307, color: pick(r, palette),
        wins: [], seams: [], deco: RI(r, 0, 3), pipes: r() < 0.3, type: theme.id === 'factory' && r() < 0.4 ? 'factory' : 'panel'
      };
      // окна
      const cellW = 11, cellH = 12, cols = Math.floor((w - 14) / cellW), rows = Math.floor((h - 22) / cellH);
      const gapX = Math.floor((w - cols * cellW) / 2) + 2;
      for (let cy = 0; cy < rows; cy++) {
        for (let cx = 0; cx < cols; cx++) {
          const roll = r();
          let l = 0;
          if (roll < 0.24) l = 1; else if (roll < 0.32) l = 2; else if (roll < 0.37) l = 3;
          const win = { dx: gapX + cx * cellW, dy: 12 + cy * cellH, l, flicker: l > 0 && r() < 0.12 };
          b.wins.push(win);
          if (cy % 2 === 1 && cx % 3 === 0 && r() < 0.35) b.wins.push({ dx: win.dx, dy: win.dy + 6, l: -1, balcony: true });
        }
      }
      for (let sx = 14; sx < w - 6; sx += RI(r, 18, 26)) b.seams.push(sx);
      // вывеска
      if (r() < 0.78 && theme.signs.length) {
        const vertical = r() < 0.32;
        let text = pick(r, theme.signs);
        if (vertical) {
          const short = theme.signs.filter(s => s.length <= 6 && s.indexOf(' ') === -1);
          text = pick(r, short.length ? short : theme.signs);
        }
        const color = pick(r, theme.signColors);
        const size = RI(r, 8, 10);
        const chars = text.length;
        const sw = vertical ? size + 10 : chars * Math.ceil(size * 0.62) + 12;
        const sh = vertical ? chars * (size + 3) + 9 : size + 8;
        const sx = Math.round(R(r, 6, Math.max(7, w - sw - 4)));
        const sy = Math.round(-h + R(r, 10, Math.min(64, h * 0.5)));
        const s = { text, color, size, vertical, x: b.x + sx, y: b.baseY + sy, w: sw, h: sh, blink: r() < 0.22, layer: p };
        if (!vertical) s.charW = Math.ceil(size * 0.62);
        signs.push(s);
      }
      items.push(b);
      x += w + RI(r, 6, 30);
      count++;
    }
    let landmark = null;
    if (theme.id === 'center') landmark = { kind: 'kremlin', x: 558, baseY: 307 };
    else if (theme.id === 'factory') landmark = { kind: 'stack', x: 680, baseY: 307 };
    else if (theme.id === 'courtyards') landmark = { kind: 'highrise', x: 536, baseY: 307 };
    else landmark = { kind: 'tv', x: 584, baseY: 307 };
    return { p, items, signs, landmark };
  }

  function buildNear(theme, length, r) {
    const p = 0.62, total = length * p + W + 240, items = [];
    let x = -30;
    const id = theme.id;
    const pools = {
      courtyards: ['fence', 'tree', 'lamp', 'pipe', 'fence', 'dumpster', 'garage', 'fence', 'lamp', 'tree'],
      streets: ['fence', 'lamp', 'pipe', 'kiosk', 'fence', 'lamp', 'dumpster', 'pipe', 'tree'],
      factory: ['fence', 'tank', 'pipe', 'lamp', 'barrier', 'fence', 'pipe', 'tank', 'lamp'],
      center: ['fence', 'lamp', 'tree', 'pipe', 'kiosk', 'fence', 'lamp', 'tree']
    }[id];
    while (x < total) {
      const kind = pick(r, pools);
      const it = { kind, x: Math.round(x), baseY: 306, seed: r(), flip: r() < 0.5 };
      if (kind === 'fence') { it.w = RI(r, 58, 86); it.h = RI(r, 28, 38); }
      else if (kind === 'lamp') { it.w = 12; it.h = RI(r, 98, 116); }
      else if (kind === 'pipe') { it.w = RI(r, 74, 124); it.y = RI(r, 238, 255); }
      else if (kind === 'tree') { it.w = 34; it.h = RI(r, 64, 88); }
      else if (kind === 'dumpster') { it.w = 40; it.h = 26; }
      else if (kind === 'garage') { it.w = 72; it.h = 52; }
      else if (kind === 'kiosk') { it.w = 64; it.h = 60; }
      else if (kind === 'tank') { it.w = 38; it.h = 70; }
      else if (kind === 'barrier') { it.w = 44; it.h = 18; }
      else { it.w = 50; it.h = 30; }
      items.push(it);
      x += it.w + RI(r, 28, 100);
    }
    return { p, items };
  }

  function buildGround(theme, length, r) {
    const clumps = [], cracks = [], glints = [], marks = [];
    for (let x = 4; x < length; x += RI(r, 14, 38)) clumps.push({ x, w: RI(r, 6, 22), h: RI(r, 1, 4) });
    for (let x = 20; x < length; x += RI(r, 40, 110)) cracks.push({ x, y: RI(r, 306, 342), w: RI(r, 8, 26), bend: RI(r, -2, 2) });
    for (let x = 10; x < length; x += RI(r, 10, 26)) glints.push({ x, y: RI(r, 298, 301), p: r() * 6.28 });
    for (let x = 20; x < length; x += 64) marks.push({ x, w: RI(r, 22, 40), y: 330 });
    return { clumps, cracks, glints, marks };
  }

  B.build = function (themeId, length, seed) {
    const theme = CC.THEMES[themeId];
    const r = rng((seed || 1) * 7919 + 13);
    const stars = [];
    for (let i = 0; i < 74; i++) stars.push({ x: r() * W, y: r() * 150, s: r() < 0.2 ? 2 : 1, a: R(r, 0.25, 0.9), ph: r() * 6.28 });
    return {
      themeId, length,
      far: buildFar(theme, length, r),
      mid: buildMid(theme, length, r),
      near: buildNear(theme, length, r),
      ground: buildGround(theme, length, r),
      stars
    };
  };

  /* ================== НЕБО И ДАЛЬНИЕ СЛОИ ================== */
  function drawSky(ctx, bg, theme, camX, time) {
    const bands = theme.sky, n = bands.length, bh = Math.ceil(306 / n);
    for (let i = 0; i < n; i++) {
      ctx.fillStyle = bands[i];
      ctx.fillRect(0, i * bh, W, bh + 1);
    }
    // звёзды
    for (let i = 0; i < bg.stars.length; i++) {
      const s = bg.stars[i];
      const tw = 0.55 + 0.45 * Math.sin(time * 1.7 + s.ph);
      ctx.fillStyle = 'rgba(214,232,255,' + (s.a * tw * 0.7).toFixed(3) + ')';
      ctx.fillRect(Math.round(s.x), Math.round(s.y), s.s, s.s);
    }
    // луна с пиксельными кратерами
    const mx = 512 - camX * 0.012, my = 52;
    P.glow(ctx, mx, my, 62, '#9fc4ff', 0.2);
    ctx.fillStyle = '#d8e6f7';
    ctx.beginPath(); ctx.arc(mx, my, 19, 0, Math.PI * 2); ctx.fill();
    P.rect(ctx, mx - 9, my - 9, 8, 4, '#b9cde4');
    P.rect(ctx, mx + 3, my - 2, 9, 6, '#c5d7ec');
    P.rect(ctx, mx - 10, my + 4, 6, 5, '#c1d4ea');
    P.rect(ctx, mx + 5, my - 11, 5, 3, '#c9d9ed');
    // дымка у горизонта
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(320 - camX * 0.02, 292, 8, 320 - camX * 0.02, 292, 390);
    g.addColorStop(0, P.hexToRgba(theme.haze, 0.42));
    g.addColorStop(0.55, P.hexToRgba(theme.haze, 0.16));
    g.addColorStop(1, P.hexToRgba(theme.haze, 0));
    ctx.fillStyle = g;
    ctx.fillRect(0, 110, W, 240);
    ctx.restore();
  }

  function drawFar(ctx, bg, theme, camX, time) {
    const layer = bg.far, p = layer.p, ox = camX * p, col = theme.farColor;
    ctx.save();
    ctx.translate(-Math.round(ox), 0);
    for (let i = 0; i < layer.items.length; i++) {
      const b = layer.items[i];
      const sx = b.x - ox;
      if (sx > W + 30 || sx + b.w < -30) continue;
      const top = b.baseY - b.h;
      P.rect(ctx, b.x, top, b.w, b.h, col);
      P.rect(ctx, b.x, top, b.w, 2, 'rgba(205,225,245,0.16)');
      if (b.kind === 'block') {
        if (b.deco === 1 || b.deco === 3) { P.rect(ctx, b.x + b.w - 14, top - 12, 1, 12, col); P.rect(ctx, b.x + b.w - 16, top - 14, 5, 2, col); }
        if (b.deco >= 2) P.rect(ctx, b.x + 8, top - 5, 12, 5, col);
      } else if (b.kind === 'tower') {
        P.rect(ctx, b.x + Math.round(b.w / 2) - 1, top - 22, 2, 22, col);
        P.rect(ctx, b.x + Math.round(b.w / 2) - 5, top - 10, 10, 10, col);
        const on = 0.5 + 0.5 * Math.sin(time * 3 + i);
        P.glow(ctx, b.x + b.w / 2, top - 23, 10, theme.id === 'center' ? C.red : theme.accent, 0.35 * on + 0.1);
        P.rect(ctx, b.x + Math.round(b.w / 2) - 2, top - 24, 4, 3, theme.id === 'center' ? C.red : theme.accent);
      } else if (b.kind === 'stack') {
        P.rect(ctx, b.x - 2, top - 26, b.w + 4, 26, col);
        P.rect(ctx, b.x, top - 26, b.w, 2, '#3a1c12');
        for (let k = 0; k < 3; k++) {
          const yy = top - 34 - k * 13 - ((time * 5) % 13), xx = b.x + b.w / 2 + Math.sin(time * 0.9 + i + k) * 8;
          ctx.fillStyle = 'rgba(170,130,120,' + (0.09 - k * 0.02) + ')';
          ctx.beginPath(); ctx.arc(xx, yy, 6 + k * 4, 0, Math.PI * 2); ctx.fill();
        }
        P.rect(ctx, b.x, top - 20, b.w, 2, '#5a2a1b');
      }
      // окна
      const wcols = [null, theme.windowWarm, theme.windowWarm2, theme.windowCool];
      for (let k = 0; k < b.wins.length; k++) {
        const w = b.wins[k];
        if (!w.l) continue;
        ctx.fillStyle = P.hexToRgba(wcols[w.l], 0.78);
        ctx.fillRect(b.x + w.dx, top + w.dy, w.cw, w.ch);
      }
    }
    ctx.restore();
  }

  function drawLandmark(ctx, bg, theme, camX, time) {
    const lm = bg.mid.landmark;
    if (!lm) return;
    const p = bg.mid.p, x = Math.round(lm.x - camX * p), by = lm.baseY;
    if (x < -140 || x > W + 140) return;
    ctx.save();
    if (lm.kind === 'kremlin') {
      const body = '#181a33', body2 = '#22244a', hi = '#33366a', warm = theme.windowWarm;
      // нижний ярус
      P.rect(ctx, x - 44, by - 116, 88, 116, body);
      P.rect(ctx, x - 44, by - 116, 88, 3, 'rgba(220,235,250,0.55)');
      P.rect(ctx, x - 44, by - 118, 88, 3, '#dbe7f3');
      P.rect(ctx, x - 38, by - 70, 12, 70, body2);
      for (let i = 0; i < 5; i++) {
        P.rect(ctx, x - 22 + i * 18, by - 92, 6, 16, P.hexToRgba(warm, 0.85));
        P.rect(ctx, x - 22 + i * 18, by - 52, 6, 16, P.hexToRgba(warm, 0.6));
        P.rect(ctx, x - 22 + i * 18 - 2, by - 72, 10, 2, hi);
        P.rect(ctx, x - 22 + i * 18 - 2, by - 32, 10, 2, hi);
      }
      // средний ярус
      P.rect(ctx, x - 28, by - 168, 56, 54, body);
      P.rect(ctx, x - 28, by - 168, 56, 4, '#dbe7f3');
      P.rect(ctx, x - 4, by - 150, 8, 36, body2);
      for (let i = 0; i < 3; i++) {
        P.rect(ctx, x - 22 + i * 18, by - 148, 5, 14, P.hexToRgba(warm, 0.8));
        if (i !== 1) P.rect(ctx, x + 4 + i * 6, by - 122, 5, 8, P.hexToRgba(warm, 0.65));
      }
      // верхний ярус и шатёр
      P.rect(ctx, x - 17, by - 206, 34, 40, body2);
      P.rect(ctx, x - 17, by - 206, 34, 3, '#dbe7f3');
      for (let i = 0; i < 3; i++) P.rect(ctx, x - 11 + i * 9, by - 190, 4, 12, P.hexToRgba(warm, 0.85));
      P.poly(ctx, body, [[x - 19, by - 206], [x, by - 256], [x + 19, by - 206]]);
      P.poly(ctx, hi, [[x - 15, by - 206], [x, by - 246], [x - 2, by - 206]]);
      P.rect(ctx, x - 18, by - 208, 36, 3, '#dbe7f3');
      // шпиль и красная звезда
      P.rect(ctx, x - 1, by - 278, 2, 24, '#252a44');
      const pulse = 0.72 + 0.28 * Math.sin(time * 2.4);
      P.glow(ctx, x, by - 284, 28, C.red, 0.5 * pulse);
      P.star(ctx, x, by - 284, 9, C.red);
      P.star(ctx, x, by - 284, 4, '#ff9aa1');
      // часы
      P.rect(ctx, x - 5, by - 185, 10, 10, '#ffc233');
      P.rect(ctx, x - 4, by - 184, 8, 8, '#181a33');
      P.rect(ctx, x, by - 182, 1, 4, C.gold);
      P.rect(ctx, x, by - 179, 3, 1, C.gold);
      // снег
      P.snowDots(ctx, [[x - 34, by - 118], [x - 18, by - 119], [x + 2, by - 118], [x + 24, by - 118], [x - 20, by - 169], [x - 2, by - 170], [x + 14, by - 169], [x - 13, by - 208], [x + 8, by - 207], [x - 10, by - 232], [x + 6, by - 242]], '#eef6ff');
    } else if (lm.kind === 'stack') {
      P.rect(ctx, x - 16, by - 250, 32, 250, '#241416');
      P.rect(ctx, x - 16, by - 250, 8, 250, '#341b19');
      for (let i = 0; i < 10; i++) P.rect(ctx, x - 16, by - 26 - i * 24, 32, 2, '#4a2420');
      P.rect(ctx, x - 20, by - 252, 40, 6, '#1c0f11');
      P.rect(ctx, x - 22, by - 258, 44, 4, '#541f18');
      P.rect(ctx, x - 20, by - 260, 40, 2, '#dbe7f3');
      const on = 0.5 + 0.5 * Math.sin(time * 3.1);
      P.glow(ctx, x, by - 262, 18, C.red, 0.5 * on);
      P.rect(ctx, x - 3, by - 266, 6, 6, C.red);
      P.rect(ctx, x - 1, by - 264, 2, 2, '#ffd5d8');
      for (let k = 0; k < 6; k++) {
        const yy = by - 276 - k * 24 - ((time * 9) % 24), xx = x + Math.sin(time * 0.8 + k) * (8 + k * 3);
        ctx.fillStyle = 'rgba(150,110,100,' + (0.22 - k * 0.025) + ')';
        ctx.beginPath(); ctx.arc(xx, yy, 9 + k * 5, 0, Math.PI * 2); ctx.fill();
      }
      P.glow(ctx, x, by - 40, 160, C.orange, 0.1);
    } else if (lm.kind === 'highrise') {
      const bw = 82, bh = 238, top = by - bh;
      P.rect(ctx, x - bw / 2, top, bw, bh, '#141d2e');
      P.rect(ctx, x - bw / 2, top, 10, bh, '#1c283c');
      P.rect(ctx, x + bw / 2 - 8, top, 8, bh, '#0f1725');
      P.rect(ctx, x - bw / 2 - 3, top - 3, bw + 6, 5, '#dbe7f3');
      for (let ry = 0; ry < 14; ry++) {
        for (let cx = 0; cx < 6; cx++) {
          const wx = x - 34 + cx * 12, wy = top + 14 + ry * 16;
          const lit = ((ry * 7 + cx * 13 + 3) % 11) < 5;
          P.rect(ctx, wx, wy, 6, 7, lit ? (((ry + cx) % 4 === 0) ? theme.windowCool : theme.windowWarm) : '#0c1421');
          if (lit) P.rect(ctx, wx, wy, 6, 1, 'rgba(255,255,255,0.25)');
        }
        P.rect(ctx, x - 37, top + 23 + ry * 16, 74, 1, '#0d1522');
      }
      for (let i = 0; i < 3; i++) { P.rect(ctx, x - 26 + i * 22, top - 8 - i * 3, 12, 8 + i * 3, '#1b2538'); P.rect(ctx, x - 26 + i * 22, top - 9 - i * 3, 12, 2, '#dbe7f3'); }
      P.rect(ctx, x + 4, top - 28, 2, 26, '#2a3850');
      const on = 0.5 + 0.5 * Math.sin(time * 2.2);
      P.glow(ctx, x + 5, top - 30, 18, theme.accent, 0.55 * on);
      P.rect(ctx, x + 3, top - 32, 4, 4, theme.accent);
      P.snowDots(ctx, [[x - 30, top - 2], [x - 12, top - 2], [x + 8, top - 2], [x + 28, top - 2]], '#eef6ff');
    } else if (lm.kind === 'tv') {
      const tower = '#221b3f';
      P.rect(ctx, x - 4, by - 280, 8, 280, tower);
      P.rect(ctx, x - 7, by - 170, 14, 5, '#3c2e66');
      P.rect(ctx, x - 9, by - 110, 18, 5, '#3c2e66');
      P.poly(ctx, tower, [[x - 6, by - 170], [x - 2, by - 250], [x - 2, by - 170]]);
      P.poly(ctx, '#2f2557', [[x + 2, by - 170], [x + 2, by - 250], [x + 6, by - 170]]);
      P.glow(ctx, x, by - 286, 26, theme.accent, 0.45 + 0.2 * Math.sin(time * 4));
      P.rect(ctx, x - 2, by - 288, 4, 8, theme.accent);
      for (let i = 0; i < 4; i++) P.rect(ctx, x - 3, by - 30 - i * 38, 6, 5, theme.windowWarm);
      P.rect(ctx, x - 10, by - 70, 20, 3, '#2c2452');
      P.glow(ctx, x, by - 70, 46, theme.accent, 0.2);
    }
    ctx.restore();
  }

  function drawWindow(ctx, theme, wx, wy, w, h, l, advanced) {
    const colors = [null, theme.windowWarm, theme.windowWarm2, theme.windowCool];
    if (l <= 0) {
      P.rect(ctx, wx, wy, w, h, theme.windowDim);
      P.rect(ctx, wx, wy, w, 1, 'rgba(90,120,160,0.28)');
    } else {
      P.rect(ctx, wx, wy, w, h, colors[l]);
      if (l === 1) P.rect(ctx, wx, wy + h - 2, w, 2, P.hexToRgba(theme.windowWarm2, 0.8));
      if (l === 3) P.rect(ctx, wx, wy, w, 1, '#bff7ff');
      P.rect(ctx, wx + Math.floor(w / 2), wy, 1, h, 'rgba(8,12,20,0.5)');
      if (advanced && w >= 6) P.rect(ctx, wx + w - 2, wy + 2, 1, Math.max(1, h - 4), 'rgba(8,12,20,0.35)');
    }
  }

  function drawMid(ctx, bg, theme, camX, time) {
    const layer = bg.mid, p = layer.p, ox = camX * p;
    drawLandmark(ctx, bg, theme, camX, time);
    ctx.save();
    ctx.translate(-Math.round(ox), 0);
    for (let i = 0; i < layer.items.length; i++) {
      const b = layer.items[i];
      const sx = b.x - ox;
      if (sx > W + 50 || sx + b.w < -50) continue;
      const top = b.baseY - b.h;
      // корпус
      P.rect(ctx, b.x - 1, top - 1, b.w + 2, b.h + 2, '#080b12');
      P.rect(ctx, b.x, top, b.w, b.h, b.color);
      P.rect(ctx, b.x, top, 3, b.h, P.hexToRgba('#000000', 0.22));
      P.rect(ctx, b.x + b.w - 4, top, 4, b.h, P.hexToRgba('#000000', 0.26));
      // панельные швы
      for (let s = 0; s < b.seams.length; s++) P.rect(ctx, b.x + b.seams[s], top + 4, 1, b.h - 8, 'rgba(5,8,14,0.36)');
      // крыша и снег
      if (b.type === 'factory') {
        P.rect(ctx, b.x, top - 3, b.w, 3, '#0b0f17');
        for (let k = 0; k < 3; k++) P.poly(ctx, '#1a1d26', [[b.x + 8 + k * 32, top], [b.x + 24 + k * 32, top - 12], [b.x + 40 + k * 32, top]]);
      } else {
        P.rect(ctx, b.x - 2, top - 2, b.w + 4, 3, '#0a0e16');
      }
      P.rect(ctx, b.x + 2, top - 5, b.w - 4, 4, '#cfdeec');
      P.rect(ctx, b.x + 4, top - 4, b.w - 12, 1, '#f2f8ff');
      P.rect(ctx, b.x + 5, top - 4, b.w - 8, 1, '#a9bfd6');
      // сосульки
      const seed = (i * 53 + b.w) % 29;
      for (let k = 0; k < 4; k++) {
        const ix = b.x + 8 + ((seed * (k + 3) * 7) % Math.max(8, b.w - 16));
        const ih = 3 + ((seed + k * 5) % 5);
        P.rect(ctx, ix, top - 2, 1, ih, 'rgba(200,230,255,0.75)');
      }
      // декор крыши
      if (b.deco === 1 || b.deco === 3) {
        P.rect(ctx, b.x + b.w - 20, top - 26, 2, 22, '#192131');
        P.rect(ctx, b.x + b.w - 24, top - 22, 10, 1, '#192131');
        P.rect(ctx, b.x + b.w - 24, top - 26, 10, 1, '#192131');
        P.rect(ctx, b.x + b.w - 21, top - 30, 4, 4, '#dbe7f3');
      }
      if (b.deco >= 2) {
        P.rect(ctx, b.x + 12, top - 15, 18, 11, '#131b29');
        P.rect(ctx, b.x + 12, top - 16, 18, 2, '#cfdeec');
        P.rect(ctx, b.x + 16, top - 12, 4, 5, '#0a0f18');
        P.rect(ctx, b.x + 23, top - 12, 3, 3, theme.windowCool);
      }
      // водосточная труба
      if (b.pipes) {
        P.rect(ctx, b.x + b.w - 6, top + 6, 2, b.h - 12, '#0b111b');
        P.rect(ctx, b.x + b.w - 7, top + 44, 4, 2, '#2c3b52');
        P.rect(ctx, b.x + b.w - 7, top + Math.floor(b.h * 0.6), 4, 2, '#2c3b52');
      }
      // окна и балконы
      for (let k = 0; k < b.wins.length; k++) {
        const w = b.wins[k];
        if (w.balcony) {
          P.rect(ctx, b.x + w.dx - 2, top + w.dy - 1, 10, 8, '#0a0f18');
          P.rect(ctx, b.x + w.dx - 1, top + w.dy, 8, 5, '#33425a');
          P.rect(ctx, b.x + w.dx, top + w.dy, 7, 1, '#7b8da6');
          P.rect(ctx, b.x + w.dx, top + w.dy - 2, 8, 1, '#dbe7f3');
          continue;
        }
        if (w.flicker) {
          const fl = Math.sin(time * (4 + (k % 5)) + k * 2.1 + i) + Math.sin(time * 11 + k);
          if (fl > 0.85) continue;
          if (fl < -1.4) { drawWindow(ctx, theme, b.x + w.dx, top + w.dy, 5, 6, 0, false); continue; }
        }
        drawWindow(ctx, theme, b.x + w.dx, top + w.dy, 5, 6, w.l, false);
        if (w.l > 0) {
          P.rect(ctx, b.x + w.dx - 1, top + w.dy + 6, 7, 1, '#0a0e16');
          P.rect(ctx, b.x + w.dx - 1, top + w.dy + 5, 6, 1, 'rgba(205,225,245,0.45)');
        }
      }
      // кондиционеры
      if (i % 3 === 0) {
        const ax = b.x + 8, ay = top + 30 + (i % 4) * 11;
        P.rect(ctx, ax, ay, 7, 5, '#0d1420'); P.rect(ctx, ax + 2, ay + 1, 4, 3, '#3c4c62'); P.rect(ctx, ax, ay - 1, 6, 1, '#dbe7f3');
      }
    }
    // вывески
    for (let i = 0; i < layer.signs.length; i++) {
      const s = layer.signs[i];
      const sx = s.x - ox;
      if (sx > W + 120 || sx + s.w < -120) continue;
      if (s.blink) {
        const fl = Math.sin(time * 13 + s.x * 0.4) + Math.sin(time * 5.3 + s.x);
        if (fl > 1.45) continue;
      }
      drawSign(ctx, s, time);
    }
    ctx.restore();
  }

  function drawSign(ctx, s, time) {
    const flick = 0.82 + 0.18 * Math.sin(time * 18 + s.x * 0.2);
    ctx.save();
    ctx.globalAlpha = flick;
    P.rect(ctx, s.x - 1, s.y - 1, s.w + 2, s.h + 2, 'rgba(3,6,11,0.9)');
    P.rect(ctx, s.x, s.y, s.w, s.h, 'rgba(10,15,26,0.92)');
    ctx.shadowColor = s.color;
    ctx.shadowBlur = 9;
    ctx.strokeStyle = s.color;
    ctx.lineWidth = 1;
    ctx.strokeRect(s.x + 0.5, s.y + 0.5, s.w - 1, s.h - 1);
    ctx.font = '700 ' + s.size + 'px "Courier New", monospace';
    ctx.fillStyle = s.color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (s.vertical) {
      for (let i = 0; i < s.text.length; i++) {
        ctx.fillText(s.text[i], s.x + s.w / 2, s.y + 5 + i * (s.size + 3) + s.size / 2);
      }
    } else {
      ctx.fillText(s.text, s.x + s.w / 2, s.y + s.h / 2 + 1);
    }
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255,255,255,0.42)';
    if (!s.vertical) ctx.fillText(s.text, s.x + s.w / 2, s.y + s.h / 2 + 1);
    // крепление
    P.rect(ctx, s.x + 2, s.y - 4, 1, 4, '#3b4b62');
    P.rect(ctx, s.x + s.w - 3, s.y - 4, 1, 4, '#3b4b62');
    ctx.restore();
  }

  function steam(ctx, x, y, time, seed) {
    for (let k = 0; k < 3; k++) {
      const ph = (time * 0.45 + k * 0.33 + seed) % 1;
      ctx.fillStyle = 'rgba(205,225,245,' + ((1 - ph) * 0.13).toFixed(3) + ')';
      ctx.beginPath(); ctx.arc(x + Math.sin(time + k * 2 + seed * 9) * 6 * ph, y - ph * 34, 3 + ph * 7, 0, Math.PI * 2); ctx.fill();
    }
  }

  function drawNear(ctx, bg, theme, camX, time) {
    const layer = bg.near, p = layer.p, ox = camX * p;
    ctx.save();
    ctx.translate(-Math.round(ox), 0);
    for (let i = 0; i < layer.items.length; i++) {
      const it = layer.items[i], sx = it.x - ox, by = it.baseY;
      if (sx > W + 100 || sx + it.w < -100) continue;
      if (it.kind === 'fence') {
        const panels = Math.max(1, Math.round(it.w / 28));
        for (let k = 0; k < panels; k++) {
          const px = it.x + k * (it.w / panels);
          P.rect(ctx, px, by - it.h, it.w / panels - 2, it.h, '#131a26');
          P.rect(ctx, px + 2, by - it.h + 2, it.w / panels - 6, it.h - 4, '#1e2838');
          P.rect(ctx, px + 4, by - it.h + 6, it.w / panels - 11, 1, 'rgba(8,11,18,0.6)');
          P.rect(ctx, px + 6, by - it.h + 9, 2, 2, theme.accent2);
          P.rect(ctx, px + 2, by - it.h - 2, it.w / panels - 4, 3, '#d5e3f0');
          P.rect(ctx, px + 4, by - it.h - 1, it.w / panels - 10, 1, '#f4f9ff');
        }
        // колючка
        for (let k = 0; k < 4; k++) P.rect(ctx, it.x + 2 + k * (it.w / 4), by - it.h - 6, 1, 5, '#3b495e');
        P.rect(ctx, it.x, by - it.h - 6, it.w, 1, '#56657c');
      } else if (it.kind === 'lamp') {
        const dir = it.flip ? -1 : 1, topY = by - it.h;
        P.rect(ctx, it.x + 4, topY, 3, it.h, '#0c131e');
        P.rect(ctx, it.x + 5, topY, 1, it.h, '#26354a');
        P.rect(ctx, it.x + 4 + (dir > 0 ? 3 : -12), topY, 12, 2, '#0f1724');
        const lx = it.x + (dir > 0 ? 15 : -1), ly = topY + 4;
        P.rect(ctx, lx - 3, topY + 2, 7, 3, '#1c2839');
        P.rect(ctx, lx - 2, topY + 5, 5, 2, '#ffe0a0');
        P.glow(ctx, lx, ly + 1, 22, '#ffcf80', 0.5);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createLinearGradient(0, ly, 0, by);
        g.addColorStop(0, 'rgba(255,190,110,0.16)');
        g.addColorStop(1, 'rgba(255,190,110,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(lx - 4, ly); ctx.lineTo(lx + 4, ly); ctx.lineTo(lx + 36, by); ctx.lineTo(lx - 36, by); ctx.closePath(); ctx.fill();
        ctx.restore();
        P.rect(ctx, it.x + 3, by - 3, 5, 3, '#0b111a');
      } else if (it.kind === 'pipe') {
        const y = it.y;
        // опоры
        P.rect(ctx, it.x + 10, y + 8, 3, by - y - 8, '#0e141d');
        P.rect(ctx, it.x + it.w - 14, y + 8, 3, by - y - 8, '#0e141d');
        P.rect(ctx, it.x, y, it.w, 11, '#0c1017');
        P.rect(ctx, it.x, y + 1, it.w, 8, '#3e2a24');
        P.rect(ctx, it.x, y + 1, it.w, 2, '#7a4c37');
        P.rect(ctx, it.x, y + 7, it.w, 2, '#221612');
        for (let k = 14; k < it.w; k += 30) { P.rect(ctx, it.x + k, y - 1, 3, 13, '#1a1311'); P.rect(ctx, it.x + k, y - 1, 3, 2, '#a36a45'); }
        P.rect(ctx, it.x + 2, y - 2, it.w - 4, 2, '#e3eef8');
        if (i % 2 === 0) steam(ctx, it.x + it.w * 0.62, y, time, it.seed);
      } else if (it.kind === 'tree') {
        const bx = it.x + it.w / 2;
        P.rect(ctx, bx - 2, by - it.h * 0.58, 4, it.h * 0.58, '#0d121b');
        P.rect(ctx, bx - 1, by - it.h * 0.58, 1, it.h * 0.55, '#232d3d');
        const br = [[-1, -0.42, -0.38, -0.78], [1, -0.5, 0.3, -0.92], [-0.5, -0.66, -0.48, -1], [0.4, -0.7, 0.42, -1], [0, -0.86, 0.05, -1.04]];
        for (let k = 0; k < br.length; k++) {
          const b = br[k];
          P.limb(ctx, bx + b[0] * it.h * 0.5, by + b[1] * it.h, bx + b[2] * it.h, by + b[3] * it.h, 2, '#111823');
          P.rect(ctx, bx + b[2] * it.h - 1, by + b[3] * it.h - 1, 4, 2, '#dbe7f3');
        }
        P.rect(ctx, bx - 8, by - it.h - 1, 16, 2, '#dbe7f3');
      } else if (it.kind === 'dumpster') {
        P.rect(ctx, it.x, by - it.h + 5, it.w, it.h - 5, '#0b1017');
        P.rect(ctx, it.x + 1, by - it.h + 6, it.w - 2, it.h - 8, '#243428');
        P.rect(ctx, it.x, by - it.h + 1, it.w, 6, '#17211d');
        P.rect(ctx, it.x + 2, by - it.h - 1, it.w - 4, 3, '#dbe7f3');
        for (let k = 0; k < 3; k++) P.rect(ctx, it.x + 6 + k * 11, by - it.h + 11, 2, 8, '#101912');
        P.rect(ctx, it.x + 5, by - 5, 4, 5, '#070a0f'); P.rect(ctx, it.x + it.w - 9, by - 5, 4, 5, '#070a0f');
      } else if (it.kind === 'garage') {
        P.rect(ctx, it.x, by - it.h, it.w, it.h, '#0c1118');
        P.rect(ctx, it.x + 2, by - it.h + 2, it.w - 4, it.h - 2, '#222a36');
        for (let k = 0; k < it.w - 6; k += 5) P.rect(ctx, it.x + 3 + k, by - it.h + 6, 2, it.h - 8, '#161d28');
        P.rect(ctx, it.x, by - it.h - 2, it.w, 4, '#d5e3f0');
        P.rect(ctx, it.x + 6, by - it.h + 12, 12, 7, 'rgba(255,194,51,0.5)');
        // граффити-звезда
        P.star(ctx, it.x + it.w - 18, by - 22, 6, 'rgba(255,46,63,0.5)');
      } else if (it.kind === 'kiosk') {
        P.rect(ctx, it.x, by - it.h, it.w, it.h, '#0b1018');
        P.rect(ctx, it.x + 2, by - it.h + 2, it.w - 4, it.h - 4, '#1d2635');
        P.rect(ctx, it.x + 6, by - it.h + 14, it.w - 12, 20, theme.accent);
        P.rect(ctx, it.x + 7, by - it.h + 15, it.w - 14, 18, '#0a1220');
        P.rect(ctx, it.x + 9, by - it.h + 18, it.w - 18, 3, theme.accent2);
        P.rect(ctx, it.x + 9, by - it.h + 24, it.w - 26, 2, '#dbe7f3');
        P.rect(ctx, it.x - 2, by - it.h - 2, it.w + 4, 5, '#d5e3f0');
        P.label(ctx, it.flip ? '24/7' : 'ЛАРЁК', it.x + it.w / 2, by - it.h + 8, theme.accent, 7);
      } else if (it.kind === 'tank') {
        P.rect(ctx, it.x, by - it.h, 3, it.h, '#0d1219');
        P.rect(ctx, it.x + it.w - 3, by - it.h, 3, it.h, '#0d1219');
        P.rect(ctx, it.x + 2, by - it.h + 4, it.w - 4, 26, '#151c26');
        P.rect(ctx, it.x + 2, by - it.h + 4, 5, 26, '#283448');
        P.rect(ctx, it.x + 2, by - it.h, it.w - 4, 6, '#d3e1ee');
        P.rect(ctx, it.x + it.w / 2 - 2, by - it.h + 34, 4, 36, '#131a24');
        P.rect(ctx, it.x + 4, by - it.h + 14, it.w - 8, 2, theme.accent2);
        steam(ctx, it.x + it.w - 6, by - it.h + 6, time, it.seed);
      } else if (it.kind === 'barrier') {
        P.poly(ctx, '#0b1017', [[it.x, by], [it.x + 6, by - it.h], [it.x + it.w - 6, by - it.h], [it.x + it.w, by]]);
        P.poly(ctx, '#34404f', [[it.x + 3, by - 2], [it.x + 8, by - it.h + 2], [it.x + it.w - 8, by - it.h + 2], [it.x + it.w - 3, by - 2]]);
        P.rect(ctx, it.x + 6, by - it.h - 1, it.w - 12, 3, '#dbe7f3');
        P.rect(ctx, it.x + 12, by - it.h + 7, 10, 3, theme.accent2);
      }
    }
    ctx.restore();
  }

  function drawFog(ctx, theme, camX, time) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) {
      const y = 244 + i * 16;
      const off = Math.sin(time * 0.25 + i * 2 + camX * 0.004) * 30;
      const g = ctx.createLinearGradient(0, y, 0, y + 34);
      g.addColorStop(0, P.hexToRgba(theme.haze, 0));
      g.addColorStop(0.5, P.hexToRgba(theme.haze, 0.12 - i * 0.02));
      g.addColorStop(1, P.hexToRgba(theme.haze, 0));
      ctx.fillStyle = g;
      ctx.fillRect(-40 + off, y, W + 80, 34);
    }
    ctx.restore();
  }

  B.drawScene = function (ctx, bg, theme, camX, time) {
    drawSky(ctx, bg, theme, camX, time);
    drawFar(ctx, bg, theme, camX, time);
    drawMid(ctx, bg, theme, camX, time);
    drawNear(ctx, bg, theme, camX, time);
    drawFog(ctx, theme, camX, time);
  };

  /* ================== ЗЕМЛЯ ================== */
  B.drawGround = function (ctx, bg, theme, camX, time) {
    const x0 = Math.floor(camX) - 20, x1 = x0 + W + 40;
    ctx.save();
    ctx.translate(-Math.round(camX), 0);
    // асфальт / бетон
    P.rect(ctx, x0, 302, x1 - x0, 60, theme.groundBody);
    P.rect(ctx, x0, 302, x1 - x0, 5, theme.curb);
    P.rect(ctx, x0, 303, x1 - x0, 1, P.hexToRgba('#ffffff', 0.14));
    // тротуарные плиты
    for (let x = Math.floor(x0 / 46) * 46; x < x1; x += 46) {
      P.rect(ctx, x, 307, 1, 12, 'rgba(0,0,0,0.35)');
      P.rect(ctx, x + 1, 308, 8, 1, 'rgba(255,255,255,0.06)');
    }
    P.rect(ctx, x0, 319, x1 - x0, 2, 'rgba(0,0,0,0.45)');
    // дорожная разметка
    if (theme.id !== 'courtyards') {
      for (let i = 0; i < bg.ground.marks.length; i++) {
        const m = bg.ground.marks[i];
        if (m.x > x1 || m.x + m.w < x0) continue;
        P.rect(ctx, m.x, m.y, m.w, 3, theme.id === 'factory' ? 'rgba(255,180,60,0.45)' : 'rgba(225,235,245,0.35)');
      }
    }
    // трещины и заплатки
    for (let i = 0; i < bg.ground.cracks.length; i++) {
      const c = bg.ground.cracks[i];
      if (c.x > x1 || c.x + c.w < x0) continue;
      P.rect(ctx, c.x, c.y, c.w, 1, 'rgba(0,0,0,0.38)');
      P.rect(ctx, c.x + Math.floor(c.w * 0.4), c.y + c.bend, Math.floor(c.w * 0.4), 1, 'rgba(0,0,0,0.3)');
      P.rect(ctx, c.x + 2, c.y + 1, Math.floor(c.w * 0.5), 1, 'rgba(130,160,200,0.08)');
    }
    // неоновые отблески на снегу
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 2; i++) {
      const gx = camX + Math.round((camX * 0.36) / 220) * 220 - camX * 0.36 + 320 + i * 190;
      const g = ctx.createLinearGradient(gx - 80, 0, gx + 80, 0);
      g.addColorStop(0, P.hexToRgba(theme.accent, 0));
      g.addColorStop(0.5, P.hexToRgba(theme.accent, 0.12));
      g.addColorStop(1, P.hexToRgba(theme.accent, 0));
      ctx.fillStyle = g;
      ctx.fillRect(gx - 80, 301, 160, 10);
    }
    ctx.restore();
    // снежный наст
    P.rect(ctx, x0, 297, x1 - x0, 6, theme.groundTop);
    P.rect(ctx, x0, 297, x1 - x0, 1, '#ffffff');
    P.rect(ctx, x0, 301, x1 - x0, 2, '#9eb6cf');
    // сугробы
    for (let i = 0; i < bg.ground.clumps.length; i++) {
      const c = bg.ground.clumps[i];
      if (c.x > x1 || c.x + c.w < x0) continue;
      P.rect(ctx, c.x, 297 - c.h, c.w, c.h, theme.groundTop);
      P.rect(ctx, c.x + 2, 297 - c.h, Math.max(2, c.w - 5), 1, '#ffffff');
      P.rect(ctx, c.x + c.w - 2, 297, 2, 3, '#b9cde2');
    }
    // блеск снега
    for (let i = 0; i < bg.ground.glints.length; i++) {
      const g = bg.ground.glints[i];
      if (g.x > x1 || g.x < x0) continue;
      const a = Math.max(0, Math.sin(time * 2 + g.p));
      if (a > 0.55) P.rect(ctx, g.x, g.y, 1, 1, 'rgba(255,255,255,' + (a * 0.8).toFixed(2) + ')');
    }
    ctx.restore();
  };

  /* ================== ПЛАТФОРМЫ ================== */
  B.drawPlatform = function (ctx, p, theme, time) {
    const x = p.x, y = p.y, w = p.w, h = p.h;
    if (p.type === 'crate') {
      const col = (Math.floor(x / 40) % 2) ? '#4d4a2c' : '#3f4a35';
      P.rect(ctx, x, y, w, h, '#090c12');
      P.rect(ctx, x + 1, y + 2, w - 2, h - 2, col);
      P.rect(ctx, x + 2, y + 3, 4, h - 5, 'rgba(255,255,255,0.08)');
      P.rect(ctx, x + 3, y + 4, w - 6, h - 6, 'rgba(0,0,0,0.18)');
      // диагональные планки
      P.limb(ctx, x + 5, y + 6, x + w - 6, y + h - 4, 3, 'rgba(15,18,22,0.65)');
      P.limb(ctx, x + w - 6, y + 6, x + 5, y + h - 4, 3, 'rgba(15,18,22,0.65)');
      P.rect(ctx, x + 1, y + 2, w - 2, 3, '#0c1016');
      P.rect(ctx, x + 2, y + 2, w - 4, 2, '#e6f0fa');
      P.rect(ctx, x + 4, y - 1, w - 10, 2, '#f4f9ff');
      // металлические углы и трафарет
      P.rect(ctx, x + 2, y + 4, 3, 3, '#8796aa'); P.rect(ctx, x + w - 5, y + 4, 3, 3, '#8796aa');
      P.rect(ctx, x + 2, y + h - 6, 3, 4, '#8796aa'); P.rect(ctx, x + w - 5, y + h - 6, 3, 4, '#8796aa');
      P.star(ctx, x + w / 2, y + h / 2 + 2, 7, 'rgba(255,194,51,0.55)');
      P.rect(ctx, x + 6, y + h - 8, w - 12, 2, 'rgba(255,46,63,0.55)');
    } else if (p.type === 'container') {
      const teal = (Math.floor(x / 100) % 2) === 0;
      const body = teal ? '#1f4756' : '#6a2a2a', light = teal ? '#2c5d70' : '#843838', dark = teal ? '#122b35' : '#411818';
      P.rect(ctx, x, y, w, h, '#070b10');
      P.rect(ctx, x + 1, y + 2, w - 2, h - 2, body);
      // гофра
      for (let k = 6; k < w - 6; k += 7) {
        P.rect(ctx, x + k, y + 7, 3, h - 12, light);
        P.rect(ctx, x + k + 3, y + 7, 2, h - 12, dark);
      }
      P.rect(ctx, x + 2, y + 4, w - 4, 3, light);
      P.rect(ctx, x + 2, y + h - 7, w - 4, 4, dark);
      // угловые стойки
      P.rect(ctx, x + 1, y + 2, 4, h - 2, dark); P.rect(ctx, x + w - 5, y + 2, 4, h - 2, dark);
      P.rect(ctx, x + 1, y + 2, 4, 3, light); P.rect(ctx, x + w - 5, y + 2, 4, 3, light);
      // снег и сосульки
      P.rect(ctx, x + 1, y - 2, w - 2, 4, '#e3eef8');
      P.rect(ctx, x + 4, y - 3, w - 16, 2, '#f7fbff');
      for (let k = 10; k < w - 10; k += 19) P.rect(ctx, x + k, y + 2, 1, 3 + (k % 4), 'rgba(200,230,255,0.8)');
      // ржавчина и надпись
      P.rect(ctx, x + 12, y + h - 18, 8, 5, 'rgba(120,64,32,0.55)');
      P.rect(ctx, x + w - 26, y + 12, 10, 3, 'rgba(120,64,32,0.5)');
      P.rect(ctx, x + w - 30, y + 16, 2, 12, 'rgba(120,64,32,0.45)');
      P.rect(ctx, x + w / 2 - 16, y + 19, 32, 14, 'rgba(5,8,14,0.55)');
      P.text(ctx, teal ? 'ВДВ-26' : 'СИБИРЬ', x + w / 2, y + 30, { size: 8, color: teal ? C.cyan : C.gold, align: 'center', shadow: false });
      // красная неоновая полоска
      P.rect(ctx, x + 8, y + h - 11, w - 16, 1, P.hexToRgba(theme.accent, 0.75));
    } else if (p.type === 'dumpster') {
      P.rect(ctx, x, y + 4, w, h - 4, '#070b10');
      P.rect(ctx, x + 1, y + 6, w - 2, h - 8, '#263a32');
      P.rect(ctx, x + 2, y + 6, 6, h - 10, '#33493f');
      P.rect(ctx, x + w - 6, y + 6, 4, h - 10, '#16241f');
      P.rect(ctx, x, y, w, 7, '#1b2b25');
      P.rect(ctx, x + 1, y - 2, w - 2, 4, '#e3eef8');
      P.rect(ctx, x + 5, y - 3, w - 18, 2, '#f7fbff');
      for (let k = 12; k < w - 8; k += 18) P.rect(ctx, x + k, y + 12, 3, 14, '#101c17');
      P.rect(ctx, x + 6, y + h - 6, 6, 6, '#05080c'); P.rect(ctx, x + w - 12, y + h - 6, 6, 6, '#05080c');
      P.rect(ctx, x + 12, y + 18, 20, 9, 'rgba(255,194,51,0.6)');
      P.text(ctx, 'МУСОР', x + 22, y + 25, { size: 6, color: '#1a1408', align: 'center', shadow: false });
      P.rect(ctx, x + w - 30, y + 11, 8, 4, 'rgba(120,64,32,0.6)');
    } else if (p.type === 'kiosk') {
      const neon = (Math.floor(x / 50) % 2) ? C.cyan : C.red;
      P.rect(ctx, x, y + 2, w, h - 2, '#070a11');
      P.rect(ctx, x + 2, y + 4, w - 4, h - 4, '#1b2434');
      P.rect(ctx, x + 2, y + 4, 5, h - 4, '#2d3a50');
      P.rect(ctx, x - 4, y, w + 8, 7, '#0c111a');
      P.rect(ctx, x - 2, y - 2, w + 4, 3, '#e6f0fa');
      P.rect(ctx, x + 4, y - 3, w - 16, 2, '#f7fbff');
      // окно-витрина
      P.rect(ctx, x + 10, y + 12, w - 20, 21, '#080d16');
      P.rect(ctx, x + 11, y + 13, w - 22, 19, neon);
      P.rect(ctx, x + 12, y + 14, w - 24, 17, '#0b1521');
      P.rect(ctx, x + 16, y + 17, w - 32, 3, P.hexToRgba(neon, 0.8));
      P.rect(ctx, x + 16, y + 23, w - 48, 2, '#dbe7f3');
      P.rect(ctx, x + 16, y + 27, w - 58, 1, '#93a8c0');
      P.rect(ctx, x + w - 26, y + 21, 6, 9, P.hexToRgba(neon, 0.85));
      // вывеска
      P.label(ctx, neon === C.cyan ? '24/7' : 'ЛАРЁК', x + w / 2, y + 4, neon, 7);
      P.glow(ctx, x + w / 2, y + 22, 44, neon, 0.16);
      // нижняя панель и снег
      P.rect(ctx, x + 8, y + 37, w - 16, 1, '#0d1420');
      P.rect(ctx, x + 10, y + 40, w - 20, 4, '#26344a');
      P.rect(ctx, x + 4, y + h - 5, 6, 5, '#06090e'); P.rect(ctx, x + w - 10, y + h - 5, 6, 5, '#06090e');
      P.rect(ctx, x + w - 13, y + 24, 1, 6, neon);
    } else if (p.type === 'pipe') {
      const body = '#3d2a24', hi = '#7a4c37', dark = '#1d1310';
      // опоры
      P.rect(ctx, x + 14, y + h - 2, 4, CC.GROUND_Y - (y + h) + 2, '#0c1017');
      P.rect(ctx, x + w - 18, y + h - 2, 4, CC.GROUND_Y - (y + h) + 2, '#0c1017');
      P.rect(ctx, x + 15, y + h - 2, 1, CC.GROUND_Y - (y + h) + 2, '#283345');
      P.rect(ctx, x + w - 17, y + h - 2, 1, CC.GROUND_Y - (y + h) + 2, '#283345');
      P.rect(ctx, x + 8, y + Math.floor((y + h + CC.GROUND_Y) / 2) - y, w - 16, 3, '#0e131c');
      // труба
      P.rect(ctx, x, y, w, h, '#070a0f');
      P.rect(ctx, x + 1, y + 2, w - 2, h - 4, body);
      P.rect(ctx, x + 1, y + 2, w - 2, 3, hi);
      P.rect(ctx, x + 1, y + h - 5, w - 2, 3, dark);
      P.rect(ctx, x + 1, y + h - 2, w - 2, 1, '#0c0908');
      for (let k = 10; k < w - 6; k += 28) {
        P.rect(ctx, x + k, y - 1, 4, h + 2, '#0d1016');
        P.rect(ctx, x + k, y - 1, 4, 3, '#9a6240');
        P.rect(ctx, x + k + 1, y + h - 4, 2, 2, '#0d1016');
      }
      P.rect(ctx, x + 3, y, w - 6, 3, '#e6f0fa');
      P.rect(ctx, x + 6, y - 1, w - 22, 2, '#f7fbff');
      // пар
      ctx.save();
      for (let k = 0; k < 3; k++) {
        const ph = (time * 0.5 + k * 0.33) % 1;
        ctx.fillStyle = 'rgba(200,220,240,' + ((1 - ph) * 0.16).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(x + w * 0.72 + Math.sin(time + k) * 5, y - 4 - ph * 26, 3 + ph * 5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      // предупреждающая полоса
      P.rect(ctx, x + w - 30, y + 4, 14, 3, 'rgba(255,194,51,0.7)');
    }
  };

  /* ================== ВОРОТА / ВЫХОД ================== */
  B.drawGate = function (ctx, gate, open, time, theme) {
    const x = gate.x, gy = CC.GROUND_Y;
    const w = 70, h = 96, left = x - w / 2;
    // бетонный портал
    P.rect(ctx, left - 8, gy - h - 12, 12, h + 12, '#0a0e15');
    P.rect(ctx, left - 6, gy - h - 10, 8, h + 10, '#222c3b');
    P.rect(ctx, left + w - 4, gy - h - 12, 12, h + 12, '#0a0e15');
    P.rect(ctx, left + w - 2, gy - h - 10, 8, h + 10, '#222c3b');
    P.rect(ctx, left - 10, gy - h - 18, w + 20, 10, '#080c13');
    P.rect(ctx, left - 8, gy - h - 16, w + 16, 6, '#2a3546');
    P.rect(ctx, left - 8, gy - h - 18, w + 16, 3, '#dbe7f3');
    // створки
    const slide = open ? Math.min(1, gate.openAnim || 0) : 0;
    const doorW = w / 2;
    const col = open ? '#123a47' : '#2a1a1e';
    // левая
    ctx.save();
    ctx.beginPath(); ctx.rect(left, gy - h, w, h); ctx.clip();
    P.rect(ctx, left - slide * doorW, gy - h, doorW, h, '#070a10');
    P.rect(ctx, left + 1 - slide * doorW, gy - h + 1, doorW - 2, h - 1, col);
    P.rect(ctx, left + 5 - slide * doorW, gy - h + 10, doorW - 10, 22, '#0a111b');
    P.rect(ctx, left + 8 - slide * doorW, gy - h + 14, doorW - 16, 2, open ? C.cyan : '#8a1f2c');
    P.rect(ctx, left + 8 - slide * doorW, gy - h + 20, doorW - 24, 2, open ? '#1b7a91' : '#4a1a22');
    for (let k = 0; k < 4; k++) P.rect(ctx, left + 6 - slide * doorW, gy - 38 + k * 8, doorW - 12, 2, 'rgba(0,0,0,0.35)');
    // правая
    P.rect(ctx, left + doorW + slide * doorW, gy - h, doorW, h, '#070a10');
    P.rect(ctx, left + doorW + 1 + slide * doorW, gy - h + 1, doorW - 2, h - 1, col);
    P.rect(ctx, left + doorW + 5 + slide * doorW, gy - h + 10, doorW - 10, 22, '#0a111b');
    P.rect(ctx, left + doorW + 8 + slide * doorW, gy - h + 14, doorW - 16, 2, open ? C.cyan : '#8a1f2c');
    P.rect(ctx, left + doorW + 8 + slide * doorW, gy - h + 20, doorW - 24, 2, open ? '#1b7a91' : '#4a1a22');
    for (let k = 0; k < 4; k++) P.rect(ctx, left + doorW + 6 + slide * doorW, gy - 38 + k * 8, doorW - 12, 2, 'rgba(0,0,0,0.35)');
    // снег на створках
    P.rect(ctx, left + 1 - slide * doorW, gy - h, doorW - 2, 3, '#dbe7f3');
    P.rect(ctx, left + doorW + 1 + slide * doorW, gy - h, doorW - 2, 3, '#dbe7f3');
    ctx.restore();
    // замок / лампа
    const lx = x, ly = gy - h / 2 - 5;
    if (!open) {
      P.rect(ctx, lx - 5, ly - 6, 10, 10, '#0c111a');
      P.rect(ctx, lx - 3, ly - 8, 6, 5, '#3a4657');
      P.rect(ctx, lx - 1, ly - 2, 2, 3, C.red);
      P.glow(ctx, lx, ly - 2, 16, C.red, 0.3 + 0.15 * Math.sin(time * 5));
    } else {
      P.glow(ctx, x, gy - 50, 52, C.cyan, 0.18);
    }
    // вывеска
    P.label(ctx, open ? 'ПРОХОД ОТКРЫТ' : 'ЗАКРЫТО · ЗАЧИСТИТЬ', x, gy - h - 26, open ? C.cyan : C.red, 8);
    if (open) {
      // стрелка вниз
      const ay = gy - h - 10 + Math.sin(time * 4) * 2;
      P.poly(ctx, C.cyan, [[x - 5, ay], [x + 5, ay], [x, ay + 6]]);
    }
  };

  B.drawArenaBarrier = function (ctx, left, top, time, active) {
    if (!active) return;
    const gy = CC.GROUND_Y;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) {
      const a = 0.12 + 0.1 * Math.sin(time * 7 + i * 1.7);
      P.rect(ctx, left - i - 1, top, 2 + i * 2, gy - top, P.hexToRgba(C.red, a));
    }
    ctx.restore();
    for (let y = top + 10; y < gy; y += 26) {
      const yy = y + ((time * 46) % 26);
      if (yy < gy - 4) P.rect(ctx, left - 2, yy, 4, 8, C.red);
    }
    P.rect(ctx, left - 5, gy - 5, 10, 5, '#151b26');
    P.rect(ctx, left - 5, gy - 5, 10, 1, C.red);
    P.rect(ctx, left - 4, top, 8, 7, '#121821');
    P.rect(ctx, left - 2, top + 2, 4, 3, C.red);
    P.glow(ctx, left, gy - 90, 46, C.red, 0.15);
  };

  /* ================== СНЕГ ================== */
  B.makeSnow = function (count) {
    const arr = [];
    for (let i = 0; i < count; i++) {
      const big = i < Math.floor(count * 0.16);
      arr.push({
        x: Math.random() * W, y: Math.random() * H,
        spd: big ? 44 + Math.random() * 36 : 16 + Math.random() * 34,
        drift: (Math.random() < 0.5 ? -1 : 1) * (big ? 26 : 12) - 12,
        size: big ? 2 : 1, ph: Math.random() * 6.28, a: big ? 0.5 : 0.35 + Math.random() * 0.5
      });
    }
    return arr;
  };

  B.updateSnow = function (snow, dt, time, wind) {
    for (let i = 0; i < snow.length; i++) {
      const f = snow[i];
      f.y += f.spd * dt;
      f.x += (f.drift + Math.sin(time * 1.3 + f.ph) * 14 + (wind || 0)) * dt;
      if (f.y > H + 4) { f.y = -4; f.x = Math.random() * W; }
      if (f.x < -6) f.x += W + 12; else if (f.x > W + 6) f.x -= W + 12;
    }
  };

  B.drawSnow = function (ctx, snow, time) {
    for (let i = 0; i < snow.length; i++) {
      const f = snow[i];
      ctx.fillStyle = 'rgba(236,246,255,' + (f.a * (0.78 + 0.22 * Math.sin(time * 2 + f.ph))).toFixed(3) + ')';
      ctx.fillRect(Math.round(f.x), Math.round(f.y), f.size, f.size);
      if (f.size === 2) ctx.fillRect(Math.round(f.x) + 1, Math.round(f.y) + 2, 1, 1);
    }
  };
})(window.CC = window.CC || {});

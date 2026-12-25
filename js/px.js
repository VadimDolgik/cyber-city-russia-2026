/* CYBER CITY: RUSSIA 2026 — пиксельные примитивы, оружейные спрайты и риг персонажей */
(function (CC) {
  'use strict';
  const C = CC.PALETTE;

  const P = CC.Px = {
    rect(ctx, x, y, w, h, c) {
      ctx.fillStyle = c;
      ctx.fillRect(Math.round(x), Math.round(y), w, h);
    },
    limb(ctx, x1, y1, x2, y2, thick, color) {
      const dx = x2 - x1, dy = y2 - y1;
      const len = Math.hypot(dx, dy) || 0.001;
      ctx.save();
      ctx.translate(x1, y1);
      ctx.rotate(Math.atan2(dy, dx));
      ctx.fillStyle = color;
      ctx.fillRect(-1, Math.round(-thick / 2), Math.round(len) + 1, Math.max(1, Math.round(thick)));
      ctx.restore();
    },
    poly(ctx, color, pts) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(Math.round(pts[0][0]), Math.round(pts[0][1]));
      for (let i = 1; i < pts.length; i++) ctx.lineTo(Math.round(pts[i][0]), Math.round(pts[i][1]));
      ctx.closePath();
      ctx.fill();
    },
    circle(ctx, x, y, r, color) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    },
    shadow(ctx, x, y, rx) {
      ctx.fillStyle = 'rgba(2,4,9,0.55)';
      ctx.beginPath();
      ctx.ellipse(Math.round(x), Math.round(y) + 1, rx, 3.4, 0, 0, Math.PI * 2);
      ctx.fill();
    },
    hexToRgba(hex, a) {
      if (!hex || hex[0] !== '#') return hex;
      let h = hex.slice(1);
      if (h.length === 3) h = h.split('').map(s => s + s).join('');
      const n = parseInt(h, 16);
      return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
    },
    glow(ctx, x, y, r, color, alpha) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, P.hexToRgba(color, alpha == null ? 0.45 : alpha));
      g.addColorStop(1, P.hexToRgba(color, 0));
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
      ctx.restore();
    },
    text(ctx, text, x, y, opt) {
      opt = opt || {};
      ctx.save();
      ctx.font = (opt.weight || 700) + ' ' + (opt.size || 9) + 'px ' + (opt.font || '"Courier New", monospace');
      ctx.textAlign = opt.align || 'left';
      ctx.textBaseline = opt.baseline || 'alphabetic';
      if (opt.alpha != null) ctx.globalAlpha = opt.alpha;
      if (opt.shadow !== false) {
        ctx.fillStyle = opt.shadowColor || 'rgba(0,0,0,0.85)';
        ctx.fillText(text, Math.round(x) + 1, Math.round(y) + 1);
      }
      ctx.fillStyle = opt.color || '#eef6ff';
      ctx.fillText(text, Math.round(x), Math.round(y));
      ctx.restore();
    },
    label(ctx, text, cx, y, color, size) {
      size = size || 8;
      ctx.save();
      ctx.font = '700 ' + size + 'px "Courier New", monospace';
      const w = Math.ceil(ctx.measureText(text).width) + 10;
      const h = size + 6;
      const x = Math.round(cx - w / 2), yy = Math.round(y - h / 2);
      ctx.fillStyle = 'rgba(5,8,15,0.86)';
      ctx.fillRect(x, yy, w, h);
      ctx.strokeStyle = P.hexToRgba(color, 0.85);
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, yy + 0.5, w - 1, h - 1);
      ctx.fillStyle = color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, Math.round(cx), yy + h / 2 + 1);
      ctx.restore();
    },
    star(ctx, cx, cy, r, color) {
      ctx.fillStyle = color;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const rr = i % 2 === 0 ? r : r * 0.42;
        const a = -Math.PI / 2 + i * Math.PI / 5;
        const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
    },
    snowDots(ctx, pts, color) {
      ctx.fillStyle = color || '#eef6ff';
      for (let i = 0; i < pts.length; i++) ctx.fillRect(pts[i][0], pts[i][1], 1, 1);
    }
  };

  /* ================= ОРУЖИЕ (локальные координаты: рукоять в 0,0, ствол вправо) ================= */
  function gunLocal(ctx, type, sc) {
    sc = sc || 1;
    ctx.save();
    ctx.scale(sc, sc);
    const steel = '#27303d', steelHi = '#5d6d84', steelDk = '#11161f', dark = '#1a202b', wood = '#6b4528', woodHi = '#97673c', cy = '#25e6ff';
    if (type === 'pistol') {
      P.rect(ctx, 0, -6, 13, 4, steel);
      P.rect(ctx, 1, -6, 10, 1, steelHi);
      P.rect(ctx, 12, -5, 6, 2, '#38465a');
      P.rect(ctx, 15, -5, 3, 1, '#8fa1b8');
      P.rect(ctx, 0, -2, 4, 6, '#161c26');
      P.rect(ctx, 0, 0, 4, 4, '#242e3b');
      P.rect(ctx, 2, -2, 4, 1, steel);
      P.rect(ctx, 5, -6, 2, 1, cy);
      P.rect(ctx, 0, -6, 1, 4, steelDk);
    } else if (type === 'smg') {
      P.rect(ctx, -8, -6, 8, 3, '#1d2530');
      P.rect(ctx, -8, -6, 8, 1, steelHi);
      P.rect(ctx, -2, -8, 17, 7, steel);
      P.rect(ctx, 0, -8, 12, 1, '#6b7c95');
      P.rect(ctx, 2, -6, 2, 2, cy);
      P.rect(ctx, 15, -6, 11, 3, '#313d4e');
      P.rect(ctx, 15, -7, 9, 1, '#4f6078');
      P.rect(ctx, 22, -7, 2, 1, cy);
      P.rect(ctx, -1, -1, 4, 6, '#141a23');
      P.rect(ctx, 5, -1, 5, 10, '#1c242f');
      P.rect(ctx, 6, 8, 4, 3, '#2e3948');
      P.rect(ctx, 7, -10, 5, 2, '#11161f');
      P.rect(ctx, 11, -10, 1, 2, cy);
      P.rect(ctx, 2, -1, 3, 1, steelHi);
    } else if (type === 'shotgun') {
      P.rect(ctx, -10, -4, 10, 5, wood);
      P.rect(ctx, -10, -4, 10, 1, woodHi);
      P.rect(ctx, -10, 1, 9, 2, '#3d2717');
      P.rect(ctx, 0, -6, 11, 5, steel);
      P.rect(ctx, 0, -6, 10, 1, steelHi);
      P.rect(ctx, 10, -5, 24, 2, '#39475b');
      P.rect(ctx, 10, -2, 24, 2, '#202a37');
      P.rect(ctx, 30, -5, 4, 1, '#7f92aa');
      P.rect(ctx, 16, -1, 9, 4, wood);
      P.rect(ctx, 16, -1, 9, 1, woodHi);
      P.rect(ctx, 5, -3, 3, 2, steelDk);
      P.rect(ctx, 3, 0, 3, 3, '#141a23');
      P.rect(ctx, 12, -6, 1, 1, '#ffc233');
    } else if (type === 'sniper') {
      P.rect(ctx, -12, -4, 12, 5, '#2a221d');
      P.rect(ctx, -12, -4, 12, 1, woodHi);
      P.rect(ctx, -12, 1, 10, 2, '#1a1411');
      P.rect(ctx, 0, -6, 13, 5, steel);
      P.rect(ctx, 1, -6, 10, 1, steelHi);
      P.rect(ctx, 12, -4, 31, 2, '#39475b');
      P.rect(ctx, 12, -4, 28, 1, '#7f92aa');
      P.rect(ctx, 38, -5, 5, 1, '#b7c6d8');
      P.rect(ctx, 39, -6, 1, 3, '#b7c6d8');
      P.rect(ctx, 3, -12, 11, 5, '#11161f');
      P.rect(ctx, 4, -11, 8, 3, '#2c3949');
      P.rect(ctx, 11, -10, 3, 1, cy);
      P.rect(ctx, 7, -7, 2, 1, steelHi);
      P.rect(ctx, 22, -2, 1, 4, '#11161f');
      P.rect(ctx, 26, -2, 1, 4, '#11161f');
      P.rect(ctx, 0, -1, 3, 5, '#141a23');
      P.rect(ctx, 8, -1, 3, 4, '#1c242f');
    } else if (type === 'plasma') {
      P.rect(ctx, -3, -8, 17, 8, '#1d2733');
      P.rect(ctx, -2, -8, 13, 1, '#57718a');
      P.rect(ctx, 0, -6, 4, 4, cy);
      P.rect(ctx, 1, -5, 2, 2, '#d8fdff');
      P.rect(ctx, 13, -6, 12, 4, '#263646');
      for (let i = 0; i < 4; i++) {
        P.rect(ctx, 14 + i * 3, -7, 1, 6, '#3c6177');
        P.rect(ctx, 15 + i * 3, -6, 1, 4, i % 2 ? cy : '#1a8ca3');
      }
      P.rect(ctx, 23, -6, 3, 4, cy);
      P.rect(ctx, 24, -5, 2, 2, '#ffffff');
      P.rect(ctx, 2, 0, 8, 4, '#141c25');
      P.rect(ctx, 3, 1, 6, 2, '#0d6b80');
      P.rect(ctx, 4, 1, 4, 2, cy);
      P.rect(ctx, 2, -11, 7, 3, '#2a3a4a');
      P.rect(ctx, 3, -11, 5, 1, cy);
      P.rect(ctx, -1, 0, 4, 5, '#161e28');
    } else if (type === 'knife') {
      P.rect(ctx, -3, -2, 5, 4, '#2a2019');
      P.rect(ctx, 2, -2, 2, 4, '#7f8fa6');
      P.rect(ctx, 4, -1, 9, 2, '#b7c6d8');
      P.rect(ctx, 11, -1, 3, 1, '#eef6ff');
      P.rect(ctx, 4, 1, 6, 1, '#56657a');
    }
    ctx.restore();
  }
  P.gunLocal = gunLocal;

  /* ================= РИГ: положение рук, приклада и дула ================= */
  P.heroBob = function (o) {
    return (o.moving && o.onGround) ? Math.round(Math.abs(Math.sin(o.phase || 0))) : 0;
  };

  P.heroRig = function (o) {
    const w = CC.WEAPONS[o.weapon || 'pistol'];
    const face = o.facing || 1;
    const bob = P.heroBob(o);
    const x = o.x, y = o.y - bob;
    const a = o.aimAngle == null ? (face > 0 ? 0 : Math.PI) : o.aimAngle;
    const sx = x + face * 1, sy = y - 31;
    const gx = sx + Math.cos(a) * 9, gy = sy + Math.sin(a) * 9 + 2;
    const len = w.gunLen;
    return {
      sx, sy, gx, gy, angle: a, len, scale: 1,
      mx: gx + Math.cos(a) * len, my: gy + Math.sin(a) * len,
      shoulderX: sx, shoulderY: sy
    };
  };

  P.enemyRig = function (e) {
    if (!e || !e.def) return null;
    const def = e.def;
    const face = e.facing || 1;
    const a = e.aimAngle == null ? (face > 0 ? 0 : Math.PI) : e.aimAngle;
    const bob = e.walkBob || 0;
    let sx = e.x + face * 2, sy = e.y - bob - def.gunH;
    let sc = 1;
    if (e.type === 'vor') sc = 1.15;
    else if (e.type === 'don') sc = 1.48;
    else if (e.type === 'brute') sc = 0.95;
    const len = def.gunLen;
    const gx = sx + Math.cos(a) * (e.type === 'don' ? 16 : 8), gy = sy + Math.sin(a) * 8 + 2;
    return {
      sx, sy, gx, gy, angle: a, len, scale: sc,
      mx: gx + Math.cos(a) * len * sc, my: gy + Math.sin(a) * len * sc,
      shoulderX: sx, shoulderY: sy
    };
  };

  /* Рука с оружием в мировых координатах (после отрисовки корпуса) */
  P.armGun = function (ctx, rig, type, opt) {
    opt = opt || {};
    const sc = rig.scale || 1;
    const armW = opt.armW || 4, armColor = opt.armColor || C.oliveLight;
    const a = rig.angle;
    P.limb(ctx, rig.shoulderX, rig.shoulderY, rig.gx, rig.gy, armW, armColor);
    if (opt.armHi) {
      P.limb(ctx, rig.shoulderX, rig.shoulderY - 1, rig.gx, rig.gy - 1, 1, opt.armHi);
    }
    // кисть/перчатка
    P.rect(ctx, rig.gx - 2.5 * sc, rig.gy - 2 * sc, 5 * sc, 5 * sc, opt.glove || '#12161e');
    P.rect(ctx, rig.gx - 2 * sc, rig.gy - 2 * sc, 4 * sc, 1, opt.gloveHi || '#3d495c');
    ctx.save();
    ctx.translate(rig.gx, rig.gy);
    ctx.rotate(a);
    if (Math.cos(a) < 0) ctx.scale(1, -1);
    gunLocal(ctx, type, sc);
    ctx.restore();
  };

  /* Винтовка снайпера — рисуется отдельно, чтобы совпадала с лучом */
  P.enemyGunOnly = function (ctx, rig, type) {
    ctx.save();
    ctx.translate(rig.gx, rig.gy);
    ctx.rotate(rig.angle);
    if (Math.cos(rig.angle) < 0) ctx.scale(1, -1);
    gunLocal(ctx, type, rig.scale || 1);
    ctx.restore();
  };
})(window.CC = window.CC || {});

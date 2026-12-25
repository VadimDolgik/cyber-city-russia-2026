/* CYBER CITY: RUSSIA 2026 — подбираемые предметы */
(function (CC) {
  'use strict';
  const P = CC.Px, C = CC.PALETTE;
  const S = CC.Sprites = CC.Sprites || {};

  S.pickupLabel = function (p) {
    if (p.kind === 'weapon') return CC.WEAPONS[p.value].short || CC.WEAPONS[p.value].name;
    if (p.kind === 'health') return 'АПТЕЧКА +30';
    return 'БОЕПРИПАСЫ';
  };

  S.pickupColor = function (p) {
    if (p.kind === 'weapon') return CC.WEAPONS[p.value].color;
    if (p.kind === 'health') return '#7dffb0';
    return C.gold;
  };

  S.pickup = function (ctx, p, time) {
    if (p.taken) return;
    const bobY = Math.sin(time * 3 + p.x * 0.03) * 2.5;
    const cx = Math.round(p.x), cy = Math.round(p.y - 20 + bobY);
    const col = S.pickupColor(p);

    // луч
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createLinearGradient(0, cy - 4, 0, p.y);
    g.addColorStop(0, P.hexToRgba(col, 0.28));
    g.addColorStop(1, P.hexToRgba(col, 0));
    ctx.fillStyle = g;
    ctx.fillRect(cx - 9, cy - 2, 18, p.y - cy + 2);
    ctx.restore();
    P.glow(ctx, cx, cy, 24, col, 0.22 + 0.08 * Math.sin(time * 5 + p.x));

    // тень на земле
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(cx, p.y, 11, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();

    if (p.kind === 'weapon') {
      const w = CC.WEAPONS[p.value];
      P.rect(ctx, cx - 15, cy - 11, 30, 22, '#070a11');
      P.rect(ctx, cx - 14, cy - 10, 28, 20, '#131b28');
      P.rect(ctx, cx - 14, cy - 10, 28, 2, '#33445c');
      P.rect(ctx, cx - 14, cy - 10, 2, 20, col);
      P.rect(ctx, cx + 12, cy - 10, 2, 20, P.hexToRgba(col, 0.55));
      P.rect(ctx, cx - 11, cy + 8, 22, 1, P.hexToRgba(col, 0.8));
      ctx.save();
      ctx.translate(cx - 12, cy + 2);
      ctx.rotate(-0.16);
      const scale = Math.min(0.5, 22 / w.gunLen);
      P.gunLocal(ctx, p.value, scale);
      ctx.restore();
      // блик
      P.rect(ctx, cx - 12, cy - 8, 4, 1, '#eef6ff');
    } else if (p.kind === 'health') {
      P.rect(ctx, cx - 9, cy - 8, 18, 16, '#070a11');
      P.rect(ctx, cx - 8, cy - 7, 16, 14, '#e8f0f7');
      P.rect(ctx, cx - 8, cy - 7, 16, 3, '#aebccb');
      P.rect(ctx, cx - 8, cy + 5, 16, 2, '#8fa1b5');
      P.rect(ctx, cx - 2, cy - 4, 4, 10, C.red);
      P.rect(ctx, cx - 5, cy - 1, 10, 4, C.red);
      P.rect(ctx, cx - 1, cy - 4, 1, 9, '#ff7e88');
      P.rect(ctx, cx - 6, cy - 6, 2, 2, '#ffffff');
      P.rect(ctx, cx - 9, cy - 2, 2, 5, '#7dffb0');
    } else {
      P.rect(ctx, cx - 10, cy - 7, 20, 14, '#070a11');
      P.rect(ctx, cx - 9, cy - 6, 18, 12, '#4c5431');
      P.rect(ctx, cx - 9, cy - 6, 18, 2, '#7c8650');
      P.rect(ctx, cx - 9, cy + 4, 18, 2, '#2c331c');
      P.rect(ctx, cx - 7, cy - 2, 14, 1, C.gold);
      for (let i = 0; i < 4; i++) {
        P.rect(ctx, cx - 7 + i * 4, cy - 4, 2, 5, '#ffd27a');
        P.rect(ctx, cx - 7 + i * 4, cy - 5, 2, 1, C.gold);
      }
      P.rect(ctx, cx + 7, cy - 6, 2, 12, C.cyan);
    }

    P.label(ctx, S.pickupLabel(p), cx, cy - 22, col, 8);
  };
})(window.CC = window.CC || {});

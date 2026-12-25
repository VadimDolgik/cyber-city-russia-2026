/* CYBER CITY: RUSSIA 2026 — спрайт героя: боец ВДВ в синей беретке */
(function (CC) {
  'use strict';
  const P = CC.Px, C = CC.PALETTE;
  const S = CC.Sprites = CC.Sprites || {};

  function heroLeg(ctx, hx, hy, fx, fy, color, back) {
    P.limb(ctx, hx, hy, fx, fy - 1, 5, color);
    const ky = hy + (fy - 2 - hy) * 0.56;
    const kx = hx + (fx - hx) * 0.56;
    P.rect(ctx, kx - 2, ky - 2, 5, 4, '#2c3544');
    P.rect(ctx, kx - 2, ky - 2, 5, 1, '#5b6b84');
    if (!back) P.rect(ctx, kx + 1, ky, 1, 2, C.cyan);
    P.rect(ctx, fx - 3, fy - 4, 8, 4, '#0b0f16');
    P.rect(ctx, fx - 3, fy - 4, 7, 1, '#354052');
    P.rect(ctx, fx + 4, fy - 2, 2, 2, '#0b0f16');
    P.rect(ctx, fx - 2, fy - 2, 2, 1, back ? '#1b2230' : C.cyan);
  }

  function drawLegs(ctx, o) {
    if (!o.onGround) {
      heroLeg(ctx, -3, -15, -6, -4, '#131822', true);
      heroLeg(ctx, 3, -15, 6, -5, '#202838', false);
      return;
    }
    if (o.moving) {
      const s = Math.sin(o.phase || 0), c = Math.cos(o.phase || 0);
      const bfx = -2 - s * 5, ffx = 2 + s * 5;
      const bLift = Math.max(0, -c) * 3, fLift = Math.max(0, c) * 3;
      heroLeg(ctx, -3, -15, bfx, -1 - bLift, '#131822', true);
      heroLeg(ctx, 3, -15, ffx, -1 - fLift, '#202838', false);
    } else {
      heroLeg(ctx, -3, -15, -4, -1, '#131822', true);
      heroLeg(ctx, 3, -15, 4, -1, '#202838', false);
    }
  }

  S.hero = function (ctx, o) {
    const x = Math.round(o.x), y = Math.round(o.y);
    const face = o.facing || 1;
    const bob = P.heroBob(o);
    const ay = y - bob;

    P.shadow(ctx, x, y, 13);

    ctx.save();
    ctx.translate(x, ay);

    /* ---------- корпус, развёрнутый по направлению взгляда ---------- */
    ctx.save();
    ctx.scale(face, 1);

    drawLegs(ctx, o);

    // рюкзак с рацией и антенной
    P.rect(ctx, -13, -35, 6, 17, '#0b0f16');
    P.rect(ctx, -12, -34, 5, 15, '#222b37');
    P.rect(ctx, -12, -34, 5, 2, '#40506a');
    P.rect(ctx, -11, -28, 3, 2, C.cyan);
    P.rect(ctx, -11, -20, 3, 1, '#0d8da8');
    P.rect(ctx, -11, -46, 1, 13, '#1a212c');
    P.rect(ctx, -11, -48, 1, 2, C.cyan);

    // куртка (силуэт)
    P.rect(ctx, -9, -37, 18, 22, '#0a0e15');
    P.rect(ctx, -8, -36, 15, 20, C.olive);
    P.rect(ctx, -8, -36, 4, 19, C.oliveLight);
    P.rect(ctx, -8, -36, 15, 1, '#8b955c');
    P.rect(ctx, 4, -34, 3, 17, C.oliveDark);
    P.rect(ctx, -8, -20, 6, 3, C.oliveDark);
    P.rect(ctx, -7, -34, 2, 12, '#5c6739');

    // капюшон за шеей
    P.rect(ctx, -10, -41, 7, 7, '#0a0e15');
    P.rect(ctx, -9, -40, 6, 5, '#3d4729');
    P.rect(ctx, -9, -40, 5, 1, '#5f6b3b');

    // тактический жилет
    P.rect(ctx, -3, -34, 9, 16, '#1a2029');
    P.rect(ctx, -3, -34, 9, 1, '#53627a');
    P.rect(ctx, -2, -33, 2, 14, '#2d3746');
    P.rect(ctx, 4, -33, 1, 14, '#3c4a5f');
    P.rect(ctx, 5, -31, 3, 2, C.cyan);
    P.rect(ctx, 6, -33, 1, 2, C.cyan);
    // подсумки
    const pouchCols = ['#6f6040', '#5c4f34', '#6f6040'];
    for (let i = 0; i < 3; i++) {
      P.rect(ctx, -3 + i * 3, -26, 3, 6, pouchCols[i]);
      P.rect(ctx, -3 + i * 3, -26, 3, 1, '#9a875a');
      P.rect(ctx, -3 + i * 3, -21, 3, 1, '#3d3320');
    }
    // армейский ремень
    P.rect(ctx, -8, -18, 16, 3, '#11161e');
    P.rect(ctx, 1, -18, 3, 3, '#aab7c8');
    P.rect(ctx, 1, -18, 3, 1, '#e3ebf5');
    P.rect(ctx, 6, -17, 5, 7, '#343d25');
    P.rect(ctx, 6, -17, 5, 1, '#626d42');
    P.rect(ctx, 7, -13, 3, 1, C.cyan);

    // тельняшка в вырезе
    P.rect(ctx, 1, -38, 6, 4, '#e8eef5');
    P.rect(ctx, 1, -37, 6, 1, '#1b4ea8');
    P.rect(ctx, 1, -35, 6, 1, '#1b4ea8');

    // голова
    P.rect(ctx, -3, -46, 10, 11, '#090d13');
    P.rect(ctx, 1, -38, 4, 3, C.skinDark);
    P.rect(ctx, -2, -45, 8, 8, C.skin);
    P.rect(ctx, -1, -45, 6, 2, '#e8b183');
    P.rect(ctx, 4, -38, 3, 2, C.skinDark);
    P.rect(ctx, 5, -43, 1, 2, C.skinDark); // нос
    P.rect(ctx, 3, -42, 3, 1, '#131820'); // глаз
    P.rect(ctx, 3, -43, 4, 1, '#402e21'); // бровь
    P.rect(ctx, 4, -38, 2, 1, '#5d392a'); // рот
    P.rect(ctx, -2, -43, 2, 3, C.skinDark); // ухо
    P.rect(ctx, -3, -42, 2, 2, '#455065'); // кибер-модуль
    P.rect(ctx, -3, -41, 1, 1, C.cyan);
    P.rect(ctx, 0, -45, 1, 3, C.cyan); // линия импланта
    P.rect(ctx, 0, -43, 2, 1, '#149bb5');
    P.rect(ctx, 1, -41, 1, 1, C.cyan);
    P.rect(ctx, -2, -46, 4, 2, '#2c2019'); // волосы
    P.rect(ctx, -2, -44, 1, 2, '#2c2019');
    P.rect(ctx, 2, -37, 1, 1, C.cyan);

    // синяя беретка
    P.rect(ctx, -2, -51, 7, 1, '#1c59c9');
    P.rect(ctx, -5, -50, 11, 1, '#1c59c9');
    P.rect(ctx, -7, -49, 15, 2, C.blue);
    P.rect(ctx, -8, -47, 16, 2, C.blue);
    P.rect(ctx, -7, -45, 15, 1, C.blueDark);
    P.rect(ctx, -9, -47, 2, 2, C.blueDark);
    P.rect(ctx, -3, -50, 5, 1, C.blueLight);
    P.rect(ctx, -6, -48, 4, 1, C.blueLight);
    P.rect(ctx, 1, -50, 3, 1, '#4b8bf5');
    // золотая кокарда
    P.rect(ctx, 4, -50, 2, 1, C.gold);
    P.rect(ctx, 3, -49, 4, 1, C.gold);
    P.rect(ctx, 4, -48, 2, 1, '#fff0b0');
    P.rect(ctx, 3, -47, 4, 1, C.goldDark);
    // снег на плече
    P.rect(ctx, -8, -37, 3, 1, '#eef6ff');
    P.rect(ctx, -13, -35, 2, 1, '#dfeaf6');

    ctx.restore(); // конец отражённого корпуса

    /* ---------- рука с оружием (в локальных координатах) ---------- */
    const wr = P.heroRig(o);
    const lr = {
      sx: wr.sx - x, sy: wr.sy - ay,
      gx: wr.gx - x, gy: wr.gy - ay,
      angle: wr.angle, scale: 1
    };
    const reloading = o.reload && o.reload > 0;
    if (reloading) {
      const dip = Math.sin(Math.min(1, o.reload * 2.2) * Math.PI);
      lr.angle = wr.angle + face * 0.6 * dip;
      lr.gx = lr.sx + Math.cos(lr.angle) * 9;
      lr.gy = lr.sy + Math.sin(lr.angle) * 9 + 2;
    }
    // наплечник
    P.rect(ctx, lr.sx - 3, lr.sy - 3, 6, 6, '#1a212c');
    P.rect(ctx, lr.sx - 3, lr.sy - 3, 6, 1, '#4f5d74');
    P.rect(ctx, lr.sx + 1, lr.sy - 1, 1, 2, C.cyan);
    P.limb(ctx, lr.sx, lr.sy, lr.gx, lr.gy, 4, C.oliveLight);
    P.limb(ctx, lr.sx, lr.sy - 1, lr.gx, lr.gy - 1, 1, '#8a955c');
    // перчатка
    P.rect(ctx, lr.gx - 2, lr.gy - 2, 5, 5, '#11151d');
    P.rect(ctx, lr.gx - 2, lr.gy - 2, 4, 1, '#3f4b5f');
    P.rect(ctx, lr.gx - 1, lr.gy + 1, 2, 1, C.cyan);

    ctx.save();
    ctx.translate(lr.gx, lr.gy);
    ctx.rotate(lr.angle);
    if (Math.cos(lr.angle) < 0) ctx.scale(1, -1);
    P.gunLocal(ctx, o.weapon || 'pistol', 1);
    ctx.restore();

    ctx.restore();
  };

  /* Маленький портрет для HUD */
  S.heroIcon = function (ctx, x, y, s) {
    s = s || 1;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    P.rect(ctx, 0, 4, 16, 16, '#0c111a');
    P.rect(ctx, 3, 7, 10, 11, C.skin);
    P.rect(ctx, 4, 7, 7, 2, '#e8b183');
    P.rect(ctx, 9, 12, 4, 2, C.skinDark);
    P.rect(ctx, 9, 11, 2, 1, '#131820');
    P.rect(ctx, 4, 11, 1, 3, C.cyan);
    P.rect(ctx, 5, 10, 2, 1, '#149bb5');
    P.rect(ctx, 0, 7, 16, 2, '#0a0e15');
    P.rect(ctx, 1, 3, 13, 1, '#1c59c9');
    P.rect(ctx, 0, 4, 16, 3, C.blue);
    P.rect(ctx, 2, 3, 6, 1, C.blueLight);
    P.rect(ctx, 9, 5, 3, 2, C.gold);
    P.rect(ctx, 10, 4, 2, 1, C.gold);
    P.rect(ctx, 2, 18, 12, 2, C.olive);
    P.rect(ctx, 2, 18, 4, 1, C.oliveLight);
    ctx.restore();
  };
})(window.CC = window.CC || {});

/* CYBER CITY: RUSSIA 2026 — спрайты врагов: бандиты, мафиози, снайпер, дрон */
(function (CC) {
  'use strict';
  const P = CC.Px, C = CC.PALETTE;
  const S = CC.Sprites = CC.Sprites || {};

  function leg(ctx, hx, hy, fx, fy, color, boot, bootHi, w) {
    w = w || 5;
    P.limb(ctx, hx, hy, fx, fy - 1, w, color);
    P.rect(ctx, fx - Math.round(w / 2) - 1, fy - 3, w + 3, 3, boot || '#0b0f16');
    P.rect(ctx, fx - Math.round(w / 2) - 1, fy - 3, w + 2, 1, bootHi || '#343e4e');
  }

  /* ---------------- ГОПНИК ---------------- */
  function drawGopnik(ctx, e) {
    const f = e.facing || 1, x = Math.round(e.x), y = Math.round(e.y);
    const bob = e.walkBob || 0;
    const s = e.moving ? Math.sin(e.walkPhase || 0) : 0;
    P.shadow(ctx, x, y, 11);
    ctx.save();
    ctx.translate(x, y - bob);
    ctx.scale(f, 1);

    // ноги в трико
    leg(ctx, -3, -13, -2 - s * 4, -1 - Math.max(0, -Math.cos(e.walkPhase || 0)) * 2, '#232a36', '#9aa7b8', '#e8eef5', 5);
    leg(ctx, 3, -13, 2 + s * 4, -1 - Math.max(0, Math.cos(e.walkPhase || 0)) * 2, '#2c3442', '#aab6c6', '#f2f6fb', 5);

    // куртка-«аляска»
    P.rect(ctx, -8, -29, 16, 18, '#090c12');
    P.rect(ctx, -7, -28, 14, 15, '#1a1f29');
    P.rect(ctx, -7, -28, 3, 14, '#28303d');
    P.rect(ctx, -7, -23, 13, 1, '#0e1219');
    P.rect(ctx, -7, -19, 13, 1, '#0e1219');
    P.rect(ctx, 0, -27, 1, 13, '#536175');
    // белые полосы на груди
    P.rect(ctx, -6, -27, 3, 1, '#e8eef5');
    P.rect(ctx, -6, -21, 4, 1, '#e8eef5');
    P.rect(ctx, 3, -25, 2, 1, C.red);
    // капюшон
    P.rect(ctx, -8, -31, 6, 4, '#2b3442');
    P.rect(ctx, -8, -31, 5, 1, '#49576d');

    // голова: лицо, ухмылка, шапка
    P.rect(ctx, -2, -35, 8, 8, '#0b0e14');
    P.rect(ctx, -1, -34, 7, 6, C.skin);
    P.rect(ctx, 0, -34, 5, 1, '#e4b184');
    P.rect(ctx, 4, -30, 3, 1, C.skinDark);
    P.rect(ctx, 2, -31, 3, 1, '#11151c');
    P.rect(ctx, 2, -32, 3, 1, '#3b2a1f');
    P.rect(ctx, 4, -28, 2, 1, '#6b3d31');
    P.rect(ctx, 4, -27, 2, 1, '#d6dde8');
    // чёрная шапка с отворотом
    P.rect(ctx, -3, -38, 10, 4, '#0c1017');
    P.rect(ctx, -2, -38, 8, 1, '#313c4d');
    P.rect(ctx, -4, -35, 12, 2, '#222a35');
    P.rect(ctx, -3, -36, 10, 1, '#3d495c');

    ctx.restore();

    const rig = P.enemyRig(e);
    P.armGun(ctx, rig, 'knife', { armW: 4, armColor: '#1c222d', armHi: '#e8eef5', glove: '#131820', gloveHi: '#3e4b60' });

    // взмах ножом
    if (e.attackAnim > 0) {
      const a = rig.angle, k = 1 - e.attackAnim / 0.26;
      ctx.save();
      ctx.strokeStyle = 'rgba(220,242,255,' + (0.75 * (1 - k)) + ')';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(rig.sx, rig.sy, 19, a - 0.9 + k * 1.5, a - 0.4 + k * 1.7);
      ctx.stroke();
      ctx.restore();
    }
  }

  /* ---------------- ПАНК ---------------- */
  function drawPunk(ctx, e) {
    const f = e.facing || 1, x = Math.round(e.x), y = Math.round(e.y);
    const bob = e.walkBob || 0;
    const s = e.moving ? Math.sin(e.walkPhase || 0) : 0;
    P.shadow(ctx, x, y, 11);
    ctx.save();
    ctx.translate(x, y - bob);
    ctx.scale(f, 1);

    // рваные джинсы и берцы
    leg(ctx, -3, -15, -2 - s * 5, -1 - Math.max(0, -Math.cos(e.walkPhase || 0)) * 2, '#2b426e', '#0e1219', '#3a2c28', 5);
    leg(ctx, 3, -15, 2 + s * 5, -1 - Math.max(0, Math.cos(e.walkPhase || 0)) * 2, '#355084', '#0e1219', '#4a3831', 5);
    P.rect(ctx, -5, -10, 3, 1, '#1b2a47');
    P.rect(ctx, 4, -9, 3, 1, '#1b2a47');

    // кожаная куртка
    P.rect(ctx, -8, -32, 16, 18, '#080b11');
    P.rect(ctx, -7, -31, 14, 16, '#171b23');
    P.rect(ctx, -7, -31, 3, 15, '#2d3543');
    P.rect(ctx, -6, -27, 12, 1, '#0b0e14');
    // лацканы и заклёпки
    P.rect(ctx, -2, -31, 3, 8, '#8e1f2a');
    P.rect(ctx, 3, -31, 2, 7, '#c22937');
    P.rect(ctx, 5, -25, 1, 1, '#b9c7d9');
    P.rect(ctx, 5, -23, 1, 1, '#b9c7d9');
    P.rect(ctx, -5, -30, 2, 2, C.red);
    P.rect(ctx, -5, -30, 1, 1, C.gold);
    // воротник-шипы
    P.rect(ctx, -7, -34, 14, 2, '#0b0e14');
    P.rect(ctx, -6, -35, 1, 1, '#d6e2f0');
    P.rect(ctx, -2, -35, 1, 1, '#d6e2f0');
    P.rect(ctx, 3, -35, 1, 1, '#d6e2f0');

    // голова
    P.rect(ctx, -2, -39, 8, 8, '#0b0e14');
    P.rect(ctx, -1, -38, 7, 7, '#dfb28c');
    P.rect(ctx, 0, -38, 5, 1, '#f0c9a4');
    P.rect(ctx, 2, -35, 3, 1, '#141821');
    P.rect(ctx, 4, -35, 1, 1, C.red);
    P.rect(ctx, 4, -36, 3, 1, '#3a2a21');
    P.rect(ctx, 4, -32, 2, 1, '#6b3d31');
    P.rect(ctx, 5, -31, 1, 1, '#b9c7d9');
    // ирокез
    P.rect(ctx, 0, -43, 3, 4, C.red);
    P.rect(ctx, 3, -44, 2, 6, C.red);
    P.rect(ctx, 5, -42, 2, 5, C.red);
    P.rect(ctx, -2, -41, 2, 3, '#b81e2c');
    P.rect(ctx, 1, -44, 3, 1, '#ff7b84');
    P.rect(ctx, 5, -42, 1, 2, '#ff9aa1');

    ctx.restore();

    const rig = P.enemyRig(e);
    P.armGun(ctx, rig, 'pistol', { armW: 4, armColor: '#222a36', armHi: '#44526a', glove: '#11151c', gloveHi: '#566275' });

    // снег на ирокезе
    P.rect(ctx, x + f * 3 - 1, y - bob - 44, 2, 1, '#eef6ff');
  }

  /* ---------------- ВЫШИБАЛА ---------------- */
  function drawBrute(ctx, e) {
    const f = e.facing || 1, x = Math.round(e.x), y = Math.round(e.y);
    const bob = e.walkBob || 0;
    const s = e.moving ? Math.sin(e.walkPhase || 0) : 0;
    P.shadow(ctx, x, y, 16);
    ctx.save();
    ctx.translate(x, y - bob);
    ctx.scale(f, 1);

    // тяжёлые ноги
    leg(ctx, -6, -18, -6 - s * 4, -1 - Math.max(0, -Math.cos(e.walkPhase || 0)) * 2, '#171c25', '#080b10', '#313b4c', 7);
    leg(ctx, 6, -18, 6 + s * 4, -1 - Math.max(0, Math.cos(e.walkPhase || 0)) * 2, '#202631', '#0b0e14', '#3a465a', 7);

    // пуховик-«броня»
    P.rect(ctx, -13, -43, 26, 28, '#070a10');
    P.rect(ctx, -12, -42, 24, 25, '#1a202b');
    P.rect(ctx, -12, -42, 5, 24, '#2a3445');
    P.rect(ctx, -12, -42, 24, 2, '#3e4d63');
    for (let i = 0; i < 4; i++) P.rect(ctx, -12, -36 + i * 5, 24, 1, '#0b0f16');
    P.rect(ctx, 0, -40, 1, 22, '#56647a');
    P.rect(ctx, 1, -40, 3, 2, '#8997ab');
    // молния и бирка
    P.rect(ctx, 2, -32, 2, 3, C.red);
    P.rect(ctx, 2, -32, 2, 1, '#ff7b84');
    // мех на плечах
    P.rect(ctx, -15, -45, 10, 5, '#c9d4df');
    P.rect(ctx, -15, -45, 9, 2, '#eef6ff');
    P.rect(ctx, -7, -46, 6, 3, '#9daebe');
    P.rect(ctx, 7, -45, 9, 4, '#b7c4d3');
    P.rect(ctx, 9, -46, 6, 2, '#eef6ff');
    // капюшон
    P.rect(ctx, -9, -48, 18, 6, '#10151e');
    P.rect(ctx, -8, -48, 16, 2, '#364357');

    // голова с красным визором
    P.rect(ctx, -5, -49, 11, 9, '#0a0d13');
    P.rect(ctx, -4, -48, 9, 7, '#b98764');
    P.rect(ctx, -3, -48, 7, 1, '#d9a67e');
    P.rect(ctx, -4, -43, 9, 3, '#141922');
    P.rect(ctx, -3, -41, 5, 1, '#263041');
    P.rect(ctx, -4, -45, 9, 2, '#0b0e14');
    P.rect(ctx, -2, -45, 6, 1, C.red);
    P.rect(ctx, 3, -45, 2, 1, '#ff9aa1');
    // шапка-ушанка с снегом
    P.rect(ctx, -6, -55, 12, 6, '#18202b');
    P.rect(ctx, -5, -55, 10, 1, '#3e4c61');
    P.rect(ctx, -7, -52, 14, 2, '#9aa9ba');
    P.rect(ctx, -6, -52, 7, 1, '#eef6ff');
    P.rect(ctx, -7, -50, 3, 5, '#8796a8');

    ctx.restore();

    const rig = P.enemyRig(e);
    P.armGun(ctx, rig, 'shotgun', { armW: 8, armColor: '#222b39', armHi: '#51627b', glove: '#121720', gloveHi: '#526076' });
    P.rect(ctx, rig.gx - 4, rig.gy - 5, 7, 2, '#dbe6f1'); // снег на рукаве
  }

  /* ---------------- МЕХ-МАФИОЗИ -------------------------------------------------
     федора + ушанка, пальто с красным неоном, цепь, меховая рука,
     кроссовки-баленсиаги, кибер-глаз, сигара */
  function drawMafia(ctx, e) {
    const f = e.facing || 1, x = Math.round(e.x), y = Math.round(e.y);
    const bob = e.walkBob || 0;
    const s = e.moving ? Math.sin(e.walkPhase || 0) : 0;
    P.shadow(ctx, x, y, 14);
    ctx.save();
    ctx.translate(x, y - bob);
    ctx.scale(f, 1);

    const ph = e.walkPhase || 0;
    // кроссовки-баленсиаги (массивная подошва)
    const fLiftA = Math.max(0, -Math.cos(ph)) * 2, fLiftB = Math.max(0, Math.cos(ph)) * 2;
    // задняя штанина + кроссовок
    P.limb(ctx, -4, -20, -5 - s * 4, -6 - fLiftA, 6, '#141923');
    P.rect(ctx, -11 - s * 4, -6 - fLiftA, 14, 4, '#d7dde6');
    P.rect(ctx, -10 - s * 4, -9 - fLiftA, 10, 4, '#1b2130');
    P.rect(ctx, -11 - s * 4, -6 - fLiftA, 13, 1, '#8f99a8');
    P.rect(ctx, -3 - s * 4, -8 - fLiftA, 2, 2, C.gold);
    P.rect(ctx, -8 - s * 4, -8 - fLiftA, 3, 1, C.red);
    // передняя штанина + кроссовок
    P.limb(ctx, 4, -20, 5 + s * 4, -6 - fLiftB, 6, '#1b2230');
    P.rect(ctx, 0 + s * 4, -6 - fLiftB, 14, 4, '#e6ecf4');
    P.rect(ctx, 1 + s * 4, -9 - fLiftB, 10, 4, '#242d3f');
    P.rect(ctx, 0 + s * 4, -6 - fLiftB, 13, 1, '#aeb8c7');
    P.rect(ctx, 8 + s * 4, -8 - fLiftB, 2, 2, C.gold);
    P.rect(ctx, 3 + s * 4, -8 - fLiftB, 3, 1, C.red);
    P.rect(ctx, 11 + s * 4, -5 - fLiftB, 3, 3, '#f2f6fb');

    // длинное пальто
    P.poly(ctx, '#070a10', [[-10, -38], [8, -38], [14, -5], [-13, -5]]);
    P.poly(ctx, '#141a25', [[-9, -37], [7, -37], [12, -7], [-11, -7]]);
    P.poly(ctx, '#1d2534', [[-8, -36], [-3, -36], [-4, -8], [-10, -8]]);
    // снег на пальто
    P.snowDots(ctx, [[-8, -13], [-6, -22], [-3, -32], [2, -17], [5, -29], [9, -11], [10, -19], [-9, -9], [0, -26], [7, -9]], '#eef6ff');
    // красный неоновый кант
    P.rect(ctx, 6, -36, 1, 19, C.red);
    P.rect(ctx, 7, -18, 1, 3, C.red);
    P.rect(ctx, 8, -16, 2, 1, C.red);
    P.rect(ctx, 9, -16, 1, 9, C.red);
    P.rect(ctx, -12, -8, 25, 1, C.red);
    P.rect(ctx, 9, -26, 1, 10, '#b51f2c');
    P.rect(ctx, -11, -8, 23, 1, '#ff6b73');
    // подкладка
    P.rect(ctx, -2, -36, 8, 26, '#0b0e14');
    P.rect(ctx, -1, -34, 5, 20, '#20242c');

    // цепь
    P.rect(ctx, -1, -36, 1, 2, C.gold);
    P.rect(ctx, 0, -34, 2, 1, C.gold);
    P.rect(ctx, 2, -33, 2, 1, C.gold);
    P.rect(ctx, 4, -34, 1, 2, C.gold);
    P.rect(ctx, 5, -36, 1, 2, C.gold);
    P.rect(ctx, 1, -31, 4, 3, C.gold);
    P.rect(ctx, 2, -30, 2, 2, '#fff0b0');
    P.rect(ctx, 2, -28, 2, 1, C.goldDark);

    // меховая опушка и воротник
    P.rect(ctx, -9, -40, 16, 4, '#a7b3c0');
    P.rect(ctx, -9, -40, 9, 1, '#e7eef5');
    P.rect(ctx, -10, -38, 4, 4, '#8d9aa8');
    P.rect(ctx, 6, -39, 4, 4, '#c7d2de');
    P.snowDots(ctx, [[-8, -41], [-3, -41], [1, -40], [5, -41]], '#ffffff');

    // голова
    P.rect(ctx, -2, -47, 9, 9, '#090c12');
    P.rect(ctx, -1, -46, 7, 8, '#b98763');
    P.rect(ctx, 0, -46, 4, 1, '#d9a67e');
    P.rect(ctx, 4, -40, 2, 2, '#8f6549');
    // кибер-глаз
    P.rect(ctx, 2, -44, 4, 2, '#161b24');
    P.rect(ctx, 4, -44, 2, 1, C.red);
    P.rect(ctx, 5, -44, 1, 1, '#fff0f0');
    // сигара
    P.rect(ctx, 5, -41, 5, 2, '#6b4226');
    P.rect(ctx, 5, -41, 2, 1, '#8a5a35');
    P.rect(ctx, 10, -41, 1, 2, '#ff7a1a');
    P.rect(ctx, 11, -41, 1, 1, '#eef6ff');

    // федора + ушанка
    P.rect(ctx, -11, -45, 22, 2, '#0a0d13'); // поля федоры
    P.rect(ctx, -9, -45, 18, 1, '#1d2430');
    P.rect(ctx, -6, -50, 12, 5, '#121721'); // тулья
    P.rect(ctx, -5, -50, 9, 1, '#2a3445');
    P.rect(ctx, -6, -46, 12, 2, '#c6d1dd'); // меховая лента
    P.rect(ctx, -5, -46, 7, 1, '#f1f6fb');
    P.rect(ctx, -8, -47, 3, 7, '#9eacba'); // ушанка: наушник
    P.rect(ctx, -8, -47, 2, 3, '#d3dde7');
    P.rect(ctx, 6, -46, 2, 5, '#7c8a99');
    P.rect(ctx, -5, -51, 9, 1, '#eef6ff'); // снег на тулье
    P.rect(ctx, -1, -48, 2, 2, C.red); // красная кокарда
    // снежинки
    P.snowDots(ctx, [[-4, -53], [0, -54], [5, -52]], '#eef6ff');

    ctx.restore();

    // меховая рука с пистолетом
    const rig = P.enemyRig(e);
    P.armGun(ctx, rig, 'pistol', { armW: 8, armColor: '#94a1ae', armHi: '#e8eff6', glove: '#1d232d', gloveHi: '#67758a' });
    // золотая манжета
    const ca = Math.cos(rig.angle), sa = Math.sin(rig.angle);
    P.rect(ctx, rig.gx - ca * 7 - 4, rig.gy - sa * 7 - 4, 6, 5, C.gold);
    P.rect(ctx, rig.gx - ca * 7 - 3, rig.gy - sa * 7 - 3, 3, 2, '#2a2018');
  }

  /* ---------------- КИБЕРСНАЙПЕР ---------------- */
  function drawSniper(ctx, e) {
    const f = e.facing || 1, x = Math.round(e.x), y = Math.round(e.y);
    const bob = e.walkBob || 0;
    P.shadow(ctx, x, y, 14);
    ctx.save();
    ctx.translate(x, y - bob);
    ctx.scale(f, 1);

    // низ маскировки
    P.rect(ctx, -10, -10, 8, 8, '#1d2517');
    P.rect(ctx, 3, -9, 8, 7, '#232d1b');

    // плащ-леший
    P.poly(ctx, '#0e130d', [[-12, -7], [-10, -32], [-3, -39], [7, -35], [12, -22], [13, -7]]);
    P.poly(ctx, '#3a4726', [[-11, -8], [-9, -31], [-3, -37], [6, -34], [10, -22], [11, -8]]);
    P.poly(ctx, '#4c5b30', [[-8, -25], [-4, -36], [0, -35], [-4, -20]]);
    P.poly(ctx, '#2a351d', [[3, -34], [8, -24], [8, -12], [3, -17]]);
    P.rect(ctx, -7, -22, 6, 5, '#5c4a2c');
    P.rect(ctx, 1, -28, 5, 4, '#39472a');
    // рваные лоскуты
    P.rect(ctx, -14, -16, 4, 2, '#44532c');
    P.rect(ctx, -15, -12, 3, 2, '#2a351d');
    P.rect(ctx, 11, -17, 4, 2, '#3a4726');
    P.rect(ctx, -2, -7, 4, 3, '#1a2115');
    P.rect(ctx, 7, -6, 4, 2, '#3a4726');
    P.snowDots(ctx, [[-8, -30], [-5, -35], [-1, -37], [3, -34], [7, -30], [-10, -21], [5, -23], [9, -12]], '#dfeaf5');

    // капюшон
    P.poly(ctx, '#1a2215', [[-9, -27], [-6, -38], [2, -40], [6, -34], [1, -29]]);
    P.poly(ctx, '#3d4b2a', [[-6, -30], [-4, -37], [1, -38], [4, -34], [0, -31]]);
    // лицо в тени и красный глаз
    P.rect(ctx, -1, -36, 6, 5, '#0b0e0b');
    P.rect(ctx, 2, -34, 3, 1, C.red);
    P.rect(ctx, 4, -34, 1, 1, '#ffd0d4');
    P.rect(ctx, -2, -32, 6, 2, '#2a3520');
    // трава на капюшоне
    P.rect(ctx, -5, -41, 1, 4, '#5a6a39');
    P.rect(ctx, -2, -42, 1, 3, '#46562f');
    P.rect(ctx, 2, -40, 1, 3, '#667840');
    P.rect(ctx, -7, -37, 1, 3, '#5a6a39');
    P.rect(ctx, 5, -38, 1, 3, '#46562f');

    ctx.restore();

    const rig = P.enemyRig(e);
    P.armGun(ctx, rig, 'sniper', { armW: 5, armColor: '#46542d', armHi: '#738349', glove: '#1b2116', gloveHi: '#4c5a3e' });
    // маскировочные лоскуты на руке
    const mx = rig.sx + (rig.gx - rig.sx) * 0.45, my = rig.sy + (rig.gy - rig.sy) * 0.45;
    P.rect(ctx, mx - 2, my, 4, 2, '#6d7d44');
    P.rect(ctx, mx - 4, my + 2, 3, 2, '#334021');
  }

  /* ---------------- ДРОН ---------------- */
  function drawDrone(ctx, e, time) {
    const x = Math.round(e.x), y = Math.round(e.y);
    const tilt = Math.max(-0.25, Math.min(0.25, (e.vx || 0) / 420));
    const f = e.facing || 1;
    P.glow(ctx, x, y + 18, 26, C.red, 0.12);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);
    // винты
    const blur = Math.sin(time * 40 + e.id) * 2;
    P.rect(ctx, -18 - blur, -9, 13, 1, 'rgba(190,215,240,0.55)');
    P.rect(ctx, 5 - blur, -9, 13, 1, 'rgba(190,215,240,0.55)');
    P.rect(ctx, -13, -10, 3, 2, '#3d4a5e');
    P.rect(ctx, 10, -10, 3, 2, '#3d4a5e');
    P.rect(ctx, -11, -8, 1, 4, '#202a39');
    P.rect(ctx, 10, -8, 1, 4, '#202a39');
    // корпус
    P.rect(ctx, -9, -6, 18, 10, '#070a10');
    P.rect(ctx, -8, -5, 16, 8, '#242e3d');
    P.rect(ctx, -8, -5, 16, 2, '#4a5b74');
    P.rect(ctx, -6, -7, 11, 2, '#dbe7f3');
    P.rect(ctx, -5, 3, 10, 2, '#121821');
    // «глаз» и антенна
    const ex = 5 * f;
    P.rect(ctx, ex - 2, -3, 4, 3, '#090c11');
    P.rect(ctx, ex - 1, -2, 2, 1, C.red);
    P.rect(ctx, ex - 1 + f, -2, 1, 1, '#ffe1e3');
    P.rect(ctx, -6, -12, 1, 6, '#1c2533');
    P.rect(ctx, -6, -13, 1, 1, C.red);
    // шасси
    P.rect(ctx, -7, 8, 1, 3, '#1b2330');
    P.rect(ctx, 6, 8, 1, 3, '#1b2330');
    P.rect(ctx, -9, 11, 6, 1, '#313d4f');
    P.rect(ctx, 3, 11, 6, 1, '#313d4f');
    // подвес
    P.rect(ctx, -2, 5, 4, 3, '#10151d');
    P.rect(ctx, -1, 8, 2, 2, C.gold);
    ctx.restore();
  }

  /* ---------------- ДИСПЕТЧЕР ---------------- */
  S.enemy = function (ctx, e, time) {
    if (e.type === 'gopnik') return drawGopnik(ctx, e);
    if (e.type === 'punk') return drawPunk(ctx, e);
    if (e.type === 'brute') return drawBrute(ctx, e);
    if (e.type === 'mafia') return drawMafia(ctx, e);
    if (e.type === 'sniper') return drawSniper(ctx, e);
    if (e.type === 'drone') return drawDrone(ctx, e, time);
    if (e.type === 'vor' && S.vor) return S.vor(ctx, e, time);
    if (e.type === 'don' && S.don) return S.don(ctx, e, time);
  };

  S.gruntsReady = true;
})(window.CC = window.CC || {});

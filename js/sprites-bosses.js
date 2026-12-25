/* CYBER CITY: RUSSIA 2026 — боссы: Мех-вор в законе и Мех-дон */
(function (CC) {
  'use strict';
  const P = CC.Px, C = CC.PALETTE;
  const S = CC.Sprites = CC.Sprites || {};

  /* ================= МЕХ-ВОР «АРКАДИЙ» ================= */
  S.vor = function (ctx, e) {
    const f = e.facing || 1, x = Math.round(e.x), y = Math.round(e.y);
    const bob = e.walkBob || 0;
    const ph = e.walkPhase || 0, s = e.moving ? Math.sin(ph) : 0;
    const SC = 1.15;

    P.shadow(ctx, x, y, 22);
    ctx.save();
    ctx.translate(x, y - bob);
    ctx.scale(f * SC, SC);

    // ноги и ботинки
    P.limb(ctx, -6, -21, -7 - s * 4, -6, 8, '#11151c');
    P.rect(ctx, -14 - s * 4, -7, 15, 7, '#0a0d12');
    P.rect(ctx, -14 - s * 4, -7, 14, 2, '#3a3229');
    P.rect(ctx, -2 - s * 4, -4, 3, 2, C.gold);
    P.limb(ctx, 6, -21, 7 + s * 4, -6, 8, '#181d27');
    P.rect(ctx, 0 + s * 4, -7, 16, 7, '#0c1016');
    P.rect(ctx, 0 + s * 4, -7, 15, 2, '#4a3e2e');
    P.rect(ctx, 11 + s * 4, -4, 3, 2, C.gold);

    // длинное пальто с меховой отделкой
    P.poly(ctx, '#080b10', [[-12, -44], [10, -44], [17, -5], [-17, -5]]);
    P.poly(ctx, '#171b24', [[-11, -43], [9, -43], [15, -7], [-15, -7]]);
    P.poly(ctx, '#242a36', [[-10, -42], [-4, -42], [-6, -8], [-13, -8]]);
    // мех по низу пальто
    for (let i = 0; i < 8; i++) {
      const bx = -15 + i * 4;
      P.rect(ctx, bx, -10, 4, 4, i % 2 ? '#5b5046' : '#423a33');
      P.rect(ctx, bx, -10, 3, 1, '#8c8073');
    }
    // меховая опушка по борту
    P.rect(ctx, 7, -42, 3, 31, '#4d433b');
    P.rect(ctx, 7, -42, 1, 31, '#8c8073');
    // золотой кант
    P.rect(ctx, 10, -41, 1, 28, C.gold);
    P.rect(ctx, 10, -13, 3, 1, C.gold);
    P.rect(ctx, 11, -12, 3, 1, '#a87a20');
    P.rect(ctx, -12, -38, 2, 2, C.gold);
    P.rect(ctx, -13, -28, 2, 2, C.gold);
    // снег
    P.snowDots(ctx, [[-10, -15], [-8, -27], [-4, -37], [2, -19], [5, -30], [11, -11], [12, -23], [-11, -34], [-2, -12], [14, -16], [8, -36]], '#eef6ff');

    // распахнутое пальто и цепь
    P.rect(ctx, -3, -42, 10, 32, '#0b0e14');
    P.rect(ctx, -2, -41, 8, 28, '#20242c');
    P.rect(ctx, -1, -40, 6, 4, '#e8eef5');
    P.rect(ctx, -1, -38, 6, 1, '#1b4ea8');
    const chain = [[-2, -41], [-1, -39], [0, -37], [1, -36], [2, -35], [3, -36], [4, -37], [5, -39], [6, -41]];
    for (let i = 0; i < chain.length; i++) P.rect(ctx, chain[i][0], chain[i][1], 2, 2, i % 2 ? C.gold : '#ffe08a');
    P.rect(ctx, 1, -33, 5, 4, C.gold);
    P.rect(ctx, 2, -32, 3, 2, '#fff3bd');
    P.rect(ctx, 2, -29, 3, 1, C.goldDark);
    // звезда на груди
    P.star(ctx, -7, -31, 4.5, C.red);
    P.star(ctx, -7, -31, 2, '#8a1622');
    // ремень
    P.rect(ctx, -11, -21, 23, 4, '#0b0d12');
    P.rect(ctx, 1, -22, 6, 6, C.gold);
    P.rect(ctx, 2, -21, 4, 4, '#1a1510');
    P.rect(ctx, 2, -21, 4, 1, '#fff0b0');

    // меховой воротник
    P.rect(ctx, -11, -48, 22, 6, '#2f2925');
    P.rect(ctx, -13, -46, 5, 5, '#6f655b');
    P.rect(ctx, 8, -47, 5, 5, '#85796c');
    P.rect(ctx, -12, -47, 4, 1, '#bdb3a6');
    P.snowDots(ctx, [[-9, -49], [-4, -49], [1, -48], [6, -48], [11, -48]], '#ffffff');

    // голова
    P.rect(ctx, -3, -56, 10, 11, '#090c12');
    P.rect(ctx, -2, -55, 8, 9, '#b98763');
    P.rect(ctx, -1, -55, 5, 1, '#d9a67e');
    P.rect(ctx, 3, -49, 3, 1, '#7c8794'); // седая щетина
    P.rect(ctx, 3, -48, 3, 1, '#59626e');
    // кибер-глаз
    P.rect(ctx, 1, -52, 4, 2, '#151a22');
    P.rect(ctx, 3, -52, 2, 1, C.red);
    P.rect(ctx, 4, -52, 1, 1, '#ffe3e5');
    P.rect(ctx, 1, -53, 4, 1, '#3b2d26');
    // усы
    P.rect(ctx, 4, -49, 4, 1, '#6d7784');
    // ушанка с красной звездой
    P.rect(ctx, -6, -63, 13, 9, '#11161f');
    P.rect(ctx, -5, -63, 11, 1, '#334052');
    P.rect(ctx, -8, -58, 16, 3, '#c7d2de');
    P.rect(ctx, -7, -58, 11, 1, '#f3f7fb');
    P.rect(ctx, -8, -55, 4, 7, '#9daeba');
    P.rect(ctx, 7, -55, 2, 5, '#7c8d9c');
    P.star(ctx, 2, -61, 4.2, C.red);
    P.rect(ctx, 1, -62, 2, 1, '#ff7b84');
    P.rect(ctx, -4, -64, 8, 1, '#eef6ff');
    ctx.restore();

    // рука с дробовиком
    const rig = P.enemyRig(e);
    P.armGun(ctx, rig, 'shotgun', { armW: 8, armColor: '#252b38', armHi: '#c8a54c', glove: '#151a22', gloveHi: '#586780' });
    P.rect(ctx, rig.gx - 4, rig.gy - 4, 8, 2, '#d9b254');
    P.rect(ctx, rig.gx - 3, rig.gy - 5, 4, 1, '#eef6ff');
  };

  /* ================= МЕХ-ДОН «БАТЯ» ================= */
  S.don = function (ctx, e, time) {
    const f = e.facing || 1, x = Math.round(e.x), y = Math.round(e.y);
    const bob = e.walkBob || 0;
    const ph = e.walkPhase || 0, s = e.moving ? Math.sin(ph) : 0;
    const SC = 1.48;
    const enraged = e.phase >= 2;

    if (enraged) P.glow(ctx, x, y - 46, 64, C.red, 0.14 + 0.05 * Math.sin(time * 9));
    P.shadow(ctx, x, y, 27);

    /* Дальняя рука с когтями (позади корпуса) */
    const shX = x - f * 15, shY = y - 58;
    const handX = x - f * 23 + Math.sin(time * 2.2) * 2, handY = y - 33 + bob * 0.5;
    P.limb(ctx, shX, shY, handX, handY, 9, '#33251f');
    P.limb(ctx, shX - f, shY - 2, handX - f, handY - 2, 2, '#6d5746');
    P.rect(ctx, handX - 5, handY - 4, 10, 8, '#253041');
    P.rect(ctx, handX - 4, handY - 4, 8, 2, '#788ba3');
    P.rect(ctx, handX - 2, handY - 2, 4, 3, C.red);
    for (let i = 0; i < 3; i++) {
      const cx = handX - 4 + i * 3;
      P.poly(ctx, '#0b0f15', [[cx - 1, handY + 3], [cx + 2, handY + 3], [cx + 1, handY + 13]]);
      P.poly(ctx, '#b8c7d9', [[cx, handY + 5], [cx + 1, handY + 5], [cx + 1, handY + 12]]);
      P.rect(ctx, cx + 1, handY + 12, 1, 2, '#eef6ff');
    }

    ctx.save();
    ctx.translate(x, y - bob);
    ctx.scale(f * SC, SC);

    // ноги-«тумбы»
    P.limb(ctx, -6, -20, -7 - s * 3, -6, 9, '#121218');
    P.rect(ctx, -15 - s * 3, -7, 16, 7, '#090b10');
    P.rect(ctx, -15 - s * 3, -7, 15, 2, '#43362d');
    P.rect(ctx, -4 - s * 3, -4, 4, 2, C.gold);
    P.limb(ctx, 6, -20, 7 + s * 3, -6, 9, '#1a1b24');
    P.rect(ctx, 0 + s * 3, -7, 16, 7, '#0b0d13');
    P.rect(ctx, 0 + s * 3, -7, 15, 2, '#4f4034');
    P.rect(ctx, 11 + s * 3, -4, 4, 2, C.gold);

    // гигантское пальто
    P.poly(ctx, '#07080c', [[-15, -45], [12, -45], [23, -4], [-21, -4]]);
    P.poly(ctx, '#181318', [[-14, -44], [11, -44], [21, -5], [-19, -5]]);
    P.poly(ctx, '#2c1c18', [[-13, -43], [-5, -43], [-8, -6], [-17, -6]]);
    P.poly(ctx, '#3f271d', [[-11, -34], [-7, -34], [-8, -10], [-14, -10]]);
    P.poly(ctx, '#231922', [[6, -22], [18, -8], [12, -8], [3, -16]]);
    // ржавые потёки
    P.rect(ctx, -16, -15, 2, 9, '#6b3b22');
    P.rect(ctx, 10, -19, 2, 12, '#5c3320');
    P.rect(ctx, -4, -12, 2, 6, '#4d2c1c');
    // меховая оторочка по низу
    for (let i = 0; i < 10; i++) {
      const bx = -19 + i * 4;
      P.rect(ctx, bx, -10 + (i % 2), 4, 5, i % 2 ? '#5e5248' : '#3d3530');
      P.rect(ctx, bx, -10 + (i % 2), 3, 1, '#94877a');
      if (i % 3 === 0) P.rect(ctx, bx, -6, 2, 2, '#5e5248');
    }
    // снег на пальто
    P.snowDots(ctx, [[-11, -14], [-9, -24], [-6, -38], [0, -19], [3, -31], [9, -13], [12, -25], [-13, -31], [-2, -10], [14, -10], [16, -18], [6, -38], [-10, -40], [2, -25]], '#eef6ff');
    // золотой кант
    P.rect(ctx, 8, -42, 2, 30, C.gold);
    P.rect(ctx, 10, -14, 4, 2, C.gold);
    P.rect(ctx, 13, -12, 4, 2, '#a87a20');
    P.rect(ctx, -19, -14, 2, 2, C.gold);
    // подпалины и красная звезда на борту
    P.star(ctx, -10, -35, 4.2, C.red);
    P.star(ctx, -10, -35, 1.8, '#ff8a2b');

    // распахнутая грудь: бронежилет и цепи
    P.rect(ctx, -5, -44, 13, 26, '#090b10');
    P.rect(ctx, -4, -43, 11, 21, '#22222b');
    P.rect(ctx, -4, -43, 3, 20, '#33343f');
    P.rect(ctx, -2, -42, 7, 5, '#e8eef5');
    P.rect(ctx, -2, -40, 7, 1, '#1b4ea8');
    P.rect(ctx, -2, -42, 7, 1, '#1b4ea8');
    // три золотые цепи
    const chains = [
      [[-3, -41], [0, -36], [3, -35], [6, -37], [8, -41]],
      [[-3, -39], [0, -32], [3, -31], [6, -33], [8, -39]],
      [[-2, -37], [1, -28], [3, -27], [6, -29], [8, -37]]
    ];
    for (let c = 0; c < chains.length; c++) {
      const ch = chains[c];
      for (let i = 0; i < ch.length - 1; i++) {
        const a = ch[i], b = ch[i + 1];
        const steps = 3;
        for (let k = 0; k < steps; k++) {
          const px = a[0] + (b[0] - a[0]) * k / steps;
          const py = a[1] + (b[1] - a[1]) * k / steps;
          P.rect(ctx, px, py, 2, 2, (k + i + c) % 2 ? C.gold : '#ffe08a');
        }
      }
    }
    // медальон
    P.rect(ctx, 1, -26, 6, 5, C.gold);
    P.rect(ctx, 2, -25, 4, 3, '#fff3bd');
    P.rect(ctx, 2, -22, 4, 1, C.goldDark);
    P.rect(ctx, 3, -24, 2, 2, '#7a4d0f');
    // ремень
    P.rect(ctx, -13, -20, 27, 4, '#090b0f');
    P.rect(ctx, 1, -21, 7, 7, C.gold);
    P.rect(ctx, 2, -20, 5, 5, '#14110e');
    P.rect(ctx, 2, -20, 5, 1, '#fff0b0');
    P.rect(ctx, 4, -18, 1, 2, C.gold);

    // огромный меховой воротник
    P.rect(ctx, -14, -49, 28, 8, '#2a221f');
    const fur = [
      [-16, -49, 7, 6, '#6f655b'], [-11, -51, 7, 6, '#84786c'], [-5, -50, 7, 6, '#5d534b'],
      [1, -51, 7, 6, '#93877a'], [7, -50, 7, 6, '#6f655b'], [12, -49, 6, 6, '#84786c']
    ];
    for (let i = 0; i < fur.length; i++) {
      const p = fur[i];
      P.rect(ctx, p[0], p[1], p[2], p[3], p[4]);
      P.rect(ctx, p[0], p[1], p[2] - 2, 2, i % 2 ? '#bdb3a6' : '#cfc6ba');
      P.rect(ctx, p[0] + 1, p[1] + p[3] - 2, p[2] - 3, 2, '#3a322d');
    }
    P.snowDots(ctx, [[-12, -51], [-6, -52], [0, -52], [5, -52], [11, -51], [-2, -49], [8, -49]], '#ffffff');

    // плечо с звёздами (дальний план)
    P.rect(ctx, 8, -45, 9, 10, '#23232c');
    P.rect(ctx, 8, -45, 9, 2, '#4a4c5a');
    P.star(ctx, 12, -40, 3, C.red);
    P.rect(ctx, 8, -45, 8, 1, '#eef6ff');

    // голова: стальной череп-маска под капюшоном
    P.rect(ctx, -9, -60, 21, 15, '#080a0f');
    P.rect(ctx, -7, -59, 17, 12, '#141923');
    P.rect(ctx, -6, -58, 16, 2, '#343a48');
    P.rect(ctx, -5, -57, 13, 10, '#98a6b7');
    P.rect(ctx, -5, -57, 4, 10, '#ccd7e3');
    P.rect(ctx, -4, -57, 2, 3, '#eef4fa');
    P.rect(ctx, 5, -56, 3, 9, '#5e6c80');
    P.rect(ctx, 4, -48, 4, 2, '#3f4b5c');
    // глазницы и красные глаза
    P.rect(ctx, -3, -54, 5, 3, '#0b0e14');
    P.rect(ctx, 3, -54, 5, 3, '#0b0e14');
    P.rect(ctx, -2, -53, 3, 1, C.red);
    P.rect(ctx, 4, -53, 3, 1, C.red);
    P.rect(ctx, -1, -53, 1, 1, '#ffe1e3');
    P.rect(ctx, 5, -53, 1, 1, '#ffe1e3');
    // нос и стальные зубы
    P.rect(ctx, 1, -52, 2, 2, '#3a4555');
    P.rect(ctx, -3, -49, 10, 3, '#1b222e');
    for (let i = 0; i < 5; i++) P.rect(ctx, -2 + i * 2, -49, 1, 3, i % 2 ? '#d7e2ee' : '#8fa0b4');
    // трубки
    P.rect(ctx, 7, -53, 3, 2, '#3a4d60');
    P.rect(ctx, 7, -50, 4, 2, '#2a394a');
    P.rect(ctx, 10, -49, 1, 5, C.cyanDim);
    // капюшон/шлем с красным гребнем
    P.rect(ctx, -8, -62, 17, 5, '#121822');
    P.rect(ctx, -6, -63, 11, 2, '#252d3b');
    P.rect(ctx, -2, -64, 6, 2, C.red);
    P.rect(ctx, -1, -64, 3, 1, '#ff8e96');
    P.rect(ctx, -7, -60, 3, 4, '#222a37');
    P.snowDots(ctx, [[-5, -62], [0, -62], [5, -62], [8, -59]], '#eef6ff');

    // свечение глаз
    P.glow(ctx, 0, -52, 9, C.red, 0.4);
    ctx.restore();

    // рука с пулемётом
    const rig = P.enemyRig(e);
    P.armGun(ctx, rig, 'smg', { armW: 10, armColor: '#34261f', armHi: '#8b6f59', glove: '#252f3e', gloveHi: '#9fb0c5' });
    // золотые кастеты на кулаке
    P.rect(ctx, rig.gx - 4, rig.gy - 5, 9, 3, C.gold);
    P.rect(ctx, rig.gx - 3, rig.gy - 5, 5, 1, '#fff0b0');
    P.rect(ctx, rig.gx - 1, rig.gy - 6, 3, 1, '#eef6ff');
  };
})(window.CC = window.CC || {});

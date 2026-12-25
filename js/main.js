/* CYBER CITY: RUSSIA 2026 — точка входа: canvas, игровой цикл (фиксированный шаг 1/60), снег, рендер, PWA */
(function (CC) {
  'use strict';
  const G = CC.G, STEP = 1 / 60, MAX_STEPS = 5;
  let canvas = null, ctx = null, last = 0, acc = 0, running = false;
  const errors = [];

  function windAt(time) {
    return -14 + Math.sin(time * 0.37) * 16 + Math.sin(time * 0.13 + 1.7) * 8;
  }

  function frame(ts) {
    if (!running) return;
    requestAnimationFrame(frame);
    const now = ts / 1000;
    let dt = now - last;
    last = now;
    if (!(dt > 0)) dt = 0;
    if (dt > 0.25) dt = 0.25; // после сворачивания вкладки не «телепортируемся»
    acc += dt;
    G._frameCount = (G._frameCount || 0) + 1;
    let steps = 0;
    while (acc >= STEP && steps < MAX_STEPS) {
      try { CC.Game._step(STEP); }
      catch (err) { if (errors.length < 12) errors.push('step: ' + ((err && err.stack) || err)); console.error('CC step error:', err); }
      acc -= STEP; steps++;
    }
    if (steps >= MAX_STEPS) acc = 0;
    // снег живёт в реальном времени и не замирает на паузе
    if (G.snow && G.snow.length && G.state !== 'paused' && CC.Backdrop) {
      CC.Backdrop.updateSnow(G.snow, Math.min(dt, 0.05), G.time, windAt(G.time));
    }
    try { CC.Render.frame(ctx); }
    catch (err) { if (errors.length < 12) errors.push('render: ' + ((err && err.stack) || err)); console.error('CC render error:', err); }
  }

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    const proto = location.protocol;
    if (proto !== 'http:' && proto !== 'https:') return;
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').catch(function () { /* офлайн-режим недоступен — не критично */ });
    });
  }

  function preventZoomGestures() {
    // запрет двойного тапа-зума и пинч-жеста на игровом поле (скролл карточек остаётся)
    document.addEventListener('gesturestart', function (e) { e.preventDefault(); }, { passive: false });
    document.addEventListener('dblclick', function (e) { if (e.target && e.target.id === 'game') e.preventDefault(); }, { passive: false });
    document.addEventListener('contextmenu', function (e) {
      if (e.target && e.target.closest && e.target.closest('#touch-ui')) e.preventDefault();
    });
  }

  function boot() {
    canvas = document.getElementById('game');
    if (!canvas) { console.error('CC: canvas #game не найден'); return; }
    ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) { console.error('CC: 2D-контекст недоступен'); return; }
    ctx.imageSmoothingEnabled = false;
    canvas.width = CC.VIEW_W; canvas.height = CC.VIEW_H;
    ctx.imageSmoothingEnabled = false;

    CC.Game.init();
    preventZoomGestures();
    registerServiceWorker();

    running = true;
    last = performance.now() / 1000;
    acc = 0;
    requestAnimationFrame(frame);
  }

  // экспорт для отладки/тестов
  CC.Main = { boot: boot, frame: frame, windAt: windAt, errors: errors };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})(window.CC = window.CC || {});

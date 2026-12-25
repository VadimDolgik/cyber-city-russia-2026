/* CYBER CITY: RUSSIA 2026 — service worker: офлайн-кэш всех файлов игры */
'use strict';

const VERSION = 'cc-russia-2026-v1';
const CACHE = VERSION;
const INDEX_URL = new URL('./index.html', self.registration.scope).href;

const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/style.css',
  './js/config.js',
  './js/audio.js',
  './js/px.js',
  './js/sprites-hero.js',
  './js/sprites-grunts.js',
  './js/sprites-bosses.js',
  './js/sprites-props.js',
  './js/backdrop.js',
  './js/game.js',
  './js/combat.js',
  './js/render.js',
  './js/main.js',
  './icons/favicon-32.png',
  './icons/apple-touch-icon.png',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(ASSETS.map((u) => new Request(u, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Навигация: сначала сеть (свежая версия), офлайн — index.html из кэша
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((cache) => cache.put(INDEX_URL, copy));
          }
          return res;
        })
        .catch(() => caches.match(INDEX_URL).then((r) => r || caches.match('./')))
    );
    return;
  }

  // Остальные файлы: сначала сеть (чтобы обновления игры подхватывались сразу),
  // офлайн — из кэша. Успешный ответ освежает копию в кэше.
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then((cached) => {
        if (cached) return cached;
        if (req.mode === 'navigate') return caches.match(INDEX_URL);
        return new Response('', { status: 504, statusText: 'Offline' });
      }))
  );
});

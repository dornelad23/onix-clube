'use strict';
const CACHE = 'onix-ui-2.1.4';
const ASSETS = ['/offline.html','/manifest.webmanifest','/static/logo.jpeg','/static/app.js?v=2.1.4','/static/styles.css?v=2.1.4','/static/mobile.css?v=2.1.4','/icons/clube-192.png','/icons/clube-512.png','/icons/clube-180.png','/icons/clube-maskable-512.png'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('onix-ui-') && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  // Requests, sessions, attachments and club records always go to the server.
  if (url.origin !== self.location.origin || request.method !== 'GET' || url.pathname.startsWith('/api/')) return;
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(() => caches.match('/offline.html')));
    return;
  }
  if (!ASSETS.includes(url.pathname + url.search)) return;
  event.respondWith(caches.open(CACHE).then(async cache => {
    const cached = await cache.match(request);
    if (cached) return cached;
    const response = await fetch(request);
    if (response.ok) await cache.put(request, response.clone());
    return response;
  }));
});

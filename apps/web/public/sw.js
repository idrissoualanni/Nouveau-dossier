// sw.js - Minimal Service Worker for Campus Connect PWA
const CACHE_NAME = 'campus-connect-v1';

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(clients.claim());
});

self.addEventListener('fetch', (event) => {
  // Logic to handle offline if needed
  // For now, simple fetch bypass to satisfy PWA criteria
  event.respondWith(fetch(event.request));
});

const CACHE_NAME = 'campus-static-v5';
const DYNAMIC_CACHE_NAME = 'campus-dynamic-v5';
const ASSETS_TO_CACHE = [
  '/',
  '/offline.html',
  '/manifest.json',
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png',
  '/icons/apple-touch-icon.png',
];

// Safe cache size limiter — wrapped in try/catch for Android CacheStorage bugs
const limitCacheSize = (name, size) => {
  try {
    caches.open(name).then((cache) => {
      cache.keys().then((keys) => {
        if (keys.length > size) {
          cache.delete(keys[0]).then(() => limitCacheSize(name, size));
        }
      }).catch(() => {});
    }).catch(() => {});
  } catch (e) {}
};

// Install — skip waiting + cache shell assets individually (one failure won't block)
self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return Promise.allSettled(
        ASSETS_TO_CACHE.map((url) => cache.add(url).catch(() => {}))
      );
    }).catch(() => {})
  );
});

// Activate — delete all old caches, claim open tabs immediately
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME && key !== DYNAMIC_CACHE_NAME)
          .map((key) => caches.delete(key).catch(() => {}))
      );
    }).catch(() => {}).then(() => self.clients.claim())
  );
});

// Fetch — cache-first with network fallback
self.addEventListener('fetch', (event) => {
  // Skip cross-origin (GA, Supabase, Cloudinary, PostHog…)
  if (!event.request.url.startsWith(self.location.origin)) return;

  // Skip Next.js internals, API routes and RSC requests
  if (
    event.request.url.includes('/_next/') ||
    event.request.url.includes('/api/') ||
    event.request.url.includes('_rsc=')
  ) return;

  event.respondWith(
    caches.match(event.request).then((cacheRes) => {
      if (cacheRes) return cacheRes;

      return fetch(event.request)
        .then((fetchRes) => {
          // Only cache successful GET responses
          if (event.request.method === 'GET' && fetchRes.status === 200) {
            caches.open(DYNAMIC_CACHE_NAME).then((cache) => {
              cache.put(event.request.url, fetchRes.clone()).catch(() => {});
              limitCacheSize(DYNAMIC_CACHE_NAME, 75);
            }).catch(() => {});
          }
          return fetchRes;
        })
        .catch(() => {
          if (event.request.mode === 'navigate') {
            return caches.match('/offline.html').then(
              (res) => res || new Response('Hors ligne', { status: 503, statusText: 'Offline' })
            ).catch(() => new Response('Hors ligne', { status: 503 }));
          }
          return new Response(null, { status: 503, statusText: 'Service Unavailable' });
        });
    }).catch(() => {
      // CacheStorage completely unavailable (Android bug / incognito)
      return fetch(event.request).catch(() => {
        if (event.request.mode === 'navigate') {
          return new Response('Hors ligne', { status: 503, statusText: 'Offline' });
        }
        return new Response(null, { status: 503, statusText: 'Service Unavailable' });
      });
    })
  );
});

// Message handler — keeps ports open (prevents "message port closed" error)
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
    return;
  }
  if (event.ports && event.ports[0]) {
    event.ports[0].postMessage({ type: 'ACK' });
  }
});

// Push notifications
self.addEventListener('push', (event) => {
  let data = { title: 'Campus Connect', body: 'Nouvelle notification !' };
  if (event.data) {
    try { data = event.data.json(); }
    catch (e) { data = { title: 'Campus Connect', body: event.data.text() }; }
  }

  event.waitUntil(
    self.registration.showNotification(data.title || 'Campus Connect', {
      body: data.body || data.message || 'Notification reçue.',
      icon: '/icons/icon-192x192.png',
      badge: '/icons/icon-192x192.png',
      vibrate: [100, 50, 100],
      data: { url: data.url || '/feed' },
    })
  );
});

// Notification click
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.focused) return client.focus();
      }
      if (clientList.length > 0) return clientList[0].focus();
      return clients.openWindow(event.notification.data?.url || '/feed');
    })
  );
});

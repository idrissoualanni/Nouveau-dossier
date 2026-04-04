const CACHE_NAME = 'campus-static-v3';
const DYNAMIC_CACHE_NAME = 'campus-dynamic-v3';
const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/offline.html',
  '/manifest.json',
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png',
  '/icons/apple-touch-icon.png',
];

// cache size limit function
const limitCacheSize = (name, size) => {
  caches.open(name).then((cache) => {
    cache.keys().then((keys) => {
      if (keys.length > size) {
        cache.delete(keys[0]).then(() => limitCacheSize(name, size));
      }
    });
  });
};

// Install service worker — skip waiting so new SW activates immediately
self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return Promise.allSettled(
        ASSETS_TO_CACHE.map((url) => cache.add(url).catch(() => {}))
      );
    })
  );
});

// Activate service worker — delete old caches and claim all open tabs immediately
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME && key !== DYNAMIC_CACHE_NAME)
          .map((key) => caches.delete(key))
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch events
self.addEventListener('fetch', (event) => {
  // Skip cross-origin requests, like Google Analytics or Supabase API
  if (!event.request.url.startsWith(self.location.origin)) return;

  // Skip Next.js internal requests, API calls and React Server Component requests
  if (
    event.request.url.includes('/_next/') ||
    event.request.url.includes('/api/') ||
    event.request.url.includes('_rsc=')
  ) return;

  event.respondWith(
    caches.match(event.request).then((cacheRes) => {
      return (
        cacheRes ||
        fetch(event.request)
          .then((fetchRes) => {
            return caches.open(DYNAMIC_CACHE_NAME).then((cache) => {
              // Only cache successful GET requests
              if (event.request.method === 'GET' && fetchRes.status === 200) {
                cache.put(event.request.url, fetchRes.clone());
                limitCacheSize(DYNAMIC_CACHE_NAME, 75);
              }
              return fetchRes;
            });
          })
          .catch(() => {
            // Navigation requests → offline page
            if (event.request.mode === 'navigate') {
              return caches.match('/offline.html').then(
                (res) => res || new Response('Hors ligne', { status: 503, statusText: 'Offline' })
              );
            }
            // All other requests → return 503 instead of undefined (prevents port closed error)
            return new Response(null, { status: 503, statusText: 'Service Unavailable' });
          })
      );
    })
  );
});

// Handle messages from the page (Next.js router, PostHog, etc.)
// Without this handler, message ports close immediately → "message port closed" error
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
    return;
  }
  // ACK all other messages to keep ports open
  if (event.ports && event.ports[0]) {
    event.ports[0].postMessage({ type: 'ACK' });
  }
});

// Push notification event
self.addEventListener('push', (event) => {
  let data = { title: 'Campus Connect', body: 'Nouvelle notification !' };
  if (event.data) {
    try {
      data = event.data.json();
    } catch (e) {
      data = { title: 'Campus Connect', body: event.data.text() };
    }
  }

  const options = {
    body: data.body || data.message || 'Notification reçue.',
    icon: '/icons/icon-192x192.png',
    badge: '/icons/icon-192x192.png',
    vibrate: [100, 50, 100],
    data: {
      url: data.url || '/'
    }
  };

  event.waitUntil(
    self.registration.showNotification(data.title || 'Campus Connect', options)
  );
});

// Notification click event
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      if (clientList.length > 0) {
        let client = clientList[0];
        for (let i = 0; i < clientList.length; i++) {
          if (clientList[i].focused) {
            client = clientList[i];
          }
        }
        return client.focus();
      }
      return clients.openWindow(event.notification.data.url);
    })
  );
});

const CACHE_NAME = 'campus-static-v1';
const DYNAMIC_CACHE_NAME = 'campus-dynamic-v1';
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

// Install service worker
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('caching shell assets');
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
});

// Activate service worker
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME && key !== DYNAMIC_CACHE_NAME)
          .map((key) => caches.delete(key))
      );
    })
  );
});

// Fetch events
self.addEventListener('fetch', (event) => {
  // Skip cross-origin requests, like Google Analytics or Supabase API
  if (!event.request.url.startsWith(self.location.origin)) return;

  // Skip Next.js internal requests and API calls
  if (event.request.url.includes('/_next/') || event.request.url.includes('/api/')) return;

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
                // limit cache size
                limitCacheSize(DYNAMIC_CACHE_NAME, 75);
              }
              return fetchRes;
            });
          })
          .catch(() => {
            // Return the offline page for navigation requests
            if (event.request.mode === 'navigate') {
              return caches.match('/offline.html');
            }
          })
      );
    })
  );
});

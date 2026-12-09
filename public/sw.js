const CACHE_NAME = 'supergood-recipes-v3';
const PRECACHE_URLS = ['/'];

// ─── Install ───────────────────────────────────────────────────────────────

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS))
  );
});

// ─── Activate ──────────────────────────────────────────────────────────────

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

// ─── Fetch ─────────────────────────────────────────────────────────────────

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip: non-GET requests
  if (request.method !== 'GET') return;

  // Skip: cross-origin requests
  if (url.origin !== self.location.origin) return;

  // Network-first so deploys show immediately; the cache is only an offline fallback.
  event.respondWith(networkFirst(request));
});

// ─── Strategies ────────────────────────────────────────────────────────────

async function networkFirst(request) {
  const cache = await caches.open(CACHE_NAME);

  try {
    const response = await fetch(request);
    if (response.ok) cache.put(request, response.clone());
    return response;
  } catch {
    const cached = await cache.match(request);
    if (cached) return cached;
    // Nothing in cache and network failed — let the error propagate
    throw new Error(`Network request failed and no cache available for: ${request.url}`);
  }
}

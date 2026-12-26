/*
 * Expense Tracker service worker.
 *
 * What it does:
 *  - Precaches a small branded offline page + app icons so a failed navigation
 *    still shows a helpful screen instead of the browser's error page.
 *  - Cache-first for immutable Next.js build assets (/_next/static/*) and icons.
 *  - Network-only for HTML navigations: household data is private and personal,
 *    so pages are never written to disk and a signed-out person can't open a
 *    cached page. Offline, navigations fall back to /offline.html.
 *
 * Bump SW_VERSION whenever the precache list or caching logic changes.
 */
const SW_VERSION = "v2";
const CACHE_PREFIX = "expense-tracker-";
const PRECACHE = `${CACHE_PREFIX}precache-${SW_VERSION}`;
const RUNTIME = `${CACHE_PREFIX}runtime-${SW_VERSION}`;
const OFFLINE_URL = "/offline.html";
const PRECACHE_URLS = [
  OFFLINE_URL,
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/icon-maskable-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(PRECACHE)
      .then((cache) =>
        cache.addAll(
          PRECACHE_URLS.map((url) => new Request(url, { cache: "reload" })),
        ),
      )
      .then(() => {
        // Don't call skipWaiting(): an already-open tab keeps its current worker
        // until it's closed, so a mid-session deploy never swaps assets under it.
      }),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter(
              (key) =>
                key.startsWith(CACHE_PREFIX) && key !== PRECACHE && key !== RUNTIME,
            )
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

/** Immutable build output and app icons are safe to serve cache-first. */
function isCacheableAsset(pathname) {
  return (
    pathname.startsWith("/_next/static/") ||
    pathname === "/icon.png" ||
    pathname === "/apple-icon.png" ||
    pathname === "/favicon.ico" ||
    pathname === "/icons/icon-192.png" ||
    pathname === "/icons/icon-512.png" ||
    pathname === "/icons/icon-maskable-512.png" ||
    pathname === "/icons/shortcut-96.png"
  );
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }
  if (url.origin !== self.location.origin) return;

  // Page loads: always go to the network. Offline -> branded fallback page.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(async () => {
        const offline = await caches.match(OFFLINE_URL, { cacheName: PRECACHE });
        return (
          offline ||
          new Response("You're offline. Check your connection and try again.", {
            status: 503,
            headers: { "Content-Type": "text/plain; charset=utf-8" },
          })
        );
      }),
    );
    return;
  }

  if (!isCacheableAsset(url.pathname)) return;

  event.respondWith(
    caches.open(RUNTIME).then(async (cache) => {
      const cached = await cache.match(request);
      if (cached) return cached;
      try {
        const response = await fetch(request);
        if (response && response.ok && response.type === "basic") {
          try {
            await cache.put(request, response.clone());
          } catch {
            // Cache quota / unsupported response — still return the network copy.
          }
        }
        return response;
      } catch {
        return new Response("", { status: 504, statusText: "Offline" });
      }
    }),
  );
});

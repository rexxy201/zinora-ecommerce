const CACHE_VERSION = "zinora-pwa-v3";
const STATIC_CACHE = `${CACHE_VERSION}-static`;
const IMAGE_CACHE = `${CACHE_VERSION}-images`;
const PAGE_CACHE = `${CACHE_VERSION}-pages`;

const MAX_IMAGE_ENTRIES = 80;
const MAX_PAGE_ENTRIES = 30;
const NAV_TIMEOUT_MS = 4500;

const PRECACHE_URLS = [
  "/offline",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/images/men-kaftan.jpg",
  "/images/women-dress.jpg",
  "/images/children-set.jpg",
  "/images/atelier-craft.jpg",
  "/images/men-agbada.jpg",
  "/images/women-adire.jpg",
  "/images/women-boubou.jpg",
  "/images/men-linen.jpg",
];

async function trimCache(cacheName, maxEntries) {
  try {
    const cache = await caches.open(cacheName);
    const keys = await cache.keys();
    if (keys.length > maxEntries) {
      const excess = keys.length - maxEntries;
      await Promise.all(keys.slice(0, excess).map((key) => cache.delete(key)));
    }
  } catch {
    // Ignore cache trim errors
  }
}

async function fetchWithTimeout(request, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(request, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function isSupabasePublicImage(url) {
  return (
    url.protocol === "https:" &&
    url.hostname.endsWith(".supabase.co") &&
    url.pathname.startsWith("/storage/v1/object/public/")
  );
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) =>
        Promise.allSettled(
          PRECACHE_URLS.map((url) =>
            cache.add(new Request(url, { cache: "reload" }))
          )
        )
      )
      .then(() => self.skipWaiting())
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
                key !== STATIC_CACHE &&
                key !== IMAGE_CACHE &&
                key !== PAGE_CACHE
            )
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  const sameOrigin = url.origin === self.location.origin;
  const supabaseImage = !sameOrigin && isSupabasePublicImage(url);

  if (!sameOrigin && !supabaseImage) return;

  // Never cache Admin Studio or API mutations/reads
  if (
    sameOrigin &&
    (url.pathname.startsWith("/api/") || url.pathname.startsWith("/admin"))
  ) {
    return;
  }

  // Images (same-origin + Supabase Storage public bucket): Cache-First with background refresh
  if (
    supabaseImage ||
    url.pathname.startsWith("/images/") ||
    url.pathname.startsWith("/uploads/") ||
    url.pathname.startsWith("/icons/")
  ) {
    event.respondWith(
      caches.open(IMAGE_CACHE).then(async (cache) => {
        const cached =
          (await cache.match(request)) || (await caches.match(request));
        const networkFetch = fetch(request)
          .then(async (res) => {
            if (res && (res.ok || res.type === "opaque")) {
              await cache.put(request, res.clone());
              await trimCache(IMAGE_CACHE, MAX_IMAGE_ENTRIES);
            }
            return res;
          })
          .catch(() => cached);

        if (cached) {
          event.waitUntil(networkFetch);
          return cached;
        }
        return networkFetch;
      })
    );
    return;
  }

  // Next.js static bundles & fonts: Cache-First
  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(
      caches.open(STATIC_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        if (cached) return cached;
        const res = await fetch(request);
        if (res && res.ok) await cache.put(request, res.clone());
        return res;
      })
    );
    return;
  }

  // App Router RSC payload fetches: Network-First into PAGE_CACHE
  if (request.headers.get("RSC") === "1") {
    event.respondWith(
      fetchWithTimeout(request, NAV_TIMEOUT_MS)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            event.waitUntil(
              caches.open(PAGE_CACHE).then(async (cache) => {
                await cache.put(request, copy);
                await trimCache(PAGE_CACHE, MAX_PAGE_ENTRIES);
              })
            );
          }
          return res;
        })
        .catch(async () => {
          const pageCache = await caches.open(PAGE_CACHE);
          const cached = await pageCache.match(request);
          return (
            cached ||
            new Response("Offline", {
              status: 503,
              headers: { "Content-Type": "text/plain" },
            })
          );
        })
    );
    return;
  }

  // HTML Navigation: Network-First with timeout fallback (PAGE_CACHE before STATIC_CACHE)
  if (
    request.mode === "navigate" ||
    request.headers.get("accept")?.includes("text/html")
  ) {
    event.respondWith(
      fetchWithTimeout(request, NAV_TIMEOUT_MS)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            event.waitUntil(
              caches.open(PAGE_CACHE).then(async (cache) => {
                await cache.put(request, copy);
                await trimCache(PAGE_CACHE, MAX_PAGE_ENTRIES);
              })
            );
          }
          return res;
        })
        .catch(async () => {
          const pageCache = await caches.open(PAGE_CACHE);
          const cached =
            (await pageCache.match(request)) ||
            (await pageCache.match(url.pathname)) ||
            (await caches.match("/offline")) ||
            (await pageCache.match("/"));
          return (
            cached ||
            new Response("Offline — please reconnect to view this page.", {
              status: 503,
              headers: { "Content-Type": "text/plain" },
            })
          );
        })
    );
  }
});

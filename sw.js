/* InteractUp Team Portal — Update-Safe Service Worker
 * - NEVER caches /api/* or Firebase/Auth requests (100% live real-time data).
 * - Network-first for HTML, JS, and CSS so new deploys reach every phone automatically.
 * - Caches only lightweight static app icons/assets for fast launch & offline resilience.
 */
const SW_VERSION = 'iu-pwa-v1';
const STATIC_CACHE = `iu-static-${SW_VERSION}`;
const SHELL_ASSETS = [
  '/manifest.json',
  '/assets/images/logo.png',
  '/assets/images/pwa-icon-192.png',
  '/assets/images/pwa-icon-512.png',
  '/assets/images/apple-touch-icon.png',
  '/favicon.ico'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then((cache) => cache.addAll(SHELL_ASSETS).catch(() => {}))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((k) => k.startsWith('iu-static-') && k !== STATIC_CACHE)
          .map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

// Handle real Web Push notifications for InteractUp reminders
self.addEventListener('push', (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch (_) {
    data = { body: event.data ? event.data.text() : 'Please check your InteractUp Team Portal.' };
  }
  const title = data.title || 'InteractUp Team Portal';
  const options = {
    body: data.body || 'Reminder: please submit your daily 24-hour update before 12:00 AM IST.',
    icon: '/assets/images/pwa-icon-192.png',
    badge: '/assets/images/pwa-icon-192.png',
    tag: data.tag || 'interactup-reminder',
    renotify: true,
    vibrate: [150, 80, 150],
    data: { url: data.url || '/committee?app=1' }
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || '/committee?app=1';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if (client.url && client.url.includes(self.location.origin) && 'focus' in client) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});

function shouldBypassCache(url, req) {
  if (req.method !== 'GET') return true;
  if (url.origin !== self.location.origin) return true;
  if (url.pathname.startsWith('/api/')) return true;
  if (url.pathname.startsWith('/__preview_')) return true;
  if (url.pathname === '/sw.js' || url.pathname === '/manifest.json') return true;
  return false;
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  let url;
  try {
    url = new URL(req.url);
  } catch {
    return;
  }

  // Always hit live network for APIs, Auth, cross-origin, and non-GET requests
  if (shouldBypassCache(url, req)) {
    return;
  }

  // Navigation requests (HTML): strictly network-first so updates arrive immediately
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req, { cache: 'no-store' })
        .catch(() => caches.match('/index.html'))
        .then((res) => res || new Response(
          '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Offline — InteractUp</title><style>body{font-family:system-ui,-apple-system,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100dvh;margin:0;background:#0f172a;color:#f8fafc;padding:24px;text-align:center}.card{max-width:340px;background:#1e293b;padding:24px;border-radius:16px}button{margin-top:14px;background:#4f46e5;color:#fff;border:0;border-radius:10px;padding:10px 18px;font-weight:700;font-size:15px}</style></head><body><div class="card"><h2>You are offline</h2><p>InteractUp Team Portal needs an internet connection for live data.</p><button onclick="location.reload()">Try Again</button></div></body></html>',
          { headers: { 'Content-Type': 'text/html; charset=utf-8' } }
        ))
    );
    return;
  }

  // Code assets (JS/CSS): network-first so new features never get stuck behind cache
  if (/\.(js|css)$/i.test(url.pathname)) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(STATIC_CACHE).then((cache) => cache.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(req))
    );
    return;
  }

  // Small static images/icons: cache-first with background refresh
  if (/\.(png|jpg|jpeg|svg|ico|webp)$/i.test(url.pathname)) {
    event.respondWith(
      caches.match(req).then((cached) => {
        const net = fetch(req).then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(STATIC_CACHE).then((cache) => cache.put(req, copy)).catch(() => {});
          }
          return res;
        }).catch(() => cached);
        return cached || net;
      })
    );
  }
});

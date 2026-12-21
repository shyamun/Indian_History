// Service worker: lets Itihāsa open and read without the internet.
// - The app itself (page, styles, scripts, map library, icons) and the small data files are
//   saved when the worker installs.
// - Pages, chapters, events, map years and fonts are saved the first time they are opened, so
//   anything read once can be read again offline. "Keep every chapter offline" in the layout
//   menu saves all of them at once (assets/js/offline.js).
// Scripts and styles are fetched fresh when online (so updates show at once) and fall back to
// the saved copy offline; content and data are served from the saved copy and refreshed in the
// background. Change VERSION when the list below changes.
const VERSION = 'v0.4-3';
const SHELL = `itihasa-shell-${VERSION}`;
const CONTENT = 'itihasa-content';

const SHELL_FILES = [
  './', 'index.html', 'manifest.webmanifest',
  'assets/css/app.css',
  'assets/vendor/maplibre-gl/maplibre-gl.css', 'assets/vendor/maplibre-gl/maplibre-gl.js',
  'assets/img/favicon.svg', 'assets/img/icon-192.png', 'assets/img/icon-512.png',
  ...['about', 'chapters', 'config', 'data', 'dynasty', 'emblem', 'event', 'events', 'freedom', 'glossary', 'i18n', 'layout',
    'main', 'map', 'names', 'offline', 'panel', 'person', 'portrait', 'reader', 'region', 'report', 'search', 'sources-drawer', 'state', 'timebar',
    'timeline', 'util'].map((m) => `assets/js/${m}.js`),
];

const CONTENT_FILES = [
  'data/connections.json', 'data/dynasties.json', 'data/places.json', 'data/polity_names.json',
  'data/portraits.json', 'data/regions.json', 'data/state_rulers.json', 'data/states.json',
  'data/basemap/land.geojson', 'data/basemap/lakes.geojson', 'data/basemap/rivers.geojson',
  'data/territories/index.json', 'data/territories/modern.geojson',
  'content/chapters/index.json', 'content/events/index.json', 'content/people/index.json',
  'content/people/links/en.json', 'content/dynasties/index.json',
  'content/i18n/glossary.json', 'content/search/en.json', 'content/freedom/index.json',
  ...['en', 'hi', 'kn', 'ta', 'te', 'ml'].map((l) => `content/i18n/${l}.json`),
  ...Array.from({ length: 14 }, (_, i) => `content/chapters/ch${String(i).padStart(2, '0')}.json`),
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const shell = await caches.open(SHELL);
    await shell.addAll(SHELL_FILES);
    const content = await caches.open(CONTENT);
    // Content files are saved one by one, so one missing file does not stop the install.
    await Promise.all(CONTENT_FILES.map((f) => content.add(f).catch(() => null)));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((n) => n.startsWith('itihasa-shell-') && n !== SHELL).map((n) => caches.delete(n)));
    await self.clients.claim();
  })());
});

function isShell(url) {
  return url.pathname.endsWith('/') || /\.(html|js|css|webmanifest)$/.test(url.pathname);
}

async function networkFirst(request) {
  const cache = await caches.open(SHELL);
  try {
    const res = await fetch(request);
    if (res.ok) cache.put(request, res.clone());
    return res;
  } catch (err) {
    const hit = await caches.match(request, { ignoreSearch: true });
    if (hit) return hit;
    if (request.mode === 'navigate') {
      const page = await caches.match('index.html');
      if (page) return page;
    }
    throw err;
  }
}

async function staleWhileRevalidate(request, event) {
  const cache = await caches.open(CONTENT);
  const hit = await cache.match(request, { ignoreSearch: true });
  const refresh = fetch(request).then((res) => {
    if (res.ok) cache.put(request, res.clone());
    return res;
  });
  if (hit) {
    event.waitUntil(refresh.catch(() => null));
    return hit;
  }
  return refresh;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // reports, Wikipedia and other sites go straight to the network
  if (request.mode === 'navigate' || isShell(url)) {
    event.respondWith(networkFirst(request));
  } else {
    event.respondWith(staleWhileRevalidate(request, event));
  }
});

const cacheName = 'kpix-iphone-local-1.67.0';
const scopePath = new URL(self.registration.scope).pathname;
const paths = [scopePath, scopePath + 'kpix.webmanifest', scopePath + 'kpix-192.png', scopePath + 'kpix-512.png', scopePath + 'kz-audios-1.js', scopePath + 'kz-audios-2.js', scopePath + 'kz-audios-3.js', scopePath + 'kz-audios-4.js', scopePath + 'kz-anim.js'];

self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(cacheName);
  const responses = await Promise.all(paths.map(path => fetch(path, {cache: 'reload'})));
  if (responses.some((response, index) => !response.ok || new URL(response.url).pathname !== paths[index]) ||
      !(await responses[0].clone().text()).includes('id="quickPhoneBackup"')) {
    throw new Error('A instalação deve ser feita com o KPix aberto.');
  }
  await Promise.all(responses.map((response, index) => cache.put(paths[index], response)));
  await self.skipWaiting();
})()));

self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const key of await caches.keys()) {
    if (key.startsWith('kpix-iphone-local-') && key !== cacheName) await caches.delete(key);
  }
  await self.clients.claim();
})()));

self.addEventListener('fetch', event => {
  const {request} = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  const path = request.mode === 'navigate' && [scopePath, scopePath + 'index.html'].includes(url.pathname) ? scopePath : url.pathname;
  if (!paths.includes(path)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    const cached = await cache.match(path);
    return cached || fetch(request);
  })());
});

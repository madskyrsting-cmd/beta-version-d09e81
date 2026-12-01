// Kragnæs Landsby – enkel offline-understøttelse uden at fryse nyheder og arrangementer.
const CACHE = 'kragnaes-app-v1';
const OFFLINE = ['./','./index.html','./styles.css','./site.js','./favicon.svg','./app-icon-192.png','./manifest.webmanifest'];
self.addEventListener('install', event => {
 event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(OFFLINE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
 event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
 const req = event.request;
 if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
 event.respondWith(fetch(req).then(response => {
  if(response.ok && (req.mode === 'navigate' || /\.(?:css|js|svg|png|jpg|webp)$/.test(new URL(req.url).pathname))) {
   const copy=response.clone(); caches.open(CACHE).then(cache => cache.put(req,copy)).catch(()=>{});
  }
  return response;
 }).catch(async () => {
  const match=await caches.match(req);
  return match || (req.mode === 'navigate' ? await caches.match('./index.html') : Response.error());
 }));
});

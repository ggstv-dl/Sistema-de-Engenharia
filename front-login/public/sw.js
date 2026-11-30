const CACHE = 'engenharia-shell-__BUILD_ID__';
const ASSETS = __PRECACHE__;
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)));});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('engenharia-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url);
  // Somente o aplicativo estático. APIs, fotos e documentos nunca vão para este cache.
  if(event.request.method!=='GET'||url.origin!==self.location.origin||url.pathname.startsWith('/api/')||url.pathname.startsWith('/uploads/'))return;
  if(event.request.mode==='navigate') {event.respondWith(fetch(event.request).catch(()=>caches.match('/index.html')));return;}
  if(ASSETS.includes(url.pathname))event.respondWith(caches.match(event.request, { ignoreVary: true }).then(cached=>cached||fetch(event.request)));
});

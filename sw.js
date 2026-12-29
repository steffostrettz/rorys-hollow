const CACHE='rory-hollow-live-offline-v1';
self.addEventListener('install',e=>{self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url), scope=new URL(self.registration.scope);
 if(e.request.method!=='GET'||u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname)||u.pathname.startsWith(scope.pathname+'dev/')||u.pathname.endsWith('/version.json'))return;
 e.respondWith((async()=>{const cache=await caches.open(CACHE);try{const response=await fetch(e.request);if(response.ok&&response.type==='basic'){await cache.put(e.request,response.clone());if(e.request.mode==='navigate')await cache.put(scope.href,response.clone());}return response;}catch(err){const saved=await cache.match(e.request);if(saved)return saved;if(e.request.mode==='navigate'){const home=await cache.match(scope.href);if(home)return home;}return new Response('Offline: this resource has not been saved yet.',{status:503});}})());
});
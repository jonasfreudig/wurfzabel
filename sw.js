// Newest version when online, saved copy when not.
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open('bg').then(c=>c.addAll(['./','engine.js','net.js','lessons.js','lessons_de.js','link.js','app.js','font.woff2','bold.woff2','display.woff2'])))});
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open('bg').then(k=>k.put(e.request,c))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});

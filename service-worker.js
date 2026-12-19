const C='jee-pcm-6',FILES=['./','index.html','css/styles.css','js/storage.js','js/app.js','data/syllabus.json','data/formulas.json','manifest.json','assets/icon-192.png','assets/icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('jee-pcm-')&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
// Network first, so updates arrive; cache when offline.
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||!e.request.url.startsWith(self.location.origin))return;
e.respondWith(fetch(e.request).then(r=>{if(r.ok){const copy=r.clone();caches.open(C).then(c=>c.put(e.request,copy))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});

const V='swastha-v59';
const SHELL=['./','index.html','order.html','contact.html','assets/site.css','assets/site.js','assets/install.js','assets/showcase.js','manifest.webmanifest','icon-192.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
/* network first so updates show straight away; saved copy only when offline. Videos are not cached (range requests). */
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);if(u.origin!==location.origin||u.pathname.endsWith('.mp4'))return;
  e.respondWith(fetch(r,{cache:'no-cache'}).then(x=>{
    if(x.ok&&x.type==='basic'){const c=x.clone();caches.open(V).then(h=>h.put(r,c))}
    return x;
  }).catch(()=>caches.match(r).then(m=>m||(r.mode==='navigate'?caches.match('order.html'):undefined))));
});

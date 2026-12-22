const cacheName='mosaico-navidad-230'
const assets=['./','navidad.js','motor.js','combinar.js','combinar.css','icon.svg','app.webmanifest',...Array.from({length:6},(_,i)=>'art'+i+'.jpg')]
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(assets)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!assets.some(p=>new URL(p,self.registration.scope).href===e.request.url))return
 e.respondWith(caches.open(cacheName).then(async c=>await c.match(e.request)||fetch(e.request)))
})

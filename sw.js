const cacheName='mosaico-240'
const assets=['./','mosaico.css','mosaico.js','navidad.js','motor.js','combinar.js','combinar.css','letra.woff2','icon.svg','icon-180.png','icon-512.png','app.webmanifest',...Array.from({length:12},(_,i)=>'art'+i+'.jpg')]
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(assets.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('mosaico-')&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!assets.some(p=>new URL(p,self.registration.scope).href===e.request.url))return
 e.respondWith(caches.open(cacheName).then(async c=>await c.match(e.request)||fetch(e.request)))
})

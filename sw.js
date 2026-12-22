self.addEventListener('install',e=>e.waitUntil(caches.open('mosaico1').then(c=>c.addAll(['./','icon.svg','app.webmanifest']))))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return
 e.respondWith(fetch(e.request).catch(()=>caches.match(e.request)))
})

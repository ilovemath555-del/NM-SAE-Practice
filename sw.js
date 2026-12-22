const C='sae-v12',F=['./','index.html','manifest.webmanifest','icon-180.png','icon-512.png','img/nmj.jpg','img/node.jpg','img/dgc.jpg','img/plexus.jpg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!=='sae-vid').map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
// Pages: try the network first so updates arrive, fall back to the cache offline. Other files: cache first.
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;
  if(r.mode==='navigate'){const cached=()=>caches.match('index.html',{ignoreSearch:true});
    const net=fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put('index.html',cp))}return res});
    e.respondWith(Promise.race([net,new Promise(ok=>setTimeout(ok,4000)).then(cached)]).then(x=>x||net).catch(()=>cached().then(x=>x||net)));return}
  // Videos live in their own cache so updates keep them.
  if(r.url.includes('/vid/')){e.respondWith(caches.open('sae-vid').then(c=>c.match(r,{ignoreSearch:true}).then(x=>x||fetch(r).then(res=>{if(res.ok)c.put(r,res.clone());return res}))));return}
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(x=>x||fetch(r)))});

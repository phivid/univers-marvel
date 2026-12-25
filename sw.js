/* Service worker : rend le site installable et utilisable hors-ligne dès la première visite (réseau d'abord) */
const C='um-v3';
/* Tout fichier nécessaire à l'application doit figurer ici */
const FILES=['./','index.html','nav.js','recherche.js','app.js','install.js','vendor/d3.min.js','fonts/fonts.css','fonts/anton-latin.woff2','fonts/anton-latin-ext.woff2','fonts/source-sans-3-latin.woff2','fonts/source-sans-3-latin-ext.woff2','chars.json','bios.json','fiches.json','land.json','manifest.webmanifest','icons/icon-32.png','icons/icon-180.png','icons/icon-192.png','icons/icon-512.png','icons/icon-maskable-512.png'];
/* cache:'reload' évite de stocker une copie périmée du cache HTTP */
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res})
  .catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||(r.mode==='navigate'?caches.match('index.html'):Response.error()))))});

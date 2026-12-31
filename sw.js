/* Service worker : rend le site installable et utilisable hors-ligne dès la première visite (réseau d'abord) */
importScripts('pages.js');
const C='um-v6';
/* Portraits déjà vus, gardés à part : ils survivent aux mises à jour de l'application */
const P='um-portraits',HOTES=['cdn.marvel.com','upload.wikimedia.org','static.wikia.nocookie.net'];
/* Au-delà de ce délai sans réponse, la page s'ouvre avec la copie locale */
const DELAI=3000;
/* Tout fichier nécessaire à l'application doit figurer ici */
const FILES=['./','index.html','nav.js','recherche.js','diagrammes.js','timeline.js','pages.js','app.js','install.js','vendor/d3.min.js','fonts/fonts.css','fonts/anton-latin.woff2','fonts/anton-latin-ext.woff2','fonts/source-sans-3-latin.woff2','fonts/source-sans-3-latin-ext.woff2','chars.json','bios.json','fiches.json','land.json','manifest.webmanifest','icons/icon-32.png','icons/icon-180.png','icons/icon-192.png','icons/icon-512.png','icons/icon-maskable-512.png'];
/* cache:'reload' évite de stocker une copie périmée du cache HTTP */
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==C&&n!==P).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
/* Un portrait ne change pas : la copie locale d'abord. La demande est faite en mode « cors » (les hébergeurs autorisés
   l'autorisent), sinon le navigateur ne sait pas la taille de l'image et la compte plusieurs Mo dans son quota */
function portrait(e){const url=e.request.url;
 return caches.open(P).then(c=>c.match(url).then(m=>m||fetch(url,{mode:'cors',credentials:'omit',referrerPolicy:'no-referrer'})
  .then(res=>{if(res.ok)e.waitUntil(c.put(url,res.clone()).catch(()=>{}));return res},()=>fetch(e.request))))}
/* Pages ouvertes avec la copie locale faute de réseau : leurs fichiers en viennent aussi, pour rester d'une même version */
const lentes=new Set();
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;
 const u=new URL(r.url);
 if(u.origin!==location.origin){if(r.destination==='image'&&HOTES.includes(u.hostname))e.respondWith(portrait(e));return}
 const reseau=fetch(r);
 /* La copie est mise à jour même quand la réponse du réseau arrive trop tard pour être affichée */
 e.waitUntil(reseau.then(res=>{if(!res.ok)return;const cp=res.clone();return caches.open(C).then(c=>c.put(r,cp))}).catch(()=>{}));
 /* Sans copie de la page d'une fiche, la même fiche s'ouvre dans l'application */
 const racine=new URL('./',location).pathname,chemin=u.pathname.slice(racine.length);
 const accueil=()=>/^(index\.html)?$/.test(chemin)?caches.match('index.html'):Response.redirect(racine+(self.umFiche(chemin)||''));
 const copie=()=>caches.match(r,{ignoreSearch:true}).then(m=>m||(r.mode==='navigate'?accueil():undefined));
 const direct=()=>reseau.catch(()=>copie().then(m=>m||Response.error()));
 if(r.mode==='navigate'){
  e.respondWith(new Promise((ok,non)=>{
   const t=setTimeout(()=>copie().then(m=>{if(m){lentes.add(e.resultingClientId);ok(m)}}),DELAI);
   direct().then(res=>{clearTimeout(t);ok(res)},non)}))}
 else if(lentes.has(e.clientId))e.respondWith(copie().then(m=>m||direct()));
 else e.respondWith(direct())});

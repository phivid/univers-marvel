{
/* ---------- DIAGRAMMES EN VOLUME ----------
   Moteur commun à tous les diagrammes : 3D, 2D et, pour une chronologie, tunnel. Sans bibliothèque.
   Le décor et les traits sont dessinés sur un canvas ; les nœuds (portraits, lieux, numéros) restent de vrais liens et boutons,
   posés par-dessus et déplacés avec la caméra : clavier, lecteurs d'écran et texte net sont conservés.
   app.js décrit un diagramme (« spec ») :
     nom, vues, noeuds [{html, r}], liens [{a, b, col, tiret, fl, g}] entre deux nœuds,
     plat(l) : la version à plat pour une largeur l   -> {W, H, q:[[x,y]], k:[[p0,p1,p2,p3]]}
     volume(l) : la version en volume                 -> {p:[[x,y,z]], k:[[p0,p1,p2,p3]]}
     sur : nœuds posés sur un trait {nœud: [lien, place à plat]} ; leur place en volume est calculée
     temps : une chronologie, que la caméra parcourt  -> {portes:[[x, texte]], noms:[[année, nom]], rayon,
             rails:[{nom, y, p:[y,z]}] : une ligne nommée par sorte d'élément, tri : noms triés à plat aussi}
     depart : étape où une chronologie s'ouvre ; arrive(étape, scène) : le lecteur vient de s'y rendre
     loin : un diagramme de la page, placé seulement à l'approche de l'écran (sa hauteur est réservée)
     taille : taille des portraits en volume (1 : comme à plat) ; haut : hauteur du dessin en volume (hautM : sur un cadre étroit)
     face : l'angle de départ reste proche de celui-ci (deux camps face à face), au lieu d'être choisi sur tout le tour
     traces [{col, larg, tiret}] : lignes de décor ; leurs points sont dans « t » de plat() et volume()
     faces [{col, o (ombre, 0 à 1), n (nœud lié)}] : surfaces pleines ; leurs sommets sont dans « f » de plat() et volume()
     fils [[a, b]] : liens fins et droits, dessinés d'un trait (réseaux de plusieurs centaines de liens)
     un nœud « pt » (noeuds[].pt, couleur noeuds[].col) est un simple point, dessiné sur le canvas ; pendant un mouvement son nom l'est aussi,
       et son lien ou bouton ne reprend sa place qu'à l'arrêt : des centaines d'éléments déplacés à chaque image saccaderaient
     tri : noms triés à plat aussi ; noeuds[].centre : son nom est écrit dans sa boule et passe avant les autres ; oeil {yaw, pitch} : angle de départ imposé
     tourne(dt, plat, volume), actif() : mouvement continu, tant que actif() le permet
     feuille : HTML qui tient lieu de vue à plat (les graphiques à barres) ; noeuds[].dessus : nom au-dessus du nœud
     panneau : HTML placé sous le dessin ; clic(bouton, scène) : un nœud qui est un bouton a été touché.
   Repère : x vers la droite, y vers le bas, z la profondeur ; « m » vaut 0 en volume et 1 à plat. */
/* PETIT : taille des portraits en volume, par rapport à la version à plat */
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches,F=720,TOUR=Math.PI*2,PETIT=.8;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ico=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const GRAND='M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',CROIX='M6 6l12 12M18 6 6 18';
const NOMV={'3d':'3D','2d':'2D',tunnel:'Tunnel'};

/* Ciel étoilé, commun à la Timeline et aux diagrammes */
const ciel=[...Array(170)].map((_,k)=>{const s=n=>{const v=Math.sin(k*n)*43758.5;return v-Math.floor(v)};return[s(12.9)*6.283,(s(78.2)-.5)*2.6,s(37.7)*1.5+.4,s(3.3)*.6+.2]});
function fond(x,W,H,yaw,pitch,dec=0){x.fillStyle='#07060b';x.fillRect(0,0,W,H);const M=Math.max(W,H);
 for(const [a,b,c,r] of [[.2,.25,'#4a1a5c',.75],[.85,.7,'#12305e',.8],[.6,.1,'#5c1520',.55]]){const px=W*a-yaw*W*.12,py=H*b-pitch*H*.2,g=x.createRadialGradient(px,py,0,px,py,M*r);g.addColorStop(0,c+'59');g.addColorStop(1,c+'00');x.fillStyle=g;x.fillRect(0,0,W,H)}
 x.fillStyle='#fff';for(const [a,b,r,o] of ciel){let u=(a-yaw-dec)%6.283;if(u<0)u+=6.283;x.globalAlpha=o;x.fillRect((u/6.283*1.6-.3)*W,(b/2.6+.5)*H*1.4-H*.2-pitch*H*.35,r,r)}x.globalAlpha=1}

/* app.js écrit une fiche d'un seul bloc : poser() rend l'emplacement, monter() installe les scènes une fois le bloc en place */
const attente=new Map();let numero=0;
function poser(s){const id='dg'+(++numero);attente.set(id,s);return `<div class="dg" data-dg="${id}" data-vue="${s.vue||'3d'}" role="group" aria-label="${esc(s.nom)}"></div>`}
function monter(el){const L=[];el.querySelectorAll('[data-dg]').forEach(h=>{const s=attente.get(h.dataset.dg);attente.delete(h.dataset.dg);h.removeAttribute('data-dg');if(s)L.push(scene(h,s))});return L}

const mel=(a,b,m)=>a+(b-a)*m;
const bez=(k,t)=>{const u=1-t,a=u*u*u,b=3*u*u*t,c=3*u*t*t,d=t*t*t;return[0,1,2].map(i=>a*(k[0][i]||0)+b*(k[1][i]||0)+c*(k[2][i]||0)+d*(k[3][i]||0))};
/* Un trait droit, ou bombé par un seul point (courbe quadratique), ramené à quatre points */
const droit=(a,b)=>[a,a.map((v,i)=>mel(v,b[i],1/3)),a.map((v,i)=>mel(v,b[i],2/3)),b];
const bombe=(a,c,b)=>[a,a.map((v,i)=>v+(c[i]-v)*2/3),b.map((v,i)=>v+(c[i]-v)*2/3),b];

const plein=document.getElementById('dgdlg');let ouverte=null;
plein.addEventListener('close',()=>{ouverte?.retour();ouverte=null});

/* Espaces insécables dans les guillemets et avant » ; : ! ? : aucun signe ne reste seul en bout de ligne.
   Fait sur le texte affiché, pas sur les données, dont les titres servent de clés */
function typo(el){const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);for(let n;n=w.nextNode();){
 const t=n.data.replace(/« /g,'«\u00a0').replace(/ (?=[»;:!?])/g,'\u00a0');if(t!==n.data)n.data=t}}

function scene(h,s){
 const vues=s.vues||['3d','2d'],T=s.temps,N=s.noeuds;
 h.innerHTML=`<div class="dgh"><div class="tlv" role="group" aria-label="Vue">${vues.map(v=>`<button type="button" data-v="${v}" aria-pressed="false">${NOMV[v]}</button>`).join('')}</div><button type="button" class="dge" aria-label="Plein écran" title="Plein écran">${ico(GRAND)}</button></div>
 ${s.feuille?`<div class="dgb">${s.feuille}</div>`:''}<div class="dgz"><canvas aria-hidden="true"></canvas><div class="dgl">${N.map(n=>n.html).join('')}</div>${T?.rails?T.rails.map(l=>`<span class="dgr">${esc(l.nom)}</span>`).join(''):''}${T?'<p class="dga" aria-hidden="true"></p>':''}</div>
 ${T?`<div class="dgt"><input type="range" min="0" max="${N.length-1}" step="1" value="0" aria-label="Avancer dans la chronologie"></div>`:''}
 <div class="dgp" role="group" aria-label="Déplacements">${T?`<button type="button" data-m="recule" aria-label="Étape précédente" title="Étape précédente">${ico('M19 12H5m6-6-6 6 6 6')}</button><button type="button" data-m="avance" aria-label="Étape suivante" title="Étape suivante">${ico('M5 12h14m-6-6 6 6-6 6')}</button>`:''}<button type="button" data-m="gauche" aria-label="Tourner vers la gauche" title="Tourner vers la gauche">${ico('M4 5v5h5M4.6 15a8 8 0 1 0 1.2-8.3L4 10')}</button><button type="button" data-m="droite" aria-label="Tourner vers la droite" title="Tourner vers la droite">${ico('M20 5v5h-5M19.4 15a8 8 0 1 1-1.2-8.3L20 10')}</button><button type="button" data-m="loin" aria-label="S’éloigner" title="S’éloigner">${ico('M5 12h14')}</button><button type="button" data-m="pres" aria-label="Se rapprocher" title="Se rapprocher">${ico('M5 12h14M12 5v14')}</button><button type="button" data-m="cadre" aria-label="Revenir à la vue de départ" title="Revenir à la vue de départ">${ico('M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7M12 2v4M12 18v4M2 12h4M18 12h4')}</button></div>${s.panneau||''}`;
 typo(h);
 const petit=s.taille||PETIT,zone=h.querySelector('.dgz'),cv=h.querySelector('canvas'),x=cv.getContext('2d'),els=[...h.querySelector('.dgl').children],noms=els.map(e=>e.querySelector('.nm')),reg=h.querySelector('input[type=range]'),an=h.querySelector('.dga'),rails=[...h.querySelectorAll('.dgr')];
 let vue=s.vue||vues[0],W=0,H=0,DPR=1,plat,vol,mes=[],groupe=null,vise=-1,raf=0,av=0,vue1=false,vif=6,rang=s.depart||0,cible=rang,dit=rang,agi=false,pret=false,jeu=!!s.tourne&&!RM,retenus=null,marque;const nuee=N.length>90,points=N.some(n=>n.pt);
 const cam={x:0,y:0,z:0,yaw:0,pitch:0,D:900,m:vue==='2d'?1:0},but={...cam};

 /* ----- Projection ----- */
 let cy=1,sy=0,cp=1,sp=0,X=0,Y=0,P=0;
 const regard=c=>{cy=Math.cos(c.yaw);sy=Math.sin(c.yaw);cp=Math.cos(c.pitch);sp=Math.sin(c.pitch)};
 const proj=(c,a,b,d)=>{const dx=a-c.x,dy=b-c.y,dz=d-c.z,u=dx*cy-dz*sy,z=dx*sy+dz*cy,v=dy*cp-z*sp;P=c.D+dy*sp+z*cp;if(P<12)return false;const e=F/P;X=W/2+u*e;Y=H/2+v*e;return true};
 const lieu=i=>{const l=s.sur?.[i];if(l){const a=bez(vol.k[l[0]],l[2]??.5),b=bez(plat.k[l[0]],l[1]);return a.map((v,j)=>mel(v,b[j],cam.m))}const a=vol.p[i],b=plat.q[i];return[mel(a[0],b[0],cam.m),mel(a[1],b[1],cam.m),mel(a[2],0,cam.m)]};
 const brume=()=>Math.max(.25,Math.min(1,1.06-Math.max(0,P-cam.D)/(T?cam.D*2.2+200:cam.D*1.1)));

 /* ----- Cadrages ----- */
 function cadrer(v){
  if(T){const p=v==='2d'?plat.q[rang]:vol.p[rang];return v==='2d'?{x:p[0],y:plat.H/2,z:0,yaw:0,pitch:0,D:F/(plein.contains(h)?Math.max(1,Math.min(1.5,H/plat.H)):1),m:1}:v==='tunnel'?{x:p[0]-(T.recul||150),y:-26,z:0,yaw:Math.PI/2,pitch:.06,D:200,m:0}:{x:p[0],y:T.y||0,z:0,yaw:-.62,pitch:.3,D:T.D||(W<640?860:780),m:0}}
  if(v==='2d'){const e=Math.max(Math.min(1.4,W/plat.W,H/plat.H),Math.min(.8,W/plat.W));return{x:plat.W/2,y:plat.H/2,z:0,yaw:0,pitch:0,D:F/e,m:1}}
  const cle=W+'x'+H;if(cadrer.cle===cle)return{...cadrer.vu};
  /* Assez loin pour que rien ne sorte du cadre, noms compris, pendant un tour complet (« face » : autour de l'angle de départ seulement) */
  const c={x:0,y:0,z:0,yaw:0,pitch:s.face===undefined?.24:.16,D:0,m:0},ys=vol.p.filter((_,i)=>!s.sur?.[i]).map(p=>p[1]);c.y=(Math.min(...ys)+Math.max(...ys))/2+10;
  const extremes=(f,n)=>vol.p.map((v,i)=>[f(v),i]).sort((a,b)=>b[0]-a[0]).slice(0,n).map(v=>v[1]),bords=nuee?[...new Set([...extremes(v=>Math.hypot(v[0],v[2]),50),...extremes(v=>Math.abs(v[1]),30)])]:vol.p.map((_,i)=>i),coins=(vol.f||[]).flat();
  const angles=s.face===undefined?[...Array(24)].map((_,a)=>a/24*TOUR-Math.PI):[-.12,-.06,0,.06,.12].map(a=>a+s.face);
  const hauts=s.oeil?[s.oeil.pitch]:s.face===undefined?[.24,.42,.08]:[.16];
  for(c.D=260;c.D<4000;c.D*=1.04){let ok=true;for(const pitch of hauts)for(let a=0;a<angles.length&&ok;a+=s.face===undefined?2:1){regard({...c,pitch,yaw:angles[a]});for(const i of bords){if(s.sur?.[i])continue;if(!proj(c,...vol.p[i])){ok=false;break}const r=(N[i].r||20)*F/P*petit,w=Math.max(r,Math.min(62,mes[i][0]/2)*.85);if(X-w<4||X+w>W-4||Y-r<6||Y+r>H-34){ok=false;break}}if(ok)for(const v of coins)if(!proj(c,...v)||X<6||X>W-6||Y<6||Y>H-8){ok=false;break}}if(ok)break}
  /* L'angle de départ est celui où le moins de portraits et de noms se cachent */
  let mieux=1e9,pi=c.pitch;if(s.oeil||nuee){c.yaw=s.oeil?.yaw??.4;pi=s.oeil?.pitch??.24}else for(const pitch of hauts)for(const a of angles){regard({...c,pitch,yaw:a});const l=[];vol.p.forEach((p,i)=>{if(s.sur?.[i])return;proj(c,...p);const r=(N[i].r||0)*F/P*petit;l.push({X,Y,P,r,w:mes[i][0]/2,g:mes[i][1]})});let n=0;
   for(const u of l)for(const v of l){if(u.P<=v.P)continue;const d=Math.hypot(u.X-v.X,u.Y-v.Y);if(d<u.r+v.r)n+=(u===l[0]&&s.face===undefined?16:2)*(1-d/(u.r+v.r))+.4;const y=u.Y+u.r+4;if(Math.abs(u.X-v.X)<u.w+v.w&&Math.abs(y-(v.Y+v.r+4))<Math.max(u.g,v.g)||Math.abs(u.X-v.X)<u.w+v.r&&v.Y+v.r>y&&v.Y-v.r<y+u.g)n+=1}
   if(n<mieux-.01){mieux=n;c.yaw=a;pi=pitch}}c.pitch=pi;
  /* Chaque numéro glisse sur son trait jusqu'à l'endroit où il ne couvre ni un portrait, ni un autre numéro */
  if(s.sur){regard(c);const pris=[];vol.p.forEach((p,i)=>{if(!s.sur[i]&&proj(c,...p))pris.push([X,Y,(N[i].r||0)*F/P*petit+15])});
   Object.values(s.sur).forEach(l=>{let mt=.5,md=-1e9,mp;for(let t=.16;t<.85;t+=.04){if(!proj(c,...bez(vol.k[l[0]],t)))continue;const d=Math.min(8,...pris.map(q=>Math.hypot(q[0]-X,q[1]-Y)-q[2]))-Math.abs(t-.5)*4;if(d>md){md=d;mt=t;mp=[X,Y,27]}}l[2]=mt;if(mp)pris.push(mp)})}
  cadrer.cle=cle;cadrer.vu={...c};return c}
 const feuille=()=>s.feuille&&vue==='2d';
 function changer(v,saute){const deLaFeuille=feuille();vue=v;h.dataset.vue=v;h.querySelectorAll('.tlv button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===v)));
  h.querySelectorAll('[data-m=gauche],[data-m=droite]').forEach(b=>{b.disabled=v!=='3d'});if(feuille())return;taille();
  cam.yaw=((cam.yaw+Math.PI)%TOUR+TOUR)%TOUR-Math.PI;vif=T?4.5:5.5;Object.assign(but,cadrer(v));if(deLaFeuille&&!saute&&!RM){Object.assign(cam,but);cam.yaw-=.9;cam.D*=1.4}else if(saute||RM||cam.m&&s.feuille)Object.assign(cam,but);sale()}

 /* ----- Dessin ----- */
 function dessine(fin=true){regard(cam);h.classList.toggle('vole',!fin);x.setTransform(DPR,0,0,DPR,0,0);fond(x,W,H,cam.yaw,cam.pitch,T?cam.x*.0004:0);x.lineCap='round';x.lineJoin='round';
  const pos=N.map((n,i)=>{const p=lieu(i),ok=proj(cam,...p);return{ok,X,Y,P,s:ok?F/P*(T?1:mel(petit,1,cam.m)):0,a:ok?brume():0}});
  const pris=T?.rails?lignes():[];if(T)portes();
  if(s.faces)faces();if(s.traces)s.traces.forEach((t,j)=>{const a=vol.t[j],b=s.feuille?a:plat.t[j];x.strokeStyle=t.col;x.lineWidth=(t.larg||1.4)*(t.gros?F/cam.D:1);x.setLineDash(t.tiret||[]);let av=null;
   for(let i=0;i<a.length;i++){if(!proj(cam,mel(a[i][0],b[i][0],cam.m),mel(a[i][1],b[i][1],cam.m),mel(a[i][2],0,cam.m))){av=null;continue}const q=[X,Y];if(av){x.globalAlpha=(t.a||.7)*Math.max(.35,brume());x.beginPath();x.moveTo(...av);x.lineTo(...q);x.stroke()}av=q}x.setLineDash([]);x.globalAlpha=1});
  if(s.fils){const dedans=[],reste=[];s.fils.forEach(l=>(retenus?retenus.has(l[0])&&retenus.has(l[1]):vise>=0&&(l[0]===vise||l[1]===vise))?dedans.push(l):reste.push(l));
   for(const [L,al,larg] of [[reste,retenus||vise>=0?.07:.2,1],[dedans,.85,1.6]]){x.strokeStyle='#b9b3c6';x.globalAlpha=al;x.lineWidth=larg;x.beginPath();for(const [a,b] of L){const A=pos[a],B=pos[b];if(A.ok&&B.ok){x.moveTo(A.X,A.Y);x.lineTo(B.X,B.Y)}}x.stroke()}x.globalAlpha=1}
  /* Traits : coupés au bord des portraits ; un petit point marque chaque trait qui s'y attache, pour ne pas lui attribuer ceux qui passent derrière */
  s.liens.forEach((l,j)=>{const a=vol.k[j],b=plat.k[j],k=a.map((q,i)=>[0,1,2].map(c=>mel(q[c]||0,b[i][c]||0,cam.m))),A=pos[l.a],B=pos[l.b],ra=(N[l.a].r||0)*A.s+4,rb=(N[l.b].r||0)*B.s+4,pts=[],sur=t=>proj(cam,...bez(k,t/30)),couvert=()=>Math.hypot(X-A.X,Y-A.Y)<ra||Math.hypot(X-B.X,Y-B.Y)<rb,
    /* Le point exact où le trait quitte un portrait, entre un pas dedans et un pas dehors : sans lui, un long trait s'arrête trop tôt */
    bord=(d,e)=>{for(let n=0;n<6;n++){const m=(d+e)/2;if(sur(m)&&couvert())d=m;else e=m}return sur(e)&&[X,Y]};let al=0,dans=-1;
   for(let t=0;t<=30;t++){if(!sur(t)){dans=-1;continue}if(couvert()){if(pts.length&&t>15){const f=bord(t,t-1);if(f)pts.push(f);break}if(t<=15)pts.length=al=0;dans=t;continue}const q=[X,Y];al+=brume();if(!pts.length&&dans===t-1){const f=bord(dans,t);if(f)pts.push(f)}pts.push(q)}
   l.trait=pts;
   if(pts.length<2)return;al/=pts.length;const mis=groupe!==null&&l.g===groupe||vise>=0&&(l.a===vise||l.b===vise),autre=!mis&&(groupe!==null||vise>=0);
   x.globalAlpha=autre?.16:Math.max(.45,al);x.strokeStyle=x.fillStyle=mis&&l.g!==undefined?'#fff':l.col;x.lineWidth=mis?4:l.larg||2.6;x.setLineDash(l.tiret?[7,6]:[]);x.beginPath();pts.forEach(([u,v],i)=>i?x.lineTo(u,v):x.moveTo(u,v));
   if(mis){x.save();x.globalAlpha=.3;x.lineWidth=10;x.setLineDash([]);x.stroke();x.restore()}x.stroke();x.setLineDash([]);
   const bout=(u,v,f)=>{if(f){const g=Math.atan2(u[1]-v[1],u[0]-v[0]),c=mis?12:10;x.beginPath();x.moveTo(u[0]+Math.cos(g)*3,u[1]+Math.sin(g)*3);x.lineTo(u[0]-Math.cos(g-.5)*c,u[1]-Math.sin(g-.5)*c);x.lineTo(u[0]-Math.cos(g+.5)*c,u[1]-Math.sin(g+.5)*c);x.closePath();x.fill()}else if(!l.nu){x.beginPath();x.arc(u[0],u[1],3.4,0,7);x.fill()}};
   bout(pts[0],pts[Math.min(2,pts.length-1)],l.fl==='a');bout(pts.at(-1),pts[Math.max(0,pts.length-3)],l.fl==='b')});x.globalAlpha=1;
  /* Nœuds, puis noms : du plus proche au plus lointain, un nom qui en couvrirait un autre s'efface (il reste lu par les lecteurs d'écran) */
  const devant=vise<0&&T?rang:vise,fort=i=>i===devant?3:retenus?.has(i)?2:N[i].pt?0:1,ordre=pos.map((q,i)=>i).filter(i=>!pos[i].d).sort((a,b)=>fort(b)-fort(a)||pos[a].P-pos[b].P),plane=cam.m>.98;let quota=nuee&&!T?70:1e9;
  pos.forEach((q,i)=>{const e=els[i],r=(N[i].r||0)*q.s,dehors=!q.ok||q.X<-80-r||q.X>W+80+r||q.Y<-80-r||q.Y>H+80+r||T&&q.P<cam.D*.22;q.r=r;q.d=dehors;if(dehors&&N[i].pt&&!fin)return;if(dehors){if(!e.classList.contains('hors'))e.classList.add('hors');return}
   if(fin||!N[i].pt)e.classList.remove('hors');if(N[i].pt){const k=Math.max(.45,Math.min(3,q.s));q.r=N[i].r*k;q.d=dehors;if(!fin)return;e.style.transform=`translate(${q.X.toFixed(1)}px,${q.Y.toFixed(1)}px)`;e.style.setProperty('--s',k.toFixed(2));if(i===vise)e.style.zIndex=99999;else if(e.style.zIndex)e.style.zIndex='';return}
   e.style.transform=`translate(${q.X.toFixed(1)}px,${q.Y.toFixed(1)}px)`;e.style.setProperty('--s',(N[i].fixe?Math.max(1,q.s):q.s).toFixed(3));e.style.zIndex=i===devant?99999:Math.max(1,Math.round((N[i].fixe?40000:20000)-q.P*4));e.style.opacity=(groupe!==null&&N[i].g!==undefined&&N[i].g!==groupe?.45:retenus&&!retenus.has(i)?.22:Math.max(.62,q.a)).toFixed(2)});
  const trie=!plane||T?.tri||s.tri;if(plane&&T?.tri)pos.forEach(q=>{if(!q.d)pris.push([q.X-q.r,q.Y-q.r,q.X+q.r,q.Y+q.r])});
  if(points){for(let j=ordre.length-1;j>=0;j--){const i=ordre[j],n=N[i],q=pos[i];if(!n.pt)continue;x.globalAlpha=retenus&&!retenus.has(i)?.14:Math.max(.5,q.a);x.fillStyle=n.col;x.beginPath();x.arc(q.X,q.Y,q.r,0,7);x.fill();x.strokeStyle='#fff';x.lineWidth=n.bord||.8;x.stroke();
    if(i===marque||i===vise){x.globalAlpha=1;x.lineWidth=3;x.beginPath();x.arc(q.X,q.Y,q.r+4,0,7);x.stroke()}}x.globalAlpha=1}
  N.forEach((n,i)=>{const q=pos[i];if(n.centre&&!q.d)pris.push([q.X-q.r,q.Y-q.r,q.X+q.r,q.Y+q.r])});
  for(const i of ordre){const q=pos[i],n=noms[i];if(!n||N[i].centre)continue;let cache=false;
   if(quota--<=0||retenus&&!retenus.has(i)){if(!n.classList.contains('tu'))n.classList.add('tu');continue}
   if(trie){const [w,g]=mes[i],y=N[i].dessus?q.Y-g-6:q.Y+q.r+4,d=q.X+q.r+6,b=plane&&T?[d,q.Y-g/2+2,d+w,q.Y+g/2-2]:[q.X-w/2,y,q.X+w/2,y+g];cache=pris.some(p=>b[0]<p[2]&&b[2]>p[0]&&b[1]<p[3]&&b[3]>p[1]);if(!cache)pris.push(b);if(!plane||!T)pris.push([q.X-q.r,q.Y-q.r,q.X+q.r,q.Y+q.r])}
   if(N[i].pt&&!fin){if(!cache)ecrit(i,plane&&T?q.X+q.r+6:q.X,plane&&T?q.Y+4:q.Y+q.r+4+mes[i][1]*.78,plane&&T?'left':'center',q.a)}else n.classList.toggle('tu',cache)}}
 const mots=[],ecrit=(i,px,py,al,a)=>{x.font='600 13px "Source Sans 3",sans-serif';x.textAlign=al;if(!mots[i]){let t=noms[i].textContent.trim();if(x.measureText(t).width>150){while(t&&x.measureText(t+'…').width>150)t=t.slice(0,-1);t=t.trim()+'…'}mots[i]=t}x.globalAlpha=Math.max(.6,a);x.lineWidth=3;x.strokeStyle='#07060b';x.strokeText(mots[i],px,py);x.fillStyle='#f4f1ec';x.fillText(mots[i],px,py);x.globalAlpha=1};
 /* Une couleur du thème (var(--red)) n'est pas comprise par un canvas : sa valeur est lue une fois */
 const lues={},teinte=c=>{if(!c.startsWith('var('))return c;if(!lues[c]){zone.style.color=c;lues[c]=getComputedStyle(zone).color;zone.style.color=''}return lues[c]};
 /* Surfaces pleines, de la plus lointaine à la plus proche */
 function faces(){const l=[];s.faces.forEach((f,j)=>{const a=vol.f[j],b=s.feuille?a:plat.f[j],pts=[];let z=0;if(T&&Math.abs(a[0][0]-cam.x)>Math.max(cam.D,560)*2.6)return;for(let i=0;i<a.length;i++){if(!proj(cam,mel(a[i][0],b[i][0],cam.m),mel(a[i][1],b[i][1],cam.m),mel(a[i][2],0,cam.m)))return;pts.push([X,Y]);z+=P}l.push({f,pts,z:z/a.length})});
  l.sort((a,b)=>b.z-a.z).forEach(({f,pts})=>{const plein=vise<0||f.n===undefined||f.n===vise;x.globalAlpha=(f.a||.94)*(plein?1:.6);x.beginPath();pts.forEach(([u,v],i)=>i?x.lineTo(u,v):x.moveTo(u,v));x.closePath();x.fillStyle=teinte(f.col);x.fill();if(f.o&&cam.m<.99){x.globalAlpha*=f.o*(1-cam.m);x.fillStyle='#000';x.fill()}x.globalAlpha=f.n===marque?1:.35;x.strokeStyle='#fff';x.lineWidth=f.n===marque?2.5:.8;x.stroke()});x.globalAlpha=1}
 /* Lignes d'une frise : un trait par sorte d'élément, dont le nom reste au bord du cadre quand on avance. Rend la place prise par les noms */
 function lignes(){const l=vol.p,a=l[0][0]-60,b=l.at(-1)[0]+60,plane=cam.m>.98,loin=vue==='tunnel'?cam.D*6:cam.D*1.6,de=Math.max(a,cam.x-cam.D*1.6),vers=Math.min(b,cam.x+loin),pris=[];
  T.rails.forEach((t,j)=>{const e=rails[j],pts=[];for(let gx=de;gx<=vers;gx+=36)if(proj(cam,gx,mel(t.p[0],t.y,cam.m),mel(t.p[1],0,cam.m)))pts.push([X,Y,brume(),P]);
   x.strokeStyle='#b9b3c6';x.lineWidth=plane?1:1.6;for(let i=1;i<pts.length&&!plane;i++){x.globalAlpha=.5*pts[i][2];x.beginPath();x.moveTo(pts[i-1][0],pts[i-1][1]);x.lineTo(pts[i][0],pts[i][1]);x.stroke()}
   const w=e.offsetWidth,g=e.offsetHeight;let ou=null;if(plane){if(proj(cam,cam.x,t.y,0)){ou=[6,Y-g/2];x.globalAlpha=.35;x.beginPath();x.moveTo(0,Y);x.lineTo(W,Y);x.stroke()}}
   else for(const [u,v,,p] of vue==='tunnel'?[...pts].reverse():pts){if(vue==='tunnel'&&p>cam.D*3.2)continue;const q=[Math.max(6,Math.min(W-w-6,u-(vue==='tunnel'?w/2:0))),v-g/2];if((vue==='tunnel'?Math.abs(u-W/2)>W/2:u<6||u>W-w-6)||q[1]<48||q[1]+g>H-6)continue;if(pris.some(b=>q[0]<b[2]&&q[0]+w>b[0]&&q[1]<b[3]&&q[1]+g>b[1]))continue;ou=q;break}
   e.classList.toggle('hors',!ou);if(ou){e.style.transform=`translate(${ou[0].toFixed(1)}px,${ou[1].toFixed(1)}px)`;pris.push([ou[0],ou[1],ou[0]+w,ou[1]+g])}});x.globalAlpha=1;return pris}
 /* Portes du temps d'une chronologie : une porte par année où il se passe quelque chose */
 function portes(){let prec=-1e9;for(const [gx,t] of T.portes){const pt=[];let al=0;
   if(cam.m>.98){if(!proj(cam,gx,plat.H/2,0)||X<-60||X>W+60)continue;x.globalAlpha=.3;x.strokeStyle='#fff';x.lineWidth=1;x.beginPath();x.moveTo(X,0);x.lineTo(X,H);x.stroke();if(X-prec>46){prec=X;nom(t,X,H-8,15,.95)}continue}
   if(Math.abs(gx-cam.x)>cam.D*3.4)continue;
   for(let k=0;k<=36;k++)if(proj(cam,gx,Math.sin(k/36*TOUR)*T.rayon,Math.cos(k/36*TOUR)*T.rayon)){pt.push([X,Y]);al=Math.max(al,brume())}
   if(pt.length<30)continue;x.globalAlpha=al*(T.rails?.24:.4);x.strokeStyle='#fff';x.lineWidth=1.2;x.beginPath();pt.forEach(([u,v],i)=>i?x.lineTo(u,v):x.moveTo(u,v));x.stroke();
   if(proj(cam,gx,T.rayon,0)&&X>-30&&X<W+30&&Y<H+20&&Math.abs(X-prec)>30){prec=X;nom(t,X,Math.min(H-6,Y+18),Math.max(12,Math.min(22,F/P*13)),al)}}x.globalAlpha=1}
 function nom(t,px,py,c,al){x.font=`400 ${c}px Anton,Impact,sans-serif`;x.textAlign='center';x.globalAlpha=al;x.lineWidth=4;x.strokeStyle='#07060bdd';x.strokeText(t,px,py);x.fillStyle='#dcd8d1';x.fillText(t,px,py);x.globalAlpha=1}

 /* ----- Boucle : elle ne tourne que si quelque chose bouge et que le diagramme est à l'écran ----- */
 const sale=()=>{if(!raf&&vue1&&W&&h.isConnected){raf=requestAnimationFrame(boucle);h.dataset.bouge='oui'}};
 function boucle(t){raf=0;if(!vue1||!h.isConnected){delete h.dataset.bouge;return}const dt=Math.min(.05,(t-av)/1000||.016);av=t;
  if(T){const [a,b]=bornes();but.x=Math.max(a,Math.min(b,but.x))}
  else if(vue==='2d'){const e=F/but.D,u=Math.max(0,plat.W/2-W/2/e),v=Math.max(0,plat.H/2-H/2/e);but.x=Math.max(plat.W/2-u,Math.min(plat.W/2+u,but.x));but.y=Math.max(plat.H/2-v,Math.min(plat.H/2+v,but.y))}
  but.pitch=Math.max(-1.2,Math.min(1.2,but.pitch));but.D=Math.max(150,Math.min(4000,but.D));
  let reste=0;const k=RM?1:1-Math.exp(-dt*vif);for(const c of ['x','y','z','yaw','pitch','m','D']){const d=but[c]-cam[c];cam[c]+=d*k;reste=Math.max(reste,Math.abs(d)*(c==='yaw'||c==='pitch'||c==='m'?300:F/cam.D))}
  const vit=jeu&&(!s.actif||s.actif());if(vit)s.tourne(dt,plat,vol);
  const repos=reste<.5&&!vit;if(reste<.5)Object.assign(cam,but);dessine(repos);if(T)suivre();if(repos){delete h.dataset.bouge;if(T&&agi&&rang!==dit){dit=rang;s.arrive?.(rang,api)}}else sale()}
 function taille(){const pl=plein.contains(h),l=zone.clientWidth;if(!l)return;const nar=l<560;
  if(!plat||taille.nar!==nar||taille.l!==l){taille.nar=nar;taille.l=l;plat=s.plat(l);vol=s.volume(l)}
  zone.style.height=pl?'':(vue==='2d'?(T?plat.H:Math.round(Math.min(plat.H*Math.min(1.4,l/plat.W),s.hautPlat||1e9))):T?(nar?330:380):Math.round(Math.max(320,Math.min(nar&&s.hautM||s.haut||(nar?460:540),innerHeight*.66))))+'px';
  W=l;H=zone.clientHeight;DPR=Math.min(devicePixelRatio||1,2);const w=Math.round(W*DPR),g=Math.round(H*DPR);if(cv.width!==w||cv.height!==g){cv.width=w;cv.height=g}
  mes=noms.map(n=>n?[n.offsetWidth,n.offsetHeight]:[0,0])}
 const ajuster=()=>{if(!pret||feuille())return;const w=W,g=H;taille();if(W!==w||H!==g){Object.assign(but,cadrer(vue));Object.assign(cam,but);if(vue1&&W){dessine();if(T)suivre()}}};

 /* Une chronologie s'arrête à ses bouts ; à plat, le cadre reste rempli */
 const bornes=()=>{const l=vue==='2d'?plat.q:vol.p,p=l[0][0],d=l.at(-1)[0];if(vue!=='2d')return[p-(vue==='tunnel'?(T.recul||150)+40:20),d+20];const w=W*but.D/F/2,a=p-70+w,b=d+(T.rails&&W>560?200:70)-w;return a<b?[a,b]:[(p+d)/2,(p+d)/2]};

 /* ----- Déplacements ----- */
 const plan=(dx,dy)=>{const e=but.D/F;regard(but);but.x-=(dx*cy-dy*sy*sp)*e;but.y-=dy*cp*e;if(vue!=='2d')but.z-=(-dx*sy-dy*cy*sp)*e};
 const tourner=(a,b)=>{if(vue!=='3d')return;but.yaw+=a;but.pitch+=b};
 function zoomer(k,px=W/2,py=H/2){if(vue==='tunnel'){libre();but.x+=Math.log(k)*160;return}const D=but.D,n=Math.max(150,Math.min(4000,D/k)),e=(D-n)/F;but.D=n;regard(but);const dx=px-W/2,dy=py-H/2;but.x+=(dx*cy-dy*sy*sp)*e;if(!T||vue==='2d')but.y+=dy*cp*e;if(vue==='3d'&&!T)but.z+=(-dx*sy-dy*cy*sp)*e}
 /* Chronologie : l'étape demandée, ou la plus proche du point visé quand on se déplace librement */
 const libre=()=>{cible=null;agi=true};
 function suivre(){const l=vue==='2d'?plat.q:vol.p,[a,b]=bornes(),ou=vue==='2d'?l[0][0]+(l.at(-1)[0]-l[0][0])*(cam.x-a)/(b-a||1):cam.x+(vue==='tunnel'?T.recul||150:0);let r=0;l.forEach((p,i)=>{if(Math.abs(p[0]-ou)<Math.abs(l[r][0]-ou))r=i});if(cible!==null)r=cible;if(r===rang&&an.dataset.r===String(r))return;rang=r;an.dataset.r=r;an.innerHTML=`<b>${esc(T.noms[r][0])}</b> ${esc(T.noms[r][1])}`;if(document.activeElement!==reg||!reg.matches(':active'))reg.value=r;reg.setAttribute('aria-valuetext',T.noms[r].join(', '))}
 function etape(r){prete();rang=cible=Math.max(0,Math.min(N.length-1,r));agi=true;vif=6;const c=cadrer(vue);but.x=c.x;sale()}
 const M={recule:()=>etape(rang-1),avance:()=>etape(rang+1),gauche:()=>tourner(.5,0),droite:()=>tourner(-.5,0),pres:()=>zoomer(1.35),loin:()=>zoomer(1/1.35),cadre:()=>{const a=but.yaw-cam.yaw;Object.assign(but,cadrer(vue));if(a)cam.yaw=((cam.yaw+Math.PI)%TOUR+TOUR)%TOUR-Math.PI}};
 h.querySelector('.dgp').onclick=e=>{const b=e.target.closest('button');if(b){vif=7;M[b.dataset.m]();sale()}};
 h.querySelector('.tlv').onclick=e=>{const b=e.target.closest('button');if(b)changer(b.dataset.v)};
 if(reg)reg.oninput=()=>etape(+reg.value);

 const doigts=new Map();let tenu=null,depart=null,geste=null,glisse=false,cadre=null;const place0=()=>{const r=zone.getBoundingClientRect();return[r.left,r.top]},ici=e=>{const [a,b]=doigts.size&&cadre||place0();return[e.clientX-a,e.clientY-b]};
 const mesure=()=>{const [a,b]=[...doigts.values()];return{c:[(a[0]+b[0])/2,(a[1]+b[1])/2],d:Math.hypot(a[0]-b[0],a[1]-b[1])||1}};
 /* La place du cadre n'est mesurée qu'au premier doigt : la relire à chaque mouvement forcerait une mise en page */
 zone.addEventListener('pointerdown',e=>{if(!doigts.size)cadre=place0();tenu=e.target.closest('a.dgn,button.dgn');doigts.set(e.pointerId,ici(e));glisse=false;if(doigts.size===1)depart={p:ici(e),plan:e.button===2||e.shiftKey};else{geste=mesure();glisse=true;doigts.forEach((_,id)=>{try{zone.setPointerCapture(id)}catch{}})}});
 zone.addEventListener('pointermove',e=>{const q=doigts.get(e.pointerId);if(!q)return;const p=ici(e),dx=p[0]-q[0],dy=p[1]-q[1];
  if(doigts.size===1&&!glisse){if(Math.hypot(p[0]-depart.p[0],p[1]-depart.p[1])<7)return;glisse=true;zone.setPointerCapture(e.pointerId);zone.classList.add('tire')}
  doigts.set(e.pointerId,p);vif=16;
  if(doigts.size===2){const g=mesure();zoomer(Math.max(.5,Math.min(2,g.d/geste.d)),...g.c);if(!T)plan(g.c[0]-geste.c[0],g.c[1]-geste.c[1]);geste=g}
  else if(T){if(!(depart.plan&&vue==='3d'))libre();if(vue==='tunnel')but.x-=dx*.9-dy*.9;else if(depart.plan&&vue==='3d')tourner(dx*.007,dy*.006);else but.x-=dx*but.D/F/(vue==='3d'?Math.cos(.62):1)}
  else if(vue==='2d'||depart.plan)plan(dx,dy);else tourner(-dx*.008,-dy*.006);sale()});
 const lache=e=>{if(!doigts.delete(e.pointerId))return;if(!doigts.size){zone.classList.remove('tire');geste=null}};
 ['pointerup','pointercancel'].forEach(t=>zone.addEventListener(t,lache));zone.addEventListener('contextmenu',e=>{if(depart?.plan)e.preventDefault()});zone.addEventListener('dragstart',e=>e.preventDefault());
 /* Dans la page, la molette fait défiler la page ; elle rapproche en plein écran, ou avec Ctrl */
 zone.addEventListener('wheel',e=>{if(!plein.contains(h)&&!e.ctrlKey)return;e.preventDefault();vif=12;zoomer(Math.exp(-Math.max(-120,Math.min(120,e.deltaY*(e.deltaMode?30:1)))*(e.ctrlKey?.008:.002)),...ici(e));sale()},{passive:false});
 /* Un glissement qui finit sur un portrait n'ouvre pas sa fiche */
 h.addEventListener('click',e=>{if(!zone.contains(e.target))return;const t=tenu;tenu=null;if(glisse){glisse=false;e.preventDefault();e.stopPropagation()}
  /* Le portrait touché a bougé avant que le doigt se lève : c'est bien lui qu'on ouvre */
  else if(t&&!t.contains(e.target)){e.preventDefault();e.stopPropagation();t.click()}},true);
 h.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]'),b=e.target.closest('.dgn,[data-va]');
  if(a&&plein.contains(h)){e.preventDefault();const u=a.getAttribute('href');plein.close();location.hash=u;return}
  if(b?.matches('button'))s.clic?.(b,api)});
 const montre=e=>{const i=els.indexOf(e.target.closest?.('.dgn'));if(i===vise)return;vise=i;sale()};
 zone.addEventListener('pointerover',e=>{if(e.pointerType==='mouse')montre(e)});zone.addEventListener('pointerleave',()=>{if(vise>=0){vise=-1;sale()}});
 /* Au clavier, l'élément atteint vient devant ; le navigateur, lui, ne doit pas faire défiler le cadre */
 zone.addEventListener('focusin',e=>{const n=e.target.closest('.dgn');zone.scrollTo(0,0);zone.querySelector('.dgl').scrollTo(0,0);if(!n?.matches(':focus-visible'))return;prete();montrer(els.indexOf(n))});
 function montrer(i){prete();vise=i;vif=6;if(T)etape(i);else if(vue==='3d'){const p=lieu(i);if(Math.hypot(p[0],p[2])>20){const a=Math.atan2(-p[0],-p[2]);but.yaw=a+Math.round((but.yaw-a)/TOUR)*TOUR}}else{but.x=plat.q[i]?.[0]??but.x;but.y=plat.q[i]?.[1]??but.y}sale()}
 zone.addEventListener('focusout',()=>{vise=-1;sale()});

 /* ----- Plein écran : la même scène passe dans une fenêtre, puis reprend sa place ----- */
 const bE=h.querySelector('.dge'),bouton=o=>{bE.innerHTML=ico(o?CROIX:GRAND);bE.title=o?'Quitter le plein écran':'Plein écran';bE.setAttribute('aria-label',bE.title)};let place=null;
 bE.onclick=()=>{if(plein.contains(h)){plein.close();return}place=document.createElement('div');place.style.height=h.offsetHeight+'px';h.replaceWith(place);plein.setAttribute('aria-label',s.nom);plein.append(h);plein.showModal();ouverte=api;bouton(true);bE.focus({preventScroll:true});ajuster()};
 const api={h,vue:()=>vue,changer(v,saute){pret=true;changer(v,saute)},retour(){if(place?.isConnected)place.replaceWith(h);else h.remove();place=null;bouton(false);bE.focus({preventScroll:true});ajuster()},
  /* Met en avant un groupe de traits (un combat) ; null pour tous */
  choisir(g){groupe=g;sale()},els,
  /* Ne garder en avant que ces nœuds (numéros) ; null pour tous */
  filtrer(l){retenus=l&&new Set(l);els.forEach((e,i)=>e.classList.toggle('efface',!!retenus&&!retenus.has(i)));sale()},
  /* Tourner le diagramme vers un nœud ; marquer celui qui est choisi */
  montrer(i){montrer(i);vise=-1},marquer(i){marque=i;els.forEach((e,k)=>{if(e.matches('button'))e.setAttribute('aria-pressed',k===i)});sale()},
  /* Mouvement continu */
  jouer(o){jeu=o;sale()},reveiller(){sale()},
  /* Chronologie : se rendre à une étape */
  aller(r){prete();dit=-1;etape(r)},
  /* Quitter le plein écran avant d'aller ailleurs */
  quitter(){if(plein.contains(h))plein.close()},
  /* La géométrie à plat (nœuds, traits, liens), pour les contrôles */
  plan:()=>prete()||({q:plat.q,k:plat.k,liens:s.liens,bez})};
 h.scene=api;

 h.style.setProperty('--n',N.length);els.forEach((e,i)=>{e.style.setProperty('--r',N[i].r||0);e.style.setProperty('--h',N[i].h||Math.max(N[i].fixe?38:34,2*(N[i].r||0)));e.draggable=false;e.classList.add('hors')});
 const prete=()=>{if(!pret){pret=true;changer(vue,true)}};
 if(s.feuille)prete();else if(s.loin){h.dataset.vue=vue;const nar=innerWidth<625;zone.style.height=(T?nar?330:380:Math.round(Math.max(320,Math.min(nar&&s.hautM||s.haut||(nar?460:540),innerHeight*.66))))+'px';new IntersectionObserver((l,o)=>{if(l.at(-1).isIntersecting){o.disconnect();prete()}},{rootMargin:'500px'}).observe(h)}else prete();
 /* Entrée : un quart de tour qui se pose, au premier regard */
 new IntersectionObserver(l=>{const v=l.at(-1).isIntersecting;if(v===vue1)return;vue1=v;if(!v)return;prete();if(!scene.vues.has(s)){scene.vues.add(s);if(!RM&&vue==='3d'&&!T){cam.yaw-=1.1;cam.D*=1.5;vif=3.4}}sale()}).observe(zone);
 new ResizeObserver(ajuster).observe(zone);document.fonts?.ready.then(()=>{if(h.isConnected){mes=noms.map(n=>n?[n.offsetWidth,n.offsetHeight]:[0,0]);sale()}});
 return api}
scene.vues=new WeakSet();

/* ---------- Dispositions ---------- */
/* Un personnage au centre, les autres sur une enveloppe autour de lui : ceux qui sont liés se rapprochent. Toujours le même résultat pour les mêmes données */
function autour(n,paires,a,b){const p=[...Array(n)].map((_,i)=>{const y=1-2*(i+.5)/n,r=Math.sqrt(1-y*y),t=i*2.39996;return[Math.cos(t)*r,y*.86,Math.sin(t)*r]});
 for(let t=0;t<140;t++){const f=p.map(()=>[0,0,0]);for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const d=[0,1,2].map(k=>p[i][k]-p[j][k]),l=Math.hypot(...d)||.01,q=.02/(l*l);for(let k=0;k<3;k++){f[i][k]+=d[k]/l*q;f[j][k]-=d[k]/l*q}}
  for(const [i,j] of paires)for(let k=0;k<3;k++){const d=(p[j][k]-p[i][k])*.035;f[i][k]+=d;f[j][k]-=d}
  p.forEach((v,i)=>{for(let k=0;k<3;k++)v[k]+=f[i][k];const l=Math.hypot(...v)||1;for(let k=0;k<3;k++)v[k]/=l;v[1]=Math.max(-.86,Math.min(.86,v[1]))})}
 return p.map(v=>[v[0]*a,v[1]*b,v[2]*a])}

/* Une chronologie : une étape par élément, dans l'ordre des dates. L'espacement suit l'ordre et non la durée, sinon les années pleines seraient illisibles.
   items : {an, nom, sous, html, col, rang (hauteur dans la version à plat, 0 en haut)} */
function chronologie({nom,items,...reste}){const PAS=74,n=items.length,portes=[];items.forEach((o,i)=>{if(!i||items[i-1].an!==o.an)portes.push([i*PAS-PAS/2,String(o.an)])});
 const etages=[96,222,159,285],H=372,liens=items.slice(1).map((o,i)=>({a:i,b:i+1,col:o.col,larg:3,nu:true}));
 const p=items.map((o,i)=>{const a=i*.9-1.2,r=64+(i%3)*14;return[i*PAS,Math.sin(a)*r*.9,Math.cos(a)*r]}),q=items.map((o,i)=>[i*PAS,etages[i%4]-8]);
 return{...reste,nom,vues:['3d','2d','tunnel'],noeuds:items.map(o=>({html:o.html,r:21})),liens,temps:{portes,rayon:122,noms:items.map(o=>[o.an,o.nom])},
  plat:()=>({W:n*PAS,H,q,k:liens.map(l=>droit([...q[l.a],0],[...q[l.b],0]))}),volume:()=>({p,k:liens.map(l=>droit(p[l.a],p[l.b]))})}}

/* Une frise : la place suit la date, sur une ligne par sorte d'élément. Deux éléments rapprochés d'une même ligne sont décalés, jamais à moins de 26 px l'un de l'autre.
   items, dans l'ordre des dates : {d (année décimale), an, nom, html, col, l (numéro de ligne)} ; lignes : noms ; pas : px par année */
function frise({nom,items,lignes,pas,...reste}){const E=26,R=84,n=lignes.length,a0=Math.floor(items[0].d),a1=Math.ceil(items.at(-1).d+.01),X=d=>(d-a0)*pas,fin=lignes.map(()=>[]);
 const rg=items.map(o=>{const l=fin[o.l],x=X(o.d);let r=l.findIndex(v=>x-v>=E);if(r<0)r=l.length;l[r]=x;return r});
 let y=88;const haut=fin.map(l=>{const t=y;y+=Math.max(1,l.length)*30+24;return t}),ang=l=>(l+.5)/n*TOUR-Math.PI/2,tour=(l,r)=>{const a=ang(l),d=R+r*22;return[Math.sin(a)*d*.9,Math.cos(a)*d]};
 const q=items.map((o,i)=>[X(o.d),haut[o.l]+rg[i]*30]),p=items.map((o,i)=>[X(o.d),...tour(o.l,rg[i])]),portes=[];for(let v=a0;v<=a1;v++)if(pas>=40||v%5===0)portes.push([X(v),String(v)]);
 return{...reste,nom,vues:['3d','2d','tunnel'],noeuds:items.map(o=>({html:o.html,r:11,h:26,pt:true,col:o.col,bord:1.6})),liens:[],
  temps:{portes,rayon:R+Math.max(...rg)*22+24,noms:items.map(o=>[o.an,o.nom]),tri:true,recul:330,rails:lignes.map((nom,l)=>({nom,y:haut[l]-22,p:tour(l,-.8)}))},
  plat:()=>({W:X(a1),H:y+14,q,k:[]}),volume:()=>({p,k:[]})}}

/* Un graphique à barres : à plat, les lignes HTML fournies (feuille) ; en volume, des barres couchées, ou des tours le long d'une avenue
   que l'on parcourt quand elles sont nombreuses ou qu'elles suivent le temps (temps : tunnel en plus).
   lignes : {nom, v, href, parts:[[valeur, couleur]]} */
function barres({nom,lignes,max,temps,feuille,vue='2d'}){const n=lignes.length,rue=temps||n>12,faces=[],f=[],boite=(i,a,b,col)=>{const [x,y,z]=a,[u,v,w]=b;
  [[[x,y,z],[u,y,z],[u,v,z],[x,v,z]],[[x,y,w],[u,y,w],[u,v,w],[x,v,w]],[[x,y,z],[x,y,w],[x,v,w],[x,v,z]],[[u,y,z],[u,y,w],[u,v,w],[u,v,z]],[[x,y,z],[u,y,z],[u,y,w],[x,y,w]]].forEach((q,k)=>{f.push(q);faces.push({col,n:i,a:1,o:[.12,.12,.34,.34,0][k]})})};
 const p=lignes.map((l,i)=>{let d=0;
  if(rue){const X=i*84,Z=temps?(i%2?66:-66):0,S=150;l.parts.forEach(([v,c])=>{const t=v/max*205;if(v)boite(i,[X-23,S-d-t,Z-23],[X+23,S-d,Z+23],c);d+=t});return[X,S-d-4,Z]}
  const L=300,Y=(i-(n-1)/2)*58+12;l.parts.forEach(([v,c])=>{const t=v/max*L;if(v)boite(i,[-L/2+d,Y-10,-15],[-L/2+d+t,Y+10,15],c);d+=t});return[-L/2,Y-14,15]});
 const noeuds=lignes.map(l=>{const t=l.href?'a':'span';return{r:0,h:26,dessus:true,html:`<${t} class="dgn gbn${rue?' rue':''}"${l.href?` href="${l.href}"`:''}><span class="nm">${esc(l.nom)} <b>${esc(l.v)}</b></span></${t}>`}});
 return{nom,vue,vues:temps?['3d','2d','tunnel']:['3d','2d'],feuille,noeuds,liens:[],faces,haut:rue?0:Math.max(340,n*50+60),oeil:{yaw:.42,pitch:.2},
  ...(rue?{depart:lignes.reduce((m,l,i)=>l.v>lignes[m].v?i:m,0),temps:{portes:[],rayon:0,recul:330,y:4,D:W3(),noms:lignes.map(l=>[l.v,l.nom])},traces:[{col:'#6b6680',larg:1.2},{col:'#6b6680',larg:1.2}]}:{}),
  plat:()=>({W:1,H:1,q:p,k:[]}),volume:()=>({p,k:[],f,t:rue?[-1,1].map(c=>[...Array(n+1)].map((_,i)=>[i*84-42,150,c*(temps?110:44)])):[]})}}
const W3=()=>innerWidth<640?760:820;

/* Des disques sur un plan : ils se repoussent sans se couvrir, ceux qui sont liés se rapprochent. Toujours le même résultat pour les mêmes données */
function nappe(rayons,paires,etire=1){const n=rayons.length,p=rayons.map((r,i)=>{const t=i*2.39996,d=40*Math.sqrt(i);return[Math.cos(t)*d*etire,Math.sin(t)*d]});
 for(let k=0;k<400;k++){const u=1-k/400;for(const [a,b,f] of paires){const dx=p[b][0]-p[a][0],dy=p[b][1]-p[a][1],e=.02*u*f;p[a][0]+=dx*e;p[a][1]+=dy*e;p[b][0]-=dx*e;p[b][1]-=dy*e}
  for(const v of p){v[0]*=1-.012*u/etire;v[1]*=1-.012*u*etire}
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const dx=p[j][0]-p[i][0]||.01,dy=p[j][1]-p[i][1],d=Math.hypot(dx,dy),m=rayons[i]+rayons[j];if(d<m){const e=(m-d)/d/2;p[i][0]-=dx*e;p[i][1]-=dy*e;p[j][0]+=dx*e;p[j][1]+=dy*e}}}
 return p}
/* Des points répartis sur une sphère, à égale distance les uns des autres */
const sphere=(n,a,b=a)=>[...Array(n)].map((_,i)=>{const y=1-2*(i+.5)/n,r=Math.sqrt(1-y*y),t=i*2.39996;return[Math.cos(t)*r*a,y*b,Math.sin(t)*r*a]});

window.UM3D={poser,monter,fond,droit,bombe,autour,chronologie,frise,barres,nappe,sphere,typo};
}

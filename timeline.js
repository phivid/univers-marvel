{
/* ---------- TIMELINE ----------
   Toute l'application sur une ligne du temps à branches, dessinée sur un canvas, sans bibliothèque.
   app.js donne les éléments et leurs liens (donneesTimeline) ; ici : placement, caméra, dessin et commandes.
   Un élément qui revient (lieu, personnage…) est répété en plus petit à chaque fois : « ori » est l'original, « de » l'œuvre où il revient, et
   « app » la liste de toutes ses apparitions.
   Repère : x le temps (80 unités par an), y vers le bas, z la profondeur. Chaque élément a deux places,
   en volume (3D et tunnel) et à plat (2D) ; « m » passe de l'une à l'autre. */
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const sect=$('#timeline'),stage=$('#tl'),cv=$('#tlCv'),x=cv.getContext('2d'),carte=$('#tlC'),dlgT=$('#tldlg'),hote=$('#tlHote');
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const AN=1939,U=80,PAS=10,NC=U/PAS,MIN=24,OR=2.39996;
/* Calques : nom, forme, couleur. Six teintes seulement (contrôlées sur fond sombre) : c'est la forme qui distingue les sortes */
const CAL={p:['Personnages','rond','#4f86ff'],f:['Films','affiche','#d98a12'],s:['Séries et téléfilms','ecran','#d98a12'],a:['Animation','biais','#d98a12'],q:['Collections','pile','#d98a12'],
 g:['Sagas des comics','losange','#d65fa8'],k:['Affrontements','eclat','#d65fa8'],e:['Équipes','hexa','#12a594'],l:['Lieux et mondes','goutte','#12a594'],u:['Univers','planete','#f2f0ec'],
 x:['Gemmes, espèces, cosmologie','gemme','#a37bff'],d:['Grandes dates et époques','etoile','#f2f0ec'],c:['Créateurs','plume','#b9b5ae']};
const TYC={H:'#4f86ff',V:'#e8474d',A:'#12a594',C:'#a37bff'},FAM={c:'#e62429',f:'#4f86ff',a:'#2fc4ae',e:'#a98bff',t:'#ff6166',mcu:'#f29a2e'};
const RAY={u:5.2,g:4.6,k:4.6,f:4.4,q:4.2,d:4.4};

let I=[],O=[],B=[],retours=true,fil=[],sat=[],proches=new Set(),L=new Map(),ANNEES=new Set(),EPO=[],parH=new Map(),grands=new Map(),FIN=2028,pret=false,Y2=[-200,200],R3=300;
let W=0,H=0,F=800,sel=null,lies=new Set(),survol=null,vue='3d',vus=[],zones=[];
const caches=new Set(),masque=i=>caches.has(i.c)||(i.ori&&!retours);
/* Caméra : point visé, rotation, distance, aplatissement ; « but » est ce vers quoi elle glisse */
const cam={x:5600,y:0,z:0,yaw:-.62,pitch:.34,D:900,m:0},but={...cam};let vif=7;

/* ---------- Placement ---------- */
function placer(d){
 I=O=d.items.filter(i=>i.y>=AN);L=d.liens;ANNEES=d.annees;EPO=d.epoques;I.forEach(i=>{i.id=i.h;parH.set(i.h,i);i.w=L.get(i.h)?.size||0;i.col=i.c==='p'?TYC[i.ty]:CAL[i.c][2];i.f=CAL[i.c][1];i.ray=(RAY[i.c]||3.7)+Math.min(.5,i.w/60);i.q0=norm(i.n);i.q=norm(i.l+' '+(i.alt||[]).join(' '))});
 const rang='uqdgfsaekxlpc',re=[];
 /* L'original d'un lieu est déjà à sa première œuvre, et un personnage créé pour une œuvre l'est à la sienne : pas de doublon à cet endroit */
 for(const [h,p] of d.retours){const o=parH.get(h),q=parH.get(p);if(!o||!q||o.de===p||(o.y===q.y&&(o.c==='c'||(o.b===q.b&&'fsa'.includes(q.c)))))continue;
  const i={...o,id:h+'@'+p,ori:o,de:q,y:q.y,m:q.m,d:q.d,b:o.c==='c'?'edit':q.b,w:0,ray:2.15,rep:'',alt:null};if(o.vu)i.img=()=>o.vu('fsa'.includes(q.c)?q.n:'comics');(o.app??=[o]).push(i);(q.sat??=[]).push(i);re.push(i)}
 I=[...I,...re];
 B=d.branches.map(b=>({...b,l:I.filter(i=>i.b===b.id)})).filter(b=>b.l.length);
 FIN=Math.max(...I.map(i=>i.y));
 /* Première passe : les originaux, sur une grille d'un mois et demi par colonne ; sans mois connu, la colonne la moins remplie de l'année */
 B.forEach(b=>{const nb=c=>b.cols.get(c)||0;b.cols=new Map();b.R=0;
  b.l.filter(i=>!i.ori).sort((a,c)=>a.y-c.y||rang.indexOf(a.c)-rang.indexOf(c.c)||c.w-a.w).forEach(i=>{const c0=(i.y-AN)*NC;let c=c0;
   if(i.m!==undefined)c=c0+Math.min(NC-1,Math.floor(i.m*NC));else for(let k=1;k<NC;k++)if(nb(c0+k)<nb(c))c=c0+k;
   const k=nb(c);i.k=k;b.cols.set(c,k+1);i.x=c*PAS+PAS/2;i.dy=k?(k%2?-1:1)*Math.ceil(k/2)*PAS:0;const a=k*OR+c*.9,r=k?8.5*Math.sqrt(k+.25):0;i.oy=Math.sin(a)*r;i.oz=Math.cos(a)*r;b.R=Math.max(b.R,r+6)})});
 /* Seconde passe : les réapparitions se serrent autour de leur œuvre, sur une grille deux fois plus fine, les personnages au-dessus et le reste en dessous */
 B.forEach(b=>{const n=new Map(),suiv=c=>{const v=n.get(c)||0;n.set(c,v+1);return v};
  b.l.filter(i=>i.ori).sort((a,c)=>a.de.x-c.de.x||a.de.k-c.de.k||c.ori.w-a.ori.w).forEach(i=>{const c=Math.floor(i.de.x/PAS),k=b.cols.get(c)||0,s=i.c==='p'?-1:1,j=suiv(c+' '+s),t=suiv(c),a=t*OR+c*.7,r0=k?8.5*Math.sqrt(k)+3:3,r=Math.sqrt(r0*r0+11*(t+1));
   i.k=1e3+t;i.x=c*PAS+PAS/2+(j%2?2.5:-2.5);i.dy=s*(k?(s<0?Math.floor(k/2):Math.floor((k-1)/2))*PAS+PAS/2+3+Math.floor(j/2)*5:4+Math.floor(j/2)*5);i.oy=Math.sin(a)*r;i.oz=Math.cos(a)*r;b.R=Math.max(b.R,r+4)});
  b.l.sort((a,c)=>a.x-c.x||a.dy-c.dy);
  b.x0=b.l[0].x;b.x1=b.l.at(-1).x;b.haut=Math.max(0,...b.l.map(i=>-i.dy));b.bas=Math.max(0,...b.l.map(i=>i.dy));
  b.fam=b.id==='616'?'t':b.id==='199999'?'mcu':b.k;b.col=FAM[b.fam]});
 O.forEach(o=>o.app?.sort((a,b)=>a.x-b.x||a.k-b.k));
 const tronc=B.find(b=>b.id==='616'),mis=[];Object.assign(tronc,{y3:0,z3:0,y2:0});mis.push(tronc);
 /* En volume : un secteur par famille autour du tronc, le plus près possible sans que deux branches se touchent */
 const SECT={c:[-1.45,.75],mcu:[2.75,.2],f:[2.9,.85],a:[.35,.95],e:[1.45,.05]},taille=b=>(b.fam==='mcu'?1e5:0)+b.l.length;
 [...B].filter(b=>b!==tronc).sort((a,b)=>taille(b)-taille(a)).forEach(b=>{const [mi,la]=SECT[b.fam];
  for(let r=tronc.R+b.R+(b.fam==='e'?120:b.fam==='mcu'?46:24);;r+=10){for(let k=0;k<13;k++){const a=mi+(k%2?-1:1)*Math.ceil(k/2)/6*la,y=Math.sin(a)*r,z=Math.cos(a)*r;
   if(mis.every(o=>o.x1+60<b.x0-120||b.x1+60<o.x0-120||Math.hypot(o.y3-y,o.z3-z)>o.R+b.R+12)){b.y3=y;b.z3=z;mis.push(b);return}}}});
 R3=Math.max(...mis.map(b=>Math.hypot(b.y3,b.z3)+b.R))+20;
 /* À plat : les films et séries au-dessus du tronc, les comics, l'animation et le monde réel en dessous */
 const plat=[tronc],pose=(l,s)=>l.forEach(b=>{for(let y=0;;y+=5){const c=s*y;if(plat.every(o=>o.x1+70<b.x0-30||b.x1+70<o.x0-30||c+b.bas+22<o.y2-o.haut||c-b.haut-22>o.y2+o.bas)){b.y2=c;plat.push(b);return}}});
 const ordre=k=>B.filter(b=>b.fam===k).sort((a,b)=>a.x0-b.x0);
 pose(ordre('mcu'),-1);pose(ordre('f'),-1);pose(ordre('c'),1);pose(ordre('a'),1);pose(ordre('e'),1);
 Y2=[Math.min(...B.map(b=>b.y2-b.haut))-40,Math.max(...B.map(b=>b.y2+b.bas))+40];
 B.forEach(b=>{b.l.forEach(i=>{i.y3=b.y3+i.oy;i.z3=b.z3+i.oz;i.y2=b.y2+i.dy;i.br=b});
  /* La ligne : d'abord la courbe qui quitte le tronc, puis la branche, coupée tous les 40 */
  const p=[],lg=b===tronc||b.fam==='e'?0:Math.min(b.x0+5,40+Math.hypot(b.y3,b.z3)*.45),n=lg?22:0;
  for(let k=0;k<n;k++){const t=k/n,e=t*t*(3-2*t);p.push([b.x0-lg+t*lg,b.y3*e,b.z3*e,b.y2*e])}
  for(let u=b.x0;u<b.x1+12;u+=40)p.push([u,b.y3,b.z3,b.y2]);p.push([b.x1+12,b.y3,b.z3,b.y2]);b.p=p;b.n0=n});
 O.filter(i=>'dgkf'.includes(i.c)&&(i.c!=='f'||i.b==='199999')).forEach(i=>{if(!grands.has(i.y))grands.set(i.y,[]);grands.get(i.y).push(i)});
 grands.forEach(l=>l.sort((a,b)=>'dgfk'.indexOf(a.c)-'dgfk'.indexOf(b.c)));
}
const place=i=>[i.x,but.m?i.y2:i.y3,but.m?0:i.z3];

/* ---------- Projection ---------- */
let cy=1,sy=0,cp=1,sp=0,X=0,Y=0,P=0;
const regard=()=>{cy=Math.cos(cam.yaw);sy=Math.sin(cam.yaw);cp=Math.cos(cam.pitch);sp=Math.sin(cam.pitch)};
function proj(a,b,c){const dx=a-cam.x,dy=b-cam.y,dz=c-cam.z,h=dx*cy-dz*sy,z=dx*sy+dz*cy,v=dy*cp-z*sp;P=cam.D+dy*sp+z*cp;if(P<4)return false;const e=F/P;X=W/2+h*e;Y=H/2+v*e;return true}
const mel=(a,b)=>a+(b-a)*cam.m;
/* Ce qui est loin derrière le point visé s'estompe */
const brume=()=>Math.max(.13,Math.min(1,1.12-Math.max(0,P-cam.D)/(cam.D*1.5+500)));

/* ---------- Formes ---------- */
function forme(c,f,X,Y,r){c.beginPath();const poly=l=>{l.forEach(([a,b],k)=>k?c.lineTo(X+a*r,Y+b*r):c.moveTo(X+a*r,Y+b*r));c.closePath()};
 if(f==='affiche')c.roundRect(X-r*.76,Y-r,r*1.52,r*2,r*.16);
 else if(f==='ecran')c.roundRect(X-r*1.08,Y-r*.74,r*2.16,r*1.48,r*.26);
 else if(f==='pile')c.roundRect(X-r*.95,Y-r*.62,r*1.9,r*1.24,r*.6);
 else if(f==='biais')poly([[-.62,-.86],[1.1,-.86],[.62,.86],[-1.1,.86]]);
 else if(f==='losange')poly([[0,-1.12],[1.12,0],[0,1.12],[-1.12,0]]);
 else if(f==='hexa')poly([[0,-1.05],[.92,-.52],[.92,.52],[0,1.05],[-.92,.52],[-.92,-.52]]);
 else if(f==='gemme')poly([[-.6,-.85],[.6,-.85],[1.05,-.2],[0,1.05],[-1.05,-.2]]);
 else if(f==='eclat')poly([...Array(18)].map((_,k)=>{const a=k*Math.PI/9-Math.PI/2,q=k%2?.8:1.14;return[Math.cos(a)*q,Math.sin(a)*q]}));
 else if(f==='etoile')poly([...Array(10)].map((_,k)=>{const a=k*Math.PI/5-Math.PI/2,q=k%2?.5:1.12;return[Math.cos(a)*q,Math.sin(a)*q]}));
 else if(f==='goutte'){c.arc(X,Y-r*.2,r*.8,Math.PI*.82,Math.PI*2.18);c.lineTo(X,Y+r*1.12);c.closePath()}
 else if(f==='plume')poly([[-.72,-.72],[.72,-.72],[.72,.72],[-.72,.72]]);
 else c.arc(X,Y,r*(f==='planete'?.86:1),0,7)}
const anneau=(c,X,Y,r,col)=>{c.beginPath();c.ellipse(X,Y,r*1.35,r*.4,-.35,0,7);c.strokeStyle=col;c.lineWidth=Math.max(1,r*.13);c.stroke()};
const toile=(w,h=w)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
/* Petites images prêtes à poser : une par forme et couleur, avec son halo */
const lutins=new Map();
function lutin(f,col,t){const n=t<26?24:t<56?48:96,k=f+col+n;if(!lutins.has(k)){const c=toile(n),g=c.getContext('2d');g.scale(n/96,n/96);const h=g.createRadialGradient(48,48,8,48,48,48);h.addColorStop(0,col+'66');h.addColorStop(1,col+'00');g.fillStyle=h;g.fillRect(0,0,96,96);
  forme(g,f,48,48,20);if(f==='plume'||f==='planete'){g.fillStyle='#17161d';g.fill();g.strokeStyle=col;g.lineWidth=5;g.stroke()}else{g.fillStyle=col;g.fill();g.strokeStyle='#ffffffaa';g.lineWidth=2;g.stroke()}
  if(f==='planete')anneau(g,48,48,20,col);lutins.set(k,c)}return lutins.get(k)}

/* ---------- Portraits : demandés seulement quand la vue est posée et qu'ils seraient lisibles, six à la fois ---------- */
const vign=new Map(),file=[];let encours=0;
/* Deux apparitions qui ont la même image partagent la même vignette */
const images=i=>{if(!i.im){i.im=i.img?.()||[];i.cle=i.f+i.col+i.im.map(l=>l[0]).join('|')}return i.im};
function vignette(i,vouloir){if(!images(i).length)return null;const v=vign.get(i.cle);if(v){if(v.c){vign.delete(i.cle);vign.set(i.cle,v)}return v.c}if(vouloir&&!file.some(o=>o.cle===i.cle))file.push(i);return null}
function charger(){while(encours<6&&file.length){const i=file.shift(),l=i.im,v={};vign.set(i.cle,v);encours++;
 Promise.all(l.map(([u,ix])=>new Promise(ok=>{const g=new Image();g.referrerPolicy='no-referrer';g.onload=()=>ok([g,ix]);g.onerror=()=>ok(null);g.src=u}))).then(r=>{encours--;r=r.filter(Boolean);if(r.length){v.c=peindre(i,r);
   /* Au-delà de 350 vignettes, les plus anciennement vues sont oubliées */
   if(vign.size>350)for(const [k,o] of vign){if(vign.size<=350)break;if(o.c&&o!==v)vign.delete(k)}}sale();charger()})}}
function peindre(i,l){const c=toile(144),g=c.getContext('2d');g.save();forme(g,i.f,72,72,60);g.clip();g.fillStyle='#1b1a21';g.fillRect(0,0,144,144);
 l.forEach(([im,ix],k)=>{const w=144/l.length,e=Math.max(w/im.naturalWidth,144/im.naturalHeight),iw=im.naturalWidth*e,ih=im.naturalHeight*e;g.save();g.beginPath();g.rect(k*w,0,w,144);g.clip();g.drawImage(im,k*w-(iw-w)*(ix??50)/100,-(ih-144)*.15,iw,ih);g.restore()});
 g.restore();if(l.length>1){g.fillStyle=i.col;g.fillRect(70,12,4,120)}forme(g,i.f,72,72,60);g.strokeStyle=i.col;g.lineWidth=7;g.stroke();return c}

/* ---------- Dessin ---------- */
const ciel=[...Array(170)].map((_,k)=>{const s=n=>{const v=Math.sin(k*n)*43758.5;return v-Math.floor(v)};return[s(12.9)*6.283,(s(78.2)-.5)*2.6,s(37.7)*1.5+.4,s(3.3)*.6+.2]});
function fond(){x.fillStyle='#07060b';x.fillRect(0,0,W,H);const M=Math.max(W,H);
 for(const [a,b,c,r] of [[.2,.25,'#4a1a5c',.75],[.85,.7,'#12305e',.8],[.6,.1,'#5c1520',.55]]){const px=W*a-cam.yaw*W*.12,py=H*b-cam.pitch*H*.2,g=x.createRadialGradient(px,py,0,px,py,M*r);g.addColorStop(0,c+'59');g.addColorStop(1,c+'00');x.fillStyle=g;x.fillRect(0,0,W,H)}
 x.fillStyle='#fff';for(const [a,b,r,o] of ciel){let u=(a-cam.yaw-cam.x*.00012)%6.283;if(u<0)u+=6.283;x.globalAlpha=o;x.fillRect((u/6.283*1.6-.3)*W,(b/2.6+.5)*H*1.4-H*.2-cam.pitch*H*.35,r,r)}x.globalAlpha=1}
const texte=(t,px,py,al,col='#f4f1ec')=>{x.globalAlpha=al;x.lineWidth=4;x.strokeStyle='#07060bdd';x.strokeText(t,px,py);x.fillStyle=col;x.fillText(t,px,py);x.globalAlpha=1};
const libre=(l,a,b,c,d)=>{if(l.some(r=>a<r[2]&&c>r[0]&&b<r[3]&&d>r[1]))return false;l.push([a,b,c,d]);return true};

/* Portes du temps : un cercle autour de toutes les branches, une droite verticale à plat */
function portes(occ){const pa=U*F/cam.D,pas=pa*cy>170||(vue==='tunnel'&&cam.D<200)?1:pa>26?5:10,av=vue==='tunnel'?2600:cam.D*3+400;
 for(let a=Math.ceil(AN/pas)*pas;a<=FIN+pas;a+=pas){const gx=(a-AN)*U;if(Math.abs(gx-cam.x)>av)continue;const dix=a%10===0;
  x.beginPath();let ok=false,al=0;const rh=mel(R3,(Y2[1]-Y2[0])/2),cy0=mel(0,(Y2[0]+Y2[1])/2),rz=R3*(1-cam.m);
  if(cam.m>.98){if(proj(gx,Y2[0],0)){x.moveTo(X,0);x.lineTo(X,H);ok=true;al=1}}
  else for(let k=0;k<=44;k++){const t=k/44*6.2832;if(proj(gx,cy0+Math.sin(t)*rh,Math.cos(t)*rz)){ok?x.lineTo(X,Y):x.moveTo(X,Y);ok=true;al=Math.max(al,brume())}else ok=false}
  x.globalAlpha=al*(dix?.34:.15);x.strokeStyle=EPO.find(e=>a>=e.de&&a<=e.a)?.c||'#fff';x.lineWidth=dix?1.6:1;x.stroke();x.globalAlpha=1;
  /* L'année est écrite sous le tronc, ou en bas de l'écran à plat */
  if(proj(gx,mel(B[0].R0+8,0),0)&&P>cam.D*.2){const t=Math.max(12,Math.min(dix?30:20,F/P*(dix?16:11))),py=cam.m>.5?H-12:Y+t;if(X>-40&&X<W+40&&py>0&&py<H+20){x.font=`400 ${t}px Anton,Impact,sans-serif`;x.textAlign='center';const w=x.measureText(a).width/2+3;if(libre(occ,X-w,py-t,X+w,py+3))texte(a,X,py,(cam.m>.5?1:brume())*(dix?.95:.75),'#dcd8d1')}}}}

function lignes(){for(const b of B){const p=b.p,vif=!sel||sel.b===b.id;x.strokeStyle=b.col;const ep=b.fam==='t'?3.4:b.fam==='mcu'?2.8:1.8;
 const n0=b.n0;for(let k=0,fin;k<p.length-1;k=fin){fin=Math.min(k<n0?Math.min(k+7,n0):k+6,p.length-1);x.beginPath();let ok=false,al=0,n=0,q=1;for(let j=k;j<=fin;j++){const [a,c,d,e]=p[j];if(proj(a,mel(c,e),d*(1-cam.m))&&P>cam.D*.12){ok?x.lineTo(X,Y):x.moveTo(X,Y);ok=true;al=Math.max(al,brume()*Math.min(1,(P/cam.D-.1)*2.2));q=F/P;n++}else ok=false}
  if(n<2)continue;if(k<b.n0)al*=1-.62*cam.m;x.lineWidth=Math.max(1,Math.min(7,ep*Math.sqrt(q)));x.globalAlpha=al*(vif?.24:.08);const l=x.lineWidth;x.lineWidth=l*3.4;x.stroke();x.lineWidth=l;x.globalAlpha=al*(vif?.9:.3);x.stroke()}}x.globalAlpha=1}

/* Liens de l'élément choisi : des arcs qui passent au-dessus des branches */
function arcs(){if(!sel)return;const A=[sel.x,mel(sel.y3,sel.y2),sel.z3*(1-cam.m)],n=lies.size;x.lineWidth=n>60?1.2:1.8;
 for(const o of lies){if(masque(o))continue;const C=[o.x,mel(o.y3,o.y2),o.z3*(1-cam.m)],d=Math.hypot(C[0]-A[0],C[1]-A[1],C[2]-A[2]),h=Math.min(170,d*.22);
  x.beginPath();let ok=false;for(let k=0;k<=18;k++){const t=k/18,s=4*t*(1-t);if(proj(A[0]+(C[0]-A[0])*t,A[1]+(C[1]-A[1])*t-h*s,A[2]+(C[2]-A[2])*t)){ok?x.lineTo(X,Y):x.moveTo(X,Y);ok=true}else ok=false}
  x.strokeStyle=o.col;x.globalAlpha=n>60?.42:.68;x.stroke()}
 /* Le fil : d'une apparition à la suivante */
 x.strokeStyle=sel.col;x.lineWidth=2.6;x.globalAlpha=.95;
 for(let j=1;j<fil.length;j++){const a=fil[j-1],c=fil[j],p=[a.x,mel(a.y3,a.y2),a.z3*(1-cam.m)],q=[c.x,mel(c.y3,c.y2),c.z3*(1-cam.m)],h=Math.min(40,Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2])*.16);x.beginPath();let ok=false;for(let k=0;k<=10;k++){const t=k/10;if(proj(p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t-h*4*t*(1-t),p[2]+(q[2]-p[2])*t)){ok?x.lineTo(X,Y):x.moveTo(X,Y);ok=true}else ok=false}x.stroke()}x.globalAlpha=1}

const points=new Map();
function noeuds(occ,repos){vus=[];points.forEach(l=>{l.length=0});
 for(const i of I){if(masque(i))continue;if(!proj(i.x,mel(i.y3,i.y2),i.z3*(1-cam.m)))continue;const e=F/P,r=i.ray*e;if(X<-r||X>W+r||Y<-r||Y>H+r)continue;
  const pres=Math.min(1,Math.max(0,(P/cam.D-.12)*6));if(!pres&&i!==sel)continue;const li=proches.has(i);
  i.X=X;i.Y=Y;i.P=P;i.R=i===sel?Math.max(r,15):li?Math.max(r,i.ori?4.5:5):r;i.A=Math.min(1,brume()*pres)*(sel&&i!==sel&&!li?.14:1);
  /* Trop petit pour une forme : un point, sans attendre le tri */
  if(i.R<1.7){const k=i.col+Math.ceil(i.A*5);let l=points.get(k);if(!l)points.set(k,l=[]);l.push(X,Y,Math.max(1.2,i.R*2));continue}vus.push(i)}
 for(const [k,l] of points){if(!l.length)continue;x.fillStyle=k.slice(0,7);x.globalAlpha=+k.slice(7)/5;x.beginPath();for(let j=0;j<l.length;j+=3)x.rect(l[j]-l[j+2]/2,l[j+1]-l[j+2]/2,l[j+2],l[j+2]);x.fill()}
 vus.sort((a,b)=>(a===sel)-(b===sel)||proches.has(a)-proches.has(b)||b.P-a.P);
 for(const i of vus){const r=i.R;x.globalAlpha=i===sel?1:i.A;
  const v=r>=(i.ori?9:11)?vignette(i,repos&&i.A>.35):null;
  if(v){const t=r*2.4;x.drawImage(v,i.X-t/2,i.Y-t/2,t,t)}
  else{const t=r*4.8;x.drawImage(lutin(i.f,i.c==='u'?i.br.col:i.col,t*DPR),i.X-t/2,i.Y-t/2,t,t);
   if(r>=13&&i.ini&&i.ini.length<8){x.font=`400 ${Math.min(r*.62,r*2.6/Math.max(2,i.ini.length))}px Anton,Impact,sans-serif`;x.textAlign='center';x.fillStyle=i.f==='planete'||i.f==='plume'?'#fff':'#0c0b10';x.fillText(i.ini,i.X,i.Y+r*.22)}}
  if(i===sel||i===survol){forme(x,i.f,i.X,i.Y,r*1.18);x.strokeStyle='#fff';x.lineWidth=3;x.stroke()}}
 x.globalAlpha=1;
 /* Noms : l'élément choisi, ses liens, puis les plus reliés, sans jamais se recouvrir */
 const n=vus.filter(i=>i===sel||i===survol||(i.A>.3&&(i.R>=15||(proches.has(i)&&proches.size<90)||(i.w>14&&i.R>=9)))),rg=i=>i===sel?1e6:i===survol?9e5:(proches.has(i)?1e4:0)+(i.ori?0:300)+i.R*8+i.w;let nb=0;x.textAlign='center';
 for(const i of n.sort((a,b)=>rg(b)-rg(a))){if(nb>(W<640?34:80))break;const t=Math.max(12,Math.min(16,i.R*.52));x.font=`700 ${t}px "Source Sans 3",system-ui,sans-serif`;const nom=i.n.length>28&&i!==sel?i.n.slice(0,27)+'…':i.n,w=x.measureText(nom).width/2+3,py=i.Y+i.R*1.15+t;
  if(libre(occ,i.X-w,py-t,i.X+w,py+4)){texte(nom,i.X,py,i===sel||i===survol?1:Math.max(.62,i.A));nb++}}}

/* Le nom d'une branche suit la partie visible de sa ligne ; le toucher choisit cet univers */
function titres(occ){zones=[];for(const i of vus)if(i.R>=12&&i.A>.5)occ.push([i.X-i.R,i.Y-i.R,i.X+i.R,i.Y+i.R]);const demi=W/2*cam.D/F*Math.max(.25,Math.abs(cy));x.textAlign='left';
 for(const b of [...B].sort((a,c)=>(c.fam==='t')-(a.fam==='t')||(c.fam==='mcu')-(a.fam==='mcu')||c.l.length-a.l.length)){
  const ax=vue==='tunnel'?Math.max(b.x0,Math.min(b.x1,cam.x+60)):Math.max(b.x0-8,Math.min(b.x1,cam.x-demi*.92));
  let ha=0;if(cam.m)for(const i of b.l)if(-i.dy>ha&&i.x>ax-30&&i.x<ax+190*cam.D/F)ha=-i.dy;
  if(!proj(ax,mel(b.y3-b.R-3,b.y2-ha-7),b.z3*(1-cam.m))||P<cam.D*.25)continue;const al=brume();if(al<.32||X<-60||X>W-30||Y<14||Y>H-4)continue;
  const t=Math.max(12,Math.min(b.fam==='t'||b.fam==='mcu'?24:19,F/P*9));x.font=`400 ${t}px Anton,Impact,sans-serif`;const nom=b.n+(b.num&&/\d/.test(b.num)&&F/P>1.4?' · '+b.num:''),w=x.measureText(nom).width,px=Math.min(W-w-16,Math.max(8,X));
  if(!libre(occ,px-2,Y-t,px+w+14,Y+4))continue;x.globalAlpha=al;x.fillStyle=b.col;x.fillRect(px,Y-t*.86,4,t*.95);texte(nom,px+9,Y,Math.min(1,al+.15));if(b.h)zones.push([px-4,Y-t-6,px+w+14,Y+8,b])}}

function dessine(repos){regard();x.setTransform(DPR,0,0,DPR,0,0);x.lineJoin='round';fond();const occ=[[0,0,Math.min(W,280),W<640?104:96]];if(!carte.hidden)occ.push([0,H-carte.offsetHeight-8,Math.min(W,532),H]);
 portes(occ);lignes();arcs();noeuds(occ,repos);titres(occ);voile()}
function voile(){const g=x.createRadialGradient(0,0,0,0,0,W<640?230:330);g.addColorStop(0,'#07060be6');g.addColorStop(.5,'#07060ba6');g.addColorStop(1,'#07060b00');x.save();x.scale(1,.5);x.fillStyle=g;x.fillRect(0,0,460,440);x.restore()}

/* ---------- Boucle : elle ne tourne que si quelque chose bouge et que la Timeline est visible ---------- */
let DPR=1,raf=0,av=0,visible=false,voyage=false,tenu=null,elan=null,posee=0;
const plein=()=>dlgT.open,active=()=>pret&&W>0&&(plein()?document.querySelectorAll('dialog[open]').length===1:visible&&!document.querySelector('dialog[open]'));
function sale(){if(!raf&&active()){raf=requestAnimationFrame(boucle);if(!stage.dataset.bouge)stage.dataset.bouge='oui'}}
const borne=()=>{but.x=Math.max(-150,Math.min((FIN-AN+1)*U+150,but.x));const [a,b]=but.m?Y2:[-R3,R3];but.y=Math.max(a,Math.min(b,but.y));but.z=but.m?0:Math.max(-R3,Math.min(R3,but.z));but.D=Math.max(MIN,Math.min(loin(),but.D));but.pitch=Math.max(-1.45,Math.min(1.45,but.pitch))};
const loin=()=>(FIN-AN)*U*F/W*1.5;
/* Écart restant à l'écran, en pixels, à l'image précédente : plus il est petit, plus la caméra finit vite, car ces images ne montrent presque rien */
let ecart=1e4;
function boucle(t){raf=0;if(!active()){delete stage.dataset.bouge;return}const dt=Math.min(.05,(t-av)/1000||.016);av=t;
 if(tenu)bouge(tenu,dt);
 if(elan){but.x+=elan[0]*dt;but.y+=elan[1]*dt;but.z+=elan[2]*dt;const k=Math.exp(-dt*3.2);elan=elan.map(v=>v*k);if(Math.hypot(...elan)<cam.D*.02)elan=null}
 if(voyage&&!RM){but.x+=U*1.4*dt;if(but.x>=(FIN-AN+.9)*U)voyager(false)}
 borne();let reste=0;const k=RM?1:1-Math.exp(-dt*(vif+60/(ecart+12)));
 for(const c of ['x','y','z','yaw','pitch','m']){const d=but[c]-cam[c];cam[c]+=d*k;reste=Math.max(reste,Math.abs(d)*(c==='yaw'||c==='pitch'||c==='m'?400:F/cam.D))}
 const ld=Math.log(but.D/cam.D);cam.D*=Math.exp(ld*k);reste=Math.max(reste,Math.abs(ld)*300);
 ecart=reste;const repos=reste<.4&&!tenu&&!elan&&!voyage;if(repos)Object.assign(cam,but);
 if(reste>3)posee=t;const calme=t-posee>140||voyage;
 dessine(calme);tete();if(calme)charger();
 if(!repos||!calme)sale();else{delete stage.dataset.bouge;stage.dataset.echelle=(F/cam.D).toFixed(2);stage.dataset.portraits=[...vign.values()].filter(v=>v.c).length}}
function taille(){const r=cv.getBoundingClientRect();if(!r.width)return;DPR=Math.min(devicePixelRatio||1,2);W=r.width;H=r.height;F=Math.max(H,W*.62)*1.05;cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);if(!raf&&active()){dessine(false);sale()}histo()}

/* ---------- Année, époque, grands moments ---------- */
let anVu=0;
function tete(){const a=Math.max(AN,Math.min(FIN,AN+Math.floor(cam.x/U)));if(a===anVu)return;anVu=a;const e=EPO.find(e=>a>=e.de&&a<=e.a),l=$('#tlAn'),g=$('#tlEp');
 l.textContent=a;if(ANNEES.has(a)){l.href='#x-annee-'+a;l.setAttribute('aria-label',`${a} : fiche de l’année`)}else{l.removeAttribute('href');l.removeAttribute('aria-label')}
 g.textContent=e?.n||'';if(e)g.href='#x-era-'+e.k;$('#tlCap').textContent=(grands.get(a)||[]).filter((i,k,l)=>l.findIndex(o=>norm(o.n)===norm(i.n))===k).slice(0,4).map(i=>i.n).join(' · ');
 stage.dataset.annee=a;if(document.activeElement!==reg||!glisse)reg.value=a;reg.setAttribute('aria-valuetext',`${a}${e?', '+e.n:''}`)}
const reg=$('#tlR');let glisse=false;
function histo(){const c=$('#tlHi'),r=c.getBoundingClientRect();if(!pret||!r.width)return;c.width=r.width*DPR;c.height=r.height*DPR;const g=c.getContext('2d'),n=FIN-AN+1,nb=Array(n).fill(0);I.forEach(i=>{if(!masque(i))nb[i.y-AN]++});
 const mx=Math.max(...nb,1),m=7*DPR,w=(c.width-2*m)/(n-1);nb.forEach((v,k)=>{const h=Math.max(1,Math.sqrt(v/mx)*c.height);g.fillStyle=EPO.find(e=>AN+k>=e.de&&AN+k<=e.a)?.c||'#fff';g.globalAlpha=.75;g.fillRect(m+k*w-w*.36,c.height-h,w*.72,h)})}

/* ---------- Déplacements ---------- */
const main=()=>{vif=7;voyage&&voyager(false);elan=null};
/* Déplacement dans le plan de l'écran, en pixels */
function glisser(dx,dy){const e=cam.D/F;if(vue==='tunnel'){but.x+=dy*e*2.2;but.z+=dx*e;return}
 but.x-=(dx*cy-dy*sy*sp)*e;but.y-=dy*cp*e;but.z-=(-dx*sy-dy*cy*sp)*e}
function tourner(a,b){if(vue==='2d')return;but.yaw+=a;but.pitch+=b}
/* Plonger : on s'approche du point sous le doigt ; au plus près, et dans le tunnel, on avance dans la direction du regard */
function zoomer(k,px=W/2,py=H/2){if(vue==='tunnel'){but.x+=Math.log(k)*but.D*1.3;return}
 const D=but.D,n=Math.max(MIN,Math.min(loin(),D/k)),e=(D-n)/F,dx=px-W/2,dy=py-H/2;but.D=n;but.x+=(dx*cy-dy*sy*sp)*e;but.y+=dy*cp*e;but.z+=(-dx*sy-dy*cy*sp)*e;
 if(n===MIN&&k>1&&!but.m){const a=Math.log(k)*42;but.x+=sy*cp*a;but.y+=sp*a;but.z+=cy*cp*a}}
function bouge(m,dt){const v=cam.D*.95*dt;
 if(m==='avance')but.x+=v;else if(m==='recule')but.x-=v;else if(m==='monte')but.y-=v*.8;else if(m==='descend')but.y+=v*.8;
 else if(m==='plonge')zoomer(Math.exp(dt*1.7));else if(m==='eloigne')zoomer(Math.exp(-dt*1.7));else tourner((m==='gauche'?1:-1)*dt*1.1,0)}
function changer(v){vue=v;stage.dataset.vue=v;stage.querySelectorAll('.tlv button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));stage.querySelectorAll('[data-m=gauche],[data-m=droite]').forEach(b=>{b.disabled=v==='2d';b.style.opacity=v==='2d'?.4:''});
 cam.yaw=((cam.yaw+Math.PI)%6.2832+6.2832)%6.2832-Math.PI;vif=3.2;but.m=v==='2d'?1:0;
 if(v==='3d')Object.assign(but,{yaw:-.62,pitch:.34,D:Math.max(260,Math.min(1100,but.D*(but.D<300?2:1)))});else if(v==='tunnel')Object.assign(but,{yaw:Math.PI/2,pitch:.16,D:300});else Object.assign(but,{yaw:0,pitch:0,D:W<640?520:760});
 if(sel){const p=place(sel);[but.x,but.y,but.z]=p}else{but.y=v==='tunnel'?-34:v==='3d'?-20:0;but.z=0}sale()}
function voyager(o){if(o===voyage)return;voyage=o;clearInterval(voyager.t);const b=$('#tlP');b.setAttribute('aria-pressed',o);b.firstElementChild.innerHTML=o?'<path d="M7 5h4v14H7zM13 5h4v14h-4z"/>':'<path d="M7 4v16l13-8z"/>';
 if(o){choisir(null);elan=null;vif=7;if(but.x>(FIN-AN-1)*U)but.x=0;if(RM)voyager.t=setInterval(()=>{but.x+=U;if(but.x>(FIN-AN+.9)*U||!active())voyager(false);sale()},1600)}sale()}

/* ---------- Élément choisi ---------- */
const nomB=b=>b.n+(b.num&&b.num!=='?'&&b.num!=='—'?` (${b.num})`:'');
function choisir(i,aller=true){sel=i;const app=i?(i.ori||i).app||[]:[],dans=new Set(app.map(a=>a.de).filter(Boolean));fil=retours?app:[];sat=retours&&i?.sat||[];const ici=new Set(sat.map(o=>o.ori));
 /* Les œuvres où il revient sont montrées par le fil ; les arcs vont vers le reste, ou vers la seule œuvre d'une réapparition */
 lies=new Set(!i?[]:i.ori?[i.de]:[...(L.get(i.h)||[])].map(h=>parH.get(h)).filter(o=>o&&!(retours&&(dans.has(o)||ici.has(o)))));proches=new Set([...lies,...fil,...sat,...(retours?dans:[])]);proches.delete(i);
 stage.dataset.sel=i?i.id:'';carte.hidden=!i;if(!i)return sale();
 const l=i.br.l.filter(o=>(!o.ori&&!masque(o))||o===i),k=l.indexOf(i),v=images(i),na=fil.indexOf(i),nl=(L.get(i.h)||[]).size||0;
 carte.style.setProperty('--c',i.col);
 carte.innerHTML=`<div class="hd">${v[0]?`<img class="im" src="${esc(v[0][0])}" alt="" referrerpolicy="no-referrer"${v[0][1]==null?'':` style="object-position:${+v[0][1]}% 15%"`}>`:`<svg class="em" viewBox="0 0 52 52" aria-hidden="true">${icone(i.f,i.col,26,26,19)}</svg>`}<div><h3>${esc(i.l)}</h3><p class="small">${esc(i.t)} · <b>${esc(i.d)}</b></p>${i.ori?`<p>${i.c==='c'?'Crée':'Revient dans'} <b>${esc(i.de.l)}</b></p>`:''}<p class="small">${esc(nomB(i.br))}</p></div><button type="button" class="x" aria-label="Fermer la carte">×</button></div>
 ${na>=0?`<div class="tlb tlap"><button type="button" data-a="-1" aria-label="Apparition précédente"${na?'':' disabled'}>‹</button><span>${i.c==='c'?'Année de création':'Apparition'} <b>${na+1}</b> sur ${fil.length}</span><button type="button" data-a="1" aria-label="Apparition suivante"${na<fil.length-1?'':' disabled'}>›</button></div>`:''}${i.s&&!i.ori?`<p id="tlTx">${esc(i.s)}</p>`:''}${i.rep?`<p class="small">${esc(i.rep)}</p>`:''}<div class="tlb"><button type="button" data-d="-1" aria-label="Élément précédent de la branche"${k?'':' disabled'}>←</button><a href="${esc(i.h)}">Ouvrir la fiche</a>${nl?`<button type="button" data-l>${fil.length>1?`Voir ses ${fil.length} ${i.c==='c'?'années':'apparitions'}`:sat.length?'Voir ce qui l’entoure':`Voir ses ${nl} lien${nl>1?'s':''}`}</button>`:''}<button type="button" data-d="1" aria-label="Élément suivant de la branche"${k<l.length-1?'':' disabled'}>→</button></div>`;
 vignette(i,true);charger();
 if(aller){main();vif=4;[but.x,but.y,but.z]=place(i);const D=F/(i.ori?12:vue==='tunnel'?3.6:7);if(but.D>D||vue==='tunnel')but.D=D;
  /* L'élément reste au-dessus de sa carte */
  const e=but.D/F*carte.offsetHeight*.42;but.y+=e*(vue==='tunnel'?.8:1)}sale()}
const voisin=n=>{const l=(sel?sel.br:B.find(b=>b.id==='616')).l.filter(o=>(!o.ori&&!masque(o))||o===sel);const k=sel?l.indexOf(sel)+n:l.findIndex(o=>o.x>=cam.x);if(l[k])choisir(l[k])};
/* Recule juste assez pour voir d'un coup tout ce qui est relié, au-dessus de la carte */
function cadrer(){if(vue==='tunnel')changer('3d');const p=(sat.length?[sel,...sat]:[sel,...lies,...fil]).filter(o=>!masque(o)).map(place),b=[0,1,2].map(k=>{const v=p.map(q=>q[k]);return[Math.min(...v),Math.max(...v)]});vif=3;elan=null;
 if(!but.m)Object.assign(but,W<H?{yaw:-1.08,pitch:.62}:{yaw:-.3,pitch:.36});[but.x,but.y,but.z]=b.map(([a,c])=>(a+c)/2);
 const garde={...cam},bas=H-carte.offsetHeight-60;let D,x0,x1,y0,y1;
 /* La perspective décale le centre : trois passes suffisent à le retrouver */
 for(let tour=0;tour<3;tour++){for(D=90;D<loin();D*=1.07){Object.assign(cam,but,{D});regard();x0=y0=1e9;x1=y1=-1e9;let tous=true;for(const q of p){if(!proj(...q)){tous=false;break}x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y)}if(tous&&x1-x0<W*.86&&y1-y0<Math.max(60,bas-120))break}
 but.D=D;const e=D/F,dx=(x0+x1)/2-W/2,dy=(y0+y1)/2-(110+bas)/2;but.x+=(dx*cy-dy*sy*sp)*e;but.y+=dy*cp*e;but.z+=(-dx*sy-dy*cy*sp)*e;if(but.m)but.z=0}
 Object.assign(cam,garde);sale()}
function viser(px,py){let m=null,md=1e9;for(let k=vus.length-1;k>=0;k--){const i=vus[k];if(i.A<.25&&!proches.has(i))continue;const d=Math.hypot(i.X-px,i.Y-py),s=d-i.R;if(s<(plein()||W<640?16:12)&&(s<0?d-1e4+ (i.P-cam.D)*.2:d)<md){md=s<0?d-1e4+(i.P-cam.D)*.2:d;m=i}}
 if(m)return m;const z=zones.find(z=>px>=z[0]&&px<=z[2]&&py>=z[1]&&py<=z[3]);return z?parH.get(z[4].h)||z[4].l[0]:null}

/* ---------- Commandes ---------- */
const doigts=new Map();let depart=null,geste=null,vit=[0,0],tv=0;
const pos=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
cv.addEventListener('pointerdown',e=>{if(!pret)return;main();doigts.set(e.pointerId,pos(e));cv.setPointerCapture(e.pointerId);fermer();
 if(doigts.size===1){depart={p:pos(e),bouge:false,tourne:e.button===2||e.shiftKey||e.ctrlKey};vit=[0,0];tv=e.timeStamp}else{depart&&(depart.bouge=true);geste=mesure()}sale()});
const mesure=()=>{const [a,b]=[...doigts.values()];return{c:[(a[0]+b[0])/2,(a[1]+b[1])/2],d:Math.hypot(a[0]-b[0],a[1]-b[1])}};
cv.addEventListener('pointermove',e=>{const p=pos(e);
 if(!doigts.has(e.pointerId)){if(e.pointerType==='mouse'&&pret){const s=viser(...p);cv.classList.toggle('vise',!!s);if(s!==survol){survol=s;sale()}}return}
 const q=doigts.get(e.pointerId);doigts.set(e.pointerId,p);const dx=p[0]-q[0],dy=p[1]-q[1];
 if(doigts.size===2){const g=mesure();if(geste){zoomer(Math.max(.5,Math.min(2,g.d/geste.d)),...g.c);const a=g.c[0]-geste.c[0],b=g.c[1]-geste.c[1];vue==='2d'?glisser(a,b):tourner(a*.006,b*.005)}geste=g;vif=14}
 else if(depart){if(!depart.bouge&&Math.hypot(p[0]-depart.p[0],p[1]-depart.p[1])<6)return;depart.bouge=true;cv.classList.add('tire');vif=16;
  if(depart.tourne)tourner(dx*.006,dy*.005);else{glisser(dx,dy);const dt=Math.max(8,e.timeStamp-tv);vit=[vit[0]*.6+dx/dt*400,vit[1]*.6+dy/dt*400];tv=e.timeStamp}}sale()});
const lache=e=>{if(!doigts.delete(e.pointerId))return;geste=null;cv.classList.remove('tire');if(doigts.size)return;
 if(e.type==='pointerup'&&depart&&!depart.bouge){const i=viser(...depart.p);if(i!==sel||i)choisir(i)}
 else if(depart?.bouge&&!depart.tourne&&!RM&&e.timeStamp-tv<60&&Math.hypot(...vit)>90){const a={...but};glisser(...vit);elan=[but.x-a.x,but.y-a.y,but.z-a.z];Object.assign(but,a);vif=10}
 depart=null;sale()};
cv.addEventListener('pointerup',lache);cv.addEventListener('pointercancel',lache);cv.addEventListener('pointerleave',()=>{if(survol){survol=null;sale()}});
cv.addEventListener('contextmenu',e=>e.preventDefault());
/* Dans la page, la molette fait défiler la page ; elle plonge en plein écran, ou avec Ctrl (et le pincement du pavé tactile) */
cv.addEventListener('wheel',e=>{if(!plein()&&!e.ctrlKey)return;e.preventDefault();main();vif=10;zoomer(Math.exp(-Math.max(-120,Math.min(120,e.deltaY*(e.deltaMode?30:1)))*(e.ctrlKey?.008:.0022)),...pos(e));sale()},{passive:false});
const TOU={ArrowLeft:'recule',ArrowRight:'avance',ArrowUp:'monte',ArrowDown:'descend','+':'plonge','=':'plonge','-':'eloigne'};
cv.addEventListener('keydown',e=>{if(e.altKey||e.metaKey||e.ctrlKey||!pret)return;let k=TOU[e.key];if(e.shiftKey&&e.key==='ArrowLeft')k='gauche';if(e.shiftKey&&e.key==='ArrowRight')k='droite';
 if(k){main();bouge(k,.16)}else if(e.key==='PageDown')voisin(1);else if(e.key==='PageUp')voisin(-1);else if(e.key==='Home'){main();vif=3;but.x=20}else if(e.key==='End'){main();vif=3;but.x=(FIN-AN)*U}
 else if(e.key==='Enter'&&sel)location.hash=sel.h;else return;e.preventDefault();sale()});
stage.querySelectorAll('[data-m]').forEach(b=>{const stop=()=>{if(tenu===b.dataset.m){tenu=null;sale()}};
 b.addEventListener('pointerdown',e=>{if(!pret||e.button)return;main();vif=12;tenu=b.dataset.m;b.setPointerCapture(e.pointerId);sale()});
 ['pointerup','pointercancel','lostpointercapture','blur'].forEach(t=>b.addEventListener(t,stop));b.addEventListener('contextmenu',e=>e.preventDefault());
 /* Un appui bref, ou le clavier, avance d'un pas */
 b.addEventListener('click',()=>{if(!pret)return;vif=8;bouge(b.dataset.m,.22);sale()})});
stage.querySelector('.tlv').onclick=e=>{const b=e.target.closest('button');if(b&&pret){main();changer(b.dataset.v)}};
$('#tlP').onclick=()=>pret&&voyager(!voyage);
reg.addEventListener('pointerdown',()=>{glisse=true});addEventListener('pointerup',()=>{glisse=false});
reg.oninput=()=>{main();vif=9;but.x=(reg.value-AN+.5)*U;if(sel)choisir(null);sale()};
carte.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.d){const d=b.dataset.d;voisin(+d);(carte.querySelector(`[data-d="${d}"]:not(:disabled)`)||carte.querySelector('a')).focus({preventScroll:true})}else if(b.dataset.a){const d=b.dataset.a;choisir(fil[fil.indexOf(sel)+ +d]);(carte.querySelector(`[data-a="${d}"]:not(:disabled)`)||carte.querySelector('a')).focus({preventScroll:true})}else if('l' in b.dataset)cadrer();else{choisir(null);cv.focus({preventScroll:true})}};
/* Volets */
const PAN=[['#tlF','#tlPf'],['#tlS','#tlPs']];
const fermer=()=>{let o=false;PAN.forEach(([b,p])=>{if(!$(p).hidden){$(p).hidden=true;$(b).setAttribute('aria-expanded','false');o=true}});return o};
PAN.forEach(([b,p])=>{$(b).onclick=()=>{const o=$(p).hidden;fermer();if(o&&pret){$(p).hidden=false;$(b).setAttribute('aria-expanded','true');$(p).querySelector('select,input').focus()}}});
stage.addEventListener('keydown',e=>{if(e.key!=='Escape')return;const o=PAN.find(([,p])=>!$(p).hidden);if(o){e.preventDefault();e.stopPropagation();fermer();$(o[0]).focus()}});
$('#tlI').oninput=e=>{const q=norm(e.target.value),r=q?O.map(i=>[i,i.q0===q?0:i.q.startsWith(q)?1:(' '+i.q).includes(' '+q)?2:i.q.includes(q)?3:9]).filter(a=>a[1]<9).sort((a,b)=>a[1]-b[1]||b[0].w-a[0].w).slice(0,8):[];
 $('#tlRes').innerHTML=r.map(([i])=>`<button type="button" data-h="${esc(i.h)}"><b>${esc(i.l)}</b><br><span>${esc(i.t)} · ${i.y}</span></button>`).join('')||(q?'<p class="small">Aucun résultat</p>':'')};
$('#tlI').onkeydown=e=>{if(e.key==='Enter')$('#tlRes button')?.click()};
$('#tlRes').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=parH.get(b.dataset.h);if(caches.delete(i.c))calques();fermer();choisir(i);cv.focus({preventScroll:true})};
/* Icône d'un calque, la même forme que sur le canvas, en SVG */
function icone(f,col,X,Y,r){let d='';const n=v=>+v.toFixed(1),c={beginPath(){},closePath(){d+='Z'},moveTo(a,b){d+=`M${n(a)} ${n(b)}`},lineTo(a,b){d+=`L${n(a)} ${n(b)}`},roundRect(a,b,w,h,q){const s=(p,v)=>`a${n(q)} ${n(q)} 0 0 1 ${n(p)} ${n(v)}`;d+=`M${n(a+q)} ${n(b)}h${n(w-2*q)}${s(q,q)}v${n(h-2*q)}${s(-q,q)}h${n(2*q-w)}${s(-q,-q)}v${n(2*q-h)}${s(q,-q)}Z`},
  arc(a,b,q,s,t){if(t-s>6.3){d+=`M${n(a-q)} ${n(b)}a${n(q)} ${n(q)} 0 1 0 ${n(2*q)} 0a${n(q)} ${n(q)} 0 1 0 ${n(-2*q)} 0Z`;return}d+=`M${n(a+q*Math.cos(s))} ${n(b+q*Math.sin(s))}A${n(q)} ${n(q)} 0 1 1 ${n(a+q*Math.cos(t))} ${n(b+q*Math.sin(t))}`}};
 forme(c,f,X,Y,r);const creux=f==='plume'||f==='planete';return `<path d="${d}" fill="${creux?'none':col}" stroke="${creux?col:'none'}" stroke-width="${r/5}"/>${f==='planete'?`<ellipse cx="${X}" cy="${Y}" rx="${r*1.3}" ry="${r*.4}" transform="rotate(-20 ${X} ${Y})" fill="none" stroke="${col}" stroke-width="${r/6}"/>`:''}`}
function calques(){$('#tlQ').innerHTML=Object.entries(CAL).map(([k,[n,f,c]])=>`<button type="button" data-c="${k}" aria-pressed="${!caches.has(k)}"><svg viewBox="0 0 24 24" aria-hidden="true">${icone(f,c,12,12,8.6)}</svg>${esc(n)}<span class="small">${O.filter(i=>i.c===k).length}</span></button>`).join('')+`<button type="button" data-r aria-pressed="${retours}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 16c4-12 7 6 10-3s5-6 8-6" fill="none" stroke="#f2f0ec" stroke-width="2"/><circle cx="3" cy="16" r="2.6" fill="#f2f0ec"/><circle cx="21" cy="7" r="2.6" fill="#f2f0ec"/></svg>Réapparitions<span class="small">${I.length-O.length}</span></button>`}
$('#tlQ').onclick=e=>{const b=e.target.closest('button');if(!b)return;if('r' in b.dataset){retours=!retours;b.setAttribute('aria-pressed',String(retours));if(sel)choisir(sel.ori&&!retours?null:sel,false);histo();sale();return}const k=b.dataset.c;caches.has(k)?caches.delete(k):caches.add(k);b.setAttribute('aria-pressed',String(!caches.has(k)));if(sel&&caches.has(sel.c))choisir(null);histo();sale()};
$('#tlBr').onchange=e=>{const b=B.find(b=>b.id===e.target.value);if(!b)return;fermer();choisir(null);main();vif=3;const la=b.x1-b.x0;but.x=Math.min(b.x1,b.x0+Math.min(la/2,400));but.y=but.m?b.y2:b.y3;but.z=but.m?0:b.z3;but.D=Math.max(220,Math.min(620,la*F/W*1.2));cv.focus({preventScroll:true});sale()};

/* ---------- Plein écran : la même scène passe dans une fenêtre qui couvre la page ---------- */
const bE=$('#tlE');
function ouvrir(){if(plein())return;hote.style.height=hote.offsetHeight+'px';dlgT.append(stage);dlgT.showModal();bE.setAttribute('aria-label','Quitter le plein écran');bE.title='Quitter le plein écran';bE.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';cv.focus({preventScroll:true})}
const iconePlein=bE.innerHTML;
bE.onclick=()=>plein()?dlgT.close():ouvrir();
dlgT.addEventListener('cancel',e=>{if(fermer())e.preventDefault()});
dlgT.addEventListener('close',()=>{hote.append(stage);hote.style.height='';bE.setAttribute('aria-label','Plein écran');bE.title='Plein écran';bE.innerHTML=iconePlein;tenu=null;bE.focus({preventScroll:true});sale()});
document.addEventListener('um:page',()=>{if(plein())dlgT.close()});
/* Une fiche ouverte par-dessus se referme : le dessin reprend. « close » ne remonte pas, il s'écoute en capture */
document.addEventListener('close',()=>setTimeout(()=>{construire();sale()}),true);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&voyage)voyager(false)});

/* ---------- Départ : les données ne sont calculées qu'à l'approche de la section ---------- */
let source=null,bios=null;
/* Les biographies arrivent après la Timeline : elles n'ajoutent que des noms à chercher et des liens, sans rien déplacer */
function complete(){if(!pret||!bios)return;const {noms,liens}=bios;bios=null;noms.forEach(([h,l])=>{const i=parH.get(h);if(i)i.q+=' '+norm(l.join(' '))});
 liens.forEach(([a,b])=>{if(parH.has(a)&&parH.has(b))for(const [p,q] of [[a,b],[b,a]]){if(!L.has(p))L.set(p,new Set());L.get(p).add(q)}});stage.dataset.bios='oui'}
document.addEventListener('um:bios',e=>{bios=e.detail;complete()});
const proche=()=>{const r=sect.getBoundingClientRect();return r.top<innerHeight+300&&r.bottom>-300};
/* Un lien partagé ouvre une fiche : la Timeline attend qu'elle se ferme pour se construire */
function construire(){if(pret||!source||!proche()||document.querySelector('dialog[open]'))return;placer(source());B.sort((a,b)=>(b.id==='616')-(a.id==='616'));B[0].R0=B[0].R;pret=true;$('#tlMsg').hidden=true;
 reg.min=AN;reg.max=FIN;const r=$('.tlr');for(let a=1940;a<=FIN;a+=W<420?20:10){const i=document.createElement('i');i.textContent=a;i.style.left=`calc(7px + (100% - 14px)*${(a-AN)/(FIN-AN)})`;r.append(i)}
 const G={t:'Comics',c:'Comics',mcu:'Films et séries',f:'Films et séries',a:'Animation',e:'Hors des univers'};
 $('#tlBr').innerHTML='<option value="">Choisir une branche…</option>'+[...new Set(Object.values(G))].map(g=>`<optgroup label="${g}">${B.filter(b=>G[b.fam]===g).sort((a,b)=>(b.id==='616')-(a.id==='616')||a.n.localeCompare(b.n,'fr')).map(b=>`<option value="${esc(b.id)}">${esc(nomB(b))} · ${b.l.length}</option>`).join('')}</optgroup>`).join('');
 calques();stage.dataset.vue=vue;stage.dataset.elements=O.length;stage.dataset.retours=I.length-O.length;stage.dataset.branches=B.length;taille();
 /* Entrée : toute l'histoire d'un coup, puis un plongeon vers les débuts du MCU */
 Object.assign(but,{x:(2009-AN)*U,y:-15,z:0,D:W<640?760:980});Object.assign(cam,but);if(!RM){Object.assign(cam,{x:(FIN-AN)*U/2,D:loin()*.8,yaw:-.15,pitch:.9});vif=1.4}complete();sale()}
document.addEventListener('um:timeline',e=>{source=e.detail;setTimeout(construire)});
new IntersectionObserver(l=>{visible=l.at(-1).isIntersecting;if(visible)sale();else if(voyage&&!plein())voyager(false)}).observe(stage);
/* La page s'ouvre en haut avant de rejoindre une ancre : seule compte la position au moment de construire */
new IntersectionObserver((l,o)=>{if(pret)return o.disconnect();if(l.at(-1).isIntersecting)setTimeout(construire)},{rootMargin:'300px'}).observe(sect);
new ResizeObserver(taille).observe(cv);
document.fonts?.ready.then(()=>{if(pret)sale()});
}

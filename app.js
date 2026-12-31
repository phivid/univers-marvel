{
/* Portraits distants : écoutés en capture, car ces événements ne remontent pas. La politique de sécurité interdit les attributs onload/onerror. */
document.addEventListener('load',e=>{if(e.target.matches?.('img[data-pt]'))e.target.parentNode.classList.add('ok')},true);
document.addEventListener('error',e=>{if(e.target.matches?.('img[data-pt]'))e.target.remove()},true);
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const TITRE=document.title;
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const BHN=[];
const bh=n=>{BHN.push(n);return `<button class="bhb" data-note="${esc(n)}" aria-label="Trou noir : ${esc(n)}"><svg aria-hidden="true"><use href="#bh"/></svg></button>`};
/* Couleur de texte lisible sur un fond : blanc si le contraste atteint 4,5 (WCAG AA), sinon noir */
const fgOn=bg=>{const h=bg.slice(1),n=parseInt(h.length===3?h.replace(/./g,'$&$&'):h,16),l=v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4};
 return 1.05/(.2126*l(n>>16&255)+.7152*l(n>>8&255)+.0722*l(n&255)+.05)>=4.5?'#fff':'#000'};
/* L'année suit la première apparition, sauf quand le texte la donne déjà */
const premiere=c=>String(c.a).includes(c.y)?c.a:`${c.a} (${c.y})`;
/* Les fiches qui ont une adresse se partagent : le téléphone envoie une carte illustrée avec le lien en légende, sinon le lien est copié */
const boutonPartage=d=>{if(['dlg','xdlg','fdlg'].includes(d.id))d.querySelector('.mb:not(:has(>.partage))')?.insertAdjacentHTML('afterbegin','<p class="partage"><button type="button" class="chip" aria-label="Partager cette fiche" title="Partager cette fiche"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 10.6l6.8-4.2M8.6 13.4l6.8 4.2"/></svg></button> <span role="status"></span></p>')};
/* Carte de partage : dessinée sur l'appareil au moment du partage, rien n'est envoyé à un serveur ni gardé dans le dépôt */
const CARTE={w:1080,h:1350};
/* Fandom sert la même image en plus grand ; si elle tarde, celle déjà affichée suffit */
const chargeImg=(src,ms)=>new Promise(ok=>{const i=new Image(),t=setTimeout(()=>ok(null),ms);i.crossOrigin='anonymous';i.referrerPolicy='no-referrer';
 i.onload=()=>{clearTimeout(t);ok(i)};i.onerror=()=>{clearTimeout(t);ok(null)};i.src=src});
const portraitCarte=async c=>{const g=c.i.replace(/scale-to-width-down\/\d+/,'scale-to-width-down/900'),petit=chargeImg(c.i,2500);
 return{c,img:(g!==c.i&&await chargeImg(g,1800))||await petit}};
/* Ce que la carte montre d'une fiche : ses visages, son titre, son sous-titre et un résumé sans révélations */
function contenuCarte(d){const h=d.querySelector('.mh'),titre=h.querySelector('h3').textContent.trim(),[,type,cle]=location.hash.match(/^#([pfx])-(.+)$/)||[],
  lire=p=>{if(!p)return'';const k=p.cloneNode(true);k.querySelectorAll('button').forEach(b=>b.remove());return k.textContent.replace(/\s+/g,' ').trim()},
  cf=type==='x'&&cle.startsWith('conflit-')&&CONFL.find(x=>x[0]===cle.slice(8)),apres=t=>[...d.querySelectorAll('.mb h4')].find(x=>x.textContent.trim().startsWith(t))?.nextElementSibling;
 const noms=type==='p'?[CH.find(c=>c.s===(ANCIENNES[cle]||cle))]:type==='f'?(FILMS[titre]?.[3]||[]).map(charBy):cf?[charBy(cf[9][0][1][0]),charBy(cf[9][1][1][0])]:[...d.querySelectorAll('.mb a[href^="#p-"]')].map(a=>CH.find(c=>'#p-'+c.s===a.getAttribute('href')));
 /* Un premier paragraphe très court est complété par le suivant ; pour un film, le synopsis seul, sans révélations */
 let texte='',p=type==='p'?apres('Biographie'):type==='f'?apres('Synopsis'):d.querySelector('.mb p:not(.partage,.small,.links)');
 while(p?.matches('p:not(.small,.links)')&&texte.length<120){texte=(texte+' '+lire(p)).trim();if(type==='f'||cf)break;p=p.nextElementSibling}
 if(texte.length>210)texte=texte.slice(0,210).replace(/[\s,;:.]+\S*$/,'')+'…';
 const sous=lire(h.querySelector('h3+span')),gemme=type==='x'&&cle.startsWith('gem-');
 if(type==='p'&&noms[0]){const c=noms[0];return{titre:nomC(c),sous:[...new Set([c.vo,c.r])].filter(v=>v&&v!==nomC(c)).join(' · '),texte,visages:c.i?[enVue(c)]:[],fond:'#e62429'}}
 return{titre,sous:sous===titre?'':sous,texte,vs:!!cf,gemme,fond:getComputedStyle(h).backgroundColor,visages:gemme?[]:[...new Set(noms)].filter(c=>c?.i).slice(0,cf?2:4).map(c=>enVue(c,cf?sujetCf(cf):type==='f'?titre:''))}}
async function dessineCarte(k){const {w,h}=CARTE,cv=document.createElement('canvas'),x=cv.getContext('2d');cv.width=w;cv.height=h;
 const [im]=await Promise.all([Promise.all(k.visages.map(portraitCarte)),...['90px Anton','36px "Source Sans 3"','700 36px "Source Sans 3"'].map(f=>document.fonts.load(f,'Aé’…').catch(()=>{}))]),F=im.filter(v=>v.img),n=F.length;
 const lignes=(t,max)=>{const L=[];let l='';for(const m of t.replace(/ ([:;?!»·])/g,'\u00a0$1').replace(/« /g,'«\u00a0').split(' ')){const e=l?l+' '+m:m;if(l&&x.measureText(e).width>max){L.push(l);l=m}else l=e}if(l)L.push(l);return L};
 /* Le texte se cale en bas ; l'image prend toute la place qui reste */
 const M=60,L=w-2*M;let t=112,T;do{x.font=t+'px Anton';T=lignes(k.titre.toUpperCase(),L);t-=6}while((T.length>2||T.some(l=>x.measureText(l).width>L))&&t>46);t+=6;T=T.slice(0,3);
 x.font='700 38px "Source Sans 3"';const S=k.sous?lignes(k.sous,L):[];x.font='40px "Source Sans 3"';const R=lignes(k.texte,L);
 const pas=t*1.16,H=h-96-44-R.length*52-(S.length?62:0)-24;
 x.fillStyle='#111114';x.fillRect(0,0,w,h);x.fillStyle=k.fond;x.fillRect(0,0,w,H);
 /* Trame de points, comme sur une page de comics */
 x.fillStyle='rgba(0,0,0,.2)';for(let j=0;j<H/24;j++)for(let i=0;i<=w/24;i++){x.beginPath();x.arc(i*24+(j%2)*12,j*24,1+8*j*24/H,0,7);x.fill()}
 /* Un visage occupe toute l'image ; plusieurs se partagent des cases en biais */
 const biais=n>1?70:0,bord=i=>i<=0?[-biais,-biais]:i>=n?[w+biais,w+biais]:[w*i/n+biais/2,w*i/n-biais/2];
 F.forEach(({c,img},i)=>{const [a,b]=bord(i),[p,q]=bord(i+1),g=Math.min(a,b),l=Math.max(p,q)-g,s=Math.max(l/img.width,H/img.height),iw=img.width*s,ih=img.height*s;
  x.save();x.beginPath();x.moveTo(a,0);x.lineTo(p,0);x.lineTo(q,H);x.lineTo(b,H);x.closePath();x.clip();x.imageSmoothingQuality='high';
  x.drawImage(img,g+(l-iw)*(c.ix??50)/100,(H-ih)*.15,iw,ih);x.restore();
  if(i){x.strokeStyle='#fff';x.lineWidth=10;x.beginPath();x.moveTo(a,0);x.lineTo(b,H);x.stroke()}});
 if(k.gemme){/* Une gemme taillée, à la couleur de la fiche */
  const cx=w/2,cy=H*.4,P=(a,f)=>[cx+Math.cos(a)*f*250,cy+Math.sin(a)*f*300],A=[...Array(8)].map((_,i)=>(i+.5)*Math.PI/4),halo=x.createRadialGradient(cx,cy,60,cx,cy,520);
  halo.addColorStop(0,'rgba(255,255,255,.75)');halo.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=halo;x.fillRect(0,0,w,H);
  const face=(pts,ton)=>{x.beginPath();pts.forEach(q=>x.lineTo(...q));x.closePath();x.fillStyle=k.fond;x.fill();x.fillStyle=ton;x.fill();x.strokeStyle='rgba(255,255,255,.65)';x.lineWidth=4;x.lineJoin='round';x.stroke()};
  A.forEach((a,i)=>{const b=A[(i+1)%8],m=Math.sin(a+Math.PI/8-.6);face([P(a,1),P(b,1),P(b,.58),P(a,.58)],m<0?`rgba(255,255,255,${(-m*.55).toFixed(2)})`:`rgba(0,0,0,${(m*.45).toFixed(2)})`)});
  face(A.map(a=>P(a,.58)),'rgba(255,255,255,.28)')}
 else if(!n){x.fillStyle='rgba(255,255,255,.92)';x.font='420px Anton';x.textAlign='center';x.textBaseline='middle';x.fillText(ini(k.titre.replace(/^.* : /,''))||'M',w/2,H*.46)}
 if(k.vs&&n===2){x.fillStyle='#e62429';x.beginPath();x.arc(w/2,H*.42,92,0,7);x.fill();x.strokeStyle='#fff';x.lineWidth=10;x.stroke();x.fillStyle='#fff';x.font='96px Anton';x.textAlign='center';x.textBaseline='middle';x.fillText('VS',w/2,H*.42+6)}
 const d=x.createLinearGradient(0,H-330,0,H);d.addColorStop(0,'rgba(17,17,20,0)');d.addColorStop(1,'#111114');x.fillStyle=d;x.fillRect(0,H-330,w,331);
 x.textAlign='left';x.textBaseline='alphabetic';let y=H-(T.length-1)*pas;x.fillStyle='#e62429';x.fillRect(M,y-t*1.2-30,130,12);
 x.fillStyle='#fff';x.font=t+'px Anton';T.forEach(l=>{x.fillText(l,M,y);y+=pas});y+=62-pas;
 if(S.length){x.font='700 38px "Source Sans 3"';x.fillStyle='#ff8a8d';x.fillText(S[0]+(S[1]?'…':''),M,y);y+=62}
 x.font='40px "Source Sans 3"';x.fillStyle='#f2f0ec';R.forEach(l=>{x.fillText(l,M,y);y+=52});
 x.fillStyle='#e62429';x.fillRect(0,h-96,w,96);x.fillStyle='#fff';x.font='46px Anton';x.fillText('UNIVERS MARVEL',M,h-30);
 x.font='28px "Source Sans 3"';x.textAlign='right';x.fillText(n?'Encyclopédie non officielle · Images © Marvel':'Encyclopédie non officielle',w-M,h-36);
 return new Promise((ok,non)=>cv.toBlob(b=>b?ok(b):non(new Error('carte')),'image/jpeg',.88))}
let carte={};
document.addEventListener('click',async e=>{const b=e.target.closest('.partage button');if(!b||b.disabled)return;
 /* L'adresse de la page de la fiche, que les messageries savent lire ; « #app » y ramène le lecteur dans l'application */
 const h=location.hash,pg=self.umPage?.(h),url=new URL(pg?pg+'#app':location.pathname+h,location.origin+location.pathname).href,etat=b.nextElementSibling,d=b.closest('dialog');
 if(navigator.share)try{const k=contenuCarte(d),envoi={title:document.title,text:`${document.title}\n👉 Ouvrir la fiche : ${url}`};
  if(navigator.canShare?.({files:[new File([''],'a.jpg',{type:'image/jpeg'})]}))try{
   if(carte.url!==url){b.disabled=true;etat.textContent='Préparation de la carte…';carte={url,f:new File([await dessineCarte(k)],h.slice(3)+'.jpg',{type:'image/jpeg'})}}
   envoi.files=[carte.f]}catch{}finally{b.disabled=false;etat.textContent=''}
  if(!d.open||location.hash!==h)return;
  await navigator.share(envoi);return}
 catch(x){if(x.name==='AbortError')return;
  /* Le navigateur n'accepte le partage que peu après un toucher : la carte est gardée pour le suivant */
  if(x.name==='NotAllowedError'&&carte.url===url){etat.textContent='La carte est prête : touchez de nouveau l’icône.';return}}
 try{await navigator.clipboard.writeText(url);etat.textContent='Lien copié.'}catch{etat.textContent=url}});
/* L'en-tête d'une fiche de personnage reste collé en haut et se replie au défilement : jamais au point de rogner le nom */
const enTete=new ResizeObserver(l=>l.forEach(({target:h})=>{const t=h.querySelector(':scope>div');if(!t||!h.offsetHeight)return;
 h.style.top=Math.min(0,Math.max(t.offsetHeight,44)+2*parseFloat(getComputedStyle(h).paddingBottom)-h.offsetHeight)+'px'}));
/* Fiche : à l'ouverture le navigateur place le focus ; quand son contenu est remplacé, on le remet sur le titre */
function showSheet(d){const t=d.querySelector('h3');boutonPartage(d);if(!d.open)d.showModal();else if(t){t.tabIndex=-1;t.focus({preventScroll:true})}
 if(t)document.title=t.textContent+' — Univers Marvel';d.scrollTop=0}
/* Retour et fermeture des fiches. Sur Android, le bouton Retour envoie à la fiche la même demande « cancel » que la touche Échap.
   Retour remonte d'une fiche ; la croix et le fond ferment toute la pile et reviennent à la page d'en dessous.
   L'API Navigation donne l'historique ; sans elle, fermer remplace seulement l'adresse. */
const isSheet=url=>/#[pfx]-/.test(url);
const prevSheet=()=>{const n=window.navigation,i=n?.currentEntry?.index;return i>0&&isSheet(n.entries()[i-1].url)};
let returning=false;
function stay(d,fallback=''){if(d.open)d.close();if(isSheet(location.hash))history.replaceState(null,'',location.pathname+location.search+fallback)}
function quit(d,fallback){if(!isSheet(location.hash))return stay(d);
 const n=window.navigation,l=n?.entries()||[],i=n?.currentEntry?.index??0;let j=i-1;while(j>=0&&isSheet(l[j].url))j--;
 if(j<0||!l[j].sameDocument)return stay(d,fallback);
 if(d.open)d.close();returning=true;history.go(j-i)}
/* La Timeline en plein écran couvre la page : un lien qui mène ailleurs que vers une fiche la referme */
const quitterTimeline=()=>document.dispatchEvent(new Event('um:page'));
function stepBack(d,fallback){if(prevSheet())history.back();else quit(d,fallback)}
/* Sur téléphone, une liste .plie n'affiche que son début : son bouton .deplier donne le reste.
   montrer() l'ouvre quand on vise un de ses éléments */
function montrer(el){const l=el.closest('.plie:not(.ouvert)');if(l)$(`.deplier[aria-controls="${l.id}"]`)?.click()}
$$('.deplier').forEach(b=>{const l=document.getElementById(b.getAttribute('aria-controls')),n=+l.className.match(/\bp(\d+)\b/)[1],
 maj=()=>{const total=(b.dataset.un?l.querySelectorAll(b.dataset.un):l.children).length;b.hidden=l.children.length<=n;
  b.textContent=l.classList.contains('ouvert')?'Réduire la liste':`Voir les ${total} ${b.dataset.quoi}`};
 b.onclick=()=>{const o=l.classList.toggle('ouvert');b.setAttribute('aria-expanded',String(o));maj();if(!o)l.scrollIntoView({block:'start'})};
 new MutationObserver(maj).observe(l,{childList:true});maj()});
/* Les animations s'arrêtent hors de l'écran et derrière une fiche, pour ménager la batterie */
const sighted=new Set(),wakers=[];let covered=false;
const inView=el=>sighted.has(el)&&!covered;
/* Sections aux animations sans fin : seules elles sont marquées, pour ne pas recalculer toute la page */
const animated=['mondes','gemmes'].map(id=>document.getElementById(id));
const wake=()=>{animated.forEach(el=>el.classList.toggle('fige',!inView(el)));wakers.forEach(f=>f())};
const sight=new IntersectionObserver(es=>{es.forEach(({target,isIntersecting})=>isIntersecting?sighted.add(target):sighted.delete(target));wake()});
animated.forEach(el=>sight.observe(el));
new MutationObserver(()=>{const c=!!document.querySelector('dialog[open]');if(c!==covered){covered=c;wake()}}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
const slug=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
/* Noms. Personnages : `fr` est le nom français quand il diffère de la clé `n`, `vo` le nom original de
   Marvel quand il diffère du nom français. Les diagrammes ne montrent que le nom français. */
const avecVO=(nom,vo)=>{if(!vo)return nom;const m=nom.match(/^(.*?) \(([^()]*)\)$/);return m?`${m[1]} (${vo}, ${m[2]})`:`${nom} (${vo})`};
const nomC=c=>c.fr||c.n,nomL=c=>avecVO(nomC(c),c.vo);
const parNom=(a,b)=>nomC(a).localeCompare(nomC(b),'fr');
/* Lieux : nom original de ceux que Marvel a inventés, quand il diffère du français (la géographie réelle n'en a pas) */
const VOL={"Latvérie":"Latveria","Atlantide":"Atlantis","Terre sauvage":"Savage Land","Sokovie":"Sokovia","Institut Xavier":"Xavier Institute",
"Manoir / Tour des Avengers":"Avengers Mansion / Tower","Île des Monstres":"Monster Isle","Dimension noire":"Dark Dimension","Zone négative":"Negative Zone",
"Microvers / Royaume quantique":"Microverse / Quantum Realm","Les Limbes":"Limbo","Mojovers":"Mojoverse","Plan astral":"Astral Plane","Monde de l'âme":"Soul World",
"Enfer de Méphisto":"Mephisto's Realm","Dimension miroir":"Mirror Dimension","Nexus de toutes les réalités":"Nexus of All Realities","Le Vide (TVA)":"The Void",
"Dimension des rêves":"Dream Dimension","Contre-Terre":"Counter-Earth","Zone bleue de la Lune":"Blue Area of the Moon","Astéroïde M":"Asteroid M",
"Base Gamma":"Gamma Base","Chambre rouge":"Red Room","Citadelle au bout du temps":"Citadel at the End of Time","Cité de l'Omnipotence":"Omnipotence City",
"Dimension Noor":"Noor Dimension","Douât":"Duat","Forge des Mondes":"World Forge","Héliporteur":"Helicarrier","Institut Ravencroft":"Ravencroft Institute",
"Le Néant":"The Void","Le Phare":"The Lighthouse","Manoir Bloodstone":"Bloodstone Manor","Nouvelle-Asgard":"New Asgard","Planète Araignée":"Planet Spider",
"Planète des Souverains":"Sovereign","Planète Zéro":"Planet Zero","Complexe des Avengers":"Avengers Compound","Route des sorcières":"Witches' Road",
"Royaume des Ombres":"Shadow Realm"};
const lieuL=n=>avecVO(n,VOL[n]);

/* Détails des fiches, chargés à part : bios.json (personnages) et fiches.json (tout le reste) */
let BIO={},XD={},xErr='',bErr='',canBack=false;
function more(t,k,label){return `<a class="chip xmore" href="#x-${t}-${k}">${label||'Fiche complète →'}</a>`}

/* ---------- ÉQUIPES ---------- */
const TEAMS={
AV:["Avengers","The Avengers #1 (1963)","Les « Plus Grands Héros de la Terre », réunis pour la première fois contre Loki.","#e62429"],
XM:["X-Men","X-Men #1 (1963)","Mutants formés par Charles Xavier pour protéger un monde qui les craint.","#f2b705"],
FF:["Les 4 Fantastiques","Fantastic Four #1 (1961)","La « première famille » de Marvel, explorateurs de l'inconnu.","#1d5bd0"],
GG:["Gardiens de la Galaxie","Marvel Super-Heroes #18 (1969) ; équipe moderne en 2008","D'abord héros du 31e siècle, puis bande d'aventuriers de l'espace menée par Star-Lord.","#0b8a7c"],
DF:["Défenseurs","Marvel Feature #1 (1971)","Une « non-équipe » de solitaires : Doctor Strange, Hulk, Namor, Silver Surfer.","#6a3fc9"],
IN:["Inhumains","Fantastic Four #45 (1965)","Humains modifiés par les Kree, transformés par la Brume terrigène.","#3e7cb1"],
ET:["Éternels","The Eternals #1 (1976)","Immortels créés par les Célestes, gardiens de l'humanité.","#c9a227"],
SH:["S.H.I.E.L.D.","Strange Tales #135 (1965)","Agence d'espionnage et de défense dirigée par Nick Fury.","#2b3a55"],
HY:["Hydra","Strange Tales #135 (1965)","Organisation terroriste : « Coupez une tête, deux autres repousseront ».","#8a1c1c"],
AIM:["A.I.M.","Strange Tales #146 (1966)","Advanced Idea Mechanics, scientifiques sans scrupules.","#9a8b1c"],
BM:["Confrérie des mauvais mutants","X-Men #4 (1964)","Groupe de mutants radicaux fondé par Magneto.","#7d2a6b"],
S6:["Les Sinistres Six","The Amazing Spider-Man Annual #1 (1964)","Coalition des pires ennemis de Spider-Man, réunie par le Docteur Octopus.","#4b6b2a"],
MOE:["Maîtres du mal","The Avengers #6 (1964)","Super-vilains réunis contre les Avengers par le baron Zemo.","#5a2e2e"],
TB:["Thunderbolts","The Incredible Hulk #449 (1997)","Vilains déguisés en héros… qui finissent parfois par le devenir.","#356d8f"],
ILL:["Illuminati","New Avengers (2005)","Cercle secret de génies et de rois qui décident en coulisses.","#444"],
HC:["Club des Damnés","X-Men #129 (1980)","Club mondain dont le Cercle intérieur manipule le monde.","#a01d3d"],
HND:["La Main","Daredevil #174 (1981)","Ordre ninja mystique capable de ressusciter les morts.","#6d1010"],
HR:["Héros à louer","Power Man #48 (1977)","Luke Cage et Iron Fist, héros payés pour protéger New York.","#d4730f"],
AF:["Alpha Flight","X-Men #120 (1979)","L'équipe de super-héros du Canada.","#c8102e"],
XF:["X-Force","The New Mutants #100 (1991)","Unité mutante d'intervention, plus brutale que les X-Men.","#5b5b5b"],
NM:["Nouveaux Mutants","Marvel Graphic Novel #4 (1982)","Les jeunes élèves de l'Institut Xavier.","#d88c1a"],
YA:["Young Avengers","Young Avengers #1 (2005)","Ados héritiers des Avengers.","#2f7fd8"],
CH:["Champions","Champions #1 (2016)","Jeune équipe idéaliste (Ms. Marvel, Miles, Nova…). Un premier groupe a existé en 1975.","#e2582a"],
MS:["Midnight Sons","Ghost Rider vol. 3 #28 (1992)","Héros du surnaturel : Ghost Rider, Blade, Morbius…","#3a2152"],
NC:["Corps Nova","Nova #1 (1976)","Force de police intergalactique de Xandar.","#1d6fd0"],
BO:["Ordre noir","Saga Infinity (2013)","Les lieutenants de Thanos.","#3b3b3b"],
KR:["Empire kree","Fantastic Four #65 (1967)","Empire militariste dirigé par l'Intelligence suprême.","#1f4fa3"],
SK:["Empire skrull","Fantastic Four #2 (1962)","Métamorphes ennemis des Kree.","#2c8a3a"],
SHI:["Empire shi'ar","X-Men #97 (1976)","Empire aviaire, gardien de la Force Phénix.","#a5652a"],
AS:["Asgard","Journey into Mystery #83 (1962)","Royaume des dieux nordiques.","#b08d2a"],
WK:["Wakanda","Fantastic Four #52 (1966)","Nation africaine cachée, la plus avancée du monde grâce au vibranium.","#5b2a86"],
SV:["Famille araignée","Amazing Fantasy #15 (1962) ; saga Spider-Verse (2014)","Les Araignées de tout le multivers et leurs proches.","#c41e3a"]};

/* ---------- HISTOIRE ---------- */
const ERAS=[["or","Âge d'or (1939–1955)",1939,1955],["argent","Âge d'argent (1956–1969)",1956,1969],["bronze","Âge de bronze (1970–1985)",1970,1985],["moderne","Âge moderne (1986–2007)",1986,2007],["mcu","Ère du MCU (2008–)",2008,2100]];
const HIST=[
[1939,"Marvel Comics #1","Martin Goodman lance Timely Publications. Ce premier numéro présente la Torche humaine (un androïde) et Namor, le prince des mers."],
[1941,"Captain America Comics #1","Joe Simon et Jack Kirby créent Captain America, montré en couverture en train de frapper Hitler, avant l'entrée en guerre des États-Unis."],
[1941,"Les débuts de Stan Lee","Le jeune Stanley Lieber, alias Stan Lee, signe son premier texte dans Captain America Comics #3."],
[1951,"Timely devient Atlas","Au début des années 1950, l'éditeur publie sous la marque Atlas : westerns, guerre, horreur et romance."],
[1954,"Le Comics Code","Après une vague de critiques, les éditeurs américains créent le Comics Code Authority, qui censure violence et horreur."],
[1961,"Fantastic Four #1","Stan Lee et Jack Kirby lancent l'« âge Marvel » : des héros avec des problèmes humains."],
[1962,"Hulk, Thor, Spider-Man, Ant-Man","Année record : Spider-Man de Stan Lee et Steve Ditko apparaît dans Amazing Fantasy #15."],
[1963,"Iron Man, X-Men, Avengers, Doctor Strange","Le cœur du futur MCU est créé en quelques mois."],
[1964,"Daredevil et le retour de Captain America","Captain America, retrouvé congelé, rejoint les Avengers dans The Avengers #4."],
[1966,"Galactus et Black Panther","La Trilogie de Galactus présente le Silver Surfer ; Black Panther devient le premier super-héros noir des comics grand public."],
[1971,"Contre le Comics Code","The Amazing Spider-Man #96–98 paraissent sans le sceau du Comics Code pour parler des dangers de la drogue."],
[1973,"La mort de Gwen Stacy","The Amazing Spider-Man #121 : pour la première fois, un proche majeur du héros meurt vraiment."],
[1974,"Wolverine et le Punisher","Deux antihéros naissent la même année."],
[1975,"Giant-Size X-Men #1","Une nouvelle équipe internationale (Tornade, Diablo, Colossus) relance les X-Men."],
[1977,"Star Wars chez Marvel","L'adaptation en comics de Star Wars devient un énorme succès commercial pour l'éditeur."],
[1980,"La Saga du Phénix noir","Chris Claremont et John Byrne signent l'une des histoires les plus célèbres des X-Men."],
[1984,"Secret Wars","Première grande saga-événement, liée à une gamme de jouets."],
[1991,"X-Men #1 de Jim Lee","Plus de 8 millions d'exemplaires vendus : le comic le plus vendu de l'histoire selon le Guinness."],
[1992,"Départ vers Image Comics","Plusieurs dessinateurs vedettes quittent Marvel pour fonder leur propre maison d'édition."],
[1996,"La faillite","Marvel se déclare en faillite en décembre 1996, après l'éclatement de la bulle des comics."],
[1998,"Blade au cinéma","Fusion avec Toy Biz et premier vrai succès de film Marvel."],
[2000,"X-Men au cinéma et univers Ultimate","Le film de la Fox lance la vague moderne ; Ultimate Spider-Man crée un nouvel univers (Terre-1610)."],
[2002,"Spider-Man de Sam Raimi","Le film Sony devient un phénomène mondial."],
[2008,"Iron Man : naissance du MCU","Marvel Studios produit enfin ses propres films. La scène post-générique avec Nick Fury annonce les Avengers."],
[2009,"Disney rachète Marvel","Le 31 août 2009, Disney annonce l'achat de Marvel Entertainment pour environ 4 milliards de dollars."],
[2011,"Miles Morales","Un nouveau Spider-Man afro-latino apparaît dans l'univers Ultimate."],
[2012,"The Avengers","Le premier film d'équipe du MCU réunit six héros."],
[2014,"Kamala Khan","Ms. Marvel #1 : une adolescente pakistano-américaine devient héroïne vedette."],
[2015,"Secret Wars et accord Sony","Les univers 616 et Ultimate fusionnent dans les comics ; Sony et Marvel Studios s'entendent pour partager Spider-Man."],
[2018,"Disparition de Stan Lee","Stan Lee meurt le 12 novembre 2018, à 95 ans."],
[2019,"Endgame, Fox et Krakoa","Avengers : Endgame clôt l'Infinity Saga ; Disney finalise le rachat de la Fox (X-Men, 4 Fantastiques) ; les comics ouvrent l'ère de Krakoa."],
[2021,"Les séries Disney+","WandaVision ouvre la phase 4 et la Multiverse Saga."],
[2023,"Nouvel univers Ultimate","Ultimate Invasion crée la Terre-6160."],
[2024,"Deadpool & Wolverine","Les mutants de la Fox entrent officiellement dans le MCU ; fin de l'ère de Krakoa dans les comics."],
[2025,"Imperial, Age of Revelation, First Steps","Jonathan Hickman redessine l'espace Marvel ; les X-Men sautent dix ans dans le futur ; les 4 Fantastiques arrivent au MCU."],
[2026,"Brand New Day, Midnight et Doomsday","Spider-Man : Brand New Day signe en juillet un démarrage record en Amérique du Nord (360 M$), battu en décembre par Avengers : Doomsday (365 M$) ; l'univers Midnight démarre le 7 octobre ; Avengers : Doomsday sort le 18 décembre."],
[2027,"Avengers : Secret Wars","Sortie prévue le 17 décembre 2027 pour clore la Multiverse Saga.","À venir : rien n'est encore connu de l'intrigue."]];

/* ---------- COSMOLOGIE ---------- */
const COSMO=[
["L'Être suprême","#111","Créateur de toute chose, au-dessus du multivers entier. Il apparaît rarement (par exemple sous les traits de Jack Kirby dans Fantastic Four #511).","Sa nature n'est jamais expliquée."],
["Le Tribunal vivant","#3b2a6e","Juge à trois visages (équité, vengeance, nécessité) qui maintient l'équilibre du multivers.",""],
["Abstraits cosmiques","#5a3fb0","Éternité (l'univers conscient), Infinité, la Mort, Oubli, Maître Ordre et Seigneur Chaos, l'Entre-Deux. Ce sont des concepts devenus des êtres.",""],
["Puissances primordiales","#7d3db8","Célestes, Gardiens (Uatu), Anciens de l'Univers (Grand Maître, Collectionneur), Galactus, le Phénix, Knull : des forces plus anciennes que la plupart des galaxies.",""],
["Dieux et seigneurs des dimensions","#b0306e","Odin, Zeus, Dormammu, Méphisto, Cauchemar : maîtres de leur royaume, mais limités hors de lui.",""],
["Êtres cosmiques","#d83a3a","Silver Surfer, Captain Marvel, Thanos (sans le Gant), Gladiator, Sentry : puissances à l'échelle des planètes.",""],
["Super-humains","#e6662a","Thor, Hulk, Magneto, Jean Grey, Scarlet Witch, Doctor Strange : puissances capables de protéger un monde.",""],
["Héros de terrain et mortels","#f29a2e","Spider-Man, Daredevil, Black Widow, Hawkeye et tous les humains : là où se jouent la plupart des histoires.",""]];

/* ---------- MULTIVERS ---------- */
const VERSES=[
{id:"616",n:"Univers principal",num:"616",k:"c",r:0,y:"1939",d:"La réalité de presque tous les comics Marvel. Le nom « Terre-616 » apparaît en 1983 dans une histoire de Captain Britain écrite par Alan Moore.",b:"L'origine du chiffre 616 n'a jamais reçu d'explication officielle unique."},
{id:"1610",n:"Univers Ultimate",num:"1610",k:"c",r:1,y:"2000",d:"Relecture moderne lancée avec Ultimate Spider-Man (2000). Détruit lors de l'Incursion finale de Secret Wars (2015) ; Miles Morales rejoint la Terre-616."},
{id:"6160",n:"Nouvel univers Ultimate",num:"6160",k:"c",r:1,y:"2023",d:"Créé par le Créateur dans Ultimate Invasion (2023). Spider-Man, les X-Men et Black Panther y sont réinventés."},
{id:"928",n:"Marvel 2099",num:"928",k:"c",r:1,y:"1992",d:"Futur cyberpunk de l'an 2099 : Spider-Man 2099 (Miguel O'Hara), Doom 2099, X-Men 2099."},
{id:"65",n:"Terre de Spider-Gwen",num:"65",k:"c",r:1,y:"2014",d:"C'est Gwen Stacy qui est mordue par l'araignée ; Peter Parker y meurt jeune."},
{id:"midnight",n:"Univers Midnight",num:"?",k:"c",r:1,y:"2026",d:"Nouvelle ligne d'horreur lancée le 7 octobre 2026 avec Midnight X-Men, Midnight Fantastic Four et Midnight Spider-Man.",b:"Le numéro de cette Terre n'a pas été communiqué."},
{id:"295",n:"L'Ère d'Apocalypse",num:"295",k:"c",r:2,y:"1995",d:"Xavier meurt avant de fonder les X-Men ; Apocalypse domine l'Amérique du Nord. Magneto dirige les X-Men."},
{id:"811",n:"Days of Future Past",num:"811",k:"c",r:2,y:"1981",d:"Futur où les Sentinelles traquent et enferment les mutants."},
{id:"2149",n:"Marvel Zombies",num:"2149",k:"c",r:2,y:"2005",d:"Héros transformés en zombies affamés, qui finissent par dévorer Galactus."},
{id:"807128",n:"Old Man Logan",num:"807128",k:"c",r:2,y:"2008",d:"Futur où les vilains ont gagné ; un Wolverine âgé a renoncé à ses griffes."},
{id:"9200",n:"Future Imperfect",num:"9200",k:"c",r:2,y:"1992",d:"Futur dominé par le Maestro, un Hulk devenu tyran."},
{id:"982",n:"MC2",num:"982",k:"c",r:2,y:"1998",d:"Futur proche où May « Mayday » Parker, fille de Peter, devient Spider-Girl."},
{id:"311",n:"Marvel 1602",num:"311",k:"c",r:2,y:"2003",d:"Les héros transposés à l'époque élisabéthaine, par Neil Gaiman et Andy Kubert."},
{id:"58163",n:"House of M",num:"58163",k:"c",r:2,y:"2005",d:"Réalité réécrite par Scarlet Witch où les mutants dominent le monde."},
{id:"9997",n:"Earth X",num:"9997",k:"c",r:2,y:"1999",d:"Futur où toute l'humanité a muté, imaginé par Alex Ross et Jim Krueger."},
{id:"691",n:"Gardiens du 31e siècle",num:"691",k:"c",r:2,y:"1969",d:"L'équipe originelle des Gardiens de la Galaxie (Vance Astro, Yondu) lutte contre les Badoon."},
{id:"8311",n:"Larval Earth",num:"8311",k:"c",r:2,y:"1983",d:"Monde peuplé d'animaux parlants : patrie de Spider-Ham."},
{id:"90214",n:"Terre Noir",num:"90214",k:"c",r:2,y:"2009",d:"New York des années 1930 en pleine Grande Dépression."},
{id:"14512",n:"Terre de Peni Parker",num:"14512",k:"c",r:2,y:"2014",d:"Monde inspiré des mangas de robots géants."},
{id:"138",n:"Terre de Spider-Punk",num:"138",k:"c",r:2,y:"2015",d:"Amérique dirigée par un président tyran ; Spider-Punk mène la révolte."},
{id:"bw",n:"Battleworld",num:"—",k:"c",r:2,y:"1984 / 2015",d:"Planète-patchwork créée par le Beyonder (1984), puis par Fatalis avec les débris du multivers (2015)."},
{id:"199999",n:"MCU",num:"199999",k:"f",r:3,y:"2008",d:"L'univers des films et séries Marvel Studios depuis Iron Man (2008), protégé par la TVA comme « Ligne temporelle sacrée »."},
{id:"838",n:"Terre des Illuminati",num:"838",k:"f",r:3,y:"2022",d:"Visitée dans Doctor Strange in the Multiverse of Madness : Captain Carter, Flèche noire et Reed Richards y forment les Illuminati."},
{id:"828",n:"Terre rétro-futuriste",num:"828",k:"f",r:3,y:"2025",d:"Le monde des 4 Fantastiques : Premiers pas, au style années 1960."},
{id:"10005",n:"Univers X-Men de la Fox",num:"10005",k:"f",r:3,y:"2000",d:"Les films X-Men et Deadpool de la Fox ; numéro donné dans Deadpool & Wolverine (2024)."},
{id:"raimi",n:"Spider-Man de Sam Raimi",num:"1127",k:"f",r:3,y:"2002",d:"La trilogie avec Tobey Maguire ; ce Peter revient dans Spider-Man : No Way Home. Numéro donné dans Avengers : Doomsday (2026)."},
{id:"webb",n:"The Amazing Spider-Man",num:"?",k:"f",r:3,y:"2012",d:"Les deux films avec Andrew Garfield ; ce Peter revient aussi dans No Way Home.",b:"Aucun numéro de Terre n'a été officialisé à l'écran."},
{id:"ssu",n:"Univers Sony de Venom",num:"?",k:"f",r:3,y:"2018",d:"Venom, Morbius, Madame Web et Kraven : les films Sony consacrés aux personnages de l'entourage de Spider-Man.",b:"Aucun numéro de Terre officiel connu pour ces films."},
{id:"ffox",n:"4 Fantastiques (Fox)",num:"?",k:"f",r:3,y:"2005",d:"Les deux films de Tim Story : Les 4 Fantastiques (2005) et Le Surfer d'Argent (2007).",b:"Aucun numéro de Terre officiel connu pour ces films."},
{id:"ff2015",n:"4 Fantastiques (2015)",num:"?",k:"f",r:3,y:"2015",d:"Le redémarrage de Josh Trank, resté sans suite.",b:"Aucun numéro de Terre officiel connu pour ces films."},
{id:"dfox",n:"Daredevil (Fox)",num:"?",k:"f",r:3,y:"2003",d:"Daredevil (2003) et sa suite dérivée, Elektra (2005).",b:"Aucun numéro de Terre officiel connu pour ces films."},
{id:"grfilms",n:"Ghost Rider (films)",num:"?",k:"f",r:3,y:"2007",d:"Les deux films avec Nicolas Cage.",b:"Aucun numéro de Terre officiel connu pour ces films."},
{id:"17040",n:"Legion",num:"17040",k:"f",r:3,y:"2017",d:"La réalité de la série Legion (FX) : David Haller, Syd Barrett et le Roi d'Ombre, à l'écart du MCU comme des films X-Men."},
{id:"17372",n:"The Gifted",num:"17372",k:"f",r:3,y:"2017",d:"La réalité de la série The Gifted (Fox) : les X-Men et la Confrérie ont disparu, et les mutants sont traqués."},
{id:"helstrom",n:"Helstrom",num:"?",k:"f",r:3,y:"2020",d:"La réalité de la série Helstrom (Hulu), consacrée aux enfants d'un tueur en série et d'une femme possédée.",b:"La Marvel Database la désigne provisoirement « Terre-TRN836 ». L'auteur de la série la situe hors du MCU."},
{id:"sv",n:"Spider-Verse (Sony Animation)",num:"1610 · 65 · 928 · 42",k:"a",r:4,y:"2018",d:"Dans les films d'animation, Miles vit sur la Terre-1610, Gwen sur la Terre-65 et Miguel dirige la Société des Araignées depuis Nueva York (Terre-928)."},
{id:"wi",n:"What If…?",num:"multiples",k:"a",r:4,y:"2021",d:"Série d'animation du MCU qui explore des variantes, racontée par le Gardien (Captain Carter, zombies…)."},
{id:"x97",n:"X-Men et Spider-Man des années 1990",num:"92131",k:"a",r:4,y:"1992",d:"Univers de la série X-Men de 1992, de Spider-Man de 1994 et de X-Men '97, leur suite, hors continuité du MCU."},
{id:"82111",n:"Terre de Captain Carter",num:"82111",k:"a",r:4,y:"2021",d:"Réalité de What If…? où Peggy Carter reçoit le sérum du super-soldat à la place de Steve Rogers."},
{id:"yfn",n:"Spider-Man de quartier",num:"?",k:"a",r:4,y:"2025",d:"Réalité de la série d'animation Your Friendly Neighborhood Spider-Man, où Norman Osborn devient le mentor de Peter Parker.",b:"Numéro de Terre non officialisé."},
{id:"600001",n:"Serial Captain America",num:"600001",k:"f",r:5,y:"1944",d:"Le serial de 1944, où le procureur Grant Gardner porte le costume."},
{id:"400005",n:"L'Incroyable Hulk (télévision)",num:"400005",k:"f",r:5,y:"1977",d:"La série de Bill Bixby et Lou Ferrigno et ses téléfilms."},
{id:"730911",n:"The Amazing Spider-Man (télévision)",num:"730911",k:"f",r:5,y:"1977",d:"La série de CBS avec Nicholas Hammond."},
{id:"57780",n:"Spidey Super Stories",num:"57780",k:"f",r:5,y:"1974",d:"Les sketchs de l'émission The Electric Company."},
{id:"51778",n:"Spider-Man japonais",num:"51778",k:"f",r:5,y:"1978",d:"La série et le court film de la Toei, avec le robot Leopardon."},
{id:"96173",n:"Téléfilm Docteur Strange",num:"96173",k:"f",r:5,y:"1978",d:"Le pilote de CBS où Thomas Lindmer transmet ses pouvoirs à Strange."},
{id:"600043",n:"Téléfilms Captain America",num:"600043",k:"f",r:5,y:"1979",d:"Les deux téléfilms avec Reb Brown."},
{id:"58470",n:"Howard the Duck",num:"58470",k:"f",r:5,y:"1986",d:"Le film produit par George Lucas."},
{id:"58627",n:"Punisher de 1989",num:"58627",k:"f",r:5,y:"1989",d:"Le film avec Dolph Lundgren."},
{id:"697064",n:"Captain America de 1990",num:"697064",k:"f",r:5,y:"1990",d:"Le film avec Matt Salinger."},
{id:"635972",n:"Pilote Power Pack",num:"635972",k:"f",r:5,y:"1991",d:"Le pilote diffusé par Fox."},
{id:"700029",n:"Téléfilm Generation X",num:"700029",k:"f",r:5,y:"1996",d:"Le pilote de Fox, avec Emma Frost et Banshee."},
{id:"5724",n:"Téléfilm Nick Fury",num:"5724",k:"f",r:5,y:"1998",d:"Le téléfilm de Fox avec David Hasselhoff."},
{id:"26320",n:"Univers des films Blade",num:"26320",k:"f",r:5,y:"1998",d:"Les trois films de New Line et la série de 2006."},
{id:"400083",n:"Hulk de 2003",num:"400083",k:"f",r:5,y:"2003",d:"Le film d'Ang Lee."},
{id:"58732",n:"The Punisher de 2004",num:"58732",k:"f",r:5,y:"2004",d:"Le film avec Thomas Jane."},
{id:"58460",n:"Man-Thing",num:"58460",k:"f",r:5,y:"2005",d:"Le film de 2005."},
{id:"47281",n:"Punisher : Zone de guerre",num:"47281",k:"f",r:5,y:"2008",d:"Le film avec Ray Stevenson."},
{id:"16828",n:"Team Thor",num:"16828",k:"f",r:5,y:"2016",d:"Les faux documentaires où Thor s'installe en Australie chez Darryl."},
{id:"800801",n:"Films d’horreur de la Toei",num:"800801",k:"a",r:5,y:"1980",d:"Les téléfilms d’animation Dracula et Frankenstein."},
{id:"3488",n:"Ultimate Avengers",num:"3488",k:"a",r:5,y:"2006",d:"Les deux films « Vengeurs Ultimate », inspirés de The Ultimates."},
{id:"199673",n:"The Invincible Iron Man",num:"199673",k:"a",r:5,y:"2007",d:"Le film d’animation de 2007, où le Mandarin renaît en Chine."},
{id:"2772",n:"Doctor Strange animé",num:"2772",k:"a",r:5,y:"2007",d:"Le film d’animation Doctor Strange : The Sorcerer Supreme."},
{id:"555326",n:"Next Avengers",num:"555326",k:"a",r:5,y:"2008",d:"Un futur où Ultron a vaincu les Avengers et où leurs enfants prennent la relève."},
{id:"8096",n:"Wolverine, les Avengers et Hulk vs.",num:"8096",k:"a",r:5,y:"2009",d:"La continuité animée partagée avec Wolverine et les X-Men et The Avengers : L’Équipe des super-héros."},
{id:"10022",n:"Planète Hulk animée",num:"10022",k:"a",r:5,y:"2010",d:"Le film d’animation où Hulk devient roi de Sakaar."},
{id:"101001",n:"Marvel Anime",num:"101001",k:"a",r:5,y:"2010",d:"L’univers des séries et des films japonais produits par le studio Madhouse."},
{id:"14123",n:"Les Nouveaux Héros",num:"14123",k:"a",r:5,y:"2014",d:"La ville de San Fransokyo du film Disney."},
{id:"heroes",n:"Heroes United",num:"?",k:"a",r:5,y:"2013",d:"Les deux films « Heroes United ».",b:"La Marvel Database le désigne provisoirement « Terre-TRN607 »."},
{id:"frost",n:"Frost Fight!",num:"?",k:"a",r:5,y:"2015",d:"Le film de Noël Frost Fight!.",b:"La Marvel Database le désigne provisoirement « Terre-TRN838 »."},
{id:"12041",n:"Univers d’Ultimate Spider-Man",num:"12041",k:"a",r:5,y:"2012",d:"La continuité animée d’Ultimate Spider-Man et des séries qui l’accompagnent, dont Hulk : Le Royaume des cauchemars."},
{id:"18878",n:"Marvel Rising",num:"18878",k:"a",r:5,y:"2018",d:"La réalité de la franchise Marvel Rising."},
{id:"600026",n:"The Marvel Super Heroes",num:"600026",k:"a",r:5,y:"1966",d:"La série à cinq héros de 1966."},
{id:"6799",n:"Spider-Man de 1967",num:"6799",k:"a",r:5,y:"1967",d:"La première série animée de Spider-Man."},
{id:"700089",n:"Les 4 Fantastiques de 1967",num:"700089",k:"a",r:5,y:"1967",d:"La série de Hanna-Barbera."},
{id:"78909",n:"The New Fantastic Four",num:"78909",k:"a",r:5,y:"1978",d:"La série de 1978, avec H.E.R.B.I.E."},
{id:"700974",n:"La Chose de 1979",num:"700974",k:"a",r:5,y:"1979",d:"Benjy Grimm et ses bagues magiques."},
{id:"700459",n:"Spider-Woman de 1979",num:"700459",k:"a",r:5,y:"1979",d:"Les enquêtes de Jessica Drew au magazine Justice."},
{id:"8107",n:"Spider-Man et Hulk des années 1980",num:"8107",k:"a",r:5,y:"1981",d:"Spider-Man (1981), Spider-Man and His Amazing Friends et The Incredible Hulk (1982)."},
{id:"652975",n:"Pryde of the X-Men",num:"652975",k:"a",r:5,y:"1989",d:"Le pilote des X-Men de 1989."},
{id:"534834",n:"Marvel Action Universe",num:"534834",k:"a",r:5,y:"1994",d:"Iron Man et les 4 Fantastiques de 1994, puis The Incredible Hulk de 1996."},
{id:"634962",n:"Silver Surfer animé",num:"634962",k:"a",r:5,y:"1998",d:"La série du Surfer d’Argent de 1998."},
{id:"751263",n:"Spider-Man Unlimited",num:"751263",k:"a",r:5,y:"1999",d:"Spider-Man exilé sur la Contre-Terre."},
{id:"730784",n:"Avengers : United They Stand",num:"730784",k:"a",r:5,y:"1999",d:"La série des Vengeurs de 1999."},
{id:"11052",n:"X-Men : Evolution",num:"11052",k:"a",r:5,y:"2000",d:"La série de 2000 à 2003."},
{id:"760207",n:"Spider-Man de 2003",num:"760207",k:"a",r:5,y:"2003",d:"La série diffusée sur MTV."},
{id:"135263",n:"Les 4 Fantastiques de 2006",num:"135263",k:"a",r:5,y:"2006",d:"La série de Marvel et MoonScoop."},
{id:"26496",n:"Spectacular Spider-Man",num:"26496",k:"a",r:5,y:"2008",d:"La série de Greg Weisman et Victor Cook."},
{id:"904913",n:"Iron Man : Armored Adventures",num:"904913",k:"a",r:5,y:"2009",d:"La série d’Iron Man adolescent."},
{id:"91119",n:"Super Hero Squad",num:"91119",k:"a",r:5,y:"2009",d:"L’univers parodique de la gamme de jouets."},
{id:"21127",n:"Marvel Knights Animation",num:"21127",k:"a",r:5,y:"2009",d:"Les motion comics de Marvel Knights Animation et la mini-série « Black Panther » de 2010."},
{id:"14042",n:"Marvel Disk Wars",num:"14042",k:"a",r:5,y:"2014",d:"L’anime de Toei Animation."},
{id:"17628",n:"Spider-Man (2017) et les Gardiens",num:"17628",k:"a",r:5,y:"2015",d:"La continuité de la série des Gardiens de 2015 et de Spider-Man de 2017."},
{id:"17741",n:"Marvel Future Avengers",num:"17741",k:"a",r:5,y:"2017",d:"L’anime du studio Madhouse."},
{id:"21642",n:"Spidey et ses amis extraordinaires",num:"21642",k:"a",r:5,y:"2021",d:"L’univers des séries pour les tout-petits."},
{id:"1226",n:"M.O.D.O.K. et Hit-Monkey",num:"1226",k:"a",r:5,y:"2021",d:"Les séries pour adultes de Hulu."},
{id:"32102",n:"Moon Girl and Devil Dinosaur",num:"32102",k:"a",r:5,y:"2023",d:"La série de Disney Channel."},
{id:"93342",n:"What The--?!",num:"93342",k:"a",r:5,y:"2009",d:"Le monde parodique des figurines de Marvel.com."},
{id:"13122",n:"Univers LEGO Marvel",num:"13122",k:"a",r:5,y:"2013",d:"Le monde en briques des productions LEGO Marvel."},
{id:"78210",n:"Phinéas et Ferb",num:"78210",k:"a",r:5,y:"2013",d:"Le monde de Phinéas et Ferb, où les héros Marvel font halte le temps d’un épisode spécial."},
{id:"16147",n:"Marvel Funko",num:"16147",k:"a",r:5,y:"2016",d:"Le monde des figurines Funko Pop animées."},
{id:"TRN726",n:"Ant-Man en courts métrages",num:"TRN726",k:"a",r:5,y:"2017",d:"Le monde des courts métrages Ant-Man de Disney XD."},
{id:"17154",n:"Marvel Super Hero Adventures",num:"17154",k:"a",r:5,y:"2017",d:"Le monde de la série courte pour les tout-petits."},
{id:"TRN896",n:"Marvel Battleworld",num:"TRN896",k:"a",r:5,y:"2020",d:"Le Battleworld des courts métrages Funko."},
{id:"exc",n:"Excelsior Theatre",num:"?",k:"a",r:5,y:"1999",d:"Le feuilleton de Captain America des CyberComics.",b:"Aucun numéro de Terre officiel connu."},
{id:"TRN1453",n:"Marvel Ultimate Comics",num:"TRN1453",k:"a",r:5,y:"2016",d:"Le monde des motion comics « Ultimate Comics ». Les fiches d’épisodes de la Marvel Database rattachent « War of the Realms » et « Absolute Carnage » à la Terre-616, dont ils reprennent les comics."},
{id:"mhq",n:"Motion comics de Marvel HQ",num:"?",k:"a",r:5,y:"2021",d:"Les séries courtes de Marvel HQ, hors « It’s Jeff ».",b:"Aucun numéro de Terre officiel connu, et rien ne dit que ces séries partagent la même réalité."},
{id:"33129",n:"It's Jeff",num:"33129",k:"a",r:5,y:"2023",d:"Le monde des courts épisodes où Jeff vit auprès des Vengeurs, et celui d’« Avengers: Click! »."},
{id:"20051",n:"Iron Man Advertorial",num:"20051",k:"a",r:5,y:"2007",d:"Les courts promotionnels d’Iron Man, que la Marvel Database rattache à l’univers des comics « Marvel Adventures »."},
{id:"31690",n:"Marvel Heroes",num:"31690",k:"a",r:5,y:"2013",d:"Le monde du jeu « Marvel Heroes » et de son prologue animé."},
{id:"517",n:"Realm of Champions",num:"517",k:"a",r:5,y:"2021",d:"Le Battleworld du jeu « Marvel Realm of Champions »."},
{id:"22145",n:"Midnight Suns",num:"22145",k:"a",r:5,y:"2022",d:"Le monde du jeu « Marvel’s Midnight Suns »."},
{id:"16720",n:"Hot Wheels City",num:"16720",k:"a",r:5,y:"2016",d:"La ville où les héros Marvel sont des voitures."},
{id:"24610",n:"Marvel RacerVerse",num:"24610",k:"a",r:5,y:"2023",d:"Le monde des courses de la gamme Hot Wheels RacerVerse."},
{id:"TRN1630",n:"Marvel Bend and Flex",num:"TRN1630",k:"a",r:5,y:"2020",d:"Le monde des figurines souples."},
{id:"26238",n:"Epic Marvel",num:"26238",k:"a",r:5,y:"2024",d:"Le monde des courts « Hasbro’s Epic Marvel »."},
{id:"TRN1629",n:"Play-Doh Marvel",num:"TRN1629",k:"a",r:5,y:"2024",d:"Un monde en pâte à modeler."},
{id:"TRN1764",n:"Holiday Heroes",num:"TRN1764",k:"a",r:5,y:"2025",d:"Le monde des courts de fêtes « Holiday Heroes »."},
{id:"TRN1719",n:"Meet the Fantastic Four",num:"TRN1719",k:"a",r:5,y:"2025",d:"Le monde des courts documentaires sur les Quatre Fantastiques."},
{id:"courts",n:"Courts sans Terre connue",num:"?",k:"a",r:5,y:"2017",d:"Des courts dont la réalité n’est pas établie.",b:"Aucun numéro officiel retenu, et rien ne dit que ces séries partagent la même réalité. La Marvel Database rattache les courts des Éternels à la Terre du MCU."},
{id:"62533",n:"Univers de Spider-Noir",num:"62533",k:"f",r:5,y:"2026",d:"La réalité de la série Spider-Noir, un New York des années 1930 où des soldats sont revenus de la Grande Guerre avec des pouvoirs.",b:"Distincte de la Terre-90214 des comics « Spider-Man Noir » ; numéro donné par la Marvel Database."}];

/* ---------- MONDES ---------- */
const REALMS=[
["Asgard",250,70,"Royaume des dieux nordiques, relié aux autres par le pont arc-en-ciel Bifrost. Détruit lors du Ragnarök dans Thor : Ragnarok (2017).","Thor (2011)"],
["Vanaheim",110,140,"Patrie des Vanir, peuple cousin des Asgardiens.","Thor : Le Monde des ténèbres (2013)"],
["Alfheim",390,140,"Royaume des elfes de lumière.","—"],
["Nidavellir",100,250,"Forges des nains, où sont nés Mjolnir et Stormbreaker.","Avengers : Infinity War (2018)"],
["Midgard",250,280,"La Terre, au centre de l'arbre-monde.","Tous les films"],
["Jotunheim",400,250,"Monde glacé des géants de glace, patrie de Laufey et de Loki.","Thor (2011)"],
["Svartalfheim",120,380,"Royaume sombre des elfes noirs de Malekith.","Thor : Le Monde des ténèbres (2013)"],
["Muspelheim",380,380,"Royaume de feu de Surtur.","Thor : Ragnarok (2017)"],
["Niflheim / Hel",250,470,"Royaume des morts brumeux, gouverné par Hela.","—"]];
const SPACE=[
["Hala","Planète-capitale de l'Empire kree.","Captain Marvel (2019)"],
["Tarnax IV","Ancien monde-trône skrull, dévoré par Galactus (Fantastic Four #257).",""],
["Chandilar","Monde-trône de l'Empire shi'ar.",""],
["Titan","Lune de Saturne colonisée par les Éternels ; Thanos y est né.","Avengers : Infinity War (2018)"],
["Xandar","Planète du Corps Nova.","Les Gardiens de la Galaxie (2014)"],
["Sakaar","Planète-dépotoir où Hulk devient gladiateur (Planet Hulk, 2006).","Thor : Ragnarok (2017)"],
["Knowhere","Station minière installée dans la tête coupée d'un Céleste.","Les Gardiens de la Galaxie (2014)"],
["Zenn-La","Monde utopique du Silver Surfer.",""],
["Contre-Terre","Copie de la Terre de l'autre côté du Soleil, créée par le Maître de l'Évolution.","Les Gardiens de la Galaxie Vol. 3 (2023, version différente)"],
["Zone bleue de la Lune","Zone respirable sur la Lune, demeure du Gardien Uatu et parfois d'Attilan.",""],
["Vormir","Planète où repose la Gemme de l'Âme, propre au MCU.","Avengers : Infinity War (2018)"],
["Battleworld","Planète artificielle des deux Secret Wars (1984 et 2015).",""]];
const EARTH=[
["Wakanda","Nation africaine cachée, riche en vibranium.","Captain America : Civil War (2016)"],
["Latvérie","Petit royaume d'Europe de l'Est dirigé par le Docteur Fatalis.","Avengers : Doomsday (2026)"],
["Atlantide","Royaume sous-marin de Namor (Talokan dans le MCU).","Black Panther : Wakanda Forever (2022, en Talokan)"],
["Attilan","Cité des Inhumains, déplacée de l'Himalaya à la Lune.",""],
["Genosha","Île-nation ; donnée aux mutants par Magneto, puis dévastée (2001).","Deadpool & Wolverine (2024, mention)"],
["Krakoa","Île vivante devenue nation mutante (2019–2024).",""],
["Terre sauvage","Jungle préhistorique cachée en Antarctique, domaine de Ka-Zar.",""],
["Madripoor","Île-repaire de criminels en Asie du Sud-Est.","Falcon et le Soldat de l'Hiver (2021)"],
["Sokovie","Pays fictif détruit par Ultron, propre au MCU.","Avengers : L'Ère d'Ultron (2015)"],
["Hell's Kitchen","Quartier de New York protégé par Daredevil.","Daredevil (Netflix, 2015)"],
["Institut Xavier","École pour jeunes surdoués à Westchester (New York).","X-Men (Fox, 2000)"],
["Baxter Building","Siège des 4 Fantastiques à Manhattan.","Les 4 Fantastiques : Premiers pas (2025)"],
["Sanctum Sanctorum","Maison de Doctor Strange au 177A Bleecker Street.","Doctor Strange (2016)"],
["Manoir / Tour des Avengers","Quartier général des Avengers à New York.","Avengers (2012)"],
["K'un-Lun","Cité mystique qui n'apparaît sur Terre que tous les dix ans.","Iron Fist (Netflix, 2017)"],
["Kamar-Taj","Monastère des maîtres des arts mystiques au Népal, propre au MCU.","Doctor Strange (2016)"],
["Arakko","Mars, rebaptisée Arakko par les mutants (2021).",""],
["Île des Monstres","Île des créatures de l'Homme-taupe.",""]];
const DIMS=[
["Dimension noire","Royaume de Dormammu.","Doctor Strange (2016)"],
["Zone négative","Univers d'antimatière, domaine d'Annihilus et de Blastaar.",""],
["Microvers / Royaume quantique","Mondes sub-atomiques ; Kang y est exilé dans le MCU.","Ant-Man et la Guêpe : Quantumania (2023)"],
["Les Limbes","Dimension démoniaque où a grandi Magik ; aussi les Limbes d'Immortus, hors du temps.",""],
["Mojovers","Dimension télévisuelle de Mojo.","X-Men '97 (2024)"],
["Plan astral","Plan de la pensée et des esprits.","Doctor Strange (2016)"],
["Monde de l'âme","Univers intérieur de la Gemme de l'Âme.","Avengers : Infinity War (2018)"],
["Enfer de Méphisto","Un des nombreux enfers de l'univers Marvel.",""],
["Dimension miroir","Reflet de la réalité utilisé par les sorciers.","Doctor Strange (2016)"],
["Nexus de toutes les réalités","Carrefour des dimensions gardé par Man-Thing en Floride.",""],
["Le Vide (TVA)","Lieu où la TVA jette ce qu'elle « élague ».","Loki (2021) ; Deadpool & Wolverine (2024)"],
["Dimension des rêves","Royaume de Cauchemar.",""]];

/* ---------- GEMMES ---------- */
const GEMS=[
["Espace","#7b3fe4","#1f6fff","Être partout à la fois, se téléporter.","Tesseract : Captain America : First Avenger, Avengers, Captain Marvel."],
["Esprit","#1f6fff","#f2c20f","Contrôler les pensées.","Sceptre de Loki, puis front de Vision."],
["Réalité","#f2c20f","#d81e2a","Réécrire la réalité.","Éther : Thor : Le Monde des ténèbres."],
["Pouvoir","#d81e2a","#7b3fe4","Énergie et force sans limite.","Orbe de Morag : Les Gardiens de la Galaxie."],
["Temps","#f28a1e","#27b34a","Voir et changer le temps.","Œil d'Agamotto : Doctor Strange."],
["Âme","#27b34a","#f28a1e","Agir sur les âmes ; la plus mystérieuse.","Vormir : Avengers : Infinity War."]];

/* ---------- ESPÈCES ---------- */
const SPEC=[
["Mutants (Homo superior)","Humains nés avec le gène X, pouvoirs révélés à l'adolescence.","X-Men"],
["Inhumains","Descendants d'humains modifiés par les Kree, transformés par la Brume terrigène.","Inhumains"],
["Éternels","Immortels créés par les Célestes il y a un million d'années.","Éternels"],
["Déviants","Créés en même temps que les Éternels, instables et changeants.","Kro"],
["Célestes","Géants cosmiques qui « jardinent » l'évolution des planètes.","Arishem"],
["Kree","Empire bleu et rose militariste, rival des Skrulls.","Ronan, Mar-Vell"],
["Skrulls","Métamorphes verts capables de prendre toutes les formes.","Super-Skrull"],
["Shi'ar","Peuple aviaire, gardien de la Force Phénix.","Lilandra, Gladiator"],
["Asgardiens","Dieux nordiques au corps très dense, longévité extrême.","Thor, Sif"],
["Géants de glace","Habitants de Jotunheim.","Laufey"],
["Symbiotes (Klyntar)","Créatures liquides qui fusionnent avec un hôte, créées par Knull.","Venom, Carnage"],
["Gardiens (Watchers)","Observateurs qui ont juré de ne jamais intervenir.","Uatu"],
["Anciens de l'Univers","Derniers survivants des premières races, chacun obsédé par une passion.","Grand Maître, Collectionneur"],
["Atlantes (Homo mermanus)","Humains aquatiques d'Atlantide.","Namor"],
["Chitauri","Envahisseurs de l'univers Ultimate et du MCU.","Avengers (2012)"],
["Brood","Insectes parasites de l'espace.","X-Men"],
["Badoon","Reptiliens conquérants du 31e siècle.","Gardiens originels"],
["Flerkens","Ressemblent à des chats, cachent des tentacules et des poches de dimension.","Goose (Captain Marvel)"]];

/* ---------- SAGAS ---------- */
const SAGAS=[
[1966,"La Trilogie de Galactus","Fantastic Four #48–50","Stan Lee, Jack Kirby","Galactus et son héraut le Silver Surfer viennent dévorer la Terre.","Les 4 Fantastiques : Premiers pas (2025)"],
[1971,"La Guerre Kree-Skrull","The Avengers #89–97","Roy Thomas, Neal Adams, John Buscema","La Terre se retrouve prise entre deux empires galactiques.","Captain Marvel (2019), en partie"],
[1973,"La Nuit où Gwen Stacy est morte","The Amazing Spider-Man #121–122","Gerry Conway, Gil Kane","Le Bouffon vert jette Gwen d'un pont.","The Amazing Spider-Man 2 (2014)"],
[1980,"La Saga du Phénix noir","X-Men #129–137","Chris Claremont, John Byrne","Jean Grey, corrompue par sa puissance, devient le Phénix noir.","X-Men : Dark Phoenix (Fox, 2019)"],
[1981,"Days of Future Past","X-Men #141–142","Chris Claremont, John Byrne","Kitty Pryde vient d'un futur où les Sentinelles ont gagné.","X-Men : Days of Future Past (Fox, 2014)"],
[1984,"Secret Wars","Secret Wars #1–12","Jim Shooter, Mike Zeck","Le Beyonder enlève héros et vilains pour les faire s'affronter sur Battleworld.","Avengers : Secret Wars (2027, à venir)"],
[1986,"Born Again","Daredevil #227–233","Frank Miller, David Mazzucchelli","Le Caïd découvre l'identité de Daredevil et détruit sa vie.","Daredevil: Born Again (2025)"],
[1987,"La Dernière Chasse de Kraven","Spider-Man, plusieurs séries","J. M. DeMatteis, Mike Zeck","Kraven enterre Spider-Man vivant et prend sa place.",""],
[1991,"Le Gant de l'infini","The Infinity Gauntlet #1–6","Jim Starlin, George Pérez, Ron Lim","Thanos réunit les Gemmes et efface la moitié de l'univers.","Avengers : Infinity War (2018) et Endgame (2019)"],
[1994,"La Saga du clone","Spider-Man, 1994–1996","Collectif","Peter Parker apprend qu'il serait peut-être le clone.","","La conclusion a été réécrite en cours de route."],
[1995,"L'Ère d'Apocalypse","X-Men, toutes séries","Scott Lobdell, Mark Waid et autres","La mort de Xavier dans le passé crée un monde dominé par Apocalypse.",""],
[1996,"Onslaught","X-Men et Avengers","Collectif","Une entité née de Xavier et Magneto force les héros au sacrifice.",""],
[2004,"Avengers Disassembled","The Avengers #500–503","Brian Michael Bendis, David Finch","Scarlet Witch perd le contrôle et détruit l'équipe.",""],
[2005,"House of M","House of M #1–8","Brian Michael Bendis, Olivier Coipel","« Plus de mutants » : Wanda prive l'immense majorité des mutants de leurs pouvoirs.",""],
[2006,"Civil War","Civil War #1–7","Mark Millar, Steve McNiven","Une loi oblige les héros à révéler leur identité ; Iron Man et Captain America s'affrontent.","Captain America : Civil War (2016)"],
[2007,"World War Hulk","World War Hulk #1–5","Greg Pak, John Romita Jr.","Hulk, exilé dans l'espace, revient se venger des Illuminati.",""],
[2008,"Secret Invasion","Secret Invasion #1–8","Brian Michael Bendis, Leinil Francis Yu","Les Skrulls ont remplacé des héros depuis des années.","Secret Invasion (2023)"],
[2010,"Siege","Siege #1–4","Brian Michael Bendis, Olivier Coipel","Norman Osborn attaque Asgard installé sur Terre.",""],
[2011,"Fear Itself","Fear Itself #1–7","Matt Fraction, Stuart Immonen","Le Serpent, dieu de la peur, distribue des marteaux maudits.",""],
[2012,"Avengers vs. X-Men","AvX #0–12","Collectif","La Force Phénix revient ; les deux équipes s'affrontent.",""],
[2013,"Infinity","Infinity #1–6","Jonathan Hickman, Jim Cheung, Jerome Opeña","Thanos attaque la Terre pendant que les Avengers sont dans l'espace.",""],
[2014,"Spider-Verse","The Amazing Spider-Man vol. 3 #9–14","Dan Slott, Olivier Coipel","Les Héritiers chassent les Araignées de tout le multivers.","Spider-Man : New Generation (2018), en esprit"],
[2015,"Secret Wars","Secret Wars #1–9","Jonathan Hickman, Esad Ribić","Le multivers s'effondre ; Fatalis bâtit Battleworld avec les débris.","Avengers : Secret Wars (2027, à venir)"],
[2016,"Civil War II","Civil War II #0–8","Brian Michael Bendis, David Marquez","Un Inhumain voit l'avenir ; faut-il punir des crimes pas encore commis ?",""],
[2017,"Secret Empire","Secret Empire #0–10","Nick Spencer, Steve McNiven","Un Captain America réécrit par le Cube cosmique dirige Hydra.","","Ce Captain America « Hydra » a été annulé à la fin de la saga."],
[2019,"House of X / Powers of X","HoX #1–6, PoX #1–6","Jonathan Hickman, Pepe Larraz, R. B. Silva","Les mutants fondent une nation sur l'île vivante de Krakoa.",""],
[2019,"La Guerre des royaumes","War of the Realms #1–6","Jason Aaron, Russell Dauterman","Malekith envahit Midgard avec les armées des Dix Royaumes.",""],
[2020,"King in Black","King in Black #1–5","Donny Cates, Ryan Stegman","Knull, dieu des symbiotes, plonge la Terre dans les ténèbres.",""],
[2022,"Judgment Day","A.X.E. : Judgment Day #1–6","Kieron Gillen, Valerio Schiti","Un Céleste juge l'humanité, les Éternels et les mutants.",""],
[2023,"Ultimate Invasion","Ultimate Invasion #1–4","Jonathan Hickman, Bryan Hitch","Le Créateur bâtit un nouveau monde sans héros : la Terre-6160.",""],
[2024,"Blood Hunt","Blood Hunt #1–5","Jed MacKay, Pepe Larraz","Les vampires obscurcissent le ciel de la planète entière.",""],
[2025,"One World Under Doom","One World Under Doom (2025)","Ryan North, R. B. Silva","Fatalis, devenu Sorcier suprême, se proclame empereur de la Terre.","Avengers : Doomsday (2026), en esprit"],
[2025,"Imperial","Imperial #1–4","Jonathan Hickman, Federico Vicentini, Iban Coello","Les dirigeants des empires galactiques sont assassinés : la guerre redessine l'espace.",""],
[2025,"Age of Revelation","Overture #1 et 16 mini-séries","Jed MacKay, Ryan Stegman et autres","Dix ans dans le futur, Doug Ramsey, héritier d'Apocalypse, règne sur l'Amérique.",""],
[2026,"Death Spiral","Amazing Spider-Man / Venom","Joe Kelly, Al Ewing, Charles Soule","Spider-Man, Venom et Carnage face à Torment, un tueur en série qui vise leurs proches.",""],
[2026,"Avengers : Armageddon","Avengers: Armageddon #1–5","Chip Zdarsky, Frank Alpizar, Delio Diaz","Événement qui change l'équipe et mène à un nouvel Avengers #1 (novembre 2026).",""],
[2026,"Queen in Black","Queen in Black","Al Ewing, Iban Coello","Hela, déesse de la mort, s'empare du règne des symbiotes.",""],
[2026,"DNX","X-Men et 4 Fantastiques","Jed MacKay, Federico Vicentini","X-Men et 4 Fantastiques face au groupe mutant 3K et à son virus X.",""],
[2026,"Midnight Universe","Midnight X-Men, Fantastic Four, Spider-Man #1","Jonathan Hickman, Phillip Kennedy Johnson, Benjamin Percy","Nouvelle ligne d'horreur lancée le 7 octobre 2026.",""]];

/* ---------- ÇA CHAUFFE ! ----------
   [clé, année, titre, genre (CG), échelle, terrain, référence, résumé, saga (adresse) ou film (titre), camps [[nom, [personnages]]], note « trou noir »]
   Le récit et les combats sont dans la section « conflit » de fiches.json */
const CG={G:['Grande bataille','#c3141a'],H:['Héros contre héros','#6a3fc9'],D:['Duel','#1d5bd0'],R:['Rivalité','#0a7a6e']};
const CONFL=[
["torche-namor",1940,"La Torche humaine contre Namor","D","Ville","New York : le pont George Washington, le port, une usine chimique","Marvel Mystery Comics #8–10 (juin à août 1940)","Le feu contre l'eau : l'androïde de la police new-yorkaise tente d'arrêter le prince d'Atlantide.","",[["La police de New York",["Torche humaine (Jim Hammond)"]],["Atlantide",["Namor"]]]],
["cap-crane-rouge",1941,"Captain America contre Crâne rouge","R","Planète","De l'Europe en guerre à nos jours","Depuis Captain America Comics (1941)","La liberté contre le nazisme, sur plus de quatre-vingts ans.","",[["Les Alliés",["Captain America","Winter Soldier","Sharon Carter","Peggy Carter"]],["Les criminels nazis",["Crâne rouge","Baron Zemo (Heinrich)","Arnim Zola"]]],"Le Crâne rouge du premier numéro (George Maxon) a été présenté plus tard comme un leurre au service du vrai, Johann Schmidt."],
["richards-fatalis",1962,"Reed Richards contre Fatalis","R","Multivers","De l'université d'État à Battleworld","Depuis Fantastic Four #5 (juillet 1962)","Deux génies, une erreur de calcul, et une haine qui a fini par engager le multivers.","",[["Les 4 Fantastiques",["Mr Fantastique","La Chose","La Femme invisible","La Torche humaine","Valeria Richards"]],["La Latvérie",["Docteur Fatalis"]]]],
["thor-loki",1962,"Thor contre Loki","R","Univers","Asgard et New York","Depuis Journey into Mystery #85 (octobre 1962)","L'amour d'un père partagé entre deux fils, et l'univers qui en paie le prix.","",[["Les fils d'Odin",["Thor","Odin","Balder"]],["Le dieu de la malice",["Loki","L'Enchanteresse","L'Homme absorbant","Karnilla"]]]],
["xavier-magneto",1963,"Xavier contre Magneto","R","Planète","De la base de Cape Citadel à l'île d'Utopia","Depuis X-Men #1 (septembre 1963)","Deux amis, un même combat, deux idées opposées de l'humanité.","",[["Le rêve de Xavier",["Professeur X","Cyclope","Jean Grey","Le Fauve","Iceberg","Angel / Archangel"]],["La Confrérie",["Magneto","Vif-Argent","Scarlet Witch"]]]],
["thor-hulk",1965,"Thor contre Hulk : qui est le plus fort ?","D","Duel","Une caverne, pendant une bataille des Avengers contre Hulk et Namor","Journey into Mystery #112 (janvier 1965)","Cinq minutes de duel accordées par Odin, et une question laissée sans réponse.","",[["Asgard",["Thor","Odin"]],["Le géant de jade",["Hulk"]]]],
["galactus",1966,"Galactus vient dévorer la Terre","G","Planète","Manhattan, sur le toit du Baxter Building","Fantastic Four #48–50","Quatre héros et un héraut repenti face à un être qui se nourrit de mondes.","1966-la-trilogie-de-galactus",[["Les défenseurs de la Terre",["Mr Fantastique","La Torche humaine","La Chose","La Femme invisible","Le Gardien","Alicia Masters"]],["Le dévoreur et son héraut",["Galactus","Silver Surfer"]]]],
["kree-skrull",1971,"La guerre Kree-Skrull","G","Galaxie","L'Arctique, le manoir des Avengers, Attilan, puis l'espace skrull","The Avengers #89–97","Deux empires se battent, la Terre est au milieu, et les Avengers refusent de livrer un ami.","1971-la-guerre-kree-skrull",[["Les Avengers et Mar-Vell",["Captain America","Iron Man","Thor","Vision","Scarlet Witch","Vif-Argent","Mar-Vell","Rick Jones"]],["L'empire skrull",["Super-Skrull"]],["Les Krees et leurs alliés",["Ronan l'Accusateur","Maximus","Intelligence Suprême"]]]],
["gwen-stacy",1973,"La nuit du pont : Spider-Man contre le Bouffon vert","D","Ville","Un pont de New York, puis un entrepôt","The Amazing Spider-Man #121–122","Le combat que Spider-Man perd en croyant l'avoir gagné.","1973-la-nuit-ou-gwen-stacy-est-morte",[["Peter Parker et ses proches",["Spider-Man","Gwen Stacy","Mary Jane Watson"]],["Le Bouffon",["Le Bouffon vert"]]],"Deux points varient selon les textes : le pont (le dessin montre celui de Brooklyn, le texte dit George Washington) et la cause exacte de la mort (la secousse de la toile, d'après le courrier des lecteurs du #125, ou la chute, d'après des numéros plus tardifs)."],
["hulk-wolverine",1974,"Wolverine contre Hulk","D","Duel","Une forêt et une caverne","The Incredible Hulk #181 (novembre 1974)","Des griffes d'adamantium contre une peau qu'elles n'entament pas.","",[["L'homme aux griffes",["Wolverine"]],["Le géant de jade",["Hulk"]]]],
["phenix-noir",1980,"Le procès du Phénix sur la Lune","G","Galaxie","Le Hellfire Club, la maison des Grey, puis la Zone bleue de la Lune","X-Men #129–137","Les X-Men se battent pour sauver Jean Grey, puis contre elle.","1980-la-saga-du-phenix-noir",[["Les X-Men",["Jean Grey","Cyclope","Professeur X","Wolverine","Colossus","Tornade","Diablo (Kurt Wagner)","Le Fauve","Angel / Archangel"]],["L'empire shi'ar",["Lilandra","Gladiator"]],["Le Hellfire Club",["Mastermind","Emma Frost"]]]],
["days-of-future-past",1981,"Days of Future Past : empêcher un meurtre pour sauver l'avenir","G","Nation","Le Sénat à Washington en 1980, et New York en 2013","X-Men #141–142 (janvier et février 1981)","Une X-Woman du futur a quelques heures pour empêcher l'assassinat qui a condamné les siens.","1981-days-of-future-past",[["Les X-Men",["Kitty Pryde","Tornade","Wolverine","Colossus","Diablo (Kurt Wagner)","Angel / Archangel","Professeur X","Rachel Summers"]],["La Confrérie de Mystique",["Mystique","Destinée","Le Colosse (Blob)","Pyro","Avalanche"]],["Le futur de 2013",["Les Sentinelles"]]],"L'histoire ne dit pas si l'avenir a changé : « le temps le dira », répond Xavier. Des récits plus tardifs ont montré que ce futur existe toujours, sur une autre ligne temporelle."],
["elektra-bullseye",1982,"Bullseye contre Elektra","D","Duel","Les rues de New York","Daredevil #181 (avril 1982)","Deux assassins pour une seule place, et un homme qui les aime ou les hait.","",[["Ceux que Matt Murdock aime",["Daredevil","Elektra","Foggy Nelson"]],["Les tueurs du Caïd",["Bullseye","Le Caïd"]]]],
["secret-wars-1984",1984,"Secret Wars : héros contre vilains sur Battleworld","G","Galaxie","Battleworld, une planète fabriquée pour la bataille","Secret Wars #1–12","« Tuez vos ennemis, et tout ce que vous désirez sera à vous ! »","1984-secret-wars",[["Les héros",["Captain America","Thor","Hulk","La Guêpe","Spider-Man","Mr Fantastique","La Chose","Professeur X"]],["Les vilains",["Docteur Fatalis","Ultron","Kang le Conquérant","L'Enchanteresse","Molecule Man","Docteur Octopus","L'Homme absorbant","Titania"]],["Hors des deux camps",["Le Beyonder","Galactus","Magneto"]]]],
["massacre-mutant",1986,"Le massacre des Morlocks","G","Ville","Les tunnels sous New York, puis le manoir des X-Men","Uncanny X-Men #210–213, X-Factor #9–11, Thor #373–374","Des tueurs envoyés dans les égouts, et des X-Men qui arrivent trop tard.","",[["X-Men, X-Factor et renforts",["Wolverine","Psylocke","Colossus","Kitty Pryde","Diablo (Kurt Wagner)","Angel / Archangel","Thor","Daredevil"]],["Les Maraudeurs",["Mister Sinistre","Dents-de-sabre","Gambit"]]]],
["siege-manoir",1986,"Le siège du manoir des Avengers","G","Ville","Le manoir des Avengers, à New York","The Avengers #273–277","Les Maîtres du mal prennent la maison des Avengers, pièce par pièce.","",[["Les Avengers",["Captain America","La Guêpe","Hercule","Monica Rambeau","Black Knight","Edwin Jarvis"]],["Les Maîtres du mal",["Baron Zemo (Helmut)","Mister Hyde","L'Homme absorbant","Titania"]]]],
["born-again",1986,"Born Again : le Caïd détruit Daredevil","R","Ville","Hell's Kitchen, à New York","Daredevil #227–233","Le Caïd n'attaque pas le héros : il efface la vie de l'homme.","1986-born-again",[["Hell's Kitchen",["Daredevil","Foggy Nelson","Captain America","Karen Page"]],["L'empire du Caïd",["Le Caïd","Nuke"]]]],
["wolverine-dents-de-sabre",1986,"Wolverine contre Dents-de-sabre","R","Duel","Les forêts du Canada, les tunnels de New York, le Japon","Depuis Uncanny X-Men #212–213 (1986)","Chaque année, pour l'anniversaire de Logan, le même visiteur.","",[["Logan",["Wolverine","Silver Fox"]],["Victor Creed",["Dents-de-sabre","Romulus"]]],"Le passé des deux hommes a été réécrit plusieurs fois."],
["kraven",1987,"La dernière chasse de Kraven","D","Ville","New York, ses toits, ses égouts et une tombe","Six numéros répartis entre trois séries Spider-Man (1987)","Kraven enterre Spider-Man vivant et prend sa place.","1987-la-derniere-chasse-de-kraven",[["Spider-Man",["Spider-Man","Mary Jane Watson"]],["Le chasseur",["Kraven le chasseur"]]]],
["gant-infini",1991,"La bataille du Gant de l'infini","G","Univers","Le sanctuaire de Thanos, dans l'espace","The Infinity Gauntlet #1–6","Un claquement de doigts, et la moitié des vivants disparaît.","1991-le-gant-de-l-infini",[["L'alliance d'Adam Warlock",["Adam Warlock","Silver Surfer","Doctor Strange","Docteur Fatalis","Gamora","Pip le Troll"]],["Le maître du Gant",["Thanos","Nebula","Méphisto"]],["Les entités cosmiques",["Galactus","La Mort","Éternité"]]]],
["attractions-fatales",1993,"Magneto arrache l'adamantium de Wolverine","G","Planète","Avalon, la station spatiale de Magneto","X-Men #25 et Wolverine #75, au cœur de la saga « Fatal Attractions »","La rupture la plus brutale entre Xavier et Magneto.","",[["Les X-Men",["Professeur X","Wolverine","Jean Grey","Gambit","Malicia","Vif-Argent","Cable"]],["Les Acolytes",["Magneto","Fabian Cortez","Exodus","Colossus"]]]],
["maximum-carnage",1993,"Maximum Carnage","G","Ville","Les rues de New York","Quatorze épisodes dans les séries Spider-Man (1993)","Une famille de tueurs met New York à feu et à sang.","",[["Les héros de New York",["Spider-Man","Venom","Captain America","La Chatte noire","Cloak","Dagger","Iron Fist","Firestar","Morbius"]],["La famille de Carnage",["Carnage","Shriek"]]]],
["ere-apocalypse",1995,"L'Ère d'Apocalypse : les X-Men de Magneto contre Apocalypse","G","Univers","L'Amérique du Nord de la Terre-295, jusqu'à la citadelle d'Apocalypse","X-Men: Alpha à X-Men: Omega (février à juin 1995)","Xavier est mort trop tôt, Apocalypse règne, et les X-Men se battent pour que leur monde n'ait jamais existé.","1995-l-ere-d-apocalypse",[["Les X-Men de Magneto",["Magneto","Malicia","Dents-de-sabre","Blink","Vif-Argent","Tornade","Bishop","X-Man (Nate Grey)"]],["Le règne d'Apocalypse",["Apocalypse","Holocaust","Mister Sinistre","Havok","Strong Guy"]],["Chacun son chemin",["Wolverine","Jean Grey","Cyclope"]]],"Presque tous sont des versions propres à ce monde : leurs combats ne sont pas attribués aux personnages habituels. Bishop, lui, vient de la réalité d'origine."],
["onslaught",1996,"Onslaught : le rêve de Xavier devient cauchemar","G","Planète","Le manoir des X-Men, puis Manhattan et Central Park","De Onslaught: X-Men #1 à Onslaught: Marvel Universe #1","L'ennemi le plus dangereux des X-Men sort de la tête de leur professeur.","1996-onslaught",[["Les héros réunis",["Jean Grey","Bishop","Cyclope","Cable","La Femme invisible","Mr Fantastique","Thor","Hulk","Captain America"]],["L'entité",["Onslaught"]],["Pris dans la tempête",["Le Fléau","Professeur X","Apocalypse"]]]],
["ecran-spider-man-2",2004,"Le métro : Spider-Man contre le Docteur Octopus","D","Ville","Un métro aérien lancé à pleine vitesse, puis un entrepôt du port","Film « Spider-Man 2 »","Un héros qui avait renoncé, et un savant qui n'est plus maître de ses bras.","Spider-Man 2",[["Peter Parker et ses proches",["Spider-Man (Tobey Maguire)","Mary Jane Watson","Tante May"]],["Les ennemis de Spider-Man",["Docteur Octopus","Harry Osborn"]]]],
["house-of-m",2005,"House of M : les héros contre la maison de Magnus","G","Planète","Genosha, dans un monde refait par Wanda","House of M #1–8","Dans un monde où chacun a reçu ce qu'il désirait, quelques héros choisissent de se réveiller.","2005-house-of-m",[["Les héros réveillés",["Wolverine","Layla Miller","Emma Frost","Luke Cage","Doctor Strange","Malicia","Cyclope","Spider-Man","Hawkeye"]],["La maison de Magnus et ses invités",["Magneto","Polaris","Namor","Tornade"]],["Ceux qui ont refait le monde",["Scarlet Witch","Vif-Argent"]]]],
["civil-war",2006,"Civil War : Captain America contre Iron Man","H","Nation","Des États-Unis à la prison 42, dans la Zone négative","Civil War #1–7","Une loi coupe en deux la communauté des héros.","2006-civil-war",[["Contre le recensement",["Captain America","Spider-Man","Luke Cage","Falcon / Captain America","Hercule","Bill Foster","La Femme invisible","La Torche humaine","Punisher"]],["Pour le recensement",["Iron Man","Mr Fantastique","She-Hulk","Taskmaster"]],["En retrait",["Doctor Strange","La Chose"]]]],
["annihilation",2006,"Annihilation : la vague d'Annihilus","G","Univers","De la prison du Kyln à la flotte d'Annihilus","Annihilation #1–6 et ses préludes","Une armada venue de la Zone négative dévore les empires de l'espace.","",[["Le Front uni",["Nova (Richard Rider)","Star-Lord","Phyla-Vell","Drax le Destructeur","Gamora","Ronan l'Accusateur","Super-Skrull","Quasar"]],["La vague d'Annihilation",["Annihilus","Thanos","Terrax"]],["Les proies",["Galactus","Silver Surfer"]]]],
["ecran-alcatraz",2006,"La bataille d'Alcatraz","G","Nation","L'île d'Alcatraz, dans la baie de San Francisco","Film « X-Men : L'Affrontement final »","Un remède contre la mutation, et le Phénix dans le camp de Magneto.","X-Men : L'Affrontement final",[["Les X-Men",["Wolverine","Tornade","Le Fauve","Iceberg","Kitty Pryde","Professeur X","Cyclope"]],["La Confrérie de Magneto",["Magneto","Jean Grey","Le Fléau","Pyro"]]]],
["world-war-hulk",2007,"World War Hulk","H","Ville","La Lune, le manoir des X-Men, puis Manhattan changé en arène","World War Hulk #1–5","Hulk revient demander des comptes à ceux qui l'ont banni.","2007-world-war-hulk",[["Hulk et ses compagnons",["Hulk","Korg","Hiroim","Elloe Kaifi","Miek","Rick Jones"]],["Les Illuminati et la Terre",["Flèche noire","Iron Man","Doctor Strange","Mr Fantastique","Sentry","Professeur X"]],["Entre les deux",["Le Fléau","Namor"]]]],
["secret-invasion",2008,"Secret Invasion : à qui se fier ?","G","Planète","La Terre sauvage, puis New York et Central Park","Secret Invasion #1–8","Les Skrulls ont pris la place de héros, et personne ne sait plus qui est qui.","2008-secret-invasion",[["Les héros de la Terre",["Mr Fantastique","Iron Man","Black Widow","Nick Fury","Thor","La Guêpe","Hawkeye","Wolverine","Abigail Brand"]],["Les Skrulls infiltrés",["Veranke","Criti Noll"]],["Les vilains alliés",["Le Bouffon vert","Bullseye","Parker Robbins"]]],"Deux morts de cette bataille ont été réécrites : la Guêpe est retrouvée vivante en 2012 (Avengers vol. 4 #32), et Veranke, prisonnière en secret, reparaît en 2022 (Spider-Woman vol. 7 #18)."],
["siege-asgard",2010,"Le siège d'Asgard","G","Nation","Asgard, en suspension au-dessus de Broxton, dans l'Oklahoma","Siege #1–4","Norman Osborn envoie l'armée et ses faux Avengers contre la cité des dieux.","2010-siege",[["Asgard et les Avengers",["Thor","Captain America","Iron Man","Balder","Les Trois Guerriers","Spider-Man","Maria Hill"]],["Les troupes d'Osborn",["Le Bouffon vert","Sentry","Loki","Parker Robbins","Moonstone","Bullseye"]]]],
["ecran-cuba",2011,"Cuba, 1962 : la naissance de Magneto","G","Planète","Une plage de Cuba, entre deux flottes prêtes à tirer","Film « X-Men : Le Commencement »","La bataille que Xavier et Magneto gagnent ensemble, et qui les sépare.","X-Men : Le Commencement",[["Les recrues de Xavier",["Professeur X","Magneto","Moira MacTaggert","Mystique","Le Fauve","Havok","Banshee","Darwin"]],["Le Hellfire Club",["Sebastian Shaw","Emma Frost","Azazel","Angel Salvadore"]]]],
["avengers-xmen",2012,"Avengers contre X-Men","H","Planète","Utopia, la Terre sauvage, Wakanda, K'un-Lun et la Lune","Avengers vs. X-Men #0–12 et AVX: VS #1–6","Le Phénix revient : faut-il enfermer Hope, ou l'attendre comme un salut ?","2012-avengers-vs-x-men",[["Les Avengers",["Captain America","Iron Man","Thor","Spider-Man","La Chose","Black Widow","Scarlet Witch","Wolverine"]],["Les X-Men",["Cyclope","Emma Frost","Namor","Colossus","Magik","Magneto","Gambit","Professeur X","Hope Summers"]]]],
["ecran-new-york",2012,"La bataille de New York","G","Planète","Stuttgart, l'héliporteur du S.H.I.E.L.D., puis Manhattan","Film « Avengers »","Six héros qui ne se supportent pas, et une armée venue d'un trou dans le ciel.","Avengers",[["Les Avengers",["Iron Man","Captain America","Thor","Hulk","Black Widow","Hawkeye","Nick Fury","Phil Coulson"]],["L'armée de Loki",["Loki"]]]],
["infinity",2013,"Infinity : deux guerres à la fois","G","Galaxie","L'espace, Attilan, Wakanda et la cité d'Orollan","Infinity #1–6","Les Avengers sont partis dans l'espace : Thanos en profite.","2013-infinity",[["Avengers, Illuminati et alliés",["Captain America","Thor","Captain Marvel","Hulk","Hyperion","Flèche noire","Ronan l'Accusateur"]],["Thanos et l'Ordre noir",["Thanos","Corvus Glaive","Proxima Midnight","Ebony Maw","Black Dwarf (Cull Obsidian)"]]]],
["ecran-soldat-hiver",2014,"Captain America contre le Soldat de l'Hiver","R","Planète","Washington, puis des héliporteurs au-dessus du Potomac","Film « Captain America : Le Soldat de l'Hiver »","L'ennemi sans visage est l'ami d'enfance qu'il croyait mort.","Captain America : Le Soldat de l'Hiver",[["Les agents restés loyaux",["Captain America","Black Widow","Falcon / Captain America","Nick Fury","Maria Hill"]],["Hydra",["Winter Soldier","Alexander Pierce","Crossbones","Arnim Zola"]]]],
["ecran-gardiens",2014,"Les Gardiens de la Galaxie contre Ronan","G","Galaxie","Knowhere, puis Xandar, la capitale de l'empire Nova","Film « Les Gardiens de la Galaxie »","Cinq hors-la-loi face à un fanatique armé d'une Gemme de l'infini.","Les Gardiens de la Galaxie",[["Les Gardiens et leurs alliés",["Star-Lord","Gamora","Drax le Destructeur","Rocket Raccoon","Groot","Yondu"]],["Les forces de Ronan",["Ronan l'Accusateur","Nebula"]],["Celui qui tire les ficelles",["Thanos"]]]],
["spider-verse",2014,"Spider-Verse : les Araignées contre les Héritiers","G","Multivers","La Terre-13, un monde irradié, puis Loomworld, le monde des Héritiers","The Amazing Spider-Man vol. 3 #9–15","Une famille de prédateurs dévore les Araignées de tous les mondes. Les survivantes s'unissent.","2014-spider-verse",[["L'armée des Araignées",["Spider-Man","Docteur Octopus","Kaine","Silk","Miles Morales","Spider-Gwen / Ghost-Spider","Spider-Woman","Spider-Man 2099","Mayday Parker (Spider-Girl)"]],["Les Héritiers",["Solus","Morlun","Daemos"]],["Renforts",["Karn","Spider-Ham","Spider-Man (Takuya Yamashiro)"]]],"Le Docteur Octopus combat ici dans le corps de Peter Parker : c'est le « Superior Spider-Man », arrivé d'un moment antérieur de sa propre histoire."],
["secret-wars-2015",2015,"Secret Wars : Reed Richards contre le dieu Fatalis","G","Multivers","Battleworld, planète faite des restes des univers détruits","Secret Wars #1–9","La plus vieille rivalité de Marvel se règle à la fin du monde.","2015-secret-wars",[["Les survivants",["Mr Fantastique","Black Panther","Namor","Star-Lord","Miles Morales"]],["Le dieu de Battleworld",["Docteur Fatalis","La Femme invisible","Valeria Richards","Franklin Richards"]],["À part",["Molecule Man","Le Créateur (Maker)","Thanos"]]]],
["ecran-sokovie",2015,"La bataille de Sokovie","G","Planète","Johannesburg, Séoul, puis une ville de Sokovie arrachée au sol","Film « Avengers : L'Ère d'Ultron »","Un robot conçu pour protéger le monde décide d'en finir avec l'humanité.","Avengers : L'Ère d'Ultron",[["Les Avengers",["Iron Man","Captain America","Thor","Hulk","Black Widow","Hawkeye","Vision","Scarlet Witch","Vif-Argent"]],["Le programme Ultron",["Ultron","Baron Strucker"]]]],
["ecran-deadpool",2016,"Deadpool contre Ajax","D","Ville","Une autoroute, puis un héliporteur à la casse","Film « Deadpool »","Une vengeance, une fiancée enlevée et un remède qui n'existe pas.","Deadpool",[["Deadpool et ses renforts",["Deadpool","Colossus","Negasonic Teenage Warhead","Vanessa"]],["Le laboratoire",["Ajax","Angel Dust"]]]],
["ecran-civil-war",2016,"Leipzig et la Sibérie : les Avengers se déchirent","H","Nation","L'aéroport de Leipzig, puis une base d'Hydra en Sibérie","Film « Captain America : Civil War »","Un désaccord politique, puis un secret de famille.","Captain America : Civil War",[["Le camp de Captain America",["Captain America","Winter Soldier","Falcon / Captain America","Scarlet Witch","Hawkeye","Ant-Man (Scott Lang)"]],["Le camp d'Iron Man",["Iron Man","War Machine","Black Widow","Black Panther","Vision","Spider-Man"]],["Dans l'ombre",["Baron Zemo (Helmut)"]]]],
["civil-war-ii",2016,"Civil War II : Captain Marvel contre Iron Man","H","Nation","Le Triskelion à New York, puis le Capitole à Washington","Civil War II #0–8","Peut-on punir quelqu'un pour un crime qu'il n'a pas encore commis ?","2016-civil-war-ii",[["Avec Captain Marvel",["Captain Marvel","Star-Lord","Rocket Raccoon","Flash Thompson / Agent Venom","Tornade","Iceberg","Médusa","Karnak","Black Panther"]],["Avec Iron Man",["Iron Man","Doctor Strange","Luke Cage","Miles Morales","Captain America","Ms. Marvel","Vision"]],["Au cœur du conflit",["Ulysses","Hawkeye","Hulk"]]]],
["ecran-logan",2017,"Logan contre X-24","D","Nation","La ferme des Munson, puis la frontière canadienne","Film « Logan »","Vieux et malade, Wolverine affronte son propre corps, jeune et sans âme.","Logan",[["Logan et les siens",["Wolverine","X-23","Professeur X","Caliban","Rictor"]],["Transigen",["X-24","Donald Pierce","Zander Rice"]]]],
["ecran-ego",2017,"Les Gardiens contre Ego","G","Univers","La planète d'Ego, qui est son propre corps","Film « Les Gardiens de la Galaxie Vol. 2 »","Peter Quill trouve enfin son père. C'est une planète, et elle veut tout dévorer.","Les Gardiens de la Galaxie Vol. 2",[["Les Gardiens",["Star-Lord","Gamora","Drax le Destructeur","Rocket Raccoon","Groot","Mantis"]],["Le Céleste",["Ego, la planète vivante"]],["Venus régler leurs comptes",["Yondu","Nebula"]]]],
["secret-empire",2017,"Secret Empire : Captain America à la tête d'Hydra","H","Nation","Washington, Las Vegas, Manhattan enfermée dans la Force noire","Secret Empire #0–10","Le symbole de la liberté devient le chef de ses ennemis.","2017-secret-empire",[["La résistance",["Iron Man","Black Widow","Winter Soldier","Falcon / Captain America","Rick Jones","Sharon Carter","Maria Hill"]],["Hydra",["Captain America","Hulk"]],["Francs-tireurs",["Punisher","Namor"]]],"La source consultée ne nomme pas le meurtrier de la Veuve noire."],
["ecran-ragnarok",2017,"Le Ragnarök : Thor contre Hela","G","Planète","L'arène de Sakaar, puis Asgard","Film « Thor : Ragnarok »","Pour battre sa sœur, Thor doit laisser détruire son royaume.","Thor : Ragnarok",[["Les Revengers",["Thor","Hulk","Valkyrie","Loki","Heimdall","Korg"]],["Le règne de Hela",["Hela","L'Exécuteur","Les Trois Guerriers"]],["Hors des deux camps",["Le Grand Maître","Surtur"]]]],
["ecran-wakanda",2018,"Le trône du Wakanda","D","Nation","La cascade des défis, puis la mine de vibranium","Film « Black Panther »","Deux cousins, un trône, et ce que le Wakanda doit au reste du monde.","Black Panther",[["Les fidèles de T'Challa",["Black Panther","Shuri","Nakia","Okoye","M'Baku","Ramonda","Everett Ross"]],["Le prétendant",["Killmonger","Ulysses Klaue"]]]],
["ecran-infinity-war",2018,"Titan et le Wakanda : Thanos l'emporte","G","Univers","La planète Titan et les plaines du Wakanda","Film « Avengers : Infinity War »","La défaite la plus lourde des héros.","Avengers : Infinity War",[["Avengers et Gardiens",["Iron Man","Doctor Strange","Spider-Man","Star-Lord","Nebula","Thor","Hulk","Captain America","Scarlet Witch"]],["Thanos et ses enfants",["Thanos","Ebony Maw","Proxima Midnight","Corvus Glaive","Black Dwarf (Cull Obsidian)"]]]],
["ecran-new-generation",2018,"Miles Morales contre le Caïd","G","Multivers","Brooklyn et le collisionneur caché sous la ville","Film « Spider-Man : New Generation »","Un débutant, cinq Spider-Héros d'autres mondes et une machine qui peut détruire New York.","Spider-Man : New Generation",[["Les Spider-Héros",["Miles Morales","Spider-Man","Spider-Gwen / Ghost-Spider","Spider-Man Noir","SP//dr (Peni Parker)","Spider-Ham"]],["Les hommes du Caïd",["Le Caïd","Docteur Octopus","Le Bouffon vert"]],["La famille de Miles",["Prowler","Jefferson Davis"]]]],
["guerre-royaumes",2019,"La Guerre des royaumes","G","Univers","New York, Jotunheim, Stonehenge et toute la Terre","War of the Realms #1–6","Neuf royaumes sont tombés ; il ne reste que Midgard.","2019-la-guerre-des-royaumes",[["Asgard et les héros de la Terre",["Thor","Jane Foster","Loki","Frigga","Odin","Valkyrie","Daredevil","Doctor Strange","Les Trois Guerriers"]],["Le Conseil noir",["Malekith","Laufey","L'Enchanteresse","Algrim (Kurse)"]]]],
["ecran-endgame",2019,"La bataille finale contre Thanos","G","Univers","Les ruines du quartier général des Avengers","Film « Avengers : Endgame »","Toutes les armées réunies autour d'un gant.","Avengers : Endgame",[["Les Avengers",["Iron Man","Captain America","Thor","Captain Marvel","Doctor Strange","Hulk","Nebula","Gamora"]],["Thanos et son armée",["Thanos"]]]],
["king-in-black",2020,"King in Black : la Terre dans le noir","G","Planète","La Terre enfermée sous une sphère de symbiotes, puis le Soleil","King in Black #1–5","Le dieu des symbiotes éteint le ciel.","2020-king-in-black",[["Les défenseurs de la Terre",["Venom","Iron Man","Sentry","Thor","Silver Surfer","Jean Grey","Captain America"]],["Le roi en noir",["Knull"]]]],
["ecran-shang-chi",2021,"Shang-Chi contre Wenwu","D","Planète","Macao, puis le village caché de Ta Lo","Film « Shang-Chi et la Légende des Dix Anneaux »","Un fils doit arrêter son père, qui croit entendre sa femme morte.","Shang-Chi et la Légende des Dix Anneaux",[["Les défenseurs de Ta Lo",["Shang-Chi","Xialing","Katy","Ying Nan","Trevor Slattery"]],["Les Dix Anneaux",["Le Mandarin"]]]],
["ecran-eternels",2021,"Les Éternels contre Ikaris","H","Planète","L'Amazonie, puis un volcan de l'océan Indien","Film « Les Éternels »","Obéir à son créateur ou sauver l'humanité : la famille se déchire.","Les Éternels",[["Ceux qui défendent la Terre",["Sersi","Thena","Phastos","Druig","Makkari","Gilgamesh","Ajak"]],["Fidèles à la mission",["Ikaris","Sprite"]],["Hors des deux camps",["Kro","Kingo","Arishem"]]]],
["ecran-no-way-home",2021,"Trois Spider-Man à la statue de la Liberté","G","Multivers","New York, l'appartement de Happy Hogan, puis la statue de la Liberté","Film « Spider-Man : No Way Home »","Soigner ses ennemis plutôt que les renvoyer mourir.","Spider-Man : No Way Home",[["Les Spider-Man",["Spider-Man","Spider-Man (Tobey Maguire)","Spider-Man (Andrew Garfield)","MJ (Michelle Jones)","Doctor Strange","Tante May"]],["Les visiteurs d'autres univers",["Le Bouffon vert","Docteur Octopus","Electro","L'Homme-sable","Le Lézard"]]]],
["ecran-multivers",2022,"Doctor Strange contre la Sorcière rouge","H","Multivers","Kamar-Taj, la Terre-838, puis le mont Wundagore","Film « Doctor Strange in the Multiverse of Madness »","Une mère prête à traverser les univers, et une adolescente sur son chemin.","Doctor Strange in the Multiverse of Madness",[["Les protecteurs d'America",["Doctor Strange","America Chavez","Wong","Christine Palmer"]],["La Sorcière rouge",["Scarlet Witch"]],["Les Illuminati de la Terre-838",["Professeur X","Mr Fantastique","Baron Mordo"]]],"Les membres des Illuminati sont des doubles venus d'un autre univers : leur sort ne change rien pour les personnages de la Terre principale."],
["judgment-day",2022,"Judgment Day : les Éternels contre les mutants","G","Planète","Krakoa, Arakko sur Mars, puis le pôle Nord","A.X.E.: Judgment Day #1–6","Une guerre contre les mutants réveille un dieu, qui donne vingt-quatre heures à la Terre.","2022-judgment-day",[["Avengers, mutants et Éternels rebelles",["Captain America","Iron Man","Thor","Jean Grey","Magneto","Tornade","Starfox","Sersi","Ajak"]],["Les Éternels en guerre",["Druig","Uranos"]],["Le juge",["Progenitor"]]]],
["ecran-talokan",2022,"Le Wakanda contre Talokan","G","Nation","La capitale du Wakanda, puis l'Atlantique et une plage déserte","Film « Black Panther : Wakanda Forever »","Deux royaumes du vibranium, chacun en deuil et menacé par le reste du monde.","Black Panther : Wakanda Forever",[["Le Wakanda",["Shuri","Ramonda","Okoye","Nakia","M'Baku","Ironheart"]],["Talokan",["Namor","Attuma"]]]],
["ecran-maitre-evolution",2023,"Les Gardiens contre le Maître de l'Évolution","G","Galaxie","Knowhere, la Contre-Terre, puis le vaisseau Arête","Film « Les Gardiens de la Galaxie Vol. 3 »","Pour sauver Rocket, il faut affronter celui qui l'a fabriqué.","Les Gardiens de la Galaxie Vol. 3",[["Les Gardiens",["Rocket Raccoon","Star-Lord","Gamora","Nebula","Drax le Destructeur","Mantis","Groot","Cosmo"]],["Le créateur",["Le Maître de l'Évolution"]],["L'envoyé des Souverains",["Adam Warlock"]]]],
["blood-hunt",2024,"Blood Hunt : la nuit des vampires","G","Planète","L'Impossible City, New York et la Latvérie, sous un ciel noir","Blood Hunt #1–5","Le soleil s'éteint, les vampires attaquent, et leur chef a le visage de Blade.","2024-blood-hunt",[["Les défenseurs de la Terre",["Falcon / Captain America","Captain Marvel","Iron Man","Vision","Thor","Scarlet Witch","Doctor Strange","Miles Morales","Bloodline (Brielle Brooks)"]],["Les vampires",["Varnae","Blade"]],["Ni tout à fait l'un, ni l'autre",["Black Panther","Dracula","Docteur Fatalis"]]],"Blade n'est pas maître de lui : Varnae, le premier vampire, occupe son corps. Les coups portés sous ses traits sont donc attribués à Varnae."]];

/* ---------- MCU ---------- */
const MCU=[
["Iron Man","2008-05-02","F",1],["L'Incroyable Hulk","2008-06-13","F",1],["Iron Man 2","2010-05-07","F",1],["Thor","2011-05-06","F",1],["Captain America : First Avenger","2011-07-22","F",1],["Avengers","2012-05-04","F",1],
["Iron Man 3","2013-05-03","F",2],["Thor : Le Monde des ténèbres","2013-11-08","F",2],["Captain America : Le Soldat de l'Hiver","2014-04-04","F",2],["Les Gardiens de la Galaxie","2014-08-01","F",2],["Avengers : L'Ère d'Ultron","2015-05-01","F",2],["Ant-Man","2015-07-17","F",2],
["Captain America : Civil War","2016-05-06","F",3],["Doctor Strange","2016-11-04","F",3],["Les Gardiens de la Galaxie Vol. 2","2017-05-05","F",3],["Spider-Man : Homecoming","2017-07-07","F",3],["Thor : Ragnarok","2017-11-03","F",3],["Black Panther","2018-02-16","F",3],["Avengers : Infinity War","2018-04-27","F",3],["Ant-Man et la Guêpe","2018-07-06","F",3],["Captain Marvel","2019-03-08","F",3],["Avengers : Endgame","2019-04-26","F",3],["Spider-Man : Far From Home","2019-07-02","F",3],
["WandaVision","2021-01-15","S",4],["Falcon et le Soldat de l'Hiver","2021-03-19","S",4],["Loki","2021-06-09","S",4],["Black Widow","2021-07-09","F",4],["What If…?","2021-08-11","A",4],["Shang-Chi et la Légende des Dix Anneaux","2021-09-03","F",4],["Les Éternels","2021-11-05","F",4],["Hawkeye","2021-11-24","S",4],["Spider-Man : No Way Home","2021-12-17","F",4],["Moon Knight","2022-03-30","S",4],["Doctor Strange in the Multiverse of Madness","2022-05-06","F",4],["Ms. Marvel","2022-06-08","S",4],["Thor : Love and Thunder","2022-07-08","F",4],["I Am Groot","2022-08-10","A",4],["She-Hulk : Avocate","2022-08-18","S",4],["Werewolf by Night","2022-10-07","S",4,"Spécial Halloween en noir et blanc."],["Black Panther : Wakanda Forever","2022-11-11","F",4],["Les Gardiens de la Galaxie : Joyeuses Fêtes","2022-11-25","S",4,"Spécial de Noël."],
["Ant-Man et la Guêpe : Quantumania","2023-02-17","F",5],["Les Gardiens de la Galaxie Vol. 3","2023-05-05","F",5],["Secret Invasion","2023-06-21","S",5],["Loki, saison 2","2023-10-05","S",5],["The Marvels","2023-11-10","F",5],["What If…?, saison 2","2023-12-22","A",5],["Echo","2024-01-09","S",5,"Public averti (TV-MA aux États-Unis)."],["X-Men '97","2024-03-20","A",5,"Marvel Animation, hors continuité du MCU."],["Deadpool & Wolverine","2024-07-26","F",5,"Public averti (classé R aux États-Unis)."],["Agatha All Along","2024-09-18","S",5],["What If…?, saison 3","2024-12-22","A",5],["Your Friendly Neighborhood Spider-Man","2025-01-29","A",5,"Animation hors continuité principale."],["Captain America : Brave New World","2025-02-14","F",5],["Daredevil: Born Again","2025-03-04","S",5,"Public averti (TV-MA aux États-Unis)."],["Thunderbolts*","2025-05-02","F",5],["Ironheart","2025-06-24","S",5],
["Les 4 Fantastiques : Premiers pas","2025-07-25","F",6],["Eyes of Wakanda","2025-08-01","A",6,"","Rattachement de phase non confirmé ici."],["Marvel Zombies","2025-09-24","A",6,"Public averti : première série d'animation Marvel classée TV-MA.","Rattachement de phase non confirmé ici."],["Wonder Man","2026-01-27","S",6],["Daredevil: Born Again, saison 2","2026-03-24","S",6,"Public averti (TV-MA aux États-Unis)."],["The Punisher : One Last Kill","2026-05-12","S",6,"Spécial d'environ une heure. Contenu très violent : vérifiez la classification."],["X-Men '97, saison 2","2026-07-01","A",6,"Marvel Animation, hors continuité du MCU."],["Spider-Man : Brand New Day","2026-07-31","F",6,"Démarrage record en Amérique du Nord à sa sortie (360 M$), battu en décembre par Avengers : Doomsday."],["VisionQuest","2026-10-13","S",6,"Diffusée le 14 octobre en France."],["Avengers : Doomsday","2026-12-18","F",6,"Sorti le 18 décembre : la fiche dévoile toute l'intrigue."],["Avengers : Secret Wars","2027-12-17","F",6,"","À venir : clôture prévue de la Multiverse Saga."]];
const CHRONO=[["Captain America : First Avenger","1942–1945"],["Captain Marvel","1995"],["Iron Man",""],["Iron Man 2",""],["L'Incroyable Hulk",""],["Thor",""],["Avengers","2012"],["Thor : Le Monde des ténèbres",""],["Iron Man 3",""],["Captain America : Le Soldat de l'Hiver",""],["Les Gardiens de la Galaxie",""],["Les Gardiens de la Galaxie Vol. 2",""],["Avengers : L'Ère d'Ultron",""],["Ant-Man",""],["Captain America : Civil War",""],["Black Widow",""],["Black Panther",""],["Spider-Man : Homecoming",""],["Doctor Strange",""],["Thor : Ragnarok",""],["Ant-Man et la Guêpe",""],["Avengers : Infinity War","2018"],["Avengers : Endgame","2023"],["Spider-Man : Far From Home","2024"]];
/* Lieux par film : [univers, {T Terre, E Espace, R Neuf Royaumes, D dimensions et plans}], lieux séparés par ";" */
const FPL={
"Iron Man":[["199999",{T:"Afghanistan;Malibu;Stark Industries"}]],
"L'Incroyable Hulk":[["199999",{T:"Brésil;Université Culver;New York;Colombie-Britannique"}]],
"Iron Man 2":[["199999",{T:"Moscou;Monaco;Malibu;Stark Expo"}]],
"Thor":[["199999",{R:"Asgard;Jotunheim",T:"Nouveau-Mexique"}]],
"Captain America : First Avenger":[["199999",{T:"New York;Camp Lehigh;Norvège;Alpes;Arctique"}]],
"Avengers":[["199999",{T:"Base Pegasus;Calcutta;Stuttgart;Héliporteur;New York",E:"Armada chitauri"}]],
"Iron Man 3":[["199999",{T:"Malibu;Tennessee;Miami"}]],
"Thor : Le Monde des ténèbres":[["199999",{R:"Asgard;Vanaheim;Svartalfheim;Jotunheim",T:"Londres",E:"Knowhere"}]],
"Captain America : Le Soldat de l'Hiver":[["199999",{T:"Océan Indien;Washington;Camp Lehigh"}]],
"Les Gardiens de la Galaxie":[["199999",{T:"Missouri",E:"Morag;Xandar;Prison du Kyln;Knowhere"}]],
"Les Gardiens de la Galaxie Vol. 2":[["199999",{T:"Missouri",E:"Planète des Souverains;Contraxia;Berhert;Ego (planète)"}]],
"Avengers : L'Ère d'Ultron":[["199999",{T:"Sokovie;Manoir / Tour des Avengers;Johannesburg;Séoul;Ferme des Barton"}]],
"Ant-Man":[["199999",{T:"San Francisco;Pym Technologies",D:"Microvers / Royaume quantique"}]],
"Captain America : Civil War":[["199999",{T:"Lagos;Vienne;Bucarest;Berlin;New York;Sibérie;Le Raft;Wakanda"}]],
"Black Widow":[["199999",{T:"Ohio;Norvège;Budapest;Sibérie;Chambre rouge"}]],
"Black Panther":[["199999",{T:"Oakland;Londres;Wakanda;Busan"}]],
"Spider-Man : Homecoming":[["199999",{T:"New York;Washington;Complexe des Avengers"}]],
"Doctor Strange":[["199999",{T:"New York;Kamar-Taj;Sanctum Sanctorum;Londres;Hong Kong",D:"Plan astral;Dimension miroir;Dimension noire"}]],
"Thor : Ragnarok":[["199999",{R:"Muspelheim;Asgard",T:"Sanctum Sanctorum;Norvège",E:"Sakaar"}]],
"Avengers : Infinity War":[["199999",{T:"New York;Écosse;Wakanda",E:"Knowhere;Titan;Vormir",R:"Nidavellir",D:"Monde de l'âme"}]],
"Ant-Man et la Guêpe":[["199999",{T:"San Francisco",D:"Microvers / Royaume quantique"}]],
"Captain Marvel":[["199999",{E:"Hala;Torfa;Laboratoire de Mar-Vell",T:"Los Angeles;Louisiane"}]],
"Avengers : Endgame":[["199999",{T:"Complexe des Avengers;Nouvelle-Asgard;Tokyo;New York;Camp Lehigh",E:"Planète-jardin de Thanos;Morag;Vormir",R:"Asgard",D:"Microvers / Royaume quantique"}]],
"Spider-Man : Far From Home":[["199999",{T:"Mexique;Venise;Autriche;Prague;Berlin;Londres",E:"Vaisseau skrull"}]],
"Shang-Chi et la Légende des Dix Anneaux":[["199999",{T:"San Francisco;Macao;Repaire des Dix Anneaux",D:"Ta Lo"}]],
"Les Éternels":[["199999",{T:"Mésopotamie;Londres;Australie;Dakota du Sud;Amazonie;Océan Indien",E:"Forge des Mondes"}]],
"Spider-Man : No Way Home":[["199999",{T:"New York;Sanctum Sanctorum;Statue de la Liberté",D:"Dimension miroir"}],["raimi",{T:"New York de Tobey Maguire"}],["webb",{T:"New York d'Andrew Garfield"}]],
"Doctor Strange in the Multiverse of Madness":[["199999",{T:"New York;Kamar-Taj;Mont Wundagore",D:"Entre les univers"}],["838",{T:"New York (838);Quartier général des Illuminati"}]],
"Thor : Love and Thunder":[["199999",{T:"Nouvelle-Asgard",E:"Indigarr;Cité de l'Omnipotence;Royaume des Ombres",D:"Autel d'Éternité"}]],
"Black Panther : Wakanda Forever":[["199999",{T:"Wakanda;Talokan;Cambridge (MIT);Haïti"}]],
"Ant-Man et la Guêpe : Quantumania":[["199999",{T:"San Francisco",D:"Microvers / Royaume quantique"}]],
"Les Gardiens de la Galaxie Vol. 3":[["199999",{E:"Knowhere;Orgoscope;Contre-Terre",T:"Missouri"}]],
"The Marvels":[["199999",{T:"Jersey City",E:"Station S.A.B.E.R.;Tarnax;Aladna;Hala"}]],
"Deadpool & Wolverine":[["10005",{T:"New York;Dakota du Nord"}],["199999",{T:"Stark Industries"}],["",{D:"Siège de la TVA;Le Vide (TVA)"}]],
"Captain America : Brave New World":[["199999",{T:"Oaxaca;Washington;Océan Indien;Le Raft"}]],
"Thunderbolts*":[["199999",{T:"Malaisie;Coffre O.X.E.;New York",D:"Le Néant"}]],
"Les 4 Fantastiques : Premiers pas":[["828",{T:"Baxter Building;New York;Subterranea",E:"Vaisseau de Galactus;Étoile à neutrons"}]],
"Spider-Man : Brand New Day":[["199999",{T:"New York;Île Roosevelt"}]],
"Avengers : Doomsday":[["828",{T:"Latvérie"}],["199999",{}],["10005",{}],["raimi",{}],["",{D:"Citadelle au bout du temps;Siège de la TVA"}]],
"Avengers : Secret Wars":[],
"WandaVision":[["199999",{"T":"Westview;Base du S.W.O.R.D."}]],
"Falcon et le Soldat de l'Hiver":[["199999",{"T":"Louisiane;Washington;Munich;Madripoor;Riga;Baltimore;New York"}]],
"Loki":[["",{"D":"Siège de la TVA;Le Vide (TVA);Citadelle au bout du temps"}],["199999",{"T":"Désert de Gobi;Pompéi;Alabama","E":"Lamentis-1"}]],
"What If…?":[["wi",{}]],
"Hawkeye":[["199999",{"T":"New York"}]],
"Moon Knight":[["199999",{"T":"Londres;Alpes;Le Caire","D":"Douât"}]],
"Ms. Marvel":[["199999",{"T":"Jersey City;Karachi","D":"Dimension Noor"}]],
"I Am Groot":[["199999",{}]],
"She-Hulk : Avocate":[["199999",{"T":"Los Angeles"}]],
"Werewolf by Night":[["199999",{"T":"Manoir Bloodstone"}]],
"Les Gardiens de la Galaxie : Joyeuses Fêtes":[["199999",{"E":"Knowhere","T":"Los Angeles"}]],
"Secret Invasion":[["199999",{"T":"Moscou;Londres;Washington;New Skrullos"}]],
"Loki, saison 2":[["",{"D":"Siège de la TVA"}],["199999",{"T":"Londres;Chicago"}]],
"What If…?, saison 2":[["wi",{}]],
"Echo":[["199999",{"T":"Tamaha;New York"}]],
"X-Men '97":[["x97",{"T":"Institut Xavier;Genosha"}]],
"Agatha All Along":[["199999",{"T":"Westview","D":"Route des sorcières"}]],
"What If…?, saison 3":[["wi",{}]],
"Your Friendly Neighborhood Spider-Man":[["yfn",{"T":"New York"}]],
"Daredevil: Born Again":[["199999",{"T":"New York;Hell's Kitchen"}]],
"Ironheart":[["199999",{"T":"Chicago"}]],
"Eyes of Wakanda":[["199999",{"T":"Wakanda;Crète;Troie;Chine;Éthiopie","D":"K'un-Lun"}]],
"Marvel Zombies":[["wi",{"T":"New York;Ohio;Wakanda;Nouvelle-Asgard"}]],
"Wonder Man":[["199999",{"T":"Los Angeles;Yucca Valley"}]],
"Daredevil: Born Again, saison 2":[["199999",{"T":"New York;Hell's Kitchen;Red Hook"}]],
"The Punisher : One Last Kill":[["199999",{"T":"New York;Little Sicily"}]],
"X-Men '97, saison 2":[["x97",{"T":"Institut Xavier;Genosha;La Nouvelle-Orléans;Égypte;Athènes;Terre sauvage"}]],
"VisionQuest":[["199999",{"T":"Édimbourg;Londres;Madripoor","D":"Espace mental de Vision"}]],
"X-Men":[["10005",{"T":"Pologne;Canada;Institut Xavier;Statue de la Liberté"}]],
"X-Men 2":[["10005",{"T":"Washington;Alkali Lake;Institut Xavier;Boston"}]],
"X-Men : L'Affrontement final":[["10005",{"T":"Alkali Lake;Institut Xavier;San Francisco;Alcatraz"}]],
"X-Men Origins: Wolverine":[["10005",{"T":"Canada;Las Vegas;Louisiane;Three Mile Island"}]],
"X-Men : Le Commencement":[["10005",{"T":"Pologne;Las Vegas;Moscou;Cuba;Institut Xavier"}]],
"Wolverine : Le Combat de l'Immortel":[["10005",{"T":"Nagasaki;Yukon;Tokyo"}]],
"X-Men : Days of Future Past":[["10005",{"T":"Moscou;Chine;Institut Xavier;Pentagone;Paris;Washington"}]],
"Deadpool":[["10005",{"T":"New York;Institut Xavier"}]],
"X-Men : Apocalypse":[["10005",{"T":"Le Caire;Pologne;Berlin;Institut Xavier"}]],
"Logan":[["10005",{"T":"Texas;Mexique;Oklahoma;Dakota du Nord"}]],
"Deadpool 2":[["10005",{"T":"New York;Institut Xavier;Prison d'Ice Box"}]],
"X-Men : Dark Phoenix":[["10005",{"T":"Institut Xavier;Genosha;New York;Paris"}]],
"Les Nouveaux Mutants":[["10005",{"T":"Hôpital Essex"}]],
"Les 4 Fantastiques (2005)":[["ffox",{"T":"Station spatiale Von Doom;New York;Baxter Building;Latvérie"}]],
"Les 4 Fantastiques et le Surfer d'Argent":[["ffox",{"T":"New York;Londres;Groenland;Forêt-Noire;Sibérie;Shanghai;Japon"}]],
"Les 4 Fantastiques (2015)":[["ff2015",{"T":"New York;Baxter Building;Zone 57;Amérique centrale","D":"Planète Zéro"}]],
"Daredevil":[["dfox",{"T":"Hell's Kitchen;New York"}]],
"Elektra":[["dfox",{"T":"Camp de la Chaste"}]],
"Spider-Man":[["raimi",{"T":"New York de Tobey Maguire"}]],
"Spider-Man 2":[["raimi",{"T":"New York de Tobey Maguire"}]],
"Spider-Man 3":[["raimi",{"T":"New York de Tobey Maguire"}]],
"The Amazing Spider-Man":[["webb",{"T":"New York d'Andrew Garfield"}]],
"The Amazing Spider-Man : Le Destin d'un héros":[["webb",{"T":"New York d'Andrew Garfield;Institut Ravencroft"}]],
"Venom":[["ssu",{"T":"Malaisie;San Francisco"}]],
"Venom : Let There Be Carnage":[["ssu",{"T":"Institut Ravencroft;San Francisco;Prison de San Quentin;Cathédrale Grace"}]],
"Morbius":[["ssu",{"T":"Grèce;Costa Rica;New York"}]],
"Madame Web":[["ssu",{"T":"Amazonie;New York"}]],
"Venom: The Last Dance":[["ssu",{"T":"Mexique;Zone 51;Las Vegas;New York;Statue de la Liberté"}]],
"Kraven the Hunter":[["ssu",{"T":"Ghana;Russie;Londres;Turquie"}]],
"Spider-Man : New Generation":[["sv",{"T":"New York"}]],
"Spider-Man : Across the Spider-Verse":[["sv",{"T":"New York"}],["65",{"T":"New York"}],["928",{"T":"Nueva York"}],["Terre-50101",{"T":"Mumbattan"}]],
"Spider-Man : Beyond the Spider-Verse":[["sv",{"T":"New York"}]],
"Ghost Rider":[["grfilms",{"T":"Texas;San Venganza"}]],
"Ghost Rider : L'Esprit de vengeance":[["grfilms",{"T":"Europe de l'Est"}]],
"Le Consultant":[["199999",{"T":"New York"}]],
"Une drôle d’histoire sur la route du marteau de Thor":[["199999",{"T":"Nouveau-Mexique"}]],
"Article 47":[["199999",{"T":"New York"}]],
"Agent Carter (court métrage)":[["199999",{"T":"New York"}]],
"Longue vie au roi":[["199999",{"T":"Prison de Seagate"}]],
"Daredevil, saison 1":[["199999",{"T":"Hell's Kitchen"}]],
"Daredevil, saison 2":[["199999",{"T":"Hell's Kitchen;Prison de Ryker's Island"}]],
"Daredevil, saison 3":[["199999",{"T":"Hell's Kitchen"}]],
"Jessica Jones, saison 1":[["199999",{"T":"Hell's Kitchen;Alias Investigations"}]],
"Jessica Jones, saison 2":[["199999",{"T":"New York;Alias Investigations"}]],
"Jessica Jones, saison 3":[["199999",{"T":"New York;Alias Investigations"}]],
"Luke Cage, saison 1":[["199999",{"T":"Harlem;Harlem's Paradise;Prison de Seagate"}]],
"Luke Cage, saison 2":[["199999",{"T":"Harlem;Harlem's Paradise"}]],
"Iron Fist, saison 1":[["199999",{"T":"New York;K'un-Lun;Chine"}]],
"Iron Fist, saison 2":[["199999",{"T":"New York;Chinatown"}]],
"The Defenders":[["199999",{"T":"New York;Hell's Kitchen;Harlem;Midland Circle;Cambodge"}]],
"The Punisher, saison 1":[["199999",{"T":"New York;Afghanistan"}]],
"The Punisher, saison 2":[["199999",{"T":"Michigan;Ohio;New York"}]],
"Les Agents du S.H.I.E.L.D., saison 1":[["199999",{"T":"Washington;Tahiti;Cuba;Pérou"}]],
"Les Agents du S.H.I.E.L.D., saison 2":[["199999",{"T":"Afterlife;Porto Rico;Washington"}]],
"Les Agents du S.H.I.E.L.D., saison 3":[["199999",{"T":"Colombie;Sibérie;Le Phare","E":"Maveth"}]],
"Les Agents du S.H.I.E.L.D., saison 4":[["199999",{"T":"Los Angeles;Le Phare","D":"Framework"}]],
"Les Agents du S.H.I.E.L.D., saison 5":[["199999",{"T":"Le Phare;Chicago","E":"Station spatiale kree"}]],
"Les Agents du S.H.I.E.L.D., saison 6":[["199999",{"T":"Le Phare","E":"Kitson"}]],
"Les Agents du S.H.I.E.L.D., saison 7":[["199999",{"T":"New York;Le Phare"}]],
"Agent Carter, saison 1":[["199999",{"T":"New York"}]],
"Agent Carter, saison 2":[["199999",{"T":"Los Angeles"}]],
"Inhumans":[["199999",{"T":"Hawaï;Attilan"}]],
"Runaways, saison 1":[["199999",{"T":"Los Angeles"}]],
"Runaways, saison 2":[["199999",{"T":"Los Angeles"}]],
"Runaways, saison 3":[["199999",{"T":"Los Angeles","D":"Dimension noire"}]],
"Cloak & Dagger, saison 1":[["199999",{"T":"La Nouvelle-Orléans"}]],
"Cloak & Dagger, saison 2":[["199999",{"T":"La Nouvelle-Orléans","D":"Dimension des Loa"}]],
"Helstrom":[["helstrom",{"T":"Portland;San Francisco"}]],
"Legion, saison 1":[["17040",{"T":"Summerland;Hôpital Clockworks","D":"Plan astral"}]],
"Legion, saison 2":[["17040",{"T":"Summerland","D":"Plan astral"}]],
"Legion, saison 3":[["17040",{"D":"Plan astral","T":"Maroc"}]],
"The Gifted, saison 1":[["17372",{"T":"Atlanta"}]],
"The Gifted, saison 2":[["17372",{"T":"Washington;Baltimore"}]],
"Captain America (serial, 1944)":[["600001",{"T":"États-Unis"}]],
"Howard… une nouvelle race de héros":[["58470",{"T":"Cleveland","E":"Duckworld"}]],
"Punisher (1989)":[["58627",{"T":"États-Unis"}]],
"Captain America (1990)":[["697064",{"T":"Italie;Washington;Alaska;Californie"}]],
"Blade":[["26320",{"T":"États-Unis;Moscou"}]],
"Blade II":[["26320",{"T":"Prague;Londres"}]],
"Hulk":[["400083",{"T":"Berkeley;San Francisco;Amazonie"}]],
"The Punisher (2004)":[["58732",{"T":"Porto Rico;Tampa"}]],
"Blade : Trinity":[["26320",{"T":"Syrie;États-Unis"}]],
"Man-Thing":[["58460",{"T":"Louisiane"}]],
"Punisher : Zone de guerre":[["47281",{"T":"New York"}]],
"L'Incroyable Hulk (téléfilm pilote)":[["400005",{"T":"Californie"}]],
"L'Incroyable Hulk (second téléfilm)":[["400005",{"T":"États-Unis"}]],
"L'Incroyable Hulk, saison 1":[["400005",{"T":"Californie;New York;Las Vegas"}]],
"L'Incroyable Hulk, saison 2":[["400005",{"T":"États-Unis;Hawaï"}]],
"L'Incroyable Hulk, saison 3":[["400005",{"T":"États-Unis"}]],
"L'Incroyable Hulk, saison 4":[["400005",{"T":"États-Unis;Utah"}]],
"L'Incroyable Hulk, saison 5":[["400005",{"T":"États-Unis;Floride"}]],
"Le Retour de l'incroyable Hulk":[["400005",{"T":"États-Unis"}]],
"Le Procès de l'incroyable Hulk":[["400005",{"T":"États-Unis"}]],
"La Mort de l'incroyable Hulk":[["400005",{"T":"États-Unis"}]],
"Spider-Man (téléfilm, 1977)":[["730911",{"T":"New York"}]],
"The Amazing Spider-Man, saison 1":[["730911",{"T":"New York"}]],
"The Amazing Spider-Man, saison 2":[["730911",{"T":"New York;Hong Kong"}]],
"Spidey Super Stories":[["57780",{"T":"New York"}]],
"Spider-Man (série japonaise)":[["51778",{"T":"Japon;Tokyo","E":"Planète Araignée"}]],
"Spider-Man (film japonais, 1978)":[["51778",{"T":"Japon"}]],
"Captain America (téléfilm, 1979)":[["600043",{"T":"États-Unis"}]],
"Captain America 2 (téléfilm, 1979)":[["600043",{"T":"Portland"}]],
"Docteur Strange (téléfilm, 1978)":[["96173",{"T":"New York","D":"Plan astral"}]],
"Power Pack (pilote, 1991)":[["635972",{"T":"États-Unis"}]],
"Generation X (téléfilm)":[["700029",{"T":"Institut Xavier","D":"Dimension des rêves"}]],
"Nick Fury : Agent of S.H.I.E.L.D.":[["5724",{"T":"Yukon;Berlin;New York;Îles Aléoutiennes"}]],
"Blade, la série":[["26320",{"T":"Detroit"}]],
"Slingshot":[["199999",{"T":"Colombie"}]],
"Team Thor":[["16828",{"T":"Australie"}]],
"Team Thor : Partie 2":[["16828",{"T":"Australie"}]],
"No Good Deed":[["10005",{"T":"New York"}]],
"Team Darryl":[["16828",{"T":"Los Angeles"}]],
"Peter's To-Do List":[["199999",{"T":"New York"}]],
"Teachers' Travel Tips":[["199999",{"T":"New York"}]],
"Deadpool and Korg React":[["199999",{"T":"New York"}]],
"Dracula : Sovereign of the Damned":[["800801",{"T":"Boston;New York;Transylvanie"}]],
"Frankenstein : Legend of Terror":[["800801",{"T":"Pays de Galles;Suisse"}]],
"Les Vengeurs Ultimate":[["3488",{"T":"Norvège;Arctique;New York"}]],
"Les Vengeurs Ultimate 2":[["3488",{"T":"Wakanda;Héliporteur","R":"Asgard"}]],
"The Invincible Iron Man":[["199673",{"T":"Chine;Londres;Amérique centrale;New York"}]],
"Doctor Strange : The Sorcerer Supreme":[["2772",{"T":"New York;Tibet;Sanctum Sanctorum","D":"Dimension des rêves;Dimension noire"}]],
"Next Avengers : Heroes of Tomorrow":[["555326",{"T":"Arctique;New York"}]],
"Hulk vs. Thor et Wolverine":[["8096",{"R":"Asgard;Niflheim / Hel","T":"Canada"}]],
"Planète Hulk":[["10022",{"E":"Sakaar"}]],
"Thor : Légendes d’Asgard":[["8096",{"R":"Asgard;Jotunheim;Svartalfheim"}]],
"Iron Man : L’Attaque des technovores":[["101001",{"T":"Utah;Karachi;Shanghai;Héliporteur"}]],
"Avengers Confidential : La Veuve noire et le Punisher":[["101001",{"T":"Slovénie;Hong Kong;Madripoor;Miami;Héliporteur"}]],
"Iron Man et Hulk : Heroes United":[["heroes",{"T":"États-Unis;Stark Industries"}]],
"Iron Man et Captain America : Heroes United":[["heroes",{"T":"Héliporteur;Estonie;Antarctique"}]],
"Marvel Super Hero Adventures : Frost Fight!":[["frost",{"T":"Île Monuriki;New York","R":"Alfheim;Asgard"}]],
"Hulk : Le Royaume des cauchemars":[["12041",{"T":"New York;Sanctum Sanctorum","D":"Dimension des rêves"}]],
"Marvel Rising : Secret Warriors":[["18878",{"T":"Jersey City;New York"}]],
"Les Nouveaux Héros":[["14123",{"T":"San Fransokyo"}]],
"The Marvel Super Heroes":[["600026",{"T":"New York","R":"Asgard;Atlantide"}]],
"Spider-Man (1967), saison 1":[["6799",{"T":"New York;Floride"}]],
"Les 4 Fantastiques (1967)":[["700089",{"T":"New York;Baxter Building;Transylvanie","D":"Zone négative"}]],
"Spider-Man (1967), saison 2":[["6799",{"T":"New York;Antarctique"}]],
"Spider-Man (1967), saison 3":[["6799",{"T":"New York;Atlantide"}]],
"The New Fantastic Four":[["78909",{"T":"New York;Baxter Building;Alpes;Latvérie","D":"Zone négative"}]],
"Fred and Barney Meet the Thing":[["700974",{"T":"Centerville"}]],
"Spider-Woman (1979)":[["700459",{"T":"New York;Norvège;Amazonie"}]],
"Spider-Man (1981)":[["8107",{"T":"New York;Latvérie"}]],
"Spider-Man and His Amazing Friends, saison 1":[["8107",{"T":"New York","R":"Asgard"}]],
"Spider-Man and His Amazing Friends, saison 2":[["8107",{"T":"New York;Institut Xavier"}]],
"The Incredible Hulk (1982)":[["8107",{"T":"Base Gamma;Paris;Los Angeles"}]],
"Spider-Man and His Amazing Friends, saison 3":[["8107",{"T":"New York;Transylvanie;Institut Xavier"}]],
"Pryde of the X-Men":[["652975",{"T":"Institut Xavier","E":"Astéroïde M"}]],
"X-Men (1992), saison 1":[["x97",{"T":"Institut Xavier;Genosha;Arctique;Écosse"}]],
"X-Men (1992), saison 2":[["x97",{"T":"Institut Xavier;Terre sauvage;Canada;La Nouvelle-Orléans;Russie","D":"Mojovers"}]],
"X-Men (1992), saison 3":[["x97",{"T":"Institut Xavier;Terre sauvage","E":"Chandilar;Zone bleue de la Lune"}]],
"Iron Man (1994), saison 1":[["534834",{"T":"Stark Industries;Californie"}]],
"Les 4 Fantastiques (1994), saison 1":[["534834",{"T":"New York;Baxter Building;Latvérie","R":"Atlantide","D":"Zone négative"}]],
"Spider-Man (1994), saison 1":[["x97",{"T":"New York"}]],
"X-Men (1992), saison 4":[["x97",{"T":"Institut Xavier;Écosse;Japon;Canada","E":"Astéroïde M"}]],
"Spider-Man (1994), saison 2":[["x97",{"T":"New York;Institut Xavier"}]],
"Iron Man (1994), saison 2":[["534834",{"T":"Stark Industries;Californie"}]],
"Les 4 Fantastiques (1994), saison 2":[["534834",{"T":"New York;Attilan;Wakanda","D":"Zone négative;Microvers / Royaume quantique"}]],
"Spider-Man (1994), saison 3":[["x97",{"T":"New York;Sanctum Sanctorum"}]],
"X-Men (1992), saison 5":[["x97",{"T":"Institut Xavier;Londres","E":"Chandilar"}]],
"The Incredible Hulk (1996), saison 1":[["534834",{"T":"Base Gamma;Los Angeles;Chicago;Canada;Washington;Detroit"}]],
"Spider-Man (1994), saison 4":[["x97",{"T":"New York"}]],
"Spider-Man (1994), saison 5":[["x97",{"T":"New York;Russie","E":"Battleworld"}]],
"The Incredible Hulk (1996), saison 2":[["534834",{"T":"New York;Chicago;Miami;Tibet"}]],
"Silver Surfer (1998)":[["634962",{"E":"Zenn-La;Hala"}]],
"Spider-Man Unlimited":[["751263",{"T":"New York","E":"Contre-Terre"}]],
"The Avengers : United They Stand":[["730784",{"T":"New York;Manoir / Tour des Avengers","R":"Atlantide"}]],
"X-Men : Evolution, saison 1":[["11052",{"T":"Bayville"}]],
"X-Men : Evolution, saison 2":[["11052",{"T":"Bayville"}]],
"X-Men : Evolution, saison 3":[["11052",{"T":"Bayville"}]],
"Spider-Man (2003)":[["760207",{"T":"New York"}]],
"X-Men : Evolution, saison 4":[["11052",{"T":"Bayville"}]],
"Les 4 Fantastiques (2006)":[["135263",{"T":"New York","D":"Zone négative","R":"Atlantide"}]],
"Spectacular Spider-Man, saison 1":[["26496",{"T":"New York"}]],
"Wolverine et les X-Men":[["8096",{"T":"Institut Xavier","R":"Genosha"}]],
"Iron Man : Armored Adventures, saison 1":[["904913",{"T":"New York"}]],
"Spectacular Spider-Man, saison 2":[["26496",{"T":"New York"}]],
"The Super Hero Squad Show, saison 1":[["91119",{"T":"Super Hero City"}]],
"Black Panther (2010)":[["21127",{"R":"Wakanda"}]],
"Marvel Anime : Iron Man":[["101001",{"T":"Japon"}]],
"Avengers : L’Équipe des super-héros, saison 1":[["8096",{"T":"New York","R":"Asgard"}]],
"The Super Hero Squad Show, saison 2":[["91119",{"T":"Super Hero City"}]],
"Marvel Anime : Wolverine":[["101001",{"T":"Japon;Tokyo"}]],
"Marvel Anime : X-Men":[["101001",{"T":"Japon"}]],
"Marvel Anime : Blade":[["101001",{"T":"Japon"}]],
"Iron Man : Armored Adventures, saison 2":[["904913",{"T":"New York"}]],
"Avengers : L’Équipe des super-héros, saison 2":[["8096",{"T":"New York","R":"Asgard;Wakanda"}]],
"Ultimate Spider-Man, saison 1":[["12041",{"T":"New York;Héliporteur"}]],
"Ultimate Spider-Man, saison 2":[["12041",{"T":"New York"}]],
"Avengers Assemble, saison 1":[["12041",{"T":"New York;Manoir / Tour des Avengers"}]],
"Hulk and the Agents of S.M.A.S.H., saison 1":[["12041",{"T":"Vista Verde"}]],
"Marvel Disk Wars: The Avengers":[["14042",{"T":"Le Raft;Japon"}]],
"Ultimate Spider-Man, saison 3":[["12041",{"T":"New York"}]],
"Avengers Assemble, saison 2":[["12041",{"T":"New York"}]],
"Hulk and the Agents of S.M.A.S.H., saison 2":[["12041",{"T":"Vista Verde"}]],
"Guardians of the Galaxy (2015), saison 1":[["17628",{"E":"Knowhere;Xandar"}]],
"Ultimate Spider-Man, saison 4":[["12041",{"T":"New York"}]],
"Avengers Assemble, saison 3":[["12041",{"T":"New York"}]],
"Guardians of the Galaxy (2015), saison 2":[["17628",{"E":"Knowhere"}]],
"Avengers Assemble, saison 4":[["12041",{"T":"New York","E":"Battleworld"}]],
"Marvel Future Avengers, saison 1":[["17741",{"T":"Manoir / Tour des Avengers"}]],
"Spider-Man (2017), saison 1":[["17628",{"T":"New York"}]],
"Les Nouveaux Héros, la série, saison 1":[["14123",{"T":"San Fransokyo"}]],
"Guardians of the Galaxy (2015), saison 3":[["17628",{"E":"Hala","R":"Asgard"}]],
"Spider-Man (2017), saison 2":[["17628",{"T":"New York"}]],
"Marvel Future Avengers, saison 2":[["17741",{"T":"Manoir / Tour des Avengers","R":"Attilan"}]],
"Avengers Assemble, saison 5":[["12041",{"R":"Wakanda;Atlantide"}]],
"Les Nouveaux Héros, la série, saison 2":[["14123",{"T":"San Fransokyo"}]],
"Spider-Man (2017), saison 3":[["17628",{"T":"New York"}]],
"Les Nouveaux Héros, la série, saison 3":[["14123",{"T":"San Fransokyo"}]],
"M.O.D.O.K.":[["1226",{"T":"États-Unis"}]],
"Spidey et ses amis extraordinaires, saison 1":[["21642",{"T":"New York"}]],
"Hit-Monkey, saison 1":[["1226",{"T":"Japon;Tokyo"}]],
"Spidey et ses amis extraordinaires, saison 2":[["21642",{"T":"New York"}]],
"Moon Girl and Devil Dinosaur, saison 1":[["32102",{"T":"New York"}]],
"Spidey et ses amis extraordinaires, saison 3":[["21642",{"T":"New York"}]],
"Moon Girl and Devil Dinosaur, saison 2":[["32102",{"T":"New York"}]],
"Hit-Monkey, saison 2":[["1226",{"T":"New York"}]],
"Spidey et ses amis extraordinaires, saison 4":[["21642",{"T":"New York"}]],
"Iron Man and His Awesome Friends":[["21642",{"T":"New York"}]],
"Spidey et ses amis extraordinaires, saison 5":[["21642",{"T":"New York"}]],
"What The--?!":[["93342",{}]],
"The Fury Files":[["12041",{"T":"New York"}]],
"Phinéas et Ferb : Mission Marvel":[["78210",{"T":"Danville;New York"}]],
"LEGO Marvel Super Heroes: Maximum Overload":[["13122",{"T":"New York","R":"Asgard"}]],
"Marvel's Guardians of the Galaxy Shorts":[["17628",{"T":"New York"}]],
"LEGO Marvel Super Heroes: Avengers Reassembled!":[["13122",{"T":"New York;Manoir / Tour des Avengers"}]],
"Marvel Funko Shorts":[["16147",{"T":"New York"}]],
"Marvel's Rocket & Groot":[["17628",{"T":"Knowhere"}]],
"Marvel's Avengers: Secret Wars Shorts":[["12041",{"T":"Manoir / Tour des Avengers"}]],
"Marvel's Ant-Man":[["TRN726",{}]],
"Marvel Super Hero Adventures":[["17154",{"T":"New York"}]],
"LEGO Marvel Super Heroes: Guardians of the Galaxy – The Thanos Threat":[["13122",{"T":"Knowhere;Berhert"}]],
"Baymax and (courts métrages)":[["14123",{"T":"San Fransokyo"}]],
"LEGO Marvel Super Heroes: Black Panther – Trouble in Wakanda":[["13122",{"T":"Wakanda;New York"}]],
"Marvel Rising : Initiation":[["18878",{"T":"New York"}]],
"Baymax Dreams":[["14123",{"T":"San Fransokyo"}]],
"Big Chibi 6 The Shorts":[["14123",{"T":"San Fransokyo"}]],
"Marvel Rising : Chasing Ghosts":[["18878",{"T":"New York"}]],
"Spider-Ham: Caught in a Ham":[["sv",{}]],
"Marvel Rising : Heart of Iron":[["18878",{"T":"Chicago"}]],
"Baymax & Mochi":[["14123",{"T":"San Fransokyo"}]],
"LEGO Marvel Spider-Man: Vexed by Venom":[["13122",{"T":"New York"}]],
"Marvel Rising : Battle of the Bands":[["18878",{"T":"New York"}]],
"Marvel Rising : Operation Shuri":[["18878",{"T":"New York;Wakanda"}]],
"Marvel Rising : Playing with Fire":[["18878",{"T":"Jersey City"}]],
"Marvel Battleworld":[["TRN896",{"T":"Battleworld"}]],
"LEGO Marvel Avengers: Climate Conundrum":[["13122",{"T":"New York;Manoir / Tour des Avengers"}]],
"Meet Spidey and His Amazing Friends":[["21642",{"T":"New York"}]],
"LEGO Marvel Avengers: Loki in Training":[["13122",{"T":"New York;Manoir / Tour des Avengers"}]],
"LEGO Marvel Avengers: Time Twisted":[["13122",{"T":"New York;Manoir / Tour des Avengers"}]],
"Baymax!":[["14123",{"T":"San Fransokyo"}]],
"LEGO Marvel Avengers: Code Red":[["13122",{"T":"New York;Manoir / Tour des Avengers"}]],
"The Spider Within: A Spider-Verse Story":[["sv",{"T":"New York"}]],
"LEGO Marvel Avengers: Mission Demolition":[["13122",{"T":"New York;Manoir / Tour des Avengers"}]],
"Meet Iron Man and His Awesome Friends":[["21642",{"T":"New York"}]],
"Spidey and Iron Man: Avengers Team-Up!":[["21642",{"T":"New York;Manoir / Tour des Avengers"}]],
"LEGO Marvel Avengers: Strange Tails":[["13122",{"T":"New York;Manoir / Tour des Avengers"}]],
"Spidey and the Avengers: Halloween Team-Up!":[["21642",{"T":"New York"}]],
"The Secret Adventures of Captain America":[["exc",{}]],
"Spider-Woman: Agent of S.W.O.R.D.":[["21127",{"T":"Londres;Madripoor"}]],
"Astonishing X-Men: Gifted":[["21127",{"T":"Institut Xavier;New York"}]],
"Iron Man: Extremis":[["21127",{"T":"Texas;Washington;New York"}]],
"Thor & Loki: Blood Brothers":[["21127",{"R":"Asgard;Nornheim;Niflheim / Hel"}]],
"Astonishing X-Men: Dangerous":[["21127",{"T":"Institut Xavier;Genosha"}]],
"Astonishing X-Men: Torn":[["21127",{"T":"Institut Xavier"}]],
"Astonishing X-Men: Unstoppable":[["21127",{"E":"Breakworld"}]],
"Inhumans (motion comic)":[["21127",{"T":"Attilan;Atlantide"}]],
"Wolverine: Origin":[["21127",{"T":"Canada"}]],
"Ultimate Wolverine vs. Hulk":[["21127",{"T":"Tibet"}]],
"Wolverine Versus Sabretooth":[["21127",{"T":"Canada;Wakanda"}]],
"Wolverine Weapon X: Tomorrow Dies Today":[["21127",{"T":"New York"}]],
"Eternals (motion comic)":[["21127",{"T":"New York;San Francisco"}]],
"Wolverine Versus Sabretooth: Reborn":[["21127",{"T":"New York;Canada;Italie"}]],
"Marvel Video Comics":[["TRN1453",{"T":"New York;Wakanda"}]],
"Spider-Geddon":[["17628",{"T":"New York"}]],
"Marvel Rising: Ultimate Comics":[["18878",{"T":"New York"}]],
"War of the Realms: Marvel Ultimate Comics":[["TRN1453",{"T":"New York"}]],
"Absolute Carnage: Marvel Ultimate Comics":[["TRN1453",{"T":"New York;Institut Ravencroft"}]],
"Avengers: Mech Strike":[["mhq",{"T":"New York;Manoir / Tour des Avengers"}]],
"Marvel's Avengers: Stunt Squad":[["mhq",{"T":"New York;Manoir / Tour des Avengers"}]],
"It's Jeff & the Avengers":[["33129",{"T":"New York;Manoir / Tour des Avengers"}]],
"Avengers: Super Heroes Assemble":[["mhq",{"T":"New York;Manoir / Tour des Avengers"}]],
"Iron Man Advertorial":[["20051",{"T":"New York"}]],
"Marvel Heroes: The Chronicles of Doom":[["31690",{"T":"Latvérie;New York"}]],
"Hot Wheels: Marvel Character Cars":[["16720",{"T":"Hot Wheels City"}]],
"Edge of Venomverse":[["courts",{}]],
"Marvel's Spider-Man Origin":[["17628",{"T":"New York"}]],
"Kamala Khanfidential":[["18878",{"T":"New York"}]],
"Marvel Bend and Flex":[["TRN1630",{"T":"New York"}]],
"Venom Files":[["17628",{"T":"New York"}]],
"Marvel Realm of Champions: Realm on the March":[["517",{"E":"Battleworld"}]],
"The Untold Tales of the Eternals":[["courts",{"T":"Antarctique"}]],
"Marvel's Midnight Suns: Prequel Shorts":[["22145",{"T":"Salem"}]],
"Kang vs. The Avengers":[["12041",{"T":"New York;Manoir / Tour des Avengers"}]],
"Avengers: Click!":[["33129",{"T":"New York;Manoir / Tour des Avengers"}]],
"Hot Wheels: Marvel RacerVerse":[["24610",{"T":"Hot Wheels City"}]],
"Moon Girl and Devil Dinosaur: Moon Girl's Lab":[["32102",{"T":"New York"}]],
"Hasbro's Epic Marvel":[["26238",{"T":"New York;Manoir / Tour des Avengers"}]],
"Groot Suits Up as the Avengers!":[["courts",{"T":"New York;Manoir / Tour des Avengers"}]],
"Play-Doh Marvel: DOH-ified Action":[["TRN1629",{"T":"New York;Manoir / Tour des Avengers"}]],
"Marvel Super Heroes vs. Villains":[["courts",{"T":"New York;Manoir / Tour des Avengers"}]],
"Holiday Heroes":[["TRN1764",{"T":"New York;Manoir / Tour des Avengers"}]],
"Meet the Fantastic Four":[["TRN1719",{"T":"Baxter Building;New York"}]],
"Marvel's Infinity Games":[["courts",{"T":"New York"}]],
"Jeff & His Super Hero Friends":[["33129",{"T":"New York"}]],
"Fantastic Four: Adventures with H.E.R.B.I.E.":[["courts",{"T":"Baxter Building"}]],
"Marvel Podcast: Superpower Hour":[["12041",{"T":"New York"}]],
"Spider-Noir":[["62533",{"T":"New York;Harlem"}]]};
const FPLN={"Avengers : Doomsday":"La Latvérie du film se trouve sur la Terre-828. La fin se déroule sur un monde créé par Fatalis.","Deadpool & Wolverine":"La TVA et le Vide sont hors des univers."};
/* Lieux propres aux films, absents des autres sections */
const PLD={"Pologne":"Pays où Magneto connaît ses deux plus grands drames.","Canada":"Terre d'origine de Wolverine.","Alkali Lake":"Base secrète de Stryker, sous un barrage.","Boston":"Ville du Massachusetts où vit la famille d'Iceberg.","Alcatraz":"Île-prison de la baie de San Francisco.","Las Vegas":"Ville des casinos, dans le désert du Nevada.","Three Mile Island":"Centrale nucléaire où Stryker cache son laboratoire.","Cuba":"Île au cœur de la crise des missiles de 1962.","Nagasaki":"Ville japonaise frappée par la bombe atomique en 1945.","Yukon":"Territoire sauvage du nord-ouest canadien.","Pentagone":"Siège du département de la Défense américain.","Paris":"Capitale française.","Texas":"Vaste État du sud des États-Unis.","Oklahoma":"État des grandes plaines.","Prison d'Ice Box":"Prison de haute sécurité pour mutants.","Hôpital Essex":"Établissement isolé où sont retenus les Nouveaux Mutants.","Station spatiale Von Doom":"Station orbitale de Victor von Fatalis.","Groenland":"Grande île glacée de l'Arctique.","Forêt-Noire":"Massif boisé du sud-ouest de l'Allemagne.","Shanghai":"Grande métropole chinoise.","Japon":"Archipel d'Asie de l'Est.","Zone 57":"Base secrète du film des 4 Fantastiques de 2015.","Amérique centrale":"Région entre le Mexique et l'Amérique du Sud.","Planète Zéro":"Monde d'une autre dimension, source d'énergie.","Camp de la Chaste":"Refuge de montagne où Stick forme ses élèves.","Institut Ravencroft":"Asile psychiatrique pour criminels dangereux.","Prison de San Quentin":"Pénitencier de Californie.","Cathédrale Grace":"Église de San Francisco.","Grèce":"Pays du sud de l'Europe.","Costa Rica":"Pays d'Amérique centrale.","Zone 51":"Base militaire secrète du Nevada.","Ghana":"Pays d'Afrique de l'Ouest.","Russie":"Pays d'origine de la famille Kravinoff.","Turquie":"Pays à cheval sur l'Europe et l'Asie.","Nueva York":"New York futuriste de Spider-Man 2099.","Mumbattan":"Ville du Spider-Man indien, mélange de Mumbai et Manhattan.","San Venganza":"Ville fantôme liée au contrat des mille âmes.","Europe de l'Est":"Région où Johnny Blaze s'est réfugié.","Île Roosevelt":"Île de New York où le DODC détient Jean Grey.","Afghanistan":"Grottes où Tony Stark est retenu et fabrique sa première armure.","Malibu":"Villa et atelier de Tony Stark, en Californie.","Stark Industries":"L'entreprise d'armement devenue technologique de la famille Stark.","Brésil":"Refuge de Bruce Banner à Rio de Janeiro.","Université Culver":"Campus de Virginie où travaille Betty Ross.","New York":"La ville où vivent le plus de héros Marvel.","Colombie-Britannique":"Cabane isolée de Bruce Banner à la fin du film.","Moscou":"Capitale russe : point de départ d'Ivan Vanko, et cible d'un attentat dans Secret Invasion.","Monaco":"Grand Prix où Vanko attaque Tony Stark.","Stark Expo":"Exposition technologique à New York.","Nouveau-Mexique":"Désert où tombent Thor et Mjolnir.","Camp Lehigh":"Base militaire du New Jersey où Steve Rogers s'entraîne ; le S.H.I.E.L.D. s'y installe ensuite.","Norvège":"Tønsberg, lié depuis des siècles aux Asgardiens.","Alpes":"Théâtre de la traque d'Hydra et de la chute de Bucky ; Arthur Harrow y réunit ses fidèles.","Arctique":"Là où Captain America reste pris dans la glace.","Base Pegasus":"Laboratoire du S.H.I.E.L.D. qui étudie le Tesseract.","Calcutta":"Ville où Bruce Banner soigne en secret.","Stuttgart":"Loki s'y livre aux Avengers.","Héliporteur":"Porte-avions volant du S.H.I.E.L.D.","Armada chitauri":"Flotte postée de l'autre côté du portail.","Tennessee":"Petite ville où Tony Stark mène l'enquête.","Miami":"Cachette du faux Mandarin.","Londres":"Capitale britannique.","Océan Indien":"Zone maritime au cœur de l'action.","Washington":"Capitale des États-Unis et siège de ses institutions.","Missouri":"État natal de Peter Quill.","Morag":"Planète abandonnée où est caché l'orbe.","Prison du Kyln":"Prison spatiale d'où les Gardiens s'évadent.","Planète des Souverains":"Monde du peuple doré d'Ayesha.","Contraxia":"Monde glacé fréquenté par les Ravageurs.","Berhert":"Planète forestière où les Gardiens s'écrasent.","Ego (planète)":"Planète vivante, père de Peter Quill.","Johannesburg":"Hulk, manipulé, y affronte Iron Man.","Séoul":"Poursuite pour le corps de Vision.","Ferme des Barton":"Refuge secret de la famille de Hawkeye.","San Francisco":"Ville de Scott Lang et de Shang-Chi.","Pym Technologies":"L'entreprise fondée par Hank Pym.","Lagos":"Mission dont les victimes mènent aux accords de Sokovie.","Vienne":"Attentat pendant la signature des accords.","Bucarest":"Cachette de Bucky.","Berlin":"Ville d'Allemagne liée à l'action du film.","Sibérie":"Installations secrètes et affrontements dans la neige.","Le Raft":"Prison de haute sécurité en pleine mer.","Ohio":"La fausse famille de Natasha y vit en 1995.","Budapest":"Ville au passé commun de Natasha et Clint.","Chambre rouge":"Base volante du programme des Veuves noires.","Oakland":"Ville d'enfance de Killmonger.","Busan":"Poursuite contre Klaue en Corée du Sud.","Complexe des Avengers":"Base des Avengers dans l'État de New York.","Hong Kong":"Site du troisième Sanctum.","Écosse":"Édimbourg, où Vision et Wanda se cachent.","Torfa":"Planète où Vers est capturée par les Skrulls.","Laboratoire de Mar-Vell":"Vaisseau caché en orbite autour de la Terre.","Los Angeles":"Grande ville de Californie : Vers y atterrit en 1995, Jennifer Walters et Simon Williams y travaillent.","Louisiane":"Maison de Maria Rambeau ; la famille de Sam Wilson y vit aussi.","Nouvelle-Asgard":"Village de Norvège où se réfugient les Asgardiens.","Tokyo":"Clint Barton y agit en justicier.","Planète-jardin de Thanos":"Monde où Thanos se retire après le claquement de doigts.","Mexique":"Première apparition de Mystério.","Venise":"Première étape du voyage scolaire.","Autriche":"Étape alpine du voyage.","Prague":"Combat contre l'Élémentaire de feu.","Vaisseau skrull":"Où se trouve le véritable Nick Fury.","Macao":"Club de combat de Xialing.","Repaire des Dix Anneaux":"Domaine de Wenwu.","Ta Lo":"Village mystique d'une autre dimension, patrie de Ying Li.","Mésopotamie":"Les Éternels y guident les premières civilisations.","Australie":"Refuge de Thena et Gilgamesh.","Dakota du Sud":"Ferme d'Ajak.","Amazonie":"Retraite de Druig.","Forge des Mondes":"Là où les Célestes fabriquent les Éternels.","Statue de la Liberté":"Décor du combat final.","New York de Tobey Maguire":"Monde d'origine du premier Peter visiteur.","New York d'Andrew Garfield":"Monde d'origine du second Peter visiteur.","Mont Wundagore":"Montagne du Darkhold, liée à la Sorcière rouge.","Entre les univers":"Passage traversé par America Chavez.","New York (838)":"Version de New York de la Terre-838.","Quartier général des Illuminati":"Siège du conseil secret de la Terre-838.","Indigarr":"Monde que les Gardiens et Thor secourent.","Cité de l'Omnipotence":"Lieu de rassemblement des dieux, chez Zeus.","Royaume des Ombres":"Monde sans couleur de Gorr.","Autel d'Éternité":"Au centre de l'univers, il exauce un vœu.","Talokan":"Cité sous-marine de Namor.","Cambridge (MIT)":"Université où étudie Riri Williams.","Haïti":"Refuge de Nakia.","Orgoscope":"Siège vivant de l'entreprise du Maître de l'Évolution.","Jersey City":"Ville de Kamala Khan.","Station S.A.B.E.R.":"Station orbitale de Nick Fury.","Tarnax":"Colonie de réfugiés skrulls.","Aladna":"Planète où l'on communique en chantant.","Dakota du Nord":"Tombe de Logan.","Siège de la TVA":"Administration qui surveille les lignes temporelles.","Oaxaca":"Mission d'ouverture de Sam Wilson au Mexique.","Malaisie":"Mission d'ouverture de Yelena.","Coffre O.X.E.":"Installation secrète où le piège se referme.","Le Néant":"Monde intérieur sombre né de Bob, alias Sentry.","Subterranea":"Royaume souterrain de l'Homme-taupe.","Vaisseau de Galactus":"Loin dans l'espace, là où les héros rencontrent Galactus.","Étoile à neutrons":"Étape périlleuse du retour.","Westview":"Petite ville du New Jersey que Wanda a enfermée dans un sortilège.","Base du S.W.O.R.D.":"Quartier général mobile de l'agence qui surveille les menaces extraterrestres, installé devant Westview.","Munich":"Ville où Sam et Bucky affrontent pour la première fois les Flag-Smashers.","Riga":"Capitale de la Lettonie, refuge des Flag-Smashers.","Baltimore":"Ville où vit Isaiah Bradley, super-soldat oublié.","Désert de Gobi":"Lieu de Mongolie où le Loki fugitif atterrit avec le Tesseract avant d'être arrêté.","Pompéi":"Cité romaine où Loki vérifie qu'une apocalypse cache un variant sans créer de branche.","Alabama":"Hypermarché Roxxcart, refuge pendant un ouragan de 2050.","Lamentis-1":"Lune condamnée à être détruite par sa planète, où Loki et Sylvie sont coincés.","Citadelle au bout du temps":"Demeure de Celui qui demeure, au-delà du Vide.","Le Caire":"Capitale égyptienne, près des pyramides de Gizeh où se joue le sort d'Ammit.","Douât":"Au-delà égyptien, où l'âme est pesée.","Karachi":"Ville du Pakistan où vit la grand-mère de Kamala.","Dimension Noor":"Monde d'origine des Clandestins, voisin du nôtre.","Manoir Bloodstone":"Demeure de la famille de chasseurs de monstres, théâtre d'une chasse rituelle.","New Skrullos":"Camp secret des Skrulls radicaux, dans une zone irradiée de Russie.","Chicago":"Grande ville de l'Illinois, où Riri Williams a grandi ; Loki y passe aussi à l'Exposition universelle de 1893.","Tamaha":"Ville natale de Maya Lopez, dans l'Oklahoma.","Route des sorcières":"Chemin magique semé d'épreuves, qui promet de rendre ce que l'on désire le plus.","Troie":"Cité assiégée de la guerre de Troie, théâtre d'un épisode d'Eyes of Wakanda.","Chine":"Destination d'une mission wakandaise liée à un Iron Fist.","Éthiopie":"Pays d'Afrique de l'Est, à la fin du XIXe siècle.","Hell's Kitchen":"Quartier de Manhattan que protège Daredevil.","Harlem":"Quartier du nord de Manhattan, fief de Luke Cage.","Harlem's Paradise":"Club tenu par Cottonmouth, puis par Mariah Dillard.","Prison de Seagate":"Prison fédérale où Carl Lucas est devenu Luke Cage.","Prison de Ryker's Island":"Prison de New York où se retrouvent Fisk et le Punisher.","Alias Investigations":"L’agence de Jessica Jones, dans son appartement.","Midland Circle":"Tour de New York bâtie par la Main.","Cambodge":"Pays où Danny Rand traque la Main.","Chinatown":"Quartier chinois de Manhattan.","Michigan":"État du nord des États-Unis.","Le Phare":"Base souterraine secrète du S.H.I.E.L.D., sous un phare.","Tahiti":"Île du Pacifique, « un endroit magique » pour Coulson.","Pérou":"Pays d'Amérique du Sud, théâtre d'une des premières missions.","Afterlife":"Village caché où vivent les Inhumains de Jiaying.","Porto Rico":"Île des Caraïbes qui cache une cité ancienne.","Colombie":"Pays d'Amérique du Sud, patrie de Yo-Yo.","Maveth":"Planète déserte reliée à la Terre par le monolithe.","Framework":"Monde virtuel créé par Radcliffe et Aida.","Station spatiale kree":"Station où survivent les derniers humains en 2091.","Kitson":"Planète de casinos et de trafics.","Hawaï":"Archipel du Pacifique où échouent les souverains d'Attilan.","La Nouvelle-Orléans":"Ville de Louisiane, cadre de Cloak & Dagger.","Dimension des Loa":"Monde des esprits vaudous.","Portland":"Ville de l'Oregon où enseigne Daimon Helstrom.","Summerland":"Refuge pour mutants dirigé par Melanie Bird.","Hôpital Clockworks":"Établissement psychiatrique où David est interné.","Maroc":"Pays d'Afrique du Nord, où règne le jeune Farouk.","Atlanta":"Ville de Géorgie, où commence The Gifted.","États-Unis":"Pays d'Amérique du Nord, cadre de l'essentiel des aventures Marvel.","Californie":"État de l'ouest des États-Unis.","Floride":"État du sud-est des États-Unis, aux vastes marais.","Utah":"État montagneux de l'ouest des États-Unis.","Cleveland":"Grande ville de l'Ohio.","Duckworld":"Planète de canards doués de parole.","Italie":"Pays du sud de l'Europe.","Alaska":"État glacé du nord-ouest de l'Amérique.","Berkeley":"Ville universitaire de la baie de San Francisco.","Tampa":"Ville de Floride.","Syrie":"Pays du Proche-Orient.","Detroit":"Grande ville du Michigan.","Îles Aléoutiennes":"Chapelet d'îles au large de l'Alaska.","Planète Araignée":"Monde détruit par le professeur Monster.","Transylvanie":"Région de Roumanie où se dresse le château de Dracula","Pays de Galles":"Région du Snowdon, au Royaume-Uni","Suisse":"Pays où la famille Frankenstein s’installe","Tibet":"Haut plateau d’Asie où vit l’Ancien","Estonie":"Pays balte où le Crâne rouge cache une base","Antarctique":"Continent glacé du pôle Sud","Slovénie":"Pays d’Europe centrale où Leviathan a une base","San Fransokyo":"Ville imaginaire mêlant San Francisco et Tokyo","Île Monuriki":"Île tropicale prise par les glaces dans Frost Fight!","Astéroïde M":"Repaire de Magneto en orbite","Base Gamma":"Base militaire où Bruce Banner travaille sur le rayonnement gamma","Centerville":"Ville imaginaire du jeune Benjy Grimm","Bayville":"Ville des jeunes X-Men de la série Evolution","Super Hero City":"Ville des héros de la série Super Hero Squad","Vista Verde":"Ville proche de la base des agents de S.M.A.S.H.","Danville":"La ville tranquille de Phinéas et Ferb","Breakworld":"La planète guerrière d’Ord","Nornheim":"Le royaume de la reine Karnilla, aux confins d’Asgard","Hot Wheels City":"La ville des voitures-héros","Salem":"La ville des sorcières","Yucca Valley":"Prison du Department of Damage Control","Red Hook":"Port franc de Wilson Fisk","Little Sicily":"Quartier de Manhattan","Égypte":"La vallée du Nil","Athènes":"Capitale de la Grèce","Édimbourg":"Capitale de l’Écosse","Crète":"Île de Méditerranée","Espace mental de Vision":"L’intérieur de sa conscience"};
const PHASES=[[1,"2008–2012","Infinity Saga","#e62429"],[2,"2013–2015","Infinity Saga","#c41e3a"],[3,"2016–2019","Infinity Saga","#8a1c1c"],[4,"2021–2022","Multiverse Saga","#1d5bd0"],[5,"2023–2025","Multiverse Saga","#0a7a6e"],[6,"2025–2027","Multiverse Saga","#6a3fc9"]];
/* Fiches détaillées des films : [année dans l'histoire, réalisation, synopsis, personnages, relations "a-bT" (A allié, E affrontement, F famille, L amour, M mentor ou maître), univers si ≠ 199999, note] */
const FILMS={
"Iron Man":["2010","Jon Favreau","Capturé en Afghanistan, le marchand d'armes Tony Stark fabrique une armure pour s'évader. De retour aux États-Unis, il arrête de produire des armes et découvre que son associé Obadiah Stane les vend en secret à ses ravisseurs.",["Iron Man","Pepper Potts / Rescue","Obadiah Stane","War Machine","Happy Hogan","Nick Fury","Phil Coulson","Ho Yinsen"],"0-1L 2-0E 0-3A 4-0A 5-0A 6-0A 7-0M 2-1E"],
"L'Incroyable Hulk":["2011","Louis Leterrier","En fuite au Brésil, Bruce Banner cherche un remède à sa transformation. Le général Ross le traque et confie une version du sérum du super-soldat au soldat Emil Blonsky, qui devient l'Abomination.",["Hulk","Betty Ross","Red Hulk","Abomination","Le Leader","Iron Man"],"0-1L 2-0E 2-1F 3-0E 2-3M 4-0A 5-2A"],
"Iron Man 2":["2011","Jon Favreau","Tony Stark a révélé au monde qu'il est Iron Man. Le palladium de son réacteur l'empoisonne, l'armée réclame son armure et Ivan Vanko, allié à son rival Justin Hammer, veut se venger de la famille Stark.",["Iron Man","Pepper Potts / Rescue","War Machine","Black Widow","Nick Fury","Justin Hammer","Whiplash (Ivan Vanko)"],"0-1L 0-2A 3-0A 4-0M 5-0E 6-0E 6-5A","","",["Howard Stark"]],
"Thor":["2011","Kenneth Branagh","Banni d'Asgard par Odin pour son arrogance, Thor tombe sur Terre sans ses pouvoirs. Pendant qu'il apprend l'humilité auprès de l'astrophysicienne Jane Foster, son frère Loki s'empare du trône.",["Thor","Loki","Odin","Jane Foster","Heimdall","Sif","Les Trois Guerriers","Laufey","Phil Coulson"],"0-1F 2-0F 2-1F 0-3L 1-0E 4-0A 5-0A 6-0A 7-1F 7-2E 8-0A"],
"Captain America : First Avenger":["1942–1945","Joe Johnston","En 1942, le chétif Steve Rogers devient le premier super-soldat grâce au sérum du docteur Erskine. Il affronte Crâne rouge, chef d'Hydra, qui veut dominer le monde grâce au Tesseract.",["Captain America","Peggy Carter","Winter Soldier","Crâne rouge","Arnim Zola","Howard Stark","Dum Dum Dugan","Abraham Erskine"],"0-1L 0-2A 3-0E 4-3A 5-0A 6-0A 7-0M 7-3E"],
"Avengers":["2012","Joss Whedon","Loki vole le Tesseract pour ouvrir un portail à l'armée chitauri. Nick Fury réunit Iron Man, Captain America, Thor, Hulk, Black Widow et Hawkeye, qui doivent apprendre à se battre ensemble pour sauver New York.",["Iron Man","Captain America","Thor","Hulk","Black Widow","Hawkeye","Loki","Nick Fury","Phil Coulson","Maria Hill","Thanos"],"0-1A 0-3A 1-2A 4-5A 2-6F 6-0E 6-5E 7-0A 7-1A 8-7A 9-7A 6-8E 10-6M"],
"Iron Man 3":["2012","Shane Black","Hanté par la bataille de New York, Tony Stark ne dort plus. Un terroriste, le Mandarin, détruit sa maison ; derrière lui se cachent Aldrich Killian et son virus Extremis.",["Iron Man","Pepper Potts / Rescue","War Machine","Aldrich Killian","Le Mandarin","Happy Hogan","Harley Keener"],"0-1L 0-2A 3-0E 3-1E 4-3A 5-0A 6-0A","","",["Ho Yinsen","Maya Hansen"]],
"Thor : Le Monde des ténèbres":["2013","Alan Taylor","Jane Foster absorbe l'Éther, une arme des Elfes noirs. Leur chef Malekith veut plonger les Neuf Royaumes dans les ténèbres, et Thor doit s'allier à Loki, son frère emprisonné.",["Thor","Jane Foster","Loki","Malekith","Odin","Frigga","Heimdall","Sif"],"0-1L 0-2F 3-0E 3-1E 4-0F 5-0F 5-2F 6-0A 7-0A 3-5E","","",["Algrim (Kurse)"]],
"Captain America : Le Soldat de l'Hiver":["2014","Anthony et Joe Russo","Steve Rogers découvre qu'Hydra a infiltré le S.H.I.E.L.D. de l'intérieur. Avec Black Widow et Falcon, il affronte un assassin mystérieux, le Soldat de l'Hiver : son ami d'enfance Bucky Barnes.",["Captain America","Black Widow","Falcon / Captain America","Winter Soldier","Nick Fury","Alexander Pierce","Sharon Carter","Maria Hill","Arnim Zola","Crossbones","Peggy Carter"],"0-1A 0-2A 3-0E 5-4E 5-3M 4-0A 6-0A 7-4A 8-5A 9-5A 10-0L 6-10F"],
"Les Gardiens de la Galaxie":["2014","James Gunn","Peter Quill, voleur terrien enlevé dans l'espace enfant, dérobe un orbe convoité par Ronan l'Accusateur. Il forme avec Gamora, Drax, Rocket et Groot une équipe improbable pour protéger la galaxie.",["Star-Lord","Gamora","Drax le Destructeur","Rocket Raccoon","Groot","Ronan l'Accusateur","Nebula","Yondu","Thanos","Le Collectionneur"],"0-1L 0-2A 0-3A 3-4A 1-6F 8-1F 8-5M 5-6A 7-0M 2-5E 9-1A"],
"Les Gardiens de la Galaxie Vol. 2":["2014","James Gunn","Les Gardiens rencontrent Ego, une planète vivante qui se révèle être le père de Peter Quill. Ses projets menacent l'univers, et Quill comprend qui a vraiment été un père pour lui.",["Star-Lord","Gamora","Drax le Destructeur","Rocket Raccoon","Groot","Ego, la planète vivante","Yondu","Nebula","Mantis"],"5-0F 5-0E 6-0F 1-7F 0-1L 5-8M 8-2A 3-6A 3-4A"],
"Avengers : L'Ère d'Ultron":["2015","Joss Whedon","Tony Stark et Bruce Banner créent Ultron, une intelligence artificielle chargée de maintenir la paix, qui décide d'éliminer l'humanité. Les Avengers affrontent leur création avec l'aide de Vision et des jumeaux Maximoff.",["Iron Man","Captain America","Thor","Hulk","Black Widow","Hawkeye","Ultron","Scarlet Witch","Vif-Argent","Vision","Nick Fury","Baron Strucker"],"0-3A 0-6M 6-1E 6-2E 7-8F 7-6A 8-5A 9-0A 9-6E 3-4L 11-7M 10-1A 2-1A","","",["Ulysses Klaue"]],
"Ant-Man":["2015","Peyton Reed","Le cambrioleur Scott Lang enfile le costume rétrécissant du savant Hank Pym. Guidé par Pym et sa fille Hope, il doit voler la combinaison Yellowjacket de Darren Cross avant qu'elle ne soit vendue à Hydra.",["Ant-Man (Scott Lang)","Ant-Man (Hank Pym)","Hope van Dyne","Yellowjacket (Darren Cross)","Falcon / Captain America","Stature / Stinger","La Guêpe"],"1-0M 1-2F 0-2L 1-3M 3-0E 4-0E 0-5F 1-6L","","",["Howard Stark"]],
"Captain America : Civil War":["2016","Anthony et Joe Russo","Après la catastrophe de Lagos, les accords de Sokovie veulent placer les Avengers sous le contrôle de l'ONU. L'équipe se divise entre Iron Man et Captain America, pendant que le colonel Zemo manipule le conflit autour de Bucky.",["Captain America","Iron Man","Winter Soldier","Black Widow","Falcon / Captain America","War Machine","Black Panther","Spider-Man","Scarlet Witch","Vision","Ant-Man (Scott Lang)","Hawkeye","Baron Zemo (Helmut)"],"0-1E 0-2A 0-4A 1-5A 1-6A 1-7M 6-2E 12-0E 12-1E 0-8A 1-9A 9-8L 10-0A 11-0A 3-1A","","",["Everett Ross","T'Chaka"]],
"Black Widow":["2016","Cate Shortland","En fuite après les accords de Sokovie, Natasha Romanoff retrouve Yelena, Alexei et Melina, sa fausse famille d'espions, pour détruire la Chambre rouge du général Dreykov.",["Black Widow","Yelena Belova","Red Guardian","Melina Vostokoff","Général Dreykov","Taskmaster"],"0-1F 2-0F 2-1F 3-0F 3-2L 4-0E 4-5M 5-0E"],
"Black Panther":["2016","Ryan Coogler","Après la mort de son père, T'Challa devient roi du Wakanda. Son trône est contesté par Erik Killmonger, un cousin élevé aux États-Unis qui veut armer les opprimés du monde entier avec le vibranium.",["Black Panther","Shuri","Killmonger","Nakia","Okoye","M'Baku","Ulysses Klaue","Everett Ross"],"0-1F 2-0F 2-0E 0-3L 4-0A 5-0A 6-2A 6-0E 7-0A","","",["T'Chaka"]],
"Spider-Man : Homecoming":["2016","Jon Watts","Repéré par Tony Stark, le lycéen Peter Parker veut prouver qu'il mérite d'être un Avenger. Il traque le Vautour, un ferrailleur qui vend des armes fabriquées avec de la technologie extraterrestre.",["Spider-Man","Iron Man","Le Vautour","Ned Leeds","Tante May","Happy Hogan","Liz Toomes","Le Bricoleur","Shocker"],"1-0M 2-0E 3-0A 4-0F 5-0A 0-6L 2-6F 7-2A 8-2A"],
"Doctor Strange":["2016–2017","Scott Derrickson","Après un accident de voiture, le chirurgien Stephen Strange perd l'usage de ses mains. Au Kamar-Taj, l'Ancien l'initie aux arts mystiques, et il doit affronter Kaecilius, un disciple passé au service de Dormammu.",["Doctor Strange","L'Ancien","Baron Mordo","Wong","Kaecilius","Dormammu","Christine Palmer"],"1-0M 2-0A 3-0A 4-0E 5-4M 5-0E 0-6L 4-1E 1-2M"],
"Thor : Ragnarok":["2017","Taika Waititi","Hela, la sœur aînée de Thor, s'empare d'Asgard. Prisonnier sur la planète Sakaar, Thor doit affronter Hulk dans l'arène du Grand Maître, puis réunir une équipe pour sauver son peuple du Ragnarök.",["Thor","Loki","Hulk","Hela","Valkyrie","Le Grand Maître","Heimdall","L'Exécuteur","Surtur","Odin","Doctor Strange"],"0-1F 0-2A 3-0F 3-0E 4-0A 5-2M 6-0A 7-3A 8-3E 9-0F 9-3F 10-0A","","",["Korg","Miek"]],
"Avengers : Infinity War":["2018","Anthony et Joe Russo","Thanos rassemble les six Gemmes de l'infini pour effacer la moitié de la vie de l'univers. Les Avengers, encore divisés, et les Gardiens de la Galaxie tentent de l'arrêter, de Titan au Wakanda.",["Thanos","Iron Man","Captain America","Thor","Hulk","Doctor Strange","Spider-Man","Black Panther","Scarlet Witch","Vision","Star-Lord","Gamora","Ebony Maw"],"0-1E 0-3E 0-11F 0-9E 1-5A 1-6M 3-4A 8-9L 10-11L 2-7A 0-12M 3-10A 2-3A","","",["Okoye","M'Baku"]],
"Ant-Man et la Guêpe":["2018","Peyton Reed","Assigné à résidence, Scott Lang aide Hope van Dyne et Hank Pym à ramener Janet van Dyne du royaume quantique, malgré le Fantôme, une femme instable qui veut leur technologie pour survivre.",["Ant-Man (Scott Lang)","Hope van Dyne","Ant-Man (Hank Pym)","La Guêpe","Le Fantôme (Ghost)","Bill Foster","Stature / Stinger"],"0-1L 2-1F 3-1F 2-3L 4-1E 5-4M 0-6F"],
"Captain Marvel":["1995","Anna Boden et Ryan Fleck","En 1995, Vers, une guerrière kree sans mémoire, s'écrase sur Terre en pleine guerre contre les Skrulls. Avec un jeune Nick Fury, elle découvre qu'elle était une pilote américaine, Carol Danvers.",["Captain Marvel","Nick Fury","Yon-Rogg","Intelligence Suprême","Talos","Mar-Vell","Maria Rambeau","Phil Coulson","Ronan l'Accusateur"],"1-0A 2-0M 2-0E 3-2M 4-0A 5-0M 6-0A 7-1A 8-2A"],
"Avengers : Endgame":["2018 puis 2023","Anthony et Joe Russo","Cinq ans après le claquement de doigts de Thanos, les Avengers survivants tentent l'impossible : voyager dans le passé pour récupérer les Gemmes de l'infini et ramener les disparus.",["Iron Man","Captain America","Thor","Hulk","Black Widow","Hawkeye","Ant-Man (Scott Lang)","Nebula","Thanos","Captain Marvel","Rocket Raccoon","Pepper Potts / Rescue","War Machine"],"0-1A 0-11L 4-5A 6-1A 8-7F 8-0E 8-1E 8-2E 9-8E 10-2A 12-0A 3-6A","","",["Howard Stark","Korg","Ramonda","Alexander Pierce","Harley Keener","Okoye","M'Baku"]],
"Spider-Man : Far From Home":["2024","Jon Watts","En voyage scolaire en Europe, Peter Parker pleure Tony Stark. Nick Fury le recrute aux côtés de Mystério, un héros qui dit venir d'une autre Terre… et qui n'est pas ce qu'il prétend.",["Spider-Man","Mystério","Nick Fury","MJ (Michelle Jones)","Ned Leeds","Happy Hogan","Tante May","J. Jonah Jameson"],"1-0E 2-0A 0-3L 4-0A 5-0M 5-6L 6-0F 7-0E"],
"Shang-Chi et la Légende des Dix Anneaux":["2024","Destin Daniel Cretton","Shang-Chi a fui son père Wenwu, chef millénaire de l'organisation des Dix Anneaux. Rattrapé à San Francisco, il doit l'empêcher d'ouvrir les portes de Ta Lo, un village mystique où Wenwu croit entendre sa femme disparue.",["Shang-Chi","Le Mandarin","Katy","Xialing","Ying Nan","Wong","Abomination","Trevor Slattery"],"1-0F 1-0E 0-2A 3-0F 1-3F 4-0M 5-0A 6-5A 7-0A"],
"Les Éternels":["2024","Chloé Zhao","Des êtres immortels envoyés par le Céleste Arishem protègent l'humanité depuis 7 000 ans. Après le retour des disparus, ils se réunissent face aux Déviants et découvrent la vraie raison de leur mission.",["Sersi","Ikaris","Ajak","Thena","Gilgamesh","Sprite","Makkari","Druig","Phastos","Kro","Arishem","Black Knight"],"0-1L 10-2M 2-0M 1-2E 1-0E 3-4A 5-1L 6-7L 9-3E 0-11L 8-0A","","",["Pip le Troll","Kingo"]],
"Spider-Man : No Way Home":["2024","Jon Watts","Son identité révélée au monde, Peter Parker demande à Doctor Strange de la faire oublier. Le sort tourne mal et attire des ennemis venus d'autres univers, et deux autres Spider-Man.",["Spider-Man","Doctor Strange","Le Bouffon vert","Docteur Octopus","Electro","L'Homme-sable","Le Lézard","MJ (Michelle Jones)","Ned Leeds","Tante May","Wong","Spider-Man (Tobey Maguire)","Spider-Man (Andrew Garfield)"],"1-0M 2-0E 2-9E 3-0E 4-0E 5-0E 6-0E 0-7L 8-0A 9-0F 10-1A 11-0A 12-0A","","",["Agent Cleary"]],
"Doctor Strange in the Multiverse of Madness":["2024","Sam Raimi","Doctor Strange protège America Chavez, une adolescente capable de voyager entre les univers. Celle qui la traque est une alliée devenue redoutable : Wanda Maximoff, prête à tout pour retrouver ses enfants.",["Doctor Strange","America Chavez","Scarlet Witch","Wong","Christine Palmer","Baron Mordo","Professeur X"],"0-1A 2-1E 2-0E 3-0A 0-4L 5-0E 6-2E","","",["Maria Rambeau"]],
"Thor : Love and Thunder":["2025","Taika Waititi","Thor cherche un sens à sa vie quand Gorr, le Massacreur de dieux, s'attaque aux divinités. Il retrouve Jane Foster, devenue la Puissante Thor, mais atteinte d'un cancer.",["Thor","Jane Foster","Valkyrie","Gorr, le Massacreur de dieux","Korg","Zeus","Star-Lord"],"0-1L 2-0A 3-0E 4-0A 5-0E 6-0A","","",["Miek"]],
"Black Panther : Wakanda Forever":["2024–2025","Ryan Coogler","Après la mort du roi T'Challa, le Wakanda est en deuil. Namor, souverain du royaume sous-marin de Talokan, menace la nation pour protéger son peuple, et Shuri doit trouver sa voie.",["Shuri","Ramonda","Namor","Ironheart","Okoye","Nakia","M'Baku","Everett Ross"],"1-0F 2-0E 2-1E 3-0A 4-0A 5-0A 6-0A 7-0A 2-3E","","",["Killmonger","Attuma"]],
"Ant-Man et la Guêpe : Quantumania":["2025","Peyton Reed","Aspirés dans le royaume quantique, Scott Lang, sa fille Cassie et la famille Pym y découvrent Kang, un conquérant exilé que Janet a jadis aidé à emprisonner.",["Ant-Man (Scott Lang)","Hope van Dyne","Stature / Stinger","La Guêpe","Ant-Man (Hank Pym)","Kang le Conquérant","M.O.D.O.K."],"0-1L 0-2F 3-1F 4-1F 3-4L 5-3E 5-0E 6-5M 6-0E"],
"Les Gardiens de la Galaxie Vol. 3":["2026","James Gunn","Pour sauver Rocket, blessé à mort, les Gardiens remontent jusqu'au Maître de l'Évolution, le savant qui l'a créé et veut récupérer son « œuvre ».",["Star-Lord","Rocket Raccoon","Gamora","Nebula","Drax le Destructeur","Mantis","Groot","Le Maître de l'Évolution","Adam Warlock","Cosmo"],"0-1A 0-2L 2-3F 7-1E 7-8M 8-0E 4-5A 1-6A 9-0A"],
"The Marvels":["2026","Nia DaCosta","Un phénomène relie les pouvoirs de Carol Danvers, Monica Rambeau et Kamala Khan : dès qu'elles s'en servent, elles échangent leur place. Elles doivent s'unir contre Dar-Benn, une Kree qui veut se venger de Carol.",["Captain Marvel","Monica Rambeau","Ms. Marvel","Dar-Benn","Nick Fury"],"0-1F 2-0A 1-2A 3-0E 4-0A","","",["Maria Rambeau"]],
"Deadpool & Wolverine":["2024","Shawn Levy","Recruté par la TVA, Deadpool apprend que son univers va disparaître depuis la mort de son Wolverine. Il part chercher une autre variante de Logan, « la pire de toutes », et se retrouve dans le Vide.",["Deadpool","Wolverine","Cassandra Nova","M. Paradox","Vanessa","X-23","Blade","Elektra","Gambit","Pyro"],"0-1A 2-0E 2-1E 3-0E 0-4L 5-0A 6-0A 7-0A 8-0A 9-2A","10005","Le film se passe surtout sur la Terre-10005 (univers X-Men de la Fox) et dans le Vide."],
"Captain America : Brave New World":["2027","Julius Onah","Sam Wilson, nouveau Captain America, se retrouve au cœur d'un incident international après une tentative d'assassinat contre le président Thaddeus Ross. Derrière le complot se cache Samuel Sterns, le Leader.",["Falcon / Captain America","Red Hulk","Le Leader","Joaquin Torres","Isaiah Bradley","Betty Ross"],"1-0A 2-1E 2-0E 3-0A 4-0A 1-5F 0-1E"],
"Thunderbolts*":["2027","Jake Schreier","Piégés par Valentina Allegra de Fontaine, directrice de la CIA, Yelena Belova et d'autres anciens agents forment une équipe de laissés-pour-compte. Ils doivent affronter Bob, un homme aux pouvoirs immenses : Sentry.",["Yelena Belova","Red Guardian","Winter Soldier","U.S. Agent","Le Fantôme (Ghost)","Taskmaster","Contessa Valentina","Sentry"],"1-0F 2-0A 3-0A 4-0A 6-0E 6-7M 7-0A 6-5M 3-6M"],
"Les 4 Fantastiques : Premiers pas":["Années 1960 (rétrofuturistes)","Matt Shakman","Sur une Terre rétrofuturiste, Reed Richards, Sue Storm, Johnny Storm et Ben Grimm protègent leur monde. Le Surfer d'argent annonce l'arrivée de Galactus, qui veut dévorer la planète et réclame l'enfant à naître de Reed et Sue.",["Mr Fantastique","La Femme invisible","La Torche humaine","La Chose","Franklin Richards","Silver Surfer","Galactus","H.E.R.B.I.E."],"0-1L 1-2F 0-3A 0-4F 1-4F 6-5M 6-4E 6-0E 2-5A 7-0A","828","Le film se passe sur la Terre-828, un univers distinct de celui du MCU."],
"Spider-Man : Brand New Day":["2028","Destin Daniel Cretton","Quatre ans après le sort de Doctor Strange, Peter Parker, oublié de tous, protège New York seul. Ses pouvoirs se mettent à muter alors qu'un télépathe s'attaque au Department of Damage Control.",["Spider-Man","MJ (Michelle Jones)","Jean Grey","Punisher","Hulk","Yelena Belova","Ned Leeds","Bill Metzger","Jean DeWolff","Le Scorpion"],"0-1L 0-2E 0-3A 0-4A 0-4E 0-5A 0-6A 1-6A 2-7E 0-7E 0-8A 0-9E 3-2E","","",["Tombstone","Tante May"]],
"Avengers : Doomsday":["?","Anthony et Joe Russo","Les univers s'entrechoquent et se détruisent : il n'en reste bientôt plus que trois. Pour empêcher la collision suivante, Reed Richards demande l'aide de Victor von Doom, souverain de la Latvérie.",["Docteur Fatalis","Thor","Loki","Falcon / Captain America","Mr Fantastique","La Femme invisible","Shuri","Namor","Yelena Belova","Professeur X","Magneto","Cyclope","Captain America","Peggy Carter","Ant-Man (Scott Lang)","Scarlet Witch"],"0-1E 0-2E 1-2F 0-4A 0-4E 4-5L 0-12E 12-13L 1-12A 0-13E 3-12A 5-7A 0-14E 0-15E 9-10A 9-11M 0-11E 0-3E 0-6E 0-8E","","",["La Torche humaine","La Chose","Franklin Richards","H.E.R.B.I.E.","Winter Soldier","U.S. Agent","Red Guardian","Sentry","Le Fantôme (Ghost)","Stature / Stinger","Shang-Chi","Hawkeye (Kate Bishop)","Ms. Marvel","Wolverine","Deadpool","Gambit","Le Fauve","Diablo (Kurt Wagner)","Mystique","Mobius M. Mobius","Odin","M'Baku","Joaquin Torres"]],
"Avengers : Secret Wars":["?","Anthony et Joe Russo","Clôture prévue de la Multiverse Saga.",[],"","","Film à venir : intrigue et distribution inconnues."],
"WandaVision":["2023","Jac Schaeffer (création), Matt Shakman (réalisation)","Wanda Maximoff et Vision vivent en couple dans la paisible ville de Westview, au rythme de sitcoms des années 1950 à 2000. Quelque chose cloche : Vision est mort, et la ville semble coupée du monde.",["Scarlet Witch","Vision","Agatha Harkness","Monica Rambeau","Jimmy Woo","Wiccan","Speed"],"0-1L 0-5F 0-6F 2-0E 3-0A 4-3A 1-5F 1-6F"],
"Falcon et le Soldat de l'Hiver":["2024","Malcolm Spellman (création), Kari Skogland (réalisation)","Six mois après Endgame, Sam Wilson hésite à porter le bouclier que Steve Rogers lui a confié. Le gouvernement désigne un nouveau Captain America, tandis qu'un mouvement, les Flag-Smashers, veut un monde sans frontières.",["Falcon / Captain America","Winter Soldier","U.S. Agent","Baron Zemo (Helmut)","Sharon Carter","Contessa Valentina","Karli Morgenthau","Isaiah Bradley"],"0-1A 2-0E 6-0E 3-1A 4-0A 5-2M 7-0M","","",["Joaquin Torres"]],
"Loki":["Hors du temps","Michael Waldron (création), Kate Herron (réalisation)","Le Loki de 2012, qui s'est enfui avec le Tesseract, est arrêté par le Tribunal des variations anachroniques (TVA). L'agent Mobius lui propose de traquer un autre variant de lui-même.",["Loki","Mobius M. Mobius","Sylvie","Ravonna Renslayer","Miss Minutes","Celui qui demeure","Hunter B-15"],"1-0A 0-2L 2-3E 3-1E 4-3A 2-5E 6-1A","Hors du temps (TVA)"],
"What If…?":["Multivers","A. C. Bradley (scénario), Bryan Andrews (réalisation)","Série d'animation où le Gardien observe des réalités dans lesquelles un événement du MCU a tourné autrement : Peggy Carter reçoit le sérum, T'Challa devient Star-Lord, les Avengers sont décimés par un virus zombie.",["Le Gardien","Captain Carter","Black Panther","Doctor Strange","Ultron","Thor","Gamora"],"0-1A 0-3A 4-0E 1-4E 2-1A 5-1A 6-4E","Multivers"],
"Hawkeye":["2024","Jonathan Igla (création)","À New York, quelques jours avant Noël, Clint Barton veut rentrer auprès des siens. La jeune archère Kate Bishop, qui a endossé par accident son ancien costume de Ronin, l'entraîne dans un règlement de comptes.",["Hawkeye","Hawkeye (Kate Bishop)","Echo","Yelena Belova","Le Caïd","Eleanor Bishop","Jack Duquesne"],"0-1M 2-0E 3-0E 4-2M 5-1F 6-1A 4-5E"],
"Moon Knight":["2025","Jeremy Slater (création), Mohamed Diab (réalisation)","Steven Grant, employé timide d'une boutique de musée à Londres, souffre de pertes de mémoire. Il découvre qu'il partage son corps avec Marc Spector, mercenaire et avatar du dieu lunaire Khonshu.",["Moon Knight","Khonshu","Layla El-Faouly","Arthur Harrow","Ammit"],"1-0M 2-0L 3-0E 3-4M 1-4E 2-3E"],
"Ms. Marvel":["2025","Bisha K. Ali (création)","Kamala Khan, adolescente de Jersey City fan des Avengers, voit un vieux bracelet de famille réveiller des pouvoirs. Elle doit concilier lycée, famille et héritage venu d'une autre dimension.",["Ms. Marvel","Bruno Carrelli","Kamran","Muneeba Khan","Captain Marvel"],"1-0A 2-0L 3-0F 4-0M","","",["Agent Cleary"]],
"I Am Groot":["2014","Kirsten Lepore (réalisation)","Courts métrages d'animation centrés sur les bêtises de Bébé Groot, entre les deux premiers films des Gardiens de la Galaxie.",["Groot","Rocket Raccoon"],"1-0A","","",["Le Gardien"]],
"She-Hulk : Avocate":["2025","Jessica Gao (création)","Jennifer Walters reçoit par accident le sang de son cousin Bruce Banner. Elle voudrait rester une avocate ordinaire, mais se retrouve à défendre des surhumains, sous sa forme verte.",["She-Hulk","Hulk","Wong","Abomination","Daredevil","Titania","Skaar"],"1-0F 1-0M 5-0E 2-0A 3-0A 4-0L 6-1F"],
"Werewolf by Night":["?","Michael Giacchino (réalisation)","Après la mort d'Ulysses Bloodstone, des chasseurs de monstres se réunissent dans son manoir pour se disputer une pierre puissante, au cours d'une chasse mortelle. L'un d'eux cache un secret.",["Le Loup-garou","Elsa Bloodstone","Man-Thing","Verussa Bloodstone"],"0-1A 0-2A 3-1E 3-0E"],
"Les Gardiens de la Galaxie : Joyeuses Fêtes":["2025","James Gunn (scénario et réalisation)","Pour remonter le moral de Peter Quill, privé de Gamora, Mantis et Drax partent sur Terre lui chercher un cadeau de Noël exceptionnel : l'acteur Kevin Bacon.",["Mantis","Drax le Destructeur","Star-Lord","Nebula","Rocket Raccoon","Groot","Cosmo","Kevin Bacon"],"0-2F 0-1A 1-2A 3-4A 0-7E 6-4A"],
"Secret Invasion":["2026","Kyle Bradstreet (création), Ali Selim (réalisation)","Nick Fury revient sur Terre : des Skrulls radicaux, menés par Gravik, se font passer pour des humains et veulent déclencher une guerre mondiale pour prendre la planète.",["Nick Fury","Talos","Gravik","G'iah","Maria Hill","War Machine","Sonya Falsworth"],"1-0A 2-0E 2-1E 1-3F 4-0A 2-4E 5-0E 6-0A","","",["Everett Ross"]],
"Loki, saison 2":["Hors du temps","Eric Martin (scénario principal), Justin Benson et Aaron Moorhead (réalisation)","La TVA est au bord de l'effondrement : le Métier à tisser temporel ne supporte plus les branches. Loki, qui glisse malgré lui dans le temps, cherche avec Mobius un moyen de le sauver.",["Loki","Mobius M. Mobius","Sylvie","O.B.","Victor Timely","Ravonna Renslayer","Miss Minutes","Hunter B-15"],"0-1A 0-2L 3-0A 4-5A 6-4L 2-4E 5-0E 7-0A","Hors du temps (TVA)"],
"What If…?, saison 2":["Multivers","A. C. Bradley (scénario), Bryan Andrews (réalisation)","De nouvelles variantes racontées par le Gardien, dont une enquête de Nebula dans le Corps Nova, des Avengers des années 1980 et une nouvelle héroïne mohawk, Kahhori.",["Le Gardien","Captain Carter","Nebula","Kahhori","Doctor Strange","Hela"],"0-1A 1-4E 1-3A 0-2A","Multivers","",["Star-Lord","Ego, la planète vivante","Howard Stark","Happy Hogan","Justin Hammer","Iron Man","Gamora","Valkyrie","Le Grand Maître","Black Widow","Winter Soldier","Captain America","Scarlet Witch","Nick Fury","Loki"]],
"Echo":["2025","Marion Dayre (scénario principal), Sydney Freeland (réalisation)","Après avoir tiré sur le Caïd, Maya Lopez fuit New York et retourne dans sa ville natale de l'Oklahoma, où elle doit affronter sa famille, son passé et son héritage choctaw.",["Echo","Le Caïd","Daredevil"],"1-0M 0-1E 2-0E"],
"X-Men '97":["1997","Beau DeMayo (création)","Suite directe du dessin animé des années 1990. Xavier disparu, les X-Men découvrent que Magneto hérite de l'école, tandis que la haine anti-mutants monte.",["Cyclope","Jean Grey","Wolverine","Tornade","Magneto","Malicia","Gambit","Jubilé","Le Fauve","Mister Sinistre","Professeur X","Bastion"],"0-1L 4-10A 5-6L 4-5L 9-0E 2-1L 11-10E 3-0A 8-7A","Univers de X-Men '97","",["Morph","Exodus","Valerie Cooper"]],
"Agatha All Along":["2026","Jac Schaeffer (création)","Libérée du sortilège de Wanda, mais privée de ses pouvoirs, Agatha Harkness forme un clan de fortune avec un adolescent mystérieux pour parcourir la légendaire Route des sorcières.",["Agatha Harkness","Wiccan","La Mort","Lilia Calderu","Jennifer Kale","Alice Wu-Gulliver"],"0-1M 2-0L 2-1E 3-0A 4-0A 5-0A"],
"What If…?, saison 3":["Multivers","A. C. Bradley et Matthew Chauncey (scénario), Bryan Andrews (réalisation)","Dernière saison de la série : de nouvelles réalités, dont des Avengers aux commandes de robots géants, puis un ultime affrontement autour du serment du Gardien.",["Le Gardien","Captain Carter","Kahhori","Falcon / Captain America","Red Guardian","Winter Soldier","Byrdie","Tornade","Ultron"],"0-1A 1-2A 3-4A 4-5A 6-1A 7-1A 8-1A","Multivers","",["Hulk","Monica Rambeau","Shang-Chi","Moon Knight","Agatha Harkness","Kingo","Howard Stark","Edwin Jarvis","Howard le canard","Nick Fury","Phil Coulson","Loki","Thanos","Ironheart","Okoye","Valkyrie","Wong","Hawkeye (Kate Bishop)","U.S. Agent","Xialing"]],
"Your Friendly Neighborhood Spider-Man":["Hors continuité","Jeff Trammell (création)","Dans une réalité différente, c'est Norman Osborn, et non Tony Stark, qui prend sous son aile le jeune Peter Parker au début de sa carrière.",["Spider-Man","Le Bouffon vert","Harry Osborn","Tante May","Doctor Strange","Daredevil","Nico Minoru","Tombstone","Le Scorpion","Docteur Octopus"],"1-0M 2-1F 0-2A 3-0F 4-0A 5-0E 6-0A 7-0A 8-0E 8-7E 9-1E","Univers alternatif","",["Le Caméléon","Le Rhino","Amadeus Cho","Iron Man"]],
"Daredevil: Born Again":["?","Dario Scardapane (scénario principal), Justin Benson et Aaron Moorhead (réalisation)","Matt Murdock a raccroché le costume de Daredevil après un drame. Wilson Fisk, devenu maire de New York, s'en prend aux justiciers, et les deux hommes ne peuvent longtemps s'ignorer.",["Daredevil","Le Caïd","Bullseye","Punisher","Foggy Nelson","Karen Page","White Tiger","Muse","Heather Glenn"],"0-1E 2-4E 2-0E 0-4A 0-5A 3-0A 0-6A 7-0E 8-0L","","",["White Tiger (Angela del Toro)"]],
"Ironheart":["2025","Chinaka Hodge (création)","Renvoyée du MIT, Riri Williams rentre à Chicago. Pour financer son armure, elle rejoint la bande de Parker Robbins, dont la cape cache une magie inquiétante.",["Ironheart","Parker Robbins","Natalie Washington","Ezekiel Stane","Méphisto","Zelma Stanton"],"1-0E 2-0A 3-0A 4-1M 4-0E 5-0A"],
"Eyes of Wakanda":["Antiquité au XIXe siècle","Todd Harris (création)","Anthologie animée : à travers les siècles, des agents du Wakanda parcourent le monde pour récupérer des objets en vibranium tombés entre de mauvaises mains.",["Noni","B'Kai"],"0-1M","","Rattachement de phase non confirmé ici.",["Killmonger"]],
"Marvel Zombies":["Univers alternatif","Bryan Andrews et Zeb Wells","Prolongement d'un épisode de What If…? : dans un monde ravagé par le virus zombie, Kamala Khan, Riri Williams et Kate Bishop cherchent un moyen de sauver ce qui reste de l'humanité.",["Ms. Marvel","Ironheart","Hawkeye (Kate Bishop)","Scarlet Witch","Blade","Shang-Chi","Yelena Belova","Red Guardian"],"0-1A 0-2A 3-0E 4-0A 6-7F 5-0A","Multivers","",["Thor","Hulk","Thanos","Namor","Spider-Man","Baron Zemo (Helmut)","U.S. Agent","Melina Vostokoff","Okoye","Valkyrie","Katy","Jimmy Woo","Captain Marvel","Ikaris","Black Panther","Rocket Raccoon","Groot","Ant-Man (Scott Lang)","Captain America","Hawkeye","Le Fantôme (Ghost)","Abomination"]],
"Wonder Man":["?","Destin Daniel Cretton et Andrew Guest (création)","Simon Williams, comédien qui cache ses pouvoirs, tente de décrocher le rôle-titre du remake d'un film de super-héros. Il se lie avec Trevor Slattery, le faux Mandarin, acteur en quête de rédemption.",["Wonder Man","Trevor Slattery","Von Kovak","Agent Cleary","Le Faucheur"],"1-0M 2-0A 3-1E 3-0E 4-0F","","",["Doorman"]],
"Daredevil: Born Again, saison 2":["?","Dario Scardapane (scénario principal)","Alors que le maire Fisk impose sa loi avec sa brigade anti-justiciers, Matt Murdock mène la riposte depuis la clandestinité, avec d'anciens et de nouveaux alliés.",["Daredevil","Le Caïd","Karen Page","Bullseye","Jessica Jones","Heather Glenn","Vanessa Fisk","BB Urich","Daniel Blake","Buck Cashman","Mr. Charles","White Tiger (Angela del Toro)"],"0-1E 0-2L 3-0E 4-0A 5-2E 1-6L 9-1A 10-1E 7-1E 8-7A 9-8E 11-0A 6-3E","","",["Jack Duquesne","Luke Cage","Foggy Nelson","Muse"]],
"The Punisher : One Last Kill":["?","Reinaldo Marcus Green (réalisation), coécrit avec Jon Bernthal","Frank Castle cherche un sens à sa vie au-delà de la vengeance, quand une menace inattendue le ramène au combat.",["Punisher","Ma Gnucci","Karen Page","Curtis Hoyle"],"1-0E 2-0A 3-0A","","",[]],
"X-Men '97, saison 2":["1997","Marvel Animation","Les X-Men, dispersés à différentes époques à la fin de la première saison, cherchent à se retrouver, tandis que ceux restés au présent doivent continuer à protéger les mutants.",["Cyclope","Jean Grey","Wolverine","Tornade","Magneto","Malicia","Professeur X","Apocalypse","Cable","Gambit","Diablo (Kurt Wagner)","Le Fauve","Jubilé","Polaris","Forge","Bishop"],"0-1L 0-8F 1-8F 8-7E 4-6A 7-4E 5-9L 10-5F 7-9E 13-4F 15-14A 12-8A 11-6A 2-0A 3-6A","Univers de X-Men '97","",["Morph","Sunspot","Psylocke","Angel / Archangel","Havok","Multiple Man","Strong Guy","Wolfsbane","Valerie Cooper","Rama-Tut","Kang le Conquérant","Dents-de-sabre","Lady Deathstrike","Maverick","Professeur Cornelius","Omega Red","Danger","Exodus","Colossus","Candra","Mystique","Emma Frost","Captain America","Black Widow"]],
"VisionQuest":["?","Terry Matalas (scénario principal)","Après WandaVision, la Vision blanche part en quête de son identité, confrontée à son passé et à son créateur Ultron.",["Vision","Ultron","Speed","Paladin","Jocasta","Virgil Horton","Lisa Molinari","Torche humaine (Jim Hammond)"],"0-2F 1-0E 3-0E 4-1L 4-0E 5-0E 5-4E 6-2A 7-0A","","",["Wiccan","Scarlet Witch"]],
"X-Men":["","Bryan Singer","Alors qu'un sénateur réclame le fichage des mutants, Logan et la jeune Rogue trouvent refuge à l'école du professeur Xavier. Magneto, ancien ami de Xavier, prépare de son côté une riposte.",["Wolverine","Malicia","Professeur X","Magneto","Cyclope","Jean Grey","Tornade","Mystique","Dents-de-sabre","Le Crapaud","Robert Kelly"],"0-1A 2-0M 2-4M 4-5L 0-5L 2-3E 3-7M 3-8M 8-0E 9-6E 3-10E 3-1E 2-6M 7-0E","10005","",["Iceberg"]],
"X-Men 2":["","Bryan Singer","Après l'attaque d'un mutant contre le président des États-Unis, le colonel William Stryker obtient carte blanche contre l'école de Xavier. Les X-Men doivent s'allier à Magneto.",["Wolverine","Jean Grey","Professeur X","Magneto","Mystique","Cyclope","Tornade","Malicia","Iceberg","Pyro","Diablo (Kurt Wagner)","William Stryker","Lady Deathstrike"],"11-2E 11-0E 11-12M 3-2A 3-9M 3-4A 0-12E 5-1L 0-1L 7-8L 6-10A 0-7A 2-5M","10005","",["Colossus"]],
"X-Men : L'Affrontement final":["","Brett Ratner","Un laboratoire annonce un « remède » capable de supprimer la mutation. Magneto lève une armée tandis que Jean Grey revient, transformée par une force qu'elle ne maîtrise pas.",["Wolverine","Jean Grey","Magneto","Professeur X","Tornade","Le Fauve","Malicia","Iceberg","Pyro","Kitty Pryde","Angel / Archangel","Le Fléau","Callisto"],"0-1L 3-1M 2-1A 2-8M 2-12A 2-11A 7-8E 9-11E 5-2E 6-7L 4-12E 0-2E 3-4M","10005","",["Cyclope","Colossus","Mystique","Multiple Man","Moira MacTaggert","Kavita Rao"]],
"X-Men Origins: Wolverine":["1845 – 1979","Gavin Hood","Du Canada du XIXe siècle aux guerres du XXe, James Howlett et son demi-frère Victor Creed traversent l'histoire, jusqu'à leur recrutement par le major Stryker.",["Wolverine","Dents-de-sabre","William Stryker","Silver Fox","Gambit","Deadpool","Le Colosse (Blob)","Maverick"],"0-1F 0-3L 2-0M 2-1M 0-4A 0-7E 0-5E 1-0E 0-2E 0-6A 2-5M","10005","",["Cyclope","Professeur X","Emma Frost"]],
"X-Men : Le Commencement":["1962","Matthew Vaughn","En pleine guerre froide, le jeune télépathe Charles Xavier rencontre Erik Lehnsherr, qui traque l'ancien officier nazi responsable de la mort de sa mère. Ensemble, ils recrutent les premiers X-Men.",["Professeur X","Magneto","Mystique","Le Fauve","Sebastian Shaw","Emma Frost","Moira MacTaggert","Havok","Banshee","Azazel","Darwin","Angel Salvadore"],"0-1A 0-2F 4-1E 4-5M 0-6L 0-7M 0-8M 3-2L 4-10E 4-9M 1-11A 1-2M","10005",""],
"Wolverine : Le Combat de l'Immortel":["","James Mangold","Retiré dans le Yukon et hanté par la mort de Jean Grey, Logan est appelé au Japon par un homme qu'il a sauvé à Nagasaki et qui lui propose de le délivrer de son immortalité.",["Wolverine","Mariko Yashida","Yukio","Shingen Yashida","Viper / Madame Hydra","Silver Samurai","Jean Grey"],"0-1L 0-2A 3-1F 3-0E 4-0E 5-0E 0-6L 5-3F 2-4E 1-5E","10005","",["Magneto","Professeur X"]],
"X-Men : Days of Future Past":["1973 et 2023","Bryan Singer","Dans un futur où les Sentinelles exterminent les mutants, l'esprit de Logan est renvoyé en 1973 pour empêcher l'assassinat qui a tout déclenché.",["Wolverine","Professeur X","Magneto","Mystique","Le Fauve","Bolivar Trask","Kitty Pryde","Vif-Argent","Tornade","Bishop","William Stryker"],"6-0A 0-1M 1-3F 1-2E 3-5E 2-3E 7-2A 4-1A 10-0E 2-0E 6-9A 8-0A","10005","",["Colossus","Iceberg","Blink","Warpath","Sunspot","Malicia","Cyclope","Jean Grey"]],
"Deadpool":["","Tim Miller","Atteint d'un cancer, l'ancien militaire Wade Wilson accepte un traitement qui le rend presque impossible à tuer mais le défigure. Sous le nom de Deadpool, il traque l'homme responsable.",["Deadpool","Vanessa","Ajax","Angel Dust","Colossus","Negasonic Teenage Warhead","Weasel","Blind Al"],"0-1L 0-2E 2-3M 4-5M 4-0A 0-6A 0-7A 2-1E 4-3E 5-0A","10005",""],
"X-Men : Apocalypse":["1983","Bryan Singer","Réveillé après des millénaires, le premier mutant connu, En Sabah Nur, recrute quatre cavaliers pour détruire le monde et le refaire. Xavier doit former une nouvelle génération de X-Men.",["Apocalypse","Professeur X","Magneto","Mystique","Le Fauve","Jean Grey","Cyclope","Diablo (Kurt Wagner)","Tornade","Psylocke","Angel / Archangel","Vif-Argent","Moira MacTaggert"],"0-2M 0-8M 0-9M 0-10M 0-1E 1-5M 1-6M 6-5L 2-11F 1-12L 3-7A 4-1A 5-0E","10005","",["Havok","Jubilé","William Stryker","Wolverine","Caliban"]],
"Logan":["2029","James Mangold","En 2029, les mutants ont presque disparu. Vieillissant, Logan veille en secret sur Charles Xavier malade, quand on lui confie une petite fille aux griffes semblables aux siennes.",["Wolverine","X-23","Professeur X","Caliban","Donald Pierce","Rictor","Zander Rice"],"0-1F 0-2A 0-3A 4-0E 6-4M 6-0E 1-5A 2-1M 4-3E 6-1E","10005",""],
"Deadpool 2":["","David Leitch","Après un deuil, Deadpool prend sous sa protection un jeune mutant violent que Cable, un soldat venu du futur, est venu abattre.",["Deadpool","Cable","Domino","Vanessa","Firefist","Colossus","Le Fléau","Negasonic Teenage Warhead","Yukio"],"0-3L 1-4E 0-4A 0-2A 0-1E 1-0A 6-4A 5-6E 7-8L 5-0A 5-7M","10005","",["Shatterstar","Weasel","Blind Al","Black Tom Cassidy"]],
"X-Men : Dark Phoenix":["1992","Simon Kinberg","Lors d'un sauvetage dans l'espace, Jean Grey absorbe une force cosmique qui décuple ses pouvoirs et fait ressurgir un passé que Xavier lui avait caché.",["Jean Grey","Professeur X","Magneto","Mystique","Le Fauve","Cyclope","Tornade","Diablo (Kurt Wagner)","Vif-Argent","Vuk"],"1-0M 5-0L 0-3E 2-0E 4-3L 4-2A 9-0E 1-2E 1-3F 6-1A 7-5A 8-1A","10005",""],
"Les Nouveaux Mutants":["","Josh Boone","Cinq adolescents aux pouvoirs dangereux sont retenus dans un hôpital isolé par la docteure Reyes. Des visions de leurs pires souvenirs se mettent à prendre corps.",["Mirage","Magik","Wolfsbane","Cannonball","Sunspot","Cecilia Reyes"],"0-2L 1-0E 5-0E 5-3M 5-4M 2-5E 1-3A 4-2A 1-0A","10005",""],
"Les 4 Fantastiques (2005)":["","Tim Story","Exposés à un nuage cosmique dans la station spatiale de Victor von Fatalis, quatre astronautes en reviennent dotés de pouvoirs. Leur hôte aussi a changé.",["Mr Fantastique","La Femme invisible","La Torche humaine","La Chose","Docteur Fatalis","Alicia Masters"],"0-1L 1-2F 0-3A 4-0E 3-5L 4-3E 2-3A 4-1L 4-2E 0-2A","ffox",""],
"Les 4 Fantastiques et le Surfer d'Argent":["","Tim Story","Au moment du mariage de Reed et Sue, un être argenté sur une planche traverse le ciel et creuse d'immenses cratères. Il annonce une menace bien plus grande.",["Mr Fantastique","La Femme invisible","La Torche humaine","La Chose","Silver Surfer","Galactus","Docteur Fatalis","Alicia Masters"],"0-1L 1-2F 0-3A 5-4M 4-1A 6-4E 6-1E 3-7L 2-6E 4-5E 2-4A","ffox","",["Nova (Frankie Raye)"]],
"Les 4 Fantastiques (2015)":["","Josh Trank","Le jeune génie Reed Richards met au point une porte vers une autre dimension. Une expédition non autorisée tourne mal et transforme ses participants.",["Mr Fantastique","La Femme invisible","La Torche humaine","La Chose","Docteur Fatalis","Franklin Storm"],"0-3A 5-1F 5-2F 5-0M 5-4M 1-2F 4-0E 4-5E 0-1L 4-3E","ff2015",""],
"Daredevil":["","Mark Steven Johnson","Aveugle depuis l'enfance mais doté de sens hors normes, l'avocat Matt Murdock devient la nuit le justicier de Hell's Kitchen et s'oppose au mystérieux Caïd.",["Daredevil","Elektra","Le Caïd","Bullseye","Foggy Nelson","Karen Page","Ben Urich","Jack Murdock"],"0-1L 0-2E 2-3M 3-1E 3-0E 0-4A 0-5A 7-0F 2-7E 6-0A 1-0E","dfox",""],
"Elektra":["","Rob Bowman","Ramenée à la vie par le maître aveugle Stick, Elektra est devenue tueuse à gages. Son nouveau contrat désigne un père et sa fille.",["Elektra","Stick","Typhoid Mary","Kirigi"],"1-0M 3-0E 3-2M 2-0E 1-3E","dfox",""],
"Spider-Man":["","Sam Raimi","Mordu par une araignée génétiquement modifiée, le lycéen Peter Parker se découvre des pouvoirs. Un drame familial lui apprend ce qu'ils exigent de lui.",["Spider-Man","Mary Jane Watson","Le Bouffon vert","Harry Osborn","Oncle Ben","Tante May","J. Jonah Jameson"],"4-0M 5-0F 0-1L 3-0A 3-1L 2-3F 2-0E 6-0E 2-1E 2-5E 4-5F","raimi","",["Robbie Robertson"]],
"Spider-Man 2":["","Sam Raimi","Épuisé par sa double vie, Peter Parker voit ses pouvoirs vaciller au moment où un savant qu'il admire, greffé de tentacules mécaniques, devient le Docteur Octopus.",["Spider-Man","Mary Jane Watson","Docteur Octopus","Harry Osborn","Tante May","J. Jonah Jameson"],"0-1L 3-0A 2-0M 2-0E 4-0F 3-0E 5-0E 2-1E 3-2A","raimi","",["Robbie Robertson","John Jameson"]],
"Spider-Man 3":["","Sam Raimi","Au sommet de sa popularité, Peter voit un symbiote extraterrestre noircir son costume et son caractère, tandis qu'un évadé devient l'Homme-sable.",["Spider-Man","Mary Jane Watson","Harry Osborn","L'Homme-sable","Venom","Gwen Stacy","Tante May","J. Jonah Jameson","George Stacy"],"0-1L 2-0E 2-1L 3-0E 4-0E 4-3A 8-5F 0-5A 6-0F 7-4E 4-2E 2-0A","raimi","",["Robbie Robertson"]],
"The Amazing Spider-Man":["","Marc Webb","En cherchant à comprendre la disparition de ses parents, Peter Parker est mordu par une araignée d'Oscorp et croise la route du docteur Connors.",["Spider-Man","Gwen Stacy","Le Lézard","George Stacy","Oncle Ben","Tante May","Flash Thompson / Agent Venom"],"0-1L 3-1F 2-0E 3-0E 4-0M 5-0F 6-0E 2-3E 4-5F","webb",""],
"The Amazing Spider-Man : Le Destin d'un héros":["","Marc Webb","Partagé entre son amour pour Gwen et la promesse faite à son père, Peter affronte Electro et voit revenir son ami d'enfance Harry Osborn, gravement malade.",["Spider-Man","Gwen Stacy","Electro","Harry Osborn","Le Rhino","Tante May"],"0-1L 3-0A 3-0E 2-0E 3-2A 4-0E 5-0F 3-1E 1-2E","webb","",["Le Bouffon vert","La Chatte noire","Alistair Smythe"]],
"Venom":["","Ruben Fleischer","Le journaliste Eddie Brock enquête sur les expériences de la Life Foundation et se retrouve habité par un symbiote extraterrestre.",["Venom","Anne Weying","Riot","Carnage"],"0-1L 2-0E 0-3E 1-0A","ssu","",["John Jameson"]],
"Venom : Let There Be Carnage":["","Andy Serkis","Entre Eddie Brock et Venom, la cohabitation tourne mal quand le tueur en série Cletus Kasady reçoit à son tour un symbiote, rouge et plus violent.",["Venom","Carnage","Shriek","Anne Weying","Toxine (Patrick Mulligan)"],"0-1E 1-2L 3-0A 4-2E 4-0E 2-1E 1-3E","ssu","",["J. Jonah Jameson"]],
"Morbius":["","Daniel Espinosa","Pour vaincre une maladie du sang, le docteur Michael Morbius croise son ADN avec celui de chauves-souris vampires. Le remède fait de lui un prédateur.",["Morbius","Milo","Martine Bancroft","Simon Stroud","Le Vautour"],"0-1F 0-2L 0-1E 1-2E 3-0E 4-0A","ssu",""],
"Madame Web":["2003","S. J. Clarkson","Après une expérience de mort imminente, l'ambulancière Cassandra Webb voit l'avenir et doit protéger trois adolescentes traquées par un homme aux pouvoirs d'araignée.",["Madame Web","Julia Carpenter","Araña / Spider-Girl","Mattie Franklin","Ezekiel Sims","Oncle Ben","Mary Parker"],"0-1M 0-2M 0-3M 4-0E 4-1E 4-2E 4-3E 5-0A 5-6F","ssu",""],
"Venom: The Last Dance":["","Kelly Marcel","En fuite, Eddie Brock et Venom sont pourchassés par l'armée et par des créatures envoyées par Knull, le créateur des symbiotes.",["Venom","Knull","Toxine (Patrick Mulligan)","Rex Strickland"],"1-0E 3-0E 3-2E 2-0A 3-1E","ssu",""],
"Kraven the Hunter":["","J. C. Chandor","Fils d'un chef de la pègre russe, Sergueï Kravinoff reçoit d'un sérum des capacités animales et devient un chasseur de criminels.",["Kraven le chasseur","Le Caméléon","Calypso","Le Rhino","Foreigner"],"0-1F 0-2A 3-0E 3-1E 3-4M 4-0E 2-4E","ssu",""],
"Spider-Man : New Generation":["","Bob Persichetti, Peter Ramsey, Rodney Rothman","À Brooklyn, l'adolescent Miles Morales est mordu par une araignée au moment où la machine du Caïd ouvre la porte à des Spider-Héros d'autres univers.",["Miles Morales","Spider-Man","Spider-Gwen / Ghost-Spider","Le Caïd","Docteur Octopus","Prowler","Jefferson Davis","Rio Morales","Spider-Man Noir","SP//dr (Peni Parker)","Spider-Ham","Tante May"],"1-0M 6-0F 7-0F 5-0F 3-0E 3-5E 3-4M 4-1E 0-2L 8-0A 9-0A 10-0A 11-0A","sv","",["Mary Jane Watson","Le Bouffon vert","Tombstone","Le Scorpion","Spider-Man 2099"]],
"Spider-Man : Across the Spider-Verse":["","Joaquim Dos Santos, Kemp Powers, Justin K. Thompson","Miles retrouve Gwen et découvre une société de Spider-Héros chargée de protéger le multivers, dont il ne partage pas la vision du destin.",["Miles Morales","Spider-Gwen / Ghost-Spider","Spider-Man 2099","Spider-Woman","Spider-Punk","Spider-Man","La Tache","Jefferson Davis","Rio Morales","Pavitr Prabhakar","George Stacy","Prowler"],"0-1L 7-0F 8-0F 6-0E 2-0E 2-1M 3-1M 4-0A 5-0A 9-0A 10-1F 11-0F 6-7E","sv","",["Le Vautour","Mayday Parker (Spider-Girl)","Spider-Man Noir","SP//dr (Peni Parker)","Spider-Ham","Le Lézard"]],
"Spider-Man : Beyond the Spider-Verse":["","Bob Persichetti, Justin K. Thompson","Suite directe d'Across the Spider-Verse : prisonnier et traqué dans un autre univers, Miles cherche à rentrer pour sauver sa famille.",["Miles Morales","Spider-Gwen / Ghost-Spider","Spider-Man 2099","La Tache","Prowler","Jefferson Davis","Rio Morales"],"0-1L 5-0F 6-0F 3-0E 2-0E 4-0E 3-5E","sv","Film pas encore sorti (annoncé pour juin 2027) : la distribution et le récit peuvent changer.",["Spider-Man","Pavitr Prabhakar","Spider-Punk","Spider-Man Noir","SP//dr (Peni Parker)","Spider-Ham","Le Caïd"]],
"Ghost Rider":["","Mark Steven Johnson","Pour sauver son père, le cascadeur Johnny Blaze a vendu son âme à Méphisto. Des années plus tard, celui-ci vient réclamer son chasseur de primes.",["Ghost Rider (Johnny Blaze)","Méphisto","Roxanne Simpson","Blackheart","Carter Slade"],"0-2L 1-0E 1-3F 3-0E 4-0M 3-2E 1-3E","grfilms",""],
"Ghost Rider : L'Esprit de vengeance":["","Mark Neveldine, Brian Taylor","Caché en Europe de l'Est, Johnny Blaze se voit promettre la fin de sa malédiction s'il protège un garçon convoité par le Diable.",["Ghost Rider (Johnny Blaze)","Méphisto","Danny Ketch","Blackout"],"0-2A 1-2F 1-0E 1-3M 3-0E 3-2E","grfilms",""],
"Le Consultant":["","Eric Pearson (scénario), Leythum (réalisation)","Le Conseil de sécurité mondiale veut faire libérer un prisonnier encombrant pour l'intégrer à l'équipe de héros. Les agents Coulson et Sitwell cherchent comment faire échouer la demande.",["Phil Coulson","Jasper Sitwell","Iron Man","Red Hulk","Abomination"],"0-1A 0-2A 2-3E 3-4E"],
"Une drôle d’histoire sur la route du marteau de Thor":["","Eric Pearson (scénario), Leythum (réalisation)","En route vers le Nouveau-Mexique, l'agent Coulson s'arrête dans une station-service quand deux braqueurs y font irruption.",["Phil Coulson"],""],
"Article 47":["","Eric Pearson (scénario), Louis D’Esposito (réalisation)","Après la bataille de New York, un couple sans le sou met la main sur une arme abandonnée par les envahisseurs. Le S.H.I.E.L.D. part la récupérer.",["Jasper Sitwell"],""],
"Agent Carter (court métrage)":["1946","Eric Pearson (scénario), Louis D’Esposito (réalisation)","Un an après la disparition de Steve Rogers, Peggy Carter est cantonnée à des tâches de bureau à la Réserve scientifique stratégique. Une alerte arrive alors qu'elle est seule.",["Peggy Carter","John Flynn","Howard Stark","Dum Dum Dugan","Captain America"],"1-0E 2-0A 2-3A 0-4L"],
"Longue vie au roi":["","Drew Pearce (scénario et réalisation)","En prison, Trevor Slattery, l'acteur qui a prêté son visage au Mandarin, coule des jours heureux et se confie à un réalisateur de documentaires.",["Trevor Slattery","Jackson Norriss","Justin Hammer"],"1-0E"],
"Daredevil, saison 1":["?","Drew Goddard (création), Steven S. DeKnight (responsable de la série)","Avocat aveugle le jour, Matt Murdock met la nuit ses sens hors du commun au service de Hell's Kitchen. Un homme d'affaires invisible, Wilson Fisk, est en train de s'approprier le quartier.",["Daredevil","Karen Page","Foggy Nelson","Le Caïd","Vanessa Fisk","James Wesley","Ben Urich","Claire Temple","Stick","Le Hibou","Madame Gao","Nobu Yoshioka"],"0-1A 0-2A 0-7L 0-3E 8-0M 3-4L 5-3A 1-5E 1-6A 3-6E 3-9E 10-3A 11-3A 0-11E"],
"Daredevil, saison 2":["?","Douglas Petrie et Marco Ramirez (responsables de la série)","Un tireur méthodique massacre les gangs de Hell's Kitchen. Au même moment, un amour de jeunesse de Matt, Elektra, refait surface.",["Daredevil","Punisher","Elektra","Karen Page","Foggy Nelson","Stick","Le Caïd","Claire Temple","Nobu Yoshioka","Madame Gao"],"0-1E 0-2L 0-3L 0-4A 5-0M 5-2M 3-1A 6-1E 8-0E 8-2E 0-7A"],
"Daredevil, saison 3":["?","Erik Oleson (responsable de la série)","Laissé pour mort, Matt Murdock reparaît brisé. Wilson Fisk, lui, négocie avec le FBI pour sortir de prison.",["Daredevil","Le Caïd","Bullseye","Karen Page","Foggy Nelson","Sœur Maggie","Ray Nadeem","Vanessa Fisk"],"0-1E 2-1A 0-2E 0-3A 0-4A 5-0F 6-0A 2-6E 1-7L"],
"Jessica Jones, saison 1":["?","Melissa Rosenberg (création)","Détective privée à la force surhumaine, Jessica Jones noie ses souvenirs dans l'alcool. Une nouvelle affaire lui apprend que l'homme qui l'avait mise sous son emprise est de retour.",["Jessica Jones","L'Homme pourpre","Luke Cage","Hellcat","Jeri Hogarth","Malcolm Ducasse","Hope Shlottman","Nuke","Claire Temple"],"0-1E 0-2L 0-3F 4-0A 5-0A 0-6A 1-6E 3-7L 7-0E 8-2A 1-2E"],
"Jessica Jones, saison 2":["?","Melissa Rosenberg (responsable de la série)","Devenue célèbre depuis la mort de Kilgrave, Jessica est poussée par Trish à enquêter sur IGH, le laboratoire lié à l'origine de ses pouvoirs.",["Jessica Jones","Alisa Jones","Hellcat","Karl Malus","Jeri Hogarth","Malcolm Ducasse","Pryce Cheng","Dorothy Walker"],"1-0F 0-2F 3-1L 2-1E 6-1E 4-0A 5-0A 7-2F 2-5L"],
"Jessica Jones, saison 3":["?","Melissa Rosenberg et Scott Reynolds (responsables de la série)","Jessica reprend son métier quand elle est attaquée par un tueur brillant et méthodique. Trish, de son côté, joue les justicières masquées.",["Jessica Jones","Hellcat","Foolkiller (Gregory Sallinger)","Erik Gelden","Jeri Hogarth","Malcolm Ducasse","Dorothy Walker","Luke Cage"],"0-1E 0-2E 1-2E 0-3L 3-1A 2-6E 4-0A 5-0A 7-0A"],
"Luke Cage, saison 1":["?","Cheo Hodari Coker (création)","Ancien détenu à la peau impénétrable, Luke Cage se fait discret à Harlem. La violence du caïd Cottonmouth l'oblige à sortir de l'ombre.",["Luke Cage","Cottonmouth","Mariah Dillard","Diamondback (Willis Stryker)","Shades","Misty Knight","Claire Temple"],"0-1E 0-2E 0-3E 3-0F 4-3A 1-2F 2-1E 0-5A 6-0L 4-2A"],
"Luke Cage, saison 2":["?","Cheo Hodari Coker (responsable de la série)","Devenu la célébrité de Harlem, Luke voit arriver Bushmaster, un adversaire venu de Jamaïque qui a des comptes à régler avec la famille de Mariah.",["Luke Cage","Bushmaster","Mariah Dillard","Nightshade","Shades","Misty Knight","Claire Temple","Iron Fist","Colleen Wing"],"0-1E 1-2E 2-3F 3-2E 4-2L 5-0A 6-0L 7-0A 8-5A 3-1A"],
"Iron Fist, saison 1":["?","Scott Buck (responsable de la série)","Disparu depuis quinze ans et tenu pour mort, Danny Rand revient à New York. Il veut reprendre sa place dans l'entreprise familiale et dit avoir été formé à K'un-Lun.",["Iron Fist","Colleen Wing","Ward Meachum","Joy Meachum","Harold Meachum","Madame Gao","Bakuto","Serpent d’acier (Davos)","Claire Temple","Jeri Hogarth"],"0-1L 4-0E 4-2F 4-3F 2-3F 5-4E 5-0E 6-1M 0-6E 7-0A 8-0A 9-0A"],
"Iron Fist, saison 2":["?","M. Raven Metzner (responsable de la série)","Danny protège Chinatown d'une guerre des triades. Davos, qui juge avoir été dépossédé du Poing de fer, prépare sa revanche.",["Iron Fist","Colleen Wing","Serpent d’acier (Davos)","Typhoid Mary","Misty Knight","Ward Meachum","Joy Meachum"],"0-1L 2-0E 6-2A 3-2A 4-1A 5-0A 5-6F 1-2E"],
"The Defenders":["?","Douglas Petrie et Marco Ramirez (création)","Daredevil, Jessica Jones, Luke Cage et Iron Fist suivent des pistes différentes qui mènent toutes à la Main, dont les chefs préparent une opération sous New York.",["Daredevil","Jessica Jones","Luke Cage","Iron Fist","Elektra","Alexandra Reid","Madame Gao","Bakuto","Sowande","Murakami","Stick","Misty Knight","Colleen Wing"],"0-1A 0-2A 0-3A 0-4L 1-2L 2-3A 5-4M 4-5E 6-5A 10-0M 4-10E 11-2A 12-3L 12-7E 8-2E 9-0E","","",["Foggy Nelson","Claire Temple"]],
"The Punisher, saison 1":["?","Steve Lightfoot (création)","Frank Castle pense avoir éliminé les assassins de sa famille. Un inconnu qui se fait appeler Micro lui apprend que l'affaire remonte bien plus haut.",["Punisher","Microchip","Karen Page","Dinah Madani","Jigsaw","Curtis Hoyle","William Rawlins","Lewis Wilson"],"0-1A 0-2A 3-0A 4-0E 5-0A 6-0E 6-4A 7-2E 3-4L"],
"The Punisher, saison 2":["?","Steve Lightfoot (responsable de la série)","Sur les routes sous un faux nom, Frank Castle vient au secours d'une adolescente traquée. À New York, Billy Russo se réveille amnésique.",["Punisher","Amy Bendix","John Pilgrim","Jigsaw","Krista Dumont","Dinah Madani","Curtis Hoyle","Karen Page"],"0-1M 2-1E 0-2E 3-0E 4-3L 5-4E 0-5A 6-0A 7-0A"],
"Les Agents du S.H.I.E.L.D., saison 1":["","Joss Whedon, Jed Whedon et Maurissa Tancharoen (création)","Laissé pour mort à New York, l'agent Coulson reparaît et forme une petite équipe qui sillonne le monde à la poursuite de phénomènes inexpliqués. Une organisation, Centipede, fabrique des soldats augmentés.",["Phil Coulson","Quake","Melinda May","Grant Ward","Leo Fitz","Jemma Simmons","Deathlok","John Garrett","Raina","Antoine Triplett","Victoria Hand","Ian Quinn","Nick Fury","Maria Hill"],"0-1M 0-2A 0-3A 2-3L 4-5A 7-3M 7-0E 8-7A 7-6E 11-1E 9-0A 10-0A 12-0A 13-0A","","",["Sif","Jasper Sitwell","Blizzard"]],
"Les Agents du S.H.I.E.L.D., saison 2":["","Joss Whedon, Jed Whedon et Maurissa Tancharoen (création)","Directeur d'un S.H.I.E.L.D. réduit à la clandestinité, Coulson affronte Hydra pour un étrange objet venu d'ailleurs, lié au passé de Skye.",["Quake","Phil Coulson","Melinda May","Grant Ward","Mack","Mockingbird","Lance Hunter","Daniel Whitehall","Mister Hyde","Jiaying","Raina","Gordon","Lincoln Campbell","Glenn Talbot","Leo Fitz","Jemma Simmons"],"8-0F 9-0F 8-9L 7-9E 1-7E 1-0M 6-5L 5-1A 4-1A 11-9A 12-0L 3-0E 13-1E 14-15L 10-0E","","",["Antoine Triplett","Peggy Carter","Dum Dum Dugan","Sif","L'Homme absorbant","Maria Hill","Blizzard"]],
"Les Agents du S.H.I.E.L.D., saison 3":["","Joss Whedon, Jed Whedon et Maurissa Tancharoen (création)","Des Inhumains apparaissent partout dans le monde. Daisy veut les réunir en équipe, pendant qu'une entité ancienne liée à Hydra prépare son retour.",["Quake","Phil Coulson","Hive","Grant Ward","Leo Fitz","Jemma Simmons","Melinda May","Lincoln Campbell","Yo-Yo Rodriguez","Lash","Gideon Malick","Holden Radcliffe","Mockingbird","Lance Hunter","Mack"],"0-7L 1-3E 2-3E 2-0E 4-5L 1-0M 10-2A 9-0E 8-14L 11-2A 12-13L 1-10E 6-9L 8-0A","","",["Glenn Talbot","L'Homme absorbant"]],
"Les Agents du S.H.I.E.L.D., saison 4":["","Joss Whedon, Jed Whedon et Maurissa Tancharoen (création)","Un justicier au crâne enflammé écume Los Angeles, un livre maudit attise les convoitises et les androïdes du docteur Radcliffe prennent leur indépendance.",["Phil Coulson","Quake","Ghost Rider (Robbie Reyes)","Aida","Holden Radcliffe","Leo Fitz","Jemma Simmons","Jeffrey Mace","Melinda May","Anton Ivanov","Mack","Yo-Yo Rodriguez","Glenn Talbot","Grant Ward","Antoine Triplett"],"1-2A 4-3M 3-5L 5-6L 7-0A 9-0E 10-11L 8-0L 3-0E 13-1A 12-7A 4-9A 14-1A"],
"Les Agents du S.H.I.E.L.D., saison 5":["","Joss Whedon, Jed Whedon et Maurissa Tancharoen (création)","L'équipe se réveille dans une station spatiale, au milieu des restes d'une humanité réduite en esclavage par les Kree. La Terre aurait été brisée.",["Quake","Phil Coulson","Melinda May","Leo Fitz","Jemma Simmons","Mack","Yo-Yo Rodriguez","Deke Shaw","Enoch","Kasius","Glenn Talbot","Générale Hale","Ruby Hale","L'Homme absorbant"],"1-2L 3-4L 5-6L 9-0E 8-3A 7-0A 11-12F 11-1E 10-0E 12-6E 13-10A","","",["Lance Hunter","Deathlok","Anton Ivanov"]],
"Les Agents du S.H.I.E.L.D., saison 6":["","Joss Whedon, Jed Whedon et Maurissa Tancharoen (création)","Un an après la disparition de Coulson, le S.H.I.E.L.D. dirigé par Mack voit débarquer un chef de mercenaires qui a exactement son visage.",["Quake","Mack","Melinda May","Leo Fitz","Jemma Simmons","Yo-Yo Rodriguez","Deke Shaw","Enoch","Izel"],"1-5L 3-4L 8-2E 8-1E 7-3A 6-0A 2-0M 7-4A","","",["Phil Coulson"]],
"Les Agents du S.H.I.E.L.D., saison 7":["","Joss Whedon, Jed Whedon et Maurissa Tancharoen (création)","Les Chronicoms veulent effacer le S.H.I.E.L.D. de l'histoire. L'équipe les poursuit d'époque en époque, des années 1930 aux années 1980.",["Quake","Phil Coulson","Melinda May","Mack","Yo-Yo Rodriguez","Jemma Simmons","Leo Fitz","Deke Shaw","Enoch","Daniel Sousa","Nathaniel Malick","Kora","John Garrett","Jiaying"],"0-9L 0-11F 13-0F 13-11F 10-11A 10-0E 5-6L 3-4L 1-2L 7-3A 8-5A 12-10A","","",["Glenn Talbot","Victoria Hand","Gideon Malick"]],
"Agent Carter, saison 1":["1946","Christopher Markus et Stephen McFeely (création)","1946. Reléguée aux tâches de secrétariat à la Réserve scientifique stratégique, Peggy Carter enquête en secret pour blanchir Howard Stark, accusé d'avoir vendu des armes à l'ennemi.",["Peggy Carter","Edwin Jarvis","Howard Stark","Daniel Sousa","Jack Thompson","Roger Dooley","Angie Martinelli","Dottie Underwood","Docteur Faustus","Arnim Zola"],"0-1A 2-0A 2-1A 3-0L 4-0A 5-0A 6-0A 7-0E 8-2E 7-8A 8-9A","","",["Dum Dum Dugan"]],
"Agent Carter, saison 2":["1947","Christopher Markus et Stephen McFeely (création)","1947. Envoyée à Los Angeles, Peggy enquête sur un meurtre qui mène à la matière zéro, une substance venue d'une autre dimension.",["Peggy Carter","Edwin Jarvis","Daniel Sousa","Madame Masque","Jason Wilkes","Jack Thompson","Joseph Manfredi","Vernon Masters","Ana Jarvis","Howard Stark","Dottie Underwood"],"0-2L 0-4L 3-0E 6-3L 1-8L 7-5M 0-1A 9-0A 10-0E 4-3E"],
"Inhumans":["","Scott Buck (création)","Sur la Lune, un coup d'État chasse la famille royale inhumaine d'Attilan. Dispersés à Hawaï, ses membres doivent se retrouver et reprendre leur cité.",["Flèche noire","Médusa","Maximus","Karnak","Gorgon","Crystal","Triton","Lockjaw","Auran","Louise Fisher"],"0-1L 2-0E 1-5F 0-3F 0-4F 3-6F 8-2A 9-0A 7-5A"],
"Runaways, saison 1":["","Josh Schwartz et Stephanie Savage (création)","Six adolescents de Los Angeles, qui se sont éloignés depuis un deuil, surprennent leurs parents en plein sacrifice humain.",["Alex Wilder","Nico Minoru","Karolina Dean","Gert Yorkes","Chase Stein","Molly Hayes","Leslie Dean","Frank Dean","Geoffrey Wilder","Catherine Wilder","Victor Stein","Janet Stein","Tina Minoru","Stacey Yorkes","Dale Yorkes","Jonah"],"6-2F 7-2F 8-0F 9-0F 10-4F 11-4F 12-1F 13-3F 14-3F 8-9L 10-11L 13-14L 6-15L 15-2F 0-1L 3-4L","","",["Robert Minoru","Old Lace"]],
"Runaways, saison 2":["","Josh Schwartz et Stephanie Savage (création)","En fuite et réfugiés dans un manoir englouti, les six apprennent à survivre pendant que Jonah et leurs parents les recherchent.",["Karolina Dean","Nico Minoru","Alex Wilder","Gert Yorkes","Chase Stein","Molly Hayes","Jonah","Leslie Dean","Janet Stein","Victor Stein","Geoffrey Wilder","Catherine Wilder","Xavin","Topher","Old Lace"],"0-1L 0-6F 7-0F 9-4F 8-4F 10-2F 11-2F 12-0A 13-5A 6-7E 14-3A 3-4L","","",["Frank Dean","Tina Minoru","Robert Minoru","Stacey Yorkes","Dale Yorkes"]],
"Runaways, saison 3":["","Josh Schwartz et Stephanie Savage (création)","La sorcière Morgane la Fée veut fondre la Dimension noire avec la Terre. Les Runaways et leurs parents doivent s'unir, avec l'aide de Cloak et Dagger.",["Nico Minoru","Karolina Dean","Alex Wilder","Gert Yorkes","Chase Stein","Molly Hayes","Morgane la Fée","Leslie Dean","Janet Stein","Geoffrey Wilder","Catherine Wilder","Tina Minoru","Xavin","Cloak","Dagger"],"0-1L 6-0E 6-11E 3-4L 9-2F 10-2F 7-1F 8-4F 11-0F 13-14L 13-0A 14-0A 6-5E","","",["Victor Stein","Old Lace","Robert Minoru","Stacey Yorkes","Dale Yorkes"]],
"Cloak & Dagger, saison 1":["","Joe Pokaski (création)","À La Nouvelle-Orléans, Tandy et Tyrone, liés par un même drame vécu enfants, découvrent qu'ils ont des pouvoirs qui se répondent : des dagues de lumière et un manteau d'ombre.",["Dagger","Cloak","Melissa Bowen","Adina Johnson","Mayhem","James Connors","Evita Fusilier","Père Delgado"],"0-1L 2-0F 3-1F 4-0A 4-1A 5-1E 4-5E 6-1L 7-1M"],
"Cloak & Dagger, saison 2":["","Joe Pokaski (création)","Recherché par la police, Tyrone se cache pendant que Tandy traque un réseau qui fait disparaître des jeunes femmes.",["Dagger","Cloak","Mayhem","D'Spayre","Adina Johnson","Melissa Bowen","Evita Fusilier","Père Delgado","James Connors"],"0-1L 3-0E 3-1E 5-0F 4-1F 6-1L 7-4A 4-8E 2-0A"],
"Helstrom":["","Paul Zbyszewski (création)","Enfants d'un tueur en série, Daimon et Ana Helstrom traquent chacun à leur façon les démons, à commencer par celui qui possède leur mère depuis leur enfance.",["Daimon Hellstrom","Satana","Victoria Helstrom","Kthara","Caretaker","Gabriella Rosetti","Louise Hastings","Chris Yen"],"0-1F 2-0F 2-1F 3-2E 4-0M 5-0L 6-2A 7-1A 3-5E","helstrom","",[]],
"Legion, saison 1":["","Noah Hawley (création)","Interné pour schizophrénie, David Haller découvre que ses voix pourraient être la marque d'un pouvoir mutant immense.",["Legion","Syd Barrett","Lenny Busker","Melanie Bird","Cary Loudermilk","Kerry Loudermilk","Ptonomy Wallace","Amy Haller","Clark Debussy","Oliver Bird","Le Roi d'Ombre"],"0-1L 3-0M 7-0F 4-5F 9-3L 10-0E 8-0E 6-0A 2-0A 10-2A","17040","",[]],
"Legion, saison 2":["","Noah Hawley (création)","Un an plus tard, David revient et aide la Division 3 à traquer Farouk, qui cherche son corps d'origine.",["Legion","Syd Barrett","Le Roi d'Ombre","Lenny Busker","Cary Loudermilk","Kerry Loudermilk","Ptonomy Wallace","Clark Debussy","Melanie Bird","Oliver Bird","Amy Haller"],"0-1L 0-2E 2-3A 0-10F 4-5F 8-9L 7-0A 6-0A 2-8M 3-0A","17040","",[]],
"Legion, saison 3":["","Noah Hawley (création)","À la tête d'une communauté d'adeptes, David cherche une voyageuse temporelle pour réécrire sa vie depuis le début.",["Legion","Syd Barrett","Switch","Le Roi d'Ombre","Professeur X","Gabrielle Haller","Lenny Busker","Cary Loudermilk","Kerry Loudermilk","Clark Debussy","Melanie Bird","Oliver Bird"],"2-0A 4-0F 5-0F 4-5L 3-4E 1-0E 6-0A 7-8F 10-11L 9-7A","17040","",[]],
"The Gifted, saison 1":["","Matt Nix (création)","Les X-Men ont disparu et les mutants sont traqués. Quand les pouvoirs de ses enfants éclatent, le procureur Reed Strucker doit fuir avec sa famille vers la résistance mutante.",["Reed Strucker","Caitlin Strucker","Lauren Strucker","Andy Strucker","Polaris","Eclipse","Blink","Thunderbird","Jace Turner","Dreamer","Sage","Roderick Campbell","Esme Frost"],"0-1L 0-2F 0-3F 4-5L 6-7L 8-0E 9-7L 10-7A 11-8A 12-3A 2-3F","17372","",[]],
"The Gifted, saison 2":["","Matt Nix (création)","Le Cercle intérieur du Club des Damnés, mené par Reeva Payge, prépare une patrie pour les mutants par la force, tandis que les Strucker cherchent à récupérer leur fils.",["Reed Strucker","Caitlin Strucker","Lauren Strucker","Andy Strucker","Polaris","Eclipse","Blink","Thunderbird","Reeva Payge","Esme Frost","Jace Turner","Sage"],"0-1L 0-3F 1-2F 4-5L 6-7L 8-4E 9-8A 10-6E 8-0E 3-8A 11-7A","17372","",[]],
"Captain America (serial, 1944)":["","Elmer Clifton, John English","Des scientifiques et des hommes d'affaires mettent fin à leurs jours, un petit scarabée à la main. Un justicier masqué, Captain America, enquête sur cette série de morts.",["Captain America","Gail Richards","Le Scarabée"],"0-1A 0-2E 2-1E","600001","",[]],
"Howard… une nouvelle race de héros":["","Willard Huyck","Arraché à son monde de canards doués de parole, Howard atterrit à Cleveland. Il y rencontre Beverly, chanteuse dans un groupe de rock, et cherche un moyen de rentrer chez lui.",["Howard le canard","Beverly Switzler","Phil Blumburtt","Walter Jenning"],"0-1L 0-2A 0-3E 3-1E","58470","",[]],
"Punisher (1989)":["","Mark Goldblatt","Cinq ans après la mort de sa famille dans l'explosion d'une voiture piégée, l'ancien policier Frank Castle mène seul la guerre à la mafia depuis les égouts.",["Punisher","Shake","Jake Berkowitz","Samantha Leary","Gianni Franco","Lady Tanaka","Tommy Franco"],"0-1A 2-0A 2-3A 0-4E 4-5E 0-5E 4-6F","58627","",[]],
"Captain America (1990)":["1943 et années 1990","Albert Pyun","Devenu super-soldat pendant la Seconde Guerre mondiale, Steve Rogers disparaît dans les glaces. Il se réveille des décennies plus tard, alors que son vieil ennemi, le Crâne rouge, menace le président des États-Unis.",["Captain America","Crâne rouge","Sharon Cooperman","Valentina de Santis","Tom Kimball","Général Fleming","Maria Vaselli","Sam Kolawetz"],"0-1E 2-0A 3-1F 0-3E 0-4A 5-1A 5-4E 6-0M 6-1M 7-4A","697064","",[]],
"Blade":["","Stephen Norrington","Né d'une mère mordue pendant sa grossesse, Blade a les forces des vampires sans leurs faiblesses, hormis la soif de sang. Avec son mentor Whistler, il leur livre une guerre secrète.",["Blade","Abraham Whistler","Karen Jenson","Deacon Frost","Quinn","Vanessa Brooks"],"1-0M 0-2A 0-3E 4-3A 4-0E 5-0F 5-3A","26320","",[]],
"Blade II":["","Guillermo del Toro","Une nouvelle espèce, les Faucheurs, s'en prend aux vampires autant qu'aux humains. Blade doit s'allier à un groupe de vampires d'élite formé pour le tuer.",["Blade","Abraham Whistler","Nyssa Damaskinos","Eli Damaskinos","Jared Nomak","Dieter Reinhardt","Asad","Scud"],"1-0M 0-2L 3-2F 3-4F 0-4E 0-5E 6-2A 7-0E 3-0E","26320","",[]],
"Hulk":["","Ang Lee","Chercheur à Berkeley, Bruce Banner ignore tout de ses parents. Un accident aux rayons gamma réveille ce que les expériences de son père ont laissé en lui.",["Hulk","Betty Ross","Red Hulk","Glenn Talbot","Brian Banner","Edith Banner"],"0-1L 2-1F 2-0E 3-0E 4-0F 5-0F 4-5F 2-4E","400083","",[]],
"The Punisher (2004)":["","Jonathan Hensleigh","Agent du FBI, Frank Castle voit toute sa famille massacrée sur ordre du parrain Howard Saint, qui le tient pour responsable de la mort de son fils. Il entreprend de détruire les Saint.",["Punisher","Howard Saint","Livia Saint","Quentin Glass","John Saint","Maria Castle","Mickey Duka","Joan","Spacker Dave","Bumpo","Le Russe"],"1-0E 2-1L 3-1A 4-1F 5-0F 6-0A 7-0A 8-0A 9-0A 10-0E 2-0E 3-0E","58732","",[]],
"Blade : Trinity":["","David S. Goyer","Accusé du meurtre d'un humain par des vampires qui viennent de réveiller Dracula, Blade rejoint un groupe de jeunes chasseurs, les Nightstalkers.",["Blade","Abigail Whistler","Hannibal King","Dracula","Danica Talos","Jarko Grimwood","Abraham Whistler","Sommerfield"],"6-0M 6-1F 0-1A 0-2A 1-2A 0-3E 4-3A 4-2E 5-4A 7-1A","26320","",[]],
"Man-Thing":["","Brett Leonard","Dans un marais de Louisiane où un magnat du pétrole s'est installé, les disparitions se multiplient. Le nouveau shérif, Kyle Williams, mène l'enquête.",["Man-Thing","Kyle Williams","Teri Richards","Frederick Schist","René LaRoque","Pete Horn","Mike Ploog"],"1-2L 1-3E 3-4E 0-3E 5-0A 6-3E 1-4A","58460","",[]],
"Punisher : Zone de guerre":["","Lexi Alexander","Justicier depuis cinq ans, Frank Castle défigure un truand qui devient Jigsaw et, dans le même assaut, abat par erreur un agent infiltré du FBI.",["Punisher","Jigsaw","Loony Bin Jim","Microchip","Paul Budiansky","Martin Soap","Angela Donatelli"],"0-1E 2-1F 3-0A 4-0E 5-0A 5-4A 0-6A 1-6E 2-3E","47281","",[]],
"L'Incroyable Hulk (téléfilm pilote)":["","Kenneth Johnson (scénario)","Hanté par la mort de sa femme, le docteur David Banner cherche pourquoi certaines personnes trouvent une force surhumaine face au danger. Il tente l'expérience sur lui-même.",["Hulk","Elaina Marks","Jack McGee"],"0-1L 2-0E","400005","",[]],
"L'Incroyable Hulk (second téléfilm)":["","Kenneth Johnson (scénario)","Sous un faux nom et tenu pour mort, David Banner se retrouve au milieu d'un complot visant une jeune femme infirme, héritière d'une fortune.",["Hulk","Julie Griffith","Jack McGee"],"0-1A 2-0E","400005","",[]],
"L'Incroyable Hulk, saison 1":["","Kenneth Johnson (création)","Sur les routes et sous de faux noms, David Banner cherche un remède, tandis que le journaliste Jack McGee traque la créature.",["Hulk","Jack McGee"],"1-0E","400005","",[]],
"L'Incroyable Hulk, saison 2":["","Kenneth Johnson (création)","La quête d'un traitement mène David jusqu'à Hawaï. McGee resserre sa traque.",["Hulk","Jack McGee"],"1-0E","400005","",[]],
"L'Incroyable Hulk, saison 3":["","Kenneth Johnson (création)","Infirmier, chauffeur de taxi ou homme à tout faire, David poursuit sa route et ses recherches.",["Hulk","Jack McGee"],"1-0E","400005","",[]],
"L'Incroyable Hulk, saison 4":["","Kenneth Johnson (création)","Une météorite bloque la transformation à mi-chemin, et David découvre qu'un autre homme a connu le même sort que lui.",["Hulk","Jack McGee"],"1-0E","400005","",[]],
"L'Incroyable Hulk, saison 5":["","Kenneth Johnson (création)","Dernière courte saison : David est toujours en quête d'un remède.",["Hulk","Jack McGee"],"1-0E","400005","",[]],
"Le Retour de l'incroyable Hulk":["","Nicholas Corea","Guéri de ses crises depuis deux ans, David Banner est sur le point d'en finir avec Hulk quand un ancien élève débarque avec un marteau magique.",["Hulk","Thor","Donald Blake","Maggie Shaw","Jack LeBeau","Jack McGee"],"0-1A 0-2A 2-1A 0-3L 4-0E 5-0E","400005","",[]],
"Le Procès de l'incroyable Hulk":["","Bill Bixby (réalisation), Gerald Di Pego (scénario)","Arrêté après être intervenu dans une agression dans le métro, David Banner trouve un défenseur en la personne d'un avocat aveugle, Matt Murdock.",["Hulk","Daredevil","Le Caïd","Ellie Mendez"],"1-0A 2-0E 1-2E 2-3E 1-3A 0-3A","400005","",[]],
"La Mort de l'incroyable Hulk":["","Bill Bixby (réalisation), Gerald Di Pego (scénario)","Employé comme agent d'entretien dans un laboratoire, David Banner est près d'obtenir un remède quand une espionne s'en mêle.",["Hulk","Jasmine","Ronald Pratt","Amy Pratt","Bella Voshenko"],"0-1L 0-2A 2-3F 0-3A 1-4F 4-0E","400005","",[]],
"Spider-Man (téléfilm, 1977)":["","E. W. Swackhamer (réalisation), Alvin Boretz (scénario)","Mordu par une araignée radioactive, l'étudiant Peter Parker affronte un gourou qui transforme d'honnêtes citoyens en braqueurs par le contrôle mental.",["Spider-Man","J. Jonah Jameson","Tante May","Edward Byron","Judy Tyler"],"2-0F 1-0M 0-3E 0-4L","730911","",["Robbie Robertson"]],
"The Amazing Spider-Man, saison 1":["","Alvin Boretz (création)","Photographe au Daily Bugle, Peter Parker affronte trafiquants, terroristes et savants sous le masque de Spider-Man.",["Spider-Man","J. Jonah Jameson","Rita Conway","Capitaine Barbera","Tante May"],"1-0M 2-0A 3-0A 4-0F 2-1A","730911","",[]],
"The Amazing Spider-Man, saison 2":["","Alvin Boretz (création)","Plus terre à terre, la seconde saison rapproche Peter de la photographe Julie Masters.",["Spider-Man","J. Jonah Jameson","Rita Conway","Julie Masters"],"1-0M 2-0A 3-0L 2-1A","730911","",[]],
"Spidey Super Stories":["","Children’s Television Workshop","Dans de courts sketchs de l'émission éducative The Electric Company, un Spider-Man muet déjoue de petits méfaits.",["Spider-Man"],"","57780","",[]],
"Spider-Man (série japonaise)":["","Shozo Uehara, Susumu Takaku (scénario), Toei","Pilote de motocross, Takuya Yamashiro reçoit les pouvoirs de l'araignée et un robot géant pour combattre l'armée de la Croix de Fer.",["Spider-Man (Takuya Yamashiro)","Hitomi Sakuma","Garia","Professeur Monster","Amazoness","Juzo Mamiya"],"0-1L 2-0M 0-3E 3-4A 5-0A 2-3E","51778","",[]],
"Spider-Man (film japonais, 1978)":["","Koichi Takemoto (réalisation), Susumu Takaku (scénario)","Court film sorti au festival Toei Manga Matsuri : l'agent d'Interpol Juzo Mamiya entre en scène aux côtés de Spider-Man contre la Croix de Fer.",["Spider-Man (Takuya Yamashiro)","Juzo Mamiya","Professeur Monster","Amazoness"],"1-0A 0-2E 2-3A 0-3E","51778","",[]],
"Captain America (téléfilm, 1979)":["","Rod Holcomb (réalisation), Don Ingalls (scénario)","Ancien Marine devenu dessinateur, Steve Rogers est victime d'un attentat. Un sérum mis au point par son père le sauve et le rend surhumain.",["Captain America","Simon Mills","Wendy Day","Lou Brackett"],"1-0M 2-0A 1-2A 0-3E","600043","",[]],
"Captain America 2 (téléfilm, 1979)":["","Ivan Nagy (réalisation), Wilton Schiller (scénario)","Le mercenaire Miguel s'est emparé d'un produit qui fait vieillir à toute vitesse et menace une ville entière.",["Captain America","Général Miguel","Wendy Day","Simon Mills"],"0-1E 0-2A 3-0M 3-2A","600043","",[]],
"Docteur Strange (téléfilm, 1978)":["","Philip DeGuere","Psychiatre, Stephen Strange découvre qu'une de ses patientes est la proie de la sorcière Morgane la Fée et qu'il est appelé à succéder au Sorcier suprême.",["Doctor Strange","Thomas Lindmer","Morgane la Fée","Clea","Wong"],"1-0M 0-2E 0-3L 4-1A 2-1E 2-3E","96173","",[]],
"Power Pack (pilote, 1991)":["","New World et Paragon (production)","Quatre frères et sœurs dotés de pouvoirs préparent la rentrée quand ils entendent parler d'un fantôme qui hante une maison abandonnée.",["Alex Power","Julie Power","Jack Power","Katie Power","Docteur Mobius"],"0-1F 0-2F 0-3F 1-2F 1-3F 2-3F 4-0E","635972","",[]],
"Generation X (téléfilm)":["","Jack Sholder (réalisation), Eric Blakeney (scénario)","Jubilée, dont les pouvoirs viennent de se manifester, rejoint l'école d'Emma Frost et Banshee. Un savant s'introduit dans les rêves des élèves.",["Jubilé","Emma Frost","Banshee","M","Skin","Mondo","Buff","Refrax","Russel Tresh"],"1-0M 2-0M 1-2A 0-4A 0-3A 8-4E 8-1E 3-5A 6-7A","700029","",[]],
"Nick Fury : Agent of S.H.I.E.L.D.":["","Rod Hardy (réalisation), David Goyer (scénario)","Retiré dans une mine du Yukon, Nick Fury reprend du service quand Hydra, menée par la fille du baron Strucker, menace New York d'un virus.",["Nick Fury","Contessa Valentina","Andrea von Strucker","Alexander Pierce","Dum Dum Dugan","Gabe Jones","Kate Neville","Clay Quartermain","Arnim Zola","Baron Strucker"],"0-1L 0-2E 0-3A 0-4A 0-5A 0-6A 7-0A 8-9A 9-2F 0-8E","5724","",[]],
"Blade, la série":["","David S. Goyer (création)","De retour d'Irak, Krista Starr enquête sur la mort de son frère jumeau et découvre le monde des vampires, où Blade mène sa guerre à Detroit.",["Blade","Krista Starr","Marcus Van Sciver","Shen","Chase (Blade)"],"0-1A 2-1E 0-2E 3-0A 4-2A","26320","",[]],
"Slingshot":["","Websérie dérivée des Agents du S.H.I.E.L.D.","Contrainte de signer les accords de Sokovie, Yo-Yo Rodriguez veut quand même mener à bien une affaire personnelle en Colombie.",["Yo-Yo Rodriguez","Mack","Phil Coulson","Quake","Jeffrey Mace","Melinda May","Leo Fitz","Jemma Simmons"],"0-1L 4-0M 2-0A 3-0A 5-0A 6-7F 2-4A"],
"Team Thor":["2016","Taika Waititi (scénario et réalisation)","Pendant que les Avengers se déchirent, Thor s'est installé en Australie chez Darryl Jacobson, un employé de bureau. Une équipe de documentaristes suit son quotidien.",["Thor","Darryl Jacobson","Hulk"],"0-1A 0-2A","16828"],
"Team Thor : Partie 2":["2016","Taika Waititi (scénario et réalisation)","La colocation de Thor et Darryl continue : le ménage, le loyer et la recherche d'un travail font débat.",["Thor","Darryl Jacobson"],"0-1A","16828"],
"No Good Deed":["","Rhett Reese et Paul Wernick (scénario), David Leitch (réalisation)","Wade Wilson voit un vieil homme se faire agresser dans une ruelle et s'élance pour le sauver, le temps d'enfiler son costume.",["Deadpool"],"","10005"],
"Team Darryl":["","Taika Waititi (scénario et réalisation)","Thor parti, Darryl s'installe à Los Angeles. Une seule personne répond à son annonce de colocation : le Grand Maître, qui vient de perdre le pouvoir sur Sakaar.",["Darryl Jacobson","Le Grand Maître"],"0-1A","16828"],
"Peter's To-Do List":["2024","Chris McKenna et Erik Sommers (scénario), Jon Watts (réalisation)","Avant de partir en voyage scolaire en Europe, Peter Parker a quelques affaires à régler dans son quartier.",["Spider-Man","Ned Leeds","M. Delmar","Flash Thompson / Agent Venom"],"0-1A 0-2A 3-0E"],
"Teachers' Travel Tips":["2024","Chris McKenna et Erik Sommers (scénario), Jon Watts (réalisation)","M. Harrington et M. Dell, les professeurs qui accompagnent Peter en Europe, donnent leurs conseils aux voyageurs.",["Roger Harrington","Julius Dell","Spider-Man","Ned Leeds","MJ (Michelle Jones)","Betty Brant","Flash Thompson / Agent Venom","Brad Davis"],"0-1A 0-2M 1-2M 2-3A"],
"Deadpool and Korg React":["","Ryan Reynolds (scénario et réalisation)","Deadpool invite Korg à commenter avec lui la bande-annonce du film Free Guy.",["Deadpool","Korg"],"0-1A"],
"Dracula : Sovereign of the Damned":["","Minoru Okazaki, Akinori Nagaoka","À Boston, Dracula fait irruption dans une messe noire et enlève la jeune femme promise à Satan. Il s'attache à elle, tandis qu'un groupe de chasseurs de vampires le traque.",["Dracula","Domini","Janus","Quincy Harker","Rachel van Helsing","Frank Drake","Anton Lupeski"],"0-1L 0-2F 1-2F 0-3E 0-4E 0-5E 6-0E 3-4A 3-5A","800801","",[]],
"Frankenstein : Legend of Terror":["1860","Yūgo Serikawa, Toyoo Ashida","En 1860, le docteur Victor Frankenstein donne la vie à une créature, qui s'enfuit. Tandis que des morts inexpliquées se multiplient, sa famille se retrouve menacée.",["Monstre de Frankenstein","Victor Frankenstein","Emily Frankenstein"],"1-0E 2-0A 1-2F","800801","",[]],
"Les Vengeurs Ultimate":["1945, puis de nos jours","Curt Geda, Steven E. Gordon, Bob Richardson","Disparu en 1945, Captain America est retrouvé dans les glaces des décennies plus tard. Face à une menace extraterrestre, Nick Fury réunit une équipe qui a tout pour se déchirer.",["Captain America","Nick Fury","Iron Man","Thor","Hulk","Black Widow","Ant-Man (Hank Pym)","La Guêpe","Betty Ross","Herr Kleiser","Edwin Jarvis"],"0-1A 0-9E 0-5A 6-7L 4-8L 0-2A 0-3A 2-10A 4-0E","3488","",[]],
"Les Vengeurs Ultimate 2":["","Will Meugniot, Dick Sebast, Bob Richardson","Les Chitauris n'ont pas disparu : ils s'en prennent au Wakanda, qui n'a jamais accepté d'étrangers. Devenu roi, T'Challa doit décider s'il appelle les Avengers.",["Captain America","Black Panther","Iron Man","Thor","Hulk","Black Widow","Ant-Man (Hank Pym)","La Guêpe","Nick Fury","Betty Ross","Herr Kleiser","Odin"],"0-1A 1-10E 0-10E 0-5L 6-7L 4-9L 3-11F 0-8A","3488","",[]],
"The Invincible Iron Man":["","Patrick Archibald, Jay Oliva","En Chine, le chantier qui remet au jour la cité du Mandarin provoque la colère d'un groupe de résistants. Parti au secours de son ami Rhodes, Tony Stark est capturé et grièvement blessé.",["Iron Man","War Machine","Pepper Potts / Rescue","Howard Stark","Li Mei","Le Mandarin","Wong-Chu","Ho Yinsen"],"0-1A 0-2A 0-3F 0-4L 4-5E 0-5E 6-0E 0-7A 6-7E","199673","",[]],
"Doctor Strange : The Sorcerer Supreme":["","Patrick Archibald, Jay Oliva, Dick Sebast","Chirurgien brillant et arrogant, Stephen Strange perd l'usage de ses mains dans un accident. Sa recherche d'une guérison le mène au Tibet, pendant qu'un mal étrange plonge des enfants dans le coma.",["Doctor Strange","Wong","L'Ancien","Baron Mordo","Dormammu","April Strange","Gina Atwater"],"0-1A 2-0M 0-3E 4-0E 3-4A 0-5F 0-6L 2-1M","2772","",[]],
"Next Avengers : Heroes of Tomorrow":["","Jay Oliva, Gary Hartle","Ultron a vaincu les Avengers et règne sur le monde. Cachés dans l'Arctique par Tony Stark, leurs enfants grandissent sans le savoir menacé à leur porte.",["James Rogers","Torunn","Azari","Henry Pym Jr.","Francis Barton","Iron Man","Ultron","Vision","Hulk","Betty Ross","Thor"],"0-1A 0-2A 0-3A 0-4A 5-0M 0-6E 5-6E 7-5A 8-6E 8-9L 10-1F","555326","",[]],
"Hulk vs. Thor et Wolverine":["","Sam Liu, Frank Paur","Deux films en un. Loki profite du sommeil d'Odin pour lancer Hulk contre Asgard ; au Canada, Wolverine reçoit l'ordre d'arrêter le géant vert, avec un passé qui le rattrape.",["Hulk","Thor","Loki","L'Enchanteresse","Hela","Sif","Odin","Wolverine","Deadpool","Dents-de-sabre","Lady Deathstrike","Omega Red"],"0-1E 2-0E 2-3A 1-5L 6-1F 6-2F 4-2F 0-7E 7-8E 7-9E 7-10E 7-11E","8096","",["Balder","Valkyrie","Les Trois Guerriers","Betty Ross","Professeur Cornelius","X-23"]],
"Planète Hulk":["","Sam Liu","Jugé trop dangereux, Hulk est exilé dans l'espace par ceux qu'il croyait ses alliés. Il s'écrase sur Sakaar, où un tyran le jette dans l'arène.",["Hulk","Caiera","Le Roi rouge","Korg","Miek","Hiroim","Elloe Kaifi","Lavin Skee","Beta Ray Bill"],"0-1L 0-2E 2-1E 0-3A 0-4A 0-5A 0-6A 0-7A 0-8E","10022","",["Iron Man","Doctor Strange","Mr Fantastique","Flèche noire"]],
"Thor : Légendes d’Asgard":["","Sam Liu","Jeune prince impatient de faire ses preuves, Thor découvre qu'on le laisse gagner. Avec Loki, il embarque en secret pour le royaume des géants, à la recherche de l'épée de Surtur.",["Thor","Loki","Sif","Odin","Les Trois Guerriers","Algrim (Kurse)","Thrym","Valkyrie"],"0-1F 0-2L 3-0F 0-4A 5-3E 0-5E 6-3E 2-7A","8096","",[]],
"Iron Man : L’Attaque des technovores":["","Hiroshi Hamasaki","Au moment où Tony Stark met en orbite un satellite de surveillance, un ennemi inconnu l'attaque et laisse War Machine pour mort. Stark part se venger, et le S.H.I.E.L.D. le recherche.",["Iron Man","War Machine","Pepper Potts / Rescue","Nick Fury","Maria Hill","Black Widow","Hawkeye","Punisher","Ezekiel Stane","Sasha Hammer"],"0-1A 0-2L 3-0E 3-4A 5-6A 5-0E 7-0A 8-0E 8-9A","101001","",["Obadiah Stane"]],
"Avengers Confidential : La Veuve noire et le Punisher":["","Kenichi Shimizu","En éliminant un trafiquant d'armes, le Punisher fait échouer une mission de Black Widow. Nick Fury oblige les deux à travailler ensemble contre un réseau qui vend la technologie du S.H.I.E.L.D.",["Black Widow","Punisher","Nick Fury","Maria Hill","Amadeus Cho","Egghead","Cain (Leviathan)","Orion (Viktor Uvarov)","Hulk"],"0-1A 2-0M 2-1E 0-5L 1-6E 7-5M 0-7E 4-8A 2-3A","101001","",["Iron Man","Thor","Hawkeye","War Machine","Captain Marvel"]],
"Iron Man et Hulk : Heroes United":["","Eric Radomski, Leo Riley","Deux savants d'Hydra veulent puiser l'énergie gamma de Hulk. Iron Man doit faire équipe avec un partenaire peu porté sur la coopération.",["Iron Man","Hulk","Abomination","Zzzax","Docteur Cruller","Docteur Fump","Crâne rouge"],"0-1A 2-1E 0-3E 4-2A 4-5A 4-1E 6-4M","heroes","",[]],
"Iron Man et Captain America : Heroes United":["","Eric Radomski, Leo Riley","Le Crâne rouge et Taskmaster s'allient : le premier convoite le sang de Captain America, le second les armures d'Iron Man.",["Captain America","Iron Man","Crâne rouge","Taskmaster","Hulk","Docteur Cruller","Docteur Fump"],"0-1A 0-2E 3-0E 2-3A 4-1A 3-1E 2-5M 2-6M","heroes","",[]],
"Marvel Super Hero Adventures : Frost Fight!":["","Mitch Schauer","À l'approche de Noël, Loki et le géant de glace Ymir s'en prennent au Père Noël pour s'approprier ses pouvoirs. Les Avengers partent à sa recherche.",["Iron Man","Captain America","Thor","Hulk","Captain Marvel","Reptil","Loki","Ymir","Père Noël (Jolnir)","Rocket Raccoon","Groot"],"0-1A 0-2A 1-5M 6-7A 6-2E 7-3E 6-8E 9-10A 0-5A","frost","",[]],
"Hulk : Le Royaume des cauchemars":["","Mitch Schauer","La nuit d'Halloween, des jeunes prisonniers de leurs cauchemars se changent en monstres à New York. Doctor Strange appelle Hulk à l'aide.",["Hulk","Doctor Strange","Cauchemar","Man-Thing","Nina Price","Warwolf","Jasper Sitwell","Benito Serrano"],"0-1A 2-1E 2-0E 6-3A 6-4A 6-5A 0-7A 2-7E","12041","",[]],
"Marvel Rising : Secret Warriors":["","Alfred Gimeno","À Jersey City, Kamala Khan débute en Ms. Marvel. Des incidents mettant en cause des Inhumains l'opposent à sa propre amie Squirrel Girl sur la conduite à tenir.",["Ms. Marvel","Squirrel Girl","Quake","America Chavez","Patriot (Rayshaun Lucas)","Inferno (Dante Pertuz)","Exile","Hala l'Accusatrice","Captain Marvel","Lockjaw"],"0-1A 0-8M 0-6E 6-7A 0-5A 2-4A 0-3A 7-8E 5-9A","18878","",["Captain America"]],
"Les Nouveaux Héros":["","Don Hall, Chris Williams","À San Fransokyo, Hiro, prodige de la robotique de quatorze ans, perd son frère dans un incendie. Avec Baymax, le robot soignant que celui-ci a conçu, il découvre que le feu n'avait rien d'un accident.",["Hiro Hamada","Baymax","Tadashi Hamada","GoGo Tomago","Wasabi","Honey Lemon","Fred (Fredzilla)","Tante Cass","Robert Callaghan","Alistair Krei","Abigail Callaghan"],"0-1A 0-2F 2-1M 0-3A 0-4A 0-5A 0-6A 7-0F 8-0E 8-9E 8-10F","14123","",[]],
"The Marvel Super Heroes":["","Grantray-Lawrence Animation","Cinq héros, cinq feuilletons : Captain America, Hulk, Iron Man, Thor et Namor vivent à tour de rôle des aventures tirées presque case pour case des premiers comics Marvel.",["Captain America","Winter Soldier","Crâne rouge","Baron Zemo (Heinrich)","Hulk","Rick Jones","Betty Ross","Red Hulk","Le Leader","Iron Man","Pepper Potts / Rescue","Le Mandarin","Thor","Jane Foster","Loki","Namor"],"0-1A 0-2E 0-3E 4-5A 4-6L 6-7F 7-4E 4-8E 9-10A 9-11E 12-13L 12-14F 9-0A 12-0A","600026","",["Happy Hogan","Odin","Black Widow","Hawkeye","Ant-Man (Hank Pym)","La Guêpe","Scarlet Witch","Vif-Argent","Docteur Fatalis","Professeur X","Cyclope","Jean Grey","Iceberg","Angel / Archangel","Le Fauve","L'Enchanteresse","L'Homme absorbant","Batroc","Mister Hyde","Lady Dorma","Krang","Attuma","Gargouille"]],
"Spider-Man (1967), saison 1":["","Grantray-Lawrence Animation","Mordu par une araignée, Peter Parker est devenu Spider-Man. Photographe au Daily Bugle, il doit composer avec un patron, J. Jonah Jameson, qui voit en lui un criminel, et avec des ennemis venus tout droit des comics.",["Spider-Man","J. Jonah Jameson","Betty Brant","Tante May","Docteur Octopus","Le Lézard","Electro","Mystério","Le Vautour","L'Homme-sable","Le Scorpion","Le Bouffon vert","Le Rhino"],"0-1E 0-2L 3-0F 0-4E 0-5E 0-6E 0-7E 0-8E 0-9E 0-10E 0-11E 0-12E","6799","",[]],
"Les 4 Fantastiques (1967)":["","Hanna-Barbera","Reed Richards, Susan, Johnny et Ben, les Quatre Fantastiques, affrontent des menaces venues de la Terre, des océans et de l'espace.",["Mr Fantastique","La Femme invisible","La Torche humaine","La Chose","Docteur Fatalis","L'Homme-taupe","Galactus","Silver Surfer","Le Gardien","Super-Skrull","Diablo (alchimiste)","Molecule Man","Blastaar","Rama-Tut","Le Fantôme rouge","Attuma"],"0-1L 0-2F 1-2F 0-3A 1-3A 2-3A 0-4E 3-5E 6-7M 7-1A 8-0A 9-3E 10-3E 14-0E 15-2E","700089","",["Ulysses Klaue","Triton","Lady Dorma"]],
"Spider-Man (1967), saison 2":["","Ralph Bakshi (Krantz Films)","Nouvelle équipe et nouveau ton : la saison revient sur la naissance de Spider-Man puis suit un Peter Parker étudiant dans des aventures plus sombres et plus étranges.",["Spider-Man","J. Jonah Jameson","Betty Brant","Tante May","Oncle Ben","Le Caïd"],"0-1E 0-2A 3-0F 4-0F 0-5E","6799","",[]],
"Spider-Man (1967), saison 3":["","Ralph Bakshi (Krantz Films)","La dernière saison, diffusée en syndication, ramène quelques ennemis connus au milieu d'histoires de savants fous et de créatures géantes.",["Spider-Man","J. Jonah Jameson","Betty Brant","Mary Jane Watson","Le Vautour","Le Lézard","Le Rhino","Mystério"],"0-1E 0-2A 0-3A 0-4E 0-5E 0-6E 0-7E","6799","",[]],
"The New Fantastic Four":["","Stan Lee (DePatie–Freleng et Marvel)","La Torche humaine est indisponible : un petit robot volant, H.E.R.B.I.E., complète l'équipe de Reed, Susan et Ben face aux envahisseurs, aux mutants et aux savants.",["Mr Fantastique","La Femme invisible","La Chose","H.E.R.B.I.E.","Docteur Fatalis","Magneto","L'Homme-taupe","Médusa","Le Sorcier","L'Homme-sable","Le Piégeur","Blastaar","L'Homme impossible"],"0-1L 0-2A 1-2A 3-0A 0-4E 5-0E 2-6E 8-7A 8-9A 8-10A 8-0E 11-0E","78909","",[]],
"Fred and Barney Meet the Thing":["","Hanna-Barbera","Benjy Grimm, adolescent maigrichon, devient la Chose en joignant deux bagues magiques. Des aventures légères au lycée de Centerville, sans les autres Fantastiques.",["La Chose","Betty Harkness","Kelly Harkness","Ronald Radford","Spike Hanrahan"],"0-1A 0-2A 1-2F 1-3L 4-0E","700974","",[]],
"Spider-Woman (1979)":["","Jeffrey Scott (DePatie–Freleng)","Rédactrice en chef du magazine Justice, Jessica Drew s'éclipse dès qu'un danger menace pour devenir Spider-Woman.",["Spider-Woman","Jeff Hunt","Billy Drew","Spider-Man","Le Caïd","Dormammu","Dracula"],"0-1A 0-2F 3-0A 0-4E 0-5E 0-6E","700459","",[]],
"Spider-Man (1981)":["","Marvel Productions","Étudiant, photographe et soutien de tante May, Peter Parker fait face à ses ennemis habituels — et au Docteur Fatalis, décidé à devenir le maître du monde.",["Spider-Man","J. Jonah Jameson","Betty Brant","Tante May","Docteur Fatalis","Docteur Octopus","Le Lézard","L'Homme-sable","Magneto","Mystério","Le Bouffon vert","Le Caïd","Kraven le chasseur","La Chatte noire","Captain America","Crâne rouge"],"0-1E 0-2A 3-0F 0-4E 0-5E 0-6E 0-7E 0-8E 0-9E 0-10E 0-11E 0-12E 0-13L 0-14A 14-15E","8107","",["Namor","Médusa","Le Sorcier","Le Vautour","Ringmaster","Ka-Zar","Silvermane","Hammerhead","Le Caméléon","Oncle Ben","Robbie Robertson"]],
"Spider-Man and His Amazing Friends, saison 1":["","Marvel Productions","Spider-Man, Iceberg et Firestar, tous trois étudiants à l'Empire State University, font équipe et habitent chez tante May.",["Spider-Man","Iceberg","Firestar","Tante May","Le Bouffon vert","Kraven le chasseur","Docteur Fatalis","Swarm","Le Caméléon","Electro","Videoman","Magneto","Mystério","Sunfire","Captain America","Hiawatha Smith"],"0-1A 0-2A 1-2A 3-0F 4-0E 5-2E 6-0E 7-0E 8-0E 9-10M 11-0E 12-0E 2-13L 14-0A 15-0A","8107","",["Loki","Surtur","Ymir","Hulk","Doctor Strange","Namor","Shanna","Black Knight","Le Caïd","Docteur Faustus","Crâne rouge","Flash Thompson / Agent Venom","Le Colosse (Blob)","Le Crapaud","Mastermind"]],
"Spider-Man and His Amazing Friends, saison 2":["","Marvel Productions","Les trois amis reviennent sur leur passé : les débuts d'Iceberg, ceux de Firestar et ceux de Spider-Man.",["Spider-Man","Iceberg","Firestar","Tante May","Oncle Ben","Professeur X","Cyclope","Angel / Archangel","Tornade","Wolverine","Le Fléau","Shocker","Videoman"],"0-1A 0-2A 1-2A 3-0F 4-0F 5-2M 5-1M 10-2E 11-0E 12-1E 1-7A 2-6A","8107","",["Jean Grey","Le Fauve"]],
"The Incredible Hulk (1982)":["","Marvel Productions","Bruce Banner cherche à se débarrasser de Hulk tout en échappant aux soldats du général Ross, sur la base même où il travaille.",["Hulk","Rick Jones","Betty Ross","Red Hulk","Rio","Rita","Le Leader","Le Maître des Marionnettes","She-Hulk"],"0-1A 0-2L 2-3F 3-0E 4-5F 1-5L 6-0E 7-0E 8-0F","8107","",[]],
"Spider-Man and His Amazing Friends, saison 3":["","Marvel Productions","Identité démasquée, Dracula, visiteuse venue du futur et retrouvailles avec les X-Men : la dernière saison multiplie les surprises.",["Spider-Man","Iceberg","Firestar","L'Homme-sable","Dracula","Monstre de Frankenstein","Videoman","Le Scorpion","Daredevil","Le Scarabée","Docteur Octopus","Professeur X","Cyclope","Kitty Pryde","Diablo (Kurt Wagner)","Lightwave"],"0-1A 0-2A 1-2A 3-0E 4-2E 5-0E 6-0A 7-0E 8-0A 9-0E 10-0E 15-1F 11-12M 13-14A","8107","",["Iron Man","Colossus","Tornade","Thunderbird"]],
"Pryde of the X-Men":["","Larry Parr (scénario), Marvel Productions","La jeune Kitty Pryde arrive à l'école du professeur Xavier au moment où Magneto s'évade et prépare une catastrophe.",["Kitty Pryde","Professeur X","Cyclope","Tornade","Diablo (Kurt Wagner)","Colossus","Wolverine","Dazzler","Magneto","Emma Frost","Le Crapaud","Le Colosse (Blob)","Pyro","Le Fléau"],"1-0M 1-2M 0-4A 0-6A 8-1E 8-9A 8-10A 7-12E 5-13E 6-10E 2-9E 3-8E 11-4E","652975","",[]],
"X-Men (1992), saison 1":["","Mark Edward Edens, Sidney Iwanter, Eric Lewald","Dans un monde qui craint les mutants, la jeune Jubilé, traquée par un robot géant, trouve refuge auprès des X-Men du professeur Xavier.",["Cyclope","Wolverine","Malicia","Tornade","Le Fauve","Gambit","Jubilé","Jean Grey","Professeur X","Morph","Magneto","Les Sentinelles","Apocalypse","Bishop","Cable","Dents-de-sabre"],"0-7L 8-0M 8-7M 2-5L 1-6M 4-8A 3-8A 9-1A 10-8E 11-6E 12-0E 13-1E 14-0E 15-1E","x97","",["Robert Kelly","Bolivar Trask","Le Fléau","Colossus","Mystique","Angel / Archangel","Forge","Moira MacTaggert"]],
"X-Men (1992), saison 2":["","Mark Edward Edens, Sidney Iwanter, Eric Lewald","Le mariage de Scott et Jean ouvre une saison où Mister Sinistre, les Amis de l'Humanité et une épidémie préparée par Apocalypse mettent les mutants en danger.",["Cyclope","Wolverine","Malicia","Tornade","Le Fauve","Gambit","Jubilé","Jean Grey","Professeur X","Morph","Magneto","Mister Sinistre","Cable","Bishop","Apocalypse","Le Roi d'Ombre"],"0-7L 8-0M 8-7M 2-5L 1-6M 4-8A 3-8A 11-9M 11-0E 10-8A 12-14E 13-14E 15-3E 9-1E","x97","",["Ka-Zar","Omega Red","Alpha (Guardian)","Mojo","Mystique","Captain Marvel","Candra"]],
"X-Men (1992), saison 3":["","Mark Edward Edens, Sidney Iwanter, Eric Lewald","La Force Phénix s'empare de Jean Grey, et les X-Men sont entraînés jusque dans l'empire shi'ar.",["Cyclope","Wolverine","Malicia","Tornade","Le Fauve","Gambit","Jean Grey","Professeur X","Phénix (Force)","Lilandra","Gladiator","Corsaire","Lady Deathstrike","Sauron","Angel / Archangel","Iceberg"],"0-6L 7-0M 2-5L 8-6A 7-9L 9-8E 10-9A 11-0F 12-1E 13-3E 14-2A 15-7E","x97","",["Jubilé","Sebastian Shaw","Emma Frost","Longshot","Apocalypse","Deathbird"]],
"Iron Man (1994), saison 1":["","Ron Friedman (scénario principal)","Tony Stark, sous l'armure d'Iron Man, dirige une équipe de héros contre le Mandarin et son armée de criminels.",["Iron Man","War Machine","Hawkeye","Scarlet Witch","Julia Carpenter","Century","Le Mandarin","M.O.D.O.K.","Justin Hammer","Blacklash","Blizzard","Whirlwind","Fin Fang Foom","Hypnotia"],"0-1A 0-2A 0-3A 0-4L 0-5A 0-6E 6-7A 6-8A 6-9M 6-10M 6-11M 6-12A 6-13M","534834","",["Nick Fury"]],
"Les 4 Fantastiques (1994), saison 1":["","Ron Friedman (scénario principal)","Les Quatre Fantastiques, leurs pouvoirs et leurs premiers ennemis, dans une adaptation assez fidèle des comics des années 1960.",["Mr Fantastique","La Femme invisible","La Torche humaine","La Chose","Alicia Masters","Docteur Fatalis","Le Maître des Marionnettes","Namor","Galactus","Silver Surfer","Super-Skrull","L'Homme-taupe","Terrax","Firelord"],"0-1L 0-2F 1-2F 0-3A 1-3A 2-3A 3-4L 6-4F 6-3E 0-5E 7-1A 8-9M 9-1A 10-3E 11-2E 12-0E 13-2E","534834","",[]],
"Spider-Man (1994), saison 1":["","John Semper (responsable de la série)","Étudiant à l'Empire State University, Peter Parker partage sa vie entre ses amis, son travail au Daily Bugle et une foule d'ennemis, dont le Caïd, qui tire les ficelles.",["Spider-Man","Mary Jane Watson","La Chatte noire","Harry Osborn","J. Jonah Jameson","Tante May","Le Caïd","Alistair Smythe","Le Lézard","Docteur Octopus","Le Scorpion","Kraven le chasseur","Venom","Le Super-Bouffon","Le Bouffon vert"],"0-4E 5-0F 0-1L 0-2L 3-0A 14-3F 6-0E 6-7M 8-0E 9-0E 10-0E 11-0E 12-0E 13-6E","x97","",["Mystério","Le Rhino","Shocker","Le Caméléon","Nick Fury","Robbie Robertson","Flash Thompson / Agent Venom","John Jameson","Debra Whitman"]],
"X-Men (1992), saison 4":["","Mark Edward Edens, Sidney Iwanter, Eric Lewald","Refuge spatial de Magneto, passé de Wolverine, voyage dans le temps qui efface le professeur Xavier : les X-Men sont mis à rude épreuve.",["Cyclope","Wolverine","Malicia","Tornade","Le Fauve","Gambit","Jubilé","Jean Grey","Professeur X","Morph","Magneto","Le Maître de l'Évolution","Proteus","Fabian Cortez","Diablo (Kurt Wagner)","Omega Red"],"0-7L 8-0M 8-7M 2-5L 1-6M 4-8A 3-8A 9-1A 10-13A 11-10E 12-8E 14-1A 15-1E","x97","",["Le Fléau","Moira MacTaggert","Cable","Bishop","Vif-Argent","Scarlet Witch","Mystique","Le Roi d'Ombre"]],
"Spider-Man (1994), saison 2":["","John Semper (responsable de la série)","Les pouvoirs de Peter se mettent à muter : il risque de devenir une véritable araignée.",["Spider-Man","Mary Jane Watson","La Chatte noire","J. Jonah Jameson","Tante May","Le Caïd","Morbius","Blade","Punisher","Professeur X","Wolverine","Le Vautour","Silvermane","Hydro-Man","Tombstone","Docteur Octopus"],"0-3E 4-0F 0-1L 0-2A 5-0E 6-0A 7-6E 8-0E 9-0A 10-0E 11-0E 12-5E 13-1E 14-0E 15-5A","x97","",["Mystério","Le Rhino","Shocker","Le Scorpion","Le Caméléon","Kraven le chasseur","Le Lézard","Abraham Whistler","Le Fauve","Alistair Smythe"]],
"Iron Man (1994), saison 2":["","Tom Tataranowicz (production et scénario)","Nouveau générique, armures multiples et récit plus feuilletonnant : Stark s'éloigne de son équipe pendant que le Mandarin cherche ses anneaux dispersés.",["Iron Man","War Machine","Julia Carpenter","Hawkeye","Le Mandarin","Fin Fang Foom","Justin Hammer","Madame Masque","Howard Stark","Dynamo pourpre","Hulk"],"0-1A 0-2A 0-3A 0-4E 5-4E 6-0E 7-0E 8-0F 9-0E 10-0A","534834","",[]],
"Les 4 Fantastiques (1994), saison 2":["","Tom Tataranowicz (production et scénario)","Plus ambitieuse, la seconde saison installe l'équipe au Four Freedoms Plaza et explore les Inhumains, la Planète vivante et le royaume de Black Panther.",["Mr Fantastique","La Femme invisible","La Torche humaine","La Chose","Flèche noire","Médusa","Crystal","Maximus","Black Panther","Silver Surfer","Galactus","Docteur Fatalis","Ego, la planète vivante","Danny Ketch","Daredevil","Psycho-Man"],"0-1L 0-2F 1-2F 0-3A 1-3A 2-3A 2-6L 4-5L 5-6F 7-4E 8-0A 10-9M 11-9E 12-0E 13-3A 14-3A 15-1E","534834","",["Karnak","Gorgon","Triton","Lockjaw","Alicia Masters","Thor","Hulk","Le Sorcier","Le Piégeur","L'Homme impossible","Annihilus","Le Gardien","Franklin Storm"]],
"Spider-Man (1994), saison 3":["","John Semper (responsable de la série)","Magie noire, nouveau Bouffon et identité menacée : les fautes des pères retombent sur les enfants.",["Spider-Man","Mary Jane Watson","La Chatte noire","Harry Osborn","Le Bouffon vert","Le Caïd","Doctor Strange","Baron Mordo","Dormammu","Madame Web","Daredevil","Venom","Carnage","Le Super-Bouffon","La Tache","Tombstone"],"0-1L 4-3F 4-0E 5-0E 6-0A 7-1E 8-7M 9-0M 10-0A 11-0E 12-11E 13-4E 14-0A 15-0E","x97","",["J. Jonah Jameson","Tante May","Docteur Octopus","Robbie Robertson","Iron Man","War Machine","Alistair Smythe","Le Caméléon"]],
"X-Men (1992), saison 5":["","Mark Edward Edens, Sidney Iwanter, Eric Lewald","Dernière saison : invasion des Phalanx, aventures d'hier et d'aujourd'hui, et un adieu au professeur Xavier.",["Cyclope","Wolverine","Malicia","Tornade","Le Fauve","Gambit","Jubilé","Jean Grey","Professeur X","Mister Sinistre","Apocalypse","Captain America","Crâne rouge","Warlock (Technarch)","Cannonball","Lilandra"],"0-7L 8-0M 8-7M 2-5L 1-6M 4-8A 3-8A 9-10A 11-1A 11-12E 13-4A 14-2A 8-15L","x97","",["Morph","Cable","Forge","Magneto","Fabian Cortez"]],
"The Incredible Hulk (1996), saison 1":["","Tom Tataranowicz","Traqué par le général Ross, Bruce Banner cherche à se libérer de Hulk, pendant que le Leader convoite sa force.",["Hulk","Betty Ross","Rick Jones","Red Hulk","Glenn Talbot","Le Leader","Gargouille","Abomination","Ogress","Doc Samson","Gabe Jones","She-Hulk","Docteur Fatalis","Iron Man","Danny Ketch","Zzzax"],"0-1L 0-2A 3-1F 3-0E 4-0E 5-0E 5-6M 5-7M 8-5A 9-1A 10-0E 11-0F 12-11E 13-0A 14-0E 15-0E","534834","",["War Machine","Sasquatch","La Chose","Thor","Mr Fantastique"]],
"Spider-Man (1994), saison 4":["","John Semper (responsable de la série)","Sans Mary Jane, Spider-Man trouve en Felicia, devenue la Chatte noire, une partenaire de combat.",["Spider-Man","La Chatte noire","Mary Jane Watson","Harry Osborn","Le Caïd","Kraven le chasseur","Morbius","Blade","Prowler","Docteur Octopus","Le Lézard","Mystério","Debra Whitman","Silvermane"],"0-1A 0-2L 3-0E 4-1E 5-0A 6-1A 7-6E 8-0A 9-1E 10-0E 11-0E 12-1A 13-0E","x97","",["J. Jonah Jameson","Tante May","Tombstone","Shocker","Le Scorpion","Le Vautour","Alistair Smythe"]],
"Spider-Man (1994), saison 5":["","John Semper (responsable de la série)","Mariage, secrets de famille, guerres secrètes et Spider-Men de réalités parallèles concluent la série.",["Spider-Man","Mary Jane Watson","La Chatte noire","Silver Sable","Captain America","Crâne rouge","Le Caméléon","Hydro-Man","Le Beyonder","Madame Web","Docteur Fatalis","Docteur Octopus","Ben Reilly (Scarlet Spider)","Carnage","Tante May"],"0-1L 0-2A 0-3A 4-5E 6-3E 7-1E 8-0A 9-0M 10-0E 11-5A 12-0A 13-0E 14-0F","x97","",["J. Jonah Jameson","Le Scorpion","Iron Man","Tornade","Mr Fantastique","La Chose","Blade","Morbius","Alistair Smythe","Robbie Robertson"]],
"The Incredible Hulk (1996), saison 2":["","Tom Tataranowicz","La saison, rebaptisée « The Incredible Hulk and She-Hulk », partage l'affiche avec Jennifer Walters, tandis que deux Hulk, le vert et le gris, se disputent Bruce.",["Hulk","She-Hulk","Betty Ross","Red Hulk","Le Leader","Gargouille","Abomination","Docteur Fatalis","Doctor Strange","Gabe Jones"],"1-0F 0-2L 3-0E 4-0E 5-1L 6-1E 7-0E 8-1A 9-1A","534834","",[]],
"Silver Surfer (1998)":["","Larry Brody","Pour sauver sa planète Zenn-La, Norrin Radd devient le héraut de Galactus, puis parcourt l'univers à la recherche de son foyer et de Shalla-Bal.",["Silver Surfer","Shalla-Bal","Galactus","Thanos","Le Gardien","Pip le Troll","Drax le Destructeur","Adam Warlock","Gamora","Nebula","Nova (Frankie Raye)","Ego, la planète vivante","Éternité","Beta Ray Bill","Intelligence Suprême"],"0-1L 2-0M 3-0E 4-0A 5-0A 6-0A 7-0E 8-0E 9-0E 10-0L 10-2A 11-0E 12-3E 14-0A","634962","",[]],
"Spider-Man Unlimited":["","Avi Arad, Will Meugniot (développement)","Pour secourir l'astronaute John Jameson, Spider-Man rejoint la Contre-Terre, une jumelle de notre planète dominée par des hybrides animaux et le Maître de l'Évolution.",["Spider-Man","John Jameson","Naoko Yamada-Jones","Karen O'Malley","Le Maître de l'Évolution","Venom","Carnage","Machine Man","Le Bouffon vert","Le Vautour","J. Jonah Jameson","Nick Fury"],"10-1F 0-1A 0-2A 1-3L 4-0E 5-0E 6-5A 7-0A 8-0A 9-0A 10-0E","751263","",[]],
"The Avengers : United They Stand":["","Eric Lewald, Julia Lewald (développement)","Ant-Man et la Guêpe mènent une équipe de Vengeurs faite de Hawkeye, Wonder Man, Tigra, la Sorcière rouge, le Faucon et Vision, loin des trois piliers habituels.",["Ant-Man (Hank Pym)","La Guêpe","Wonder Man","Tigra","Hawkeye","Scarlet Witch","Vision","Ultron","Falcon / Captain America","Kang le Conquérant","Baron Zemo (Helmut)","L'Homme absorbant","Jack Duquesne","Namor","Agatha Harkness"],"0-1L 7-6M 7-0E 2-6A 5-6L 5-2A 14-5M 12-4M 9-8E 10-11M 13-1E 3-0A","730784","",["Iron Man","Captain America","Le Faucheur","Edwin Jarvis","Attuma","Ringmaster","Moonstone","Whirlwind","Egghead"]],
"X-Men : Evolution, saison 1":["","Robert N. Skir, Marty Isenberg et David Wise (développement), Film Roman","Le professeur Xavier réunit à Bayville des adolescents mutants qui apprennent à maîtriser leurs dons entre les cours du lycée, tandis que Mystique recrute pour le camp d'en face.",["Professeur X","Cyclope","Jean Grey","Wolverine","Tornade","Diablo (Kurt Wagner)","Kitty Pryde","Malicia","Spyke","Mystique","Avalanche","Le Crapaud","Le Colosse (Blob)","Vif-Argent","Magneto","Dents-de-sabre"],"0-1M 1-2A 4-8F 9-5F 9-7A 6-10L 3-15E 0-14E 14-9A 1-12E 8-11E 14-13F 0-4A 0-3A","11052","",["Le Fléau"]],
"X-Men : Evolution, saison 2":["","Robert N. Skir, Marty Isenberg et David Wise (développement), Film Roman","L'institut s'agrandit avec une nouvelle génération d'élèves, Magneto réunit ses Acolytes, et les Sentinelles révèlent au monde l'existence des mutants.",["Professeur X","Cyclope","Jean Grey","Wolverine","Malicia","Kitty Pryde","Le Fauve","Iceberg","Angel / Archangel","Magneto","Mystique","Scarlet Witch","Gambit","Colossus","Bolivar Trask","Les Sentinelles"],"1-2L 4-1L 0-6A 9-12A 9-13A 9-11F 10-11A 14-15M 15-3E 0-9E 7-5A 8-0A","11052","",["Magma","Jubilé","Cannonball","Berzerker","Multiple Man","Sunspot","Wolfsbane","Boom-Boom","Dents-de-sabre","Pyro","Mesmero","Nick Fury","Captain America","Spyke","Tornade","Diablo (Kurt Wagner)","Vif-Argent","Avalanche"]],
"X-Men : Evolution, saison 3":["","Robert N. Skir, Marty Isenberg et David Wise (développement), Film Roman","Désormais connus de tous, les X-Men affrontent l'hostilité des habitants de Bayville, pendant que Mesmero manœuvre pour réveiller Apocalypse.",["Professeur X","Cyclope","Jean Grey","Wolverine","Tornade","Malicia","Diablo (Kurt Wagner)","Spyke","X-23","Mystique","Mesmero","Apocalypse","Magneto","Scarlet Witch","Mastermind","Callisto"],"1-2L 9-5F 3-8F 10-11A 10-5E 9-10A 12-14A 14-13E 7-15A 4-7F 9-1E 11-0E 0-1M","11052","",["Kitty Pryde","Avalanche","Le Crapaud","Le Colosse (Blob)","Gambit","Bolivar Trask"]],
"Spider-Man (2003)":["","Brian Michael Bendis, Morgan Gendel et Marsha Griffin (développement), Mainframe Entertainment","Étudiant à l'université, Peter Parker jongle entre ses cours, ses photos pour le Daily Bugle, Mary Jane et sa vie de Spider-Man, avec Harry qui réclame vengeance.",["Spider-Man","Mary Jane Watson","Harry Osborn","J. Jonah Jameson","Indy Daimonji","Le Caïd","Electro","Le Lézard","Kraven le chasseur","Silver Sable","Talon","Flash Thompson / Agent Venom"],"0-1L 0-2A 1-2A 0-3E 0-4L 0-5E 0-6E 0-7E 0-8E 0-9E 0-10E 0-11A","760207","",[]],
"X-Men : Evolution, saison 4":["","Robert N. Skir, Marty Isenberg et David Wise (développement), Film Roman","Apocalypse est de retour : il fait de Xavier, Tornade, Magneto et Mystique ses Cavaliers, et veut imposer la mutation à toute l'humanité.",["Professeur X","Cyclope","Jean Grey","Wolverine","Tornade","Malicia","Diablo (Kurt Wagner)","Kitty Pryde","Apocalypse","Magneto","Mystique","X-23","Gambit","Legion","Mirage","Nick Fury"],"0-13F 8-0E 8-4E 8-9E 8-10E 5-8E 5-12A 10-6F 3-11A 7-14A 1-2L 5-6F","11052","",["Spyke","Bolivar Trask","Les Sentinelles","Vif-Argent","Scarlet Witch","Avalanche","Havok","Angel / Archangel","Iceberg","Le Fauve","Colossus","Pyro"]],
"Les 4 Fantastiques (2006)":["","Craig Kyle et Christopher Yost (développement), Marvel et MoonScoop","Les Quatre Fantastiques, installés au Baxter Building, affrontent Fatalis, les Skrulls et bien d'autres dans des histoires en grande partie inédites.",["Mr Fantastique","La Femme invisible","La Torche humaine","La Chose","H.E.R.B.I.E.","Docteur Fatalis","Alicia Masters","Le Maître des Marionnettes","L'Homme-taupe","Namor","Attuma","Annihilus","Super-Skrull","Ronan l'Accusateur","She-Hulk","Lucia von Bardas"],"0-1L 1-2F 3-6L 6-7F 0-5E 8-3E 9-10E 1-9A 11-0E 12-2E 13-3E 14-1A 0-4M 15-0E","135263","",["Hulk","Iron Man","Ant-Man (Hank Pym)","Le Sorcier","Diablo (alchimiste)","Le Piégeur","L'Homme impossible","Ulysses Klaue","Squirrel Girl","Intelligence Suprême","Dragon Man","Terminus","Le Grand Maître"]],
"Spectacular Spider-Man, saison 1":["","Greg Weisman et Victor Cook (développement)","Lycéen devenu Spider-Man depuis quelques mois, Peter Parker voit le parrain Tombstone fabriquer contre lui une galerie de super-vilains.",["Spider-Man","Gwen Stacy","Mary Jane Watson","Harry Osborn","Tante May","J. Jonah Jameson","Tombstone","Hammerhead","Docteur Octopus","Le Bouffon vert","Le Vautour","Electro","L'Homme-sable","Venom","La Chatte noire","Le Lézard"],"0-1L 0-2A 0-3A 4-0F 5-0E 6-7M 6-0E 8-0E 9-6E 10-0E 11-0E 12-0E 13-0E 14-0L 15-0E 9-3F","26496","",["Flash Thompson / Agent Venom","Le Rhino","Shocker","Le Caméléon","George Stacy","Betty Brant","Robbie Robertson","Jean DeWolff","Oncle Ben"]],
"Wolverine et les X-Men":["","Craig Kyle et Greg Johnson (développement), Marvel Studios","Un an après l'explosion qui a détruit le manoir et dispersé les X-Men, Wolverine reforme l'équipe, guidé par un Xavier qui parle depuis un futur ravagé.",["Wolverine","Professeur X","Le Fauve","Cyclope","Jean Grey","Emma Frost","Kitty Pryde","Iceberg","Forge","Tornade","Malicia","Diablo (Kurt Wagner)","Magneto","Mister Sinistre","Bishop","Sebastian Shaw"],"0-2A 3-4L 1-0M 5-3A 8-6A 10-0A 11-12A 12-1E 13-3E 14-1A 15-5A 7-6A 9-0A","8096","",["Angel / Archangel","Colossus","Scarlet Witch","Vif-Argent","Polaris","Mystique","Selene","X-23","Domino","Firestar","Gambit","Nick Fury","Hulk","Mariko Yashida","Silver Samurai","Les Sentinelles","Mojo","Dazzler"]],
"Iron Man : Armored Adventures, saison 1":["","Christopher Yost, Craig Kyle et l’équipe de Method Animation (développement)","Après l'accident d'avion où son père disparaît, Tony Stark, encore lycéen, enfile une armure de sa fabrication pour contrer Obadiah Stane.",["Iron Man","War Machine","Pepper Potts / Rescue","Obadiah Stane","Howard Stark","Le Mandarin","Happy Hogan","Madame Masque","Dynamo pourpre","Blizzard","M.O.D.O.K.","Le Fantôme (Ghost)","Le Contrôleur","Laser vivant"],"0-1A 0-2A 0-4F 3-0E 3-4E 3-7F 5-0E 2-6A 8-0E 10-0E 11-0E 12-0E 13-0E","904913","",["Rick Jones","Black Widow"]],
"Spectacular Spider-Man, saison 2":["","Greg Weisman et Victor Cook (développement)","Entre Gwen Stacy et Liz Allan, Peter affronte de nouveaux ennemis et une guerre des gangs dont le vrai meneur est le Bouffon vert.",["Spider-Man","Gwen Stacy","Liz Toomes","Harry Osborn","Venom","Mystério","Kraven le chasseur","Le Bricoleur","Silver Sable","Molten Man","Tombstone","Docteur Octopus","Silvermane","Le Bouffon vert","La Chatte noire","Mary Jane Watson"],"0-1L 0-2L 2-9F 4-0E 5-0E 6-0E 7-5A 8-12F 12-10E 10-11E 13-0E 13-3F 0-15A 14-0L","26496","",["Tante May","J. Jonah Jameson","Electro","L'Homme-sable","Le Rhino","Le Lézard","Le Vautour","Calypso","Le Chacal","Hydro-Man","Hammerhead","Flash Thompson / Agent Venom"]],
"The Super Hero Squad Show, saison 1":["","Matt Wayne (développement), Film Roman et Marvel Animation","Dans une ville de héros miniatures, l'équipe d'Iron Man doit ramasser les éclats de l'épée de l'Infini avant Fatalis.",["Iron Man","Hulk","Thor","Wolverine","Silver Surfer","Falcon / Captain America","Captain America","Captain Marvel","Reptil","Docteur Fatalis","M.O.D.O.K.","Abomination","Galactus","Scarlet Witch"],"0-2A 0-1A 0-3A 0-4A 0-5A 6-0M 7-0A 8-3A 9-0E 9-10M 9-11M 12-4M","91119","",["Black Widow","Sif"]],
"Black Panther (2010)":["","Reginald Hudlin (développement et scénario), Marvel Knights Animation","Devenu roi après l'assassinat de son père, T'Challa recherche le meurtrier pendant que Klaue rassemble des mercenaires pour envahir le Wakanda.",["Black Panther","Shuri","Tornade","Ramonda","T'Chaka","Ulysses Klaue","Le Fléau","Batroc","Everett Ross"],"0-1F 0-3F 0-4F 0-2L 5-4E 5-0E 6-0E 7-5A 8-0A","21127","",["Cyclope","Diablo (Kurt Wagner)","Wolverine","Captain America"]],
"Marvel Anime : Iron Man":["","Yūzō Satō (réalisation), Warren Ellis (histoire), studio Madhouse","Venu au Japon inaugurer un réacteur et présenter l'armure qui doit le remplacer, Tony Stark la voit se retourner contre lui.",["Iron Man","Pepper Potts / Rescue","Ho Yinsen","Wolverine"],"0-1L 2-0E 3-0A","101001","",[]],
"Avengers : L’Équipe des super-héros, saison 1":["","Ciro Nieli, Joshua Fine et Christopher Yost (développement), Marvel Animation","Une évasion massive des prisons de super-vilains pousse Iron Man, Thor, Hulk, Ant-Man et la Guêpe à fonder les Vengeurs.",["Iron Man","Captain America","Thor","Hulk","Ant-Man (Hank Pym)","La Guêpe","Black Panther","Hawkeye","Loki","L'Enchanteresse","Baron Zemo (Heinrich)","Le Leader","Kang le Conquérant","Ultron","Black Widow","Graviton"],"0-1A 4-5L 2-8F 8-9A 10-1E 11-3E 12-0E 13-4E 6-0A 7-14L 15-2E","8096","",["Nick Fury","Maria Hill","Crâne rouge","L'Homme absorbant","Le Fantôme (Ghost)","Mockingbird"]],
"The Super Hero Squad Show, saison 2":["","Matt Wayne (développement), Film Roman et Marvel Animation","Les gemmes de l'Infini attirent Thanos, et l'escouade voyage dans l'espace, les dimensions et le temps avant d'affronter un Surfer corrompu.",["Iron Man","Hulk","Thor","Wolverine","Falcon / Captain America","Scarlet Witch","Silver Surfer","Thanos","Adam Warlock","Captain America","Docteur Fatalis"],"0-5A 0-2A 0-1A 0-3A 0-4A 7-0E 6-7E 6-0E 8-7E 9-0M","91119","",["Reptil","Captain Marvel","Galactus"]],
"Marvel Anime : Wolverine":["","Hiroshi Aoyama (réalisation), Kengo Kaji (scénario), studio Madhouse","Logan apprend que Mariko, disparue depuis un an, doit être mariée de force à un chef yakuza, et part la chercher au Japon.",["Wolverine","Mariko Yashida","Shingen Yashida","Yukio","Hideki Kurohagi","Omega Red","Kikyo Mikage","Cyclope"],"0-1L 2-1F 2-0E 2-4A 3-0A 5-0E 6-0E 7-0A","101001","",[]],
"Marvel Anime : X-Men":["","Fuminori Kizaki (réalisation), studio Madhouse","Après la mort de Jean Grey, Xavier réunit les X-Men au Japon, où une jeune mutante a été enlevée par des trafiquants d'organes.",["Professeur X","Cyclope","Wolverine","Tornade","Le Fauve","Emma Frost","Armor","Jean Grey","Mastermind"],"0-1M 1-7L 2-6M 3-1A 4-0A 5-1A 8-0E 8-7E","101001","",[]],
"Marvel Anime : Blade":["","Kenta Fukasaku (histoire), studio Madhouse","Blade, mi-homme mi-vampire, débarque au Japon sur la piste de Deacon Frost, le vampire qui a tué sa mère.",["Blade","Deacon Frost","Wolverine"],"0-1E 2-0A","101001","",[]],
"Iron Man : Armored Adventures, saison 2":["","Christopher Yost, Craig Kyle et l’équipe de Method Animation (développement)","Justin Hammer et Stane se disputent la technologie de Stark, Rhodey devient War Machine, et les Makluans reviennent réclamer leurs anneaux.",["Iron Man","War Machine","Pepper Potts / Rescue","Howard Stark","Le Mandarin","Justin Hammer","Obadiah Stane","Black Widow","Hawkeye","Docteur Fatalis","Magneto","Nick Fury","Le Penseur fou","Madame Masque","Hulk"],"0-1A 0-2L 0-3F 4-3E 5-0E 6-13F 7-8A 9-0E 10-0E 11-0A 12-0E 14-0A","904913","",["Le Fantôme (Ghost)","Maria Hill","Black Panther","Jean Grey","Professeur X","Rick Jones"]],
"Avengers : L’Équipe des super-héros, saison 2":["","Ciro Nieli, Joshua Fine et Christopher Yost (développement), Marvel Animation","Rejoints par Captain Marvel et la Vision, les Vengeurs doivent faire face aux Skrulls infiltrés, aux Krees, à Galactus et à la menace de Surtur.",["Iron Man","Captain America","Thor","Hulk","Hawkeye","Black Panther","La Guêpe","Captain Marvel","Vision","Docteur Fatalis","Red Hulk","Crâne rouge","Surtur","Galactus","Winter Soldier","Ant-Man (Scott Lang)"],"0-1A 7-0A 8-6A 9-0E 10-3E 11-1E 12-2E 13-0E 1-14A 15-4A","8096","",["Ant-Man (Hank Pym)","Spider-Man","Wolverine","Luke Cage","Iron Fist","Quake","Beta Ray Bill","Falcon / Captain America","Star-Lord"]],
"Ultimate Spider-Man, saison 1":["","Marvel Animation et Film Roman","Nick Fury propose à Spider-Man de se former au S.H.I.E.L.D. avec Nova, White Tiger, Iron Fist et Luke Cage, pendant que Norman Osborn convoite son sang.",["Spider-Man","Nick Fury","Nova (Sam Alexander)","White Tiger","Iron Fist","Luke Cage","Le Bouffon vert","Docteur Octopus","Harry Osborn","Venom","Tante May","Mary Jane Watson","Phil Coulson"],"0-1M 0-2A 0-3A 0-4A 0-5A 6-0E 7-6E 6-8F 9-8A 10-0F 0-11A 0-8A 12-0M","12041","",[]],
"Ultimate Spider-Man, saison 2":["","Marvel Animation et Film Roman","L'équipe s'installe chez Peter, Octopus fabrique des sérums animaux et réunit les Sinister Six.",["Spider-Man","Nova (Sam Alexander)","White Tiger","Iron Fist","Luke Cage","Docteur Octopus","Le Lézard","Electro","Le Rhino","Kraven le chasseur","Le Scarabée","Le Scorpion","Le Bouffon vert","Tante May"],"0-13F 0-1A 0-2A 0-3A 0-4A 5-6M 5-7M 5-8M 9-2E 11-3E 10-0E 12-0E","12041","",["Harry Osborn","Venom","Nick Fury"]],
"Avengers Assemble, saison 1":["","Man of Action (développement des deux premières saisons), Marvel Animation","Le Faucon rejoint les Vengeurs au moment où Crâne rouge réunit contre eux une « Cabale » de super-vilains.",["Iron Man","Captain America","Thor","Hulk","Black Widow","Hawkeye","Falcon / Captain America","Crâne rouge","M.O.D.O.K.","Attuma","Dracula","Hyperion","Docteur Fatalis"],"0-1A 6-0A 4-5A 2-3A 7-1E 8-7A 9-7A 10-7A 11-7A 12-0E","12041","",["Super-Adaptoïde"]],
"Hulk and the Agents of S.M.A.S.H., saison 1":["","Paul Dini et Henry Gilroy (développement), Marvel Animation","Hulk, She-Hulk, Red Hulk, Skaar et Rick Jones, devenu A-Bomb, forment une équipe filmée en permanence par les drones d'une émission en ligne.",["Hulk","She-Hulk","Red Hulk","Rick Jones","Skaar","Le Leader"],"0-1F 0-2A 0-3A 0-4F 5-0E 4-5A","12041","",[]],
"Marvel Disk Wars: The Avengers":["","Toshiaki Komura (réalisation), Toei Animation","Loki enferme les Vengeurs et les super-vilains dans des disques ; cinq enfants sont désormais les seuls à pouvoir faire sortir les héros, quelques minutes à la fois.",["Iron Man","Captain America","Thor","Hulk","La Guêpe","Akira Akatsuki","Hikaru Akatsuki","Loki","Spider-Man","Wolverine","Deadpool"],"5-6F 5-0A 6-2A 7-2F 7-0E 1-0A 0-3A 0-4A","14042","",["Falcon / Captain America","War Machine","Nova (Sam Alexander)","Cyclope","Doctor Strange"]],
"Ultimate Spider-Man, saison 3":["","Marvel Animation et Film Roman","Sous le titre Web-Warriors : Spider-Man forme de nouveaux héros et poursuit le Bouffon vert à travers les réalités, à la rencontre d'autres Spider-Men.",["Spider-Man","Flash Thompson / Agent Venom","Amadeus Cho","Ka-Zar","Cloak","Dagger","Le Bouffon vert","Miles Morales","Spider-Man 2099","Spider-Man Noir","Spider-Ham","Electro","Arnim Zola","Nick Fury","Tante May"],"0-1A 0-2A 4-5A 0-3A 6-0E 0-7A 0-8A 0-9A 0-10A 11-0E 12-0E 13-0M 14-0F","12041","",["Nova (Sam Alexander)","White Tiger","Iron Fist","Luke Cage"]],
"Avengers Assemble, saison 2":["","Man of Action (développement des deux premières saisons), Marvel Animation","Thanos cherche les gemmes de l'Infini, puis une équipe venue d'un monde détruit, le Squadron Supreme, veut s'emparer de la Terre.",["Iron Man","Captain America","Thor","Hulk","Black Widow","Hawkeye","Falcon / Captain America","Ant-Man (Scott Lang)","Thanos","Ultron","Hyperion","Proxima Midnight","Corvus Glaive","Ebony Maw","Crâne rouge"],"0-1A 7-0A 8-0E 8-14M 8-11M 8-12M 8-13M 9-1E 10-2E","12041","",["Black Dwarf (Cull Obsidian)"]],
"Hulk and the Agents of S.M.A.S.H., saison 2":["","Paul Dini et Henry Gilroy (développement), Marvel Animation","De retour sur Terre, les agents de S.M.A.S.H. sont pourchassés après un coup monté du Leader, qui va ensuite réécrire l'histoire.",["Hulk","She-Hulk","Red Hulk","Rick Jones","Skaar","Le Leader","Ronan l'Accusateur"],"0-1F 0-2A 0-3A 0-4F 5-0E 6-0E","12041","",[]],
"Guardians of the Galaxy (2015), saison 1":["","Marty Isenberg (développement), Marvel Animation","Les Gardiens mettent la main sur un cube spartax qui mène à la Graine cosmique, capable de créer un nouvel univers.",["Star-Lord","Gamora","Drax le Destructeur","Rocket Raccoon","Groot","Thanos","Ronan l'Accusateur","Nebula","Yondu","Le Collectionneur","J'son","Cosmo"],"0-1A 0-2A 3-4A 0-3A 5-1F 5-0E 7-1F 8-0A 6-2E 10-0F 11-3A 9-4E","17628","",[]],
"Ultimate Spider-Man, saison 4":["","Marvel Animation et Film Roman","Contre les Sinister Six de Docteur Octopus et d'HYDRA, Spider-Man s'entoure d'araignées : Agent Venom, Iron Spider, Miles Morales et Scarlet Spider.",["Spider-Man","Flash Thompson / Agent Venom","Amadeus Cho","Miles Morales","Ben Reilly (Scarlet Spider)","Kaine","Docteur Octopus","Arnim Zola","Crossbones","Morbius","Carnage","Mary Jane Watson","Harry Osborn","Madame Web","Spider-Gwen / Ghost-Spider","Le Bouffon vert"],"0-1A 0-2A 0-3M 0-4A 6-4M 5-0E 6-7A 8-9A 10-11A 0-11A 0-12A 13-0M 3-14A 15-0E","12041","",["Le Rhino","Kraven le chasseur","Hydro-Man","Electro","Tante May"]],
"Avengers Assemble, saison 3":["","Man of Action (développement des deux premières saisons), Marvel Animation","Sous le titre Ultron Revolution : Ultron revient, les brumes térigènes réveillent des Inhumains et Zemo rassemble les Maîtres du mal.",["Iron Man","Captain America","Thor","Hulk","Black Widow","Hawkeye","Falcon / Captain America","Ant-Man (Scott Lang)","Ultron","Baron Zemo (Helmut)","Moonstone","Red Hulk","Ms. Marvel","Flèche noire"],"0-1A 8-0E 9-1E 9-10M 11-3A 12-0A 8-13E 7-5A","12041","",[]],
"Guardians of the Galaxy (2015), saison 2":["","Marty Isenberg (développement), Marvel Animation","Après une alliance avec les Vengeurs contre le Maître de l'Évolution, les Gardiens voient naître Adam Warlock.",["Star-Lord","Gamora","Drax le Destructeur","Rocket Raccoon","Groot","Le Maître de l'Évolution","Adam Warlock","Magus","Yondu","J'son","Mantis"],"0-1A 0-2A 3-4A 0-3A 5-0E 6-7F 9-6E 9-0F 8-6E 10-2A","17628","",[]],
"Avengers Assemble, saison 4":["","Man of Action (développement des deux premières saisons), Marvel Animation","Sous le titre Secret Wars : le Beyonder fond des lieux arrachés à tout l'univers en une planète, Battleworld.",["Captain America","Thor","Ant-Man (Scott Lang)","Captain Marvel","Ms. Marvel","Vision","La Guêpe","Jane Foster","Le Beyonder","Loki","Le Leader","Arnim Zola","L'Enchanteresse","L'Exécuteur","Kang le Conquérant","Iron Man"],"0-15A 7-1A 3-4M 9-8A 9-1F 8-0E 10-6E 11-0E 12-13A 14-5E 2-6A","12041","",["Hulk","Black Widow","Hawkeye"]],
"Marvel Future Avengers, saison 1":["","Yūzō Satō (réalisation), Ryū King (scénario), studio Madhouse","Trois adolescents modifiés par HYDRA, élevés dans l'idée que les Vengeurs sont les méchants, changent de camp et deviennent leurs apprentis.",["Makoto","Adi","Chloe","Iron Man","Captain America","Thor","Hulk","La Guêpe","Crâne rouge"],"0-1A 0-2A 3-0M 4-1A 7-2A 5-0A 6-1A 8-3E 8-0E","17741","",[]],
"Spider-Man (2017), saison 1":["","Kevin Shinick (développement), Marvel Animation","Élève d'Horizon High, un lycée pour surdoués, Peter Parker apprend à être Spider-Man aux côtés de Gwen, Miles, Anya et Harry.",["Spider-Man","Miles Morales","Gwen Stacy","Araña / Spider-Girl","Harry Osborn","Max Modell","Tante May","Le Bouffon vert","Le Chacal","Docteur Octopus","Venom","Le Vautour","Alistair Smythe","Le Scorpion","La Chatte noire","Kraven le chasseur"],"0-1A 0-2A 0-3A 0-4A 5-0M 6-0F 7-4F 7-0E 8-0E 9-0E 10-0E 11-0E 12-0E 13-0E 14-0A 15-0E","17628","",["Flash Thompson / Agent Venom","Liz Toomes","Robbie Robertson","Iron Man","Hulk","Black Widow","L'Homme-sable","Le Rhino","Le Lézard","Crossbones","Oncle Ben"]],
"Les Nouveaux Héros, la série, saison 1":["","Mark McCorkle, Bob Schooley et Nick Filippi, Disney Television Animation","Après le film, Hiro reconstruit Baymax, retrouve son équipe et découvre qu'un mystérieux Obake manœuvre dans l'ombre à San Fransokyo.",["Hiro Hamada","Baymax","GoGo Tomago","Wasabi","Honey Lemon","Fred (Fredzilla)","Tante Cass","Alistair Krei","Obake"],"0-1A 0-2A 0-3A 0-4A 0-5A 6-0F 8-0E 7-0A","14123","",[]],
"Guardians of the Galaxy (2015), saison 3":["","Marty Isenberg (développement), Marvel Animation","Sous le titre Mission Breakout : accusés par le Collectionneur, les Gardiens prennent la fuite, puis découvrent un complot contre Asgard.",["Star-Lord","Gamora","Drax le Destructeur","Rocket Raccoon","Groot","Le Collectionneur","Phyla-Vell","Venom","Carnage","Spider-Man"],"0-1A 0-2A 3-4A 0-3A 5-0E 6-1A 9-0A 7-9E 8-9E","17628","",[]],
"Spider-Man (2017), saison 2":["","Kevin Shinick (développement), Marvel Animation","Octopus prend le corps de Peter et devient le Superior Spider-Man, tandis qu'une « île aux araignées » et un Roi des Bouffons menacent la ville.",["Spider-Man","Miles Morales","Spider-Gwen / Ghost-Spider","Araña / Spider-Girl","Docteur Octopus","Le Vautour","J. Jonah Jameson","Ms. Marvel","Silver Sable","Silvermane","M.O.D.O.K.","Monica Rappaccini","Le Caméléon","Electro","Le Bricoleur","Cloak"],"0-1A 0-2A 0-3A 4-0E 5-0E 6-0E 7-0A 8-9F 11-10A 12-0E 13-0E 14-0E 15-1A","17628","",["Dagger","Le Scarabée","Captain America","Captain Marvel","Harry Osborn"]],
"Marvel Future Avengers, saison 2":["","Yūzō Satō (réalisation), Ryū King (scénario), studio Madhouse","La brume térigène fait apparaître de nouveaux pouvoirs sur Terre, et la famille royale des Inhumains réclame ceux qui les reçoivent.",["Makoto","Adi","Chloe","Iron Man","Captain America","Flèche noire","Médusa","Ms. Marvel"],"0-1A 0-2A 3-0M 5-6L 5-4E 7-2A","17741","",[]],
"Avengers Assemble, saison 5":["","Man of Action (développement des deux premières saisons), Marvel Animation","Sous le titre Black Panther's Quest : T'Challa affronte en secret un Conseil de l'ombre qui veut s'emparer d'une couronne contenant la mémoire des morts.",["Black Panther","Shuri","Captain America","Black Widow","Iron Man","M'Baku","Killmonger","Baron Zemo (Helmut)","Madame Masque","Ulysses Klaue","Thor","Hulk"],"0-1F 0-2A 5-0E 6-0E 7-2E 8-1E 9-0A 3-0E 4-2A","12041","",[]],
"Les Nouveaux Héros, la série, saison 2":["","Mark McCorkle, Bob Schooley et Nick Filippi, Disney Television Animation","Des monstres apparaissent en ville autour du laboratoire Sycorax de Liv Amara, puis les héros se retrouvent en fuite.",["Hiro Hamada","Baymax","GoGo Tomago","Wasabi","Honey Lemon","Fred (Fredzilla)","Tante Cass","Liv Amara","Alistair Krei"],"0-1A 0-2A 0-3A 0-4A 0-5A 6-0F 7-0E 8-0A","14123","",[]],
"Spider-Man (2017), saison 3":["","Kevin Shinick (développement), Marvel Animation","Sous le titre Maximum Venom : Venom appelle sur Terre les Klyntar, l'espèce des symbiotes, pendant qu'un complot vise Max Modell.",["Spider-Man","Miles Morales","Spider-Gwen / Ghost-Spider","Araña / Spider-Girl","Harry Osborn","Max Modell","Venom","Le Lézard","Le Bouffon vert","Baron Mordo","Doctor Strange","Ironheart","Moon Knight","Thor","Star-Lord"],"0-1A 0-2A 0-3A 4-0A 5-0M 6-0E 7-5E 8-4F 9-10E 11-0A 12-0A 13-0A 14-0A","17628","",["Amadeus Cho","Groot"]],
"Les Nouveaux Héros, la série, saison 3":["","Mark McCorkle, Bob Schooley et Nick Filippi, Disney Television Animation","La dernière saison, en épisodes courts et plus comiques, voit les membres de l'équipe chercher leur voie après leurs études.",["Hiro Hamada","Baymax","GoGo Tomago","Wasabi","Honey Lemon","Fred (Fredzilla)","Tante Cass","Alistair Krei"],"0-1A 0-2A 0-3A 0-4A 0-5A 6-0F 7-5A","14123","",[]],
"M.O.D.O.K.":["","Jordan Blum et Patton Oswalt (création), animation image par image de Stoopid Buddy Stoodios","Évincé de son organisation en faillite, M.O.D.O.K. doit composer avec sa famille et sa crise de la quarantaine sans renoncer à conquérir le monde.",["M.O.D.O.K.","Jodie Tarleton","Melissa Tarleton","Lou Tarleton","Monica Rappaccini","Super-Adaptoïde","Iron Man"],"0-1L 0-2F 0-3F 1-2F 4-0E 5-0A 0-6E","1226","",[]],
"Spidey et ses amis extraordinaires, saison 1":["","Harrison Wilcox (direction de la série), Atomic Cartoons et Marvel","Peter, Gwen et Miles, encore écoliers, forment l'équipe Spidey et déjouent les mauvais tours de Rhino, Doc Ock et le Bouffon vert.",["Spider-Man","Miles Morales","Spider-Gwen / Ghost-Spider","Tante May","Le Rhino","Docteur Octopus","Le Bouffon vert","Black Panther","Hulk","Ms. Marvel"],"0-1A 0-2A 1-2A 3-0F 4-0E 5-0E 6-1E 7-0A 8-1A 9-2A","21642","",[]],
"Hit-Monkey, saison 1":["","Will Speck et Josh Gordon (création)","Un macaque japonais, seul survivant de sa tribu après un massacre, devient tueur à gages, hanté par l'assassin qui devait se cacher chez les siens.",["Hit-Monkey","Bryce Fowler","Haruka","Akiko Yokohama","Lady Bullseye","Silver Samurai"],"1-0M 0-3A 2-0A 4-0E 5-0E","1226","",[]],
"Spidey et ses amis extraordinaires, saison 2":["","Harrison Wilcox (direction de la série), Atomic Cartoons et Marvel","Les toiles lumineuses font leur apparition : l'équipe Spidey continue de protéger la ville avec de nouveaux équipements et de nouveaux amis.",["Spider-Man","Miles Morales","Spider-Gwen / Ghost-Spider","Iron Man","Ant-Man (Scott Lang)","La Guêpe","Reptil","Docteur Octopus","Le Bouffon vert","L'Homme-sable","Electro","La Chatte noire"],"0-1A 0-2A 1-2A 3-0A 4-5A 6-1A 7-0E 8-0E 9-0E 10-2E","21642","",[]],
"Moon Girl and Devil Dinosaur, saison 1":["","Steve Loter, Jeffrey M. Howard et Kate Kondell (développement), Disney Television Animation","Lunella Lafayette, treize ans, ouvre par accident un portail d'où sort un tyrannosaure rouge, et devient avec lui la protectrice du Lower East Side.",["Moon Girl","Devil Dinosaur","Casey Calderon","Mimi Lafayette","Aftershock","Le Beyonder","Bill Foster"],"0-1A 0-2A 3-0F 4-0E 5-0A 6-0M","32102","",[]],
"Spidey et ses amis extraordinaires, saison 3":["","Harrison Wilcox (direction de la série), Atomic Cartoons et Marvel","Les trois amis peuvent désormais se changer en dinosaures grâce à leurs « Dino-Webs ».",["Spider-Man","Miles Morales","Spider-Gwen / Ghost-Spider","La Chose","H.E.R.B.I.E.","Squirrel Girl","White Tiger","Docteur Octopus","Le Bouffon vert","Arnim Zola","Le Piégeur","Le Lézard"],"0-1A 0-2A 1-2A 3-4A 5-2A 6-1A 7-0E 8-0E 9-0E 10-0E 11-1E","21642","",[]],
"Moon Girl and Devil Dinosaur, saison 2":["","Steve Loter, Jeffrey M. Howard et Kate Kondell (développement), Disney Television Animation","L'héroïne et son dinosaure sont au sommet de leur forme, mais la double vie de Lunella pèse de plus en plus sur sa famille.",["Moon Girl","Devil Dinosaur","Casey Calderon","Mimi Lafayette","Aftershock","Le Beyonder","Molecule Man","Nick Fury"],"0-1A 0-2A 3-0F 6-5E 6-0E 5-0A 7-0A 4-0E","32102","",["Falcon / Captain America"]],
"Hit-Monkey, saison 2":["","Will Speck et Josh Gordon (création)","Renvoyé sur Terre par le Diable pour pousser Monkey à tuer encore, Bryce le suit jusqu'à New York, où l'attend sa propre fille.",["Hit-Monkey","Bryce Fowler"],"1-0M","1226","",[]],
"Spidey et ses amis extraordinaires, saison 4":["","Harrison Wilcox (direction de la série), Atomic Cartoons et Marvel","L'équipe Spidey ajoute à son équipement les « Water Webs », des toiles pour les aventures aquatiques.",["Spider-Man","Miles Morales","Spider-Gwen / Ghost-Spider","Captain America","Jeff le requin terrestre","Reptil","Black Panther","Docteur Octopus","Le Rhino","Le Lézard","Hydro-Man"],"0-1A 0-2A 1-2A 3-0A 4-2A 5-1A 6-0A 7-0E 8-0E 9-1E 10-0E","21642","",[]],
"Iron Man and His Awesome Friends":["","Michael Dowding (réalisation), Sean Coyle (direction de la série), Marvel et Atomic Cartoons","Tony Stark, Riri Williams et Amadeus Cho, jeunes inventeurs en armure, résolvent ensemble les problèmes de leur ville.",["Iron Man","Ironheart","Amadeus Cho","Vision","Falcon / Captain America","Black Panther","Araña / Spider-Girl","Hawkeye","Thor","Ant-Man (Scott Lang)","Ultron","L'Homme absorbant","Howard Stark"],"0-1A 0-2A 1-2A 3-0A 4-0A 5-0A 12-0F 10-0E 11-2E","21642","",[]],
"Spidey et ses amis extraordinaires, saison 5":["","Harrison Wilcox (direction de la série), Atomic Cartoons et Marvel","Avec les « Rescue Webs », la cinquième saison met l'équipe Spidey au service des secours.",["Spider-Man","Miles Morales","Spider-Gwen / Ghost-Spider","Docteur Octopus","Le Bouffon vert","Le Rhino","Silk","Rocket Raccoon","Groot","Jeff le requin terrestre","Arnim Zola"],"0-1A 0-2A 1-2A 3-0E 4-0E 5-0E 6-2A 7-8A 9-0A 10-0E","21642","",[]],
"What The--?!":["","Alex Kropniak et l’équipe de Marvel.com","Des figurines animées image par image parodient l'actualité de Marvel, ses films et ses grandes sagas.",["M.O.D.O.K.","Deadpool","Iron Man","Captain America","Wolverine","Cyclope","Doctor Strange","Thanos"],"0-2E 4-5E 7-3E","93342","",[]],
"The Fury Files":["","Marvel Entertainment et Marvel Animation","Nick Fury ouvre les dossiers du S.H.I.E.L.D. sur des héros et des vilains, en quelques minutes chacun.",["Nick Fury","Iron Fist","Luke Cage","Nova (Sam Alexander)","White Tiger","Hawkeye","Black Panther","Docteur Octopus","Phil Coulson","Le Bouffon vert","Red Hulk","Skaar","She-Hulk","Le Leader"],"0-8A 0-1M 0-2M 0-3M 0-4M 0-7E 0-9E","12041","",[]],
"Phinéas et Ferb : Mission Marvel":["","Robert F. Hughes et Sue Perrotto (réalisation)","Un rayon venu de l'invention de Doofenshmirtz prive les héros de leurs pouvoirs ; Phinéas et Ferb se mettent en tête de les leur rendre.",["Iron Man","Spider-Man","Hulk","Thor","Nick Fury","Crâne rouge","Venom","M.O.D.O.K."],"0-1A 0-2A 0-3A 0-4A 5-0E 6-1E 7-2E 5-7A","78210","",[]],
"LEGO Marvel Super Heroes: Maximum Overload":["","The LEGO Group et Marvel, studio Arc Productions","Loki lance sur les vilains des boules de neige enchantées qui décuplent leurs pouvoirs.",["Spider-Man","Iron Man","Thor","Loki","Nick Fury","Docteur Octopus","Venom","Le Mandarin","Abomination","Iron Fist","Hulk","Captain America","Black Widow","Wolverine","Pepper Potts / Rescue","Falcon / Captain America"],"3-2F 3-5M 6-0E 5-0E 7-1E 8-10E 1-9A 1-14L 4-0A 11-12A 11-13A","13122","",[]],
"Marvel's Guardians of the Galaxy Shorts":["","Marvel Animation","Les origines de chacun des Gardiens, puis la recherche des pièces pour réparer leur vaisseau, échoué sur Terre.",["Star-Lord","Gamora","Drax le Destructeur","Rocket Raccoon","Groot","Thanos","M.O.D.O.K.","Man-Thing"],"0-1A 0-2A 0-3A 0-4A 3-4A 5-1F 5-2E 6-0E","17628","",[]],
"LEGO Marvel Super Heroes: Avengers Reassembled!":["","The LEGO Group et Marvel","Pendant une fête à la tour, Ultron prend le contrôle de l'armure d'Iron Man.",["Iron Man","Captain America","Thor","Hulk","Black Widow","Hawkeye","Vision","Ant-Man (Scott Lang)","Ultron","Yellowjacket (Darren Cross)","Baron Strucker","Spider-Man","Amadeus Cho"],"0-1A 8-0E 8-9A 9-7E 10-1E 6-0A 7-0A 11-12A 2-3A 4-5A","13122","",[]],
"Marvel Funko Shorts":["","Funko Animation Studios","Les héros Marvel, avec la grosse tête des figurines Funko Pop, dans de brèves aventures comiques.",["Spider-Man","Iron Man","Loki"],"0-1A 2-0E 2-1E","16147","",[]],
"Marvel's Rocket & Groot":["","Chris « Doc » Wyatt et Kevin Burke","Avant les Gardiens, Rocket et Groot enchaînent les petits boulots pour s'offrir un nouveau vaisseau.",["Rocket Raccoon","Groot"],"0-1A","17628","",[]],
"Marvel's Avengers: Secret Wars Shorts":["","Kevin Shinick (production), Marvel Animation","Kamala Khan vit son premier jour parmi les Vengeurs et fait la connaissance de ses nouveaux équipiers.",["Ms. Marvel","Captain America","Black Panther","Captain Marvel","Ant-Man (Scott Lang)","La Guêpe","Vision"],"0-1A 0-2A 0-3A 0-4A 0-5A 0-6A","12041","",[]],
"Marvel's Ant-Man":["","Ugo Bienvenu et Kevin Manach (réalisation), Brian Wysol (scénario)","Scott Lang jongle entre sa fille Cassie et son ennemi Yellowjacket, en rétrécissant et en grandissant.",["Ant-Man (Scott Lang)","Stature / Stinger","Yellowjacket (Darren Cross)"],"0-1F 2-0E","TRN726","",[]],
"Marvel Super Hero Adventures":["","Svend Gregori (réalisation), Atomic Cartoons","Des courts métrages pour les tout-petits : Spider-Man et ses amis héros règlent les bêtises des vilains et apprennent à bien se conduire.",["Spider-Man","Iron Man","Captain America","Hulk","Thor","Black Panther","Captain Marvel","Ms. Marvel","Miles Morales","Ant-Man (Scott Lang)","La Guêpe","Groot","Ultron","Loki","Le Bouffon vert","Docteur Octopus"],"0-1A 0-2A 0-3A 0-4A 0-5A 0-6A 0-7A 0-8A 0-9A 0-10A 0-11A 12-0E 13-0E 14-0E 15-0E","17154","",["Reptil","Morgane la Fée","Doctor Strange","La Femme invisible","Nebula","Rocket Raccoon","She-Hulk","Electro","Swarm"]],
"LEGO Marvel Super Heroes: Guardians of the Galaxy – The Thanos Threat":["","The LEGO Group et Marvel","Les Gardiens de la Galaxie et les alliés de Thanos se disputent un artefact, la « Build Stone ».",["Star-Lord","Gamora","Drax le Destructeur","Rocket Raccoon","Groot","Mantis","Thanos","Ronan l'Accusateur","Nebula","Yondu","Thor"],"0-1A 0-2A 0-3A 0-4A 0-5A 6-1F 6-7A 7-0E 9-0F 8-1F 6-2E 10-4A","13122","",[]],
"Baymax and (courts métrages)":["","Disney Television Animation","Six courts métrages : Baymax passe un moment avec chacun de ses amis.",["Hiro Hamada","Baymax","GoGo Tomago","Wasabi","Honey Lemon","Fred (Fredzilla)","Tante Cass"],"0-1A 0-2A 0-3A 0-4A 0-5A 0-6F","14123","",[]],
"LEGO Marvel Super Heroes: Black Panther – Trouble in Wakanda":["","The LEGO Group et Marvel","Klaue et Killmonger reviennent piller le vibranium du Wakanda, avec l'aide de Thanos.",["Black Panther","Okoye","Shuri","Ulysses Klaue","Killmonger","Thanos","Doctor Strange","Iron Man","Captain America","Thor","Hulk","Black Widow"],"0-2F 0-1A 4-0E 3-4A 5-4A 5-7E 6-0A 8-0A 10-0A 9-5E 11-8A","13122","",[]],
"Marvel Rising : Initiation":["","Mairghread Scott (scénario), Marvel Animation et Passion Pictures","Accusée de la mort de son ami Kevin, Ghost-Spider est en fuite, pendant que de jeunes héros cherchent à l'arrêter.",["Spider-Gwen / Ghost-Spider","Quake","Patriot (Rayshaun Lucas)","Ms. Marvel","Squirrel Girl","Sheath","Mary Jane Watson"],"1-2A 3-4A 1-0E 3-0E 5-0E 6-0A","18878","",[]],
"Baymax Dreams":["","Disney Television Animation","Que rêve un robot infirmier ? De moutons maléfiques, de punaises de lit ou d'un Mochi géant.",["Baymax","Hiro Hamada","Fred (Fredzilla)"],"0-1A 0-2A","14123","",[]],
"Big Chibi 6 The Shorts":["","Disney Television Animation","Les six héros en version « chibi », tout petits et très ronds, dans des gags du quotidien.",["Hiro Hamada","Baymax","GoGo Tomago","Wasabi","Honey Lemon","Fred (Fredzilla)"],"0-1A 0-2A 0-3A 0-4A 0-5A","14123","",[]],
"Marvel Rising : Chasing Ghosts":["","Alfred Gimeno (réalisation), Mairghread Scott (scénario)","Ghost-Spider, toujours recherchée, s'allie aux Secret Warriors contre Exile et Sheath.",["Spider-Gwen / Ghost-Spider","Ms. Marvel","Squirrel Girl","Quake","Patriot (Rayshaun Lucas)","Inferno (Dante Pertuz)","America Chavez","Exile","Sheath","Lockjaw"],"0-1A 0-2A 0-3A 0-6A 1-2A 3-4A 5-1A 7-0E 8-0E 7-8A 9-1A","18878","",[]],
"Spider-Ham: Caught in a Ham":["","Miguel Jiron (réalisation et scénario)","Au moment de manger un hot-dog, Spider-Ham est enlevé par le Docteur Crawdaddy.",["Spider-Ham","Docteur Crawdaddy"],"1-0E","sv","",[]],
"Marvel Rising : Heart of Iron":["","Sol Choi et Alfred Gimeno (réalisation), Margaret Dunlap (scénario)","Hala l'Accusatrice enlève l'intelligence artificielle A.M.I., meilleure amie de Riri Williams, qui devient Ironheart pour la sauver.",["Ironheart","Hala l'Accusatrice","Spider-Gwen / Ghost-Spider","Captain Marvel","Ms. Marvel","Squirrel Girl","Quake","Patriot (Rayshaun Lucas)","Inferno (Dante Pertuz)","America Chavez","Iron Man"],"0-2A 0-4A 0-5A 0-6A 1-0E 1-3E 3-4M 10-0M 5-9A 8-7A","18878","",[]],
"Baymax & Mochi":["","Disney Television Animation","Baymax veille sur Mochi, le chat de la maison.",["Baymax","Hiro Hamada"],"0-1A","14123","",[]],
"LEGO Marvel Spider-Man: Vexed by Venom":["","The LEGO Group et Marvel","Autour de clés d'accès de la société Roxxon, Spider-Man affronte Venom et le Bouffon vert.",["Spider-Man","Spider-Gwen / Ghost-Spider","Venom","Le Bouffon vert","Docteur Octopus","Mary Jane Watson"],"0-1A 2-0E 3-0E 4-0E 5-0A","13122","",[]],
"Marvel Rising : Battle of the Bands":["","Sol Choi et Alfred Gimeno (réalisation), Mae Catt (scénario)","Screaming Mimi et son groupe attaquent à coups d'ondes sonores le jour du tremplin où joue le groupe de Gwen.",["Spider-Gwen / Ghost-Spider","Ironheart","Ms. Marvel","Squirrel Girl","Inferno (Dante Pertuz)","Patriot (Rayshaun Lucas)","America Chavez","Songbird","Mary Jane Watson"],"0-1A 0-2A 0-3A 0-6A 0-8A 7-0E 4-2A 5-3A","18878","",[]],
"Marvel Rising : Operation Shuri":["","Alfred Gimeno (réalisation), Mae Catt (scénario)","Shuri, la jeune sœur de la Panthère noire, essaie de passer une journée d'adolescente ordinaire avec les Secret Warriors.",["Shuri","Ms. Marvel","Spider-Gwen / Ghost-Spider","Squirrel Girl","America Chavez","Captain Marvel","Black Panther","Mary Jane Watson"],"0-1A 0-2A 0-3A 0-4A 6-0F 5-1M 2-7A","18878","",[]],
"Marvel Rising : Playing with Fire":["","Alfred Gimeno (réalisation), Mae Catt (scénario)","Une jeune voleuse, Zayla, s'empare des pouvoirs d'Inferno, qui n'est pas sûr de vouloir les récupérer.",["Inferno (Dante Pertuz)","Zayla","Ms. Marvel","America Chavez","Spider-Gwen / Ghost-Spider","Squirrel Girl","Lockjaw"],"0-2A 0-4A 0-5A 1-0E 3-2A 6-2A 1-2E","18878","",[]],
"Marvel Battleworld":["","Mark Hoffmeier (scénario), Funko Animation Studios","Thanos veut enfermer héros et vilains de tous les univers sur le Battleworld, à l'aide de pierres qui les emprisonnent.",["Thanos","Corvus Glaive","Iron Man","Captain Marvel","Spider-Ham","Groot","Le Collectionneur"],"0-1M 0-2E 0-3E 3-2A 3-4A 3-5A","TRN896","",[]],
"LEGO Marvel Avengers: Climate Conundrum":["","The LEGO Group et Marvel","Crâne rouge et l'AIM volent la machine à météo de Tony Stark.",["Iron Man","Captain America","Hulk","Black Widow","Hawkeye","War Machine","Thor","Black Panther","Crâne rouge","Justin Hammer","Spider-Man","Captain Marvel","Docteur Octopus"],"0-5A 9-0E 8-1E 8-9A 1-3A 2-4A 6-7A 10-0M 11-0A 12-10E","13122","",[]],
"Meet Spidey and His Amazing Friends":["","Marvel Animation puis Marvel Studios Animation, Atomic Cartoons","De petits épisodes qui présentent Spidey, Spin, Ghost-Spider et leurs amis aux tout-petits.",["Spider-Man","Miles Morales","Spider-Gwen / Ghost-Spider","Hulk","Black Panther","Ms. Marvel","Le Rhino","Docteur Octopus","Le Bouffon vert"],"0-1A 0-2A 0-3A 0-4A 0-5A 6-0E 7-0E 8-0E","21642","",[]],
"LEGO Marvel Avengers: Loki in Training":["","Randi Rodrigues (réalisation)","Loki veut entrer chez les Vengeurs et se met à faire le bien, à sa manière.",["Loki","Iron Man","Captain America","Thor","Hulk","Black Widow","Hawkeye","Nick Fury","Thanos","Nebula","Crossbones"],"0-3F 1-2A 8-9F 8-1E 10-2E 7-1A 4-5A 6-5A 0-9E","13122","",["Ghost Rider (Robbie Reyes)"]],
"LEGO Marvel Avengers: Time Twisted":["","Ken Cunningham (réalisation), Gavin Hignight (scénario)","Thanos vole la camionnette d'Ant-Man et son tunnel quantique pour recruter des vilains dans le passé.",["Ant-Man (Scott Lang)","Iron Man","Captain America","Thor","Hulk","Black Widow","Hawkeye","Black Panther","Scarlet Witch","Thanos","Crâne rouge","Obadiah Stane","Ultron","Pepper Potts / Rescue"],"0-1A 9-10A 9-1E 11-1E 13-1L 10-2E 12-8E 5-6A 3-4A 7-2A","13122","",[]],
"Baymax!":["","Don Hall (création), Cirocco Dunlap (scénario), Walt Disney Animation Studios","De retour à San Fransokyo, Baymax soigne les habitants, parfois malgré eux.",["Baymax","Hiro Hamada","Tante Cass"],"0-1A 1-2F 0-2A","14123","",[]],
"LEGO Marvel Avengers: Code Red":["","Ken Cunningham (réalisation), Eugene Son et Harrison Wilcox (scénario)","Le Gardien rouge disparaît au milieu d'une fête, et il n'est pas le seul.",["Black Widow","Red Guardian","Iron Man","Captain America","Falcon / Captain America","Thor","Hulk","Black Panther","Wolverine","Le Collectionneur","Crâne rouge","Red Hulk","Omega Red"],"1-0F 9-1E 9-0E 3-4A 10-3E 8-2A 12-8E 5-6A 7-2A 11-6A","13122","",[]],
"The Spider Within: A Spider-Verse Story":["","Jarelle Dampier (réalisation), Khaila Amazan (scénario)","Seul dans sa chambre, Miles Morales est rattrapé par le poids de sa vie de Spider-Man.",["Miles Morales","Jefferson Davis","Rio Morales"],"1-0F 2-0F 1-2L","sv","",[]],
"LEGO Marvel Avengers: Mission Demolition":["","Ken Cunningham (réalisation), Eugene Son et Harrison Wilcox (scénario)","Un jeune admirateur des héros, devenu Demolition Man, libère sans le vouloir un vilain qui veut en finir avec les Vengeurs.",["Demolition Man","Terrax","Iron Man","Captain America","Thor","Hulk","Black Widow","Vision","Wolverine","La Chose","She-Hulk","Titania","Le Piégeur","Ulysses Klaue","Deadpool","Spider-Gwen / Ghost-Spider"],"0-3M 1-0E 1-2E 11-10E 13-12A 13-11A 9-5A 7-2A 14-8A 4-3A 6-3A 15-0A","13122","",["Falcon / Captain America","Black Panther","Iceberg","Tornade","Gambit","Dazzler","Daredevil","Moon Knight","Moon Girl","Devil Dinosaur","Ghost Rider (Johnny Blaze)","La Femme invisible","Rocket Raccoon","Groot"]],
"Meet Iron Man and His Awesome Friends":["","Marvel Studios Animation, Atomic Cartoons","Tony, Riri et Amadeus se présentent avant le début de leur série : ce sont Iron Man, Ironheart et Iron Hulk.",["Iron Man","Ironheart","Amadeus Cho","Captain America","Black Panther","Thor","Vision","Ultron","Loki","Hawkeye","Araña / Spider-Girl","Ant-Man (Hank Pym)"],"0-1A 0-2A 0-3A 0-4A 0-5A 0-6A 0-9A 0-10A 0-11A 7-0E 8-5F","21642","",[]],
"Spidey and Iron Man: Avengers Team-Up!":["","Becca Topol (réalisation)","Spidey et Iron Man s'unissent contre le Bouffon vert et Ultron.",["Spider-Man","Iron Man","Hulk","Falcon / Captain America","Black Panther","Ms. Marvel","Le Bouffon vert","Ultron"],"0-1A 0-2A 0-3A 0-4A 0-5A 6-0E 7-1E 6-7A","21642","",[]],
"LEGO Marvel Avengers: Strange Tails":["","Ken Cunningham (réalisation), Eugene Son et Henry Gilroy (scénario)","Une influenceuse en quête de célébrité obtient des pouvoirs, et une armée de chats magiques envahit New York.",["Hawkeye","Sphinx","Tigra","La Chatte noire","White Tiger","Black Panther","Iron Man","Captain America","Falcon / Captain America","Thor","Hulk","Black Widow","Magneto","Attuma","Le Fléau","Dents-de-sabre"],"0-2A 0-3A 0-4A 0-5A 1-0E 12-7E 12-14M 12-15M 13-9E 6-7A 8-7A 10-11A","13122","",["Pyro"]],
"Spidey and the Avengers: Halloween Team-Up!":["","Marvel Studios Animation, Atomic Cartoons","Le soir d'Halloween, Spidey et les Vengeurs, déguisés, font face à Hallows' Eve.",["Spider-Man","Iron Man","Captain America","Hulk","La Guêpe","Black Panther","Hallows' Eve"],"0-1A 0-2A 0-3A 0-4A 0-5A 6-0E 6-1E","21642","",[]],
"The Secret Adventures of Captain America":["","James Felder, Ben Raab et Joe Kelly (scénario), John Cassaday (dessin)","En pleine Seconde Guerre mondiale, Captain America part à la rescousse du président Roosevelt, enlevé par Crâne rouge.",["Captain America","Crâne rouge","Nick Fury"],"0-1E 0-2A","exc","",[]],
"Spider-Woman: Agent of S.W.O.R.D.":["","Jeffrey Hedquist (réalisation), Brian Michael Bendis (scénario)","Après l'invasion des Skrulls, Jessica Drew accepte de traquer pour le S.W.O.R.D. les envahisseurs cachés parmi les humains.",["Spider-Woman","Abigail Brand","Viper / Madame Hydra","Wolverine","Luke Cage","Winter Soldier","Captain Marvel","Spider-Man","Yelena Belova","Super-Skrull","Le Fantôme (Ghost)"],"0-1A 0-2E 0-3A 0-4A 0-5A","21127","",[]],
"Astonishing X-Men: Gifted":["","Joss Whedon (scénario), John Cassaday (dessin)","Une scientifique annonce un « remède » contre la mutation, alors que Cyclope et Emma Frost reforment une équipe de X-Men.",["Cyclope","Emma Frost","Wolverine","Le Fauve","Kitty Pryde","Colossus","Kavita Rao","Ord","Nick Fury"],"0-1L 0-2A 0-3A 0-4M 2-4M 4-5L 6-3E 7-0E 6-7A","21127","",[]],
"Iron Man: Extremis":["","Joël Gibbs, Dan Green et Mike Halsey (réalisation), d’après Warren Ellis et Adi Granov","Un sérum expérimental est volé, et l'homme qui se l'injecte dépasse l'armure d'Iron Man.",["Iron Man","Maya Hansen","Mallen","Aldrich Killian","Ho Yinsen"],"0-1A 0-2E 0-4A 3-1A","21127","",[]],
"Thor & Loki: Blood Brothers":["","Mark Cowart et Joël Gibbs (réalisation), Robert Rodi (scénario)","Loki a enfin pris le trône d'Asgard et tient Thor enchaîné. Il lui reste à décider de son exécution.",["Loki","Thor","Odin","Sif","Balder","Hela","Frigga","Karnilla"],"0-1F 2-0F 2-1F 6-1F 0-3E 0-4E 4-7L 5-0E","21127","",[]],
"Astonishing X-Men: Dangerous":["","Joss Whedon (scénario), John Cassaday (dessin)","La salle des dangers, la salle d'entraînement des X-Men, prend vie et se retourne contre eux.",["Cyclope","Emma Frost","Wolverine","Le Fauve","Kitty Pryde","Colossus","Danger","Professeur X"],"0-1L 0-2A 0-3A 0-4M 2-4M 4-5L 6-0E 7-6E 7-0M","21127","",[]],
"Astonishing X-Men: Torn":["","Joss Whedon (scénario), John Cassaday (dessin)","Un nouveau Club des Damnés s'en prend aux X-Men en retournant contre eux leurs peurs.",["Cyclope","Emma Frost","Wolverine","Le Fauve","Kitty Pryde","Colossus","Cassandra Nova","Sebastian Shaw"],"0-1L 0-2A 0-3A 0-4M 2-4M 4-5L 6-0E 6-1E 7-1A","21127","",[]],
"Astonishing X-Men: Unstoppable":["","Joss Whedon (scénario), John Cassaday (dessin)","Sur le Breakworld, les X-Men affrontent les maîtres d'un monde qui veut détruire la Terre.",["Cyclope","Emma Frost","Wolverine","Le Fauve","Kitty Pryde","Colossus","Ord","Danger","Abigail Brand","Armor"],"0-1L 0-2A 0-3A 0-4M 2-4M 4-5L 6-5E 7-0E 8-3L 9-2M","21127","",[]],
"Inhumans (motion comic)":["","Carl Upsdell (réalisation), Paul Jenkins (scénario)","La famille royale des Inhumains défend Attilan contre des ennemis du dehors et du dedans.",["Flèche noire","Médusa","Maximus","Karnak","Gorgon","Triton","Crystal","Lockjaw","Namor","Mr Fantastique","Yelena Belova"],"0-1L 0-2F 1-6F 0-3F 0-4F 0-5F 6-7A 8-0A 9-0A","21127","",[]],
"Wolverine: Origin":["","Carl Upsdell (réalisation), Paul Jenkins, Bill Jemas et Joe Quesada (scénario)","Au XIXe siècle, au Canada, un garçon maladif grandit entre une jeune gouvernante et le fils du jardinier.",["Wolverine","Rose O'Hara","Dog Logan"],"0-1L 0-2E 1-2E","21127","",[]],
"Ultimate Wolverine vs. Hulk":["","Carl Upsdell (réalisation), Damon Lindelof (scénario)","Nick Fury envoie Wolverine tuer Bruce Banner, que tout le monde croit mort.",["Wolverine","Hulk","Nick Fury","Betty Ross","She-Hulk","Forge","Iron Man","Captain America"],"0-1E 2-0A 1-3L 0-3E 5-0A","21127","",[]],
"Wolverine Versus Sabretooth":["","Mauro Casalese et Carl Upsdell (réalisation), Jeph Loeb (scénario)","La haine de Wolverine et de Dents-de-sabre remonte plus loin qu'aucun des deux ne s'en souvient.",["Wolverine","Dents-de-sabre","Romulus","Black Panther","Cyclope","Emma Frost","Tornade","Silver Fox","Wild Child","Boom-Boom","Wolfsbane","Malicia","Psylocke","Captain America","Sasquatch"],"0-1E 2-0E 0-3A 0-4A 0-7L 8-1A","21127","",[]],
"Wolverine Weapon X: Tomorrow Dies Today":["","Mauro Casalese et Carl Upsdell (réalisation), Jason Aaron (scénario)","Des cyborgs venus du futur abattent les héros. Une serveuse dit connaître l'homme que Wolverine deviendra.",["Wolverine","Miranda Bayer","Deathlok","Captain America","Winter Soldier","Spider-Man","Spider-Woman","La Chose","Iron Fist","Luke Cage","Cyclope","Diablo (Kurt Wagner)"],"0-1A 2-0E 2-1E 0-3A 0-4A 0-11A","21127","",[]],
"Eternals (motion comic)":["","Terry Klassen et Carl Upsdell (réalisation), Neil Gaiman (scénario)","Un étudiant en médecine apprend d'un inconnu qu'ils font tous deux partie d'une race d'immortels.",["Makkari","Ikaris","Sersi","Sprite","Thena","Druig","Zuras","Ajak","Iron Man","La Guêpe","Ant-Man (Hank Pym)"],"1-0A 3-0E 2-0A 6-4F 5-4E","21127","",[]],
"Wolverine Versus Sabretooth: Reborn":["","Carl Upsdell et Mauro Casalese (réalisation), Jeph Loeb (scénario)","Sabretooth est revenu, alors que Wolverine l'avait décapité. Et lequel est le vrai ?",["Wolverine","Dents-de-sabre","Romulus","Remus","Cloak","Dagger","Malicia","Tornade","Psylocke","Black Panther","Cyclope","Wild Child"],"0-1E 2-0E 2-3F 0-3A 0-4A 4-5A 2-1A","21127","",[]],
"Marvel Video Comics":["","Kevin Burke, Chris Wyatt et Robbie Thompson (scénario)","Iron Man prend Spider-Man en formation, et Black Panther reçoit une visite qui tourne mal.",["Iron Man","Spider-Man","Black Panther","Everett Ross","Batroc","Le Fantôme (Ghost)"],"0-1M 4-0E 4-1E 2-3A 5-2E","TRN1453","",[]],
"Spider-Geddon":["","Kevin Shinick, Seanan McGuire, David Hine et Fabrice Sapolsky (scénario), Tim Eldred (réalisation)","Trois araignées de trois univers sont recrutées pour sauver le multivers, chacune au milieu de ses propres ennuis.",["Spider-Man","Spider-Man Noir","Spider-Gwen / Ghost-Spider","Spider-Ham","Spider-Punk","Mystério","Shocker","Mary Jane Watson","Betty Brant"],"4-0A 3-2A 5-0E 6-1E 2-7A","17628","",[]],
"Marvel Rising: Ultimate Comics":["","Marvel Animation","Six portraits des héros de Marvel Rising, un épisode chacun.",["Ms. Marvel","Patriot (Rayshaun Lucas)","Squirrel Girl","America Chavez","Inferno (Dante Pertuz)","Quake","Loki","Maria Hill","Iron Man","Captain America","Thor","Hulk","Doctor Strange","Hawkeye"],"5-0M 0-2A 5-1M 0-4A 6-0E 7-5A","18878","",["Dum Dum Dugan","Taskmaster","Attuma","Abomination"]],
"War of the Realms: Marvel Ultimate Comics":["","Robbie Thompson et Angelo Scalise (scénario)","Géants du givre et elfes noirs envahissent New York, et les héros doivent tenir la ville.",["Malekith","Ghost Rider (Robbie Reyes)","Iron Fist","Captain Marvel","Luke Cage","Captain America","Iron Man","Thor","Spider-Man","Black Panther"],"0-1E 0-2E 0-3E 0-7E 2-4A 5-6A 5-7A 9-5A","TRN1453","",[]],
"Absolute Carnage: Marvel Ultimate Comics":["","Sean Ryan (scénario), Michael Lapinski (réalisation)","Norman Osborn, qui se prend désormais pour le tueur Cletus Kasady, s'évade de l'institut Ravencroft.",["Le Bouffon vert","Carnage","Harry Osborn","Spider-Man"],"1-0A 0-2F 1-3E 3-2A","TRN1453","",[]],
"Avengers: Mech Strike":["","Marvel Entertainment et Hasbro (Andrew Bowser, producteur exécutif)","Face à Thanos, les Vengeurs enfilent des armures géantes.",["Iron Man","Captain America","Hulk","Black Panther","Captain Marvel","Black Widow","Thanos","Docteur Fatalis","Doctor Strange"],"0-1A 0-2A 0-3A 0-4A 6-0E 7-1E 8-0A","mhq","",[]],
"Marvel's Avengers: Stunt Squad":["","Paul Allor (scénario)","Iron Man équipe ses Vengeurs d'une rampe de lancement pour des cascades aériennes.",["Iron Man","Black Panther","Falcon / Captain America","Captain America","Hulk","M.O.D.O.K."],"0-1A 0-2A 0-3A 0-4A 5-0E","mhq","",[]],
"It's Jeff & the Avengers":["","Kelly Thompson (scénario)","Le petit requin terrestre Jeff s'invite chez les Vengeurs.",["Jeff le requin terrestre","Iron Man","Thor","Hulk","Falcon / Captain America","Black Widow","Hawkeye"],"0-1A 0-2A 0-3A 0-4A 0-5A 0-6A","33129","",[]],
"Avengers: Super Heroes Assemble":["","Celeste Bronfman (scénario)","La fête des dix ans des Vengeurs est interrompue par Thanos.",["Iron Man","Falcon / Captain America","Shuri","Captain Marvel","Hulk","Thanos"],"0-1A 0-2A 0-3A 0-4A 5-0E","mhq","",[]],
"Iron Man Advertorial":["","Tim Miller (réalisation), Blur Studio","Iron Man et Spider-Man unissent leurs forces contre le robot géant Ultimo, qui ravage Manhattan.",["Iron Man","Spider-Man","Ultimo","Hulk"],"0-1A 2-0E 2-1E","20051","",[]],
"Marvel Heroes: The Chronicles of Doom":["","Brian Michael Bendis (scénario)","Le docteur Fatalis s'empare du Cube cosmique pour fédérer tous les vilains de la Terre.",["Docteur Fatalis","Le Gardien","Mr Fantastique","La Femme invisible","La Torche humaine","La Chose","Iron Man","Pepper Potts / Rescue","Dormammu","Sersi","Viper / Madame Hydra"],"0-2E 1-0E 2-3L 3-4F 2-5A 6-7A 0-8A","31690","",[]],
"Hot Wheels: Marvel Character Cars":["","","Les héros Marvel sont devenus des voitures qui affrontent les forces du mal.",["Iron Man","Captain America","Black Widow","Thor","Vision","Black Panther","War Machine","Hawkeye","Falcon / Captain America","Ant-Man (Scott Lang)","Rocket Raccoon","Groot","Spider-Man","Taskmaster"],"0-1A 0-12A 13-2E 10-11A 0-6A 1-8A","16720","",[]],
"Edge of Venomverse":["","Mr. Oz (réalisation et animation)","Le symbiote s'attache tour à tour à des héros, avant la guerre contre les Poisons qui les dévorent.",["Venom","X-23","Gwenpool","Ghost Rider (Robbie Reyes)","Wolverine","Deadpool","Captain America","Rocket Raccoon","Spider-Man","Carnage"],"0-1A 0-2A 0-3A 0-4A 0-5A 0-6A 0-7A 1-4F 0-8E 0-9M","courts","",[]],
"Marvel's Spider-Man Origin":["","Kevin Shinick (scénario), Philip Pignotti et Dan Duncan (réalisation)","Peter Parker raconte, dans son journal vidéo, comment il est devenu Spider-Man.",["Spider-Man","Oncle Ben","Tante May","Harry Osborn","Le Bouffon vert","Alistair Smythe","Iron Man"],"1-0F 2-0F 0-3A 4-3F","17628","",[]],
"Kamala Khanfidential":["","","Ms. Marvel monte des dossiers vidéo secrets sur chacun des Secret Warriors.",["Ms. Marvel","Squirrel Girl","Spider-Gwen / Ghost-Spider","Patriot (Rayshaun Lucas)"],"0-1A 0-2A 0-3A","18878","",[]],
"Marvel Bend and Flex":["","Hasbro","Les héros, devenus des figurines souples, protègent New York à grand renfort de contorsions.",["Spider-Man","Iron Man","Captain America","Black Panther","Hulk","Spider-Gwen / Ghost-Spider","Miles Morales","Thor","Captain Marvel","Falcon / Captain America","Venom","Le Bouffon vert","Loki","Thanos","Docteur Octopus","Mystério"],"0-1A 0-2A 0-4A 0-5A 0-6A 10-0E 11-0E 12-7E 13-0E 14-4E 15-6E","TRN1630","",["Taskmaster","Carnage"]],
"Venom Files":["","","Chaque fiche présente un héros, jusqu'à ce qu'un symbiote lui tombe dessus.",["Venom","Captain Marvel","Iron Man","Groot","Amadeus Cho","Doctor Strange","Miles Morales","Spider-Man","Captain America","Spider-Gwen / Ghost-Spider"],"0-1E 0-2E 0-3E 0-4E 0-5E 0-6E 0-7E 0-8E 0-9E","17628","",[]],
"Marvel Realm of Champions: Realm on the March":["","Gabriel Frizzera (scénario), Diego Lara (réalisation)","Sur Battleworld, la présentatrice Anathi enquête sur les secrets des royaumes en guerre.",["Anathi","Shuri","Le Maestro","Skaar","Spider-Gwen / Ghost-Spider","Peggy Carter","Groot","Deadpool"],"0-1A 0-2A 0-3A 0-4A 0-5A 0-6A 0-7A","517","",[]],
"The Untold Tales of the Eternals":["","Marvel Studios","Avant le film, les Éternels se présentent et racontent leurs aventures passées.",["Ikaris","Sersi","Ajak","Phastos","Makkari","Druig","Gilgamesh","Thena","Sprite","Kingo"],"0-1L 2-3A 4-5A 6-7A 8-9A","courts","",[]],
"Marvel's Midnight Suns: Prequel Shorts":["","","Comment Lilith est devenue la mère des démons, et comment les Midnight Suns se sont réunis.",["Caretaker (Sara)","Lilith (mère des démons)","Scarlet Witch","Magik","Ghost Rider (Robbie Reyes)","Blade","Nico Minoru","Doctor Strange","Wolverine"],"0-1F 0-3A 2-3A 3-4A 3-6A 0-5A","22145","",[]],
"Kang vs. The Avengers":["","","Depuis son vaisseau temporel, Kang épie les Vengeurs pour trouver leur point faible.",["Kang le Conquérant","Iron Man","Captain America","Hulk","Thor","Black Widow","Hawkeye","Falcon / Captain America","Ultron","Baron Zemo (Helmut)","Ms. Marvel","Vision","Doctor Strange","Justin Hammer","Yelena Belova","Ulysses Klaue"],"0-1E 0-2E 0-3E 0-4E 1-2A 8-1E 9-2E 11-4A 14-3E 15-5E 13-1E","12041","",[]],
"Avengers: Click!":["","","Les Vengeurs visitent l'atelier de Tony Stark et appuient sur tout ce qui se clique.",["Iron Man","Hulk","Captain America","Black Widow","Black Panther","Ultron"],"0-1A 0-2A 0-3A 0-4A 4-5E","33129","",[]],
"Hot Wheels: Marvel RacerVerse":["","","Un frère et une sœur jouent avec leurs voitures Marvel, et la course prend vie.",["Spider-Man","Black Panther","Docteur Octopus","Captain Marvel","Thanos","Red Hulk","Le Bouffon vert","Iron Man","Spider-Gwen / Ghost-Spider","Groot"],"0-1A 2-0E 3-6E 5-4E","24610","",[]],
"Moon Girl and Devil Dinosaur: Moon Girl's Lab":["","Disney Television Animation","En chansons, Moon Girl se sert de la science pour arrêter les vilains.",["Moon Girl","Devil Dinosaur","Casey Calderon","Le Beyonder"],"0-1A 0-2A 3-0E","32102","",[]],
"Hasbro's Epic Marvel":["","Hasbro","Les héros défendent la ville contre Venom, le Bouffon vert et Thanos, en figurines animées.",["Spider-Man","Miles Morales","Iron Man","Falcon / Captain America","Black Panther","Thor","Venom","Le Bouffon vert","Le Vautour","Thanos"],"0-1A 7-2E 6-0E 8-1E 9-4E","26238","",[]],
"Groot Suits Up as the Avengers!":["","","Groot enfile tour à tour le costume de chacun des Vengeurs.",["Groot","Iron Man","Hulk","Black Panther","Captain Marvel","Falcon / Captain America"],"0-1A 0-2A 0-3A 0-4A 0-5A","courts","",[]],
"Play-Doh Marvel: DOH-ified Action":["","Hasbro","Venom s'introduit dans la tour des Vengeurs, dans un monde en pâte à modeler.",["Venom","Spider-Man","Captain America","Iron Man","Hulk","Black Panther"],"0-1E 0-2E 0-3E 0-4E 0-5E 1-3A","TRN1629","",[]],
"Marvel Super Heroes vs. Villains":["","","Thanos, Ultron et Venom disputent le Cube cosmique aux Vengeurs.",["Iron Man","Falcon / Captain America","Spider-Man","Thanos","Ultron","Venom","Docteur Fatalis","Loki"],"0-1A 0-2A 3-0E 4-2E 5-2E 6-3A 7-3A","courts","",[]],
"Holiday Heroes":["","","Les héros fêtent les jours de l'année, de la rentrée au réveillon.",["Spider-Man","Ms. Marvel","Iron Man","La Torche humaine","Wolverine","La Chose","Captain Marvel","Hulk","Venom"],"3-2A 0-1A 8-0E 0-4A 0-7A 2-4A 5-4A","TRN1764","",[]],
"Meet the Fantastic Four":["","Steve Foxe (scénario)","Un caméraman interroge les Quatre Fantastiques, avant qu'un géant de l'Homme-taupe n'interrompe le dîner.",["Mr Fantastique","La Femme invisible","La Torche humaine","La Chose","H.E.R.B.I.E.","Franklin Richards","L'Homme-taupe"],"0-1L 1-2F 0-3A 0-5F 4-0A 6-0E","TRN1719","",[]],
"Marvel's Infinity Games":["","","Spider-Man et J. Jonah Jameson commentent une compétition sportive entre super-héros.",["Spider-Man","J. Jonah Jameson"],"0-1A","courts","",[]],
"Jeff & His Super Hero Friends":["","Emma Vega et Alejo Schettini (réalisation)","Le requin terrestre Jeff prête main-forte aux héros, à sa manière.",["Jeff le requin terrestre","Iron Man","Spider-Man","Falcon / Captain America","Hulk","Shuri","Loki"],"0-1A 0-2A 0-3A 0-4A 0-5A 6-0E","33129","",[]],
"Fantastic Four: Adventures with H.E.R.B.I.E.":["","Combo Studio (animation)","Les Quatre Fantastiques et leur robot H.E.R.B.I.E. affrontent des vilains sur un ton de comédie.",["Mr Fantastique","La Femme invisible","La Torche humaine","La Chose","H.E.R.B.I.E.","Docteur Fatalis","Galactus","Namor"],"0-1L 1-2F 0-3A 4-0A 5-0E 6-1E","courts","",[]],
"Marvel Podcast: Superpower Hour":["","","Des héros reçoivent d'autres héros dans une émission façon podcast.",["Spider-Man","Iron Man","Captain America","Black Panther","Miles Morales","Spider-Gwen / Ghost-Spider"],"1-2A 1-3A 0-4M 0-5A 0-1A","12041","",[]],
"Spider-Noir":["1933","Oren Uziel (développement), avec Steve Lightfoot","New York, années 1930. Ben Reilly, détective privé vieillissant, a renoncé à être l'Araignée, jusqu'à une affaire qui le force à remettre le masque.",["Spider-Man Noir","Cat Hardy","Janet Ruiz","Robbie Robertson","Silvermane","L'Homme-sable","Tombstone","Megawatt"],"0-1L 2-0A 3-0A 4-0E 1-4E 1-5L 5-4A 6-5A 7-0E 6-0A","62533","",[]]};

/* ---------- FILMS HORS MCU (Sony et Fox) ---------- */
/* Séries de films : clé → [nom, studio, couleur de fond (texte blanc)] */
const HGR={
xm:["X-Men et Deadpool","Fox","#7a5c00","X-Men"],
ff:["Les 4 Fantastiques","Fox","#1d5bd0","4 Fantastiques"],
dd:["Daredevil et Elektra","Fox","#8a1c1c","Daredevil"],
sm:["Spider-Man de Sam Raimi","Sony","#b51218","Raimi"],
asm:["The Amazing Spider-Man","Sony","#0b6e62","Amazing"],
ssu:["Venom et les autres","Sony","#3a2152","Venom & co"],
sv:["Spider-Verse","Sony, animation","#5a2fb5","Spider-Verse"],
gr:["Ghost Rider","Sony","#9c3d00","Ghost Rider"],
blade:["Blade","New Line","#4a1010","Blade"],
pun:["Les films du Punisher","New World, Lionsgate","#2b2b2b","Punisher"],
cap:["Captain America avant le MCU","Republic, 21st Century","#1e3a7a","Cap avant le MCU"],
hulk:["Hulk (2003)","Universal","#2f5d1e","Hulk"],
howard:["Howard the Duck","Universal","#7a5c00","Howard"],
manthing:["Man-Thing","Lionsgate","#3c4f1d","Man-Thing"],
toeif:["Téléfilms Toei","Toei","#5b1a1a","Toei"],
maf:["Marvel Animated Features","Lionsgate","#7a1f5c","Animated Features"],
anime:["Films Marvel Anime","Sony, Madhouse","#1f4d4d","Marvel Anime"],
mrv:["Films Marvel Animation","Marvel Animation","#0b5d8a","Marvel Animation"],
rising:["Marvel Rising","Marvel Animation","#8a1c6b","Rising"],
bh6:["Les Nouveaux Héros","Disney","#a8380f","Nouveaux Héros"]};
/* [titre, date de sortie américaine, format, série] ; la fiche est dans FILMS et les lieux dans FPL, sous le même titre */
const HORS=[
["Captain America (serial, 1944)","1944-02-05","F","cap"],
["Dracula : Sovereign of the Damned","1980-08-19","A","toeif"],
["Frankenstein : Legend of Terror","1981-07-27","A","toeif"],
["Howard… une nouvelle race de héros","1986-08-01","F","howard"],
["Punisher (1989)","1991-04-25","F","pun"],
["Captain America (1990)","1992-07-22","F","cap"],
["Blade","1998-08-21","F","blade"],
["X-Men","2000-07-14","F","xm"],
["Blade II","2002-03-22","F","blade"],
["Spider-Man","2002-05-03","F","sm"],
["Daredevil","2003-02-14","F","dd"],
["X-Men 2","2003-05-02","F","xm"],
["Hulk","2003-06-20","F","hulk"],
["The Punisher (2004)","2004-04-16","F","pun"],
["Spider-Man 2","2004-06-30","F","sm"],
["Blade : Trinity","2004-12-08","F","blade"],
["Elektra","2005-01-14","F","dd"],
["Man-Thing","2005-04-30","F","manthing"],
["Les 4 Fantastiques (2005)","2005-07-08","F","ff"],
["Les Vengeurs Ultimate","2006-02-21","A","maf"],
["X-Men : L'Affrontement final","2006-05-26","F","xm"],
["Les Vengeurs Ultimate 2","2006-08-08","A","maf"],
["The Invincible Iron Man","2007-01-23","A","maf"],
["Ghost Rider","2007-02-16","F","gr"],
["Spider-Man 3","2007-05-04","F","sm"],
["Les 4 Fantastiques et le Surfer d'Argent","2007-06-15","F","ff"],
["Doctor Strange : The Sorcerer Supreme","2007-08-14","A","maf"],
["Next Avengers : Heroes of Tomorrow","2008-09-02","A","maf"],
["Punisher : Zone de guerre","2008-12-05","F","pun"],
["Hulk vs. Thor et Wolverine","2009-01-27","A","maf"],
["X-Men Origins: Wolverine","2009-05-01","F","xm"],
["Planète Hulk","2010-02-02","A","maf"],
["Thor : Légendes d’Asgard","2011-05-17","A","maf"],
["X-Men : Le Commencement","2011-06-03","F","xm"],
["Ghost Rider : L'Esprit de vengeance","2012-02-17","F","gr"],
["The Amazing Spider-Man","2012-07-03","F","asm"],
["Iron Man : L’Attaque des technovores","2013-04-16","A","anime"],
["Wolverine : Le Combat de l'Immortel","2013-07-26","F","xm"],
["Iron Man et Hulk : Heroes United","2013-12-03","A","mrv"],
["Avengers Confidential : La Veuve noire et le Punisher","2014-03-25","A","anime"],
["The Amazing Spider-Man : Le Destin d'un héros","2014-05-02","F","asm"],
["X-Men : Days of Future Past","2014-05-23","F","xm"],
["Iron Man et Captain America : Heroes United","2014-07-29","A","mrv"],
["Les Nouveaux Héros","2014-11-07","A","bh6"],
["Les 4 Fantastiques (2015)","2015-08-07","F","ff"],
["Marvel Super Hero Adventures : Frost Fight!","2015-12-11","A","mrv"],
["Deadpool","2016-02-12","F","xm"],
["X-Men : Apocalypse","2016-05-27","F","xm"],
["Hulk : Le Royaume des cauchemars","2016-10-21","A","mrv"],
["Logan","2017-03-03","F","xm"],
["Deadpool 2","2018-05-18","F","xm"],
["Marvel Rising : Secret Warriors","2018-09-30","A","rising"],
["Venom","2018-10-05","F","ssu"],
["Spider-Man : New Generation","2018-12-14","A","sv"],
["X-Men : Dark Phoenix","2019-06-07","F","xm"],
["Les Nouveaux Mutants","2020-08-28","F","xm"],
["Venom : Let There Be Carnage","2021-10-01","F","ssu"],
["Morbius","2022-04-01","F","ssu"],
["Spider-Man : Across the Spider-Verse","2023-06-02","A","sv"],
["Madame Web","2024-02-14","F","ssu"],
["Venom: The Last Dance","2024-10-25","F","ssu"],
["Kraven the Hunter","2024-12-13","F","ssu"],
["Spider-Man : Beyond the Spider-Verse","2027-06-18","A","sv"]];
/* Ordre de l'histoire, pour les séries où il diffère de l'ordre de sortie ; HNOTE dit ce qu'il a d'incertain */
const HSTORY={sv:["Spider-Ham: Caught in a Ham","Spider-Man : New Generation","The Spider Within: A Spider-Verse Story","Spider-Man : Across the Spider-Verse","Spider-Man : Beyond the Spider-Verse"],toeif:["Frankenstein : Legend of Terror","Dracula : Sovereign of the Damned"],8096:["Thor : Légendes d’Asgard","Hulk vs. Thor et Wolverine"],xm:["X-Men : Le Commencement","X-Men Origins: Wolverine","X-Men : Apocalypse","X-Men : Dark Phoenix","X-Men","X-Men 2","X-Men : L'Affrontement final","Wolverine : Le Combat de l'Immortel","X-Men : Days of Future Past","Deadpool","No Good Deed","Deadpool 2","Les Nouveaux Mutants","Logan"],
ssu:["Madame Web","Venom","Venom : Let There Be Carnage","Morbius","Venom: The Last Dance","Kraven the Hunter"]};
const HNOTE={sv:"La place des deux courts métrages, avant le premier film et entre les deux premiers, vient de leur présentation.",xm:"Les voyages dans le temps de Days of Future Past réécrivent la chronologie des films X-Men : aucun ordre n'est pleinement cohérent.",
ssu:"Seul Madame Web est daté, en 2003. La place des films les uns par rapport aux autres n'est pas établie : les suivants sont donnés dans l'ordre de sortie."};
/* ---------- AUTRES SÉRIES ET COURTS MÉTRAGES ---------- */
/* Groupes : clé → [nom, diffuseur, couleur de fond (texte blanc), nom court] */
const TGR={
"ndd":["Daredevil","Netflix","#8a1c1c","Daredevil"],
"jj":["Jessica Jones","Netflix","#5a2fb5","Jessica Jones"],
"lc":["Luke Cage","Netflix","#7a5c00","Luke Cage"],
"if":["Iron Fist","Netflix","#0b6e62","Iron Fist"],
"def":["The Defenders","Netflix","#3a2152","Defenders"],
"pun":["The Punisher","Netflix","#2b2b33","Punisher"],
"os":["Courts métrages « One-Shots »","Marvel Studios","#1d5bd0","One-Shots"],
"aos":["Les Agents du S.H.I.E.L.D.","ABC","#14407a","S.H.I.E.L.D."],
"carter":["Agent Carter","ABC","#8c2f4f","Agent Carter"],
"inh":["Inhumans","ABC","#4b3a8c","Inhumans"],
"run":["Runaways","Hulu","#7a3e00","Runaways"],
"cd":["Cloak & Dagger","Freeform","#2f4858","Cloak & Dagger"],
"hel":["Helstrom","Hulu","#6e1423","Helstrom"],
"leg":["Legion","FX","#5c5200","Legion"],
"gift":["The Gifted","Fox","#205c3b","The Gifted"],
"hulktv":["L'Incroyable Hulk","CBS","#2f5d1e","Hulk TV"],
"asm78":["The Amazing Spider-Man","CBS","#8f1d21","Spider-Man TV"],
"sss":["Spidey Super Stories","PBS","#9c3d00","Spidey"],
"toei":["Spider-Man au Japon","Tokyo Channel 12","#6b2b6e","Toei"],
"captv":["Captain America à la télévision","CBS","#1e3a7a","Captain TV"],
"tf":["Téléfilms et pilotes","CBS et Fox","#3d4a5c","Téléfilms"],
"blade06":["Blade, la série","Spike","#4a1010","Blade"],
"tt":["Team Thor","Marvel Studios","#0f5c8c","Team Thor"],
"bonus":["Autres courts métrages","Sony, Fox et web","#4d3b63","Courts"],
"msh":["The Marvel Super Heroes","Syndication","#7a1f5c","Super Heroes"],
"sm67":["Spider-Man (1967)","ABC","#b0121a","Spider-Man 67"],
"ff67":["Les 4 Fantastiques (1967)","ABC","#1d4e89","4F 1967"],
"ff78":["The New Fantastic Four","NBC","#155e75","4F 1978"],
"th79":["Fred and Barney Meet the Thing","NBC","#8a4b08","La Chose"],
"sw79":["Spider-Woman (1979)","ABC","#7b1e7a","Spider-Woman"],
"sm81":["Spider-Man (1981)","Syndication","#9d174d","Spider-Man 81"],
"amaz":["Spider-Man and His Amazing Friends","NBC","#1e40af","Amazing Friends"],
"hu82":["The Incredible Hulk (1982)","NBC","#2f6b1f","Hulk 82"],
"pryde":["Pryde of the X-Men","Syndication","#5b21b6","Pryde"],
"xmen":["X-Men (1992)","Fox Kids","#7c5e00","X-Men"],
"im94":["Iron Man (1994)","Syndication","#9b2c2c","Iron Man"],
"ff94":["Les 4 Fantastiques (1994)","Syndication","#0f4c81","4F 1994"],
"sm94":["Spider-Man (1994)","Fox Kids","#a11d21","Spider-Man 94"],
"hu96":["The Incredible Hulk (1996)","UPN","#2d5a27","Hulk 96"],
"surf":["Silver Surfer (1998)","Fox Kids","#4b5563","Surfer"],
"smu":["Spider-Man Unlimited","Fox Kids","#3730a3","Unlimited"],
"uts":["The Avengers : United They Stand","Fox Kids","#0f766e","Avengers"],
"xme":["X-Men : Evolution","Kids’ WB","#1f4e8c","X-Men Evo"],
"sm03":["Spider-Man (2003)","MTV","#8c1c13","Spider-Man 03"],
"ff06":["Les 4 Fantastiques (2006)","Cartoon Network","#155e75","4F 2006"],
"spec":["Spectacular Spider-Man","The CW et Disney XD","#b0121a","Spectacular"],
"wxm":["Wolverine et les X-Men","Nicktoons","#7a5c00","Wolverine"],
"imaa":["Iron Man : Armored Adventures","Nicktoons","#8a2b0a","Armored"],
"shss":["The Super Hero Squad Show","Cartoon Network","#9c3d00","Hero Squad"],
"emh":["Avengers : L’Équipe des super-héros","Disney XD","#1d3a8f","Avengers"],
"bp10":["Black Panther (2010)","BET","#3b2a5c","Panther"],
"aim":["Marvel Anime : Iron Man","Animax","#7a1f1f","Anime Iron Man"],
"awo":["Marvel Anime : Wolverine","Animax","#5c4a00","Anime Wolverine"],
"axm":["Marvel Anime : X-Men","Animax","#0f4c75","Anime X-Men"],
"abl":["Marvel Anime : Blade","Animax","#4a1010","Anime Blade"],
"usm":["Ultimate Spider-Man","Disney XD","#a11d33","Ultimate"],
"aa":["Avengers Assemble","Disney XD","#14407a","Assemble"],
"hulk":["Hulk and the Agents of S.M.A.S.H.","Disney XD","#2f5d1e","S.M.A.S.H."],
"disk":["Marvel Disk Wars: The Avengers","TV Tokyo","#6b2b6e","Disk Wars"],
"gotg":["Guardians of the Galaxy (2015)","Disney XD","#5a2fb5","Gardiens"],
"sm17":["Spider-Man (2017)","Disney XD","#8f1d21","Spider-Man 17"],
"fut":["Marvel Future Avengers","Dlife","#0b6e62","Future Avengers"],
"bh6":["Les Nouveaux Héros, la série","Disney Channel","#8c2f4f","Nouveaux Héros"],
"spidey":["Spidey et ses amis extraordinaires","Disney Jr.","#b3261e","Spidey junior"],
"modok":["M.O.D.O.K.","Hulu","#4d3b63","M.O.D.O.K."],
"hitm":["Hit-Monkey","Hulu","#7a3e00","Hit-Monkey"],
"moon":["Moon Girl and Devil Dinosaur","Disney Channel","#8b1e5b","Moon Girl"],
"imaf":["Iron Man and His Awesome Friends","Disney Jr.","#9a3412","Iron Man junior"],
"wtf":["What The--?!","Marvel.com et YouTube","#6b3fa0","What The?!"],
"fury":["The Fury Files","Disney XD","#33415c","Fury Files"],
"funko":["Marvel Funko Shorts","YouTube","#0e6b7a","Funko"],
"rocket":["Marvel's Rocket & Groot","Disney XD","#6b4a17","Rocket & Groot"],
"antman":["Marvel's Ant-Man","Disney XD","#9b1c31","Ant-Man courts"],
"sha":["Marvel Super Hero Adventures","Disney Jr.","#c2410c","Hero Adventures"],
"baymax":["Baymax!","Disney+","#a4161a","Baymax!"],
"risingc":["Marvel Rising (courts et spéciaux)","Disney XD et YouTube","#86198f","Rising courts"],
"battle":["Marvel Battleworld","YouTube et Disney+","#3f4a1f","Battleworld"],
"phineas":["Phinéas et Ferb","Disney Channel","#1f6f43","Phinéas et Ferb"],
"spverse":["Spider-Verse (courts métrages)","Sony","#4c1d95","Spider-Verse courts"],
"lego":["LEGO Marvel","YouTube, Disney XD et Disney+","#b45309","LEGO"],
"exc":["Marvel's Excelsior Theatre","Marvel.com","#7c2d12","Excelsior"],
"mka":["Marvel Knights Animation","iTunes et DVD","#1e3a5f","Marvel Knights"],
"uc":["Marvel Ultimate Comics","YouTube","#7f1d1d","Ultimate Comics"],
"mhq":["Motion comics de Marvel HQ","YouTube (Marvel HQ)","#155e75","Marvel HQ"],
"jouets":["Courts de jouets et de promotion","Web et YouTube","#9a3412","Jouets et promo"],
"jv":["Courts liés aux jeux vidéo","YouTube","#4c1d95","Jeux"],
"venomv":["Venomverse (courts)","YouTube","#1f2937","Venomverse"],
"mhqc":["Courts de Marvel HQ","YouTube (Marvel HQ)","#0f766e","Courts HQ"],
"noir":["Spider-Noir","MGM+","#27272a","Noir"]};
/* [titre, date de première diffusion américaine, format S (série) ou C (court métrage), groupe, précision] ;
   la fiche est dans FILMS, les lieux dans FPL et le récit dans la section « serie » de fiches.json */
const TELE=[
["Spidey Super Stories","1974-10","S","sss","La date précise de la première diffusion n'est pas établie : octobre 1974."],
["Spider-Man (téléfilm, 1977)","1977-09-14","T","asm78",""],
["L'Incroyable Hulk (téléfilm pilote)","1977-11-04","T","hulktv",""],
["L'Incroyable Hulk (second téléfilm)","1977-11-28","T","hulktv","Connu aux États-Unis sous les titres « The Return of the Incredible Hulk » puis « Death in the Family »."],
["L'Incroyable Hulk, saison 1","1978-03-10","S","hulktv",""],
["The Amazing Spider-Man, saison 1","1978-04-05","S","asm78",""],
["Spider-Man (série japonaise)","1978-05-17","S","toei",""],
["Spider-Man (film japonais, 1978)","1978-07-22","C","toei",""],
["The Amazing Spider-Man, saison 2","1978-09-05","S","asm78",""],
["Docteur Strange (téléfilm, 1978)","1978-09-06","T","tf",""],
["L'Incroyable Hulk, saison 2","1978-09-22","S","hulktv",""],
["Captain America (téléfilm, 1979)","1979-01-19","T","captv",""],
["L'Incroyable Hulk, saison 3","1979-09-21","S","hulktv",""],
["Captain America 2 (téléfilm, 1979)","1979-11-23","T","captv","Titre original : « Captain America II: Death Too Soon »."],
["L'Incroyable Hulk, saison 4","1980-11-07","S","hulktv",""],
["L'Incroyable Hulk, saison 5","1981-10-02","S","hulktv",""],
["Le Retour de l'incroyable Hulk","1988-05-22","T","hulktv",""],
["Le Procès de l'incroyable Hulk","1989-05-07","T","hulktv",""],
["La Mort de l'incroyable Hulk","1990-02-18","T","hulktv",""],
["Power Pack (pilote, 1991)","1991-09-28","T","tf",""],
["Generation X (téléfilm)","1996-02-20","T","tf",""],
["Nick Fury : Agent of S.H.I.E.L.D.","1998-05-26","T","tf",""],
["Blade, la série","2006-06-28","S","blade06",""],
["Le Consultant","2011-09-13","C","os","Court métrage publié avec l’édition vidéo de Thor."],
["Une drôle d’histoire sur la route du marteau de Thor","2011-10-25","C","os","Court métrage publié avec l’édition vidéo de Captain America : First Avenger."],
["Article 47","2012-09-25","C","os","Court métrage publié avec l’édition vidéo d’Avengers."],
["Agent Carter (court métrage)","2013-09-03","C","os","Court métrage publié avec l’édition vidéo d’Iron Man 3."],
["Les Agents du S.H.I.E.L.D., saison 1","2013-09-24","S","aos","marvel.com ne place pas cette série dans la chronologie du MCU."],
["Longue vie au roi","2014-02-04","C","os","Court métrage publié avec l’édition vidéo de Thor : Le Monde des ténèbres."],
["Les Agents du S.H.I.E.L.D., saison 2","2014-09-23","S","aos","marvel.com ne place pas cette série dans la chronologie du MCU."],
["Agent Carter, saison 1","2015-01-06","S","carter","Première série du MCU portée par une héroïne ; marvel.com ne la place pas dans sa chronologie."],
["Daredevil, saison 1","2015-04-10","S","ndd","Public averti (TV-MA aux États-Unis)."],
["Les Agents du S.H.I.E.L.D., saison 3","2015-09-29","S","aos","marvel.com ne place pas cette série dans la chronologie du MCU."],
["Jessica Jones, saison 1","2015-11-20","S","jj","Public averti (TV-MA aux États-Unis)."],
["Agent Carter, saison 2","2016-01-19","S","carter","marvel.com ne place pas cette série dans la chronologie du MCU."],
["Daredevil, saison 2","2016-03-18","S","ndd","Public averti (TV-MA aux États-Unis)."],
["Team Thor","2016-08-28","C","tt",""],
["Les Agents du S.H.I.E.L.D., saison 4","2016-09-20","S","aos","marvel.com ne place pas cette série dans la chronologie du MCU."],
["Luke Cage, saison 1","2016-09-30","S","lc","Public averti (TV-MA aux États-Unis)."],
["Slingshot","2016-12-13","W","aos","marvel.com ne place pas cette websérie dans la chronologie du MCU."],
["Legion, saison 1","2017-02-08","S","leg","Univers à part (Terre-17040)."],
["Team Thor : Partie 2","2017-02-14","C","tt",""],
["No Good Deed","2017-03-03","C","bonus",""],
["Iron Fist, saison 1","2017-03-17","S","if","Public averti (TV-MA aux États-Unis)."],
["The Defenders","2017-08-18","S","def","Public averti (TV-MA aux États-Unis)."],
["Inhumans","2017-09-29","S","inh","marvel.com ne place pas cette série dans la chronologie du MCU."],
["The Gifted, saison 1","2017-10-02","S","gift","Univers à part (Terre-17372)."],
["The Punisher, saison 1","2017-11-17","S","pun","Public averti (TV-MA aux États-Unis)."],
["Runaways, saison 1","2017-11-21","S","run","marvel.com ne place pas cette série dans la chronologie du MCU."],
["Les Agents du S.H.I.E.L.D., saison 5","2017-12-01","S","aos","marvel.com ne place pas cette série dans la chronologie du MCU."],
["Team Darryl","2018-02-20","C","tt",""],
["Jessica Jones, saison 2","2018-03-08","S","jj","Public averti (TV-MA aux États-Unis)."],
["Legion, saison 2","2018-04-03","S","leg","Univers à part (Terre-17040)."],
["Cloak & Dagger, saison 1","2018-06-07","S","cd","marvel.com ne place pas cette série dans la chronologie du MCU."],
["Luke Cage, saison 2","2018-06-22","S","lc","Public averti (TV-MA aux États-Unis)."],
["Iron Fist, saison 2","2018-09-07","S","if","Public averti (TV-MA aux États-Unis)."],
["The Gifted, saison 2","2018-09-25","S","gift","Univers à part (Terre-17372). Dernière saison."],
["Daredevil, saison 3","2018-10-19","S","ndd","Public averti (TV-MA aux États-Unis)."],
["Runaways, saison 2","2018-12-21","S","run","marvel.com ne place pas cette série dans la chronologie du MCU."],
["The Punisher, saison 2","2019-01-18","S","pun","Public averti (TV-MA aux États-Unis)."],
["Cloak & Dagger, saison 2","2019-04-04","S","cd","marvel.com ne place pas cette série dans la chronologie du MCU."],
["Les Agents du S.H.I.E.L.D., saison 6","2019-05-10","S","aos","marvel.com ne place pas cette série dans la chronologie du MCU."],
["Jessica Jones, saison 3","2019-06-14","S","jj","Public averti (TV-MA aux États-Unis)."],
["Legion, saison 3","2019-06-24","S","leg","Univers à part (Terre-17040). Dernière saison."],
["Peter's To-Do List","2019-09-17","C","bonus",""],
["Teachers' Travel Tips","2019-09-17","C","bonus",""],
["Runaways, saison 3","2019-12-13","S","run","marvel.com ne place pas cette série dans la chronologie du MCU."],
["Les Agents du S.H.I.E.L.D., saison 7","2020-05-27","S","aos","marvel.com ne place pas cette série dans la chronologie du MCU."],
["Helstrom","2020-10-16","S","hel","Son auteur a confirmé qu’elle se déroule hors du MCU."],
["Deadpool and Korg React","2021-07-13","C","bonus",""],
["Spider-Noir","2026-05-25","S","noir"]];
/* Séries animées hors MCU : [titre, date de première diffusion américaine, format A, groupe de TGR] ; la fiche est dans FILMS,
   les lieux dans FPL et le récit dans la section « serie » de fiches.json */
const ANIM=[
["The Marvel Super Heroes","1966-09-05","A","msh"],
["Spider-Man (1967), saison 1","1967-09-09","A","sm67"],
["Les 4 Fantastiques (1967)","1967-09-09","A","ff67"],
["Spider-Man (1967), saison 2","1968-09-14","A","sm67"],
["Spider-Man (1967), saison 3","1970-03-22","A","sm67"],
["The New Fantastic Four","1978-09-09","A","ff78"],
["Fred and Barney Meet the Thing","1979-09-08","A","th79"],
["Spider-Woman (1979)","1979-09-22","A","sw79"],
["Spider-Man (1981)","1981-09-12","A","sm81"],
["Spider-Man and His Amazing Friends, saison 1","1981-09-12","A","amaz"],
["Spider-Man and His Amazing Friends, saison 2","1982-09-18","A","amaz"],
["The Incredible Hulk (1982)","1982-09-18","A","hu82"],
["Spider-Man and His Amazing Friends, saison 3","1983-09-17","A","amaz"],
["Pryde of the X-Men","1989-09-16","A","pryde"],
["X-Men (1992), saison 1","1992-10-31","A","xmen"],
["X-Men (1992), saison 2","1993-10-23","A","xmen"],
["X-Men (1992), saison 3","1994-07-29","A","xmen"],
["Iron Man (1994), saison 1","1994-09-24","A","im94"],
["Les 4 Fantastiques (1994), saison 1","1994-09-24","A","ff94"],
["Spider-Man (1994), saison 1","1994-11-19","A","sm94"],
["X-Men (1992), saison 4","1995-05-06","A","xmen"],
["Spider-Man (1994), saison 2","1995-09-09","A","sm94"],
["Iron Man (1994), saison 2","1995-09-23","A","im94"],
["Les 4 Fantastiques (1994), saison 2","1995-09-23","A","ff94"],
["Spider-Man (1994), saison 3","1996-04-27","A","sm94"],
["X-Men (1992), saison 5","1996-09-07","A","xmen"],
["The Incredible Hulk (1996), saison 1","1996-09-08","A","hu96"],
["Spider-Man (1994), saison 4","1997-02-01","A","sm94"],
["Spider-Man (1994), saison 5","1997-09-12","A","sm94"],
["The Incredible Hulk (1996), saison 2","1997-09-21","A","hu96"],
["Silver Surfer (1998)","1998-02-07","A","surf"],
["The Secret Adventures of Captain America","1999","M","exc"],
["Spider-Man Unlimited","1999-10-02","A","smu"],
["The Avengers : United They Stand","1999-10-30","A","uts"],
["X-Men : Evolution, saison 1","2000-11-04","A","xme"],
["X-Men : Evolution, saison 2","2001-09-29","A","xme"],
["X-Men : Evolution, saison 3","2002-09-14","A","xme"],
["Spider-Man (2003)","2003-07-11","A","sm03"],
["X-Men : Evolution, saison 4","2003-08-02","A","xme"],
["Les 4 Fantastiques (2006)","2006-09-02","A","ff06"],
["Iron Man Advertorial","2007","W","jouets"],
["Spectacular Spider-Man, saison 1","2008-03-08","A","spec"],
["Wolverine et les X-Men","2009-01-23","A","wxm"],
["What The--?!","2009-03-30","W","wtf"],
["Iron Man : Armored Adventures, saison 1","2009-04-24","A","imaa"],
["Spectacular Spider-Man, saison 2","2009-06-22","A","spec"],
["Spider-Woman: Agent of S.W.O.R.D.","2009-08-19","M","mka"],
["The Super Hero Squad Show, saison 1","2009-09-14","A","shss"],
["Astonishing X-Men: Gifted","2009-10-27","M","mka"],
["Black Panther (2010)","2010-01-16","M","bp10"],
["Iron Man: Extremis","2010-04-16","M","mka"],
["Marvel Anime : Iron Man","2010-10-01","A","aim"],
["Avengers : L’Équipe des super-héros, saison 1","2010-10-20","A","emh"],
["The Super Hero Squad Show, saison 2","2010-10-23","A","shss"],
["Marvel Anime : Wolverine","2011-01-07","A","awo"],
["Thor & Loki: Blood Brothers","2011-03-14","M","mka"],
["Marvel Anime : X-Men","2011-04-01","A","axm"],
["Marvel Anime : Blade","2011-07-01","A","abl"],
["Iron Man : Armored Adventures, saison 2","2011-07-13","A","imaa"],
["Avengers : L’Équipe des super-héros, saison 2","2012-04-01","A","emh"],
["Ultimate Spider-Man, saison 1","2012-04-01","A","usm"],
["The Fury Files","2012-04-01","W","fury"],
["Astonishing X-Men: Dangerous","2012-04-10","M","mka"],
["Astonishing X-Men: Torn","2012-08-14","M","mka"],
["Astonishing X-Men: Unstoppable","2012-11-13","M","mka"],
["Ultimate Spider-Man, saison 2","2013-01-21","A","usm"],
["Inhumans (motion comic)","2013-04-23","M","mka"],
["Marvel Heroes: The Chronicles of Doom","2013-05-17","W","jv"],
["Avengers Assemble, saison 1","2013-05-26","A","aa"],
["Wolverine: Origin","2013-07-09","M","mka"],
["Hulk and the Agents of S.M.A.S.H., saison 1","2013-08-11","A","hulk"],
["Phinéas et Ferb : Mission Marvel","2013-08-16","X","phineas"],
["Ultimate Wolverine vs. Hulk","2013-09-10","M","mka"],
["LEGO Marvel Super Heroes: Maximum Overload","2013-11-05","W","lego"],
["Wolverine Versus Sabretooth","2014-01-14","M","mka"],
["Marvel Disk Wars: The Avengers","2014-04-02","A","disk"],
["Wolverine Weapon X: Tomorrow Dies Today","2014-05-13","M","mka"],
["Ultimate Spider-Man, saison 3","2014-08-31","A","usm"],
["Eternals (motion comic)","2014-09-16","M","mka"],
["Avengers Assemble, saison 2","2014-09-28","A","aa"],
["Hulk and the Agents of S.M.A.S.H., saison 2","2014-10-12","A","hulk"],
["Wolverine Versus Sabretooth: Reborn","2015-03-24","M","mka"],
["Marvel's Guardians of the Galaxy Shorts","2015-07-26","W","gotg"],
["Guardians of the Galaxy (2015), saison 1","2015-09-05","A","gotg"],
["LEGO Marvel Super Heroes: Avengers Reassembled!","2015-11-18","W","lego"],
["Ultimate Spider-Man, saison 4","2016-02-21","A","usm"],
["Avengers Assemble, saison 3","2016-03-13","A","aa"],
["Hot Wheels: Marvel Character Cars","2016-06-08","W","jouets"],
["Marvel Video Comics","2016-11-04","M","uc"],
["Marvel Funko Shorts","2016-11-30","W","funko"],
["Guardians of the Galaxy (2015), saison 2","2017-03-11","A","gotg"],
["Marvel's Rocket & Groot","2017-03-15","W","rocket"],
["Marvel's Avengers: Secret Wars Shorts","2017-06-02","W","aa"],
["Marvel's Ant-Man","2017-06-10","W","antman"],
["Avengers Assemble, saison 4","2017-06-17","A","aa"],
["Edge of Venomverse","2017-06-28","W","venomv"],
["Marvel's Spider-Man Origin","2017-06-28","W","sm17"],
["Marvel Future Avengers, saison 1","2017-07-22","A","fut"],
["Spider-Man (2017), saison 1","2017-08-19","A","sm17"],
["Marvel Super Hero Adventures","2017-10-13","W","sha"],
["Les Nouveaux Héros, la série, saison 1","2017-11-20","A","bh6"],
["LEGO Marvel Super Heroes: Guardians of the Galaxy – The Thanos Threat","2017-12","W","lego"],
["Guardians of the Galaxy (2015), saison 3","2018-03-18","A","gotg"],
["Baymax and (courts métrages)","2018-05-31","W","bh6"],
["LEGO Marvel Super Heroes: Black Panther – Trouble in Wakanda","2018-06-04","W","lego"],
["Spider-Man (2017), saison 2","2018-06-18","A","sm17"],
["Marvel Future Avengers, saison 2","2018-07-30","A","fut"],
["Marvel Rising : Initiation","2018-08-13","W","risingc"],
["Kamala Khanfidential","2018-08-31","W","risingc"],
["Baymax Dreams","2018-09-15","W","bh6"],
["Avengers Assemble, saison 5","2018-09-23","A","aa"],
["Spider-Geddon","2018-10-10","M","uc"],
["Big Chibi 6 The Shorts","2018-11-06","W","bh6"],
["Marvel Rising : Chasing Ghosts","2019-01-16","X","risingc"],
["Marvel Rising: Ultimate Comics","2019-02-20","M","risingc"],
["Spider-Ham: Caught in a Ham","2019-02-26","C","spverse"],
["Marvel Rising : Heart of Iron","2019-04-03","X","risingc"],
["War of the Realms: Marvel Ultimate Comics","2019-04-10","M","uc"],
["Les Nouveaux Héros, la série, saison 2","2019-05-06","A","bh6"],
["Baymax & Mochi","2019-05-06","W","bh6"],
["LEGO Marvel Spider-Man: Vexed by Venom","2019-07","W","lego"],
["Absolute Carnage: Marvel Ultimate Comics","2019-08-14","M","uc"],
["Marvel Rising : Battle of the Bands","2019-08-28","X","risingc"],
["Marvel Rising : Operation Shuri","2019-10-11","X","risingc"],
["Marvel Rising : Playing with Fire","2019-12-18","X","risingc"],
["Marvel Bend and Flex","2020-01-24","W","jouets"],
["Spider-Man (2017), saison 3","2020-04-19","A","sm17"],
["Venom Files","2020-04-20","W","sm17"],
["Marvel Battleworld","2020-06-17","W","battle"],
["Les Nouveaux Héros, la série, saison 3","2020-09-21","A","bh6"],
["LEGO Marvel Avengers: Climate Conundrum","2020-11-01","W","lego"],
["Marvel Realm of Champions: Realm on the March","2021-03-02","W","jv"],
["Avengers: Mech Strike","2021-03-18","M","mhq"],
["M.O.D.O.K.","2021-05-21","A","modok"],
["Meet Spidey and His Amazing Friends","2021-06-21","W","spidey"],
["Spidey et ses amis extraordinaires, saison 1","2021-08-06","A","spidey"],
["The Untold Tales of the Eternals","2021-10-01","W","mhqc"],
["LEGO Marvel Avengers: Loki in Training","2021-11-01","X","lego"],
["Hit-Monkey, saison 1","2021-11-17","A","hitm"],
["LEGO Marvel Avengers: Time Twisted","2022-01-17","X","lego"],
["Baymax!","2022-06-29","A","baymax"],
["Spidey et ses amis extraordinaires, saison 2","2022-08-19","A","spidey"],
["Marvel's Midnight Suns: Prequel Shorts","2022-10-31","W","jv"],
["Moon Girl and Devil Dinosaur, saison 1","2023-02-10","A","moon"],
["Marvel's Avengers: Stunt Squad","2023-02-11","M","mhq"],
["Kang vs. The Avengers","2023-09-17","W","mhqc"],
["Avengers: Click!","2023-09-22","W","mhqc"],
["LEGO Marvel Avengers: Code Red","2023-10-27","X","lego"],
["Hot Wheels: Marvel RacerVerse","2023-11-06","W","jouets"],
["It's Jeff & the Avengers","2023-12-20","M","mhq"],
["Spidey et ses amis extraordinaires, saison 3","2024-01-08","A","spidey"],
["Moon Girl and Devil Dinosaur, saison 2","2024-02-02","A","moon"],
["The Spider Within: A Spider-Verse Story","2024-03-27","C","spverse"],
["Moon Girl and Devil Dinosaur: Moon Girl's Lab","2024-06-11","W","moon"],
["Hit-Monkey, saison 2","2024-07-15","A","hitm"],
["Avengers: Super Heroes Assemble","2024-08-23","M","mhq"],
["Hasbro's Epic Marvel","2024-09-19","W","jouets"],
["Groot Suits Up as the Avengers!","2024-10-01","W","mhqc"],
["Play-Doh Marvel: DOH-ified Action","2024-10-04","W","jouets"],
["LEGO Marvel Avengers: Mission Demolition","2024-10-18","X","lego"],
["Marvel Super Heroes vs. Villains","2025-03-07","W","mhqc"],
["Spidey et ses amis extraordinaires, saison 4","2025-06-16","A","spidey"],
["Holiday Heroes","2025-06-16","W","mhqc"],
["Meet the Fantastic Four","2025-07-04","W","mhqc"],
["Meet Iron Man and His Awesome Friends","2025-07-14","W","imaf"],
["Iron Man and His Awesome Friends","2025-08-11","A","imaf"],
["Spidey and Iron Man: Avengers Team-Up!","2025-10-16","X","spidey"],
["LEGO Marvel Avengers: Strange Tails","2025-11-14","X","lego"],
["Marvel's Infinity Games","2026-01-16","W","mhqc"],
["Spidey et ses amis extraordinaires, saison 5","2026-07-13","A","spidey"],
["Jeff & His Super Hero Friends","2026-07-17","W","mhqc"],
["Fantastic Four: Adventures with H.E.R.B.I.E.","2026-09-04","W","mhqc"],
["Spidey and the Avengers: Halloween Team-Up!","2026-09-24","X","spidey"],
["Marvel Podcast: Superpower Hour","2026-10-23","W","mhqc"]];
/* Toutes les œuvres : celles du MCU gardent leurs indices ; les films hors MCU, les autres séries et les courts métrages, puis les séries animées suivent */
const OE=MCU.concat(HORS,TELE,ANIM);

/* ---------- GLOSSAIRE ---------- */
const GLOSS=[
["Terre-616","Nom de l'univers principal des comics Marvel."],["Terre-199999","Désignation officielle du MCU dans les guides Marvel."],["Multivers","Ensemble de toutes les réalités parallèles."],["Variante","Version d'un personnage venue d'une autre réalité (Loki, Spider-Man…)."],["Retcon","« Continuité rétroactive » : réécrire après coup ce qui s'était passé."],["Event / crossover","Saga qui traverse plusieurs séries à la fois."],["Incursion","Collision de deux Terres qui détruit les deux univers (Hickman, 2013–2015)."],["Ligne temporelle sacrée","Chronologie unique protégée par la TVA dans la série Loki."],["TVA","Autorité de variance temporelle, bureaucratie qui surveille le temps."],["Nexus","Point clé d'une réalité : un événement ou un être qui peut tout changer."],["Gène X","Gène qui fait d'une personne un mutant."],["Brume terrigène","Brouillard qui révèle les pouvoirs des Inhumains."],["Héraut","Serviteur de Galactus qui lui trouve des planètes à dévorer."],["Vibranium","Métal du Wakanda qui absorbe les vibrations ; le bouclier de Captain America en contient."],["Adamantium","Alliage presque indestructible des griffes de Wolverine."],["Rayons gamma","Radiations à l'origine de Hulk, She-Hulk et l'Abomination."],["Cube cosmique","Objet capable de réaliser les désirs ; le Tesseract en est une version dans le MCU."],["Darkhold","Livre maudit de magie noire."],["Âges des comics","Or (1938–1956), argent (1956–1970), bronze (1970–1985), moderne : un découpage d'historiens, pas officiel."],["Méthode Marvel","Dans les années 60, le dessinateur racontait l'histoire en images avant que le scénariste n'écrive les dialogues."],["Scène post-générique","Courte scène après le générique, devenue la signature du MCU."],["Snap / Blip","Disparition de la moitié de la vie par Thanos (2018) et retour cinq ans plus tard (2023) dans le MCU."],["Phase / Saga","Découpage des films du MCU : 6 phases réparties en 2 sagas."]];

/* ---------- SOURCES ---------- */
const SRC=[
["Wikipédia (en anglais) : Spider-Man : Brand New Day","https://en.wikipedia.org/wiki/Spider-Man:_Brand_New_Day",0],
["Wikipédia (en anglais) : Avengers : Doomsday","https://en.wikipedia.org/wiki/Avengers:_Doomsday",0],
["Marvel Database : numéros et dates de couverture","https://marvel.fandom.com/",0],
["Marvel.com : personnages","https://www.marvel.com/characters",1],["Marvel.com : comics","https://www.marvel.com/comics",1],["Marvel.com : films","https://www.marvel.com/movies",1],
["Marvel.com : Avengers : Doomsday (date de sortie)","https://www.marvel.com/movies/avengers-doomsday",1],
["Marvel.com : The Punisher : One Last Kill","https://www.marvel.com/tv-shows/the-punisher-one-last-kill/1",1],
["Marvel.com : X-Men '97 saison 2","https://marvel.com/articles/tv-shows/x-men-97-season-2-trailer-july-1-2026-release-date-disney-plus",1],
["Marvel.com : Imperial (2025)","https://www.marvel.com/articles/comics/imperial-1-launch-trailer-a-new-galactic-order-emerges",1],
["Marvel.com : Age of Revelation (2025)","https://www.marvel.com/articles/comics/the-age-of-revelation-takes-the-marvel-universe-10-years-into-the-future-in-new-series",1],
["Marvel.com : Avengers : Armageddon (2026)","https://www.marvel.com/articles/comics/armageddon-assembles-marvel-comics-event-june-2026",1],
["Marvel.com : Midnight Universe (2026)","https://marvel.com/articles/comics/midnight-universe-series-announcement-fall-2026",1],
["Disney : Avengers : Doomsday","https://movies.disney.com/avengers-doomsday",1],
["Disney+ : Eyes of Wakanda","https://ondisneyplus.disney.com/show/eyes-of-wakanda",1],
["Disney+ : Marvel Zombies","https://ondisneyplus.disney.com/show/marvel-zombies",1],
["AP / PBS : record de Spider-Man : Brand New Day","https://pbs.org/newshour/arts/spider-man-brand-new-day-nets-second-best-north-american-opening-ever-with-355-million",0],
["ABC : Wonder Man sur Disney+","https://abc.com/news/5016685c-df6e-4dc8-9049-d1d95a24ea52/category/2743918",0],
["Digital Trends : date de VisionQuest","https://www.digitaltrends.com/movies/disney-just-confirmed-the-visionquest-release-date-finally-moving-the-wandavision-trilogy-toward-its-conclusion/",0],
["AIPT : lancement de l'univers Midnight le 7 octobre 2026","https://aiptcomics.com/2026/06/18/midnight-universe-marvel-comics/",0],
["Marvel Database (Fandom, encyclopédie collaborative)","https://marvel.fandom.com/",0],
["Wikipédia : Marvel Comics","https://fr.wikipedia.org/wiki/Marvel_Comics",0],
["Wikipédia : univers cinématographique Marvel","https://fr.wikipedia.org/wiki/Univers_cin%C3%A9matographique_Marvel",0]];

/* ---------- Trous noirs : clic ---------- */
let tip=null;
document.addEventListener('click',e=>{const b=e.target.closest('.bhb');if(tip){tip.remove();tip=null}if(!b)return;e.stopPropagation();tip=document.createElement('div');tip.setAttribute('role','status');tip.style.cssText='position:fixed;z-index:99;left:50%;bottom:20px;transform:translateX(-50%);max-width:min(560px,92vw);background:#0c0b10;color:#fff;padding:14px 16px;border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.4);border-left:6px solid #e62429;font-size:16px';tip.innerHTML='<b>Trou noir.</b> '+esc(b.dataset.note)+' <a href="#trous-noirs" style="color:#ff8a8d">Tous les mystères</a>';(b.closest('dialog')||document.body).appendChild(tip);setTimeout(()=>{if(tip){tip.remove();tip=null}},7000)},true);

document.addEventListener('keydown',e=>{if(e.key==='Escape'&&tip){e.preventDefault();tip.remove();tip=null}});

/* ---------- ORRERY ---------- */
const svg=$('#orrery'),NS='http://www.w3.org/2000/svg',CX=300,CY=300,RR=[0,92,158,218,262],COL={c:'#e62429',f:'#4f86ff',a:'#2fc4ae'};
let orb='';for(const r of RR.slice(1))orb+=`<circle cx="${CX}" cy="${CY}" r="${r}" fill="none" stroke="#2c2a33" stroke-dasharray="3 6"/>`;
orb+=`<circle cx="${CX}" cy="${CY}" r="58" fill="#e62429" opacity=".12"/><g class="nd" tabindex="0" role="button" data-id="616" aria-label="616 : Terre-616, univers principal"><circle cx="${CX}" cy="${CY}" r="40" fill="#e62429"/><circle cx="${CX-12}" cy="${CY-12}" r="14" fill="#ff6f73" opacity=".7"/><text x="${CX}" y="${CY+5}" text-anchor="middle" style="font:400 20px Anton,sans-serif;fill:#fff">616</text></g>`;
const SH={62533:"Spider-Noir",20051:"Iron Man 2007",31690:"Marvel Heroes",517:"Realm of Champions",22145:"Midnight Suns",16720:"Hot Wheels",24610:"RacerVerse",TRN1630:"Bend and Flex",26238:"Epic Marvel",TRN1629:"Play-Doh",TRN1764:"Holiday Heroes",TRN1719:"Meet the FF",courts:"Courts",exc:"Excelsior",TRN1453:"Ultimate Comics",mhq:"Marvel HQ",33129:"Jeff",93342:"What The?!",13122:"LEGO",78210:"Phinéas et Ferb",16147:"Funko",TRN726:"Ant-Man courts",17154:"Hero Adventures",TRN896:"Battleworld",11052:"X-Men Evo",760207:"Spider-Man 03",135263:"4F 2006",26496:"Spectacular",904913:"Armored",91119:"Hero Squad",21127:"Marvel Knights",14042:"Disk Wars",17628:"Spider-Man 17",17741:"Future Avengers",21642:"Spidey",1226:"M.O.D.O.K.",32102:"Moon Girl",600026:"Super Heroes",6799:"Spider-Man 67",700089:"4F 1967",78909:"4F 1978",700974:"Chose 1979",700459:"Spider-Woman 79",8107:"Spider-Man 81",652975:"Pryde",534834:"Marvel Action",634962:"Surfer 98",751263:"Unlimited",730784:"United",800801:"Toei horreur",3488:"Ultimate Av.",199673:"Iron Man 2007",2772:"Strange animé",555326:"Next Avengers",8096:"Hulk vs.",10022:"Planet Hulk",101001:"Anime",14123:"Big Hero 6","heroes":"Heroes United","frost":"Frost Fight",12041:"USM",18878:"Rising",600001:"Cap 1944",400005:"Hulk TV",730911:"Spider-Man TV",57780:"Spidey",51778:"Toei",96173:"Strange 1978",600043:"Cap 1979",58470:"Howard",58627:"Punisher 1989",697064:"Cap 1990",635972:"Power Pack",700029:"Generation X",5724:"Nick Fury 1998",26320:"Blade",400083:"Hulk 2003",58732:"Punisher 2004",58460:"Man-Thing",47281:"War Zone",17040:'Legion',17372:'Gifted',helstrom:'Helstrom',raimi:'Raimi',webb:'Webb',ssu:'Venom',ffox:'4F',ff2015:'4F 2015',dfox:'Daredevil',grfilms:'Ghost Rider',midnight:'Midnight',bw:'Battleworld',sv:'Spider-Verse',wi:'What If',x97:'X-Men animé',yfn:'Spidey'};
const ringNodes=[1,2,3,4].map(r=>VERSES.filter(v=>v.r===r));
const ND=[];
ringNodes.forEach((arr,ri)=>arr.forEach((v,i)=>{const a0=i/arr.length*Math.PI*2+ri*.6;ND.push({v,r:RR[ri+1],a0,sp:[.05,.032,.022,.016][ri]*(ri%2?-1:1)});orb+=`<g class="nd" tabindex="0" role="button" data-id="${v.id}" aria-label="${esc((/^\d+$/.test(v.num)?v.num:SH[v.id])+' : '+v.n)}"><circle r="${v.k==='c'?13:15}" fill="${COL[v.k]}" stroke="#0c0b10" stroke-width="3"/><circle r="5" cx="-4" cy="-4" fill="#fff" opacity=".35"/><text y="27" text-anchor="middle">${esc(/^\d+$/.test(v.num)?v.num:SH[v.id])}</text></g>`}));
svg.innerHTML=orb;
const gEls=[...svg.querySelectorAll('.nd')].slice(1);
let paused=RM,tAcc=0,last=0,raf0=0;
function place(t){gEls.forEach((g,i)=>{const n=ND[i],a=n.a0+t*n.sp;g.setAttribute('transform',`translate(${(CX+Math.cos(a)*n.r).toFixed(1)},${(CY+Math.sin(a)*n.r).toFixed(1)})`)})}
function loop(now){raf0=0;tAcc+=Math.min(now-last,100)/1000;last=now;place(tAcc);spin()}
/* Une image à la fois, et seulement si le système est à l'écran et en mouvement */
function spin(){if(!raf0&&!paused&&inView(svg))raf0=requestAnimationFrame(loop)}
place(0);sight.observe(svg);wakers.push(spin);
$('#orbPause').onclick=e=>{paused=!paused;e.currentTarget.setAttribute('aria-pressed',paused);e.currentTarget.textContent=paused?'Reprendre':'Pause';spin()};
if(RM){$('#orbPause').textContent='Animation désactivée';$('#orbPause').disabled=true}
let CH=[];
function showVerse(id,scroll){const v=VERSES.find(x=>x.id===id);if(!v)return;const ppl=CH.filter(c=>String(c.u).split(/[ →]+/).includes(v.num)||c.u===v.id);
 const list=v.id==='616'?`<p class="small">${ppl.length} fiches de cette page vivent ici.</p>`:(ppl.length?`<p class="small">Fiches liées : ${ppl.map(c=>`<a href="#p-${c.s}">${esc(nomL(c))}</a>`).join(', ')}</p>`:'');
 $('#vinfo').innerHTML=`<h2>${esc(v.n)} ${v.num!=='—'?'· Terre-'+esc(v.num):''} ${v.b?bh(v.b):''}</h2><p class="small">${esc(v.d)} (${esc(v.y)})</p>${list}<a href="#u-${v.id}">Voir dans le multivers</a> ${more('verse',v.id)}`;
 }
svg.addEventListener('click',e=>{const g=e.target.closest('.nd');if(g){showVerse(g.dataset.id)}});
svg.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.closest('.nd')){e.preventDefault();showVerse(e.target.closest('.nd').dataset.id)}});

/* ---------- HISTOIRE ---------- */
let era='';
const ECOL={or:'#e62429',argent:'#4f86ff',bronze:'#2fc4ae',moderne:'#a98bff',mcu:'#f29a2e'};
/* Défilement horizontal de la frise pour centrer le point i (lecture animée) */
function hsTo(box,i){const s=box.parentElement,b=box.querySelectorAll('.pt')[i];if(b&&s.scrollWidth>s.clientWidth)s.scrollTo({left:parseFloat(b.style.left)-s.clientWidth/2,behavior:RM?'auto':'smooth'})}
let frSel=-1,frPin=false,frTm=null,frPts=[],frL=[];
function frClose(){clearTimeout(frTm);frSel=-1;frPin=false;const p=$('#frPop');if(p)p.hidden=true;frPts.forEach(b=>{b.classList.remove('on');b.setAttribute('aria-expanded','false')});const h=$('#frHint');if(h)h.hidden=false}
function frOpen(i,pin){clearTimeout(frTm);if(i<0||i>=frL.length)return;const pop=$('#frPop'),box=$('#histList'),b=frPts[i],h=frL[i];frSel=i;frPin=!!pin;
 frPts.forEach((x,k)=>{x.classList.toggle('on',k===i);x.setAttribute('aria-expanded',k===i)});
 pop.innerHTML=`<div class="y">${h[0]}</div><a class="era" href="#x-era-${h.era[0]}">${esc(h.era[1])}</a><h3>${esc(h[1])} ${h.bh}</h3><p>${esc(h[2])}</p>${more('hist',slug(h[0]+' '+h[1]))}`;
 pop.style.setProperty('--c',ECOL[h.era[0]]);pop.hidden=false;$('#frHint').hidden=true;
 const W=box.clientWidth,pw=pop.offsetWidth,cx=parseFloat(b.style.left),l=Math.max(0,Math.min(W-pw,cx-pw/2));pop.style.left=l+'px';pop.style.setProperty('--cx',(cx-l)+'px');box.style.minHeight=Math.max(400,pop.offsetTop+pop.offsetHeight+16)+'px'}
function frLayout(){const fr=$('#frTrack');if(!fr)return;const W=fr.clientWidth,pad=14,g=26;if(!W||!frL.length)return;
 const y0=Math.min(...frL.map(h=>h[0])),y1=Math.max(...frL.map(h=>h[0])),span=Math.max(1,y1-y0);
 const X=y=>pad+(y-y0)/span*(W-2*pad);
 [0,1].forEach(lane=>{const idx=frL.map((h,i)=>i).filter(i=>i%2===lane);const xs=idx.map(i=>X(frL[i][0]));
  for(let k=1;k<xs.length;k++)xs[k]=Math.max(xs[k],xs[k-1]+g);
  const over=xs.length?xs[xs.length-1]-(W-pad):0;if(over>0){xs[xs.length-1]-=over;for(let k=xs.length-2;k>=0;k--)xs[k]=Math.min(xs[k],xs[k+1]-g)}
  idx.forEach((i,k)=>{frPts[i].style.left=xs[k]+'px'})});
 const step=[1,2,5,10,20,25,50].find(st=>st/span*(W-2*pad)>=54)||50;let tk='';for(let y=Math.ceil(y0/step)*step;y<=y1;y+=step)tk+=`<span class="tick" style="left:${X(y)}px">${y}</span>`;
 fr.querySelectorAll('.tick').forEach(t=>t.remove());fr.insertAdjacentHTML('beforeend',tk);
 if(frSel>=0)frOpen(frSel,frPin)}
function drawHist(){const E=era?ERAS.find(x=>x[0]===era):null;frL=HIST.filter(h=>!E||(h[0]>=E[2]&&h[0]<=E[3])).map(h=>{h.era=ERAS.find(e=>h[0]>=e[2]&&h[0]<=e[3]);h.bh=h[3]?bh(h[3]):'';return h});frSel=-1;frPin=false;
 $('#histList').innerHTML=`<div class="fr" id="frTrack"><div class="axis"></div>${frL.map((h,i)=>`<button type="button" class="pt ${i%2?'dn':'up'}" style="--c:${ECOL[h.era[0]]};top:${i%2?'88px':'44px'};animation-delay:${Math.min(i,20)*25}ms" data-i="${i}" aria-expanded="false" aria-controls="frPop" aria-label="${h[0]} : ${esc(h[1])}"></button>`).join('')}</div><p class="small fhint" id="frHint">Passez la souris sur un point (ou touchez-le) pour lire l'événement.</p><div class="fpop" id="frPop" role="region" aria-label="Détail de la date" aria-live="polite" hidden></div>`;
 frPts=$$('#frTrack .pt');frLayout()}
{const box=$('#histList');
 box.addEventListener('pointerover',e=>{const b=e.target.closest('.pt');if(b&&e.pointerType!=='touch'&&!frPin)frOpen(+b.dataset.i,false);else if(e.target.closest('#frPop'))clearTimeout(frTm)});
 box.addEventListener('pointerout',e=>{if(frPin||e.pointerType==='touch')return;if(e.target.closest('.pt,#frPop')&&!(e.relatedTarget&&e.relatedTarget.closest&&e.relatedTarget.closest('.pt,#frPop'))){clearTimeout(frTm);frTm=setTimeout(frClose,250)}});
 box.addEventListener('click',e=>{const b=e.target.closest('.pt');if(b){const i=+b.dataset.i;if(frSel===i&&frPin)frClose();else frOpen(i,true)}else if(!e.target.closest('#frPop'))frClose()});
 box.addEventListener('focusin',e=>{const b=e.target.closest('.pt');if(b&&!frPin)frOpen(+b.dataset.i,false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&frSel>=0){const b=frPts[frSel];frClose();b&&box.contains(document.activeElement)&&b.focus()}});
 new ResizeObserver(frLayout).observe(box)}
$('#eraBtns').innerHTML=`<button class="chip" data-e="" aria-pressed="true">Toutes</button>`+ERAS.map(e=>`<button class="chip" data-e="${e[0]}" aria-pressed="false">${esc(e[1])}</button>`).join('');
$('#eraBtns').onclick=e=>{const b=e.target.closest('button');if(!b)return;era=b.dataset.e;$$('#eraBtns button').forEach(x=>x.setAttribute('aria-pressed',x===b));drawHist()};
drawHist();
$('#eraCards').innerHTML='<span class="small">Fiches des époques :</span>'+ERAS.map(e=>`<a class="chip xmore" style="margin:0" href="#x-era-${e[0]}">${esc(e[1])}</a>`).join('');
{let tm=null,k=0;const b=$('#histPlay'),stop=()=>{clearInterval(tm);tm=null;b.textContent='▶ Lecture animée'};
 b.onclick=()=>{if(tm){stop();frClose();return}k=0;b.textContent='■ Arrêter';const st=()=>{if(k>=frL.length){stop();return}hsTo($('#histList'),k);frOpen(k++,true)};st();tm=setInterval(st,RM?2600:1600)};
 $('#eraBtns').addEventListener('click',()=>{if(tm)stop()})}

/* ---------- COSMOLOGIE ---------- */
let cosI=1;
const cosCh=i=>CH.filter(c=>(c.l??COSMO.length-1)===i).sort(parNom);
function drawPyr(){$('#pyr').innerHTML=COSMO.map((c,i)=>`<button style="width:${30+i*10}%;background:${c[1]};color:${fgOn(c[1])};animation-delay:${i*80}ms" data-i="${i}" aria-pressed="${i===cosI}">${esc(c[0])}${CH.length?` <small>(${cosCh(i).length})</small>`:''}</button>`).join('')}
drawPyr();
function cos(i){cosI=i;const c=COSMO[i],L=cosCh(i);$('#cosd').innerHTML=`<h3>${esc(c[0])} ${c[3]?bh(c[3]):''}</h3><p>${esc(c[2])}</p><p class="small">Niveau ${i+1} sur ${COSMO.length}, du plus puissant au plus humain.</p>`+(CH.length?`<h4 style="margin:14px 0 0">${L.length} personnage${L.length>1?'s':''} avec une fiche</h4><ul class="cosl" style="--cc:${c[1]}">${L.map(x=>`<li><a href="#p-${x.s}">${esc(nomL(x))}</a></li>`).join('')}</ul>`:'<p class="small">Chargement des fiches…</p>')+more('cosmo',slug(c[0]));$$('#pyr button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i))}
$('#pyr').onclick=e=>{const b=e.target.closest('button');if(b)cos(+b.dataset.i)};cos(1);
document.querySelector('#cosmologie .lead').insertAdjacentHTML('beforeend',' '+bh("Ce classement n'est pas officiel : il change selon les auteurs et les époques (Al Ewing a par exemple ajouté le Premier Firmament dans Ultimates², en 2017)."));

/* ---------- MULTIVERS ---------- */
const KN={c:'Comics',f:'Films et séries',a:'Animation'};
const vNum=v=>v.num==='—'||v.num==='?'||v.num==='multiples'?v.num:'Terre-'+v.num;
const VC={mid:'#7d3db8',chr:'#f29a2e'};
/* Relations entre univers (choix éditorial, tirés des descriptions et des histoires citées) */
const REL=[['616','1610'],['616','6160'],['616','928'],['616','65'],['616','295'],['616','811'],['616','2149'],['616','807128'],['616','9200'],['616','982'],['616','311'],['616','58163'],['616','9997'],['616','691'],['616','8311'],['616','90214'],['616','14512'],['616','138'],['616','bw'],
['1610','6160'],['1610','bw'],['1610','2149'],['1610','sv'],['928','sv'],['65','sv'],['14512','sv'],['138','sv'],['8311','sv'],['90214','sv'],['982','sv'],
['bw','2149'],['bw','295'],['bw','807128'],
['199999','838'],['199999','828'],['199999','10005'],['199999','raimi'],['199999','webb'],['199999','wi'],['199999','82111'],['199999','yfn'],['wi','82111']];
const ADJ={};REL.forEach(([a,b])=>{(ADJ[a]??=[]).push(b);(ADJ[b]??=[]).push(a)});
/* Personnages dont la présence est citée dans les descriptions ou les œuvres (en plus du champ « univers » de la fiche) */
const XCH={'199999':['Iron Man','Captain America','Thor','Hulk','Black Widow','Hawkeye','Spider-Man','Doctor Strange','Black Panther','Captain Marvel','Loki','Scarlet Witch','Vision','Ant-Man (Scott Lang)','Star-Lord','Gamora'],
'838':['Captain Carter','Flèche noire','Mr Fantastique','Professeur X'],
'828':['Mr Fantastique','La Femme invisible','La Torche humaine','La Chose','Galactus','Shalla-Bal','H.E.R.B.I.E.'],
'10005':['Professeur X','Cyclope','Wolverine','Magneto','Tornade','Deadpool'],
'raimi':['Spider-Man','Spider-Man (Tobey Maguire)','Mary Jane Watson','Docteur Octopus','L\'Homme-sable','Le Bouffon vert','Venom'],
'webb':['Spider-Man','Spider-Man (Andrew Garfield)','Gwen Stacy','Le Lézard','Electro','Le Bouffon vert'],
'yfn':['Spider-Man','Le Bouffon vert','Harry Osborn','Tante May'],
'wi':['Captain Carter','Doctor Strange','Thor','Black Panther','Le Gardien','Kahhori'],
'x97':['Professeur X','Cyclope','Jean Grey','Wolverine','Tornade','Gambit','Magneto'],
'midnight':['Spider-Man'],
'bw':['Le Beyonder','Docteur Fatalis','Molecule Man','Doctor Strange'],
'295':['Magneto','Apocalypse','Professeur X','Cyclope','Wolverine'],
'811':['Wolverine','Kitty Pryde'],
'2149':['Spider-Man','Wolverine','Luke Cage']};
function vChars(v){const nums=v.num.split(/[ ·→]+/);const base=CH.filter(c=>String(c.u).split(/[ →]+/).some(u=>nums.includes(u)));const ex=(XCH[v.id]||[]).map(n=>CH.find(c=>c.n===n)).filter(Boolean);return [...new Set([...base,...ex])]}
let curV='616';
const vShort=v=>SH[v.id]||(/^\d+$/.test(v.num)?v.num:v.n);
function drawVMenu(){$('#vList').innerHTML=Object.entries(KN).map(([k,n])=>`<h4 class="k-${k}">${n}</h4>`+VERSES.filter(v=>v.k===k).map(v=>`<button type="button" class="k-${k}" role="menuitem" data-u="${v.id}" aria-current="${v.id===curV}"><span class="n">${esc(vNum(v))}</span><span>${esc(v.n)}</span></button>`).join('')).join('')}
const nrm=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function vHilite(){const q=nrm($('#vSearch').value.trim()),d=$('#vDia'),h=$('#vHits');d.classList.toggle('searching',!!q);let n=0;d.querySelectorAll('a').forEach(a=>{const m=!!q&&a.dataset.q.includes(q);a.classList.toggle('hit',m);if(m)n++});h.textContent=q?(n?`${n} résultat${n>1?'s':''}`:'Aucun résultat dans ce diagramme'):''}
function drawDia(v){const C=450,rel=(ADJ[v.id]||[]).map(id=>VERSES.find(x=>x.id===id)).filter(Boolean),chs=vChars(v),N=chs.length,two=N>150;
 /* Tout tient dans 900x900 : 1 cercle (étiquettes vers l'extérieur) ou 2 cercles (le second a ses étiquettes vers l'intérieur) */
 const RU=two?95:N>70?150:185,R1=two?345:N>70?340:285,R2=250,n1=two?Math.round(N*R1/(R1+R2)):N;
 const rings=[{R:R1,list:chs.slice(0,n1),out:true}];if(two)rings.push({R:R2,list:chs.slice(n1),out:false});
 const sp=Math.min(...rings.map(r=>2*Math.PI*r.R/Math.max(1,r.list.length))),fs=Math.max(4.5,Math.min(12,sp*.85)),dot=Math.max(2.5,Math.min(9,sp*.32));
 let ln='',nd='';
 rel.forEach((u,i)=>{const a=-Math.PI/2+i/rel.length*Math.PI*2,x=C+Math.cos(a)*RU,y=C+Math.sin(a)*RU,r=two?10:17,lab=vShort(u);
  ln+=`<line x1="${C}" y1="${C}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${VC.mid}" opacity=".4"/>`;
  nd+=`<a href="#u-${u.id}" data-u="${u.id}" data-q="${esc(nrm(u.n+' '+u.num))}" aria-label="${esc(lab)} : univers ${esc(u.n)}"><g class="nd2" transform="translate(${x.toFixed(1)},${y.toFixed(1)})"><title>${esc(u.n)} (${esc(vNum(u))})</title><circle r="${r}" fill="${VC.mid}"/><text y="${r+14}" text-anchor="middle" style="font-size:${two?10:12}px">${esc(two&&lab.length>7?lab.slice(0,6)+'…':lab)}</text></g></a>`});
 rings.forEach(({R,list,out})=>list.forEach((c,i)=>{const deg=-90+(i+.5)/list.length*360,a=deg*Math.PI/180,x=C+Math.cos(a)*R,y=C+Math.sin(a)*R,left=Math.cos(a)<0,rot=left?deg+180:deg,
  towardEnd=out?!left:left,anchor=towardEnd?'start':'end',tx=(towardEnd?1:-1)*(dot+5),
  room=out?C-R-dot-8:R-dot-8-(RU+(two?28:0)),mx=Math.max(6,Math.floor(room/(fs*.52))),lab=nomC(c).length>mx?nomC(c).slice(0,mx-1)+'…':nomC(c);
  if(N<=150)ln+=`<line x1="${C}" y1="${C}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${VC.chr}" opacity="${N>60?.07:.12}"/>`;
  nd+=`<a href="#p-${c.s}" data-q="${esc(nrm(nomC(c)+' '+(c.vo||'')+' '+c.n+' '+c.r))}" aria-label="${esc(nomC(c))} : fiche"><g class="nd2" transform="translate(${x.toFixed(1)},${y.toFixed(1)})"><title>Fiche : ${esc(nomC(c))}</title><circle r="${dot.toFixed(1)}" fill="${VC.chr}"/><text transform="rotate(${rot.toFixed(1)}) translate(${tx.toFixed(1)},${(fs*.33).toFixed(1)})" text-anchor="${anchor}" style="font-size:${fs.toFixed(1)}px">${esc(lab)}</text></g></a>`}));
 $('#vDia').innerHTML=ln+`<g class="ctr"><circle cx="${C}" cy="${C}" r="${two?44:62}" fill="${COL[v.k]}" opacity=".18"/><circle cx="${C}" cy="${C}" r="${two?34:48}" fill="${COL[v.k]}" stroke="var(--bg)" stroke-width="3"/><text x="${C}" y="${C+(two?6:8)}" text-anchor="middle" style="font-size:${two?18:24}px">${esc(/^\d+$/.test(v.num)?v.num:vShort(v).slice(0,10))}</text></g>`+nd;vHilite()}
function selectVerse(id,scroll){const v=VERSES.find(x=>x.id===id);if(!v)return;curV=id;
 $('#vCur').textContent=v.n;drawVMenu();
 const rel=(ADJ[id]||[]).length,n=CH.length?vChars(v).length:0;
 $('#vSel').innerHTML=`<div class="vnum">${esc(vNum(v))}</div><h3>${esc(v.n)} ${v.b?bh(v.b):''}</h3><span class="tag ${v.k}">${KN[v.k]}</span><span class="tag">${esc(v.y)}</span><p>${esc(v.d)}</p><p class="small">${CH.length?`${n} fiche${n>1?'s':''} liée${n>1?'s':''} · ${rel} univers en relation.`:'Chargement des fiches…'}</p>${more('verse',v.id)}`;
 $('#vLeg').innerHTML=`<span><i style="background:${COL[v.k]}"></i>Univers sélectionné</span><span><i style="background:${VC.mid}"></i>Autres univers en relation (clic : bascule)</span><span><i style="background:${VC.chr}"></i>Personnages liés (clic : fiche)</span>`;
 drawDia(v);if(scroll)$('#multivers').scrollIntoView()}
const homeV=c=>VERSES.find(v=>vChars(v).includes(c));
function vSuggest(){const q=nrm($('#vSearch').value.trim()),box=$('#vRes');if(!q){box.hidden=true;return}
 const us=VERSES.filter(v=>nrm(v.n+' '+v.num+' '+(SH[v.id]||'')+' terre '+v.num).includes(q)),cs=CH.filter(c=>nrm(nomC(c)+' '+(c.vo||'')+' '+c.n+' '+c.r).includes(q));
 let h='';if(us.length)h+=`<h4 class="k-x">Univers (${us.length})</h4>`+us.slice(0,8).map(v=>`<button type="button" role="option" class="k-${v.k}" data-ru="${v.id}"><span class="n">${esc(vNum(v))}</span><span>${esc(v.n)}</span></button>`).join('');
 if(cs.length)h+=`<h4 class="k-x">Personnages (${cs.length})</h4>`+cs.slice(0,12).map(c=>{const v=homeV(c);return `<button type="button" role="option" class="k-${v?v.k:'x'}" data-rc="${c.s}"><span>${esc(nomL(c))}</span>${v?`<span class="small">${esc(v.n)}</span>`:''}</button>`}).join('')+(cs.length>12?`<p class="small" style="margin:6px 10px">… et ${cs.length-12} autres : précisez la recherche.</p>`:'');
 if(!h)h='<p class="small" style="margin:8px 10px">Aucun personnage ni univers trouvé.</p>';box.innerHTML=h;box.hidden=false}
$('#vSearch').addEventListener('input',()=>{vHilite();vSuggest()});
$('#vSearch').addEventListener('focus',vSuggest);
$('#vSearch').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('#vRes button')?.click()}else if(e.key==='Escape'){$('#vRes').hidden=true}else if(e.key==='ArrowDown'){e.preventDefault();$('#vRes button')?.focus()}});
$('#vRes').addEventListener('keydown',e=>{const bs=[...$('#vRes').querySelectorAll('button')],i=bs.indexOf(document.activeElement);if(e.key==='ArrowDown'){e.preventDefault();bs[Math.min(i+1,bs.length-1)]?.focus()}else if(e.key==='ArrowUp'){e.preventDefault();(i>0?bs[i-1]:$('#vSearch')).focus()}else if(e.key==='Escape'){$('#vRes').hidden=true;$('#vSearch').focus()}});
$('#vRes').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const inp=$('#vSearch');
 if(b.dataset.ru){inp.value='';selectVerse(b.dataset.ru)}
 else{const c=CH.find(x=>x.s===b.dataset.rc);if(!c)return;if(!vChars(VERSES.find(x=>x.id===curV)).includes(c)){const v=homeV(c);if(v)selectVerse(v.id)}inp.value=nomC(c);vHilite()}
 $('#vRes').hidden=true});
document.addEventListener('click',e=>{if(!e.target.closest('.vsw'))$('#vRes').hidden=true});
{const b=$('#vBurger'),l=$('#vList');
 const close=()=>{l.hidden=true;b.setAttribute('aria-expanded','false')};
 b.onclick=e=>{e.stopPropagation();const o=l.hidden;l.hidden=!o;b.setAttribute('aria-expanded',String(o));if(o)(l.querySelector('[aria-current=true]')||l.querySelector('button'))?.focus()};
 l.onclick=e=>{const x=e.target.closest('[data-u]');if(x){close();selectVerse(x.dataset.u);b.focus()}};
 document.addEventListener('click',e=>{if(!e.target.closest('.vmenu'))close()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!l.hidden){close();b.focus()}});
 $('#vDia').addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;e.preventDefault();
  if(a.dataset.u)selectVerse(a.dataset.u);
  else location.hash=a.getAttribute('href').slice(1)});
 /* Depuis une fiche, le lien vers un univers navigue normalement : Retour ramène à la fiche */
 document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#u-"]');if(a&&!a.closest('#vDia')&&!a.closest('dialog')){e.preventDefault();selectVerse(a.getAttribute('href').slice(3),true)}});
}
selectVerse('616');

/* ---------- MONDES ---------- */
const ys=$('#yggsvg');
let yg=`<path d="M250 540 C240 470 255 420 250 280 C245 200 260 140 250 70" stroke="#7a5a3a" stroke-width="22" fill="none" stroke-linecap="round"/>`;
REALMS.forEach(r=>{yg+=`<path d="M250 ${r[2]+ (r[1]===250?0:20)} Q ${(250+r[1])/2} ${r[2]-30} ${r[1]} ${r[2]}" stroke="#8c6a45" stroke-width="7" fill="none" stroke-linecap="round"/>`});
yg+=`<path d="M250 520 q-80 10 -150 30 M250 520 q80 10 150 30 M250 530 q-30 15 -60 25 M250 530 q30 15 60 25" stroke="#6b4c2e" stroke-width="6" fill="none" stroke-linecap="round"/>`;
const RC=['#e8b923','#3fa36b','#8fd3ff','#b07a3c','#2f6bd8','#9fd8ee','#5a4d7a','#e65a1e','#7a8a96'];
REALMS.forEach((r,i)=>{yg+=`<g class="rl" tabindex="0" role="button" data-i="${i}" aria-label="${esc(r[0])}"><circle cx="${r[1]}" cy="${r[2]}" r="30" fill="${RC[i]}" stroke="var(--card)" stroke-width="4"/><circle cx="${r[1]-9}" cy="${r[2]-9}" r="9" fill="#fff" opacity=".35"/><text x="${r[1]}" y="${r[2]+48}" text-anchor="middle">${esc(r[0])}</text></g>`});
ys.innerHTML=yg;
const rdlg=$('#rdlg');
function realm(i){const r=REALMS[i],bg=RC[i],fg=fgOn(bg);
 $('#rdC').innerHTML=`<div class="mh" style="background:${bg};color:${fg}"><div><h3 id="rdT">${esc(lieuL(r[0]))}</h3><span>Royaume ${i+1} sur ${REALMS.length} d'Yggdrasil</span></div><button class="xbtn" id="rdX" aria-label="Fermer">×</button></div><div class="mb"><p>${esc(r[3])}</p><dl><dt>Dans le MCU</dt><dd>${esc(r[4])}</dd></dl><p class="small">Les Neuf Royaumes apparaissent dès Journey into Mystery (1962). Les comics ont révélé en 2014 un dixième royaume, Heven, celui des anges.</p></div>`;
 $('#rdC .mb').insertAdjacentHTML('beforeend',xExtra('realm',slug(r[0])));
  $('#rdX').onclick=()=>rdlg.close();
 $$('#yggsvg .rl circle:first-child').forEach((c,j)=>c.setAttribute('stroke',j===i?'#e62429':'var(--card)'));
 showSheet(rdlg)}
rdlg.addEventListener('click',e=>{if(e.target===rdlg)rdlg.close()});
rdlg.addEventListener('close',()=>$$('#yggsvg .rl circle:first-child').forEach(c=>c.setAttribute('stroke','var(--card)')));
ys.onclick=e=>{const g=e.target.closest('.rl');if(g)realm(+g.dataset.i)};
ys.onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&e.target.closest('.rl')){e.preventDefault();realm(+e.target.closest('.rl').dataset.i)}};

/* ----- Outils communs : tuile flottante + barre « burger + recherche » ----- */
const tileHTML=(p,extra)=>`<h3>${esc(lieuL(p[0]))}</h3><p>${esc(p[1])}</p>${p[2]?`<span class="tag f">${esc(p[2])}</span>`:`<span class="tag">Comics seulement</span>`}${extra?`<p class="small" style="margin:10px 0 0">${extra}</p>`:''}`;
function placePop(pop,wrap,r){const w=wrap.getBoundingClientRect();pop.hidden=false;const pw=pop.offsetWidth,ph=pop.offsetHeight,cx=r.left+r.width/2-w.left;
 let top=r.bottom-w.top+8;if(top+ph>w.height)top=r.top-w.top-ph-8;if(top<0)top=Math.max(0,Math.min(r.bottom-w.top+8,w.height-ph));
 pop.style.left=Math.max(0,Math.min(w.width-pw,cx-pw/2))+'px';pop.style.top=top+'px'}
function popper(pop,wrap,html,rectOf){let sel=-1,pin=false,tm=null;
 const api={open(i,p){clearTimeout(tm);const r=rectOf(i);if(!r)return;sel=i;pin=!!p;pop.innerHTML=html(i);placePop(pop,wrap,r)},
  close(){clearTimeout(tm);sel=-1;pin=false;pop.hidden=true},later(){clearTimeout(tm);if(!pin)tm=setTimeout(api.close,250)},keep(){clearTimeout(tm)},
  refresh(){if(sel<0)return;const r=rectOf(sel);if(r)placePop(pop,wrap,r);else pop.hidden=true},get sel(){return sel},get pin(){return pin}};
 pop.addEventListener('pointerenter',api.keep);pop.addEventListener('pointerleave',api.later);return api}
function finderBar(host,pre,label,names,pick,query){host.className='vbar';
 host.innerHTML=`<div class="vmenu"><button type="button" aria-haspopup="true" aria-expanded="false" aria-controls="${pre}L"><span class="bg" aria-hidden="true">☰</span><span>${label} : <b>Choisir…</b></span></button><div class="vlist" id="${pre}L" hidden>${names.map((n,i)=>`<button type="button" role="menuitem" data-i="${i}"><span>${esc(n)}</span></button>`).join('')}</div></div><div class="vsearch"><div class="vsw"><input type="search" placeholder="Rechercher…" aria-label="Rechercher : ${esc(label)}" autocomplete="off"></div><span class="small" role="status" aria-live="polite"></span></div>`;
 const mb=host.querySelector('.vmenu>button'),ml=host.querySelector('.vlist'),inp=host.querySelector('input'),hits=host.querySelector('.vsearch>.small'),cur=mb.querySelector('b');let last=[];
 const close=()=>{ml.hidden=true;mb.setAttribute('aria-expanded','false')};
 mb.onclick=e=>{e.stopPropagation();const o=ml.hidden;ml.hidden=!o;mb.setAttribute('aria-expanded',String(o));if(o)ml.querySelector('button')?.focus()};
 ml.onclick=e=>{const b=e.target.closest('[data-i]');if(!b)return;const i=+b.dataset.i;close();inp.value='';hits.textContent='';ml.querySelectorAll('[aria-current]').forEach(x=>x.removeAttribute('aria-current'));b.setAttribute('aria-current','true');cur.textContent=names[i];pick(i);mb.focus()};
 ml.onkeydown=e=>{const bs=[...ml.querySelectorAll('button')],i=bs.indexOf(document.activeElement);if(e.key==='ArrowDown'){e.preventDefault();bs[Math.min(i+1,bs.length-1)].focus()}else if(e.key==='ArrowUp'){e.preventDefault();bs[Math.max(i-1,0)].focus()}};
 document.addEventListener('click',e=>{if(!e.target.closest('.vmenu')||!host.contains(e.target))close()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!ml.hidden){close();mb.focus()}});
 inp.addEventListener('input',()=>{const q=nrm(inp.value.trim());last=q?query(q):(query(''),[]);hits.textContent=q?(last.length?`${last.length} résultat${last.length>1?'s':''}`:'Aucun résultat'):''});
 inp.addEventListener('keydown',e=>{if(e.key==='Enter'&&last.length){e.preventDefault();cur.textContent=names[last[0]];pick(last[0])}});
 return{setCur:n=>cur.textContent=n}}

/* ----- Planètes et lieux de l'espace : un petit univers ----- */
{
const NSP='http://www.w3.org/2000/svg';
/* x, y, rayon, couleur claire, couleur sombre, type de rendu (positions et teintes choisies pour la mise en scène) */
const SPS=[[130,120,40,'#7be0b0','#1f6b5a','plain'],[340,90,30,'#a98bff','#3a2a6e','bands'],[570,130,44,'#f0a8d8','#7a2d6b','ring'],[690,270,38,'#f4b862','#8a4a14','bands'],
[165,300,36,'#ffe27a','#c28a14','moon'],[420,270,42,'#d8b46a','#5a4020','bands'],[610,410,34,'#a89a86','#4a4036','skull'],[110,500,34,'#8ff0ff','#2a6fb8','plain'],
[330,480,40,'#58b0ff','#1c6fb0','earth'],[520,580,26,'#d6d6de','#6c6c78','crater'],[710,540,36,'#e05a5a','#3b0f2a','plain'],[235,640,34,'#e0e0e0','#444','patch']];
const rng=(a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296})(7);
function planet(i,[x,y,r,c1,c2,k]){
 const defs=`<radialGradient id="pg${i}" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient><radialGradient id="gl${i}"><stop offset=".5" stop-color="${c1}" stop-opacity=".35"/><stop offset="1" stop-color="${c1}" stop-opacity="0"/></radialGradient><clipPath id="cp${i}"><circle r="${r}"/></clipPath>`;
 const sh=`<circle r="${r}" fill="url(#shd)"/>`,base=`<circle r="${r}" fill="url(#pg${i})"/>`;let back='',body='',front='';
 if(k==='bands')body=base+`<g clip-path="url(#cp${i})" fill="${c2}" opacity=".4"><rect x="${-r}" y="${-r*.55}" width="${2*r}" height="${r*.22}"/><rect x="${-r}" y="${-r*.05}" width="${2*r}" height="${r*.3}"/><rect x="${-r}" y="${r*.5}" width="${2*r}" height="${r*.16}"/></g>`+sh;
 else if(k==='ring'){const rx=r*1.75,ry=r*.42;back=`<path d="M${-rx} 0A${rx} ${ry} 0 0 1 ${rx} 0" transform="rotate(-18)" fill="none" stroke="${c1}" stroke-width="6" opacity=".75"/>`;body=base+sh;front=`<path d="M${-rx} 0A${rx} ${ry} 0 0 0 ${rx} 0" transform="rotate(-18)" fill="none" stroke="${c1}" stroke-width="6" opacity=".95"/>`}
 else if(k==='moon')body=base+sh+`<circle cx="${r*1.55}" cy="${-r*.75}" r="${r*.22}" fill="#cfcfd6"/>`;
 else if(k==='earth')body=base+`<g clip-path="url(#cp${i})" fill="#3f9a52"><ellipse cx="${-r*.3}" cy="${-r*.2}" rx="${r*.45}" ry="${r*.3}" transform="rotate(-25)"/><ellipse cx="${r*.35}" cy="${r*.35}" rx="${r*.4}" ry="${r*.22}" transform="rotate(20)"/><ellipse cx="${r*.55}" cy="${-r*.45}" rx="${r*.2}" ry="${r*.14}"/></g><circle r="${r}" fill="#fff" opacity=".08"/>`+sh;
 else if(k==='crater')body=base+`<circle cx="${-r*.3}" cy="${-r*.2}" r="${r*.25}" fill="#8a8a96" opacity=".7"/><circle cx="${r*.35}" cy="${r*.3}" r="${r*.18}" fill="#8a8a96" opacity=".7"/><circle cx="${r*.1}" cy="${r*.62}" r="${r*.12}" fill="#8a8a96" opacity=".7"/><circle cx="${r*.2}" cy="${-r*.45}" r="${r*.3}" fill="#4aa3ff" opacity=".45"/>`+sh;
 else if(k==='patch')body=`<g clip-path="url(#cp${i})"><rect x="${-r}" y="${-r}" width="${r}" height="${r}" fill="#e05a5a"/><rect x="0" y="${-r}" width="${r}" height="${r}" fill="#4f86ff"/><rect x="${-r}" y="0" width="${r}" height="${r}" fill="#3fa36b"/><rect x="0" y="0" width="${r}" height="${r}" fill="#f2c14e"/><path d="M${-r} 0H${r}M0 ${-r}V${r}" stroke="#111" stroke-width="3"/></g>`+sh;
 else if(k==='skull')body=`<ellipse rx="${r*.95}" ry="${r*.82}" fill="url(#pg${i})"/><ellipse cx="${-r*.34}" cy="${-r*.08}" rx="${r*.22}" ry="${r*.26}" fill="#15110d"/><ellipse cx="${r*.34}" cy="${-r*.08}" rx="${r*.22}" ry="${r*.26}" fill="#15110d"/><path d="M${-r*.12} ${r*.2}L0 ${r*.05}L${r*.12} ${r*.2}Z" fill="#15110d"/><g fill="#ffd27a"><circle cx="${-r*.5}" cy="${r*.45}" r="2.2"/><circle cx="${r*.1}" cy="${r*.58}" r="2.2"/><circle cx="${r*.55}" cy="${r*.35}" r="2.2"/><circle cx="${r*.3}" cy="${-r*.6}" r="2.2"/></g>`;
 else body=base+sh;
 return `<defs>${defs}</defs><circle r="${r*1.5}" fill="url(#gl${i})"/>${back}<g class="body">${body}</g>${front}<circle class="halo" r="${r*1.35+8}"/>`}
const sv=$('#spSvg'),scn=$('#spScn'),pop=$('#spPop');
let s=`<defs><radialGradient id="shd" cx=".3" cy=".25" r=".95"><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></radialGradient><radialGradient id="nb1"><stop offset="0" stop-color="#6a3fc9" stop-opacity=".35"/><stop offset="1" stop-color="#6a3fc9" stop-opacity="0"/></radialGradient><radialGradient id="nb2"><stop offset="0" stop-color="#e62429" stop-opacity=".25"/><stop offset="1" stop-color="#e62429" stop-opacity="0"/></radialGradient></defs><rect width="800" height="700" fill="#0c0b10"/><ellipse cx="220" cy="180" rx="320" ry="230" fill="url(#nb1)"/><ellipse cx="620" cy="520" rx="330" ry="250" fill="url(#nb2)"/>`;
for(let i=0;i<150;i++){const x=rng()*800,y=rng()*700,r=.5+rng()*1.3;s+=`<circle class="${i%5?'':'st'}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="#fff" opacity="${(.3+rng()*.6).toFixed(2)}" style="animation-delay:${(rng()*3).toFixed(1)}s"/>`}
SPACE.forEach((p,i)=>{const [x,y,r]=SPS[i];s+=`<g class="pn" tabindex="0" role="button" data-i="${i}" aria-label="${esc(p[0])}" transform="translate(${x},${y})"><g class="pw" style="animation-delay:${-i*.9}s;animation-duration:${6+i%4}s">${planet(i,SPS[i])}<text y="${r+24}" text-anchor="middle">${esc(p[0])}</text></g></g>`});
sv.innerHTML=s;
const pns=$$('#spSvg .pn'),tp=popper(pop,scn,i=>tileHTML(SPACE[i])+more('space',slug(SPACE[i][0])),i=>pns[i].querySelector('.body').getBoundingClientRect());
const hl=set=>{sv.classList.toggle('srch',set.length>0);pns.forEach((g,i)=>g.classList.toggle('hit',set.includes(i)))};
const fb=finderBar($('#spBar'),'sp','Lieu de l\'espace',SPACE.map(p=>lieuL(p[0])),i=>{hl([i]);tp.open(i,true)},q=>{tp.close();const m=q?SPACE.map((p,i)=>nrm(lieuL(p[0])+' '+p[1]+' '+p[2]).includes(q)?i:-1).filter(i=>i>=0):[];hl(m);return m});
sv.addEventListener('pointerover',e=>{const g=e.target.closest('.pn');if(g&&e.pointerType!=='touch'&&!tp.pin)tp.open(+g.dataset.i,false)});
sv.addEventListener('pointerout',e=>{if(e.target.closest('.pn')&&e.pointerType!=='touch')tp.later()});
sv.addEventListener('click',e=>{const g=e.target.closest('.pn');if(g){const i=+g.dataset.i;if(tp.sel===i&&tp.pin)tp.close();else{tp.open(i,true);hl([i]);fb.setCur(lieuL(SPACE[i][0]))}}else{tp.close();if(!$('#spBar input').value)hl([])}});
sv.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.closest('.pn')){e.preventDefault();e.target.closest('.pn').dispatchEvent(new MouseEvent('click',{bubbles:true}))}});
sv.addEventListener('focusin',e=>{const g=e.target.closest('.pn');if(g&&!tp.pin)tp.open(+g.dataset.i,false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')tp.close()});
addEventListener('resize',()=>tp.refresh());
}

/* ----- Lieux de la Terre : un globe à faire tourner ----- */
{
/* [latitude, longitude, précision de l'emplacement] ; les lieux fictifs sont placés de façon approximative */
const EG={"Wakanda":[5,36,"Afrique de l'Est, près du lac Turkana (lieu fictif, emplacement approximatif)"],"Latvérie":[45.8,21,"Balkans, région du Banat (lieu fictif, emplacement approximatif)"],"Atlantide":[30,-40,"Océan Atlantique (lieu fictif, emplacement approximatif)"],
"Attilan":[29,87,"Himalaya (lieu fictif, emplacement approximatif) ; la cité a ensuite été déplacée sur la Lune"],"Genosha":[-24,40,"Au large de la côte sud-est de l'Afrique (lieu fictif, emplacement approximatif)"],"Krakoa":[-10,-150,"Océan Pacifique (lieu fictif, emplacement non confirmé)"],
"Terre sauvage":[-76,40,"Antarctique (lieu fictif, emplacement approximatif)"],"Madripoor":[.7,104,"Asie du Sud-Est, au sud de Singapour (lieu fictif, emplacement approximatif)"],"Sokovie":[48.5,24,"Europe de l'Est (lieu fictif, emplacement approximatif)"],
"Hell's Kitchen":[40.763,-73.992,"New York, Manhattan"],"Institut Xavier":[41.2,-73.7,"Westchester, État de New York (lieu fictif, emplacement approximatif)"],"Baxter Building":[40.752,-73.978,"New York, Manhattan (adresse fictive)"],
"Sanctum Sanctorum":[40.7295,-74.0011,"Greenwich Village, New York (adresse fictive)"],"Manoir / Tour des Avengers":[40.756,-73.986,"New York, Manhattan (adresse fictive)"],"K'un-Lun":[31,91,"Himalaya (lieu fictif, emplacement approximatif) ; n'apparaît sur Terre que tous les dix ans"],
"Kamar-Taj":[27.7,85.3,"Katmandou, Népal (lieu fictif)"],"Île des Monstres":[40,135,"Mer du Japon ou Pacifique, selon les sources (lieu fictif, emplacement approximatif)"]};
const MARS='Hors de la Terre : la planète Mars, rebaptisée Arakko par les mutants.';
const cv=$('#erCv'),wrap=$('#erScn'),pop=$('#erPop'),mars=$('#erMars');
if(!window.d3){wrap.innerHTML='<p class="small" style="padding:16px;color:#ddd">Le globe n\'a pas pu se charger (bibliothèque d3 indisponible). Les lieux sont listés dans le menu.</p>';}
else{
const ctx=cv.getContext('2d'),rad=Math.PI/180,deg=180/Math.PI;
const it=EARTH.map((p,i)=>({p,i,g:EG[p[0]]||null}));
const proj=d3.geoOrthographic().clipAngle(90).precision(.4).rotate([-15,-25,0]),path=d3.geoPath(proj,ctx),grat=d3.geoGraticule10(),sph={type:'Sphere'};
let W=600,k=1,LAND=null,hits=[],hover=-1,selI=-1,drag=null,anim=null,raf=0;
fetch('land.json').then(r=>r.json()).then(g=>{LAND=g;dirty()}).catch(()=>{});
const popr=popper(pop,wrap,i=>tileHTML(EARTH[i],it[i].g?'📍 '+esc(it[i].g[2]):'📍 '+MARS)+more('earth',slug(EARTH[i][0])),i=>{const o=it[i];const cr=cv.getBoundingClientRect();if(!o.g){const m=mars.getBoundingClientRect();return m}if(!o.vis)return null;return{left:cr.left+o.mx-9,top:cr.top+o.my-9,width:18,height:18,bottom:cr.top+o.my+9}});
/* versor : rotations libres dans tous les sens */
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const vers=e=>{const l=e[0]/2*rad,p=e[1]/2*rad,g=e[2]/2*rad,sl=Math.sin(l),cl=Math.cos(l),sp=Math.sin(p),cp=Math.cos(p),sg=Math.sin(g),cg=Math.cos(g);return[cl*cp*cg+sl*sp*sg,sl*cp*cg-cl*sp*sg,cl*sp*cg+sl*cp*sg,cl*cp*sg-sl*sp*cg]};
const vrot=q=>[Math.atan2(2*(q[0]*q[1]+q[2]*q[3]),1-2*(q[1]*q[1]+q[2]*q[2]))*deg,Math.asin(Math.max(-1,Math.min(1,2*(q[0]*q[2]-q[3]*q[1]))))*deg,Math.atan2(2*(q[0]*q[3]+q[1]*q[2]),1-2*(q[2]*q[2]+q[3]*q[3]))*deg];
const vcart=e=>{const l=e[0]*rad,p=e[1]*rad,c=Math.cos(p);return[c*Math.cos(l),c*Math.sin(l),Math.sin(p)]};
const vdelta=(a,b)=>{const w=cross(a,b),l=Math.sqrt(dot(w,w));if(!l)return[1,0,0,0];const t=Math.acos(Math.max(-1,Math.min(1,dot(a,b))))/2,s=Math.sin(t);return[Math.cos(t),w[2]/l*s,-w[1]/l*s,w[0]/l*s]};
const vmul=(a,b)=>[a[0]*b[0]-a[1]*b[1]-a[2]*b[2]-a[3]*b[3],a[0]*b[1]+a[1]*b[0]+a[2]*b[3]-a[3]*b[2],a[0]*b[2]-a[1]*b[3]+a[2]*b[0]+a[3]*b[1],a[0]*b[3]+a[1]*b[2]-a[2]*b[1]+a[3]*b[0]];
function size(){const w=Math.max(260,wrap.clientWidth),d=Math.min(devicePixelRatio||1,2);W=w;cv.width=cv.height=Math.round(w*d);ctx.setTransform(d,0,0,d,0,0);popr.refresh();dirty()}
function layout(){proj.translate([W/2,W/2]).scale(W/2*.88*k);const c=proj.invert([W/2,W/2])||[0,0];const vs=[];
 it.forEach(o=>{o.vis=false;if(!o.g)return;if(d3.geoDistance([o.g[1],o.g[0]],c)>1.52)return;const q=proj([o.g[1],o.g[0]]);if(!q)return;o.x=o.mx=q[0];o.y=o.my=q[1];o.vis=true;o.grp=0;vs.push(o)});
 const used=new Set();vs.forEach(a=>{if(used.has(a))return;const g=[a];used.add(a);for(const b of vs)if(!used.has(b)&&g.some(m=>Math.hypot(m.x-b.x,m.y-b.y)<18)){g.push(b);used.add(b)}
  if(g.length>1){const cx=g.reduce((s,m)=>s+m.x,0)/g.length,cy=g.reduce((s,m)=>s+m.y,0)/g.length,rho=14+3.2*g.length;g.forEach((m,j)=>{const an=-Math.PI/2+j/g.length*Math.PI*2;m.mx=cx+Math.cos(an)*rho;m.my=cy+Math.sin(an)*rho;m.grp=1})}})}
function draw(){layout();const R=W/2*.88*k,t=performance.now();ctx.clearRect(0,0,W,W);
 const gl=ctx.createRadialGradient(W/2,W/2,R*.95,W/2,W/2,R*1.15);gl.addColorStop(0,'rgba(110,170,255,.45)');gl.addColorStop(1,'rgba(110,170,255,0)');ctx.fillStyle=gl;ctx.beginPath();ctx.arc(W/2,W/2,R*1.15,0,7);ctx.fill();
 const og=ctx.createRadialGradient(W/2-R*.35,W/2-R*.35,R*.1,W/2,W/2,R);og.addColorStop(0,'#3a86c8');og.addColorStop(1,'#0c2a55');ctx.beginPath();path(sph);ctx.fillStyle=og;ctx.fill();
 ctx.beginPath();path(grat);ctx.strokeStyle='rgba(255,255,255,.13)';ctx.lineWidth=.6;ctx.stroke();
 if(LAND){ctx.beginPath();path(LAND);ctx.fillStyle='#3f9a56';ctx.fill();ctx.strokeStyle='#2c6e3f';ctx.lineWidth=.7;ctx.stroke()}
 const sd=ctx.createRadialGradient(W/2-R*.3,W/2-R*.3,R*.3,W/2,W/2,R);sd.addColorStop(0,'rgba(0,0,0,0)');sd.addColorStop(1,'rgba(0,0,20,.5)');ctx.beginPath();path(sph);ctx.fillStyle=sd;ctx.fill();
 const vis=it.filter(o=>o.vis),dim=hits.length>0;
 vis.forEach(o=>{if(o.grp){ctx.beginPath();ctx.moveTo(o.x,o.y);ctx.lineTo(o.mx,o.my);ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=1;ctx.stroke();ctx.beginPath();ctx.arc(o.x,o.y,2,0,7);ctx.fillStyle='#fff';ctx.fill()}});
 vis.forEach(o=>{const h=hits.includes(o.i),act=h||o.i===hover||o.i===selI;ctx.globalAlpha=dim&&!h?.28:1;
  if(h){const ph=RM?0:(Math.sin(t/260)+1)/2;ctx.beginPath();ctx.arc(o.mx,o.my,14+ph*6,0,7);ctx.strokeStyle='#ffd23f';ctx.lineWidth=3;ctx.stroke()}
  ctx.beginPath();ctx.arc(o.mx,o.my,act?9:6.5,0,7);ctx.fillStyle=h?'#ffd23f':'#e62429';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#fff';ctx.stroke();
  if(act||k>=2.4){ctx.font='700 13px "Source Sans 3",sans-serif';ctx.lineWidth=4;ctx.strokeStyle='rgba(8,10,20,.9)';ctx.fillStyle='#fff';ctx.textAlign='left';ctx.strokeText(o.p[0],o.mx+13,o.my+4);ctx.fillText(o.p[0],o.mx+13,o.my+4)}
  ctx.globalAlpha=1});
 mars.classList.toggle('hit',hits.includes(it.findIndex(o=>!o.g)));mars.classList.toggle('dim',dim&&!hits.includes(it.findIndex(o=>!o.g)))}
function loop(){raf=0;if(anim)step();draw();if(anim||(hits.length&&!RM&&inView(wrap)))raf=requestAnimationFrame(loop)}
function dirty(){if(!raf)raf=requestAnimationFrame(loop)}
function step(){const a=anim,u=Math.min(1,(performance.now()-a.t0)/a.d),e=d3.easeCubicInOut(u);proj.rotate([a.r0[0]+(a.r1[0]-a.r0[0])*e,a.r0[1]+(a.r1[1]-a.r0[1])*e,a.r0[2]+(a.r1[2]-a.r0[2])*e]);k=a.k0+(a.k1-a.k0)*e;if(u>=1){const f=a.done;anim=null;f&&f()}}
function rotateTo(r1,k1,done){const r0=proj.rotate();r1=[r0[0]+((r1[0]-r0[0]+540)%360-180),r1[1],0];if(RM){proj.rotate(r1);k=k1;dirty();done&&done();return}anim={t0:performance.now(),d:900,r0,r1,k0:k,k1,done};dirty()}
const pt=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
const near=p=>{let b=-1,bd=15;it.forEach(o=>{if(!o.vis)return;const d=Math.hypot(o.mx-p[0],o.my-p[1]);if(d<bd){bd=d;b=o.i}});return b};
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);anim=null;const p=pt(e),v=proj.invert(p);drag={p,moved:false,v0:v?vcart(v):null,q0:vers(proj.rotate()),r0:proj.rotate(),id:e.pointerId}});
cv.addEventListener('pointermove',e=>{const p=pt(e);
 if(drag){if(!drag.moved&&Math.hypot(p[0]-drag.p[0],p[1]-drag.p[1])>5){drag.moved=true;popr.close();hover=-1}
  if(drag.moved&&drag.v0){proj.rotate(drag.r0);const v=proj.invert(p);if(v){const q=vmul(drag.q0,vdelta(drag.v0,vcart(v)));proj.rotate(vrot(q));dirty()}}return}
 if(e.pointerType==='touch')return;const h=near(p);if(h!==hover){hover=h;cv.style.cursor=h>=0?'pointer':'grab';if(h>=0&&!popr.pin)popr.open(h,false);else if(h<0)popr.later();dirty()}});
cv.addEventListener('pointerup',e=>{const d=drag;drag=null;if(!d)return;if(d.moved){proj.rotate(proj.rotate());popr.refresh();dirty();return}
 const h=near(pt(e));if(h>=0){if(popr.sel===h&&popr.pin){popr.close();selI=-1}else{popr.open(h,true);selI=h;fb.setCur(lieuL(EARTH[h][0]))}}else{popr.close();selI=-1}dirty()});
cv.addEventListener('pointerleave',()=>{if(!drag){hover=-1;popr.later();dirty()}});
cv.addEventListener('keydown',e=>{const r=proj.rotate(),s=8/k;const m={ArrowLeft:[s,0],ArrowRight:[-s,0],ArrowUp:[0,-s],ArrowDown:[0,s]}[e.key];if(m){e.preventDefault();proj.rotate([r[0]+m[0],Math.max(-90,Math.min(90,r[1]+m[1])),r[2]]);popr.refresh();dirty()}else if(e.key==='+'||e.key==='='){k=Math.min(6,k*1.3);dirty()}else if(e.key==='-'){k=Math.max(1,k/1.3);dirty()}});
$('#erZi').onclick=()=>{k=Math.min(6,k*1.4);popr.refresh();dirty()};$('#erZo').onclick=()=>{k=Math.max(1,k/1.4);popr.refresh();dirty()};
$('#erZr').onclick=()=>{popr.close();selI=-1;hits=[];rotateTo([-15,-25,0],1)};
const hl=a=>{hits=a;dirty()};
const fb=finderBar($('#erBar'),'er','Lieu de la Terre',EARTH.map(p=>lieuL(p[0])),i=>{const o=it[i];hl([i]);selI=i;
  if(!o.g){popr.open(i,true);return}popr.close();rotateTo([-o.g[1],-o.g[0],0],Math.max(k,1.6),()=>popr.open(i,true))},
 q=>{popr.close();const m=q?EARTH.map((p,i)=>nrm(lieuL(p[0])+' '+p[1]+' '+(EG[p[0]]?EG[p[0]][2]:'mars')).includes(q)?i:-1).filter(i=>i>=0):[];hl(m);if(!q){selI=-1}return m});
mars.onclick=()=>{const i=it.findIndex(o=>!o.g);if(popr.sel===i&&popr.pin)popr.close();else{popr.open(i,true);hl([i]);fb.setCur(lieuL(EARTH[i][0]))}};
document.addEventListener('keydown',e=>{if(e.key==='Escape'){popr.close();selI=-1;dirty()}});
new ResizeObserver(size).observe(wrap);size();sight.observe(wrap);wakers.push(()=>{if(hits.length)dirty()});
}
}

/* ----- Dimensions et plans d'existence : un flux d'énergie qui se divise en quatre familles ----- */
{
const FAM=[{n:'Magiques',c:'#9b6bff',d:'Ouvertes par la magie, les sortilèges et les pactes.',m:[0,3,8,5,7,11]},{n:'Scientifiques',c:'#27c3e6',d:'Mondes de la matière et de l\'énergie, atteints par la science.',m:[1,2]},
 {n:'Médiatiques et administratives',c:'#ff4fa3',d:'Réalités fabriquées, diffusées ou administrées.',m:[4,10]},{n:'Cosmiques',c:'#ffc83d',d:'Lieux liés aux forces fondamentales de l\'univers.',m:[6,9]}];
const KIND=['vortex','neg','quantum','limbo','tv','astral','soul','hell','mirror','nexus','void','dream'];
const H=1340,BY=[140,640,860,1080],ROWS=[[240,380,520],[740],[960],[1180]],XL=150,XR=650,PR=46;
const sx=y=>400+14*Math.sin(y/80);
const rng=(a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296})(11);
function art(k,i,c){const cl=`<clipPath id="dc${i}"><circle r="${PR}"/></clipPath>`;let b='';
 switch(k){
 case'vortex':b=`<circle r="${PR}" fill="#07040f"/><g class="rot"><path d="M-42 0A42 42 0 0 1 0 -42A32 32 0 0 1 32 0A22 22 0 0 1 0 22A12 12 0 0 1 -12 0" fill="none" stroke="#b57cff" stroke-width="4" stroke-linecap="round"/><path d="M42 0A42 42 0 0 1 0 42A32 32 0 0 1 -32 0A22 22 0 0 1 0 -22A12 12 0 0 1 12 0" fill="none" stroke="#6a3fc9" stroke-width="3" stroke-linecap="round"/></g><circle r="7" fill="#000" stroke="#d9c2ff" stroke-width="1.5"/>`;break;
 case'neg':b=`<circle r="${PR}" fill="url(#ng)"/><g class="rot" style="animation-duration:30s"><circle r="36" fill="none" stroke="#0a2a55" stroke-width="2" stroke-dasharray="6 6"/></g><path class="flk" d="M-42 -8L-22 8L-9 -12L9 10L22 -8L42 6" fill="none" stroke="#0a2a55" stroke-width="3.5" stroke-linejoin="round"/>`;break;
 case'quantum':b=`<circle r="${PR}" fill="#06122b"/><g fill="none" stroke="#5fe3ff" stroke-width="1.8"><circle class="pls" r="40"/><circle class="pls" r="28" style="animation-delay:-.7s"/><circle class="pls" r="17" style="animation-delay:-1.4s"/></g><circle r="5" fill="#fff"/><g fill="#5fe3ff"><circle cx="-24" cy="-24" r="1.8"/><circle cx="24" cy="-20" r="1.8"/><circle cx="-26" cy="22" r="1.8"/><circle cx="22" cy="26" r="1.8"/></g>`;break;
 case'limbo':b=`<circle r="${PR}" fill="url(#lb)"/><g class="rot" style="animation-duration:9s"><circle r="36" fill="none" stroke="#ff6a3d" stroke-width="6" stroke-dasharray="12 9" stroke-linecap="round"/></g><g class="rotr" style="animation-duration:6s"><circle r="22" fill="none" stroke="#ffb15c" stroke-width="4" stroke-dasharray="7 8" stroke-linecap="round"/></g><circle r="8" fill="#1a0505"/>`;break;
 case'tv':b=`<rect x="-42" y="-30" width="84" height="60" rx="10" fill="#10101a" stroke="#ff4fa3" stroke-width="3"/><g clip-path="url(#dr${i})" class="flk"><rect x="-36" y="-24" width="12" height="48" fill="#f2f2f2"/><rect x="-24" y="-24" width="12" height="48" fill="#f2c14e"/><rect x="-12" y="-24" width="12" height="48" fill="#27c3e6"/><rect x="0" y="-24" width="12" height="48" fill="#3fa36b"/><rect x="12" y="-24" width="12" height="48" fill="#e05a5a"/><rect x="24" y="-24" width="12" height="48" fill="#4f86ff"/></g><g stroke="#000" stroke-opacity=".35" stroke-width="1">${[-20,-14,-8,-2,4,10,16,22].map(y=>`<line x1="-36" x2="36" y1="${y}" y2="${y}"/>`).join('')}</g><path d="M-12 -30L-22 -44M12 -30L22 -44" stroke="#ff4fa3" stroke-width="3" stroke-linecap="round"/><clipPath id="dr${i}"><rect x="-36" y="-24" width="72" height="48" rx="6"/></clipPath>`;break;
 case'astral':b=`<circle r="${PR}" fill="url(#as)"/><g opacity=".55" fill="#fff"><circle cy="-14" r="8"/><path d="M-12 24Q-12 0 0 -4Q12 0 12 24Z"/></g><g class="rot" style="animation-duration:14s" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2" stroke-linecap="round"><path d="M-40 4Q-20 -22 0 4T40 4"/><path d="M-36 -14Q-16 -36 4 -14T40 -14" opacity=".6"/></g>`;break;
 case'soul':b=`<circle r="${PR}" fill="url(#sl)"/><g class="pls"><path d="M0 -26L18 -6L10 22L-10 22L-18 -6Z" fill="#ffd27a" stroke="#fff" stroke-width="2"/><path d="M0 -26L5 -4L0 22L-5 -4Z" fill="#fff" opacity=".45"/></g><g fill="#fff" class="tw"><circle cx="-30" cy="-20" r="2"/><circle cx="30" cy="18" r="2"/><circle cx="26" cy="-28" r="1.6"/></g>`;break;
 case'hell':b=`<circle r="${PR}" fill="#2a0606"/><g clip-path="url(#dc${i})"><g class="flm"><path d="M-34 46Q-38 14 -22 -2Q-22 16 -12 8Q-12 -22 0 -40Q6 -14 14 -6Q20 -18 28 -10Q40 14 32 46Z" fill="url(#fh)"/></g><g class="flm" style="animation-delay:-.5s"><path d="M-20 46Q-22 28 -10 16Q-8 28 0 24Q10 12 14 28Q22 24 22 46Z" fill="#ffd27a" opacity=".85"/></g></g>`;break;
 case'mirror':b=`<circle r="${PR}" fill="#dfe8f2"/><g class="rot" style="animation-duration:40s">${Array.from({length:8},(_,j)=>{const a=j*Math.PI/4,b2=a+Math.PI/4;return `<path d="M0 0L${(Math.cos(a)*PR).toFixed(1)} ${(Math.sin(a)*PR).toFixed(1)}L${(Math.cos(b2)*PR).toFixed(1)} ${(Math.sin(b2)*PR).toFixed(1)}Z" fill="${j%2?'#8aa4c0':'#f4f8ff'}" opacity="${j%3?'.85':'.6'}"/>`}).join('')}</g><path d="M-30 -30L30 30" stroke="#fff" stroke-width="3" opacity=".7"/><circle r="${PR}" fill="none" stroke="#fff" stroke-width="2.5" opacity=".8"/>`;break;
 case'nexus':b=`<circle r="${PR}" fill="#0b0a18"/><g class="rot" style="animation-duration:24s" stroke="#ffc83d" stroke-width="2">${Array.from({length:12},(_,j)=>{const a=j*Math.PI/6;return `<line x1="0" y1="0" x2="${(Math.cos(a)*40).toFixed(1)}" y2="${(Math.sin(a)*40).toFixed(1)}"/><circle cx="${(Math.cos(a)*42).toFixed(1)}" cy="${(Math.sin(a)*42).toFixed(1)}" r="2.6" fill="#fff" stroke="none"/>`}).join('')}</g><circle class="pls" r="10" fill="#fff"/><circle r="16" fill="#ffc83d" opacity=".3"/>`;break;
 case'void':b=`<circle r="${PR}" fill="#000"/><circle r="40" fill="none" stroke="#f0883e" stroke-width="3.5"/><g class="rotr" style="animation-duration:12s" fill="#f0883e"><circle cy="-30" r="2.4"/><circle cx="26" cy="15" r="2.4"/><circle cx="-26" cy="15" r="2.4"/></g><g stroke="#fff" stroke-width="3" stroke-linecap="round"><line x1="0" y1="0" x2="0" y2="-22"/><g class="rot" style="animation-duration:20s"><line x1="0" y1="0" x2="14" y2="0"/></g></g>`;break;
 default:b=`<circle r="${PR}" fill="url(#dr)"/><path d="M8 -30A30 30 0 1 0 8 30A22 22 0 1 1 8 -30Z" fill="#ffe9a8"/><g fill="#fff"><circle class="tw" cx="22" cy="-22" r="2"/><circle class="tw" cx="30" cy="2" r="1.6" style="animation-delay:-.8s"/><circle class="tw" cx="18" cy="24" r="2" style="animation-delay:-1.5s"/><circle class="tw" cx="-34" cy="-8" r="1.6" style="animation-delay:-.4s"/></g><ellipse cx="-8" cy="34" rx="30" ry="7" fill="#fff" opacity=".25"/>`}
 return `<defs>${cl}</defs><g clip-path="${k==='tv'?'none':`url(#dc${i})`}">${b}</g>`}
const sv=$('#dmSvg'),dl=$('#ddlg');
let s=`<defs><linearGradient id="sg" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${H}"><stop offset="0" stop-color="#fff"/><stop offset="${(BY[0]-10)/H}" stop-color="#9b6bff"/><stop offset="${(BY[1]-40)/H}" stop-color="#9b6bff"/><stop offset="${(BY[1]+20)/H}" stop-color="#27c3e6"/><stop offset="${(BY[2]-40)/H}" stop-color="#27c3e6"/><stop offset="${(BY[2]+20)/H}" stop-color="#ff4fa3"/><stop offset="${(BY[3]-40)/H}" stop-color="#ff4fa3"/><stop offset="${(BY[3]+20)/H}" stop-color="#ffc83d"/><stop offset="1" stop-color="#ffc83d" stop-opacity="0"/></linearGradient>
<filter id="blr" x="-50%" y="-10%" width="200%" height="120%"><feGaussianBlur stdDeviation="7"/></filter>
<radialGradient id="ng"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#8fd0ff"/></radialGradient><radialGradient id="lb"><stop offset="0" stop-color="#ff9a3d"/><stop offset="1" stop-color="#3a0808"/></radialGradient><radialGradient id="as" cx=".4" cy=".35"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#a99ae8"/></radialGradient><radialGradient id="sl" cx=".4" cy=".35"><stop offset="0" stop-color="#ffb04a"/><stop offset="1" stop-color="#7a2d00"/></radialGradient><linearGradient id="fh" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff3b1f"/><stop offset="1" stop-color="#ffb23d"/></linearGradient><linearGradient id="dr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a2f9a"/><stop offset="1" stop-color="#7a3fc9"/></linearGradient>
${FAM.map((f,i)=>`<radialGradient id="fg${i}"><stop offset=".55" stop-color="${f.c}" stop-opacity=".45"/><stop offset="1" stop-color="${f.c}" stop-opacity="0"/></radialGradient>`).join('')}</defs>
<rect width="800" height="${H}" fill="#07060d"/><ellipse cx="120" cy="320" rx="260" ry="360" fill="#6a3fc9" opacity=".12"/><ellipse cx="700" cy="1000" rx="260" ry="340" fill="#e62429" opacity=".1"/>`;
for(let i=0;i<170;i++){s+=`<circle class="${i%6?'':'tw'}" cx="${(rng()*800).toFixed(0)}" cy="${(rng()*H).toFixed(0)}" r="${(.5+rng()*1.2).toFixed(1)}" fill="#fff" opacity="${(.25+rng()*.5).toFixed(2)}" style="animation-delay:${(rng()*3).toFixed(1)}s"/>`}
let sp='M'+sx(60).toFixed(1)+' 60';for(let y=70;y<=H-70;y+=10)sp+=`L${sx(y).toFixed(1)} ${y}`;
s+=`<path d="${sp}" fill="none" stroke="url(#sg)" stroke-width="30" opacity=".28" filter="url(#blr)" stroke-linecap="round"/><path d="${sp}" fill="none" stroke="url(#sg)" stroke-width="9" stroke-linecap="round"/><path class="fl" d="${sp}" fill="none" stroke="#fff" stroke-width="2.4" stroke-opacity=".85" stroke-dasharray="2 24" stroke-linecap="round"/><circle cx="${sx(60)}" cy="52" r="22" fill="#fff" opacity=".9" filter="url(#blr)"/><text class="cap" x="400" y="22" text-anchor="middle">LE FLUX DES RÉALITÉS</text>`;
FAM.forEach((f,fi)=>{const y=BY[fi],w=Math.max(150,f.n.length*13+36);s+=`<g class="fb"><rect x="${sx(y)-w/2}" y="${y-18}" width="${w}" height="36" rx="18" fill="#0b0a14" stroke="${f.c}" stroke-width="3"/><text x="${sx(y)}" y="${y+6}" text-anchor="middle" style="fill:${f.c}">${esc(f.n)}</text></g>`});
const wrapName=n=>{if(n.length<=17)return[n];const w=n.split(' '),h=n.length/2;let a='',i=0;while(i<w.length&&(a+' '+w[i]).trim().length<=h+3){a=(a+' '+w[i]).trim();i++}return[a,w.slice(i).join(' ')]};
FAM.forEach((f,fi)=>{ROWS[fi].forEach((y,ri)=>{[0,1].forEach(side=>{const di=f.m[ri*2+side],left=side===0,px=left?XL:XR,sy=y-34,ssx=sx(sy),ex=left?px+PR+4:px-PR-4,dir=left?-1:1,
  br=`M${ssx.toFixed(1)} ${sy}C${(ssx+dir*100).toFixed(1)} ${sy} ${(ex-dir*120).toFixed(1)} ${y} ${ex} ${y}`,beam=`M${ssx.toFixed(1)} ${sy}L${px} ${y-PR*1.15}L${px} ${y+PR*1.15}Z`,nm=wrapName(DIMS[di][0]);
  s+=`<g class="dm" data-i="${di}" data-f="${fi}" tabindex="0" role="button" aria-label="${esc(DIMS[di][0])}" style="--c:${f.c}"><path class="beam" d="${beam}"/><path class="bg2" d="${br}" stroke="${f.c}"/><path class="bc" d="${br}" stroke="${f.c}"/><path class="fl" d="${br}"/><g transform="translate(${px},${y})"><circle r="${PR+16}" fill="url(#fg${fi})"/><g class="pt">${art(KIND[di],di,f.c)}</g><circle class="halo" r="${PR+12}"/><circle class="hitr" r="${PR+8}"/><text y="${PR+28}" text-anchor="middle">${nm.map((t,k)=>`<tspan x="0" dy="${k?24:0}">${esc(t)}</tspan>`).join('')}</text></g></g>`})})});
sv.innerHTML=s;
const dms=$$('#dmSvg .dm'),byIdx=i=>dms.find(g=>+g.dataset.i===i);
const hl=a=>{sv.classList.toggle('srch',a.length>0);dms.forEach(g=>g.classList.toggle('hit',a.includes(+g.dataset.i)))};
const famOf=i=>FAM.find(f=>f.m.includes(i));
function open(i){const f=famOf(i),p=DIMS[i],fg=fgOn(f.c);
 $('#ddC').innerHTML=`<div class="mh" style="background:${f.c};color:${fg}"><div><h3 id="ddT">${esc(lieuL(p[0]))}</h3><span>Famille : ${esc(f.n)}</span></div><button class="xbtn" id="ddX" aria-label="Fermer">×</button></div><div class="mb"><p>${esc(p[1])}</p><dl><dt>À l'écran</dt><dd>${esc(p[2]||'Comics seulement')}</dd><dt>Famille</dt><dd><b>${esc(f.n)}</b> : ${esc(f.d)}</dd></dl></div>`;
 $('#ddC .mb').insertAdjacentHTML('beforeend',xExtra('dim',slug(p[0])));
 $('#ddX').onclick=()=>dl.close();hl([i]);showSheet(dl)}
dl.addEventListener('click',e=>{if(e.target===dl)dl.close()});
dl.addEventListener('close',()=>{if(!$('#dmBar input').value)hl([])});
const fb=finderBar($('#dmBar'),'dm','Dimension',DIMS.map(p=>lieuL(p[0])),i=>{byIdx(i).scrollIntoView({block:'center',behavior:RM?'auto':'smooth'});open(i)},q=>{const m=q?DIMS.map((p,i)=>nrm(p[0]+' '+p[1]+' '+p[2]+' '+famOf(i).n).includes(q)?i:-1).filter(i=>i>=0):[];hl(m);return m});
sv.addEventListener('click',e=>{const g=e.target.closest('.dm');if(g){const i=+g.dataset.i;fb.setCur(lieuL(DIMS[i][0]));open(i)}});
sv.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.closest('.dm')){e.preventDefault();e.target.closest('.dm').dispatchEvent(new MouseEvent('click',{bubbles:true}))}});
}

/* ---------- GEMMES ---------- */
let gMode=1;const gs=$('#gauntlet');
function drawGems(){let s=`<circle cx="230" cy="230" r="170" fill="none" stroke="var(--line)" stroke-width="2" stroke-dasharray="4 8"/><circle cx="230" cy="230" r="70" fill="var(--card)"/><text x="230" y="226" text-anchor="middle" style="font:400 22px Anton,sans-serif">GANT DE</text><text x="230" y="252" text-anchor="middle" style="font:400 22px Anton,sans-serif">L'INFINI</text>`;
 GEMS.forEach((g,i)=>{const a=-Math.PI/2+i*Math.PI/3,x=230+Math.cos(a)*170,y=230+Math.sin(a)*170,c=g[gMode?2:1];s+=`<g class="gm" tabindex="0" role="button" data-i="${i}" aria-label="Gemme ${esc(g[0])}" style="transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y}" r="44" fill="${c}" opacity=".25" class="pulse" style="animation-delay:${i*.4}s"/><path d="M${x} ${y-30} L${x+26} ${y-6} L${x+16} ${y+26} L${x-16} ${y+26} L${x-26} ${y-6}Z" fill="${c}" stroke="#fff" stroke-width="2"/><path d="M${x} ${y-30} L${x+8} ${y-4} L${x} ${y+26} L${x-8} ${y-4}Z" fill="#fff" opacity=".3"/><text x="${x}" y="${y+48}" text-anchor="middle">${esc(g[0])}</text></g>`});gs.innerHTML=s}
function gem(i){const g=GEMS[i];$('#gemd').innerHTML=`<h3 style="border-left:8px solid ${g[gMode?2:1]};padding-left:10px">Gemme : ${esc(g[0])}</h3><p>${esc(g[3])}</p><p><b>Dans le MCU :</b> ${esc(g[4])}</p><p class="small">Comics : d'abord « Gemmes de l'âme » (1972), réunies par Thanos en 1977, rebaptisées Gemmes de l'infini en 1990. Depuis 2018, leurs couleurs suivent celles du MCU.</p>${more('gem',slug(g[0]))}`;$$('#gauntlet .gm').forEach((x,j)=>x.setAttribute('aria-pressed',j===i))}
drawGems();gem(0);
gs.onclick=e=>{const g=e.target.closest('.gm');if(g)gem(+g.dataset.i)};gs.onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&e.target.closest('.gm')){e.preventDefault();gem(+e.target.closest('.gm').dataset.i)}};
$('#gC').onclick=()=>{gMode=0;$('#gC').setAttribute('aria-pressed','true');$('#gM').setAttribute('aria-pressed','false');drawGems();gem(0)};
$('#gM').onclick=()=>{gMode=1;$('#gM').setAttribute('aria-pressed','true');$('#gC').setAttribute('aria-pressed','false');drawGems();gem(0)};

/* ---------- ESPÈCES : silhouettes ---------- */
/* Personnages de chaque espèce : f = fiches de cette page, x = autres personnages connus (sans fiche) */
const SPCH=[
{f:["Rachel Summers","X-Man (Nate Grey)","Layla Miller","Vif-Argent","Wolverine","Cyclope","Jean Grey","Professeur X","Iceberg","Angel / Archangel","Le Fauve","Magneto","Tornade","Diablo (Kurt Wagner)","Colossus","Thunderbird","Banshee","Sunfire","Kitty Pryde","Malicia","Gambit","Jubilé","Psylocke","Emma Frost","Bishop","Cable","Domino","X-23","Havok","Polaris","Forge","Mystique","Dents-de-sabre","Mister Sinistre","Apocalypse","Le Crapaud","Le Colosse (Blob)","Pyro","Avalanche","Destinée","Sebastian Shaw","Selene","Dazzler","Cannonball","Magik","Wolfsbane","Mirage","Sunspot","Karma","Legion","Hope Summers","Moira MacTaggert","Northstar","Aurora","Quentin Quire","Multiple Man","Strong Guy","Rictor","Boom-Boom","Siryn","Warpath","Blink","Silver Samurai","Old Man Logan"],x:[]},
{f:["Flèche noire","Médusa","Crystal","Karnak","Gorgon","Triton","Lockjaw","Maximus","Quake","Ms. Marvel","Moon Girl","Ulysses"],x:[]},
{f:["Ikaris","Sersi","Thena","Ajak","Sprite","Makkari","Gilgamesh","Druig","Phastos","Starfox","Zuras","Kingo","Uranos"],x:[]},
{f:["Kro"],x:["Ghaur"]},
{f:["Arishem","Progenitor","Ego, la planète vivante"],x:["Eson","Exitar","Gammenon","Jemiah","Nezarr","Tiamut"]},
{f:["Mar-Vell","Ronan l'Accusateur","Yon-Rogg","Intelligence Suprême","Phyla-Vell","Hulkling"],x:["Korath","Minn-Erva","Noh-Varr"]},
{f:["Super-Skrull","Hulkling","Talos","Gravik","G'iah","Veranke","Criti Noll"],x:["Soren"]},
{f:["Lilandra","Gladiator","Deathbird"],x:[]},
{f:["Thor","Valkyrie","Heimdall","Sif","Odin","Frigga","Les Trois Guerriers","Hela","L'Exécuteur","Loki","L'Enchanteresse","Balder"],x:["Lorelei"]},
{f:["Laufey","Loki","Thrym","Ymir"],x:[]},
{f:["Venom","Carnage","Knull","Flash Thompson / Agent Venom","Riot","Toxine (Patrick Mulligan)"],x:["Agony","Lasher","Phage","Scream"]},
{f:["Le Gardien"],x:["Aron"]},
{f:["Le Grand Maître","Le Collectionneur","L'Étranger"],x:["Le Champion","Le Contemplateur","Le Jardinier"]},
{f:["Namor","Attuma","Krang","Lady Dorma"],x:["Namora"]},
{f:[],x:["L'Autre (The Other)","Peacebringer","Peacemaker"]},
{f:[],x:["Impératrice Brood","Reine Brood"]},
{f:[],x:["Frère Royal (Brother Royal)","Tolaria"]},
{f:[],x:["Goose"]}];
{
const HUM='M42 44Q60 38 78 44L88 84L80 86L74 60L73 96L70 146L62 146L60 100L58 146L50 146L47 96L46 60L40 86L32 84Z';
const hum=(x='')=>`<circle cx="60" cy="26" r="11"/><path d="${HUM}"/>${x}`;
const W='#fff',D='#0c0b10';
const SIL=[
/* Mutants : un humain, une visière rouge et un X d'énergie */
()=>`<g stroke="currentColor" stroke-width="5" opacity=".28" stroke-linecap="round"><path d="M14 18L106 132M106 18L14 132"/></g>${hum(`<rect x="52" y="23" width="16" height="5" rx="2" fill="#ff4747"/>`)}`,
/* Inhumains : antenne en fourche et cape */
()=>`<path d="M44 46Q16 92 28 142L52 128ZM76 46Q104 92 92 142L68 128Z" opacity=".55"/><path d="M60 15V4M55 15L50 2M65 15L70 2" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round"/>${hum()}`,
/* Éternels : bras ouverts, halo et rayons */
()=>`<circle cx="60" cy="26" r="22" fill="none" stroke="currentColor" stroke-width="3" opacity=".7"/><g stroke="currentColor" stroke-width="2.5" opacity=".4" stroke-linecap="round"><path d="M60 -2V-8M36 4L32 -2M84 4L88 -2M20 26H12M100 26H108"/></g><circle cx="60" cy="26" r="11"/><path d="M44 46Q60 40 76 46L112 30L114 38L82 62L72 96L70 142L62 142L60 100L58 142L50 142L48 96L38 62L6 38L8 30Z"/>`,
/* Déviants : silhouette déformée, bosse, pointes et yeux multiples */
()=>`<path d="M26 64Q40 32 74 36Q106 44 100 88L98 146L84 146L80 112L68 146L52 146L54 100Q34 100 24 124L14 114Q22 84 26 64Z"/><circle cx="42" cy="46" r="14"/><path d="M62 34L68 18L74 36ZM76 38L86 24L88 44ZM88 46L100 36L98 56Z"/><path d="M96 70L116 78L100 92Z"/><g fill="${W}"><circle cx="38" cy="44" r="2.6"/><circle cx="47" cy="41" r="2.2"/><circle cx="44" cy="51" r="1.8"/></g>`,
/* Célestes : colosse casqué, un humain pour l'échelle */
()=>`<path d="M44 4L76 4L84 34L36 34Z"/><path d="M52 4L60 -2L68 4Z"/><path d="M24 40L96 40L88 96L78 146L42 146L32 96Z"/><rect x="42" y="16" width="36" height="6" rx="3" fill="${W}"/><circle cx="60" cy="64" r="7" fill="${W}" opacity=".85"/><g transform="translate(100 112) scale(.3)" opacity=".9">${hum()}</g>`,
/* Kree : casque à crête, épaulières et arme universelle */
()=>`<path d="M50 20L60 -2L70 20Z"/><ellipse cx="38" cy="46" rx="11" ry="7"/><ellipse cx="82" cy="46" rx="11" ry="7"/>${hum()}<rect x="95" y="38" width="4" height="106"/><rect x="86" y="26" width="22" height="16" rx="3"/>`,
/* Skrulls : oreilles pointues, plis du menton et contour fantôme (métamorphe) */
()=>`<path d="${HUM}" transform="translate(16 0) scale(.96 1)" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="4 4" opacity=".45"/><circle cx="60" cy="26" r="11"/><path d="M50 22L36 14L49 30ZM70 22L84 14L71 30Z"/><path d="${HUM}"/><g stroke="${D}" stroke-width="1.6" opacity=".7"><path d="M54 34L60 37L66 34M56 30L60 32L64 30"/></g><g fill="${W}"><ellipse cx="55.5" cy="24" rx="2.4" ry="1.4"/><ellipse cx="64.5" cy="24" rx="2.4" ry="1.4"/></g>`,
/* Shi'ar : grandes ailes et crête de plumes */
()=>`<path d="M44 48Q-2 20 6 86Q20 72 28 96Q32 74 44 88Z"/><path d="M76 48Q122 20 114 86Q100 72 92 96Q88 74 76 88Z"/><path d="M54 16Q56 2 62 -2Q64 8 68 16" /><circle cx="60" cy="26" r="11"/><path d="M44 46Q60 40 76 46L74 60L73 96L70 146L62 146L60 100L58 146L50 146L47 96L46 60Z"/>`,
/* Asgardiens : casque ailé, cape et marteau levé */
()=>`<path d="M42 46Q14 88 24 138L52 126ZM78 46Q96 70 94 110L72 120Z" opacity=".5"/><path d="M50 20L34 8L46 28ZM70 20L86 8L74 28Z"/>${hum()}<rect x="94" y="32" width="5" height="34" rx="2"/><rect x="82" y="14" width="26" height="18" rx="3"/>`,
/* Géants de glace : brute cornue, éclats de glace aux épaules */
()=>`<path d="M20 42Q60 28 100 42L112 92L98 102L94 146L72 146L68 112L52 112L48 146L26 146L22 102L8 92Z"/><circle cx="60" cy="26" r="14"/><path d="M48 18L36 -2L52 8ZM72 18L84 -2L68 8Z"/><path d="M24 40L28 22L34 38ZM38 36L44 18L48 36ZM72 36L76 18L82 36ZM86 38L92 22L96 40Z" opacity=".9"/><g fill="${W}"><circle cx="54" cy="25" r="2.4"/><circle cx="66" cy="25" r="2.4"/></g>`,
/* Symbiotes : colosse à tentacules, yeux blancs et mâchoire déchiquetée */
()=>`<g fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" opacity=".85"><path d="M30 64Q4 54 12 30Q18 48 30 50"/><path d="M90 64Q116 54 108 30Q102 48 90 50"/><path d="M36 100Q14 116 24 140"/><path d="M84 100Q106 116 96 140"/></g><ellipse cx="60" cy="26" rx="16" ry="15"/><path d="M30 44Q60 34 90 44L96 94L84 98L80 146L66 146L60 108L54 146L40 146L36 98L24 94Z"/><g fill="${W}"><path d="M48 18Q56 16 58 26Q52 28 46 24ZM72 18Q64 16 62 26Q68 28 74 24Z"/></g><path d="M46 33L50 37L54 32L58 37L62 32L66 37L70 32L74 33" fill="none" stroke="${W}" stroke-width="2"/>`,
/* Gardiens : crâne immense, robe et regard fixe */
()=>`<path d="M44 48Q60 42 76 48L100 146L20 146Z"/><ellipse cx="60" cy="26" rx="18" ry="21"/><path d="M52 86Q60 96 68 86L66 76L54 76Z" opacity=".5" fill="${W}"/><circle cx="60" cy="62" r="6" fill="${W}"/><circle cx="60" cy="62" r="2.4" fill="${D}"/>`,
/* Anciens de l'Univers : silhouette voûtée à capuche, bâton cosmique */
()=>`<path d="M60 6Q40 12 40 36L46 46Q60 52 74 46L80 36Q80 12 60 6Z"/><path d="M44 48L76 48L92 146L28 146Z"/><rect x="99" y="14" width="4" height="132"/><circle cx="101" cy="12" r="9"/><g fill="${W}"><circle cx="54" cy="30" r="2"/><circle cx="66" cy="30" r="2"/></g><g fill="currentColor" opacity=".6"><circle cx="16" cy="40" r="2"/><circle cx="24" cy="22" r="1.6"/><circle cx="12" cy="70" r="1.8"/></g>`,
/* Atlantes : ailes aux tempes et aux chevilles, trident, vagues */
()=>`<path d="M50 20L32 8L46 28ZM70 20L88 8L74 28Z"/>${hum()}<path d="M52 140L36 130L50 146ZM68 140L84 130L70 146Z"/><g stroke="currentColor" stroke-width="3.5" fill="none" stroke-linecap="round"><path d="M98 12V146M90 12V30Q98 38 106 30V12"/></g><path d="M4 138Q14 130 24 138T44 138T64 138T84 138T104 138T124 138" stroke="currentColor" stroke-width="3" fill="none" opacity=".55"/>`,
/* Chitauri : reptile voûté, crâne à crête, glaive */
()=>`<path d="M24 66Q36 40 66 44Q96 50 94 90L92 146L78 146L74 112L62 146L48 146L50 104Q30 104 22 126L12 118Q20 90 24 66Z"/><path d="M38 24L70 10L90 22L72 34L44 38Z"/><path d="M40 26L34 14L50 22ZM56 18L54 4L66 14Z"/><path d="M10 146L104 18" stroke="currentColor" stroke-width="3.5"/><path d="M104 18L112 6L96 12Z"/><circle cx="74" cy="24" r="2.6" fill="#ff5a4a"/>`,
/* Brood : insecte à mandibules, abdomen en queue et pattes anguleuses */
()=>`<path d="M50 12L70 12L76 30L60 38L44 30Z"/><path d="M48 32L38 46M72 32L82 46" stroke="currentColor" stroke-width="3.5" fill="none" stroke-linecap="round"/><ellipse cx="60" cy="64" rx="16" ry="20"/><path d="M52 80Q58 138 80 146Q64 118 68 80Z"/><g stroke="currentColor" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M46 54L22 42L10 68M74 54L98 42L110 68M46 66L20 84L12 112M74 66L100 84L108 112M48 50L30 28M72 50L90 28"/></g><g fill="${W}"><circle cx="54" cy="22" r="2.2"/><circle cx="66" cy="22" r="2.2"/></g>`,
/* Badoon : reptilien à long museau, collerette et queue */
()=>`<path d="M62 100Q98 112 112 142" stroke="currentColor" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M38 14Q54 6 90 20L94 28L70 30Q62 38 48 32Q36 28 38 14Z"/><path d="M40 12L34 2L46 8ZM48 8L46 -4L56 6Z"/><path d="M80 28L84 36L88 28M72 30L76 38L80 30" stroke="${W}" stroke-width="1.6" fill="none"/><path d="M42 44Q58 38 74 44L84 84L76 86L70 62L70 98L68 146L60 146L58 104L56 146L48 146L46 98L48 62L42 86L34 84Z"/><circle cx="52" cy="18" r="2.2" fill="#ffd23f"/>`,
/* Flerkens : chat assis, tentacules cachés */
()=>`<g stroke="currentColor" stroke-width="5" fill="none" stroke-linecap="round" opacity=".65"><path d="M60 72Q36 92 14 80"/><path d="M60 72Q60 104 38 124"/><path d="M60 72Q86 94 108 74"/></g><path d="M90 124Q120 112 110 78" stroke="currentColor" stroke-width="7" fill="none" stroke-linecap="round"/><ellipse cx="60" cy="108" rx="28" ry="36"/><circle cx="60" cy="58" r="21"/><path d="M42 46L40 22L58 38ZM78 46L80 22L62 38Z"/><g fill="#ffe27a"><ellipse cx="52" cy="56" rx="4" ry="5"/><ellipse cx="68" cy="56" rx="4" ry="5"/></g><g fill="${D}"><rect x="51" y="52" width="2" height="8" rx="1"/><rect x="67" y="52" width="2" height="8" rx="1"/></g>`];
const COLS=['#ffcf33','#7fd3ff','#ffd27a','#c26bff','#ffa84d','#4f8dff','#5fd36a','#d974ff','#e8d36a','#8fd7ff','#9a9ab0','#cfe3ff','#ff8a5c','#2fc4ae','#a6c24a','#e0555e','#b08a5a','#ff9ec7'];
const sil=(i,cls='')=>`<svg class="sil ${cls}" viewBox="-6 -12 132 168" aria-hidden="true" style="color:${COLS[i]}"><g fill="currentColor">${SIL[i]()}</g></svg>`;
$('#spGrid').innerHTML=SPEC.map((s,i)=>`<button type="button" class="sp" data-i="${i}" style="--c:${COLS[i]}" aria-haspopup="dialog">${sil(i)}<span class="spn">${esc(s[0])}</span></button>`).join('');
const sd=$('#sdlg');
function spec(i){const s=SPEC[i],c=COLS[i],fg=fgOn(c),L=SPCH[i],byN=n=>CH.find(x=>x.n===n),fs=L.f.map(n=>byN(n)||{n}).sort(parNom),xs=[...L.x].sort((a,b)=>a.localeCompare(b,'fr'));
 const nf=fs.length,nx=xs.length,sum=[nf?`${nf} personnage${nf>1?'s':''} avec une fiche`:'',nx?`${nx} autre${nx>1?'s':''} personnage${nx>1?'s':''} connu${nx>1?'s':''} sans fiche`:''].filter(Boolean).join(' · ');
 $('#sdC').innerHTML=`<div class="mh" style="background:${c};color:${fg}"><div><h3 id="sdT">${esc(s[0])}</h3><span>Espèce ou peuple ${i+1} sur ${SPEC.length}</span></div><button class="xbtn" id="sdX" aria-label="Fermer">×</button></div><div class="mb"><div class="sdm"><div class="sdsil" style="--c:${c}">${sil(i)}</div><div><p>${esc(s[1])}</p><dl><dt>Exemples</dt><dd>${esc(s[2])}</dd></dl></div></div><h4 style="margin:14px 0 4px">Personnages connus</h4><p class="small" style="margin:0 0 8px">${sum}. Touchez un nom pour ouvrir sa fiche.</p><ul class="spch" style="--c:${c}">${fs.map(x=>x.s?`<li><a href="#p-${x.s}" data-fiche="1">${esc(nomL(x))}</a></li>`:`<li><span>${esc(x.n)}</span></li>`).join('')}${xs.map(n=>`<li><span class="nof" title="Pas de fiche sur cette page">${esc(n)}</span></li>`).join('')}</ul></div>`;
 $('#sdC .mb').insertAdjacentHTML('beforeend',xExtra('species',slug(s[0])));
  $('#sdX').onclick=()=>sd.close();showSheet(sd)}
$('#spGrid').onclick=e=>{const b=e.target.closest('.sp');if(b)spec(+b.dataset.i)};
sd.addEventListener('click',e=>{if(e.target===sd)sd.close();if(e.target.closest('[data-fiche]'))sd.close()});
}

/* ---------- SAGAS ---------- */
let sd='';
const decs=[...new Set(SAGAS.map(s=>Math.floor(s[0]/10)*10))];
$('#sgDec').innerHTML=`<button class="chip" data-d="" aria-pressed="true">Toutes (${SAGAS.length})</button>`+decs.map(d=>`<button class="chip" data-d="${d}" aria-pressed="false">Années ${d}</button>`).join('');
const DCOL={1960:'#e62429',1970:'#f29a2e',1980:'#2fc4ae',1990:'#4f86ff',2000:'#a98bff',2010:'#ff6aa8',2020:'#7bd389'};
const dec=y=>Math.floor(y/10)*10;
/* Frise générique : un point par élément, positionné selon l'année ; la tuile s'ouvre au survol, au toucher ou au clic */
function mkTL(box,pre){let sel=-1,pin=false,tm=null,pts=[],L=[];const T=()=>$('#'+pre+'Track'),P=()=>$('#'+pre+'Pop');
 function close(){clearTimeout(tm);sel=-1;pin=false;const p=P();if(p)p.hidden=true;pts.forEach(b=>{b.classList.remove('on');b.setAttribute('aria-expanded','false')});const h=$('#'+pre+'Hint');if(h)h.hidden=false}
 function open(i,p){clearTimeout(tm);if(i<0||i>=L.length)return;const pop=P(),b=pts[i];sel=i;pin=!!p;pts.forEach((x,k)=>{x.classList.toggle('on',k===i);x.setAttribute('aria-expanded',k===i)});
  pop.innerHTML=L[i].html;pop.style.setProperty('--c',L[i].c);pop.hidden=false;$('#'+pre+'Hint').hidden=true;
  const W=box.clientWidth,pw=pop.offsetWidth,cx=parseFloat(b.style.left),l=Math.max(0,Math.min(W-pw,cx-pw/2));pop.style.left=l+'px';pop.style.setProperty('--cx',(cx-l)+'px');box.style.minHeight=Math.max(400,pop.offsetTop+pop.offsetHeight+16)+'px'}
 function layout(){const fr=T();if(!fr||!L.length)return;const W=fr.clientWidth,pad=14,g=26;if(!W)return;
  const y0=Math.min(...L.map(h=>h.y)),y1=Math.max(...L.map(h=>h.y)),span=Math.max(1,y1-y0),X=y=>pad+(y-y0)/span*(W-2*pad);
  [0,1].forEach(lane=>{const idx=L.map((h,i)=>i).filter(i=>i%2===lane),xs=idx.map(i=>X(L[i].y));
   for(let k=1;k<xs.length;k++)xs[k]=Math.max(xs[k],xs[k-1]+g);
   const over=xs.length?xs[xs.length-1]-(W-pad):0;if(over>0){xs[xs.length-1]-=over;for(let k=xs.length-2;k>=0;k--)xs[k]=Math.min(xs[k],xs[k+1]-g)}
   idx.forEach((i,k)=>{pts[i].style.left=xs[k]+'px'})});
  const step=[1,2,5,10,20,25,50].find(st=>st/span*(W-2*pad)>=54)||50;let tk='';for(let y=Math.ceil(y0/step)*step;y<=y1;y+=step)tk+=`<span class="tick" style="left:${X(y)}px">${y}</span>`;
  fr.querySelectorAll('.tick').forEach(t=>t.remove());fr.insertAdjacentHTML('beforeend',tk);if(sel>=0)open(sel,pin)}
 function draw(items,hint){L=items;sel=-1;pin=false;
  box.innerHTML=`<div class="fr" id="${pre}Track"><div class="axis"></div>${L.map((h,i)=>`<button type="button" class="pt ${i%2?'dn':'up'}" style="--c:${h.c};top:${i%2?'88px':'44px'};animation-delay:${Math.min(i,20)*25}ms" data-i="${i}" aria-expanded="false" aria-controls="${pre}Pop" aria-label="${esc(h.label)}"></button>`).join('')}</div><p class="small fhint" id="${pre}Hint">${hint}</p><div class="fpop" id="${pre}Pop" role="region" aria-label="Détail de la saga" aria-live="polite" hidden></div>`;
  pts=[...box.querySelectorAll('.pt')];layout()}
 box.addEventListener('pointerover',e=>{const b=e.target.closest('.pt');if(b&&e.pointerType!=='touch'&&!pin)open(+b.dataset.i,false);else if(e.target.closest('.fpop'))clearTimeout(tm)});
 box.addEventListener('pointerout',e=>{if(pin||e.pointerType==='touch')return;if(e.target.closest('.pt,.fpop')&&!(e.relatedTarget&&e.relatedTarget.closest&&e.relatedTarget.closest('.pt,.fpop'))){clearTimeout(tm);tm=setTimeout(close,250)}});
 box.addEventListener('click',e=>{const b=e.target.closest('.pt');if(b){const i=+b.dataset.i;if(sel===i&&pin)close();else open(i,true)}else if(!e.target.closest('.fpop'))close()});
 box.addEventListener('focusin',e=>{const b=e.target.closest('.pt');if(b&&!pin)open(+b.dataset.i,false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&sel>=0){const b=pts[sel];close();b&&box.contains(document.activeElement)&&b.focus()}});
 new ResizeObserver(layout).observe(box);
 return{draw,open,close,get n(){return L.length}}}
const sgTL=mkTL($('#sgList'),'sg');
function drawS(){const L=SAGAS.filter(s=>!sd||dec(s[0])==sd).map(s=>({y:s[0],c:DCOL[dec(s[0])],label:`${s[0]} : ${s[1]}`,
  html:`<div class="y">${s[0]}</div><span class="era">${esc(s[2])} · ${esc(s[3])}</span><h3>${esc(s[1])} ${s[6]?bh(s[6]):''} ${s[5]&&s[5].includes('à venir')?bh('Adaptation pas encore sortie.'):''}</h3><p>${esc(s[4])}</p>${s[5]?`<span class="tag f">À l'écran : ${esc(s[5])}</span><br>`:''}${more('saga',slug(s[0]+' '+s[1]))}`}));
 sgTL.draw(L,"Passez la souris sur un point (ou touchez-le) pour lire la saga.")}
$('#sgDec').onclick=e=>{const b=e.target.closest('button');if(!b)return;sd=b.dataset.d;$$('#sgDec button').forEach(x=>x.setAttribute('aria-pressed',x===b));drawS()};
drawS();
{let tm=null,k=0;const b=$('#sgPlay'),stop=()=>{clearInterval(tm);tm=null;b.textContent='▶ Lecture animée'};
 b.onclick=()=>{if(tm){stop();sgTL.close();return}k=0;b.textContent='■ Arrêter';const st=()=>{if(k>=sgTL.n){stop();return}hsTo($('#sgList'),k);sgTL.open(k++,true)};st();tm=setInterval(st,RM?2600:1600)};
 $('#sgDec').addEventListener('click',()=>{if(tm)stop()})}

/* ---------- MCU ---------- */
const PC=Object.fromEntries(PHASES.map(p=>[p[0],p[3]]));
const KL={F:'Film',S:'Série / spécial',A:'Animation',C:'Court métrage',T:'Téléfilm',W:'Websérie',X:'Épisode spécial',M:'Motion comic'};
$('#phases').innerHTML=PHASES.map(p=>{const n=MCU.filter(m=>m[3]===p[0]).length;return `<a class="ph" href="#x-phase-${p[0]}" style="background:${p[3]}"><b>Phase ${p[0]}</b>${p[1]} · ${p[2]}<br>${n} œuvres</a>`}).join('');
const today=new Date();const iso=d=>{const [y,m=1,dd=1]=d.split('-').map(Number);return new Date(y,m-1,dd)};
/* Une date sans jour (« 1974-10 ») ne s'affiche qu'avec son mois */
const FJ=new Intl.DateTimeFormat('fr-FR',{day:'numeric',month:'long',year:'numeric'}),FM=new Intl.DateTimeFormat('fr-FR',{month:'long',year:'numeric'});
const fmt=d=>d.length<5?d:(d.length>7?FJ:FM).format(iso(d)).replace(/^1 /,'1er ');
/* Frise, carte de détail et liste d'œuvres (indices de OE) : le MCU et les films Sony et Fox fonctionnent pareil.
   box : préfixe des blocs ; btn : préfixe des boutons ; lanes : [libellé, hauteurs] ; story : [[titre de groupe, [[indice, époque]]]] */
function oeuvres({box,btn,idx,y0,y1,lanes,lane,color,tag,meta,detail,story,first}){
 const tr=$(`#${box}Track`),list=$(`#${box}List`),X=y=>(y-y0)/(y1-y0)*96+2,open=i=>{if(FILMS[OE[i][0]])location.hash='f-'+slug(OE[i][0])};
 const span=y1-y0,large=span>32?span*30:1100;
 let th='';for(let y=y0;y<=y1;y++)if(span<=32||y%5===0)th+=`<div class="yl" style="left:${X(y)}%"></div><div class="yr" style="left:${X(y)}%">${y}</div>`;
 /* Les points ne se touchent jamais : deux sorties rapprochées d'une ligne sont placées à des hauteurs différentes.
    ECART est leur distance minimale en % de la frise, soit 26 px à sa largeur minimale */
 tr.style.minWidth=large+'px';
 const ECART=2600/large,last=lanes.map(()=>[]);
 const dots=idx.map((i,k)=>{const d=iso(OE[i][1]);return{i,k,x:X(d.getFullYear()+d.getMonth()/12+d.getDate()/365),l:lane(i)}});
 [...dots].sort((a,b)=>a.x-b.x).forEach(p=>{const l=last[p.l];let r=l.findIndex(v=>p.x-v>=ECART);if(r<0)r=l.length;l[r]=p.x;p.r=r});
 let y=18;const top=last.map(l=>{const t=y;y+=Math.max(1,l.length)*28+18;return t});
 dots.forEach(({i,k,x,l,r})=>th+=`<button class="dot" data-i="${i}" aria-pressed="false" aria-label="${esc(OE[i][0])}" style="left:${x}%;top:${top[l]+r*28}px;background:${color(i)};animation-delay:${k*25}ms"></button>`);
 tr.style.height=y+36+'px';
 tr.innerHTML=th+lanes.map((n,l)=>`<div class="lane" style="top:${top[l]-18}px"><span class="small">${n}</span></div>`).join('');
 const info=i=>{$(`#${box}Info`).innerHTML=detail(i);tr.querySelectorAll('.dot').forEach(d=>d.setAttribute('aria-pressed',+d.dataset.i===i));list.querySelectorAll('.ml').forEach(l=>l.classList.toggle('on',+l.dataset.i===i))};
 const row=(i,n,sub,extra)=>{const [t,c]=tag(i);return `<button type="button" class="ml${FILMS[OE[i][0]]?' fm':''}" data-i="${i}"><span class="n">${n}</span><span><b>${esc(OE[i][0])}</b>${sub?` <span class="small">· ${sub}</span>`:''}${extra?`<br><span class="small">${extra}</span>`:''}</span><span class="tag" style="background:${c};color:#fff">${esc(t)}</span></button>`};
 let ord='r',tm=null;
 const draw=()=>{list.innerHTML=ord==='r'?idx.map((i,k)=>row(i,k+1,...meta(i))).join(''):story().map(([head,l])=>head+l.map(([i,when],j)=>row(i,j+1,when&&when!=='?'?'se déroule en '+esc(when):'')).join('')).join('')};
 const order=o=>{ord=o;$(`#${btn}OrdR`).setAttribute('aria-pressed',o==='r');$(`#${btn}OrdC`).setAttribute('aria-pressed',o==='c');draw()};
 $(`#${btn}OrdR`).onclick=()=>order('r');$(`#${btn}OrdC`).onclick=()=>order('c');
 const b=$(`#${btn}Play`),stop=()=>{clearInterval(tm);tm=null;b.textContent='▶ Lecture animée'};
 b.onclick=()=>{if(tm){stop();return}let k=0;b.textContent='■ Arrêter';const seq=ord==='r'?idx:story().flatMap(([,l])=>l.map(([i])=>i));
  const st=()=>{if(k>=seq.length){stop();return}const i=seq[k++];info(i);const d=tr.querySelector(`[data-i="${i}"]`);d&&d.scrollIntoView({block:'nearest',inline:'center'})};tm=setInterval(st,RM?2400:900);st()};
 tr.onclick=e=>{const d=e.target.closest('.dot');if(!d)return;const i=+d.dataset.i;info(i);open(i)};
 list.onclick=e=>{const l=e.target.closest('.ml');if(!l)return;const i=+l.dataset.i;info(i);open(i)};
 draw();info(first);
 /* Une frise qui couvre des décennies s'ouvre sur sa fin, où se trouve l'œuvre sélectionnée, et non sur des années presque vides */
 if(span>32)tr.parentElement.scrollLeft=tr.scrollWidth;
 return info}
const fiche=(m,quoi)=>FILMS[m[0]]?`<p><a href="#f-${slug(m[0])}">Ouvrir la fiche ${quoi} : synopsis, chronologie, relations →</a></p>`:'';
const sortie=m=>(iso(m[1])>today?'Prévu le ':'Sorti le ')+fmt(m[1]);
const mInfo=oeuvres({box:'mcu',btn:'m',idx:MCU.map((m,i)=>i),y0:2008,y1:2028,lanes:['Films','Séries','Animation'],lane:i=>'FSA'.indexOf(MCU[i][2]),
 color:i=>PC[MCU[i][3]],tag:i=>['P'+MCU[i][3],PC[MCU[i][3]]],meta:i=>[`${KL[MCU[i][2]]} · ${fmt(MCU[i][1])}`,esc(MCU[i][4]||'')],first:MCU.findIndex(m=>m[0]==='Avengers : Doomsday'),
 detail:i=>{const m=MCU[i],fut=iso(m[1])>today;return `<h3>${esc(m[0])} ${m[5]?bh(m[5]):''} ${fut&&!m[5]?bh('Œuvre pas encore sortie.'):''}</h3><span class="tag" style="background:${PC[m[3]]};color:#fff">Phase ${m[3]}</span><span class="tag">${KL[m[2]]}</span><span class="tag">${sortie(m)}</span>${m[4]?`<p>${esc(m[4])}</p>`:''}${fiche(m,m[2]==='F'?'du film':'détaillée')}`},
 story:()=>[[`<p class="small">Ordre de l'histoire tel que proposé par Disney+ pour l'Infinity Saga ${bh("Certaines places font débat entre fans et l'ordre de la Multiverse Saga n'est pas fixé de façon définitive.")}</p>`,CHRONO.map(([t,when])=>[MCU.findIndex(m=>m[0]===t),when])]]});
/* Ordre de l'histoire du MCU publié par marvel.com (« MCU Complete Timeline », article mis à jour le 22 octobre 2026) */
const MSTORY=["Eyes of Wakanda","Captain America : First Avenger","Agent Carter (court métrage)","Captain Marvel","Iron Man","Iron Man 2","L'Incroyable Hulk","Une drôle d’histoire sur la route du marteau de Thor","Thor","Le Consultant","Avengers","Article 47","Thor : Le Monde des ténèbres","Iron Man 3","Longue vie au roi","Captain America : Le Soldat de l'Hiver","Les Gardiens de la Galaxie","Les Gardiens de la Galaxie Vol. 2","I Am Groot","Daredevil, saison 1","Jessica Jones, saison 1","Avengers : L'Ère d'Ultron","Ant-Man","Daredevil, saison 2","Luke Cage, saison 1","Iron Fist, saison 1","The Defenders","Captain America : Civil War","Black Widow","Black Panther","Spider-Man : Homecoming","The Punisher, saison 1","Doctor Strange","Jessica Jones, saison 2","Luke Cage, saison 2","Iron Fist, saison 2","Daredevil, saison 3","Thor : Ragnarok","The Punisher, saison 2","Jessica Jones, saison 3","Ant-Man et la Guêpe","Avengers : Infinity War","Avengers : Endgame","Loki","What If…?","Marvel Zombies","WandaVision","Shang-Chi et la Légende des Dix Anneaux","Falcon et le Soldat de l'Hiver","Spider-Man : Far From Home","Les Éternels","Spider-Man : No Way Home","Doctor Strange in the Multiverse of Madness","Hawkeye","Moon Knight","Black Panther : Wakanda Forever","Echo","She-Hulk : Avocate","Ms. Marvel","Thor : Love and Thunder","Ironheart","Werewolf by Night","Les Gardiens de la Galaxie : Joyeuses Fêtes","Ant-Man et la Guêpe : Quantumania","Les Gardiens de la Galaxie Vol. 3","Secret Invasion","The Marvels","Loki, saison 2","What If…?, saison 2","Deadpool & Wolverine","Agatha All Along","What If…?, saison 3","Daredevil: Born Again","Captain America : Brave New World","Thunderbolts*","Les 4 Fantastiques : Premiers pas","Wonder Man","Daredevil: Born Again, saison 2","The Punisher : One Last Kill","VisionQuest"];
/* ---------- PARCOURS DE VISIONNAGE ---------- */
/* Toutes les œuvres dans trois ordres : par sortie, selon un parcours conseillé, ou ligne temporelle par ligne temporelle.
   PARCOURS : avant une œuvre du MCU qui réunit des univers, ce qu'il vaut mieux connaître [à voir], [facultatif] */
const PARCOURS={
"Spider-Man : No Way Home":["Les Spider-Man venus d'ailleurs","No Way Home réunit les héros et les ennemis de ces films.",
 ["Spider-Man","Spider-Man 2","Spider-Man 3","The Amazing Spider-Man","The Amazing Spider-Man : Le Destin d'un héros"],["Venom","Venom : Let There Be Carnage"]],
"Deadpool & Wolverine":["L'univers de la Fox","Utile pour Deadpool & Wolverine, puis pour Avengers : Doomsday. Blade y revient aussi.",
 ["X-Men","X-Men 2","Deadpool","Logan","Deadpool 2"],["Daredevil","Elektra","Les 4 Fantastiques (2005)","Les 4 Fantastiques et le Surfer d'Argent","X-Men : L'Affrontement final","X-Men Origins: Wolverine","X-Men : Le Commencement","Wolverine : Le Combat de l'Immortel","X-Men : Days of Future Past","X-Men : Apocalypse","X-Men : Dark Phoenix","Les Nouveaux Mutants","Blade","Blade II","Blade : Trinity"]]};
/* Séries dont des films dépendent : les autres séries et l'animation du MCU sont facultatives */
const VOIR=["WandaVision","Falcon et le Soldat de l'Hiver","Loki","Loki, saison 2","Hawkeye","Ms. Marvel"];
/* Lignes temporelles distinctes : [nom, ce qui la relie aux autres, série de HGR ou liste de titres, filtre éventuel,
   titres ajoutés à la série (courts métrages du même univers)] */
const LIGNES=[
["X-Men de la Fox · Terre-10005","Rejoint le MCU dans Deadpool & Wolverine et Avengers : Doomsday.","xm",null,["No Good Deed"]],
["Spider-Man de Sam Raimi","Rejoint le MCU dans Spider-Man : No Way Home.","sm"],
["The Amazing Spider-Man","Rejoint le MCU dans Spider-Man : No Way Home.","asm"],
["Venom et les autres, chez Sony","","ssu"],
["Spider-Verse","","sv",0,["Spider-Ham: Caught in a Ham","The Spider Within: A Spider-Verse Story"]],
["Daredevil et Elektra","","dd"],
["Les 4 Fantastiques de 2005","","ff",t=>t!=="Les 4 Fantastiques (2015)"],
["Les 4 Fantastiques de 2015","","ff",t=>t==="Les 4 Fantastiques (2015)"],
["Ghost Rider","","gr"],
["Les 4 Fantastiques · Terre-828","Rejoint le MCU dans Avengers : Doomsday.",["Les 4 Fantastiques : Premiers pas"]],
["X-Men et Spider-Man animés · Terre-92131","X-Men '97 prolonge la série de 1992. Hors continuité du MCU. Ordre de diffusion.",["X-Men (1992), saison 1","X-Men (1992), saison 2","X-Men (1992), saison 3","Spider-Man (1994), saison 1","X-Men (1992), saison 4","Spider-Man (1994), saison 2","Spider-Man (1994), saison 3","X-Men (1992), saison 5","Spider-Man (1994), saison 4","Spider-Man (1994), saison 5","X-Men '97","X-Men '97, saison 2"]],
["Autres réalités animées","Histoires alternatives ou hors continuité.",["What If…?","What If…?, saison 2","What If…?, saison 3","Marvel Zombies","Your Friendly Neighborhood Spider-Man"]],
["Séries d'ABC, Hulu et Freeform","marvel.com ne les place pas dans sa chronologie, et leur lien avec les films est débattu. Ordre de diffusion.",TELE.filter(m=>m[2]!=='C').map(m=>m[0]).filter(t=>!MSTORY.includes(t)&&!(FILMS[t]||[])[5])],
["Courts métrages hors de la chronologie de marvel.com","marvel.com ne les place pas dans sa chronologie. Ordre de sortie.",TELE.filter(m=>m[2]==='C').map(m=>m[0]).filter(t=>!MSTORY.includes(t)&&!(FILMS[t]||[])[5])],
["Team Thor · Terre-16828","Faux documentaires, à part du MCU selon la Marvel Database.",TELE.filter(m=>m[3]==='tt').map(m=>m[0])],
["Legion · Terre-17040","Un univers à part, proche des X-Men.",TELE.filter(m=>m[3]==='leg').map(m=>m[0])],
["The Gifted · Terre-17372","Un univers à part, d'où les X-Men ont disparu.",TELE.filter(m=>m[3]==='gift').map(m=>m[0])],
["Helstrom","Hors du MCU, selon son auteur.",TELE.filter(m=>m[3]==='hel').map(m=>m[0])],
["Blade · Terre-26320","Les trois films, puis la série.",["Blade","Blade II","Blade : Trinity","Blade, la série"]],
["L'Incroyable Hulk à la télévision · Terre-400005","",TELE.filter(m=>m[3]==='hulktv').map(m=>m[0])],
["The Amazing Spider-Man à la télévision · Terre-730911","",TELE.filter(m=>m[3]==='asm78').map(m=>m[0])],
["Spider-Man au Japon · Terre-51778","",TELE.filter(m=>m[3]==='toei').map(m=>m[0])],
["Captain America à la télévision · Terre-600043","",TELE.filter(m=>m[3]==='captv').map(m=>m[0])],
["Spidey Super Stories · Terre-57780","",["Spidey Super Stories"]],
["Captain America de 1944 · Terre-600001","",["Captain America (serial, 1944)"]],
["Docteur Strange de 1978 · Terre-96173","",["Docteur Strange (téléfilm, 1978)"]],
["Howard the Duck · Terre-58470","",["Howard… une nouvelle race de héros"]],
["Punisher de 1989 · Terre-58627","",["Punisher (1989)"]],
["Captain America de 1990 · Terre-697064","",["Captain America (1990)"]],
["Power Pack · Terre-635972","",["Power Pack (pilote, 1991)"]],
["Generation X · Terre-700029","",["Generation X (téléfilm)"]],
["Nick Fury de 1998 · Terre-5724","",["Nick Fury : Agent of S.H.I.E.L.D."]],
["Hulk de 2003 · Terre-400083","",["Hulk"]],
["The Punisher de 2004 · Terre-58732","",["The Punisher (2004)"]],
["Man-Thing · Terre-58460","",["Man-Thing"]],
["Punisher : Zone de guerre · Terre-47281","",["Punisher : Zone de guerre"]],
["Téléfilms Toei · Terre-800801","",["Frankenstein : Legend of Terror","Dracula : Sovereign of the Damned"]],
["Ultimate Avengers · Terre-3488","",["Les Vengeurs Ultimate","Les Vengeurs Ultimate 2"]],
["The Invincible Iron Man · Terre-199673","",["The Invincible Iron Man"]],
["Doctor Strange animé · Terre-2772","",["Doctor Strange : The Sorcerer Supreme"]],
["Next Avengers · Terre-555326","",["Next Avengers : Heroes of Tomorrow"]],
["Wolverine, les Avengers et Hulk vs. · Terre-8096","",["Thor : Légendes d’Asgard","Hulk vs. Thor et Wolverine","Wolverine et les X-Men","Avengers : L’Équipe des super-héros, saison 1","Avengers : L’Équipe des super-héros, saison 2"]],
["Planète Hulk animée · Terre-10022","",["Planète Hulk"]],
["Marvel Anime · Terre-101001","",["Marvel Anime : Iron Man","Marvel Anime : Wolverine","Marvel Anime : X-Men","Marvel Anime : Blade","Iron Man : L’Attaque des technovores","Avengers Confidential : La Veuve noire et le Punisher"]],
["Heroes United","",["Iron Man et Hulk : Heroes United","Iron Man et Captain America : Heroes United"]],
["Les Nouveaux Héros · Terre-14123","",["Les Nouveaux Héros","Les Nouveaux Héros, la série, saison 1","Baymax and (courts métrages)","Baymax Dreams","Big Chibi 6 The Shorts","Les Nouveaux Héros, la série, saison 2","Baymax & Mochi","Les Nouveaux Héros, la série, saison 3","Baymax!"]],
["Frost Fight!","",["Marvel Super Hero Adventures : Frost Fight!"]],
["Univers d’Ultimate Spider-Man · Terre-12041","",["Ultimate Spider-Man, saison 1","The Fury Files","Ultimate Spider-Man, saison 2","Avengers Assemble, saison 1","Hulk and the Agents of S.M.A.S.H., saison 1","Ultimate Spider-Man, saison 3","Avengers Assemble, saison 2","Hulk and the Agents of S.M.A.S.H., saison 2","Ultimate Spider-Man, saison 4","Avengers Assemble, saison 3","Hulk : Le Royaume des cauchemars","Marvel's Avengers: Secret Wars Shorts","Avengers Assemble, saison 4","Avengers Assemble, saison 5","Kang vs. The Avengers","Marvel Podcast: Superpower Hour"]],
["Marvel Rising · Terre-18878","",["Marvel Rising : Initiation","Kamala Khanfidential","Marvel Rising : Secret Warriors","Marvel Rising : Chasing Ghosts","Marvel Rising: Ultimate Comics","Marvel Rising : Heart of Iron","Marvel Rising : Battle of the Bands","Marvel Rising : Operation Shuri","Marvel Rising : Playing with Fire"]],
["The Marvel Super Heroes · Terre-600026","",["The Marvel Super Heroes"]],
["Spider-Man de 1967 · Terre-6799","",["Spider-Man (1967), saison 1","Spider-Man (1967), saison 2","Spider-Man (1967), saison 3"]],
["Les 4 Fantastiques de 1967 · Terre-700089","",["Les 4 Fantastiques (1967)"]],
["The New Fantastic Four · Terre-78909","",["The New Fantastic Four"]],
["La Chose de 1979 · Terre-700974","",["Fred and Barney Meet the Thing"]],
["Spider-Woman de 1979 · Terre-700459","",["Spider-Woman (1979)"]],
["Spider-Man et Hulk des années 1980 · Terre-8107","",["Spider-Man (1981)","Spider-Man and His Amazing Friends, saison 1","Spider-Man and His Amazing Friends, saison 2","The Incredible Hulk (1982)","Spider-Man and His Amazing Friends, saison 3"]],
["Pryde of the X-Men · Terre-652975","",["Pryde of the X-Men"]],
["Marvel Action Universe · Terre-534834","",["Iron Man (1994), saison 1","Les 4 Fantastiques (1994), saison 1","Iron Man (1994), saison 2","Les 4 Fantastiques (1994), saison 2","The Incredible Hulk (1996), saison 1","The Incredible Hulk (1996), saison 2"]],
["Silver Surfer animé · Terre-634962","",["Silver Surfer (1998)"]],
["Spider-Man Unlimited · Terre-751263","",["Spider-Man Unlimited"]],
["Avengers : United They Stand · Terre-730784","",["The Avengers : United They Stand"]],
["X-Men : Evolution · Terre-11052","",["X-Men : Evolution, saison 1","X-Men : Evolution, saison 2","X-Men : Evolution, saison 3","X-Men : Evolution, saison 4"]],
["Spider-Man de 2003 · Terre-760207","",["Spider-Man (2003)"]],
["Les 4 Fantastiques de 2006 · Terre-135263","",["Les 4 Fantastiques (2006)"]],
["Spectacular Spider-Man · Terre-26496","",["Spectacular Spider-Man, saison 1","Spectacular Spider-Man, saison 2"]],
["Iron Man : Armored Adventures · Terre-904913","",["Iron Man : Armored Adventures, saison 1","Iron Man : Armored Adventures, saison 2"]],
["Super Hero Squad · Terre-91119","",["The Super Hero Squad Show, saison 1","The Super Hero Squad Show, saison 2"]],
["Marvel Knights Animation · Terre-21127","",["Spider-Woman: Agent of S.W.O.R.D.","Astonishing X-Men: Gifted","Black Panther (2010)","Iron Man: Extremis","Thor & Loki: Blood Brothers","Astonishing X-Men: Dangerous","Astonishing X-Men: Torn","Astonishing X-Men: Unstoppable","Inhumans (motion comic)","Wolverine: Origin","Ultimate Wolverine vs. Hulk","Wolverine Versus Sabretooth","Wolverine Weapon X: Tomorrow Dies Today","Eternals (motion comic)","Wolverine Versus Sabretooth: Reborn"]],
["Marvel Disk Wars · Terre-14042","",["Marvel Disk Wars: The Avengers"]],
["Spider-Man (2017) et les Gardiens · Terre-17628","",["Marvel's Guardians of the Galaxy Shorts","Guardians of the Galaxy (2015), saison 1","Guardians of the Galaxy (2015), saison 2","Marvel's Rocket & Groot","Marvel's Spider-Man Origin","Spider-Man (2017), saison 1","Guardians of the Galaxy (2015), saison 3","Spider-Man (2017), saison 2","Spider-Geddon","Spider-Man (2017), saison 3","Venom Files"]],
["Marvel Future Avengers · Terre-17741","",["Marvel Future Avengers, saison 1","Marvel Future Avengers, saison 2"]],
["Spidey et ses amis extraordinaires · Terre-21642","",["Meet Spidey and His Amazing Friends","Spidey et ses amis extraordinaires, saison 1","Spidey et ses amis extraordinaires, saison 2","Spidey et ses amis extraordinaires, saison 3","Spidey et ses amis extraordinaires, saison 4","Meet Iron Man and His Awesome Friends","Iron Man and His Awesome Friends","Spidey and Iron Man: Avengers Team-Up!","Spidey et ses amis extraordinaires, saison 5","Spidey and the Avengers: Halloween Team-Up!"]],
["M.O.D.O.K. et Hit-Monkey · Terre-1226","",["M.O.D.O.K.","Hit-Monkey, saison 1","Hit-Monkey, saison 2"]],
["Moon Girl and Devil Dinosaur · Terre-32102","",["Moon Girl and Devil Dinosaur, saison 1","Moon Girl and Devil Dinosaur, saison 2","Moon Girl and Devil Dinosaur: Moon Girl's Lab"]],
["What The--?! · Terre-93342","",["What The--?!"]],
["Univers LEGO Marvel · Terre-13122","",["LEGO Marvel Super Heroes: Maximum Overload","LEGO Marvel Super Heroes: Avengers Reassembled!","LEGO Marvel Super Heroes: Guardians of the Galaxy – The Thanos Threat","LEGO Marvel Super Heroes: Black Panther – Trouble in Wakanda","LEGO Marvel Spider-Man: Vexed by Venom","LEGO Marvel Avengers: Climate Conundrum","LEGO Marvel Avengers: Loki in Training","LEGO Marvel Avengers: Time Twisted","LEGO Marvel Avengers: Code Red","LEGO Marvel Avengers: Mission Demolition","LEGO Marvel Avengers: Strange Tails"]],
["Phinéas et Ferb · Terre-78210","",["Phinéas et Ferb : Mission Marvel"]],
["Marvel Funko · Terre-16147","",["Marvel Funko Shorts"]],
["Ant-Man en courts métrages · Terre-TRN726","",["Marvel's Ant-Man"]],
["Marvel Super Hero Adventures · Terre-17154","",["Marvel Super Hero Adventures"]],
["Marvel Battleworld · Terre-TRN896","",["Marvel Battleworld"]],
["Excelsior Theatre · Terre-?","",["The Secret Adventures of Captain America"]],
["Marvel Ultimate Comics · Terre-TRN1453","",["Marvel Video Comics","War of the Realms: Marvel Ultimate Comics","Absolute Carnage: Marvel Ultimate Comics"]],
["Motion comics de Marvel HQ · Terre-?","",["Avengers: Mech Strike","Marvel's Avengers: Stunt Squad","Avengers: Super Heroes Assemble"]],
["It's Jeff · Terre-33129","",["Avengers: Click!","It's Jeff & the Avengers","Jeff & His Super Hero Friends"]],
["Iron Man Advertorial · Terre-20051","",["Iron Man Advertorial"]],
["Marvel Heroes · Terre-31690","",["Marvel Heroes: The Chronicles of Doom"]],
["Realm of Champions · Terre-517","",["Marvel Realm of Champions: Realm on the March"]],
["Midnight Suns · Terre-22145","",["Marvel's Midnight Suns: Prequel Shorts"]],
["Hot Wheels City · Terre-16720","",["Hot Wheels: Marvel Character Cars"]],
["Marvel RacerVerse · Terre-24610","",["Hot Wheels: Marvel RacerVerse"]],
["Marvel Bend and Flex · Terre-TRN1630","",["Marvel Bend and Flex"]],
["Epic Marvel · Terre-26238","",["Hasbro's Epic Marvel"]],
["Play-Doh Marvel · Terre-TRN1629","",["Play-Doh Marvel: DOH-ified Action"]],
["Holiday Heroes · Terre-TRN1764","",["Holiday Heroes"]],
["Meet the Fantastic Four · Terre-TRN1719","",["Meet the Fantastic Four"]],
["Courts sans Terre connue · Terre-?","",["Edge of Venomverse","The Untold Tales of the Eternals","Groot Suits Up as the Avengers!","Marvel Super Heroes vs. Villains","Marvel's Infinity Games","Fantastic Four: Adventures with H.E.R.B.I.E."]],
["Univers de Spider-Noir · Terre-62533","",["Spider-Noir"]]];
{
 const box=$('#pvList'),parTitre=new Map(OE.map(m=>[m[0],m]));
 const aVoir=new Set(Object.values(PARCOURS).flatMap(p=>p[2]));
 const facult=new Set([...TELE.map(m=>m[0]),...ANIM.map(m=>m[0]),...Object.values(PARCOURS).flatMap(p=>p[3]),...MCU.filter(m=>m[2]!=='F'&&!VOIR.includes(m[0])).map(m=>m[0]),
  ...HORS.map(m=>m[0]).filter(t=>!aVoir.has(t))]);
 const animes=new Set(ANIM.map(m=>m[0]));
 const montre={S:true,A:true,O:true};let ord='s';
 let vus=new Set();try{vus=new Set(JSON.parse(localStorage.getItem('um-vu'))||[])}catch(e){}
 const garder=()=>{try{localStorage.setItem('um-vu',JSON.stringify([...vus]))}catch(e){}};
 const visible=t=>{const k=parTitre.get(t)[2];return (montre.S||!'SCTWX'.includes(k))&&(montre.A||(k!=='A'&&!animes.has(t)))&&(montre.O||!facult.has(t))};
 const dates=(a,b)=>parTitre.get(a)[1].localeCompare(parTitre.get(b)[1]);
 /* Les blocs de chaque ordre : [titre, précision, titres des œuvres] */
 const blocs={
  s:()=>[['','',OE.map(m=>m[0]).sort(dates)]],
  c:()=>{const out=[],places=new Set();let suite=[];
   const mcu=()=>[out.length?'Retour au MCU':'Le MCU','',suite];
   for(const [t] of MCU){const p=PARCOURS[t];
    if(p){const avant=[...p[2],...p[3]].sort(dates);out.push(mcu(),[p[0],'À voir avant '+t+'. '+p[1],avant]);suite=[];avant.forEach(x=>places.add(x))}
    suite.push(t)}
   out.push(mcu(),['Autres séries, téléfilms et courts métrages','Facultatifs, à suivre dans leur ordre de diffusion.',TELE.map(m=>m[0]).sort(dates)],['Séries et courts métrages animés','Facultatifs : chaque univers est à part. Ordre de diffusion.',ANIM.map(m=>m[0]).sort(dates)],['Quand vous voulez','Sans lien nécessaire avec le reste.',HORS.map(m=>m[0]).filter(t=>!places.has(t)).sort(dates)]);
   return out},
  l:()=>{const autres=new Set(LIGNES.flatMap(([,,q])=>Array.isArray(q)?q:[])),principale=MSTORY.filter(t=>!autres.has(t));
   return [['MCU · Terre-199999','Ordre de l\'histoire publié par marvel.com (mise à jour d\'octobre 2026). Les œuvres que sa liste ne place pas encore suivent, par date de sortie.',
     [...principale,...MCU.map(m=>m[0]).filter(t=>!autres.has(t)&&!principale.includes(t))]],
    ...LIGNES.map(([nom,lien,q,garde,plus])=>{if(Array.isArray(q))return [nom,lien,q];
     const l=[...HORS.filter(m=>m[3]===q&&(!garde||garde(m[0]))).map(m=>m[0]),...plus||[]].sort(dates),o=HSTORY[q];
     return [nom,[lien,HNOTE[q]].filter(Boolean).join(' '),o?l.sort((a,b)=>o.indexOf(a)-o.indexOf(b)):l]})]}};
 const ligne=(t,n)=>{const m=parTitre.get(t),s=slug(t),an=ord==='l'&&/\d{4}/.test((FILMS[t]||[])[0]||'')?FILMS[t][0]:'';
  return `<div class="pv${vus.has(s)?' vu':''}"><input type="checkbox" data-s="${s}" aria-label="Vu : ${esc(t)}"${vus.has(s)?' checked':''}><span class="n">${n}</span><span>${FILMS[t]?`<a href="#f-${s}">${esc(t)}</a>`:`<b>${esc(t)}</b>`} <span class="small">· ${KL[m[2]]} · ${iso(m[1])>today?'prévu le ':''}${fmt(m[1])}${an?' · se déroule en '+esc(an):''}${facult.has(t)?' · facultatif':''}</span></span></div>`};
 const compte=()=>{const l=OE.map(m=>m[0]).filter(visible),n=l.filter(t=>vus.has(slug(t))).length;$('#pvCompte').textContent=`${n} vu${n>1?'s':''} sur ${l.length}`};
 const draw=()=>{let n=0;box.innerHTML=blocs[ord]().map(([titre,note,liste])=>{const l=liste.filter(visible);if(!l.length)return '';if(ord==='l')n=0;
   return (titre?`<h3>${esc(titre)}</h3>`:'')+(note?`<p class="small">${esc(note)}</p>`:'')+l.map(t=>ligne(t,++n)).join('')}).join('');compte()};
 ['s','c','l'].forEach(o=>{$('#pv'+o.toUpperCase()).onclick=()=>{ord=o;['s','c','l'].forEach(k=>$('#pv'+k.toUpperCase()).setAttribute('aria-pressed',k===o));draw()}});
 $$('#pvFiltres button').forEach(b=>b.onclick=()=>{const k=b.dataset.k;montre[k]=!montre[k];b.setAttribute('aria-pressed',montre[k]);draw()});
 /* Les cases voyagent d'un appareil à l'autre dans un fichier. L'import ajoute, il ne décoche jamais */
 $('#pvExporter').onclick=()=>{const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify({application:'univers-marvel',vu:[...vus]})],{type:'application/json'}));
  a.download=`univers-marvel-vu-${new Date().toLocaleDateString('sv')}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
  $('#pvSauve').textContent=`Fichier préparé avec ${vus.size} œuvre${vus.size>1?'s':''} vue${vus.size>1?'s':''} : voyez vos téléchargements.`};
 $('#pvImporter').onclick=()=>$('#pvFichier').click();
 $('#pvFichier').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
  let d;try{d=f.size<1e6&&JSON.parse(await f.text())}catch(x){}
  if(d?.application!=='univers-marvel'||!Array.isArray(d.vu)){$('#pvSauve').textContent='Ce fichier n\'est pas une liste exportée par Univers Marvel. Rien n\'a changé.';return}
  const connues=new Set(OE.map(m=>slug(m[0]))),avant=vus.size;
  d.vu.forEach(s=>{if(connues.has(s))vus.add(s)});garder();draw();
  const n=vus.size-avant;$('#pvSauve').textContent=n?`${n} œuvre${n>1?'s':''} ajoutée${n>1?'s':''} à vos « vu ».`:'Rien à ajouter : ces cases étaient déjà cochées.'};
 box.onchange=e=>{const c=e.target.closest('input[data-s]');if(!c)return;c.checked?vus.add(c.dataset.s):vus.delete(c.dataset.s);c.closest('.pv').classList.toggle('vu',c.checked);garder();compte()};
 draw()}
/* ---------- FICHES FILMS ET SÉRIES ---------- */
const RT={A:['Allié','#4f86ff'],E:['Affrontement','#e62429'],F:['Famille','#2fc4ae'],L:['Amour','#ff5fa2'],M:['Mentor ou maître','#f29a2e']};
const FL_=MCU.map((m,i)=>i).filter(i=>MCU[i][2]==='F'),fSlug=i=>slug(OE[i][0]);
/* W_ : toutes les œuvres avec une fiche ; MW_ : celles du MCU ; FL_ : les films du MCU ; SR_ : séries, spéciaux et animation du MCU ;
   HF : films Sony et Fox ; TV : autres séries (ABC, Netflix, Hulu, FX…) et courts métrages ; TVA : séries animées hors MCU.
   isT vaut pour TV et TVA, dont les groupes sont dans TGR */
const isH=i=>i>=MCU.length&&i<MCU.length+HORS.length,isT=i=>i>=MCU.length+HORS.length,isA=i=>i>=MCU.length+HORS.length+TELE.length,W_=OE.map((m,i)=>i).filter(i=>FILMS[OE[i][0]]),MW_=W_.filter(i=>i<MCU.length),SR_=MW_.filter(i=>OE[i][2]!=='F'),HF=W_.filter(isH),TV=W_.filter(i=>isT(i)&&!isA(i)),TVA=W_.filter(isA);
const byDate=(a,b)=>OE[a][1].localeCompare(OE[b][1]),horsOf=g=>HF.filter(i=>OE[i][3]===g).sort(byDate),tvOf=g=>W_.filter(i=>isT(i)&&OE[i][3]===g).sort(byDate);
/* Réalités parallèles : leurs relations ne sont pas reportées sur les fiches de personnages */
const isAlt=i=>['Multivers','Univers alternatif'].includes(FILMS[OE[i][0]][5]);
const fYear=i=>{const y=(FILMS[OE[i][0]]||[])[0]||'',n=y.match(/\d{4}/g);return n?+n[n.length-1]:null};
const fUniv=i=>(FILMS[OE[i][0]]||[])[5]||'199999';
const fChrono=FL_.filter(i=>fUniv(i)==='199999'&&fYear(i)!==null).sort((a,b)=>{const ca=CHRONO.findIndex(c=>c[0]===MCU[a][0]),cb=CHRONO.findIndex(c=>c[0]===MCU[b][0]);return ca>=0&&cb>=0?ca-cb:fYear(a)-fYear(b)||a-b});
const fdlg=$('#fdlg');
/* Une série de films dans l'ordre de l'histoire : HSTORY, sinon l'ordre de sortie */
const inStory=l=>{const o=HSTORY[fUniv(l[0])]||HSTORY[OE[l[0]]?.[3]];return o?[...l].sort((a,b)=>o.indexOf(OE[a][0])-o.indexOf(OE[b][0])):l};
/* Un personnage dans un diagramme : portrait rond (initiales en attendant l'image), nom français dessous, lien vers sa fiche.
   « id » distingue les découpes d'image de deux diagrammes présents dans la page */
function noeud(p,[x,y],r,nar,id,cercle,sujet){const c0=CH.find(x=>x.n===p),c=c0&&enVue(c0,sujet),col=cercle||(c?TC[c.t]:'#77757d'),nm=c?nomC(c):p,two=nm.length>(nar?18:22)&&(nm.match(/^(.+?) (\(.+\)|\/ .+)$/)||nm.length>22&&nm.match(/^(.{1,20}) (.+)$/)),short=t=>esc(t.length>22?t.slice(0,21)+'…':t),lab=two?`<tspan x="0">${short(two[1])}</tspan><tspan x="0" dy="16">${short(two[2])}</tspan>`:short(nm),g=`<g transform="translate(${x.toFixed(1)},${y.toFixed(1)})"><title>${esc(nm)}${c?' : ouvrir la fiche':''}</title><circle class="bg" r="${r}" fill="${col}"/><text class="ini" aria-hidden="true" y="5" text-anchor="middle" style="font:400 ${r<30?14:19}px Anton,sans-serif;fill:#fff">${esc(ini(nm))}</text>${c&&c.i?`<image href="${esc(c.i)}" ${c.ix==null?`x="${-r}" y="${-r}" width="${2*r}" height="${2*r}" preserveAspectRatio="xMidYMin slice" clip-path="url(#${id}clip)"`:`x="${(-r-2.2*r*c.ix/100).toFixed(1)}" y="${-r}" width="${4.2*r}" height="${2*r}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${id}clip${r})"`} data-pt/>`:''}<circle r="${r}" fill="none" stroke="${col}" stroke-width="3"/><text y="${r+16}" text-anchor="middle" class="fgl">${lab}</text></g>`;return c?`<a href="#p-${c.s}" aria-label="${esc(nm)} : fiche">${g}</a>`:g}
const decoupes=id=>`<clipPath id="${id}clip" clipPathUnits="objectBoundingBox"><circle cx=".5" cy=".5" r=".5"/></clipPath><clipPath id="${id}clip24"><circle r="24"/></clipPath><clipPath id="${id}clip34"><circle r="34"/></clipPath>`;
/* Images SVG : Chrome ne signale leur chargement qu'à un écouteur posé sur l'image elle-même */
const imagesSVG=el=>el.querySelectorAll('image[data-pt]').forEach(i=>{i.addEventListener('load',()=>i.parentNode.classList.add('ok'));i.addEventListener('error',()=>i.remove())});
/* « seul » : diagramme sans légende ni version en texte, données à côté par l'appelant */
function fGraph(f,id='f',seul='',sujet){const P=f[3],E=f[4].split(' ').filter(Boolean).map(e=>{const r=e.match(/^(\d+)-(\d+)([AEFLM])$/);return r&&[+r[1],+r[2],r[3]]}).filter(Boolean);
 if(!P.length)return '<p class="small">Pas encore de distribution connue.</p>';
 /* Grand écran : ellipse autour du personnage central. Petit écran : deux colonnes et le personnage central au milieu, sans défilement */
 const nar=matchMedia('(max-width:640px)').matches,rows=Math.ceil((P.length-1)/2),mid=Math.floor(rows/2),yr=r=>36+r*100;
 const ry=P.length>13?235:170,W=nar?340:720,H=nar?yr(rows)+72:2*ry+120,cx=W/2,cy=H/2-6,R=Math.min(240,90+P.length*14),
  pos=P.map((p,k)=>{if(!nar)return k===0?[cx,cy]:[cx+Math.cos((k-1)/(P.length-1)*Math.PI*2-Math.PI/2)*R,cy+Math.sin((k-1)/(P.length-1)*Math.PI*2-Math.PI/2)*ry];
   const r=Math.floor((k-1)/2);return k===0?[cx,yr(mid)]:[k%2?72:W-72,yr(r<mid?r:r+1)]});
 /* Diagramme : nom français seul, comme sous les portraits et dans sa version en texte */
 const court=P.map(p=>{const c=CH.find(x=>x.n===p);return c?nomC(c):p});
 const pair={};let ed='';E.forEach(([a,b,t])=>{const k=[a,b].sort().join('-'),n=pair[k]=(pair[k]||0)+1,[x1,y1]=pos[a],[x2,y2]=pos[b],dx=x2-x1,dy=y2-y1,l=Math.hypot(dx,dy)||1,o=(n-1)*(n%2?-1:1)*18,
  /* Dans une colonne, le trait se courbe vers le milieu pour ne pas traverser les portraits intermédiaires */
  bow=nar&&x1===x2?(x1<cx?1:-1)*(Math.min(150,70+Math.abs(dy)*.12)+o):0,mx=bow?x1+bow:(x1+x2)/2-dy/l*o,my=bow?(y1+y2)/2:(y1+y2)/2+dx/l*o;
  /* Un trait entre deux autres personnages ne passe pas sous le personnage central : on le lui attribuerait */
  let qx=mx,qy=my;
  const [hx,hy]=pos[0],sous=(px,py)=>{for(let i=1;i<24;i++){const u=i/24,v=1-u;if(Math.hypot(v*v*x1+2*u*v*px+u*u*x2-hx,v*v*y1+2*u*v*py+u*u*y2-hy-6)<48)return true}return false};
  for(let d=24;a&&b&&d<=480&&sous(qx,qy);d+=24)for(const s of [d,-d]){const e=s+Math.sign(s)*Math.abs(o);qx=mx-dy/l*e;qy=my+dx/l*e;if(!sous(qx,qy))break}
  ed+=`<path d="M${x1.toFixed(1)},${y1.toFixed(1)} Q${qx.toFixed(1)},${qy.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}" stroke="${RT[t][1]}" stroke-width="3" fill="none" ${t==='E'?'stroke-dasharray="7 5"':''} opacity=".85"><title>${esc(court[a])} → ${esc(court[b])} : ${RT[t][0]}</title></path>`});
 const nd=P.map((p,k)=>noeud(p,pos[k],k?24:34,nar,id,'',sujet)).join('');
 return `<div class="scroll"><svg class="fgraph${nar?' nar':''}" viewBox="0 0 ${W} ${H}" role="group" aria-label="${esc(seul||'Diagramme des relations entre les personnages')}"><defs>${decoupes(id)}</defs>${ed}${nd}</svg></div>${seul?'':`
 <div class="fleg">${Object.values(RT).map(([n,c])=>`<span><i style="background:${c}"></i>${n}</span>`).join('')}<span><i style="background:#77757d"></i>Sans fiche</span></div>
 <p class="small">Images © Marvel et les studios concernés, affichées depuis Marvel.com, Wikipédia ou la Marvel Database.</p>
 <details class="small"><summary>Relations en texte</summary><ul>${E.map(([a,b,t])=>`<li>${esc(court[a])} → ${esc(court[b])} : ${RT[t][0].toLowerCase()}</li>`).join('')}</ul></details>`}`}
const wName=u=>{const v=VERSES.find(x=>x.id===u);return !v?u:/^\d+$/.test(v.num)?`Terre-${v.num} · ${v.n}`:v.n};
const PK={T:['Terre','#0b8a7c'],E:['Espace','#1d5bd0'],R:['Neuf Royaumes','#a8770f'],D:['Dimensions et plans','#a3359f']};
const pDesc=n=>{const r=REALMS.find(x=>x[0]===n);if(r)return r[3];const o=[...SPACE,...EARTH,...DIMS].find(x=>x[0]===n);return PLD[n]||(o?o[1]:'')};
const pList=t=>(FPL[t]||[]).map(([u,g])=>[u,Object.entries(g).map(([k,v])=>[k,v.split(';')])]);
const fpVerse=u=>{const v=VERSES.find(x=>x.id===u);return !v?[u||'Hors univers','']:/^\d/.test(v.num)?['Terre-'+v.num,v.n]:[v.n,'']};
let fPts=[];
function fMap(i){const t=OE[i][0],L=pList(t);fPts=[];if(!L.length)return '<p class="small">Aucun lieu connu pour le moment.</p>';
 const RH=34,cut=(s,n)=>s.length>n?s.slice(0,n-1)+'…':s,link=(x1,y1,x2,y2,c)=>`<path d="M${x1},${y1} C${(x1+x2)/2},${y1} ${(x1+x2)/2},${y2} ${x2},${y2}" fill="none" stroke="${c}" stroke-width="2.5" opacity=".75"/>`;
 /* Petit écran : arborescence verticale, pour que les lieux restent visibles */
 const nar=matchMedia('(max-width:640px)').matches,W=nar?340:720;let y=4,ed='',nd='';
 const box=(x,cy,w,c,a,b)=>`<rect x="${x}" y="${cy-(b?21:14)}" width="${w}" height="${b?42:28}" rx="8" fill="${c}"/><text x="${x+w/2}" y="${cy+(b?-3:5)}" text-anchor="middle">${esc(a)}</text>${b?`<text x="${x+w/2}" y="${cy+13}" text-anchor="middle" class="sub">${esc(cut(b,26))}</text>`:''}`;
 const leaf=(x,cy,w,c,n,k,u)=>{const p=fPts.push({n,k,u})-1;nd+=`<g class="fpl" tabindex="0" role="button" data-p="${p}" aria-pressed="false" aria-label="${esc(n)} : afficher la description"><rect x="${x}" y="${cy-14}" width="${w}" height="28" rx="8" fill="var(--card)" stroke="${c}" stroke-width="2"/><text x="${x+12}" y="${cy+5}" class="leaf">${esc(cut(n,36))}</text></g>`};
 const uBox=(u,cy,x,w)=>{const [a,b]=fpVerse(u),v=VERSES.find(z=>z.id===u),g=box(x,cy,w,u?'#4b3a8f':'#55535c',a,b);nd+=v?`<a href="#u-${v.id}" aria-label="Voir l'univers ${esc(v.n)} dans la section Multivers">${g}</a>`:g};
 const elbow=(x1,y1,x2,y2,c)=>`<path d="M${x1},${y1} V${y2} H${x2}" fill="none" stroke="${c}" stroke-width="2.5" opacity=".75"/>`;
 L.forEach(([u,G])=>{
  if(nar){uBox(u,y+21,2,336);let from=y+(u?42:35);y+=50;
   G.forEach(([k,names])=>{const c=PK[k][1],ky=y+14;ed+=elbow(14,from,26,ky,c);from=ky;nd+=box(26,ky,190,c,PK[k][0]);y+=RH;let prev=ky+14;
    names.forEach(n=>{const cy=y+14;ed+=elbow(38,prev,50,cy,c);prev=cy;leaf(50,cy,288,c,n,k,u);y+=RH})});y+=10;return}
  const y0=y,mids=[];
  G.forEach(([k,names])=>{const top=y,c=PK[k][1];
   names.forEach(n=>{leaf(452,y+RH/2,264,c,n,k,u);y+=RH});
   const my=(top+y)/2;mids.push([my,c]);names.forEach((n,j)=>ed+=link(406,my,452,top+j*RH+RH/2,c));nd+=box(232,my,174,c,PK[k][0]);y+=6});
  if(!G.length)y+=48;
  const uy=(y0+y-(G.length?6:0))/2;uBox(u,uy,4,178);mids.forEach(([my,c])=>ed+=link(182,uy,232,my,c));y+=14});
 return `<p class="small" style="margin:0 0 6px">Touchez un lieu pour le découvrir, ou un univers pour l'explorer dans le multivers. ${FPLN[t]?bh(FPLN[t]):''}</p>
 <div class="scroll"><svg class="fmap${nar?' nar':''}" viewBox="0 0 ${W} ${y}" role="group" aria-label="Diagramme des univers, dimensions et lieux">${ed}${nd}</svg></div>
 <div class="card" id="fpInfo" aria-live="polite" hidden></div>
 <details class="small"><summary>Lieux en texte</summary><ul>${L.map(([u,G])=>`<li>${esc(fpVerse(u).filter(Boolean).join(' · '))}${G.length?`<ul>${G.map(([k,n])=>`<li>${PK[k][0]} : ${n.map(x=>`<a href="${placeHref(x)}">${esc(lieuL(x))}</a>`).join(', ')}</li>`).join('')}</ul>`:''}</li>`).join('')}</ul></details>`}
function fPlace(i,g){const p=fPts[+g.dataset.p],box=$('#fpInfo'),also=W_.filter(j=>j!==i&&pList(OE[j][0]).some(([u,G])=>G.some(([,n])=>n.includes(p.n))));
 $$('#fdC .fpl').forEach(x=>x.setAttribute('aria-pressed',x===g));box.hidden=false;
 box.innerHTML=`<b>${esc(lieuL(p.n))}</b> <span class="tag" style="background:${PK[p.k][1]};color:#fff">${PK[p.k][0]}</span><p style="margin:6px 0">${esc(pDesc(p.n))}</p><p style="margin:0 0 8px">${more(placeType(p.n),slug(p.n))}</p>${also.length?`<p class="small" style="margin:0 0 6px">Aussi dans :</p><div class="row">${also.map(j=>`<a class="chip" href="#f-${fSlug(j)}">${esc(OE[j][0])}</a>`).join('')}</div>`:''}`;
 box.scrollIntoView({block:'nearest',behavior:RM?'auto':'smooth'})}
$('#fdC').addEventListener('click',e=>{const g=e.target.closest('.fpl');if(g)fPlace(W_.find(j=>OE[j][0]===$('#fdT').textContent),g)});
$('#fdC').addEventListener('keydown',e=>{const g=e.target.closest('.fpl');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();g.dispatchEvent(new MouseEvent('click',{bubbles:true}))}});
/* Pays de la date quand ce n'est pas celle de la sortie américaine */
const PAYS={'Spider-Man (série japonaise)':'Japon','Spider-Man (film japonais, 1978)':'Japon','Dracula : Sovereign of the Damned':'Japon','Frankenstein : Legend of Terror':'Japon',"Marvel Anime : Iron Man":'Japon',"Marvel Anime : Wolverine":'Japon',"Marvel Anime : X-Men":'Japon',"Marvel Anime : Blade":'Japon',"Marvel Disk Wars: The Avengers":'Japon',"Marvel Future Avengers, saison 1":'Japon',"Marvel Future Avengers, saison 2":'Japon'};
function openF(s){const i=W_.find(j=>fSlug(j)===s);if(i===undefined)return;const m=OE[i],f=FILMS[m[0]],h=isH(i),t=isT(i),g=h?HGR[m[3]]:t?TGR[m[3]]:null,ph=g?null:PHASES.find(p=>p[0]===m[3]),fut=iso(m[1])>today,u=fUniv(i),film=h||m[2]==='F',court=m[2]==='C';
 const d=(film?XD.film:XD.serie)?.[slug(m[0])],kind=court?'Court métrage':m[2]==='M'?'Motion comic':m[2]==='X'?'Épisode spécial':m[2]==='T'?'Téléfilm':m[2]==='W'?'Websérie':h&&m[2]==='A'?'Animation':film?'Film':m[2]==='A'?'Animation':d?.inf?.[0]?.[1].startsWith('spécial')?'Spécial':'Série';
 const list=h?horsOf(m[3]):t?tvOf(m[3]):film?FL_:SR_,rn=list.indexOf(i),ci=fChrono.indexOf(i),y=fYear(i);
 const chipT=(j,t)=>`<a class="chip fchip${j===i?' on':''}" href="#f-${fSlug(j)}"${j===i?' aria-current="true"':''}><b>${esc(t)}</b> ${esc(OE[j][0])}</a>`,chip=j=>chipT(j,FILMS[OE[j][0]][0]),hchip=j=>chipT(j,OE[j][1].slice(0,4));
 /* Œuvres partageant au moins « min » personnages */
 const share=(l,min)=>l.filter(j=>j!==i).map(j=>[j,cast(j).filter(p=>cast(i).includes(p)).length]).filter(x=>x[1]>=min).sort((a,b)=>b[1]-a[1]||a[0]-b[0]).slice(0,5);
 const linked=(t,l)=>l.length?`<h4>${t}</h4><p class="small" style="margin:0 0 6px">Entre parenthèses, le nombre de personnages en commun.</p><div class="row">${l.map(([j,n])=>`<a class="chip" href="#f-${fSlug(j)}">${esc(OE[j][0])} <span class="small">(${n})</span></a>`).join('')}</div>`:'';
 const nav=(l,k)=>`<div class="row fnav">${k>0?`<a class="chip" href="#f-${fSlug(l[k-1])}">← ${esc(OE[l[k-1]][0])}</a>`:''}${k<l.length-1?`<a class="chip" href="#f-${fSlug(l[k+1])}">${esc(OE[l[k+1]][0])} →</a>`:''}</div>`;
 let chrono;
 if(h){const story=HSTORY[m[3]]?inStory(list):[];
  chrono=`<p class="small">Film n° ${rn+1} sur ${list.length} de la série <a href="#x-franchise-${m[3]}">« ${esc(g[0])} »</a>, dans l'ordre de sortie.${f[0]&&f[0]!=='?'?` L'histoire se déroule en <b>${esc(f[0])}</b>.`:''}</p>
  ${nav(list,rn)}
  <p class="small" style="margin:12px 0 4px">Toute la série, par année de sortie :</p><div class="scroll fstrip">${list.map(hchip).join('')}</div>
  ${story.length?`<p class="small" style="margin:12px 0 4px">Ordre de l'histoire, approximatif ${bh(HNOTE[m[3]])}</p><div class="scroll fstrip">${story.map(hchip).join('')}</div>`:''}`}
 else if(isA(i)){
  /* Une série, un court ou un spécial animé : sa place dans son groupe, puis les autres œuvres du même univers */
  const saisons=list.filter(j=>/, saison \d+$/.test(OE[j][0])),sn=saisons.indexOf(i),de=`<a href="#x-franchise-${m[3]}">« ${esc(g[0])} »</a>`,univers=W_.filter(j=>fUniv(j)===u).sort(byDate);
  chrono=`<p class="small">${sn>=0?`Saison n° ${sn+1} sur ${saisons.length} de ${de}, dans l'ordre de diffusion.`:m[2]==='A'?`Série : ${de}.`:list.length>1?`Œuvre n° ${rn+1} sur ${list.length} de ${de}, dans l'ordre de diffusion.`:`${kind} : ${de}.`} L'histoire se passe dans un univers animé, hors de la chronologie du MCU.</p>
  ${list.length>1?nav(list,rn):''}
  ${univers.some(j=>OE[j][3]!==m[3])?`<p class="small" style="margin:12px 0 4px">Tout ce qui se passe dans le même univers, par année de diffusion :</p><div class="scroll fstrip">${univers.map(hchip).join('')}</div>`:''}`}
 else if(t){
  /* Place dans l'histoire : les voisins de l'œuvre dans l'ordre publié par marvel.com */
  const p=MSTORY.indexOf(m[0]),voisin=k=>MSTORY[k]&&FILMS[MSTORY[k]]?`<a href="#f-${slug(MSTORY[k])}">${esc(MSTORY[k])}</a>`:MSTORY[k]?esc(MSTORY[k]):'';
  const saisons=list.filter(j=>/, saison \d+$/.test(OE[j][0])),sn=saisons.indexOf(i),de=`<a href="#x-franchise-${m[3]}">« ${esc(g[0])} »</a>`;
  chrono=`<p class="small">${sn>=0?`Saison n° ${sn+1} sur ${saisons.length} de ${de}`:list.every(j=>OE[j][2]===m[2])?`${kind} n° ${rn+1} sur ${list.length} de ${de}`:`${kind} : ${rn+1}<sup>e</sup> des ${list.length} œuvres de ${de}`}, dans l'ordre de diffusion.${f[0]&&f[0]!=='?'?` L'histoire se déroule en <b>${esc(f[0])}</b>.`:''}</p>
  ${nav(list,rn)}
  <p class="small" style="margin:12px 0 0">${p>=0?`Dans l'ordre de l'histoire publié par marvel.com, ${[voisin(p-1)&&'après '+voisin(p-1),voisin(p+1)&&'avant '+voisin(p+1)].filter(Boolean).join(' et ')}. ${bh('Ces séries et courts métrages ne sont pas datés avec précision : la place vient de la chronologie de marvel.com.')}`
   :u==='199999'?m[2]==='C'?'marvel.com ne place pas ce court métrage dans sa chronologie du MCU.':`marvel.com ne place pas ${m[2]==='W'?'cette websérie':sn>=0?'cette saison':'cette série'} dans sa chronologie du MCU. ${bh('Le lien entre cette série et les films est débattu.')}`
   :"L'histoire se passe dans un autre univers, hors de la chronologie du MCU."}</p>`}
 else if(film)chrono=`<p class="small">Film n° ${rn+1} sur ${FL_.length} dans l'ordre de sortie.${ci>=0?` Dans l'histoire, il se déroule en <b>${esc(f[0])}</b> : ${ci+1}<sup>e</sup> sur ${fChrono.length} films de la Terre-199999.`:` ${u!=='199999'?'Il se passe dans un autre univers, hors de la chronologie principale.':'Sa place dans la chronologie n\'est pas encore établie.'}`} ${bh("Années tirées de la chronologie officielle des studios et de l'ordre Disney+ ; certaines places restent débattues, surtout après Endgame.")}</p>
 ${nav(FL_,rn)}
 ${ci>=0?`<p class="small" style="margin:12px 0 4px">Ordre de l'histoire :</p><div class="scroll fstrip">${fChrono.map(chip).join('')}</div>`:''}`;
 else{const near=u==='199999'&&y!==null?fChrono.filter(j=>Math.abs(fYear(j)-y)<=1):[];
  chrono=`<p class="small">N° ${rn+1} sur ${SR_.length} parmi les séries, spéciaux et animations, dans l'ordre de diffusion. ${u!=='199999'?'L\'histoire se passe hors de la chronologie principale.':f[0]!=='?'?`Époque de l'histoire : <b>${esc(f[0])}</b>. ${bh("Année approximative, d'après l'ordre Disney+ ; certaines places restent débattues.")}`:'Sa place dans la chronologie n\'est pas établie ici.'}</p>
  <p class="small" style="margin:8px 0 4px">Juste avant et juste après à l'écran, films compris :</p>${nav(MW_,MW_.indexOf(i))}
  ${near.length?`<p class="small" style="margin:12px 0 4px">Films situés à la même époque :</p><div class="scroll fstrip">${near.map(chip).join('')}</div>`:''}`}
 $('#fdC').innerHTML=`<div class="mh" style="background:${g?g[2]:ph[3]}">${canBack?'<button class="bkb" type="button" aria-label="Fiche précédente">←</button>':''}<div><h3 id="fdT">${esc(m[0])}</h3><span>${g?`${kind} · ${esc(g[0])} · ${esc(g[1])}`:`${kind} · Phase ${m[3]} · ${ph[2]}`}</span></div><button class="xbtn" id="fdX" aria-label="Fermer">×</button></div><div class="mb">
 <dl><dt>${(film||court)?(fut?'Sortie prévue':'Sortie'):(fut?'Diffusion prévue':'Première diffusion')}</dt><dd>${fmt(m[1])} (${PAYS[m[0]]||'États-Unis'})</dd><dt>${film||m[2]==='T'?'Réalisation':court||m[2]==='X'||m[2]==='M'?'Auteurs':'Création'}</dt><dd>${esc(f[1]||'Non renseigné')}</dd><dt>Univers</dt><dd>${uHTML(u,h||(t&&u!=='199999')?wName(u):uName(u))}${u==='199999'?' (MCU)':''}</dd>${(d?.inf||[]).map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}${m[4]?`<dt>À noter</dt><dd>${esc(m[4])}</dd>`:''}</dl>
 ${film||XD.serie?'':pending()}
 <h4>Synopsis ${f[6]?bh(f[6]):''}</h4><p>${esc(f[2])}</p>
 ${sec('Ce qui se passe (avec révélations)',paras(d?.txt))}
 <h4>Chronologie</h4>
 ${chrono}
 <h4>Relations entre les personnages</h4>${f[3].length||film?fGraph(f,'f','',m[0]):'<p class="small">Pas de personnage récurrent à relier.</p>'}
 ${sec('Aussi à l\'écran',chips(f[7]))}
 ${sec('Ça chauffe : l’affrontement en diagramme',conflLinks(CONFL.filter(x=>x[8]===m[0])))}
 <h4>Lieux, univers et dimensions</h4>${fMap(i)}
 ${h?linked('Films hors MCU liés',share(HF,2))+linked('Films du MCU liés',share(FL_,2)):linked('Films liés',share(FL_,film?2:1))}
 ${linked('Séries et spéciaux liés',share(SR_,film?2:1))}
 ${h?'':linked('Films hors MCU liés',share(HF,film?2:1))}
 ${linked('Autres séries et courts métrages liés',share(TV,film?2:1))}
 ${linked('Animations liées',share(TVA,film?2:1))}
 ${sec('Le saviez-vous ?',text(d?.fait))}
 <p class="links small"><a href="https://fr.wikipedia.org/w/index.php?search=${encodeURIComponent(m[0]+(film?' film':' série')+' Marvel')}">Wikipédia (non officiel)</a>${h?'':`<a href="https://www.marvel.com/${film?'movies':'tv-shows'}">Marvel.com (officiel)</a>`}</p></div>`;
 $('#fdX').onclick=closeF;
 imagesSVG($('#fdC'));if(dlg.open)dlg.close();showSheet(fdlg);
 const on=$('#fdC .fchip.on');on&&on.scrollIntoView({block:'nearest',inline:'center'});const gs=$('#fdC .fgraph');if(gs){const sc=gs.parentElement;sc.scrollLeft=(sc.scrollWidth-sc.clientWidth)/2}fdlg.scrollTop=0;(isA(i)?aInfo:t?tInfo:h?hInfo:mInfo)(i)}
const fHome=()=>{const s=location.hash.slice(3);return HF.some(i=>fSlug(i)===s)?'#sony-fox':TVA.some(i=>fSlug(i)===s)?'#series-animees':TV.some(i=>fSlug(i)===s)?'#series':'#mcu'};
function closeF(){quit(fdlg,fHome())}
fdlg.addEventListener('click',e=>{if(e.target===fdlg)closeF()});
fdlg.addEventListener('cancel',e=>{e.preventDefault();stepBack(fdlg,fHome())});

/* ---------- HORS MCU : SONY ET FOX ---------- */
const hfAll=[...HF].sort(byDate),hgKeys=Object.keys(HGR).filter(k=>horsOf(k).length);
const hSpan=l=>{const a=OE[l[0]][1].slice(0,4),b=OE[l[l.length-1]][1].slice(0,4);return a===b?a:a+'–'+b};
$('#hfPhases').innerHTML=hgKeys.map(k=>{const [nom,studio,col]=HGR[k],l=horsOf(k);return `<a class="ph" href="#x-franchise-${k}" style="background:${col}"><b>${esc(nom)}</b>${esc(studio)} · ${hSpan(l)}<br>${l.length} films</a>`}).join('');
const hInfo=oeuvres({box:'hf',btn:'h',idx:hfAll,y0:+OE[hfAll[0]][1].slice(0,4),y1:2028,lanes:['Fox','Sony','Autres studios','Animation'],
 lane:i=>{const s=HGR[OE[i][3]][1];return OE[i][2]==='A'?3:s==='Fox'?0:s.startsWith('Sony')?1:2},color:i=>HGR[OE[i][3]][2],tag:i=>[HGR[OE[i][3]][3],HGR[OE[i][3]][2]],
 meta:i=>[`${OE[i][2]==='A'?'Animation':'Film'} · ${fmt(OE[i][1])}`],first:hfAll[hfAll.length-1],
 detail:i=>{const m=OE[i],f=FILMS[m[0]],[nom,studio,col]=HGR[m[3]],fut=iso(m[1])>today;return `<h3>${esc(m[0])} ${f[6]?bh(f[6]):''} ${fut&&!f[6]?bh('Œuvre pas encore sortie.'):''}</h3><span class="tag" style="background:${col};color:#fff">${esc(nom)}</span><span class="tag">${esc(studio)}</span><span class="tag">${sortie(m)}</span><p>${esc(f[2])}</p>${fiche(m,'du film')}`},
 /* Les univers Sony et Fox n'ont pas de chronologie commune : un ordre par univers */
 story:()=>[...new Set(hfAll.map(fUniv))].map((u,n)=>[`${n?'':`<p class="small">Les films hors MCU se passent dans des univers distincts : l'ordre de l'histoire est donné univers par univers ${bh("Cet ordre est approximatif : beaucoup de films ne sont pas datés et suivent alors l'ordre de sortie.")}</p>`}<h3 class="uh">${uHTML(u,wName(u))}</h3>`,inStory(hfAll.filter(i=>fUniv(i)===u)).map(i=>[i,FILMS[OE[i][0]][0]])])});

/* ---------- AUTRES SÉRIES ET COURTS MÉTRAGES ---------- */
const tvAll=[...TV].sort(byDate),tgKeys=Object.keys(TGR).filter(k=>tvOf(k).length).sort((a,b)=>byDate(tvOf(a)[0],tvOf(b)[0]));
const taAll=[...TVA].sort(byDate),taKeys=tgKeys.filter(k=>isA(tvOf(k)[0])),tlKeys=tgKeys.filter(k=>!isA(tvOf(k)[0]));
/* « 7 saisons, 1 websérie » : chaque format est compté à part */
const tvCount=l=>OE[l[0]][3]==='sss'?'29 sketchs':OE[l[0]][3]==='pryde'?'1 pilote':Object.entries({A:['saison','saisons'],S:['saison','saisons'],T:['téléfilm','téléfilms'],C:['court métrage','courts métrages'],X:['épisode spécial','épisodes spéciaux'],W:['websérie','webséries'],M:['motion comic','motion comics']}).map(([f,[un,des]])=>{const n=l.filter(i=>OE[i][2]===f).length;return n?`${n} ${n>1?des:un}`:''}).filter(Boolean).join(', ');
const tvCards=keys=>keys.map(k=>{const [nom,diff,col]=TGR[k],l=tvOf(k);return `<a class="ph" href="#x-franchise-${k}" style="background:${col}"><b>${esc(nom)}</b>${esc(diff)} · ${hSpan(l)}<br>${tvCount(l)}</a>`}).join('');
/* Carte de détail d'une série, filmée ou animée */
const tvDetail=i=>{const m=OE[i],f=FILMS[m[0]],[nom,diff,col]=TGR[m[3]];return `<h3>${esc(m[0])}</h3><span class="tag" style="background:${col};color:#fff">${esc(nom)}</span><span class="tag">${esc(diff)}</span><span class="tag">${sortie(m)}</span><p>${esc(f[2])}</p>${fiche(m,'détaillée')}`};
$('#tvPhases').innerHTML=tvCards(tlKeys);
const tInfo=oeuvres({box:'tv',btn:'n',idx:tvAll,y0:+OE[tvAll[0]][1].slice(0,4),y1:+OE[tvAll[tvAll.length-1]][1].slice(0,4)+1,lanes:['Netflix','ABC','Hulu, FX, MGM+ et autres','Courts métrages','Avant 2013'],
 lane:i=>OE[i][2]==='C'?3:OE[i][1]<'2013'?4:({Netflix:0,ABC:1})[TGR[OE[i][3]][1]]??2,color:i=>TGR[OE[i][3]][2],tag:i=>[TGR[OE[i][3]][3],TGR[OE[i][3]][2]],
 meta:i=>[`${KL[OE[i][2]]} · ${fmt(OE[i][1])}`],first:tvAll[tvAll.length-1],
 detail:tvDetail,
 /* marvel.com ne place que les séries Netflix et les courts métrages : les autres suivent à part, et chaque univers a son bloc */
 story:()=>{const rang=i=>MSTORY.indexOf(OE[i][0]),lignes=l=>l.map(i=>[i,FILMS[OE[i][0]][0]]),hors=tvAll.filter(i=>rang(i)<0);
  return [[`<p class="small">Ordre de l'histoire publié par marvel.com, au sein du MCU ${bh('Ces séries et courts métrages ne sont pas datés avec précision : leur place vient de la chronologie de marvel.com.')}</p>`,lignes(tvAll.filter(i=>rang(i)>=0).sort((a,b)=>rang(a)-rang(b)))],
   [`<h3 class="uh">Hors de la chronologie de marvel.com</h3><p class="small">marvel.com ne place pas ces œuvres : elles sont données dans l'ordre de diffusion. Pour les séries, leur lien avec les films est débattu.</p>`,lignes(hors.filter(i=>fUniv(i)==='199999'))],
   ...[...new Set(hors.map(fUniv))].filter(u=>u!=='199999').map(u=>[`<h3 class="uh">${uHTML(u,wName(u))}</h3>`,lignes(hors.filter(i=>fUniv(i)===u))])]}});

/* ---------- SÉRIES ANIMÉES ---------- */
$('#animPhases').innerHTML=tvCards(taKeys);
const aInfo=oeuvres({box:'anim',btn:'a',idx:taAll,y0:+OE[taAll[0]][1].slice(0,4),y1:+OE[taAll[taAll.length-1]][1].slice(0,4)+1,lanes:['ABC','NBC','Fox Kids','Syndication et UPN','Disney','Autres chaînes','Japon','Courts, spéciaux et webséries','Motion comics'],
 lane:i=>{if(OE[i][2]==='M')return 8;if(OE[i][2]!=='A')return 7;const d=TGR[OE[i][3]][1];return /^Disney/.test(d)?4:/^(Animax|TV Tokyo|Dlife)$/.test(d)?6:({ABC:0,NBC:1,'Fox Kids':2,Syndication:3,UPN:3})[d]??5},color:i=>TGR[OE[i][3]][2],tag:i=>[TGR[OE[i][3]][3],TGR[OE[i][3]][2]],
 meta:i=>[`${OE[i][2]==='A'?'':KL[OE[i][2]]+' · '}${esc(TGR[OE[i][3]][1])} · ${fmt(OE[i][1])}`],first:taAll[taAll.length-1],detail:tvDetail,
 /* Les univers animés n'ont pas de chronologie commune : un bloc par univers */
 story:()=>[...new Set(taAll.map(fUniv))].map((u,n)=>[`${n?'':`<p class="small">Chaque univers animé a sa propre histoire : les œuvres sont réunies par univers, dans l'ordre de diffusion.</p>`}<h3 class="uh">${uHTML(u,wName(u))}</h3>`,taAll.filter(i=>fUniv(i)===u).map(i=>[i,''])])});

/* ---------- GLOSSAIRE / SOURCES ---------- */
$('#glGrid').innerHTML=GLOSS.map(g=>`<div class="card" id="g-${slug(g[0])}" tabindex="-1" style="background:var(--bg)"><h3 style="font-size:20px">${esc(g[0])}</h3><p style="margin:0">${esc(g[1])}</p></div>`).join('');
$('#srcList').innerHTML=SRC.map(s=>`<li><a href="${esc(s[1])}">${esc(s[0])}</a><span class="off ${s[2]?'':'unoff'}">${s[2]?'officiel':'non officiel'}</span></li>`).join('');

/* ---------- PERSONNAGES ---------- */
const TN={H:'Héros',V:'Vilain',A:'Ambigu',C:'Entité cosmique'},TC={H:'#1d5bd0',V:'#e62429',A:'#0b8a7c',C:'#6a3fc9'};
const ini=n=>n.replace(/\(.*?\)/g,'').split(/[\s\/-]+/).filter(w=>w&&!/^(le|la|les|l'|de|du|des)$/i.test(w)).slice(0,2).map(w=>w.replace(/^l'/i,'')[0]).join('').toUpperCase();
/* Portrait distant (champ "i") posé sur l'icône, qui reste visible si l'image ne charge pas.
   "ix" : position horizontale du cadrage, en %, quand le sujet d'une image large n'est pas au centre */
const cadre=x=>x==null?'':` style="object-position:${+x}% 15%"`;
/* Quelle image d'un personnage selon le sujet. Les libellés de « il » et « v » (chars.json) sont rangés par univers (6e élément de FILMS), et par titre pour les
   exceptions, du plus juste au moins juste. « Nom>libellé » ne vaut que pour ce personnage ; dans une liste imbriquée, l'ordre de chars.json décide */
const IMG_MCU=["Film · MCU","Série · MCU","Animation · What If…?","Série · Loki (MCU)","Film · Les 4 Fantastiques : Premiers pas","Film · Terre-838 (MCU)","Film · Deadpool & Wolverine","Deadpool>Film · Deadpool 2 (Fox)","Film · X-Men (Fox)","Film · X-Men (Fox), chronologie réécrite",["Film · Spider-Man de Sam Raimi","Film · The Amazing Spider-Man"],"Film · Blade (New Line)"];
const IMG_U={
 "828":["Film · Les 4 Fantastiques : Premiers pas","Film · Les 4 Fantastiques (2005)"],
 "10005":["Film · X-Men (Fox), chronologie réécrite","Film · X-Men (Fox)","Film · Deadpool 2 (Fox)"],
 "600001":["Film · Captain America (1944)"],
 "697064":["Film · Captain America (1990)"],
 "600043":["Film · Captain America (1979)"],
 "58470":["Film · Howard the Duck"],
 "58627":["Film · Punisher (1989)"],
 "58732":["Film · The Punisher (2004)"],
 "47281":["Film · Punisher : Zone de guerre"],
 "26320":["Film · Blade (New Line)"],
 "raimi":["Film · Spider-Man de Sam Raimi"],
 "webb":["Film · The Amazing Spider-Man"],
 "ssu":["Film · Univers Sony de Venom","Film · MCU"],
 "sv":["Animation · Spider-Verse"],
 "dfox":["Film · Daredevil (Fox)"],
 "400083":["Film · Hulk (2003)"],
 "58460":["Film · Man-Thing"],
 "ffox":["Film · Les 4 Fantastiques (2005)"],
 "ff2015":["Film · Les 4 Fantastiques (2015)"],
 "grfilms":["Film · Ghost Rider (Sony)"],
 "730911":["Série · The Amazing Spider-Man"],
 "400005":["Série · L'Incroyable Hulk","Film · Téléfilm Hulk"],
 "96173":["Film · Docteur Strange (1978)"],
 "635972":["Film · Power Pack (1991)"],
 "700029":["Film · Generation X"],
 "5724":["Film · Nick Fury (1998)"],
 "16828":["Film · Team Thor","Film · MCU"],
 "17040":["Série · Legion"],
 "17372":["Série · The Gifted"],
 "helstrom":["Série · Helstrom"],
 "62533":["Série · Spider-Noir"],
 "800801":["Animation · Dracula : Sovereign of the Damned","Animation · Frankenstein : Legend of Terror"],
 "3488":["Animation · Les Vengeurs Ultimate 2"],
 "199673":["Animation · The Invincible Iron Man"],
 "10022":["Animation · Planète Hulk"],
 "101001":["Animation · Iron Man : L’Attaque des technovores","Animation · Marvel Anime : X-Men"],
 "heroes":["Animation · Iron Man et Hulk : Heroes United"],
 "frost":["Animation · Frost Fight!"],
 "14123":["Animation · Les Nouveaux Héros"],
 "18878":["Animation · Marvel Rising"],
 "600026":["Animation · The Marvel Super Heroes"],
 "700089":["Animation · Les 4 Fantastiques (1967)"],
 "78909":["Animation · Les 4 Fantastiques (1978)"],
 "8107":["Animation · Spider-Man et ses amis (1981)","Animation · Spider-Man (1981)"],
 "x97":["Animation · X-Men, la série animée","Animation · Spider-Man (1994)","Animation · Séries animées des années 1990","Animation · X-Men '97"],
 "Univers de X-Men '97":["Animation · X-Men '97","Animation · X-Men, la série animée","Animation · Séries animées des années 1990"],
 "534834":["Animation · Série animée des années 1990","Animation · Iron Man (1994)","Animation · Hulk (1996)"],
 "634962":["Animation · Silver Surfer (1998)"],
 "11052":["Animation · X-Men : Evolution"],
 "135263":["Animation · Les 4 Fantastiques (2006)"],
 "26496":["Animation · Spectacular Spider-Man"],
 "904913":["Animation · Iron Man : Armored Adventures"],
 "8096":["Animation · Avengers : L’Équipe des super-héros","Animation · Thor : Légendes d’Asgard","Animation · Wolverine et les X-Men"],
 "12041":["Animation · Ultimate Spider-Man","Animation · Avengers Assemble","Animation · Hulk : Le Royaume des cauchemars"],
 "17628":["Animation · Spider-Man (2017)","Animation · Guardians of the Galaxy (2015)"],
 "21127":["Animation · Black Panther (2010)","Animation · Marvel Knights Animation"],
 "1226":["Animation · Hit-Monkey"],
 "22145":["Animation · Midnight Suns"],
 "13122":["Animation · LEGO Marvel"],
 "21642":["Animation · Spidey et ses amis extraordinaires"],
 "Univers alternatif":[]};
const IMG_T={
 "X-Men":["Film · X-Men (Fox)","Film · X-Men (Fox), chronologie réécrite"],
 "X-Men 2":["Film · X-Men (Fox)","Film · X-Men (Fox), chronologie réécrite"],
 "X-Men : L'Affrontement final":["Film · X-Men (Fox)","Film · X-Men (Fox), chronologie réécrite"],
 "X-Men Origins: Wolverine":["Film · X-Men (Fox)","Film · X-Men (Fox), chronologie réécrite"],
 "Wolverine : Le Combat de l'Immortel":["Film · X-Men (Fox)","Film · X-Men (Fox), chronologie réécrite"],
 "Logan":["Film · Logan (Fox)","Film · X-Men (Fox), chronologie réécrite","Film · X-Men (Fox)"],
 "Deadpool":["Film · Deadpool (Fox)","Film · Deadpool 2 (Fox)","Film · X-Men (Fox), chronologie réécrite"],
 "Deadpool 2":["Film · Deadpool 2 (Fox)","Film · X-Men (Fox), chronologie réécrite","Film · X-Men (Fox)"],
 "No Good Deed":["Film · Deadpool 2 (Fox)"],
 "Blade, la série":[],
 "Deadpool & Wolverine":["Film · Deadpool & Wolverine","Film · MCU","Deadpool>Film · Deadpool 2 (Fox)","Film · X-Men (Fox)","Film · X-Men (Fox), chronologie réécrite"],
 "Doctor Strange in the Multiverse of Madness":["Film · MCU","Film · Terre-838 (MCU)"],
 "Wolverine et les X-Men":["Animation · Wolverine et les X-Men"],
 "Thor : Légendes d’Asgard":["Animation · Thor : Légendes d’Asgard"],
 "Hulk : Le Royaume des cauchemars":["Animation · Hulk : Le Royaume des cauchemars","Animation · Ultimate Spider-Man"]};
const vues=c=>c.v?[[c.il,c.i],...c.v]:[],distrib=t=>[...(FILMS[t]?.[3]||[]),...(FILMS[t]?.[7]||[])];
/* L'image d'une œuvre précise ; rien si le personnage n'y a pas la sienne */
function vueDans(c,t){const m=OE.find(x=>x[0]===t),u=FILMS[t]?.[5]||'199999';if(!m)return;
 let L=IMG_T[t]||IMG_U[u]||(MCU.includes(m)||u==='199999'?IMG_MCU:[]);if(L===IMG_MCU&&m[2]==='S')L=[L[1],L[0],...L.slice(2)];
 for(const x of L){const [n,l]=typeof x==='string'&&x.includes('>')?x.split('>'):[c.n,x],r=n===c.n&&vues(c).find(v=>Array.isArray(l)?l.includes(v[0]):v[0]===l);if(r)return r}}
/* Sujet général : l'image de l'apparition la plus récente parmi les œuvres sorties ; un dessin animé ne passe jamais devant un acteur.
   Les distributions des séries animées sont incomplètes : un dessin est daté par la dernière série ou le dernier film de son univers */
let parDate;const recentes=new Map(),dateDessin=l=>Object.entries(IMG_U).filter(([,L])=>L.includes(l)).map(([u])=>parDate.find(([,,m])=>m[2]==='A'&&FILMS[m[0]][5]===u)?.[2][1]||'').sort()[0]||'';
function vueRecente(c){if(!c.v)return[c.il||'',c.i];if(!recentes.has(c.n)){const j=new Date().toISOString().slice(0,10);parDate??=OE.filter(m=>m[1]<=j&&FILMS[m[0]]).sort((a,b)=>a[1]<b[1]?1:-1).map(m=>[m[0],new Set(distrib(m[0])),m]);
  const dessin=v=>v[0].startsWith('Animation');let r;
  if(dessin([c.il]))r=vues(c).filter(dessin).map(v=>[v,dateDessin(v[0])]).sort((a,b)=>b[1]>a[1]?1:b[1]<a[1]?-1:0)[0][0];
  else for(const [t,d] of parDate){const v=d.has(c.n)&&vueDans(c,t);if(v&&!dessin(v)){r=v;break}}
  recentes.set(c.n,r||[c.il,c.i])}return recentes.get(c.n)}
/* « t » : titre d'une œuvre, 'comics' pour une histoire des comics, rien pour un sujet général. Sans image de l'œuvre, celle des comics plutôt que celle d'un autre acteur */
const vue=(c,t)=>{if(!c.v||!t)return vueRecente(c);return(t!=='comics'&&vueDans(c,t))||vues(c).find(v=>v[0]==='Comics')||vueRecente(c)};
/* Le personnage avec l'image du sujet ; le cadrage « ix » ne vaut que pour l'image « i » */
const enVue=(c,t)=>{const u=vue(c,t)[1];return u===c.i?c:{...c,i:u,ix:undefined}};
/* Représentations d'un personnage qui en a plusieurs : celle de l'icône (la plus récente), puis les autres, comics en dernier */
const reps=c=>c.v?`<h4>Ses représentations</h4><ul class="reps">${[vue(c),...vues(c).filter(v=>v[1]!==vue(c)[1])].map(([l,u])=>`<li><figure><span class="pt-img" style="--c:${TC[c.t]}">${hex(c)}<img src="${esc(u)}" alt="${esc(nomL(c))} : ${esc(l)}" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-pt></span><figcaption>${esc(l)}</figcaption></figure></li>`).join('')}</ul>`:'';
const emb=(c0,t)=>{const c=enVue(c0,t);return c.i?`<span class="em pt-img" style="--c:${TC[c.t]}">${hex(c)}<img src="${esc(c.i)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-pt${cadre(c.ix)}></span>`:hex(c)};
const hex=c=>{const col=TC[c.t];return `<svg class="em" viewBox="0 0 52 52" aria-hidden="true"><polygon points="26,2 48,14 48,38 26,50 4,38 4,14" fill="${col}"/><polygon points="26,8 42,17 42,35 26,44 10,35 10,17" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2"/><text x="26" y="33" text-anchor="middle" style="font:400 18px Anton,sans-serif;fill:#fff">${esc(ini(nomC(c)))}</text></svg>`};
const parPage=()=>matchMedia('(max-width:639px)').matches?20:60;
let shown=parPage(),FL=[];
const uName=u=>/^\d/.test(u)?'Terre-'+u:(VERSES.find(v=>v.id===u)?.n||u);
function filt(){const q=$('#q').value.trim().toLowerCase(),t=$('#fT').value,g=$('#fG').value,u=$('#fU').value,d=$('#fD').value,s=$('#fS').value;
 FL=CH.filter(c=>(!t||c.t===t)&&(!g||c.g.includes(g))&&(!u||c.u===u)&&(!d||Math.floor(c.y/10)*10==d)&&(!q||(c.n+' '+(c.fr||'')+' '+(c.vo||'')+' '+c.r+' '+c.p+' '+c.o+' '+c.c).toLowerCase().includes(q)));
 FL.sort(s==='y'?(a,b)=>a.y-b.y||parNom(a,b):parNom);drawC()}
function drawC(){$('#cCount').textContent=`${FL.length} fiche${FL.length>1?'s':''} sur ${CH.length}`;$('#cGrid').innerHTML=FL.slice(0,shown).map(c=>`<button class="pc" data-s="${c.s}">${emb(c)}<span><b>${esc(nomL(c))}</b><span>${TN[c.t]} · ${c.y} · ${esc(uName(c.u))}</span></span></button>`).join('');$('#more').hidden=FL.length<=shown}
['q','fT','fG','fU','fD','fS'].forEach(id=>$('#'+id).addEventListener('input',()=>{shown=parPage();filt()}));
$('#more').onclick=()=>{shown+=parPage();drawC()};
$('#cGrid').onclick=e=>{const b=e.target.closest('.pc');if(b)location.hash='p-'+b.dataset.s};
const dlg=$('#dlg');
const scrF=t=>{if(!t)return 'Pas encore adapté en live ou non renseigné';t=t.replace('What If...?','What If…?');
 /* « Daredevil (Netflix, …) » mène à la première saison de la série, pas au film de la Fox.
    Un nom de série qui porte déjà son année (« Iron Man (1994) ») se suffit */
 const tg=Object.values(TGR).find(([nom,diff])=>t.startsWith(`${nom} (${diff}`)||/\(\d{4}\)$/.test(nom)&&t.startsWith(nom));
 if(tg){const [nom]=tg;return `<a href="#f-${slug(FILMS[nom+', saison 1']?nom+', saison 1':nom)}">${esc(nom)}</a>${esc(t.slice(nom.length))}`}
 const k=Object.keys(FILMS).filter(n=>t===n||t.startsWith(n+' (')&&(!HORS.some(x=>x[0]===n)||/^ \((Sony|Fox|New Line|Universal|Lionsgate|Republic|New World|21st Century|Toei|Marvel Animation|Disney)/.test(t.slice(n.length)))).sort((a,b)=>b.length-a.length)[0];return k?`<a href="#f-${slug(k)}">${esc(k)}</a>${esc(t.slice(k.length))}`:esc(t)};
/* ----- Briques communes à toutes les fiches ----- */
const charBy=n=>CH.find(c=>c.n===n);
/* Autre nom d'un personnage qui a une fiche : le libellé reste tel qu'il est écrit et y mène.
   N'ajouter que des noms qui désignent la même personne (pas Vanessa Fisk pour la Vanessa de Deadpool) */
const ALIAS={
'Alexeï Chostakov, le Gardien rouge':'Red Guardian',
'« Battling » Jack Murdock':'Jack Murdock',
'Ben Parker':'Oncle Ben',
'Brielle Brooks':'Bloodline (Brielle Brooks)',
'Bruce Banner':'Hulk',
'Black Bolt':'Flèche noire',
'Crâne Rouge':'Crâne rouge',
'Doctor Octopus':'Docteur Octopus',
'Ego':'Ego, la planète vivante',
'Femme invisible':'La Femme invisible',
'Ghost':'Le Fantôme (Ghost)',
'Grim Reaper':'Le Faucheur',
'Gorr':'Gorr, le Massacreur de dieux',
'Hank Pym':'Ant-Man (Hank Pym)',
'High Evolutionary':'Le Maître de l\'Évolution',
'Homme-taupe':'L\'Homme-taupe',
'Iron Monger':'Obadiah Stane',
'Janet van Dyne':'La Guêpe',
'Klaw':'Ulysses Klaue',
'Lézard':'Le Lézard',
'Liz':'Liz Toomes',
'Liz Allan':'Liz Toomes',
'Mister Fantastique':'Mr Fantastique',
'Mordo':'Baron Mordo',
'Nate Grey':'X-Man (Nate Grey)',
'Pepper Potts':'Pepper Potts / Rescue',
'Ronan':'Ronan l\'Accusateur',
'Yellowjacket':'Yellowjacket (Darren Cross)'};
const sansNote=label=>{const m=label.match(/^(.*?)\s*\(([^()]*)\)$/);return m?[m[1],m[2]]:[label,'']};
/* « Nom (précision) » : on cherche d'abord le nom complet, puis sans la précision */
function resolve(label){for(const [nom,note] of [[label,''],sansNote(label)]){const c=charBy(nom)||charBy(ALIAS[nom]);if(c)return{c,note,nom:ALIAS[nom]?nom:c.n}}
 return{c:undefined,note:'',nom:label}}
const TEAM_ALIAS={'Les Avengers':'AV','Avengers':'AV','Les X-Men':'XM','Les 4 Fantastiques':'FF','Les Défenseurs':'DF','Les Éternels':'ET','Le Club des Damnés':'HC','Les Thunderbolts':'TB'};
/* Peuples cités au pluriel : ils mènent à leur fiche d'espèce */
const SPECIES_ALIAS={'Les Badoon':'badoon','Les Célestes':'celestes','Les Déviants':'deviants','Les Shi\'ar':'shi-ar','Les Skrulls':'skrulls'};
const pastille=(href,nom,note)=>`<span><a class="chip" href="${href}">${esc(nom)}</a>${note?` <span class="small">(${esc(note)})</span>`:''}</span>`;
/* Un libellé qui n'est qu'une forme du nom prend le nom complet ; « Bruce Banner » reste tel quel */
const cleNom=s=>slug(s.replace(/^(le |la |les |l'|the )/i,''));
function ref(label){const {c,note,nom}=resolve(label);if(c)return pastille('#p-'+c.s,[c.n,c.fr,c.vo].some(x=>x&&cleNom(x)===cleNom(nom))?nomL(c):nom,note);
 const [n,p]=sansNote(label),t=TEAM_ALIAS[n]||Object.keys(TEAMS).find(k=>TEAMS[k][0]===n);
 if(t)return pastille('#x-team-'+t,n,p);
 return SPECIES_ALIAS[n]?pastille('#x-species-'+SPECIES_ALIAS[n],n,p):`<span class="chip nl">${esc(label)}</span>`}
const chips=l=>l&&l.length?`<div class="xchips">${l.map(ref).join('')}</div>`:'';
const links=l=>l.length?`<div class="xchips">${l.map(([h,n,sub])=>`<a class="chip" href="${h}">${esc(n)}${sub?` <span class="small">${esc(sub)}</span>`:''}</a>`).join('')}</div>`:'';
const sec=(t,h)=>h?`<h4>${t}</h4>${h}`:'';
const paras=a=>(a||[]).map(p=>`<p>${esc(p)}</p>`).join('');
const facts=a=>a&&a.length?`<dl>${a.map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`:'';
const bullets=a=>a&&a.length?`<ul class="xl">${a.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'';
const text=t=>t?`<p>${esc(t)}</p>`:'';
/* Signes et objets emblématiques : [nom, explication, fiche liée facultative] */
const marks=a=>a&&a.length?`<ul class="xl">${a.map(([k,v,h])=>`<li><b>${h?`<a href="${esc(h)}">${esc(k)}</a>`:esc(k)}</b> : ${esc(v)}</li>`).join('')}</ul>`:'';
const attente=err=>`<p class="small">${err?esc(err):'Chargement des détails…'}</p>`,pending=()=>XD.team&&!xErr?'':attente(xErr);
function rich(d,title){if(!d)return pending();return sec(title||'Présentation',paras(d.txt))+sec('En bref',facts(d.inf))+sec('Personnages',chips(d.pers))+sec('Adversaires',chips(d.enn))+sec('Histoires marquantes',bullets(d.his))+sec("À l'écran",text(d.ecr))+sec('Le saviez-vous ?',text(d.fait))}
const charLinks=l=>links(l.map(c=>['#p-'+c.s,nomL(c)]));
const filmLinks=l=>links(l.map(i=>['#f-'+fSlug(i),OE[i][0],isH(i)||isT(i)?OE[i][1].slice(0,4):FILMS[OE[i][0]][0]]));
const histLinks=l=>links(l.map(h=>['#x-hist-'+slug(h[0]+' '+h[1]),h[1],String(h[0])]));
const sagaLinks=l=>links(l.map(x=>['#x-saga-'+slug(x[0]+' '+x[1]),x[1],String(x[0])]));
const conflLinks=l=>links(l.map(x=>['#x-conflit-'+x[0],x[2],String(x[1])]));
const dansConfl=x=>x[9].flatMap(([,l])=>l);
const cast=i=>{const f=FILMS[OE[i][0]];return f?[...f[3],...(f[7]||[])]:[]};
const around=(list,i,href,name)=>`<div class="row" style="margin-top:22px">${i>0?`<a class="chip" href="${href(list[i-1])}">← ${esc(name(list[i-1]))}</a>`:''}${i<list.length-1?`<a class="chip" href="${href(list[i+1])}">${esc(name(list[i+1]))} →</a>`:''}</div>`;
const headHTML=(id,title,sub,bg,before)=>{const fg=fgOn(bg);return `<div class="mh" style="background:${bg};color:${fg}">${canBack?'<button class="bkb" type="button" aria-label="Fiche précédente">←</button>':''}${before||''}<div><h3 id="${id}">${esc(title)}</h3><span>${sub}</span></div><button class="xbtn" type="button" aria-label="Fermer">×</button></div>`};

/* ----- Personnages ----- */
/* Relations issues des diagrammes de films, réunies par partenaire */
function filmRel(n){const R=new Map();W_.filter(i=>!isAlt(i)).forEach(i=>{const f=FILMS[OE[i][0]];if(!f)return;const k=f[3].indexOf(n);if(k<0)return;f[4].split(' ').forEach(e=>{const m=e.match(/^(\d+)-(\d+)([AEFLM])$/);if(!m)return;const o=+m[1]===k?+m[2]:+m[2]===k?+m[1]:-1;if(o<0)return;const p=f[3][o];if(!R.has(p))R.set(p,new Set());R.get(p).add(m[3])})});return R}
/* Alliés et ennemis : ceux de la fiche, plus les fiches qui citent ce personnage */
function relations(n){const b=BIO[n]||{},known=new Set([...(b.all||[]),...(b.enn||[]),...(b.fam||[])].map(x=>resolve(x).c?.n||x));
 const cited=key=>CH.filter(c=>c.n!==n&&!known.has(c.n)&&(BIO[c.n]?.[key]||[]).some(x=>resolve(x).c?.n===n)).map(c=>c.n);
 const a=cited('all'),e=cited('enn').filter(x=>!a.includes(x));return{all:[...(b.all||[]),...a],enn:[...(b.enn||[]),...e],fam:b.fam||[]}}
/* Fiches fusionnées : leur ancienne adresse ouvre toujours quelque chose */
const ANCIENNES={'grim-reaper':'le-faucheur','joe-mcgillicuddy':'ezekiel-stane'};
function openC(s){const c=CH.find(x=>x.s===(ANCIENNES[s]||s));if(!c)return;const q=encodeURIComponent((c.r&&!/inconnu|\(/i.test(c.r)?c.r:c.n.replace(/\(.*?\)/g,'')).trim());
 const b=BIO[c.n]||{},r=relations(c.n),films=FL_.filter(i=>cast(i).includes(c.n)),series=SR_.filter(i=>cast(i).includes(c.n)),hf=HF.filter(i=>cast(i).includes(c.n)).sort(byDate),tv=TV.filter(i=>cast(i).includes(c.n)).sort(byDate),tva=TVA.filter(i=>cast(i).includes(c.n)).sort(byDate),fr=[...filmRel(c.n)];
 const lvl=COSMO[c.l??COSMO.length-1],sp=SPCH.map((x,i)=>x.f.includes(c.n)?i:-1).filter(i=>i>=0);
 const inS=SAGAS.filter(x=>XD.saga?.[slug(x[0]+' '+x[1])]?.pers?.some(p=>resolve(p).c===c)),inH=HIST.filter(x=>XD.hist?.[slug(x[0]+' '+x[1])]?.pers?.some(p=>resolve(p).c===c));
 $('#dlgC').innerHTML=headHTML('dlgT',nomL(c),esc(c.r),'#e62429',emb(c))+`<div class="mb">
 <dl><dt>Type</dt><dd>${TN[c.t]}</dd>${b.ali?`<dt>Aussi appelé</dt><dd>${b.ali.map(esc).join(', ')}</dd>`:''}<dt>Univers</dt><dd>${c.u.split(' → ').map(u=>uHTML(u,uName(u))).join(' → ')}${c.u==='616'?' (principal)':''}</dd><dt>1re apparition</dt><dd>${esc(premiere(c))} ${/vérifier/.test(c.a)?bh('Numéro de première apparition à confirmer.'):''}</dd><dt>Créateurs</dt><dd>${esc(c.c||'Non renseigné ici')}</dd>${lvl?`<dt>Niveau cosmique</dt><dd><a href="#x-cosmo-${slug(lvl[0])}">${esc(lvl[0])}</a></dd>`:''}${sp.length?`<dt>Espèce</dt><dd>${sp.map(i=>`<a href="#x-species-${slug(SPEC[i][0])}">${esc(SPEC[i][0])}</a>`).join(', ')}</dd>`:''}<dt>Équipes</dt><dd>${c.g.length?c.g.map(g=>`<a href="#x-team-${g}">${esc(TEAMS[g][0])}</a>`).join(', '):'—'}</dd></dl>
 ${reps(c)}
 <h4>Biographie</h4><p>${esc(c.o)} ${c.b?bh(c.b):''}</p>${paras(b.bio)}${BIO[c.n]?'':attente(bErr)}
 <h4>Pouvoirs et capacités</h4><p>${esc(c.p)}</p>${text(b.pou)}${b.fai?`<p><b>Points faibles :</b> ${esc(b.fai)}</p>`:''}
 ${sec('Signes et objets emblématiques',marks(b.sig))}
 ${sec('Alliés',chips(r.all))}${sec('Ennemis',chips(r.enn))}${sec('Famille et proches',chips(r.fam))}
 ${sec('Histoires marquantes',bullets(b.his))}
 <h4>À l'écran</h4>${c.m||!b.ecr?`<p>${scrF(c.m)}</p>`:''}${text(b.ecr)}
 ${sec(`Films du MCU avec sa fiche (${films.length})`,films.length?filmLinks(films):'')}
 ${sec(`Séries et spéciaux avec sa fiche (${series.length})`,series.length?filmLinks(series):'')}
 ${sec(`Autres séries et courts métrages avec sa fiche (${tv.length})`,tv.length?filmLinks(tv):'')}
 ${sec(`Séries et courts animés avec sa fiche (${tva.length})`,tva.length?filmLinks(tva):'')}
 ${sec(`Films hors MCU avec sa fiche (${hf.length})`,hf.length?filmLinks(hf):'')}
 ${sec('Relations dans les films et séries',fr.length?`<ul class="xl">${fr.map(([p,t])=>{const o=charBy(p);return `<li>${o?`<a href="#p-${o.s}">${esc(nomL(o))}</a>`:esc(p)} : ${[...t].map(x=>RT[x][0].toLowerCase()).join(', ')}</li>`}).join('')}</ul>`:'')}
 ${sec('Ça chauffe : ses affrontements',conflLinks(CONFL.filter(x=>dansConfl(x).includes(c.n))))}${sec('Sagas des comics',inS.length?sagaLinks(inS):'')}${sec("Dans l'histoire de Marvel",inH.length?histLinks(inH):'')}
 ${sec('Le saviez-vous ?',text(b.fait))}
 ${c.i?`<p class="small" style="margin-top:22px">${c.v?'Images © Marvel et les studios concernés, affichées depuis Marvel.com, Wikipédia ou la Marvel Database.':`Image © Marvel, affichée depuis ${c.i.includes('wikimedia')?'Wikipédia':c.i.includes('wikia')?'la Marvel Database':'Marvel.com'}.`}</p>`:''}
 <p class="links small"><a href="https://marvel.fandom.com/wiki/Special:Search?query=${q}">Marvel Database (non officiel)</a><a href="https://fr.wikipedia.org/w/index.php?search=${q}+Marvel">Wikipédia (non officiel)</a><a href="${/^https:\/\/www\.marvel\.com\/(characters|teams-and-groups)\/[\w-]+(\/[\w-]+)?$/.test(c.w||'')?c.w:'https://www.marvel.com/characters'}">Marvel.com (officiel)</a></p></div>`;
 $('#dlgC .xbtn').onclick=closeC;showSheet(dlg);enTete.disconnect();enTete.observe($('#dlgC .mh'))}

/* ----- Autres fiches : équipes, dates, sagas, univers, lieux, gemmes, espèces, cosmologie, époques ----- */
const PLACES={realm:[REALMS,"Royaume d'Yggdrasil",'#8a5f0c',3,4],space:[SPACE,"Planète ou lieu de l'espace",'#1d5bd0',1,2],earth:[EARTH,'Lieu de la Terre','#0b8a7c',1,2],dim:[DIMS,'Dimension ou plan d’existence','#a3359f',1,2]};
let parLieu=null;
const placeFilms=n=>{if(!parLieu){parLieu=new Map();W_.forEach(i=>placesIn(i).forEach(l=>{if(!parLieu.has(l))parLieu.set(l,[]);parLieu.get(l).push(i)}))}return[...(parLieu.get(n)||[])]};
/* Fiche d'un lieu : celle des sections Mondes si elle existe, sinon la fiche « lieu vu à l'écran » */
const placeType=n=>Object.keys(PLACES).find(t=>PLACES[t][0].some(x=>x[0]===n))||'lieu';
const placeHref=n=>`#x-${placeType(n)}-${slug(n)}`;
const LIEUX=(()=>{const m=new Map();Object.values(FPL).forEach(L=>L.forEach(([u,g])=>Object.entries(g).forEach(([k,v])=>v.split(';').forEach(n=>{if(placeType(n)!=='lieu')return;if(!m.has(n))m.set(n,{n,k,u:new Set()});m.get(n).u.add(u)}))));return [...m.values()].sort((a,b)=>a.n.localeCompare(b.n,'fr'))})();
const LK={T:['Lieu de la Terre','Sur Terre'],E:["Planète ou lieu de l'espace","Dans l'espace"],R:['Lieu des Neuf Royaumes','Dans les Neuf Royaumes'],D:['Dimension ou plan d’existence','Dimensions et hors du temps']};
/* Référence à un univers (numéro de Terre, identifiant ou libellé) vers sa fiche */
const U_ALIAS={'Multivers':'wi','What If…?':'wi','Univers alternatif':'yfn',"Univers de X-Men '97":'x97'};
function uHref(u){const v=VERSES.find(x=>x.id===u)||VERSES.find(x=>x.num===u)||VERSES.find(x=>x.id===U_ALIAS[u]);return v?`#x-verse-${v.id}`:u==='Mojovers'?'#x-dim-mojovers':u==='Hors du temps (TVA)'?placeHref('Siège de la TVA'):''}
const uHTML=(u,label)=>{const h=uHref(u);return h?`<a href="${h}">${esc(label)}</a>`:esc(label)};
$('#lxList').innerHTML=Object.entries(LK).map(([k,[,t]])=>{const l=LIEUX.filter(p=>p.k===k);return l.length?`<details><summary>${t} (${l.length})</summary><div class="lxg">${l.map(p=>`<a class="chip" href="${placeHref(p.n)}">${esc(lieuL(p.n))}</a>`).join('')}</div></details>`:''}).join('');
/* Partie détaillée ajoutée aux fiches des royaumes, dimensions et espèces, et reprise dans la fiche générique */
function xExtra(t,k){const d=XD[t]?.[k];let h=rich(d,t==='species'?'Histoire et particularités':'Présentation');
 if(PLACES[t]){const p=PLACES[t][0].find(x=>slug(x[0])===k),f=placeFilms(p[0]);h+=sec('Films et séries où ce lieu apparaît',f.length?filmLinks(f):'')}
 return h}
const XF={
 team(k){const t=TEAMS[k];if(!t)return;const mem=CH.filter(c=>c.g.includes(k)).sort(parNom),names=mem.map(c=>c.n),
   films=FL_.filter(i=>cast(i).filter(n=>names.includes(n)).length>1),series=SR_.filter(i=>cast(i).filter(n=>names.includes(n)).length>1),hf=HF.filter(i=>cast(i).filter(n=>names.includes(n)).length>1).sort(byDate),tv=TV.filter(i=>cast(i).filter(n=>names.includes(n)).length>1).sort(byDate),tva=TVA.filter(i=>cast(i).filter(n=>names.includes(n)).length>1).sort(byDate);
  return{title:t[0],sub:'Équipe ou organisation · '+esc(t[1]),bg:t[3],html:`<p>${esc(t[2])}</p>`+rich(XD.team?.[k],'Histoire')+barSec('L’équipe par type',typeRows(mem,t=>'#x-type-'+t).filter(r=>r[1]))+barSec('Ses membres par décennie d’apparition',decRows(mem,d=>'#x-dec-'+d).filter(r=>r[1]))+barSec('Créateurs de ses membres',creRows(mem,6))+sec(`Membres avec une fiche (${mem.length})`,charLinks(mem))+sec("Films du MCU réunissant au moins deux d'entre eux",films.length?filmLinks(films):'')+sec("Séries et spéciaux réunissant au moins deux d'entre eux",series.length?filmLinks(series):'')+sec("Autres séries et courts métrages réunissant au moins deux d'entre eux",tv.length?filmLinks(tv):'')+sec("Séries et courts animés réunissant au moins deux d'entre eux",tva.length?filmLinks(tva):'')+sec("Films hors MCU réunissant au moins deux d'entre eux",hf.length?filmLinks(hf):'')+`<p style="margin-top:22px"><button type="button" class="chip" data-graph="${k}">Voir dans le graphe des équipes</button></p>`}},
 hist(k){const i=HIST.findIndex(x=>slug(x[0]+' '+x[1])===k),h=HIST[i];if(!h)return;const y=h[0],era=ERAS.find(e=>y>=e[2]&&y<=e[3]),
   same=HIST.filter(x=>x[0]===y&&x!==h),sg=SAGAS.filter(x=>x[0]===y),born=CH.filter(c=>c.y===y),mcu=MCU.map((m,i)=>i).filter(i=>+MCU[i][1].slice(0,4)===y),hf=HF.filter(i=>+OE[i][1].slice(0,4)===y).sort(byDate);
  return{title:h[1],sub:`${y} · ${esc(era[1])}`,bg:ECOL[era[0]],html:`<p>${esc(h[2])} ${h[3]?bh(h[3]):''}</p>`+rich(XD.hist?.[k],'Le contexte')+sec(`Aussi en ${y}`,same.length?histLinks(same):'')+sec(`Sagas des comics en ${y}`,sg.length?sagaLinks(sg):'')+sec(`Personnages apparus en ${y} (${born.length})`,born.length?charLinks(born):'')+sec(`Le MCU en ${y}`,mcu.length?links(mcu.map(i=>[FILMS[MCU[i][0]]?'#f-'+fSlug(i):'#mcu',MCU[i][0],KL[MCU[i][2]]])):'')+sec(`Films hors MCU en ${y}`,hf.length?filmLinks(hf):'')+`<p style="margin-top:14px">${more('era',era[0],'Fiche de l’époque →')}</p>`+around(HIST,i,x=>'#x-hist-'+slug(x[0]+' '+x[1]),x=>x[1])}},
 saga(k){const i=SAGAS.findIndex(x=>slug(x[0]+' '+x[1])===k),g=SAGAS[i];if(!g)return;
  return{title:g[1],sub:`Saga des comics · ${g[0]}`,bg:DCOL[dec(g[0])],html:`<p>${esc(g[4])} ${g[6]?bh(g[6]):''}</p>`+facts([['Année',g[0]],['Numéros',g[2]],['Auteurs',g[3]],...(g[5]?[['Adaptation à l’écran',g[5]]]:[])])+sec('Ça chauffe : l’affrontement en diagramme',conflLinks(CONFL.filter(x=>x[8]===k)))+rich(XD.saga?.[k],"L'histoire (avec révélations)")+around(SAGAS,i,x=>'#x-saga-'+slug(x[0]+' '+x[1]),x=>x[1])}},
 verse(k){const v=VERSES.find(x=>x.id===k);if(!v)return;const ch=vChars(v),rel=(ADJ[k]||[]).map(id=>VERSES.find(x=>x.id===id)),films=W_.filter(i=>pList(OE[i][0]).some(([u])=>u===k));
  return{title:v.n,sub:`${esc(vNum(v))} · ${KN[v.k]} · depuis ${esc(v.y)}`,bg:{c:'#c4161c',f:'#2a62d6',a:'#0b8a7c'}[v.k],html:`<p>${esc(v.d)} ${v.b?bh(v.b):''}</p>`+rich(XD.verse?.[k])+sec(`Personnages liés (${ch.length})`,ch.length?charLinks(ch):'')+sec('Univers en relation',links(rel.map(u=>['#x-verse-'+u.id,u.n,vNum(u)])))+sec("Films et séries qui s'y déroulent",films.length?filmLinks(films):'')+`<p style="margin-top:22px"><a class="chip" href="#u-${v.id}">Voir dans le diagramme du multivers</a></p>`}},
 gem(k){const g=GEMS.find(x=>slug(x[0])===k);if(!g)return;
  return{title:'Gemme : '+g[0],sub:'Gemme de l’infini',bg:g[gMode?2:1],html:`<p>${esc(g[3])}</p><p><b>Dans le MCU :</b> ${esc(g[4])}</p>`+rich(XD.gem?.[k],'Histoire et pouvoirs')+sec('Les autres Gemmes',links(GEMS.filter(x=>x!==g).map(x=>['#x-gem-'+slug(x[0]),x[0]])))}},
 species(k){const i=SPEC.findIndex(x=>slug(x[0])===k),s=SPEC[i];if(!s)return;const L=SPCH[i],mem=L.f.map(charBy).filter(Boolean).sort(parNom);
  return{title:s[0],sub:'Espèce ou peuple',bg:'#3a2a6e',html:`<p>${esc(s[1])}</p>`+xExtra('species',k)+sec(`Avec une fiche (${mem.length})`,mem.length?charLinks(mem):'')+sec('Autres membres connus',L.x.length?`<div class="xchips">${L.x.map(n=>`<span class="chip nl">${esc(n)}</span>`).join('')}</div>`:'')}},
 cosmo(k){const i=COSMO.findIndex(x=>slug(x[0])===k),c=COSMO[i];if(!c)return;const L=cosCh(i);
  return{title:c[0],sub:`Cosmologie · niveau ${i+1} sur ${COSMO.length}`,bg:c[1],html:`<p>${esc(c[2])} ${c[3]?bh(c[3]):''}</p>`+rich(XD.cosmo?.[k])+sec(`Personnages de ce niveau (${L.length})`,L.length?charLinks(L):'')+around(COSMO,i,x=>'#x-cosmo-'+slug(x[0]),x=>x[0])}},
 era(k){const i=ERAS.findIndex(x=>x[0]===k),e=ERAS[i];if(!e)return;const inE=y=>y>=e[2]&&y<=e[3],born=CH.filter(c=>inE(c.y)).sort((a,b)=>a.y-b.y||parNom(a,b));
  return{title:e[1],sub:'Époque des comics',bg:ECOL[k],html:rich(XD.era?.[k])+sec('Les grandes dates',histLinks(HIST.filter(h=>inE(h[0]))))+sec('Les sagas',sagaLinks(SAGAS.filter(x=>inE(x[0]))))+sec(`Personnages apparus pendant cette époque (${born.length})`,born.length?`<div style="max-height:260px;overflow-y:auto">${links(born.map(c=>['#p-'+c.s,nomL(c),String(c.y)]))}</div>`:'')+around(ERAS,i,x=>'#x-era-'+x[0],x=>x[1])}}
};
for(const t in PLACES)XF[t]=k=>{const [list,kind,bg,di,mi]=PLACES[t],i=list.findIndex(x=>slug(x[0])===k),p=list[i];if(!p)return;
 return{title:lieuL(p[0]),sub:kind,bg,html:`<p>${esc(p[di])}</p><dl><dt>À l'écran</dt><dd>${esc(p[mi]&&p[mi]!=='—'?p[mi]:'Comics seulement ou non renseigné')}</dd></dl>`+xExtra(t,k)+around(list,i,x=>`#x-${t}-${slug(x[0])}`,x=>lieuL(x[0]))}};
XF.lieu=k=>{const p=LIEUX.find(x=>slug(x.n)===k);if(!p)return;const same=LIEUX.filter(x=>x.k===p.k),f=placeFilms(p.n),seen=new Map();
 f.forEach(i=>new Set(pList(OE[i][0]).flatMap(([,G])=>G.flatMap(([,l])=>l))).forEach(n=>n!==p.n&&seen.set(n,(seen.get(n)||0)+1)));
 const near=[...seen].sort((a,b)=>b[1]-a[1]).slice(0,10).map(([n])=>[placeHref(n),lieuL(n)]),us=[...p.u].filter(Boolean).map(u=>{const v=VERSES.find(x=>x.id===u);return uHTML(u,v?v.n:u)});
 return{title:lieuL(p.n),sub:`${LK[p.k][0]} · vu à l’écran`,bg:PK[p.k][1],html:`<p>${esc(pDesc(p.n))}</p><dl><dt>Univers</dt><dd>${us.length?us.join(', '):'En dehors des univers'}</dd></dl>`+rich(XD.lieu?.[k])+sec(`Films et séries où ce lieu apparaît (${f.length})`,filmLinks(f))+sec('Lieux vus dans les mêmes œuvres',links(near))+around(same,same.indexOf(p),x=>placeHref(x.n),x=>lieuL(x.n))}};

/* ----- Ça chauffe ! : une bataille face à face, puis « Qui a affronté qui ? » ----- */
const CAMP=['#1d5bd0','#c3141a','#6a3fc9'];
/* Issue d'un combat : a ou b l'emporte, n sans vainqueur, i interrompu ; sinon le texte tel quel */
const noms=l=>l.split('+').map(p=>{const c=charBy(p);return c?nomC(c):p}).join(', ').replace(/, ([^,]*)$/,' et $1');
const issue=([a,b,,r])=>r==='a'||r==='b'?`${noms(r==='a'?a:b)} ${(r==='a'?a:b).includes('+')?'l’emportent':'l’emporte'}`:r==='n'?'Sans vainqueur':r==='i'?'Combat interrompu':r;
/* Deux colonnes face à face, le troisième camp dessous. Un trait numéroté par combat ; la flèche va du vainqueur au vaincu */
/* Range chaque camp pour que les adversaires soient à peu près à la même hauteur ; ceux qui n'ont pas de combat raconté vont en bas */
function enFace(camps,due){const L=camps.map(c=>[...c[1]]),V={};due.forEach(d=>d[0].split('+').forEach(a=>d[1].split('+').forEach(b=>{(V[a]=V[a]||[]).push(b);(V[b]=V[b]||[]).push(a)})));
 const rang=p=>{for(const l of L.slice(0,2)){const i=l.indexOf(p);if(i>=0)return i-(l.length-1)/2}return 9};
 for(let t=0;t<6;t++){const k=t%2?0:1,m=new Map(L[k].map((p,i)=>{const v=(V[p]||[]).map(rang);return[p,v.length?v.reduce((a,b)=>a+b,0)/v.length:20+i]}));L[k].sort((a,b)=>m.get(a)-m.get(b))}
 return camps.map((c,k)=>[c[0],L[k]])}
function cGraph(x,due){const nar=matchMedia('(max-width:640px)').matches,W=nar?340:720,X=[nar?62:130,W-(nar?62:130)],pas=96,camps=enFace(x[9],due),n=Math.max(camps[0][1].length,camps[1][1].length),pos={},col={};
 [0,1].forEach(k=>camps[k][1].forEach((p,i)=>{pos[p]=[X[k],36+(i+(n-camps[k][1].length)/2)*pas];col[p]=k}));
 const T=camps[2],yT=36+n*pas+34,H=T?yT+88:20+n*pas;
 if(T)T[1].forEach((p,i)=>{const m=T[1].length;pos[p]=[m===1?W/2:m===2?W/2+(i?1:-1)*(nar?65:100):W/2+(i-1)*(nar?108:200),yT];col[p]=2});
 const E=[];due.forEach((d,k)=>d[0].split('+').forEach(a=>d[1].split('+').forEach(b=>E.push({k,a,b,r:d[3]}))));
 /* Les traits qui arrivent sur un même portrait s'écartent les uns des autres */
 const bouts={};E.forEach(e=>[[e.a,e.b,'pa'],[e.b,e.a,'pb']].forEach(([p,o,q])=>(bouts[p]=bouts[p]||[]).push([e,q,pos[o][1]])));
 Object.values(bouts).forEach(l=>l.sort((u,v)=>u[2]-v[2]||u[0].k-v[0].k).forEach(([e,q],i)=>{e[q]=(i-(l.length-1)/2)*Math.min(11,34/l.length)}));
 const vus=[],R=24,dits=new Set();let ed='',nb='',zn='';
 E.forEach(e=>{const [x1,y1]=pos[e.a],[x2,y2]=pos[e.b],ca=col[e.a],cb=col[e.b],m=W/2,coude=c=>x1===x2&&ca<2?x1+(x1<m?1:-1)*(nar?96:150):c<2?m:null;
  let c1=[coude(ca)??m+(x1-m)*.35,ca===2?y1-(cb===2?70:55):y1+e.pa*2.4],c2=[coude(cb)??m+(x2-m)*.35,cb===2?y2-(ca===2?70:55):y2+e.pb*2.4];
  const bord=([px,py],[qx,qy],r)=>{const l=Math.hypot(qx-px,qy-py)||1;return[px+(qx-px)/l*r,py+(qy-py)/l*r]},va=e.r==='b',fl=e.r==='a'||e.r==='b',A=bord([x1,y1],c1,R+(va?9:3)),B=bord([x2,y2],c2,R+(e.r==='a'?9:3)),
   pt=t=>{const u=1-t;return[0,1].map(i=>u*u*u*A[i]+3*u*u*t*c1[i]+3*u*t*t*c2[i]+t*t*t*B[i])};
  /* Le numéro se pose là où il gêne le moins */
  const dist=q=>Math.min(...vus.map(v=>Math.hypot(v[0]-q[0],v[1]-q[1])),...Object.values(pos).map(v=>Math.hypot(v[0]-q[0],v[1]-q[1])-14),99);
  let q=pt(.5);for(const t of [.42,.58,.34,.66,.26,.74,.2,.8]){if(dist(q)>=27)break;const w=pt(t);if(dist(w)>dist(q))q=w}
  vus.push(q);const f=v=>v.toFixed(1);
  ed+=`<path data-t="${e.k}" data-a="${esc(e.a)}" data-b="${esc(e.b)}" d="M${f(A[0])},${f(A[1])} C${f(c1[0])},${f(c1[1])} ${f(c2[0])},${f(c2[1])} ${f(B[0])},${f(B[1])}" fill="none" class="cl" ${fl?`marker-${va?'start':'end'}="url(#cfl)"`:'stroke-dasharray="7 5"'}><title>${esc(noms(e.a))} contre ${esc(noms(e.b))} : ${esc(issue(due[e.k]))}</title></path>`;
  /* Le numéro est un bouton ; répété pour un combat à plusieurs, un seul des boutons est au clavier. La zone du doigt (zn) passe sous les portraits */
  zn+=`<circle data-k="${e.k}" cx="${f(q[0])}" cy="${f(q[1])}" r="19" fill="transparent"/>`;
  nb+=`<g transform="translate(${f(q[0])},${f(q[1])})" data-k="${e.k}" class="cnb" ${dits.has(e.k)?'aria-hidden="true"':`role="button" tabindex="0" aria-pressed="false" aria-label="Combat ${e.k+1} : ${esc(noms(due[e.k][0]))} contre ${esc(noms(due[e.k][1]))}"`}><circle r="11" fill="#141416" stroke="#fff" stroke-width="2"/><text y="5" text-anchor="middle" class="cn">${e.k+1}</text></g>`;dits.add(e.k)});
 const nd=Object.entries(pos).map(([p,xy])=>noeud(p,xy,R,nar,'c',CAMP[col[p]],sujetCf(x))).join('');
 return `<div class="cvs"><b style="background:${CAMP[0]}">${esc(camps[0][0])}</b><i aria-hidden="true">VS</i><b style="background:${CAMP[1]}">${esc(camps[1][0])}</b></div>
 <p class="small">Touchez un numéro pour lire le combat, un portrait pour ouvrir sa fiche.</p>
 <div class="cfz" data-c="${x[0]}"><svg class="fgraph nar cgraph" style="max-width:${nar?440:760}px" viewBox="0 0 ${W} ${H}" role="group" aria-label="Diagramme de l’affrontement : les camps face à face, un trait numéroté par combat"><defs>${decoupes('c')}<marker id="cfl" viewBox="0 0 10 10" refX="2" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="cfl"/></marker></defs>${T?`<text x="${W/2}" y="${yT+72}" text-anchor="middle" class="c3">${esc(T[0])}</text>`:''}${ed}${zn}${nd}${nb}</svg>
 <div class="cfp" role="region" aria-label="Le combat choisi" aria-live="polite" hidden></div></div>
 <p class="small">La flèche va du vainqueur au vaincu ; un trait en pointillé signale un combat sans vainqueur.</p>`}
/* Affiche sous le diagramme le combat du numéro touché ; -1, ou le même numéro, referme */
function combat(k){const z=$('#xdC .cfz'),p=z.querySelector('.cfp'),L=XD.conflit[z.dataset.c].due,n=L.length,e=L[k];if(k<0||+p.dataset.n===k)k=-1;
 p.hidden=k<0;p.dataset.n=k;z.classList.toggle('sel',k>=0);
 z.querySelectorAll('.cl,.cnb').forEach(e=>{const on=+(e.dataset.t??e.dataset.k)===k;e.classList.toggle('on',on);if(e.hasAttribute('aria-pressed'))e.setAttribute('aria-pressed',on)});
 if(k<0){p.innerHTML='';return}
 p.innerHTML=`<div class="cfh"><strong>Combat ${k+1} sur ${n}</strong><button type="button" data-va="${(k+n-1)%n}" aria-label="Combat précédent">‹</button><button type="button" data-va="${(k+1)%n}" aria-label="Combat suivant">›</button><button type="button" data-va="-1" aria-label="Fermer le combat">✕</button></div><b>${duel(e[0])} contre ${duel(e[1])}</b>${issue(e)?` <span class="tag">${esc(issue(e))}</span>`:''}<p>${esc(e[2])}</p>`;
 /* Le numéro choisi ne reste ni sous le panneau, ni hors de l'écran */
 const b=z.querySelector('.cnb.on'),r=b.getBoundingClientRect();if(r.bottom>p.getBoundingClientRect().top-8||r.top<120)b.scrollIntoView({block:'center',behavior:RM?'auto':'smooth'})}
const duel=l=>l.split('+').map(p=>{const c=charBy(p);return c?`<a href="#p-${c.s}">${esc(nomL(c))}</a>`:esc(p)}).join(', ');
XF.conflit=k=>{const i=CONFL.findIndex(x=>x[0]===k),x=CONFL[i];if(!x)return;const [,an,titre,g,ech,ter,ref,res,lien,camps,note]=x,d=XD.conflit?.[k],f=W_.find(j=>OE[j][0]===lien),s=SAGAS.find(z=>slug(z[0]+' '+z[1])===lien);
 return{title:titre,sub:`${CG[g][0]} · ${f===undefined?'comics':'à l’écran'} · ${g==='R'?'depuis ':''}${an}`,bg:CG[g][1],html:`<p>${esc(res)} ${note?bh(note):''}</p><p class="small">Attention, cette fiche raconte toute l’histoire, fin comprise.</p>`
  +facts([['Échelle',ech],['Où',ter],['Référence',ref]])+(f!==undefined?filmLinks([f]):s?sagaLinks([s]):'')
  +(d?sec('Ce qui a mis le feu aux poudres',text(d.decl))+sec('Ce qui est en jeu',text(d.enj))+`<h4>Les camps face à face</h4>${cGraph(x,d.due)}`
   +sec('Le tournant',text(d.tour))+sec('L’issue',text(d.fin))+sec('Les conséquences',bullets(d.cons))
   +sec('Ils ont changé de position',d.pas?`<ul class="xl">${d.pas.map(([p,t])=>`<li>${duel(p)} : ${esc(t)}</li>`).join('')}</ul>`:''):pending())
  +camps.map(([n,l])=>sec('Les forces en présence : '+esc(n),chips(l))).join('')
  +`<p class="small">Images © Marvel et les studios concernés, affichées depuis Marvel.com, Wikipédia ou la Marvel Database.</p>`
  +around(CONFL,i,y=>'#x-conflit-'+y[0],y=>y[2])}};
/* Cartes : dessinées avant l'arrivée des personnages, à hauteur fixe, puis illustrées */
let cfF='';
const CFT=[['','Tous'],...Object.entries(CG).map(([k,[n]])=>[k,{G:'Grandes batailles',H:'Héros contre héros',D:'Duels',R:'Rivalités'}[k]||n]),['C','Comics'],['E','À l’écran']];
const ecranCf=x=>OE.some(m=>m[0]===x[8]),sujetCf=x=>ecranCf(x)?x[8]:'comics',cfOk=(x,f)=>!f||(f==='E'?ecranCf(x):f==='C'?!ecranCf(x):x[3]===f);
$('#cfF').innerHTML=CFT.map(([k,n])=>`<button type="button" class="chip" data-f="${k}" aria-pressed="${!k}">${n} (${CONFL.filter(x=>cfOk(x,k)).length})</button>`).join('');
function drawCf(){const tete=(l,x)=>l.slice(0,3).map(p=>{const c=charBy(p);return `<span class="cff">${c?emb(c,sujetCf(x)):''}</span>`}).join('');
 $('#cfGrid').innerHTML=CONFL.filter(x=>cfOk(x,cfF)).map(x=>`<a class="card cfc" href="#x-conflit-${x[0]}" style="--c:${CG[x[3]][1]}"><span class="cfy"><b>${x[1]}</b><span class="tag" style="background:var(--c);color:#fff">${CG[x[3]][0]}</span></span><span class="cfv" aria-hidden="true"><span>${tete(x[9][0][1],x)}</span><i>VS</i><span>${tete(x[9][1][1],x)}</span></span><strong>${esc(x[2])}</strong><span>${esc(x[7])}</span><span class="small">${ecranCf(x)?'À l’écran':'Comics'} · ${esc(x[4])}</span></a>`).join('')}
$('#cfF').onclick=e=>{const b=e.target.closest('button');if(!b)return;cfF=b.dataset.f;$$('#cfF button').forEach(x=>x.setAttribute('aria-pressed',x===b));drawCf()};
drawCf();
/* Adversaires d'un personnage, réunis à partir de tous les combats racontés */
/* Doubles : le chef d'Hydra de Secret Empire n'est pas le vrai Captain America, ses combats ne lui sont pas attribués */
/* « clé#n » : ce combat-là seulement (n à partir de 0) */
const DOUBLES={'days-of-future-past#6':['Wolverine','Tornade','Colossus'],'secret-empire':['Captain America'],'ecran-multivers':['Professeur X','Mr Fantastique','Baron Mordo'],'ecran-new-generation':['Spider-Man'],'ere-apocalypse':['Magneto','Malicia','Dents-de-sabre','Vif-Argent','Tornade','Apocalypse','Mister Sinistre','Havok','Strong Guy','Wolverine','Jean Grey','Cyclope']};
function rivaux(n){const R=new Map();CONFL.forEach(x=>(XD.conflit?.[x[0]]?.due||[]).forEach((d,k)=>{const dbl=p=>DOUBLES[x[0]]?.includes(p)||DOUBLES[x[0]+'#'+k]?.includes(p),A=d[0].split('+'),B=d[1].split('+'),o=dbl(n)?[]:A.includes(n)?B:B.includes(n)?A:[];o.forEach(p=>{if(dbl(p))return;if(!R.has(p))R.set(p,[]);R.get(p).push([x,d])})}));return[...R].sort((a,b)=>b[1].length-a[1].length||a[0].localeCompare(b[0],'fr'))}
function drawRiv(){const n=$('#cfS').value,c=charBy(n);if(!c)return;const R=rivaux(n),P=R.slice(0,15).map(r=>r[0]);
 $('#cfR').innerHTML=fGraph([,,,[n,...P],P.map((_,i)=>`0-${i+1}E`).join(' ')],'r',`Diagramme des adversaires : ${nomC(c)}`)
  +`<details><summary>Ses combats, un par un (${R.reduce((s,r)=>s+r[1].length,0)})</summary><ul class="xl">${R.map(([p,l])=>{const o=charBy(p);return `<li><b><a href="#p-${o.s}">${esc(nomL(o))}</a></b> : ${l.map(([x,d])=>`<a href="#x-conflit-${x[0]}">${esc(x[2])}</a> (${x[1]})${issue(d)?`, ${esc(issue(d))}`:''}`).join(' ; ')}</li>`}).join('')}</ul></details>`;
 $('#cfR').classList.remove('attente');imagesSVG($('#cfR'))}
function rivUI(){if(!CH.length||!XD.conflit)return;const l=[...new Set(CONFL.flatMap(dansConfl))].map(n=>[charBy(n),rivaux(n).length]).filter(([c,k])=>c&&k).sort((a,b)=>parNom(a[0],b[0]));
 $('#cfS').innerHTML=l.map(([c,k])=>`<option value="${esc(c.n)}">${esc(nomL(c))} (${k})</option>`).join('');$('#cfS').value='Captain America';
 /* Les images d'un SVG se chargent toutes d'un coup : le diagramme attend d'approcher de l'écran. Sa place est réservée (.attente) */
 const o=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){o.disconnect();if($('#cfR').classList.contains('attente'))drawRiv()}},{rootMargin:'600px'});o.observe($('#cfR'))}
$('#cfS').onchange=drawRiv;
matchMedia('(max-width:640px)').addEventListener('change',()=>{if(!$('#cfR').classList.contains('attente'))drawRiv()});
const xdlg=$('#xdlg');
function openX(h){const m=h.match(/^([a-z]+)-(.+)$/),d=m&&Object.hasOwn(XF,m[1])&&XF[m[1]](m[2]);if(!d){if(xdlg.open)xdlg.close();return}
 $('#xdC').innerHTML=headHTML('xdT',d.title,d.sub,d.bg)+`<div class="mb">${d.html}</div>`;
 $('#xdC .xbtn').onclick=closeX;imagesSVG($('#xdC'));showSheet(xdlg)}
function closeX(){quit(xdlg,'')}
xdlg.addEventListener('click',e=>{if(e.target===xdlg)return closeX();const g=e.target.closest('[data-graph]');if(g){stay(xdlg);quitterTimeline();setTimeout(()=>selTeam(g.dataset.graph,'page'),50)}
 const cb=e.target.closest('.cfz [data-k]'),va=e.target.closest('.cfp [data-va]');if(cb)combat(+cb.dataset.k);
 if(va){const k=+va.dataset.va,i=[...va.parentNode.children].indexOf(va),av=$('#xdC .cfp').dataset.n;combat(k);(k<0?$(`#xdC .cnb[role][data-k="${av}"]`):$('#xdC .cfh').children[i]).focus({preventScroll:true})}
 const l=e.target.closest('[data-list]');if(l){const f=JSON.parse(l.dataset.list);stay(xdlg);quitterTimeline();$('#q').value='';['T','G','U','D'].forEach(x=>$('#f'+x).value='');if(f.t)$('#fT').value=f.t;if(f.d)$('#fD').value=f.d;shown=60;filt();setTimeout(()=>$('#personnages').scrollIntoView(),50)}});
xdlg.addEventListener('keydown',e=>{const b=e.target.closest('.cnb');if(b&&(e.key==='Enter'||e.key===' ')){e.preventDefault();combat(+b.dataset.k)}});
xdlg.addEventListener('cancel',e=>{e.preventDefault();stepBack(xdlg,'')});
/* Retour à la fiche précédente */
document.addEventListener('click',e=>{if(e.target.closest('.bkb'))history.back()});
function closeC(){quit(dlg,'#personnages')}
dlg.addEventListener('click',e=>{if(e.target===dlg)closeC()});
dlg.addEventListener('cancel',e=>{e.preventDefault();stepBack(dlg,'#personnages')});
function closeSheets(keep){[dlg,fdlg,xdlg,rdlg,$('#ddlg'),$('#sdlg')].forEach(d=>{if(d!==keep&&d.open)d.close()})}
function route(e){const h=location.hash.slice(1),wasReturning=returning;returning=false;canBack=window.navigation?prevSheet():!!e?.oldURL&&isSheet(e.oldURL);
 if(h.startsWith('p-')){closeSheets(dlg);openC(h.slice(2))}
 else if(h.startsWith('f-')){closeSheets(fdlg);openF(h.slice(2))}
 else if(h.startsWith('x-')){closeSheets(xdlg);openX(h.slice(2))}
 else{closeSheets();
  /* En revenant d'une fiche, la page est laissée là où elle était */
  if(wasReturning)return;
  quitterTimeline();
  if(h.startsWith('u-')){selectVerse(h.slice(2),true);const t=$('#vSel');t.tabIndex=-1;t.focus({preventScroll:true})}
  else if(h.startsWith('g-')){const t=document.getElementById(h);if(t){montrer(t);t.focus()}}}}
addEventListener('hashchange',route);
[dlg,fdlg,xdlg,rdlg,$('#ddlg'),$('#sdlg')].forEach(d=>d.addEventListener('close',()=>{if(!$('dialog[open]'))document.title=TITRE}));

/* ---------- ÉQUIPES + GRAPHE ---------- */
let selTeam=()=>{};
function teamsUI(){const cnt=g=>CH.filter(c=>c.g.includes(g)).length;
 $('#tGrid').innerHTML=Object.entries(TEAMS).map(([k,t])=>`<article class="card tcard" id="t-${k}" style="--tc:${t[3]};--tf:${fgOn(t[3])}"><h3 style="border-left:6px solid ${t[3]};padding-left:8px">${esc(t[0])}</h3><span class="small">${esc(t[1])} · ${cnt(k)} fiches</span><p>${esc(t[2])}</p>${more('team',k)}<div class="mem">${CH.filter(c=>c.g.includes(k)).map(c=>`<a href="#p-${c.s}">${esc(nomL(c))}</a>`).join('')}</div></article>`).join('');
 const top=Object.keys(TEAMS).sort((a,b)=>cnt(b)-cnt(a));
 $('#gFilt').innerHTML=`<button class="chip" data-g="" aria-pressed="true">Toutes</button>`+top.slice(0,14).map(k=>`<button class="chip" data-g="${k}" aria-pressed="false">${esc(TEAMS[k][0])}</button>`).join('');
 $('#fG').insertAdjacentHTML('beforeend',top.map(k=>`<option value="${k}">${esc(TEAMS[k][0])}</option>`).join(''));
 if(!window.d3){$('#gStat').textContent="Le graphe n'a pas pu se charger (bibliothèque d3 indisponible). Les fiches d'équipe ci-dessous restent complètes.";return}
 const gsv=d3.select('#graph'),W=$('#graph').clientWidth||900,H=600;gsv.attr('viewBox',`0 0 ${W} ${H}`);
 const nodes=[],links=[];Object.entries(TEAMS).forEach(([k,t])=>nodes.push({id:'T'+k,k,team:1,label:t[0],col:t[3],r:10+Math.sqrt(cnt(k))*3}));
 CH.filter(c=>c.g.length).forEach(c=>{nodes.push({id:c.s,label:nomC(c),col:TC[c.t],r:c.g.length>1?6:4,c});c.g.forEach(g=>links.push({source:c.s,target:'T'+g}))});
 $('#gStat').textContent=`${nodes.length-Object.keys(TEAMS).length} personnages, ${Object.keys(TEAMS).length} équipes, ${links.length} liens.`;
 const zg=gsv.append('g');
 const sim=d3.forceSimulation(nodes).force('link',d3.forceLink(links).id(d=>d.id).distance(d=>d.target.team?42:30).strength(.35)).force('charge',d3.forceManyBody().strength(d=>d.team?-260:-22)).force('center',d3.forceCenter(W/2,H/2)).force('collide',d3.forceCollide(d=>d.r+2)).force('x',d3.forceX(W/2).strength(.04)).force('y',d3.forceY(H/2).strength(.06));
 const lk=zg.append('g').attr('stroke','var(--line)').selectAll('line').data(links).join('line').attr('stroke-width',1);
 const nd=zg.append('g').selectAll('g').data(nodes).join('g').attr('class',d=>d.team?'tm':'ch').style('cursor','pointer');
 nd.append('circle').attr('r',d=>d.r).attr('fill',d=>d.col).attr('stroke','var(--card)').attr('stroke-width',1.5);
 nd.filter(d=>d.team).append('text').attr('text-anchor','middle').attr('dy',d=>-d.r-4).text(d=>d.label);
 nd.filter(d=>!d.team).append('title').text(d=>d.label);
 const lab=zg.append('text').attr('class','hl').style('font-weight','700');
 nd.on('mouseenter',(e,d)=>{if(!d.team)lab.attr('x',d.x+8).attr('y',d.y-8).text(d.label)}).on('mouseleave',()=>lab.text(''));
 nd.on('click',(e,d)=>{if(d.team)selTeam(d.k,'tile');else location.hash='p-'+d.c.s});
 nd.call(d3.drag().on('start',(e,d)=>{if(!e.active)sim.alphaTarget(.2).restart();d.fx=d.x;d.fy=d.y}).on('drag',(e,d)=>{d.fx=e.x;d.fy=e.y}).on('end',(e,d)=>{if(!e.active)sim.alphaTarget(0);d.fx=null;d.fy=null}));
 gsv.call(d3.zoom().scaleExtent([.4,4]).on('zoom',e=>zg.attr('transform',e.transform)));
 const tick=()=>{nodes.forEach(d=>{const m=d.team?70:12;d.x=Math.max(m,Math.min(W-m,d.x));d.y=Math.max(d.team?40:20,Math.min(H-(d.team?30:12),d.y))});lk.attr('x1',d=>d.source.x).attr('y1',d=>d.source.y).attr('x2',d=>d.target.x).attr('y2',d=>d.target.y);nd.attr('transform',d=>`translate(${d.x},${d.y})`)};
 /* Rien n'est calculé tant que le réseau n'est pas à l'écran : il est loin sous la Timeline, qui s'ouvre en même temps que la page */
 sim.stop();let pose=false;if(!RM)sim.on('tick',tick);
 const agite=()=>{if(!inView(gsv.node())){sim.stop();return}if(!RM){if(sim.alpha()>=sim.alphaMin())sim.restart()}else if(!pose){pose=true;for(let i=0;i<300;i++)sim.tick();tick()}};
 sight.observe(gsv.node());wakers.push(agite);
 selTeam=(k,mode)=>{$$('.tcard').forEach(c=>c.classList.toggle('sel',!!k&&c.id==='t-'+k));$$('#gFilt button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.g===(k||'')));const on=d=>!k||d.id==='T'+k||(d.c&&d.c.g.includes(k));nd.style('opacity',d=>on(d)?1:.12);lk.style('opacity',l=>!k||l.target.id==='T'+k?1:.05);if(k&&mode==='page')$('#equipes').scrollIntoView();else if(k&&mode==='tile'){const t=document.getElementById('t-'+k);if(t)montrer(t);t?.scrollIntoView({block:'center',behavior:RM?'auto':'smooth'})}};
 $('#gFilt').onclick=e=>{const b=e.target.closest('button');if(b)selTeam(b.dataset.g)}}

/* ---------- GRAPHIQUES ---------- */
/* Barres horizontales ; chaque ligne [libellé, valeur, couleur, lien] est cliquable quand elle a un lien */
function barsHTML(rows,max,col){const mx=max||Math.max(1,...rows.map(r=>r[1]));return rows.map(([l,v,c,h],i)=>{const t=h?'a':'div';return `<${t} class="br"${h?` href="${h}" title="${esc(l)} : voir le détail"`:''}><span>${esc(l)}</span><div><div class="bar" style="width:${(v/mx*100).toFixed(1)}%;background:${c||col||'var(--red)'};animation-delay:${Math.min(i,16)*50}ms"></div></div><span class="v">${v}</span></${t}>`}).join('')}
function bars(el,rows,max,col){$(el).innerHTML=barsHTML(rows,max,col)}
const TP={H:'Héros',V:'Vilains',A:'Ambigus',C:'Entités cosmiques'};
const GREY='#8f8f99';
const decOf=c=>Math.floor(c.y/10)*10;
const creOf=c=>(c.c||'').split(',').map(s=>s.replace(/\?/g,'').trim()).filter(Boolean);
/* Compte les valeurs rendues par fn pour chaque élément, de la plus fréquente à la moins fréquente */
const tally=(list,fn)=>{const m=new Map();list.forEach(x=>[].concat(fn(x)).forEach(k=>m.set(k,(m.get(k)||0)+1)));return [...m].sort((a,b)=>b[1]-a[1]||String(a[0]).localeCompare(String(b[0]),'fr'))};
const decades=()=>[...new Set(CH.map(decOf))].sort((a,b)=>a-b);
const teamN=k=>CH.filter(c=>c.g.includes(k)).length;
const creRows=(L,n)=>tally(L,creOf).slice(0,n).map(([k,v],i)=>[k,v,i<2?'var(--red)':GREY,'#x-createur-'+slug(k)]);
const teamRows=(L,n)=>tally(L,c=>c.g).slice(0,n).filter(([k])=>TEAMS[k]).map(([k,v])=>[TEAMS[k][0],v,TEAMS[k][3],'#x-team-'+k]);
const typeRows=(L,href)=>Object.keys(TP).map(t=>{const v=L.filter(c=>c.t===t).length;return[TP[t],v,TC[t],v?href(t):'']});
const decRows=(L,href)=>decades().map(d=>{const v=L.filter(c=>decOf(c)===d).length;return[`Années ${d}`,v,GREY,v&&href?href(d):'']});
const workKinds=[['F','films','var(--red)'],['S','séries et spéciaux','var(--blu)'],['A','animation','var(--tea)']];
const phaseRows=()=>{const mxx=Math.max(...PHASES.map(q=>MCU.filter(m=>m[3]===q[0]).length));return PHASES.map(p=>{const f=MCU.filter(m=>m[3]===p[0]);return `<a class="br" href="#x-phase-${p[0]}" title="Phase ${p[0]} : voir le détail"><span>Phase ${p[0]}</span><div class="stk" style="width:${f.length/mxx*100}%">${workKinds.map(([k,,c])=>`<i style="flex:${f.filter(m=>m[2]===k).length};background:${c}"></i>`).join('')}</div><span class="v">${f.length}</span></a>`}).join('')};
/* Films Sony et Fox par série, de la plus fournie à la moins fournie */
/* Films dont le studio n'est pas le premier de leur série */
const HSTU={'The Punisher (2004)':'Lionsgate','Punisher : Zone de guerre':'Lionsgate','Captain America (1990)':'21st Century'};
const horsRows=()=>hgKeys.map(k=>[HGR[k][0],horsOf(k).length,HGR[k][2],'#x-franchise-'+k]).sort((a,b)=>b[1]-a[1]);
function charts(){const dr=decRows(CH,d=>'#x-dec-'+d),mx=Math.max(...dr.map(r=>r[1]));bars('#chDec',dr.map(r=>[r[0],r[1],r[1]===mx?'var(--red)':GREY,r[3]]),mx);
 const top=dr.reduce((a,b)=>b[1]>a[1]?b:a);$('#chTitle').textContent=`Les ${top[0].toLowerCase()} ont créé le plus de personnages de ces fiches`;
 bars('#chType',typeRows(CH,t=>'#x-type-'+t));
 bars('#chCre',creRows(CH,12));
 $('#chMcu').innerHTML=phaseRows();
 bars('#chHors',horsRows());
 $('#chHorsN').textContent=`${HF.length} films, dont ${HF.filter(i=>iso(OE[i][1])<=today).length} déjà sortis`;
 bars('#chTeam',Object.entries(TEAMS).map(([k,t])=>[t[0],teamN(k),t[3],'#x-team-'+k]).sort((a,b)=>b[1]-a[1]).slice(0,12))}

/* ---------- FICHES « EN CHIFFRES » ---------- */
const pct=n=>`${(n/CH.length*100).toFixed(1).replace('.',',')} %`;
const rankOf=(list,k)=>{const i=list.findIndex(x=>x[0]===k),r=list.filter(x=>x[1]>list[i][1]).length+1;return r===1?'1er':r+'e'};
const byYear=L=>[...L].sort((a,b)=>a.y-b.y||parNom(a,b));
const charBox=L=>`<div class="lbox">${links(byYear(L).map(c=>['#p-'+c.s,nomL(c),String(c.y)]))}</div>`;
const listBtn=(f,label)=>`<p><button type="button" class="chip" data-list='${JSON.stringify(f)}'>${label||'Voir dans la liste des personnages'}</button></p>`;
const barSec=(t,rows,max)=>sec(t,rows.length?`<div class="bsec">${barsHTML(rows,max)}</div>`:'');
const xtable=(head,rows)=>`<div class="scroll"><table class="xt"><thead><tr><td></td>${head.map(([l,h])=>`<th scope="col">${h?`<a href="${h}">${esc(l)}</a>`:esc(l)}</th>`).join('')}</tr></thead><tbody>${rows.map(([l,h,cells])=>`<tr><th scope="row">${h?`<a href="${h}">${esc(l)}</a>`:esc(l)}</th>${cells.map(([v,u])=>`<td>${v&&u?`<a href="${u}">${v}</a>`:v||'·'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
/* Personnages et lieux les plus présents dans un ensemble d'œuvres */
const onScreen=(works,n)=>tally(works,cast).filter(([p])=>charBy(p)).slice(0,n).map(([p,v])=>{const c=charBy(p);return[nomL(c),v,TC[c.t],'#p-'+c.s,c]});
const placesIn=i=>[...new Set(pList(OE[i][0]).flatMap(([,G])=>G.flatMap(([,l])=>l)))];
const placeRows=(works,n)=>tally(works,placesIn).slice(0,n).map(([p,v])=>[lieuL(p),v,'var(--tea)',placeHref(p)]);
const blue='#1d5bd0',purple='#6a3fc9';

XF.dec=k=>{const d=+k,L=CH.filter(c=>decOf(c)===d);if(!L.length)return;const D=decades(),rank=tally(CH,decOf),years=[...Array(10)].map((_,i)=>d+i),inD=y=>y>=d&&y<d+10,best=tally(L,c=>c.y)[0];
 const cnt=years.map(y=>{const v=L.filter(c=>c.y===y).length;return[String(y),v,v===best[1]?'var(--red)':GREY,v?'#x-annee-'+y:'']});
 return{title:`Années ${d}`,sub:`${L.length} fiche${L.length>1?'s':''} · ${pct(L.length)} du total`,bg:'#3b2a6e',html:rich(XD.dec?.[k],'Le contexte')+facts([['Rang',`${rankOf(rank,d).replace('1er','1re')} décennie sur ${D.length} par le nombre de fiches`],['Année la plus riche',`${best[0]} (${best[1]})`]])+barSec('Année par année',cnt)+barSec('Par type',typeRows(L,t=>`#x-croise-${d}-${t}`))+barSec('Créateurs les plus présents',creRows(L,8))+barSec('Équipes les plus représentées',teamRows(L,8))+sec('Les grandes dates',histLinks(HIST.filter(x=>inD(x[0]))))+sec('Les sagas des comics',sagaLinks(SAGAS.filter(x=>inD(x[0]))))+sec(`Les ${L.length} personnages`,charBox(L))+listBtn({d},'Voir ces personnages dans la liste')+around(D,D.indexOf(d),x=>'#x-dec-'+x,x=>`Années ${x}`)}};

XF.annee=k=>{const y=+k,L=CH.filter(c=>c.y===y),hi=HIST.filter(x=>x[0]===y),sg=SAGAS.filter(x=>x[0]===y),mc=MCU.map((m,i)=>i).filter(i=>+MCU[i][1].slice(0,4)===y),hf=HF.filter(i=>+OE[i][1].slice(0,4)===y).sort(byDate),tv=TV.filter(i=>+OE[i][1].slice(0,4)===y).sort(byDate),tva=TVA.filter(i=>+OE[i][1].slice(0,4)===y).sort(byDate);
 if(!L.length&&!hi.length&&!sg.length&&!mc.length&&!hf.length&&!tv.length)return;const Y=[...new Set(CH.map(c=>c.y))].sort((a,b)=>a-b),era=ERAS.find(e=>y>=e[2]&&y<=e[3]),d=Math.floor(y/10)*10;
 return{title:`Année ${y}`,sub:`${L.length} fiche${L.length>1?'s':''}${era?' · '+esc(era[1]):''}`,bg:'#3b2a6e',html:links([['#x-dec-'+d,`Toutes les années ${d}`],...(era?[['#x-era-'+era[0],era[1]]]:[])])+sec('Les grandes dates',histLinks(hi))+sec('Les sagas des comics',sagaLinks(sg))+sec('Le MCU cette année-là',links(mc.map(i=>['#f-'+fSlug(i),MCU[i][0],KL[MCU[i][2]]])))+sec('Autres séries et courts métrages cette année-là',tv.length?filmLinks(tv):'')+sec('Séries et courts animés de cette année-là',tva.length?filmLinks(tva):'')+sec('Films hors MCU cette année-là',hf.length?filmLinks(hf):'')+(L.length?barSec('Par type',typeRows(L,t=>`#x-croise-${d}-${t}`))+barSec('Créateurs',creRows(L,8))+sec('Personnages apparus',charBox(L)):'')+around(Y,Y.indexOf(y),x=>'#x-annee-'+x,x=>String(x))}};

XF.type=k=>{if(!Object.hasOwn(TP,k))return;const L=CH.filter(c=>c.t===k),T=Object.keys(TP),works=W_.filter(i=>!isAlt(i));
 const lv=COSMO.map((c,i)=>{const v=L.filter(x=>(x.l??COSMO.length-1)===i).length;return[c[0],v,c[1]==='#111'?'#555':c[1],v?'#x-cosmo-'+slug(c[0]):'']}).filter(r=>r[1]);
 const scr=onScreen(works,400).filter(r=>r[4].t===k).slice(0,10);
 const uni=tally(L,c=>c.u).slice(0,8).map(([u,v])=>[uName(u),v,blue,uHref(u.split(' → ')[0])]);
 return{title:TP[k],sub:`${L.length} fiches · ${pct(L.length)} du total`,bg:TC[k],html:rich(XD.typ?.[k],'Qui sont-ils ?')+barSec('Par décennie d’apparition',decRows(L,d=>`#x-croise-${d}-${k}`))+barSec('Les plus présents à l’écran (nombre d’œuvres)',scr)+barSec('Créateurs les plus présents',creRows(L,8))+barSec('Équipes',teamRows(L,8))+barSec('Niveau cosmique',lv)+barSec('Univers d’origine',uni)+sec(`Les ${L.length} personnages`,charBox(L))+listBtn({t:k},'Voir ces personnages dans la liste')+around(T,T.indexOf(k),x=>'#x-type-'+x,x=>TP[x])}};

XF.croise=k=>{const m=k.match(/^(\d{4})-([HVAC])$/);if(!m)return;const d=+m[1],t=m[2],L=CH.filter(c=>decOf(c)===d&&c.t===t);if(!L.length)return;
 return{title:`${TP[t]} des années ${d}`,sub:`${L.length} fiche${L.length>1?'s':''}`,bg:TC[t],html:links([['#x-dec-'+d,`Années ${d}`],['#x-type-'+t,TP[t]]])+sec('Personnages',charBox(L))+barSec('Leurs créateurs',creRows(L,10))+barSec('Leurs équipes',teamRows(L,8))+listBtn({d,t},'Voir dans la liste des personnages')}};

XF.createur=k=>{const rank=tally(CH,creOf),e=rank.find(r=>slug(r[0])===k);if(!e)return;const n=e[0],L=CH.filter(c=>creOf(c).includes(n)),S=byYear(L),i=rank.indexOf(e);
 const co=tally(L,creOf).filter(r=>r[0]!==n).slice(0,8).map(([x,v])=>[x,v,GREY,'#x-createur-'+slug(x)]);
 const sg=SAGAS.filter(x=>x[3].split(',').map(s=>s.trim()).includes(n));
 return{title:n,sub:`${L.length} personnage${L.length>1?'s':''} parmi les fiches`,bg:'#2b2b33',html:rich(XD.createur?.[k],'Portrait')+facts([['Rang',`${rankOf(rank,n)} sur ${rank.length} créateurs`],['Première création',`${S[0].n} (${S[0].y})`],['Plus récente',`${S[S.length-1].n} (${S[S.length-1].y})`]])+sec('Ses personnages',charBox(L))+barSec('Par décennie',decRows(L).filter(r=>r[1]))+barSec('Par type',typeRows(L,t=>'#x-type-'+t).filter(r=>r[1]))+barSec('Co-créateurs les plus fréquents',co)+barSec('Équipes de ses personnages',teamRows(L,8))+sec('Sagas des comics auxquelles ce nom est associé',sagaLinks(sg))+around(rank,i,x=>'#x-createur-'+slug(x[0]),x=>x[0])}};

XF.phase=k=>{const p=PHASES.find(x=>String(x[0])===k);if(!p)return;const all=MCU.map((m,i)=>i).filter(i=>MCU[i][3]===p[0]),works=all.filter(i=>FILMS[MCU[i][0]]),out=all.filter(i=>iso(MCU[i][1])<=today).length;
 const list=`<ul class="xl">${all.map(i=>`<li><a href="#f-${fSlug(i)}">${esc(MCU[i][0])}</a> <span class="small">${KL[MCU[i][2]]} · ${fmt(MCU[i][1])}${iso(MCU[i][1])>today?' (à venir)':''}</span></li>`).join('')}</ul>`;
 return{title:`Phase ${p[0]}`,sub:`${esc(p[2])} · ${esc(p[1])}`,bg:p[3],html:rich(XD.phase?.[k],'Ce qui s’y joue')+facts([['Œuvres',`${all.length}, dont ${out} déjà sortie${out>1?'s':''}`],...workKinds.map(([c,l])=>[l[0].toUpperCase()+l.slice(1),String(all.filter(i=>MCU[i][2]===c).length)])])+sec('Les œuvres, dans l’ordre de sortie',list)+barSec('Personnages les plus présents (nombre d’œuvres)',onScreen(works,12))+barSec('Lieux les plus vus',placeRows(works,10))+around(PHASES,PHASES.indexOf(p),x=>'#x-phase-'+x[0],x=>`Phase ${x[0]}`)}};

const tvFranchise=k=>{const [nom,diff,col]=TGR[k],l=tvOf(k),court=['os','tf','lego','risingc','spverse','exc','mka','uc','mhq','jouets','jv','venomv','mhqc'].includes(k);
 const list=w=>`<ul class="xl">${w.map(i=>`<li><a href="#f-${fSlug(i)}">${esc(OE[i][0])}</a> <span class="small">${KL[OE[i][2]]} · ${fmt(OE[i][1])}</span></li>`).join('')}</ul>`;
 return{title:nom,sub:`${esc(diff)} · ${hSpan(l)}`,bg:col,html:rich(XD.franchise?.[k],'Ce qui s’y joue')+sec(court?'La collection':isA(l[0])&&l.some(i=>!'AM'.includes(OE[i][2]))?'Les œuvres':'La série',facts([[k==='spverse'||(!isA(l[0])&&OE[l[0]][2]==='C')?'Studio':'Diffuseur',diff],['Contenu',tvCount(l)]]))+sec('Dans l’ordre de diffusion',list(l))+barSec('Personnages les plus présents',onScreen(l,12))+barSec('Lieux les plus vus',placeRows(l,10))+around(isA(l[0])?taKeys:tlKeys,(isA(l[0])?taKeys:tlKeys).indexOf(k),x=>'#x-franchise-'+x,x=>TGR[x][0])}};
XF.franchise=k=>{if(tgKeys.includes(k))return tvFranchise(k);if(!hgKeys.includes(k))return;const [nom,studio,col]=HGR[k],l=horsOf(k),out=l.filter(i=>iso(OE[i][1])<=today).length,us=[...new Set(l.map(fUniv))];
 const list=w=>`<ul class="xl">${w.map(i=>`<li><a href="#f-${fSlug(i)}">${esc(OE[i][0])}</a> <span class="small">${OE[i][2]==='A'?'Animation':'Film'} · ${fmt(OE[i][1])}${iso(OE[i][1])>today?' (à venir)':''}</span></li>`).join('')}</ul>`;
 return{title:nom,sub:`${esc(studio)} · ${hSpan(l)}`,bg:col,html:rich(XD.franchise?.[k],'Ce qui s’y joue')+sec('La série',facts([['Studio',studio],['Films',out<l.length?`${l.length}, dont ${out} déjà sorti${out>1?'s':''}`:String(l.length)]]))+sec('Univers',links(us.map(u=>[uHref(u),wName(u)])))+sec('Les films, dans l’ordre de sortie',list(l))+(HSTORY[k]?`<h4>Dans l’ordre de l’histoire ${bh(HNOTE[k])}</h4>${list(inStory(l))}`:'')+barSec('Personnages les plus présents (nombre de films)',onScreen(l,12))+barSec('Lieux les plus vus',placeRows(l,10))+around(hgKeys,hgKeys.indexOf(k),x=>'#x-franchise-'+x,x=>HGR[x][0])}};

const STATS={
 decennies:['Les décennies en détail',()=>{const D=decades(),T=Object.keys(TP);let cum=0;
  return barSec('Fiches par décennie',decRows(CH,d=>'#x-dec-'+d))+sec('Croisement décennie et type',xtable(T.map(t=>[TP[t],'#x-type-'+t]),D.map(d=>[`Années ${d}`,'#x-dec-'+d,T.map(t=>[CH.filter(c=>decOf(c)===d&&c.t===t).length,`#x-croise-${d}-${t}`])])))+barSec('Cumul au fil des décennies',D.map(d=>{cum+=CH.filter(c=>decOf(c)===d).length;return[`Fin des années ${d}`,cum,blue,'#x-dec-'+d]}),CH.length)+barSec('Les dix années les plus riches',tally(CH,c=>c.y).slice(0,10).map(([y,v])=>[String(y),v,'var(--red)','#x-annee-'+y]))}],
 types:['Les types en détail',()=>{const T=Object.keys(TP),lv=COSMO.map((c,i)=>i).filter(i=>CH.some(c=>(c.l??COSMO.length-1)===i));
  return barSec('Répartition',typeRows(CH,t=>'#x-type-'+t))+facts(T.map(t=>[TP[t],pct(CH.filter(c=>c.t===t).length)]))+sec('Croisement niveau cosmique et type',xtable(T.map(t=>[TP[t],'#x-type-'+t]),lv.map(i=>[COSMO[i][0],'#x-cosmo-'+slug(COSMO[i][0]),T.map(t=>[CH.filter(c=>(c.l??COSMO.length-1)===i&&c.t===t).length,''])])))+sec('Croisement équipe et type',xtable(T.map(t=>[TP[t],'#x-type-'+t]),tally(CH,c=>c.g).slice(0,12).map(([g])=>[TEAMS[g][0],'#x-team-'+g,T.map(t=>[CH.filter(c=>c.g.includes(g)&&c.t===t).length,''])])))}],
 createurs:['Tous les créateurs',()=>{const all=tally(CH,creOf),duos=tally(CH,c=>{const l=creOf(c).sort((a,b)=>a.localeCompare(b,'fr')),o=[];l.forEach((a,i)=>l.slice(i+1).forEach(b=>o.push(a+' et '+b)));return o}).slice(0,10);
  return `<p>${all.length} noms sont crédités dans les fiches ; un personnage compte pour chacun de ses créateurs. Touchez un nom pour sa fiche.</p>`+barSec('Les duos les plus fréquents',duos.map(([d,v])=>[d,v,purple,'#x-createur-'+slug(d.split(' et ')[0])]))+barSec('Classement complet',all.map(([n,v],i)=>[n,v,i<2?'var(--red)':GREY,'#x-createur-'+slug(n)]))}],
 mcu:['Le MCU en chiffres',()=>{const years=tally(MCU,m=>m[1].slice(0,4)).sort((a,b)=>a[0].localeCompare(b[0]));
  return `<div class="bsec">${phaseRows()}</div>`+sec('Phases et formats',xtable(workKinds.map(([,l])=>[l,'']),PHASES.map(p=>[`Phase ${p[0]}`,'#x-phase-'+p[0],workKinds.map(([k])=>[MCU.filter(m=>m[3]===p[0]&&m[2]===k).length,''])])))+barSec('Sorties par année',years.map(([y,v])=>[y,v,blue,'#x-annee-'+y]))+barSec('Personnages les plus présents (nombre d’œuvres)',onScreen(MW_,20))+barSec('Lieux les plus vus',placeRows(MW_,15))}],
 'sony-fox':['Les films hors MCU en chiffres',()=>{const year=i=>+OE[i][1].slice(0,4),dec=i=>Math.floor(year(i)/10)*10,D=[...new Set(HF.map(dec))].sort((a,b)=>a-b),studio=i=>HSTU[OE[i][0]]||HGR[OE[i][3]][1].split(',')[0];
  return `<p>Les longs métrages Marvel hors MCU (Sony, Fox, New Line et d’autres studios), films annoncés compris. Touchez une barre ou le nom d’une série pour sa fiche.</p>`+barSec('Films par série',horsRows())+sec('Séries et décennies de sortie',xtable(D.map(d=>[`Années ${d}`,'']),hgKeys.map(k=>[HGR[k][0],'#x-franchise-'+k,D.map(d=>[horsOf(k).filter(i=>dec(i)===d).length,''])])))+sec('Studios et formats',xtable([['Prises de vues réelles',''],['Animation','']],tally(HF,studio).map(([s])=>[s,'',['F','A'].map(f=>[HF.filter(i=>studio(i)===s&&OE[i][2]===f).length,''])])))+barSec('Sorties par année',tally(HF,year).sort((a,b)=>a[0]-b[0]).map(([y,v])=>[String(y),v,blue,'#x-annee-'+y]))+barSec('Films par univers',tally(HF,fUniv).map(([u,v])=>[wName(u),v,purple,uHref(u)]))+barSec('Personnages les plus présents (nombre de films)',onScreen(HF,20))+barSec('Lieux les plus vus',placeRows(HF,15))}],
 equipes:['Toutes les équipes',()=>{const all=Object.keys(TEAMS).map(g=>[g,teamN(g)]).sort((a,b)=>b[1]-a[1]),T=Object.keys(TP);
  return barSec('Classement complet',all.map(([g,v])=>[TEAMS[g][0],v,TEAMS[g][3],'#x-team-'+g]))+sec('Composition par type',xtable(T.map(t=>[TP[t],'#x-type-'+t]),all.map(([g])=>[TEAMS[g][0],'#x-team-'+g,T.map(t=>[CH.filter(c=>c.g.includes(g)&&c.t===t).length,''])])))+barSec('Personnages passés par le plus d’équipes',[...CH].sort((a,b)=>b.g.length-a.g.length||parNom(a,b)).slice(0,12).map(c=>[nomL(c),c.g.length,TC[c.t],'#p-'+c.s]))}]};
XF.stats=k=>{if(!Object.hasOwn(STATS,k))return;const [title,f]=STATS[k];return{title,sub:'En chiffres · calculé à partir des fiches de cette page',bg:'#3b2a6e',html:f()}};

/* ---------- TROUS NOIRS (liste) ---------- */
function bhList(){const items=[];VERSES.filter(v=>v.b).forEach(v=>items.push([`Multivers · ${v.n}`,v.b,'#u-'+v.id]));COSMO.filter(c=>c[3]).forEach(c=>items.push([`Cosmologie · ${c[0]}`,c[3],'#cosmologie']));SAGAS.filter(s=>s[6]).forEach(s=>items.push([`Saga · ${s[1]}`,s[6],'#sagas']));CONFL.filter(x=>x[10]).forEach(x=>items.push([`Affrontement · ${x[2]}`,x[10],'#x-conflit-'+x[0]]));MCU.filter(m=>m[5]).forEach(m=>items.push([`MCU · ${m[0]}`,m[5],'#mcu']));HORS.forEach(x=>{const n=FILMS[x[0]][6];if(n)items.push([`Hors MCU · ${x[0]}`,n,'#f-'+slug(x[0])])});CH.filter(c=>c.b).forEach(c=>items.push([`Personnage · ${nomL(c)}`,c.b,'#p-'+c.s]));CH.filter(c=>/vérifier/.test(c.a)).forEach(c=>items.push([`Donnée · ${nomL(c)}`,'Numéro de première apparition à confirmer.','#p-'+c.s]));
 $('#bhList').innerHTML=items.map(i=>`<li><a href="${i[2]}"><b>${esc(i[0])}</b></a> : ${esc(i[1])}</li>`).join('');$('#trous-noirs .lead').insertAdjacentHTML('beforeend',` ${items.length} trous noirs recensés.`)}

/* ---------- RECHERCHE GLOBALE ---------- */
/* Tout ce qui a une fiche (et le glossaire) ; recherche.js s'occupe de l'affichage */
function searchIndex(){const L=[],add=(group,href,title,sub,keys,text,noms)=>L.push({group,href,title,sub,keys:keys||[],text:text||'',noms:noms||[]});
 CH.forEach(c=>add('Personnages','#p-'+c.s,nomL(c),/inconnu/i.test(c.r)||c.r===c.n?'':c.r,[c.r,...(BIO[c.n]?.ali||[])],c.o+' '+c.p,[c.n,nomC(c),c.vo].filter(Boolean)));
 W_.forEach(i=>{const m=OE[i];add('Films et séries','#f-'+fSlug(i),m[0],`${KL[m[2]]}${isH(i)?' '+HGR[m[3]][1].split(',')[0]:isT(i)?' '+TGR[m[3]][1]:''} · ${m[1].slice(0,4)}`,[FILMS[m[0]][1]],FILMS[m[0]][2])});
 Object.entries(TEAMS).forEach(([k,t])=>add('Équipes','#x-team-'+k,t[0],'Équipe',[],t[2]));
 Object.entries(PLACES).forEach(([t,[l,kind,,di]])=>l.forEach(p=>add('Lieux et mondes',`#x-${t}-${slug(p[0])}`,lieuL(p[0]),kind,[],p[di],[p[0],VOL[p[0]]].filter(Boolean))));
 LIEUX.forEach(p=>add('Lieux et mondes',placeHref(p.n),lieuL(p.n),LK[p.k][0],[],pDesc(p.n),[p.n,VOL[p.n]].filter(Boolean)));
 VERSES.forEach(v=>add('Univers','#x-verse-'+v.id,v.n,vNum(v),[v.num,'Terre '+v.num,SH[v.id]],v.d));
 SAGAS.forEach(x=>add('Sagas des comics','#x-saga-'+slug(x[0]+' '+x[1]),x[1],String(x[0]),[x[3]],x[4]));
 CONFL.forEach(x=>add('Affrontements','#x-conflit-'+x[0],x[2],`${CG[x[3]][0]} · ${x[1]}`,[x[6],...x[9].map(c=>c[0])],x[7]));
 HIST.forEach(h=>add('Grandes dates','#x-hist-'+slug(h[0]+' '+h[1]),h[1],String(h[0]),[String(h[0])],h[2]));
 GEMS.forEach(g=>add('Gemmes, espèces et cosmologie','#x-gem-'+slug(g[0]),'Gemme : '+g[0],'Gemme de l’infini',[g[0],'pierre '+g[0]],g[3]));
 SPEC.forEach(x=>add('Gemmes, espèces et cosmologie','#x-species-'+slug(x[0]),x[0],'Espèce ou peuple',[],x[1]));
 COSMO.forEach(c=>add('Gemmes, espèces et cosmologie','#x-cosmo-'+slug(c[0]),c[0],'Cosmologie',[],c[2]));
 tally(CH,creOf).forEach(([n,v])=>add('Créateurs','#x-createur-'+slug(n),n,`${v} personnage${v>1?'s':''}`));
 ERAS.forEach(e=>add('Époques, années et chiffres','#x-era-'+e[0],e[1],'Époque des comics'));
 PHASES.forEach(p=>add('Époques, années et chiffres','#x-phase-'+p[0],'Phase '+p[0],`MCU · ${p[1]}`,[],p[2]));
 tgKeys.forEach(k=>add('Époques, années et chiffres','#x-franchise-'+k,TGR[k][0],`${!isA(tvOf(k)[0])?'Séries et courts métrages':tvOf(k).every(i=>OE[i][2]==='A')?'Série animée':tvOf(k).every(i=>OE[i][2]==='M')?'Motion comics':'Animation : séries, courts et spéciaux'} · ${TGR[k][1]}`,[],XD.franchise?.[k]?.txt[0]||''));
 hgKeys.forEach(k=>add('Époques, années et chiffres','#x-franchise-'+k,HGR[k][0],`Série de films · ${HGR[k][1]}`,[],XD.franchise?.[k]?.txt[0]||''));
 decades().forEach(d=>add('Époques, années et chiffres','#x-dec-'+d,'Années '+d,'Décennie',[String(d)]));
 new Set([...CH.map(c=>c.y),...HIST.map(h=>h[0]),...SAGAS.map(x=>x[0]),...OE.map(m=>+m[1].slice(0,4))]).forEach(y=>add('Époques, années et chiffres','#x-annee-'+y,String(y),'Année'));
 Object.entries(TP).forEach(([k,n])=>add('Époques, années et chiffres','#x-type-'+k,n,'Type de personnage'));
 Object.entries(STATS).forEach(([k,[t]])=>add('Époques, années et chiffres','#x-stats-'+k,t,'En chiffres'));
 GLOSS.forEach(g=>add('Glossaire','#g-'+slug(g[0]),g[0],'Définition',[],g[1]));
 return L}
const publishIndex=()=>{if(CH.length)document.dispatchEvent(new CustomEvent('um:index',{detail:searchIndex()}))};
/* La Timeline n'attend pas les biographies, le plus gros fichier : elles lui apportent ensuite les autres noms et les liens avec les gemmes */
const publieTimeline=()=>{if(CH.length&&(XD.team||xErr))document.dispatchEvent(new CustomEvent('um:timeline',{detail:donneesTimeline}))};
const publieBios=()=>document.dispatchEvent(new CustomEvent('um:bios',{detail:{noms:CH.filter(c=>BIO[c.n]?.ali?.length).map(c=>['#p-'+c.s,BIO[c.n].ali]),
 liens:CH.flatMap(c=>(BIO[c.n]?.sig||[]).filter(x=>x[2]).map(x=>[x[2],'#p-'+c.s]))}}));

/* ---------- TIMELINE ---------- */
/* Tout ce qui a une fiche, avec sa date de publication ou de sortie et sa branche (un univers, ou « edit » pour le monde réel) ;
   timeline.js s'occupe du dessin. Un élément : h adresse de sa fiche, c calque, n nom court, l nom complet, y année, m fraction de
   l'année quand la date est connue, d date affichée, b branche, t sorte, s résumé, col couleur, img() images, rep repère quand
   l'élément n'a pas de date à lui : il est alors placé au premier élément daté qui le concerne, et sa carte le dit */
function donneesTimeline(){
 const items=[],par=new Map(),branches=new Map(),liens=new Map(),noms=new Map(CH.map(c=>[c.n,c]));
 const an=t=>+(String(t).match(/\d{4}/)||[0])[0],perso=c=>'#p-'+c.s,oeuvre=i=>'#f-'+fSlug(i);
 const branche=u0=>{const u=String(u0).split(' → ')[0],v=VERSES.find(x=>x.id===u)||VERSES.find(x=>x.num===u)||VERSES.find(x=>x.id===U_ALIAS[u]),id=v?v.id:u;
  if(!branches.has(id))branches.set(id,{id,n:v?v.n:uName(u),num:v?vNum(v):'',k:v?v.k:/TVA/.test(u)?'f':'c',h:v?'#x-verse-'+v.id:uHref(u)});return id};
 branches.set('edit',{id:'edit',n:'Le monde réel : éditeur et créateurs',num:'',k:'e',h:''});
 const add=o=>{if(!par.has(o.h)){items.push(o);par.set(o.h,o)}};
 const lier=(a,b)=>{if(a===b||!par.has(a)||!par.has(b))return;for(const [p,q] of [[a,b],[b,a]]){if(!liens.has(p))liens.set(p,new Set());liens.get(p).add(q)}};
 const image=(c,t)=>{if(!c)return[];const e=enVue(c,t);return e.i?[[e.i,e.ix]]:[]};
 const fraction=d=>d.length<7?undefined:(+d.slice(5,7)-1+((+d.slice(8)||15)-1)/31)/12;
 const premier=l=>[...l].sort(byDate)[0],tot=l=>l.filter(Boolean).sort((a,b)=>a.y-b.y)[0];
 /* Première œuvre dont le titre est cité dans un texte ; « Avengers » ne compte pas dans « Avengers : Infinity War » */
 const citees=t=>{let r=String(t);return W_.filter(i=>r.includes(OE[i][0])).sort((a,b)=>OE[b][0].length-OE[a][0].length).filter(i=>{const la=r.includes(OE[i][0]);if(la)r=r.replaceAll(OE[i][0],'|');return la})},citee=t=>premier(citees(t));
 const ouOeuvre=(i,rep)=>({y:+OE[i][1].slice(0,4),m:fraction(OE[i][1]),b:branche(fUniv(i)),de:oeuvre(i),rep:`${rep} : ${OE[i][0]} (${OE[i][1].slice(0,4)})`});
 const ouPerso=(c,rep)=>({y:c.y,b:ouNe(c),rep:`${rep} : ${nomC(c)} (${c.y})`});
 /* Un personnage propre à un univers d'écran, mais venu de comics plus anciens que cet univers, est né sur le tronc */
 const ouNe=c=>{const b=branche(c.u),v=VERSES.find(x=>x.id===b);return v&&v.k!=='c'&&c.y<an(v.y)?'616':b};
 branche('616');
 VERSES.forEach(v=>add({h:'#x-verse-'+v.id,c:'u',n:v.n,l:v.n,y:an(v.y),d:'Depuis '+v.y,b:branche(v.id),t:`Univers · ${vNum(v)}`,s:v.d,ini:SH[v.id]||v.n}));
 CH.forEach(c=>add({h:perso(c),c:'p',ty:c.t,n:nomC(c),l:nomL(c),alt:[c.n,c.r],y:c.y,d:premiere(c),b:ouNe(c),t:TN[c.t],s:c.o,ini:ini(nomC(c)),img:()=>image(c),vu:t=>image(c,t)}));
 W_.forEach(i=>{const m=OE[i],f=FILMS[m[0]],anime=isA(i)||m[2]==='A';
  add({h:oeuvre(i),c:anime?'a':m[2]==='F'?'f':'s',n:m[0],l:m[0],y:+m[1].slice(0,4),m:fraction(m[1]),d:(iso(m[1])>today?'Prévu : ':'')+fmt(m[1]),b:branche(fUniv(i)),t:KL[m[2]]+(isT(i)?' · '+TGR[m[3]][1]:isH(i)?' · '+HGR[m[3]][1].split(',')[0]:' · MCU'),s:f[2],img:()=>image(cast(i).map(n=>noms.get(n)).find(c=>c?.i),m[0])})});
 SAGAS.forEach(g=>{const h='#x-saga-'+slug(g[0]+' '+g[1]),pe=(XD.saga?.[slug(g[0]+' '+g[1])]?.pers||[]).map(p=>resolve(p).c).filter(Boolean);
  add({h,c:'g',n:g[1],l:g[1],y:g[0],d:String(g[0]),b:'616',t:'Saga des comics',s:g[4],img:()=>image(pe[0],'comics')});pe.forEach(c=>lier(h,perso(c)))});
 CONFL.forEach(x=>{const i=OE.findIndex(m=>m[0]===x[8]);
  add({h:'#x-conflit-'+x[0],c:'k',n:x[2],l:x[2],...(i<0?{y:x[1],b:'616'}:{...ouOeuvre(i),rep:''}),d:String(x[1]),t:CG[x[3]][0],s:x[7],img:()=>x[9].slice(0,2).flatMap(([,l])=>image(noms.get(l[0]),sujetCf(x)))})});
 Object.entries(TEAMS).forEach(([k,t])=>add({h:'#x-team-'+k,c:'e',n:t[0],l:t[0],y:an(t[1]),d:t[1],b:'616',t:'Équipe ou organisation',s:t[2],ini:ini(t[0])}));
 HIST.forEach(h=>add({h:'#x-hist-'+slug(h[0]+' '+h[1]),c:'d',n:h[1],l:h[1],y:h[0],d:String(h[0]),b:'edit',t:'Grande date',s:h[2]}));
 ERAS.forEach(e=>add({h:'#x-era-'+e[0],c:'d',n:e[1].replace(/ \(.*/,''),l:e[1],y:e[2],d:'À partir de '+e[2],b:'edit',t:'Époque des comics',s:XD.era?.[e[0]]?.txt?.[0]||''}));
 PHASES.forEach(p=>{const l=MW_.filter(i=>MCU[i][3]===p[0]);add({h:'#x-phase-'+p[0],c:'d',n:'Phase '+p[0],l:`Phase ${p[0]} du MCU`,...ouOeuvre(premier(l)),rep:'',d:p[1],t:p[2],s:XD.phase?.[p[0]]?.txt?.[0]||''})});
 [...tgKeys.map(k=>[k,TGR[k],tvOf(k)]),...hgKeys.map(k=>[k,HGR[k],horsOf(k)])].forEach(([k,[nom,qui],l])=>{const h='#x-franchise-'+k;
  add({h,c:'q',n:nom,l:nom,...ouOeuvre(l[0]),rep:'',d:hSpan(l),t:'Série d’œuvres · '+qui,s:XD.franchise?.[k]?.txt?.[0]||''});l.forEach(i=>lier(h,oeuvre(i)))});
 /* Lieux, espèces, gemmes, cosmologie et créateurs : pas de date propre dans l'application, sauf « Première apparition » de trois espèces */
 const lieu=(h,n,sorte,txt,fi)=>{const f=premier(placeFilms(n)),c=tot((fi?.pers||[]).map(p=>resolve(p).c));
  const o=f!==undefined?ouOeuvre(f,'Placé à la première œuvre où il apparaît'):c&&ouPerso(c,'Placé au premier personnage cité dans sa fiche');
  if(o)add({h,c:'l',n,l:lieuL(n),alt:[VOL[n]||''],...o,d:String(o.y),t:sorte,s:txt});placeFilms(n).forEach(i=>lier(h,oeuvre(i)));(fi?.pers||[]).forEach(p=>{const q=resolve(p).c;if(q)lier(h,perso(q))})};
 Object.entries(PLACES).forEach(([t,[l,sorte,,di]])=>l.forEach(p=>lieu(`#x-${t}-${slug(p[0])}`,p[0],sorte,p[di],XD[t]?.[slug(p[0])])));
 LIEUX.forEach(p=>lieu(placeHref(p.n),p.n,LK[p.k][0],pDesc(p.n)||XD.lieu?.[slug(p.n)]?.txt?.[0]||'',XD.lieu?.[slug(p.n)]));
 SPEC.forEach((e,i)=>{const h='#x-species-'+slug(e[0]),l=SPCH[i].f.map(n=>noms.get(n)).filter(Boolean),pa=(XD.species?.[slug(e[0])]?.inf||[]).find(x=>x[0]==='Première apparition'),c=tot(l),f=citee(e.join(' '));
  const o=pa?{y:an(pa[1]),b:'616',rep:''}:c?ouPerso(c,'Placé au premier de ses membres qui a une fiche'):f!==undefined&&ouOeuvre(f,'Placé à la première œuvre citée dans sa fiche');
  if(o)add({h,c:'x',n:e[0],l:e[0],...o,d:pa?pa[1]:String(o.y),t:'Espèce ou peuple',s:e[1]});l.forEach(c=>lier(h,perso(c)))});
 GEMS.forEach(g=>{const h='#x-gem-'+slug(g[0]),f=citee(g[4]);if(f!==undefined)add({h,c:'x',n:'Gemme : '+g[0],l:'Gemme : '+g[0],...ouOeuvre(f,'Placé à la première œuvre du MCU citée dans sa fiche'),d:OE[f][1].slice(0,4),t:'Gemme de l’infini',s:g[3]});
  if(f!==undefined)lier(h,oeuvre(f))});
 COSMO.forEach((e,i)=>{const h='#x-cosmo-'+slug(e[0]),l=cosCh(i),c=tot(l);if(c)add({h,c:'x',n:e[0],l:e[0],...ouPerso(c,'Placé au premier personnage de ce niveau'),b:'616',d:String(c.y),t:'Cosmologie',s:e[2]})});
 const crees=new Map();CH.forEach(c=>creOf(c).forEach(n=>{if(!crees.has(n))crees.set(n,[]);crees.get(n).push(c)}));
 crees.forEach((l,n)=>{const c=tot(l),h='#x-createur-'+slug(n);add({h,c:'c',n,l:n,...ouPerso(c,'Placé à sa première création parmi les fiches'),b:'edit',d:String(c.y),t:'Créateur',s:`${l.length} personnage${l.length>1?'s':''} parmi les fiches`,ini:ini(n)});l.forEach(c=>lier(h,perso(c)))});
 /* Liens montrés en arcs autour de l'élément choisi */
 W_.forEach(i=>{const h=oeuvre(i),u=branche(fUniv(i));new Set(cast(i)).forEach(n=>{const c=noms.get(n);if(c)lier(h,perso(c))});lier(h,'#x-verse-'+u);if(i<MCU.length)lier(h,'#x-phase-'+MCU[i][3])});
 CH.forEach(c=>{c.g.forEach(g=>lier(perso(c),'#x-team-'+g));if(c.u!=='616')lier(perso(c),'#x-verse-'+branche(c.u))});
 CONFL.forEach(x=>{const h='#x-conflit-'+x[0],i=OE.findIndex(m=>m[0]===x[8]);dansConfl(x).forEach(n=>{const c=noms.get(n);if(c)lier(h,perso(c))});lier(h,i<0?'#x-saga-'+x[8]:oeuvre(i))});
 REL.forEach(([a,b])=>lier('#x-verse-'+a,'#x-verse-'+b));
 /* Réapparitions : [élément, œuvre ou saga où il revient]. Un lieu ou un personnage est montré à chaque œuvre où on le voit, une gemme à chaque
    œuvre citée dans sa fiche, un personnage à chaque saga ou affrontement, un créateur à chaque année où il crée */
 const retours=[];
 W_.forEach(i=>{const h=oeuvre(i);placesIn(i).forEach(n=>retours.push([placeHref(n),h]));new Set(cast(i)).forEach(n=>{const c=noms.get(n);if(c)retours.push([perso(c),h])})});
 GEMS.forEach(g=>citees(g[4]).forEach(i=>retours.push(['#x-gem-'+slug(g[0]),oeuvre(i)])));
 const deja=new Set();SAGAS.forEach(g=>{const k=slug(g[0]+' '+g[1]);(XD.saga?.[k]?.pers||[]).forEach(p=>{const c=resolve(p).c;if(c&&!deja.has(k+c.n)){deja.add(k+c.n);retours.push([perso(c),'#x-saga-'+k])}})});
 CONFL.filter(x=>!ecranCf(x)).forEach(x=>new Set(dansConfl(x)).forEach(n=>{const c=noms.get(n);if(c&&!deja.has(x[8]+n))retours.push([perso(c),'#x-conflit-'+x[0]])}));
 crees.forEach((l,n)=>{const vues=new Set();byYear(l).forEach(c=>{if(!vues.has(c.y)){vues.add(c.y);retours.push(['#x-createur-'+slug(n),perso(c)])}})});
 const annees=new Set([...CH.map(c=>c.y),...HIST.map(h=>h[0]),...SAGAS.map(g=>g[0]),...[...MW_,...HF,...TV].map(i=>+OE[i][1].slice(0,4))]);
 return{items,branches:[...branches.values()],liens,retours,annees,epoques:ERAS.map(e=>({k:e[0],n:e[1].replace(/ \(.*/,''),de:e[2],a:e[3],c:ECOL[e[0]]}))}}

/* ---------- CHARGEMENT DES FICHES ---------- */
const kp=$$('#kpis b');kp[2].textContent=SAGAS.length;
const getJSON=u=>fetch(u,{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()});
const manque=err=>"Les détails n'ont pas pu être chargés ("+err.message+"). Rechargez la page.",rouvre=re=>{if(CH.length&&re.test(location.hash))route()};
const textes=getJSON('fiches.json').then(x=>{XD=x;rivUI()}).catch(err=>{xErr=manque(err)}).finally(()=>{publieTimeline();rouvre(/^#[xf]-/)});kp[3].textContent=MCU.filter(m=>iso(m[1])<=today).length;
/* Le visiteur a-t-il déjà pris la main sur la page ? */
let touche=false;['pointerdown','wheel','touchstart','keydown'].forEach(t=>addEventListener(t,()=>{touche=true},{once:true,passive:true}));
const persos=fetch('chars.json',{cache:'no-cache'}).then(async r=>{if(!r.ok)throw new Error(r.status);const rd=r.body.getReader();let got=0,ch=[];for(;;){const {done,value}=await rd.read();if(done)break;ch.push(value);got+=value.length;$('#loadMsg').textContent=`Chargement des fiches… ${Math.round(got/1024)} Ko reçus`}const txt=new TextDecoder().decode(new Uint8Array(await new Blob(ch).arrayBuffer()));return JSON.parse(txt)}).then(data=>{
 CH=data.map(c=>({...c,s:slug(c.n)}));$('#loadMsg').remove();kp[1].textContent=CH.length;
 const us=[...new Set(CH.map(c=>c.u))].sort((a,b)=>a==='616'?-1:b==='616'?1:a.localeCompare(b));$('#fU').insertAdjacentHTML('beforeend',us.map(u=>`<option value="${esc(u)}">${esc(uName(u))}</option>`).join(''));
 const ds=[...new Set(CH.map(c=>Math.floor(c.y/10)*10))].sort();$('#fD').insertAdjacentHTML('beforeend',ds.map(d=>`<option value="${d}">Années ${d}</option>`).join(''));
 teamsUI();charts();filt();bhList();drawCf();rivUI();showVerse('616');drawPyr();cos(cosI);selectVerse(curV);route();publishIndex();publieTimeline();
 /* La page vient de s'allonger : le navigateur, qui défilait vers la section demandée, s'est arrêté trop tôt */
 /* Différé d'une micro-tâche : les boutons des listes repliées, qui allongent aussi la page, sont alors affichés */
 const cible=document.getElementById(location.hash.slice(1));queueMicrotask(()=>{if(!touche&&cible?.matches('section'))cible.scrollIntoView({behavior:'instant'})});
 addEventListener('claude:export',e=>e.detail.setRows('#cGrid',CH.map(c=>({Nom:nomL(c),'Identité':c.r,Type:TN[c.t],Univers:c.u,'1re apparition':premiere(c),'Créateurs':c.c,Origine:c.o,Pouvoirs:c.p,'À l\'écran':c.m,'Équipes':c.g.map(g=>TEAMS[g][0]).join(', '),'Trou noir':c.b}))));
}).catch(err=>{$('#loadMsg').textContent="Les fiches n'ont pas pu être chargées ("+err.message+"). Rechargez la page.";bhList()});
/* Le défilement n'est animé qu'une fois la page à sa taille : un glissement encore en cours quand elle s'allonge dépasse la section demandée */
persos.then(()=>setTimeout(()=>document.documentElement.classList.add('doux')));
/* Les biographies passent en dernier, pour laisser le débit au reste, sauf si la page s'ouvre sur un personnage */
(/^#p-/.test(location.hash)?Promise.resolve():Promise.all([textes,persos])).then(()=>getJSON('bios.json')).then(b=>{BIO=b},err=>{bErr=manque(err)})
 .then(()=>Promise.all([textes,persos])).then(()=>{publishIndex();publieBios();rouvre(/^#p-/)});
}

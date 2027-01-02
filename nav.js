/* Navigation : des onglets, et une section à la fois. L'accueil réunit le titre et la Timeline. */
{
const main=document.getElementById('contenu'),onglets=document.querySelector('nav.onglets'),sous=document.querySelector('nav.sous'),
 groupes=[...sous.children],titre=document.getElementById('titreVue');
document.getElementById('plusListe').innerHTML=[...sous.querySelector('[data-onglet="plus"]').children].map(a=>`<li><a href="${a.hash}">${a.textContent}</a></li>`).join('');
const ongletDe=id=>id==='accueil'||id==='timeline'?'accueil':id==='plus'?'plus':sous.querySelector(`a[href="#${id}"]`)?.parentNode.dataset.onglet;
/* La section qu'une adresse désigne, ou rien : une fiche s'ouvre par-dessus la section affichée.
   Les termes du glossaire et les univers sont cités avant que leur élément existe */
const sectionDe=h=>{if(!h)return'accueil';if(/^[pfx]-/.test(h)||h==='rechercher')return null;
 if(h.startsWith('u-'))return'multivers';if(h.startsWith('g-'))return'glossaire';
 return document.getElementById(h)?.closest('#contenu>section')?.id||null};
let vue=null,recul=false;
/* Page ouverte directement sur une fiche : la section du dessous sera choisie à sa fermeture */
let direct=/^#[pfx]-/.test(location.hash);
const places={};
function montrer(id){const o=ongletDe(id);if(!o)return false;
 const cle=o==='accueil'?'accueil':id;if(cle===vue)return false;vue=cle;
 const vues=o==='accueil'?['accueil','timeline']:[id];
 document.documentElement.dataset.onglet=o;
 document.querySelectorAll('#contenu>section').forEach(s=>s.toggleAttribute('data-vu',vues.includes(s.id)));
 onglets.querySelectorAll('a').forEach(a=>a.dataset.onglet===o?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
 sous.hidden=o==='accueil'||id==='plus';
 /* Chaque écran a son titre de niveau 1, pour un lecteur d'écran ; l'accueil a le sien, visible */
 titre.hidden=o==='accueil';
 titre.textContent=sous.querySelector(`a[href="#${id}"]`)?.textContent||'Plus';
 groupes.forEach(g=>{g.hidden=g.dataset.onglet!==o;
  g.querySelectorAll('a').forEach(a=>a.hash==='#'+id?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'))});
 const choisi=sous.querySelector('[aria-current]');
 if(choisi&&!sous.hidden)choisi.parentNode.scrollLeft=choisi.offsetLeft-40;
 return true}
function aller(e){const id=sectionDe(location.hash.slice(1));if(!id)return;direct=false;
 if(!montrer(id)){
  /* Fiche refermée par Retour : Chrome revient parfois en haut de la section, la page reste où elle était */
  if(recul&&/#[pfx]-/.test(e?.oldURL))scrollTo({top:places[vue],behavior:'instant'});
  return}
 /* Retour ramène à l'endroit quitté ; un lien ou un onglet commence en haut */
 scrollTo({top:recul?places[vue]||0:0,behavior:'instant'});
 const f=document.activeElement;
 if(f&&f!==document.body&&!f.closest('dialog')&&!f.getClientRects().length)main.focus({preventScroll:true})}
window.navigation?.addEventListener('navigate',e=>{recul=e.navigationType==='traverse';places[vue]=scrollY});
/* Pour app.js : montrer la section d'un élément visé depuis une autre… */
window.umVoir=id=>{if(ongletDe(id)&&sectionDe(location.hash.slice(1))!==id){location.hash=id;aller()}};
/* … et donner à une fiche fermée sans revenir en arrière l'adresse de la section du dessous */
window.umRetour=defaut=>{if(direct){direct=false;if(defaut){montrer(defaut.slice(1));return defaut}return''}
 return vue==='accueil'?'':'#'+vue};
montrer('accueil');
const depart=sectionDe(location.hash.slice(1));if(depart)montrer(depart);
addEventListener('hashchange',aller);
}
/* Filtres : chaque groupe est replié derrière un bouton rond, comme « Partager » ; le choix reste écrit à côté */
{
const ICONE='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M3 5h18l-7 8.5V20l-4-2v-4.5z"/></svg>';
const $=s=>document.querySelector(s);
/* Le premier bouton d'un groupe est « tout » */
const choisi=g=>{const b=g.querySelector('button[aria-pressed="true"]');return b&&b!==g.querySelector('button')?b.textContent:''};
function replier(cible,nom,actif,avant){
 const ligne=document.createElement('div');ligne.className='filtre';
 ligne.innerHTML=`<span class="small" role="status"></span><button type="button" class="chip" aria-expanded="false" aria-controls="${cible.id}" aria-label="${nom}" title="${nom}">${ICONE}</button>`;
 cible.before(ligne);if(avant)ligne.prepend(avant);
 cible.classList.add('replie');cible.hidden=true;
 const b=ligne.querySelector('button'),etat=ligne.querySelector('[role="status"]');
 b.onclick=()=>{cible.hidden=!cible.hidden;b.setAttribute('aria-expanded',String(!cible.hidden))};
 const maj=()=>{const t=actif();if(etat.textContent!==t)etat.textContent=t;b.classList.toggle('actif',!!t)};
 new MutationObserver(maj).observe(cible,{subtree:true,childList:true,attributes:true,attributeFilter:['aria-pressed']});
 cible.addEventListener('change',maj);maj();return maj}
for(const[id,nom]of[['eraBtns','Filtrer par époque'],['sgDec','Filtrer les sagas par décennie'],['cfF','Filtrer les affrontements'],['gFilt','Filtrer par équipe']])
 replier($('#'+id),nom,()=>choisi($('#'+id)));
replier($('#pvFiltres'),'Filtrer le parcours',()=>{const n=$('#pvFiltres').querySelectorAll('button[aria-pressed="false"]').length;
 return n>1?`${n} filtres actifs`:n?'1 filtre actif':''});
const persos=$('#persoFiltres');
const maj=replier(persos,'Filtrer et trier les personnages',
 ()=>{const n=[...persos.querySelectorAll('select')].filter(s=>s.value&&!(s.id==='fS'&&s.value==='n')).length;return n>1?`${n} actifs`:n?'1 actif':''},$('#q'));
/* Un lien d'une fiche peut régler ces listes sans les toucher : le décompte affiché le signale */
new MutationObserver(maj).observe($('#cCount'),{childList:true,characterData:true,subtree:true});
}

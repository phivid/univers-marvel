/* Recherche globale. app.js fournit l'index par l'événement « um:index » :
   [{href, title, group, sub, keys (autres noms), text (résumé)}]
   Motif d'accessibilité « combobox » : le focus reste dans le champ, les flèches parcourent les résultats. */
{
const dlg=document.querySelector('#rech'),btn=document.querySelector('#rechBtn'),q=dlg.querySelector('input'),
 list=dlg.querySelector('[role=listbox]'),status=dlg.querySelector('[role=status]');
const PAGE=6;
/* Sans accents, casse ni ponctuation : « spiderman » trouve « Spider-Man » */
const norm=t=>String(t??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const tight=t=>t.replace(/ /g,'');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let index=[],opts=[],cur=0;
const full=new Set();

document.addEventListener('um:index',e=>{
 index=e.detail.map(x=>{const t=norm(x.title),k=(x.keys||[]).map(norm).filter(Boolean),all=[t,...k].join(' ');
  return{...x,t,tc:tight(t),k:k.map(tight),x:(x.noms||[]).map(n=>tight(norm(n))),all:' '+all,long:' '+all+' '+norm(x.text)}});
 if(dlg.open)render()});

/* Plus le score est petit, plus le résultat est pertinent ; -1 : écarté */
function score(e,s,sc,words){
 if(e.t===s||e.tc===sc||e.x.includes(sc))return 0;
 if(e.k.includes(sc))return 1;
 if(e.tc.startsWith(sc))return 2;
 if(words.every(w=>(' '+e.t).includes(' '+w)))return 3;
 if(sc.length<2)return -1;
 if(e.tc.includes(sc)||words.every(w=>e.t.includes(w)))return 4;
 if(words.every(w=>e.all.includes(' '+w))||e.k.some(k=>k.includes(sc)))return 5;
 /* Le texte des résumés n'est fouillé que pour des mots assez longs */
 return words.every(w=>w.length>=4&&e.long.includes(' '+w))?6:-1;
}
function find(s){
 const sc=tight(s),words=s.split(' '),groups=new Map();
 index.forEach((e,order)=>{const n=score(e,s,sc,words);if(n<0)return;
  if(!groups.has(e.group))groups.set(e.group,{name:e.group,best:n,order,items:[]});
  const g=groups.get(e.group);g.best=Math.min(g.best,n);g.items.push({...e,n})});
 const res=[...groups.values()].sort((a,b)=>a.best-b.best||a.order-b.order);
 res.forEach(g=>g.items.sort((a,b)=>a.n-b.n||a.title.localeCompare(b.title,'fr',{numeric:true})));
 return res;
}

function mark(i){
 cur=opts.length?(i+opts.length)%opts.length:0;
 opts.forEach((o,k)=>o.setAttribute('aria-selected',k===cur));
 if(opts.length){q.setAttribute('aria-activedescendant',opts[cur].id);opts[cur].scrollIntoView({block:'nearest'})}
 else q.removeAttribute('aria-activedescendant');
}
function render(){
 const s=norm(q.value),res=s?find(s):[];
 let h='',id=0,total=0;
 res.forEach((g,n)=>{total+=g.items.length;
  const shown=full.has(g.name)?g.items:g.items.slice(0,PAGE),rest=g.items.length-shown.length;
  h+=`<div role="group" aria-labelledby="rg${n}"><div class="rgt" id="rg${n}" role="presentation">${esc(g.name)} · ${g.items.length}</div>`
   +shown.map(e=>`<a role="option" tabindex="-1" id="ro${id++}" href="${esc(e.href)}"><b>${esc(e.title)}</b>${e.sub?` <span>${esc(e.sub)}</span>`:''}</a>`).join('')
   +(rest?`<div role="option" id="ro${id++}" class="rmore" data-more="${esc(g.name)}">Voir les ${rest} autres</div>`:'')+'</div>'});
 list.innerHTML=h;list.hidden=!h;
 q.setAttribute('aria-expanded',String(!!h));
 status.textContent=!index.length?'Chargement des fiches…':!s?'Tapez un nom : personnage, film, lieu, équipe, saga, année…'
  :total?`${total} résultat${total>1?'s':''}`:'Aucun résultat';
 opts=[...list.querySelectorAll('[role=option]')];
}

function open(){
 if(!dlg.open){dlg.showModal();full.clear();render();mark(0);list.scrollTop=0}
 q.focus();q.select();
}
function go(href){
 dlg.close();
 /* Même adresse : on redemande quand même l'affichage */
 if(location.hash===href)dispatchEvent(new HashChangeEvent('hashchange'));else location.hash=href;
}
function activate(o){
 if(!o)return;
 if(o.dataset.more){const at=opts.indexOf(o),top=list.scrollTop;full.add(o.dataset.more);render();list.scrollTop=top;mark(at);return}
 go(o.getAttribute('href'));
}

btn.addEventListener('click',open);
dlg.querySelector('.xbtn').addEventListener('click',()=>dlg.close());
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
addEventListener('hashchange',()=>{if(dlg.open)dlg.close()});
/* Raccourci « Rechercher » de l'application installée : ./#rechercher ouvre la recherche, puis l'adresse est nettoyée */
const raccourci=()=>{if(location.hash!=='#rechercher')return;history.replaceState(null,'',location.pathname+location.search);open()};
addEventListener('hashchange',raccourci);
raccourci();
q.addEventListener('input',()=>{full.clear();render();mark(0);list.scrollTop=0});
q.addEventListener('keydown',e=>{
 if(e.isComposing)return;
 if(e.key==='ArrowDown'){e.preventDefault();mark(cur+1)}
 else if(e.key==='ArrowUp'){e.preventDefault();mark(cur-1)}
 else if(e.key==='Enter'){e.preventDefault();activate(opts[cur])}
 else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(q.value){q.value='';render();mark(0)}else dlg.close()}
});
list.addEventListener('click',e=>{const o=e.target.closest('[role=option]');
 /* Ctrl, Cmd ou Maj + clic : laisser le navigateur ouvrir un nouvel onglet */
 if(!o||(o.href&&(e.ctrlKey||e.metaKey||e.shiftKey)))return;
 e.preventDefault();activate(o)});
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&!e.altKey&&!e.shiftKey&&e.key.toLowerCase()==='k'){e.preventDefault();open()}});
}

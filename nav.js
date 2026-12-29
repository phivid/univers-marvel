{
/* La barre ne montre que l'accueil (icône) ; toutes les autres sections sont dans le menu */
const more=document.querySelector('nav.menu .more'),btn=more.querySelector('button'),drop=more.querySelector('.drop');
const close=()=>{drop.hidden=true;btn.setAttribute('aria-expanded','false')};
btn.onclick=e=>{e.stopPropagation();const o=drop.hidden;drop.hidden=!o;btn.setAttribute('aria-expanded',String(o));if(o)drop.querySelector('a').focus()};
drop.addEventListener('click',e=>{if(e.target.closest('a'))close()});
document.addEventListener('click',e=>{if(!more.contains(e.target))close()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!drop.hidden){close();btn.focus()}});
}

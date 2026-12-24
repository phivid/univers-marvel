{
const nav=document.querySelector('nav.menu'),links=nav.querySelector('.links'),more=nav.querySelector('.more'),btn=more.querySelector('button'),drop=more.querySelector('.drop');
const close=()=>{drop.hidden=true;btn.setAttribute('aria-expanded','false')};
const fit=()=>{
 while(drop.firstElementChild)links.append(drop.firstElementChild);
 more.hidden=true;
 if(links.scrollWidth<=links.clientWidth){close();return}
 more.hidden=false;
 while(links.children.length&&links.scrollWidth>links.clientWidth)drop.prepend(links.lastElementChild);
};
btn.onclick=e=>{e.stopPropagation();const o=drop.hidden;drop.hidden=!o;btn.setAttribute('aria-expanded',String(o));if(o)drop.querySelector('a')?.focus()};
drop.addEventListener('click',e=>{if(e.target.closest('a'))close()});
document.addEventListener('click',e=>{if(!more.contains(e.target))close()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!drop.hidden){close();btn.focus()}});
new ResizeObserver(fit).observe(nav);
document.fonts?.ready.then(fit);
fit();
}

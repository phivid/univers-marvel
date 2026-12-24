/* Application installable « UM » : proposée sur smartphone seulement si elle n'est pas déjà installée */
{
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(()=>{});
const bar=document.getElementById('inst'),go=document.getElementById('instGo');let evt=null;
const installed=()=>matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches||navigator.standalone===true;
const mobile=matchMedia('(pointer: coarse)').matches;
const hide=()=>{bar.hidden=true};
document.getElementById('instX').onclick=hide;
/* Android / Chrome / Edge : le navigateur n'émet cet événement que si l'application n'est pas installée */
addEventListener('beforeinstallprompt',e=>{e.preventDefault();evt=e;if(mobile&&!installed()){go.hidden=false;bar.hidden=false}});
go.onclick=async()=>{if(!evt)return;evt.prompt();await evt.userChoice.catch(()=>{});evt=null;hide()};
addEventListener('appinstalled',hide);
/* iPhone / iPad : pas d'invite automatique, on explique la marche à suivre dans Safari */
const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
if(ios&&!installed()){document.getElementById('instTx').textContent="Touchez Partager, puis « Sur l'écran d'accueil ».";go.hidden=true;bar.hidden=false}
}

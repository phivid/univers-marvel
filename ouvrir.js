/* Un lien partagé finit par « #app » : la messagerie lit cette page pour son aperçu, le lecteur arrive dans l'application */
if(location.hash==='#app')location.replace(document.documentElement.dataset.appli);
/* Une image absente laisse son cadre vide, comme dans l'application */
addEventListener('error',e=>{if(e.target.matches?.('.pt-img img'))e.target.remove()},true);

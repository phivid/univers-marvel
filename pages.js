/* Adresse de la page publique d'une fiche : « #p-thor » → « personnages/thor/ ». Table partagée par le partage (app.js),
   le hors-ligne (sw.js) et la fabrication des pages (tests/pages.mjs). Une sorte absente d'ici n'a pas de page :
   années, décennies, types, créateurs et « En chiffres » ne sont que des regroupements */
self.UM_PAGES={p:'personnages',f:'films-et-series','x-team':'equipes','x-realm':'royaumes','x-space':'espace','x-earth':'terre','x-dim':'dimensions','x-lieu':'lieux','x-verse':'univers','x-saga':'sagas','x-conflit':'affrontements','x-hist':'dates','x-gem':'gemmes','x-species':'especes','x-cosmo':'cosmologie','x-era':'epoques','x-phase':'phases','x-franchise':'franchises'};
self.umPage=h=>{const m=h.match(/^#([pf]|x-[a-z]+)-([\w-]+)$/),d=m&&Object.hasOwn(self.UM_PAGES,m[1])&&self.UM_PAGES[m[1]];return d?`${d}/${m[2]}/`:null};
self.umFiche=chemin=>{const m=chemin.match(/^([a-z-]+)\/([\w-]+)\/(?:index\.html)?$/),k=m&&Object.keys(self.UM_PAGES).find(x=>self.UM_PAGES[x]===m[1]);return k?`#${k}-${m[2]}`:null};

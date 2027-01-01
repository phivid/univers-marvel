/* Visuels Instagram : le titre du sujet en lettrage d'onomatopée, comme un « BOOM ! », sur un fond de comics.
   Tout est dessiné en SVG : ni personnage, ni image, ni logo de Marvel (demandé le 1er janvier 2027). */
export const W = 1080, H = 1350;
const ENCRE = '#0b0a14', f = n => Math.round(n * 10) / 10;

/* Hasard reproductible : la même fiche donne toujours le même dessin */
export function alea(graine) {
  let a = 2166136261;
  for (const c of graine) a = Math.imul(a ^ c.codePointAt(0), 16777619);
  return (min = 0, max = 1) => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return min + ((t ^ t >>> 14) >>> 0) / 4294967296 * (max - min); };
}

/* rayons (deux tons), bulle (bord, cœur), lettres (haut, bas), tranche des lettres */
export const PALETTES = {
  explosion: ['#ffe11a', '#ffae00', '#e5132b', '#ffffff', '#ff5a3c', '#c8001e', '#ffd000'],
  foudre: ['#0b2a94', '#1553e0', '#00c8ff', '#ffffff', '#fff533', '#ff9500', '#e5132b'],
  toxique: ['#3a0ca3', '#6420dc', '#7dff2a', '#1d0b45', '#e6ff3d', '#22c04f', '#ff2e88'],
  pop: ['#ff2e88', '#ff66ab', '#ffe600', '#ffffff', '#2ad9ff', '#0a5fe0', '#14206b'],
  cosmique: ['#14063d', '#2e1080', '#c026ff', '#ffe3ff', '#ffffff', '#3fdcff', '#ff2e88'],
  braise: ['#ff4a00', '#ff8a1f', '#101c50', '#3a62ff', '#ffffff', '#ffe14d', '#e5132b']
};

export function atelier(graine, palette = 'explosion') {
  const r = alea(graine), [ton1, ton2, bord, coeur, haut, bas, tranche] = PALETTES[palette], k = {W, H, r, encre: ENCRE, ton1, ton2, bord, coeur, haut, bas, tranche};
  /* Lumière, ombre et couleur des éléments repris ci-dessous */
  const chaud = haut, froid = bord, costume = ton1, clair = bord;
  let n = 0;
  const id = p => `${p}${++n}`, tour = (q, d) => `M${q.map(p => p.map(f).join(' ')).join('L')}${d ? '' : 'Z'}`;
  k.forme = (points, fond, trait = 0) => `<path d="${tour(points)}" fill="${fond}"${trait ? ` stroke="${ENCRE}" stroke-width="${trait}" stroke-linejoin="round"` : ''}/>`;

  /* Rayons alternés de deux tons, autour d'un point */
  k.soleil = (x, y, nombre = 18) => { const d = r(0, 1); return `<rect width="${W}" height="${H}" fill="${ton2}"/><g fill="${ton1}">${[...Array(nombre)].map((_, i) => { const a = (i + d) / nombre * 2 * Math.PI, b = a + Math.PI / nombre; return `<path d="${tour([[x, y], [x + Math.cos(a) * 1900, y + Math.sin(a) * 1900], [x + Math.cos(b) * 1900, y + Math.sin(b) * 1900]])}"/>`; }).join('')}</g>`; };

  /* Rayons qui partent d'un point : vitesse, choc, lumière */
  k.rayons = (x, y, {nombre = 46, vide = 300, couleur = ENCRE, opacite = .8, largeur = 26} = {}) => `<g fill="${couleur}" opacity="${opacite}">${[...Array(nombre)].map((_, i) => { const a = (i + r(-.4, .4)) / nombre * 2 * Math.PI, d = vide * r(.8, 1.7), l = largeur * r(.3, 1) / 1600; return `<path d="${tour([[x + Math.cos(a) * d, y + Math.sin(a) * d], [x + Math.cos(a - l) * 1700, y + Math.sin(a - l) * 1700], [x + Math.cos(a + l) * 1700, y + Math.sin(a + l) * 1700]])}"/>`; }).join('')}</g>`;

  /* Trame d'imprimerie : points de plus en plus gros dans la direction demandée */
  k.trame = (x, y, w, h, {couleur = ENCRE, pas = 16, sens = 'bas', force = .62, opacite = .5} = {}) => { let s = ''; for (let j = 0; j * pas * .87 < h; j++) for (let i = 0; i * pas < w; i++) { const X = i * pas + (j % 2) * pas / 2, Y = j * pas * .87, t = {bas: Y / h, haut: 1 - Y / h, droite: X / w, gauche: 1 - X / w}[sens], R = pas * force * t; if (R > .9) s += `M${f(x + X - R)} ${f(y + Y)}a${f(R)} ${f(R)} 0 1 0 ${f(2 * R)} 0a${f(R)} ${f(R)} 0 1 0 ${f(-2 * R)} 0`; } return `<path d="${s}" fill="${couleur}" opacity="${opacite}"/>`; };

  /* Bulle d'explosion : pointes irrégulières, bord coloré, cœur clair et tramé */
  k.bulle = (x, y, rx, ry, {pointes = 17, creux = .74} = {}) => { const L = [...Array(pointes * 2)].map((_, i) => [(i + r(-.28, .28)) / pointes * Math.PI, i % 2 ? creux * r(.92, 1.04) : r(.94, 1.2)]), e = q => L.map(([a, m]) => [x + Math.cos(a) * rx * q * m, y + Math.sin(a) * ry * q * m]), c = id('bulle'), D = tour(e(.8)); return `<g transform="translate(18 24)">${k.forme(e(1), ENCRE, 26)}</g>` + k.forme(e(1), bord, 16) + `<clipPath id="${c}"><path d="${D}"/></clipPath>` + k.forme(e(.8), coeur, 11) + `<g clip-path="url(#${c})">${k.trame(x - rx, y - ry * .2, rx * 2, ry * 1.2, {couleur: bord, pas: 21, opacite: .75})}</g>`; };

  /* Nuages de fumée tout en rondeurs, en couronne */
  k.fumee = (x, y, rx, ry, {nombre = 15, taille = 150, couleur = '#fff'} = {}) => { const B = [...Array(nombre)].map((_, i) => { const a = (i + r(-.3, .3)) / nombre * 2 * Math.PI; return [x + Math.cos(a) * rx, y + Math.sin(a) * ry, taille * r(.65, 1.15)]; }), c = (e, q, dx = 0, dy = 0) => `<g fill="${q}">${B.map(b => `<circle cx="${f(b[0] + dx)}" cy="${f(b[1] + dy)}" r="${f(b[2] + e)}"/>`).join('')}</g>`; return c(13, ENCRE) + c(0, bord) + c(-16, couleur, -9, -13); };

  /* Énergie : amas de bulles noires bordées de lumière */
  k.energie = (x, y, rayon, {nombre = 150, couleur = froid} = {}) => { const B = [...Array(nombre)].map(() => { const a = r(0, 6.283), d = rayon * r(.62, 1.15); return [x + Math.cos(a) * d, y + Math.sin(a) * d, rayon * r(.01, .03 + .05 * r() ** 2)]; }), c = (e, q) => `<g fill="${q}">${B.map(b => `<circle cx="${f(b[0])}" cy="${f(b[1])}" r="${f(b[2] + e)}"/>`).join('')}</g>`; return c(7, couleur) + c(3, '#fff') + c(0, ENCRE); };

  /* Éclair en zigzag, du plus large au plus fin */
  k.eclair = (x1, y1, x2, y2, {largeur = 20, couleur = froid, branches = 3} = {}) => { const ligne = (a, b, c, d, m) => [...Array(m + 1)].map((_, i) => { const t = i / m, e = i && i < m ? Math.hypot(c - a, d - b) * .09 : 0; return [a + (c - a) * t + r(-e, e), b + (d - b) * t + r(-e, e)]; }); const L = ligne(x1, y1, x2, y2, 8), B = [...Array(branches)].map((_, i) => { const p = L[2 + i * 2 % 6]; return ligne(p[0], p[1], p[0] + r(-170, 170), p[1] + r(50, 190), 4); });
    const g = (w, c, o = 1) => `<g fill="none" stroke="${c}" stroke-linejoin="bevel" opacity="${o}"><path d="${tour(L, 1)}" stroke-width="${w}"/>${B.map(b => `<path d="${tour(b, 1)}" stroke-width="${w * .45}"/>`).join('')}</g>`; return `<g filter="url(#lueur)">${g(largeur * 1.7, couleur, .75)}</g>` + g(largeur, couleur) + g(largeur * .42, '#fff'); };

  /* Éclats et poussière projetés */
  k.eclats = (x, y, rayon, {nombre = 34, couleur = ENCRE, taille = 20} = {}) => [...Array(nombre)].map(() => { const a = r(0, 6.283), d = rayon * r(.5, 1.5), t = taille * r(.25, 1), X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d; return k.forme([0, 1, 2, 3].map(i => { const b = a + i * 1.57 + r(-.4, .4), q = t * (i % 2 ? .45 : 1.3); return [X + Math.cos(b) * q, Y + Math.sin(b) * q]; }), couleur); }).join('');

  /* Immeubles : façade dans l'ombre, tranche éclairée, fenêtres allumées */
  k.ville = (sol, hauteur, {couleur = costume, lumiere = chaud, cote = 'droite', fenetres = .35, largeur = [80, 170], trait = 5} = {}) => { let x = -30, s = ''; while (x < W + 20) { const w = r(...largeur), h = hauteur * r(.45, 1), y = sol - h, e = w * .2, g = cote === 'droite'; s += `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h + 20)}" fill="${couleur}" stroke="${ENCRE}" stroke-width="${trait}"/><rect x="${f(g ? x + w - e : x)}" y="${f(y)}" width="${f(e)}" height="${f(h + 20)}" fill="${lumiere}" opacity=".85"/>`;
      if (r() < .35) s += `<path d="M${f(x + w / 2)} ${f(y)}v${f(-r(30, 90))}" stroke="${ENCRE}" stroke-width="6"/>`;
      for (let Y = y + 18; Y < sol - 14; Y += 27) for (let X = x + (g ? 14 : e + 12); X < x + w - (g ? e : 0) - 16; X += 22) if (r() < fenetres) s += `<rect x="${f(X)}" y="${f(Y)}" width="10" height="15" fill="${r() < .8 ? lumiere : froid}"/>`;
      x += w + r(-6, 8); } return s; };

  /* Planète en croissant */
  k.planete = (x, y, rayon, {couleur = clair, anneau = false} = {}) => { const q = id('pl'); return `<clipPath id="${q}"><circle cx="${x}" cy="${y}" r="${rayon}"/></clipPath><circle cx="${x}" cy="${y}" r="${rayon}" fill="${ENCRE}" stroke="${ENCRE}" stroke-width="10"/><g clip-path="url(#${q})"><circle cx="${f(x + rayon * .3)}" cy="${f(y - rayon * .22)}" r="${rayon}" fill="${couleur}"/>${k.trame(x - rayon, y - rayon, rayon * 2, rayon * 2, {sens: 'gauche', pas: 18, opacite: .6})}<circle cx="${f(x - rayon * .07)}" cy="${f(y + rayon * .05)}" r="${f(rayon * 1.03)}" fill="none" stroke="${chaud}" stroke-width="${f(rayon * .09)}" mask="url(#droite)"/></g>${anneau ? `<ellipse cx="${x}" cy="${y}" rx="${f(rayon * 1.7)}" ry="${f(rayon * .36)}" transform="rotate(-18 ${x} ${y})" fill="none" stroke="${ENCRE}" stroke-width="${f(rayon * .17)}" pathLength="100" stroke-dasharray="56 44" stroke-dashoffset="4"/><ellipse cx="${x}" cy="${y}" rx="${f(rayon * 1.7)}" ry="${f(rayon * .36)}" transform="rotate(-18 ${x} ${y})" fill="none" stroke="${chaud}" stroke-width="${f(rayon * .1)}" pathLength="100" stroke-dasharray="56 44" stroke-dashoffset="4"/>` : ''}`; };
  k.etoiles = (nombre = 130) => `<g fill="#fff">${[...Array(nombre)].map(() => `<circle cx="${f(r(0, W))}" cy="${f(r(0, H))}" r="${f(r(.8, 3.6))}"/>`).join('')}</g>`;

  return k;
}

/* Fonds : le centre de l'action est au milieu du titre */
const X = 540, Y = 545;
export const FONDS = {
  explosion: k => k.soleil(X, Y) + k.trame(0, 800, k.W, 550, {pas: 24, opacite: .3}) + k.rayons(X, Y, {nombre: 40, vide: 560, opacite: .9}) + k.fumee(X, Y, 440, 430) + k.bulle(X, Y, 610, 570) + k.eclats(X, Y, 560, {nombre: 46, taille: 26}),
  foudre: k => k.soleil(X, Y, 14) + k.trame(0, 0, k.W, 700, {sens: 'haut', pas: 24, opacite: .45}) + k.eclair(60, 0, 250, 420, {largeur: 40}) + k.eclair(1030, 0, 830, 400, {largeur: 44}) + k.eclair(120, 1340, 300, 760, {largeur: 34}) + k.eclair(1000, 1340, 800, 760, {largeur: 38}) + k.bulle(X, Y, 600, 540, {pointes: 13, creux: .62}) + k.eclats(X, Y, 560, {nombre: 40, taille: 24}),
  ville: k => k.soleil(X, Y, 20) + k.trame(0, 0, k.W, 620, {sens: 'haut', pas: 24, opacite: .25}) + k.ville(1360, 760, {couleur: k.ton1, lumiere: k.ton2, fenetres: .2, largeur: [120, 220]}) + k.ville(1360, 480, {couleur: k.encre, lumiere: k.bord, largeur: [110, 200]}) + k.bulle(X, Y, 600, 530) + k.eclats(X, Y, 560, {nombre: 34, taille: 24}),
  cosmos: k => k.soleil(X, Y, 12) + k.etoiles(210) + k.planete(930, 190, 190, {anneau: true}) + k.planete(110, 1010, 150) + k.energie(X, Y, 500, {nombre: 320}) + k.bulle(X, Y, 590, 520, {pointes: 21}) + k.eclats(X, Y, 560, {nombre: 36, taille: 24, couleur: '#fff'}),
  choc: k => k.soleil(X, Y, 24) + k.rayons(X, Y, {nombre: 90, vide: 500, opacite: .95, largeur: 34}) + k.trame(0, 0, k.W, k.H, {sens: 'droite', pas: 26, opacite: .22}) + k.bulle(X, Y, 640, 590, {pointes: 12, creux: .58}) + k.eclats(X, Y, 540, {nombre: 70, taille: 34})
};
export const FOND = {affrontements: 'choc', sagas: 'choc', lieux: 'ville', terre: 'ville', espace: 'cosmos', univers: 'cosmos', dimensions: 'cosmos', cosmologie: 'cosmos', gemmes: 'cosmos', royaumes: 'foudre'};
const esc = s => s.replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[c]);

/* S'exécute dans la page : coupe le titre en lignes, donne à chacune la plus grande taille possible, puis pose les lettres
   une à une, en éventail. Une précision entre parenthèses passe dans un bandeau. Renvoie la taille de la plus petite ligne */
export async function lettrer(titre) {
  await Promise.all(['100px Bangers', '700 37px "Source Sans 3"'].map(p => document.fonts.load(p, 'AÉŌé’…')));
  let [, grand, petit = ''] = /^(.+?)(?:\s*\(([^()]+)\))?$/.exec(titre.replace(/\s+/g, ' ').replace(/ ([:;!?»])/g, '\u00a0$1')) || [0, titre];
  /* Un long sous-titre va aussi dans le bandeau */
  const coupe = grand.indexOf('\u00a0: ');
  if (coupe > 0 && grand.length > 24) { petit = [grand.slice(coupe + 3), petit].filter(Boolean).join(' · '); grand = grand.slice(0, coupe); }
  const c = document.createElement('canvas').getContext('2d'); c.font = '100px Bangers';
  const mots = grand.toLocaleUpperCase('fr').split(/ |(?<=-)/), larg = s => [...s].reduce((a, q) => a + c.measureText(q).width + 4, 0), LARGE = 930, HAUT = petit ? 590 : 670, ECART = .86;
  /* Après un trait d'union, pas d'espace */
  const lier = L => L.reduce((s, m) => s + (s && !s.endsWith('-') ? ' ' : '') + m, '');
  const coupes = (L, n) => n === 1 ? [[lier(L)]] : L.slice(0, L.length - n + 1).flatMap((_, i) => coupes(L.slice(i + 1), n - 1).map(q => [lier(L.slice(0, i + 1)), ...q]));
  let mieux = null;
  for (let n = 1; n <= Math.min(5, mots.length); n++) for (const lignes of coupes(mots, n)) {
    let T = lignes.map(l => Math.min(430, LARGE / larg(l) * 100 / 1.09));
    const mini = Math.min(...T); T = T.map(t => Math.min(t, mini * 1.55));
    const h = T.reduce((a, t) => a + t * ECART, 0), e = Math.min(1, HAUT / h); T = T.map(t => t * e);
    const note = lignes.reduce((a, l, i) => a + larg(l) * T[i] * T[i], 0) * Math.min(...T);
    if (!mieux || note > mieux.note) mieux = {note, lignes, T};
  }
  const {lignes, T} = mieux, total = T.reduce((a, t) => a + t * ECART, 0), ns = 'http://www.w3.org/2000/svg', G = document.getElementById('lettres');
  /* Un titre court s'étire en hauteur */
  const etire = Math.max(1, Math.min(1.45, HAUT * .66 / total));
  let y = 545 - total * etire / 2 - (petit ? 40 : 0);
  let gauche = 1080, droite = 0;
  lignes.forEach((l, j) => {
    const t = T[j], L = [...l], taille = i => { const u = L.length > 1 ? i / (L.length - 1) * 2 - 1 : 0; return [u, t * (j % 2 ? 1 + .1 * u * u : 1.1 - .1 * u * u)]; };
    const W = L.map((q, i) => larg(q) * taille(i)[1] / 100), somme = W.reduce((a, b) => a + b, 0);
    y += t * ECART * etire;
    let x = 532 - somme / 2;
    gauche = Math.min(gauche, x); droite = Math.max(droite, x + somme);
    L.forEach((q, i) => {
      const [u, s] = taille(i), e = document.createElementNS(ns, 'text'), pente = lignes.length > 2 ? .5 : 1;
      e.textContent = q; e.setAttribute('font-size', s); e.setAttribute('text-anchor', 'middle');
      e.setAttribute('transform', `translate(${x + W[i] / 2} ${y - t * .04 + (u * u - .5) * t * .07 * pente + (i % 2 ? 1 : -1) * t * .018}) rotate(${u * 4 * pente + (i % 2 ? 2.2 : -2.2)}) scale(1 ${etire})`);
      G.append(e); x += W[i];
    });
  });
  if (petit) {
    const b = document.getElementById('precision'); b.textContent = petit; b.style.top = y + 30 + 'px';
    for (let t = 62; b.scrollWidth > 860 && t > 30; t -= 2) b.style.fontSize = t + 'px';
  } else document.getElementById('precision').remove();
  const a = document.querySelector('.accroche');
  if (a) { const s = document.createRange(); s.selectNodeContents(a); a.style.width = Math.ceil(s.getBoundingClientRect().width) + 66 + 'px'; }
  return {lignes, bandeau: petit, taille: Math.min(...T), gauche, droite, bas: y, accroche: a ? a.offsetHeight : 0};
}

/* Affiche complète : fond, lettrage, accroche et mention. « lettrer » met ensuite le titre en place */
export function affiche({accroche, fond, palette, base}) {
  const [, , , , haut, bas, tranche] = PALETTES[palette], pile = (n, plus) => [...Array(n + 1)].map((_, i) => `<use href="#lettres" x="${(n - i) * 1.5}" y="${(n - i) * 2}" ${plus}/>`).join('');
  return `<!DOCTYPE html><html lang="fr"><meta charset="utf-8"><link rel="stylesheet" href="${base}fonts/fonts.css"><style>
@font-face{font-family:Bangers;src:url(${base}tests/polices/bangers-latin-ext.woff2) format('woff2');unicode-range:U+0100-0151, U+0154-02BA, U+1E00-1EFF}
@font-face{font-family:Bangers;src:url(${base}tests/polices/bangers-latin.woff2) format('woff2');unicode-range:U+0000-00FF, U+0131, U+0152-0153, U+2000-206F}
*{box-sizing:border-box;margin:0}body{width:${W}px;height:${H}px;overflow:hidden;position:relative;background:${ENCRE}}svg{position:absolute;inset:0}text{font-family:Bangers}
#precision{position:absolute;left:50%;transform:translateX(-50%) rotate(-4deg);font:400 62px/1 Bangers;color:#fff;background:${ENCRE};border:5px solid #fff;outline:7px solid ${ENCRE};padding:13px 30px 9px;white-space:nowrap}
.accroche{position:absolute;left:58px;bottom:100px;font:700 38px/1.24 "Source Sans 3";color:#14121c;background:#ffe95c;border:7px solid ${ENCRE};box-shadow:11px 11px 0 ${ENCRE};padding:15px 26px 18px;max-width:920px;text-wrap:balance}
.marque{position:absolute;left:46px;top:46px;font:400 34px/1 Anton;color:#fff;background:#d01020;border:5px solid ${ENCRE};padding:11px 16px;transform:rotate(-2deg)}
.mention{position:absolute;right:40px;bottom:38px;font:600 23px/1 "Source Sans 3";color:#fff;background:${ENCRE};padding:9px 14px 11px}</style>
<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg"><defs>
<filter id="lueur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>
<filter id="plume" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="6"/></filter>
<linearGradient id="fondu" x1="0" y1="0" x2="1" y2="0"><stop offset=".45" stop-color="#000"/><stop offset=".6" stop-color="#fff"/></linearGradient><mask id="droite" maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill="url(#fondu)"/></mask>
<linearGradient id="encre" x1="0" y1="0" x2="0" y2="1"><stop offset=".3" stop-color="${haut}"/><stop offset=".78" stop-color="${bas}"/></linearGradient>
<pattern id="points" width="15" height="15" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="7.5" cy="7.5" r="3.6" fill="${ENCRE}"/></pattern>
<linearGradient id="descente" x1="0" y1="0" x2="0" y2="1"><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset=".8" stop-color="#fff"/></linearGradient>
<g id="lettres"></g>
<mask id="ombre" maskUnits="userSpaceOnUse" width="${W}" height="${H}"><use href="#lettres" fill="url(#descente)"/></mask>
<mask id="reflet" maskUnits="userSpaceOnUse" width="${W}" height="${H}"><use href="#lettres" fill="#fff" stroke="#000" stroke-width="13"/><use href="#lettres" x="7" y="9" fill="#000" stroke="#000" stroke-width="13"/></mask></defs>
<g filter="url(#plume)">${fond}</g>
<g transform="rotate(-4 540 545)" stroke-linejoin="round">${pile(14, `fill="#fff" stroke="#fff" stroke-width="44"`)}${pile(14, `fill="${ENCRE}" stroke="${ENCRE}" stroke-width="30"`)}${pile(14, `fill="${tranche}" stroke="${tranche}" stroke-width="9"`)}
<use href="#lettres" fill="${ENCRE}" stroke="${ENCRE}" stroke-width="15"/><use href="#lettres" fill="url(#encre)"/><rect width="${W}" height="${H}" fill="url(#points)" opacity=".34" mask="url(#ombre)"/><rect width="${W}" height="${H}" fill="#fff" mask="url(#reflet)"/></g>
<rect x="11" y="11" width="${W - 22}" height="${H - 22}" fill="none" stroke="${ENCRE}" stroke-width="22"/><rect x="25" y="25" width="${W - 50}" height="${H - 50}" fill="none" stroke="#fff" stroke-width="6"/></svg>
<div class="marque">UNIVERS MARVEL</div><div id="precision"></div>${accroche ? `<p class="accroche">${esc(accroche)}</p>` : ''}<div class="mention">Encyclopédie non officielle · Visuel original</div>`;
}

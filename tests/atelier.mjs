/* Atelier de dessin des visuels Instagram : des scènes originales dans un style de comics récent (encrage épais, ombres
   franches, deux lumières, trames et éclats), dessinées en SVG. Ni image, ni logo, ni visage d'acteur n'y entre.
   Une scène est une fonction (k) => SVG, où k réunit les outils ci-dessous et la palette ; voir « scenes/bayville.mjs ». */
export const W = 1080, H = 1350;
const ENCRE = '#0b0a14', f = n => Math.round(n * 10) / 10;

/* Hasard reproductible : la même fiche donne toujours le même dessin */
export function alea(graine) {
  let a = 2166136261;
  for (const c of graine) a = Math.imul(a ^ c.codePointAt(0), 16777619);
  return (min = 0, max = 1) => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return min + ((t ^ t >>> 14) >>> 0) / 4294967296 * (max - min); };
}

/* ciel sombre, ciel clair, lumière chaude, lumière froide, costume, accent */
export const PALETTES = {
  crepuscule: ['#2a1052', '#f0386b', '#ffd166', '#4cc9f0', '#3a2a78', '#ff7b00'],
  nuit: ['#071b3f', '#1d6fd1', '#ffcf5c', '#5ce1ff', '#17366f', '#f72c4f'],
  braise: ['#3b0717', '#f2452a', '#ffe08a', '#ff8fa3', '#6e1027', '#ffb703'],
  toxique: ['#06302f', '#12a676', '#e8ff6b', '#4dffd2', '#0d4f57', '#b14cff'],
  cosmique: ['#16063d', '#8a2be2', '#ff9df5', '#58e6ff', '#3b1a86', '#ffd23f'],
  acier: ['#111c33', '#5f86ad', '#fff0c2', '#a8e6ff', '#2c3f60', '#ff4d3d']
};

/* Poses : chaque articulation dans un repère où le bassin est en (0, 0) ; tête vers -300, pieds vers 330 */
export const POSES = {
  debout: {tete: [4, -298], cou: [0, -250], ep: [[-76, -212], [76, -212]], co: [[-122, -112], [122, -112]], ma: [[-104, -6], [104, -6]], ha: [[-26, 0], [26, 0]], ge: [[-58, 158], [58, 158]], pi: [[-84, 326], [84, 326]]},
  envol: {tete: [44, -292], cou: [24, -246], ep: [[-52, -204], [92, -222]], co: [[-136, -140], [136, -322]], ma: [[-196, -60], [172, -432]], ha: [[-26, 0], [24, 0]], ge: [[-78, 146], [30, 128]], pi: [[-166, 286], [-50, 262]]},
  frappe: {tete: [52, -270], cou: [30, -230], ep: [[-54, -206], [88, -184]], co: [[-148, -214], [188, -176]], ma: [[-96, -296], [300, -190]], ha: [[-28, 0], [24, 4]], ge: [[-112, 128], [104, 122]], pi: [[-206, 288], [124, 300]]},
  accroupi: {tete: [30, -196], cou: [14, -158], ep: [[-66, -126], [78, -128]], co: [[-140, -40], [134, -24]], ma: [[-112, 74], [92, 84]], ha: [[-28, 0], [26, 0]], ge: [[-134, 18], [128, 6]], pi: [[-92, 142], [118, 146]]},
  garde: {tete: [20, -288], cou: [8, -242], ep: [[-70, -202], [78, -208]], co: [[-142, -128], [148, -146]], ma: [[-86, -218], [126, -258]], ha: [[-26, 0], [26, 0]], ge: [[-88, 148], [82, 142]], pi: [[-136, 318], [118, 322]]},
  pouvoir: {tete: [0, -302], cou: [0, -252], ep: [[-76, -216], [76, -216]], co: [[-158, -262], [158, -262]], ma: [[-216, -356], [216, -356]], ha: [[-26, 0], [26, 0]], ge: [[-52, 158], [60, 150]], pi: [[-74, 326], [92, 318]]}
};

export function atelier(graine, palette = 'crepuscule', fond = '') {
  const r = alea(graine), [sombre, clair, chaud, froid, costume, accent] = PALETTES[palette], k = {W, H, r, encre: ENCRE, sombre, clair, chaud, froid, costume, accent, fond: fond || accent};
  let n = 0;
  const id = p => `${p}${++n}`, tour = (q, d) => `M${q.map(p => p.map(f).join(' ')).join('L')}${d ? '' : 'Z'}`;

  k.trace = (d, fond, trait = 0, plus = '') => `<path d="${d}" fill="${fond}"${trait ? ` stroke="${ENCRE}" stroke-width="${trait}" stroke-linejoin="round" stroke-linecap="round"` : ''} ${plus}/>`;
  k.forme = (points, fond, trait = 0, plus = '') => k.trace(tour(points), fond, trait, plus);

  /* Ciel en dégradé, avec un foyer de lumière */
  k.ciel = (x = W / 2, y = 560, {haut = sombre, bas = clair, foyer = chaud, rayon = 620} = {}) => { const a = id('ciel'), b = id('foyer'); return `<defs><linearGradient id="${a}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${haut}"/><stop offset=".72" stop-color="${bas}"/><stop offset="1" stop-color="${haut}"/></linearGradient>
<radialGradient id="${b}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="${rayon}"><stop offset="0" stop-color="#fff"/><stop offset=".22" stop-color="${foyer}"/><stop offset=".62" stop-color="${foyer}" stop-opacity=".28"/><stop offset="1" stop-color="${foyer}" stop-opacity="0"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#${a})"/><rect width="${W}" height="${H}" fill="url(#${b})"/>`; };

  /* Rayons qui partent d'un point : vitesse, choc, lumière */
  k.rayons = (x, y, {nombre = 46, vide = 300, couleur = ENCRE, opacite = .8, largeur = 26} = {}) => `<g fill="${couleur}" opacity="${opacite}">${[...Array(nombre)].map((_, i) => { const a = (i + r(-.4, .4)) / nombre * 2 * Math.PI, d = vide * r(.8, 1.7), l = largeur * r(.3, 1) / 1600; return `<path d="${tour([[x + Math.cos(a) * d, y + Math.sin(a) * d], [x + Math.cos(a - l) * 1700, y + Math.sin(a - l) * 1700], [x + Math.cos(a + l) * 1700, y + Math.sin(a + l) * 1700]])}"/>`; }).join('')}</g>`;

  /* Trame d'imprimerie : points de plus en plus gros dans la direction demandée */
  k.trame = (x, y, w, h, {couleur = ENCRE, pas = 16, sens = 'bas', force = .62, opacite = .5} = {}) => { let s = ''; for (let j = 0; j * pas * .87 < h; j++) for (let i = 0; i * pas < w; i++) { const X = i * pas + (j % 2) * pas / 2, Y = j * pas * .87, t = {bas: Y / h, haut: 1 - Y / h, droite: X / w, gauche: 1 - X / w}[sens], R = pas * force * t; if (R > .9) s += `M${f(x + X - R)} ${f(y + Y)}a${f(R)} ${f(R)} 0 1 0 ${f(2 * R)} 0a${f(R)} ${f(R)} 0 1 0 ${f(-2 * R)} 0`; } return `<path d="${s}" fill="${couleur}" opacity="${opacite}"/>`; };

  /* Étoile d'impact */
  k.impact = (x, y, rayon, {couleur = chaud, pointes = 15, trait = 9, coeur = '#fff'} = {}) => { const e = (q, m) => [...Array(pointes * 2)].map((_, i) => { const a = i / pointes * Math.PI, d = rayon * q * (i % 2 ? m : r(.82, 1.25)); return [x + Math.cos(a) * d, y + Math.sin(a) * d]; }); return k.forme(e(1, .55), couleur, trait) + k.forme(e(.55, .5), coeur); };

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

  /* Membre : fuseau entre deux articulations */
  const fuseau = ([x1, y1], r1, [x2, y2], r2) => { const d = Math.hypot(x2 - x1, y2 - y1) || 1, a = Math.atan2(y2 - y1, x2 - x1), b = Math.acos(Math.max(-1, Math.min(1, (r1 - r2) / d))), p = (x, y, q, t) => `${f(x + Math.cos(t) * q)} ${f(y + Math.sin(t) * q)}`; return `M${p(x1, y1, r1, a + b)}A${r1} ${r1} 0 ${b < Math.PI / 2 ? 1 : 0} 1 ${p(x1, y1, r1, a - b)}L${p(x2, y2, r2, a - b)}A${r2} ${r2} 0 ${b > Math.PI / 2 ? 1 : 0} 1 ${p(x2, y2, r2, a + b)}Z`; };
  const entre = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  k.fuseau = fuseau;

  /* Personnage musclé, à contre-jour. Options : pose, corps (carrure : 1 homme massif, .8 silhouette fine), couleurs haut, bas, gants, bottes, masque,
     cape (couleur), cheveux (couleur ; longs, sauf « court: true »), yeux (couleur), devant et derriere (SVG dans le repère du personnage), miroir */
  k.heros = (x, y, echelle, {pose = 'debout', corps = 1, haut = costume, bas = haut, gants = accent, bottes = gants, masque = haut, cape, cheveux, court = false, yeux = '#fff', ceinture = chaud, devant = '', derriere = '', miroir = false, silhouette = false} = {}) => {
    const p = typeof pose === 'string' ? POSES[pose] : pose, c = corps, [e1, e2] = p.ep, [h1, h2] = p.ha, hc = [h1[0] - 20, h1[1]], hd = [h2[0] + 20, h2[1]];
    const ep = [entre(p.cou, e1, .55 + .45 * c), entre(p.cou, e2, .55 + .45 * c)];
    /* Membres : des fuseaux qui se renflent au muscle */
    const chaine = L => L.slice(1).map((q, i) => fuseau(L[i][0], f(L[i][1] * c), q[0], f(q[1] * c))).join('');
    const pieces = [], ajoute = (d, teinte) => pieces.push([d, teinte]);
    const bras = i => { const a = ep[i], b = p.co[i], m = p.ma[i], dx = (m[0] - b[0]) * .09, dy = (m[1] - b[1]) * .09;
      const avant = [[b, 20], [entre(b, m, .3), 26], [entre(b, m, .9), 15]], arriere = [[a, 33], [entre(a, b, .5), 29]];
      /* Même couleur : le membre est d'un seul tenant, sans anneau au coude */
      if (haut === gants) ajoute(chaine([...arriere, ...avant]), haut); else { ajoute(chaine([...arriere, [b, 20]]), haut); ajoute(chaine(avant), gants); }
      ajoute(chaine([[[m[0] - dx, m[1] - dy], 20], [[m[0] + dx, m[1] + dy], 22]]), gants); };
    const jambe = i => { const a = i ? hd : hc, g = p.ge[i], q = p.pi[i], s = Math.sign(q[0] - g[0] || (i ? 1 : -1)) || 1;
      const cuisse = [[[a[0] * .8, a[1] + 6], 44], [entre(a, g, .4), 42], [g, 26]], mollet = [[entre(g, q, .32), 31], [q, 15]];
      if (bas === bottes) ajoute(chaine([...cuisse, ...mollet]), bas); else { ajoute(chaine(cuisse), bas); ajoute(chaine([[entre(a, g, .93), 27], ...mollet]), bottes); }
      ajoute(`M${f(q[0] - 17 * s)} ${f(q[1] - 12)}L${f(q[0] + 16 * s)} ${f(q[1] - 12)}Q${f(q[0] + 30 * s)} ${f(q[1] + 4)} ${f(q[0] + 58 * s)} ${f(q[1] + 14)}L${f(q[0] + 58 * s)} ${f(q[1] + 27)}L${f(q[0] - 20 * s)} ${f(q[1] + 27)}Z`, bottes); };
    const [g, d] = ep, mil = [(g[0] + d[0]) / 2, (g[1] + d[1]) / 2], ta = c < .9 ? 34 : 46 * c, [cx, cy] = p.cou;
    const torse = `M${f(cx - 17)} ${f(cy - 8)}Q${f(cx - 24)} ${f(cy + 16)} ${f(g[0] - 6)} ${f(g[1] - 30 * c)}Q${f(g[0] - 20 * c)} ${f(g[1] + 20)} ${f(g[0] + 2)} ${f(g[1] + 72)}Q${f(-ta - 8)} ${f(mil[1] * .38)} ${f(-ta)} ${f(mil[1] * .22)}Q${f(-ta - 2)} -12 ${f(hc[0] - 14)} ${f(hc[1] + 18)}Q0 ${f(h1[1] + 66)} ${f(hd[0] + 14)} ${f(hd[1] + 18)}Q${f(ta + 2)} -12 ${f(ta)} ${f(mil[1] * .22)}Q${f(ta + 8)} ${f(mil[1] * .38)} ${f(d[0] - 2)} ${f(d[1] + 72)}Q${f(d[0] + 20 * c)} ${f(d[1] + 20)} ${f(d[0] + 6)} ${f(d[1] - 30 * c)}Q${f(cx + 24)} ${f(cy + 16)} ${f(cx + 17)} ${f(cy - 8)}Z`;
    jambe(0); jambe(1); ajoute(chaine([[p.cou, 20 / c], [[p.tete[0], p.tete[1] + 20], 18 / c]]), masque); ajoute(torse, haut); bras(0); bras(1);
    /* Encre autour de l'ensemble, aplats, ombre de chaque volume, puis double liseré sur le contour */
    const cadre = 'x="-700" y="-700" width="1400" height="1400"', masqueM = (m, dedans) => `<mask id="${m}" maskUnits="userSpaceOnUse" ${cadre}>${dedans}</mask>`, blanc = `<rect ${cadre} fill="#fff"/>`;
    const dessine = L => { const tout = L.map(([d]) => `<path d="${d}"/>`).join(''), contour = `<g fill="${ENCRE}" stroke="${ENCRE}" stroke-width="13" stroke-linejoin="round">${tout}</g>`; if (silhouette) return contour;
      return contour + L.map(([d, teinte]) => { const q = id('p'); return `<clipPath id="${q}"><path d="${d}"/></clipPath>${masqueM(q + 'm', blanc + `<path d="${d}" transform="translate(${f(20 * c)} -9)"/>`)}<g clip-path="url(#${q})"><path d="${d}" fill="${teinte}"/><path d="${d}" fill="${ENCRE}" opacity=".74" mask="url(#${q}m)"/></g>`; }).join('')
        + [[7, -2, froid], [-8, 5, chaud]].map(([dx, dy, teinte]) => { const m = id('m'); return masqueM(m, `<g fill="#fff">${tout}</g><g fill="#000" transform="translate(${dx} ${dy})">${tout}</g>`) + `<rect ${cadre} fill="${teinte}" mask="url(#${m})"/>`; }).join(''); };
    /* Modelé du buste */
    const o = entre(mil, [0, 0], .32), v = entre(mil, [0, 0], .62), m0 = entre(mil, [0, 0], .08), e = 58 * c;
    const muscles = silhouette ? '' : `<g fill="${ENCRE}" opacity=".78"><path d="M${f(o[0] - e)} ${f(o[1] - 16)}Q${f(o[0] - e * .5)} ${f(o[1] + 20)} ${f(o[0])} ${f(o[1])}Q${f(o[0] + e * .5)} ${f(o[1] + 20)} ${f(o[0] + e)} ${f(o[1] - 16)}Q${f(o[0] + e * .5)} ${f(o[1] + 32)} ${f(o[0])} ${f(o[1] + 12)}Q${f(o[0] - e * .6)} ${f(o[1] + 38)} ${f(o[0] - e)} ${f(o[1] - 16)}Z"/><path d="M${f(m0[0] - 2)} ${f(m0[1])}L${f(m0[0] + 3)} ${f(m0[1])}L${f(v[0] + 4)} ${f(v[1] + 56)}L${f(v[0] - 2)} ${f(v[1] + 56)}Z"/>${[-.1, .1, .28].map((t, i) => { const q = entre(mil, [0, 0], .56 + t), l = 30 * c - i * 3; return `<path d="M${f(q[0] - l)} ${f(q[1] - 5)}Q${f(q[0] - l / 2)} ${f(q[1] + 5)} ${f(q[0])} ${f(q[1])}Q${f(q[0] + l / 2)} ${f(q[1] + 5)} ${f(q[0] + l)} ${f(q[1] - 5)}Q${f(q[0] + l / 2)} ${f(q[1] + 11)} ${f(q[0])} ${f(q[1] + 5)}Q${f(q[0] - l / 2)} ${f(q[1] + 11)} ${f(q[0] - l)} ${f(q[1] - 5)}Z"/>`; }).join('')}</g>`;
    const [tx, ty] = p.tete, tete = `M${f(tx - 28)} ${f(ty - 12)}Q${f(tx - 28)} ${f(ty - 46)} ${f(tx)} ${f(ty - 46)}Q${f(tx + 28)} ${f(ty - 46)} ${f(tx + 28)} ${f(ty - 12)}L${f(tx + 25)} ${f(ty + 16)}L${f(tx + 13)} ${f(ty + 37)}Q${f(tx)} ${f(ty + 42)} ${f(tx - 13)} ${f(ty + 37)}L${f(tx - 25)} ${f(ty + 16)}Z`;
    /* Visage schématique, dans l'ombre : il ne cherche à ressembler à personne */
    const regard = silhouette ? '' : `<path d="M${f(tx - 24)} ${f(ty - 17)}L${f(tx - 2)} ${f(ty - 6)}L${f(tx + 24)} ${f(ty - 17)}L${f(tx + 22)} ${f(ty - 1)}L${f(tx + 5)} ${f(ty + 10)}L${f(tx + 2)} ${f(ty + 19)}L${f(tx - 5)} ${f(ty + 18)}L${f(tx - 3)} ${f(ty + 8)}L${f(tx - 22)} ${f(ty)}Z" fill="${ENCRE}"/><path d="M${f(tx - 10)} ${f(ty + 26)}Q${f(tx)} ${f(ty + 23)} ${f(tx + 11)} ${f(ty + 25)}" stroke="${ENCRE}" stroke-width="4" fill="none"/>${yeux ? `<g fill="${yeux}"><path d="M${f(tx - 20)} ${f(ty - 12)}L${f(tx - 5)} ${f(ty - 4)}L${f(tx - 8)} ${f(ty + 1)}L${f(tx - 18)} ${f(ty - 3)}Z"/><path d="M${f(tx + 20)} ${f(ty - 12)}L${f(tx + 5)} ${f(ty - 4)}L${f(tx + 8)} ${f(ty + 1)}L${f(tx + 18)} ${f(ty - 3)}Z"/></g>` : ''}`;
    const voile = cape ? k.cape(g, d, {couleur: cape}) : '';
    const meche = cheveux && !court ? dessine([[`M${f(tx + 24)} ${f(ty - 46)}Q${f(tx - 48)} ${f(ty - 66)} ${f(tx - 46)} ${f(ty)}Q${f(tx - 56)} ${f(ty + 40)} ${f(tx - 104)} ${f(ty + 44)}Q${f(tx - 88)} ${f(ty + 62)} ${f(tx - 62)} ${f(ty + 60)}Q${f(tx - 76)} ${f(ty + 82)} ${f(tx - 98)} ${f(ty + 88)}Q${f(tx - 50)} ${f(ty + 98)} ${f(tx - 20)} ${f(ty + 62)}L${f(tx + 30)} ${f(ty + 52)}Q${f(tx + 50)} ${f(ty - 10)} ${f(tx + 24)} ${f(ty - 46)}Z`, cheveux]]) : '';
    const frange = cheveux ? k.trace(`M${f(tx - 32)} ${f(ty + 6)}Q${f(tx - 36)} ${f(ty - 58)} ${f(tx + 4)} ${f(ty - 58)}Q${f(tx + 38)} ${f(ty - 56)} ${f(tx + 32)} ${f(ty + 6)}Q${f(tx + 28)} ${f(ty - 22)} ${f(tx + 8)} ${f(ty - 32)}Q${f(tx - 4)} ${f(ty - 18)} ${f(tx - 20)} ${f(ty - 20)}Q${f(tx - 29)} ${f(ty - 12)} ${f(tx - 32)} ${f(ty + 6)}Z`, cheveux, 5) : '';
    const taille = silhouette || !ceinture ? '' : `<path d="M${f(hc[0] - 5)} -18Q0 2 ${f(hd[0] + 5)} -18L${f(hd[0] + 9)} 4Q0 25 ${f(hc[0] - 9)} 4Z" fill="${ceinture}" stroke="${ENCRE}" stroke-width="6"/><path d="M-15 -9h30v25h-30Z" fill="${chaud}" stroke="${ENCRE}" stroke-width="5"/>`;
    const poings = silhouette ? '' : p.ma.map((m, i) => { const b = p.co[i], a = Math.atan2(m[1] - b[1], m[0] - b[0]) * 180 / Math.PI; return `<g transform="translate(${f(m[0])} ${f(m[1])}) rotate(${f(a)}) scale(${c})" fill="none" stroke="${ENCRE}" stroke-width="4" stroke-linecap="round"><path d="M3 -12h17M5 -3h18M3 6h17M-4 -14q9 14 -2 27"/></g>`; }).join('');
    return `<g transform="translate(${f(x)} ${f(y)}) scale(${miroir ? -echelle : echelle} ${echelle})">${voile}${derriere}${meche}${dessine(pieces)}${muscles}${taille}${poings}${dessine([[tete, masque]])}${regard}${frange}${devant}</g>`; };

  /* Cape au vent, avec ses plis */
  k.cape = (g, d, {couleur = accent, ampleur = 1} = {}) => { const q = id('cape'), D = `M${f(g[0] - 8)} ${f(g[1] - 10)}C${f(g[0] - 120 * ampleur)} ${f(g[1] + 120)} ${f(g[0] - 130 * ampleur)} ${f(g[1] + 250)} ${f(g[0] - 250 * ampleur)} ${f(g[1] + 400)}L${f(g[0] - 176 * ampleur)} ${f(g[1] + 392)}L${f(g[0] - 150 * ampleur)} ${f(g[1] + 462)}L${f(g[0] - 62 * ampleur)} ${f(g[1] + 420)}L${f(g[0] - 10)} ${f(g[1] + 486)}L${f(g[0] + 76)} ${f(g[1] + 424)}L${f(d[0] + 30)} ${f(d[1] + 440)}C${f(d[0] + 62)} ${f(d[1] + 260)} ${f(d[0] + 32)} ${f(d[1] + 110)} ${f(d[0] + 8)} ${f(d[1] - 10)}Z`; const pli = (a, b) => `M${f(g[0] + a)} ${f(g[1] + 30)}C${f(g[0] + a - 60)} ${f(g[1] + 170)} ${f(g[0] + b + 40)} ${f(g[1] + 290)} ${f(g[0] + b)} ${f(g[1] + 430)}L${f(g[0] + b + 44)} ${f(g[1] + 424)}C${f(g[0] + b + 78)} ${f(g[1] + 290)} ${f(g[0] + a - 20)} ${f(g[1] + 170)} ${f(g[0] + a + 8)} ${f(g[1] + 30)}Z`;
    return `<clipPath id="${q}"><path d="${D}"/></clipPath><path d="${D}" fill="${couleur}" stroke="${ENCRE}" stroke-width="10" stroke-linejoin="round"/><g clip-path="url(#${q})"><g fill="${ENCRE}" opacity=".72"><path d="${pli(10, -190 * ampleur)}"/><path d="${pli(46, -84 * ampleur)}"/><path d="${pli(92, 24)}"/><path d="${pli(132, 120)}"/></g><path d="${D}" fill="none" stroke="${chaud}" stroke-width="12" opacity=".8" mask="url(#droite)"/></g>`; };

  /* Corniche de toit, au premier plan */
  k.toit = (y, {couleur = costume} = {}) => `<rect x="-20" y="${y}" width="${W + 40}" height="${H - y + 20}" fill="${ENCRE}"/>${k.forme([[-20, y], [W + 20, y - 24], [W + 20, y + 14], [-20, y + 42]], couleur, 9)}${k.forme([[-20, y], [W + 20, y - 24], [W + 20, y - 12], [-20, y + 12]], chaud)}`;

  /* Planète en croissant */
  k.planete = (x, y, rayon, {couleur = clair, anneau = false} = {}) => { const q = id('pl'); return `<clipPath id="${q}"><circle cx="${x}" cy="${y}" r="${rayon}"/></clipPath><circle cx="${x}" cy="${y}" r="${rayon}" fill="${ENCRE}" stroke="${ENCRE}" stroke-width="10"/><g clip-path="url(#${q})"><circle cx="${f(x + rayon * .3)}" cy="${f(y - rayon * .22)}" r="${rayon}" fill="${couleur}"/>${k.trame(x - rayon, y - rayon, rayon * 2, rayon * 2, {sens: 'gauche', pas: 18, opacite: .6})}<circle cx="${f(x - rayon * .07)}" cy="${f(y + rayon * .05)}" r="${f(rayon * 1.03)}" fill="none" stroke="${chaud}" stroke-width="${f(rayon * .09)}" mask="url(#droite)"/></g>${anneau ? `<ellipse cx="${x}" cy="${y}" rx="${f(rayon * 1.7)}" ry="${f(rayon * .36)}" transform="rotate(-18 ${x} ${y})" fill="none" stroke="${ENCRE}" stroke-width="${f(rayon * .17)}" pathLength="100" stroke-dasharray="56 44" stroke-dashoffset="4"/><ellipse cx="${x}" cy="${y}" rx="${f(rayon * 1.7)}" ry="${f(rayon * .36)}" transform="rotate(-18 ${x} ${y})" fill="none" stroke="${chaud}" stroke-width="${f(rayon * .1)}" pathLength="100" stroke-dasharray="56 44" stroke-dashoffset="4"/>` : ''}`; };
  k.etoiles = (nombre = 130) => `<g fill="#fff">${[...Array(nombre)].map(() => `<circle cx="${f(r(0, W))}" cy="${f(r(0, H))}" r="${f(r(.8, 3.6))}"/>`).join('')}</g>`;

  /* Gemme taillée */
  k.gemme = (x, y, t, {couleur = accent} = {}) => { const A = [...Array(8)].map((_, i) => (i + .5) * Math.PI / 4), P = (a, m) => [x + Math.cos(a) * t * m * .84, y + Math.sin(a) * t * m], F = (q, ton) => k.forme(q, couleur, 9) + k.forme(q, ton, 5); return A.map((a, i) => { const b = A[(i + 1) % 8], m = Math.sin(a + .4 - .6) - Math.cos(a) * .4; return F([P(a, 1), P(b, 1), P(b, .58), P(a, .58)], m < 0 ? `rgba(255,255,255,${f(-m * 5) / 10})` : `rgba(8,4,24,${f(m * 6) / 10})`); }).join('') + F(A.map(a => P(a, .58)), 'rgba(255,255,255,.18)') + k.forme([P(A[4], .5), P(A[5], .5), P(A[6], .3), P(A[3], .2)], 'rgba(255,255,255,.75)'); };
  return k;
}

/* Décors de secours, sans personnage : une silhouette passe-partout sous un nom précis montrerait quelqu'un d'autre */
export const DECORS = {
  eclat: k => k.ciel(560, 430) + k.trame(0, 0, k.W, 620, {sens: 'haut'}) + k.ville(1000, 400, {couleur: k.sombre, fenetres: .2}) + k.rayons(560, 430, {nombre: 64, vide: 330, opacite: .75}) + k.energie(560, 430, 400, {nombre: 230}) + k.impact(560, 430, 310) + k.ville(1070, 250) + k.eclats(560, 430, 420, {nombre: 60, taille: 30}),
  choc: k => `<rect width="${k.W}" height="${k.H}" fill="${k.sombre}"/>` + k.forme([[0, 0], [700, 0], [380, k.H], [0, k.H]], k.clair) + k.trame(0, 0, 640, 960, {sens: 'gauche'}) + k.rayons(540, 440, {nombre: 76, vide: 380, opacite: .9}) + k.eclair(0, 200, 400, 440, {largeur: 34, couleur: k.chaud}) + k.eclair(k.W, 200, 680, 440, {largeur: 34}) + k.impact(540, 440, 380) + k.impact(540, 440, 170, {couleur: k.accent}) + k.eclats(540, 440, 400, {nombre: 64, taille: 32}),
  ville: k => k.ciel(700, 400) + k.trame(0, 0, k.W, 620, {sens: 'haut'}) + k.rayons(700, 400, {couleur: k.sombre, opacite: .3, vide: 320}) + k.ville(960, 640, {couleur: k.sombre, fenetres: .18, largeur: [110, 210]}) + k.ville(1010, 400, {largeur: [120, 220]}) + k.toit(915) + k.eclats(700, 420, 420, {couleur: k.chaud, taille: 11}),
  cosmos: k => k.ciel(330, 380, {bas: k.sombre, foyer: k.clair, rayon: 760}) + k.etoiles() + k.planete(690, 400, 300, {anneau: true}) + k.energie(300, 640, 300, {nombre: 200}) + k.planete(250, 660, 110, {couleur: k.froid}) + k.eclats(430, 800, 520, {nombre: 46, taille: 34}) + k.trame(0, 700, k.W, 400),
  gemme: k => k.ciel(540, 480, {bas: k.sombre, foyer: k.fond, rayon: 760}) + k.rayons(540, 480, {couleur: k.fond, vide: 380, opacite: .55}) + k.energie(540, 480, 430, {nombre: 260}) + k.gemme(540, 480, 300, {couleur: k.fond}) + k.eclair(250, 260, 30, 30) + k.eclair(830, 260, 1060, 60) + k.eclats(540, 480, 500, {couleur: k.fond, taille: 30})
};
export const DECOR = {affrontements: 'choc', sagas: 'choc', lieux: 'ville', terre: 'ville', gemmes: 'gemme', espace: 'cosmos', univers: 'cosmos', dimensions: 'cosmos', cosmologie: 'cosmos', royaumes: 'cosmos'};
const esc = s => s.replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[c]);

/* Affiche complète : scène, titre, accroche et mention. Le texte se met en place dans la page (fonction « cadrer ») */
export function affiche({titre, accroche, scene, palette, base}) {
  const [sombre, , chaud, , , accent] = PALETTES[palette];
  return `<!DOCTYPE html><html lang="fr"><meta charset="utf-8"><link rel="stylesheet" href="${base}fonts/fonts.css"><style>
*{box-sizing:border-box;margin:0}body{width:${W}px;height:${H}px;overflow:hidden;position:relative;background:${ENCRE}}svg{position:absolute;inset:0}
.bas{position:absolute;inset:auto 56px 84px;display:flex;flex-direction:column;align-items:flex-start}
h1{font:400 190px/1.12 Anton;text-transform:uppercase;color:#fff;transform:skewX(-7deg);transform-origin:0 100%;-webkit-text-stroke:16px ${ENCRE};paint-order:stroke fill;filter:drop-shadow(9px 9px 0 ${accent});padding-left:14px;max-width:950px}
p{font:700 37px/1.24 "Source Sans 3";color:#14121c;background:#fff6dc;border:6px solid ${ENCRE};box-shadow:10px 10px 0 ${ENCRE};padding:14px 24px 17px;max-width:900px;width:fit-content;margin:22px 0 0 8px;text-wrap:balance}
.marque{position:absolute;left:42px;top:42px;font:400 34px/1 Anton;color:#fff;background:#e62429;border:5px solid ${ENCRE};padding:11px 16px;transform:rotate(-2deg)}
.mention{position:absolute;right:46px;bottom:36px;font:600 23px/1 "Source Sans 3";color:#fff}</style>
<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg"><defs>
<filter id="lueur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>
<filter id="plume" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="7"/></filter>
<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="9"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  .9 0 0 0 -.28"/></filter>
<linearGradient id="fondu" x1="0" y1="0" x2="1" y2="0"><stop offset=".45" stop-color="#000"/><stop offset=".6" stop-color="#fff"/></linearGradient><mask id="droite" maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill="url(#fondu)"/></mask>
<linearGradient id="pied" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ENCRE}" stop-opacity="0"/><stop offset=".55" stop-color="${ENCRE}" stop-opacity=".9"/><stop offset="1" stop-color="${ENCRE}"/></linearGradient></defs>
<g filter="url(#plume)">${scene}</g><rect y="850" width="${W}" height="500" fill="url(#pied)"/><rect width="${W}" height="${H}" filter="url(#grain)" opacity=".2" style="mix-blend-mode:overlay"/>
<rect x="11" y="11" width="${W - 22}" height="${H - 22}" fill="none" stroke="${ENCRE}" stroke-width="22"/><rect x="25" y="25" width="${W - 50}" height="${H - 50}" fill="none" stroke="#fff" stroke-width="5"/></svg>
<div class="marque">UNIVERS MARVEL</div><div class="bas"><h1>${esc(titre)}</h1>${accroche ? `<p>${esc(accroche)}</p>` : ''}</div><div class="mention">Encyclopédie non officielle · Illustration originale</div>`;
}

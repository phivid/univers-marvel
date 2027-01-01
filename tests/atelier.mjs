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
  debout: {tete: [6, -306], cou: [0, -252], ep: [[-84, -210], [84, -210]], co: [[-132, -104], [130, -106]], ma: [[-112, 8], [112, 4]], ha: [[-28, 0], [28, 0]], ge: [[-62, 158], [60, 156]], pi: [[-90, 322], [88, 322]]},
  envol: {tete: [50, -300], cou: [28, -250], ep: [[-58, -196], [96, -226]], co: [[-142, -126], [140, -330]], ma: [[-196, -36], [182, -446]], ha: [[-28, 0], [26, 0]], ge: [[-84, 142], [44, 122, 1.15]], pi: [[-176, 280], [-44, 250]], dos: [1]},
  frappe: {tete: [34, -282], cou: [20, -236], ep: [[-62, -214], [92, -172]], co: [[-154, -196], [142, -100, 1.35]], ma: [[-104, -290], [186, -192, 2.1]], ha: [[-30, 0], [28, 4]], ge: [[-118, 122], [110, 116, 1.15]], pi: [[-212, 280], [132, 296]], dos: [0]},
  accroupi: {tete: [34, -214], cou: [18, -166], ep: [[-70, -128], [86, -132]], co: [[-146, -42], [142, -34]], ma: [[-118, 78], [104, 84]], ha: [[-30, 0], [28, 0]], ge: [[-136, 20, 1.15], [132, 8, 1.15]], pi: [[-96, 146], [122, 148]]},
  garde: {tete: [26, -296], cou: [10, -246], ep: [[-76, -204], [84, -212]], co: [[-132, -96], [150, -122]], ma: [[-50, -178, 1.2], [126, -252, 1.1]], ha: [[-28, 0], [28, 0]], ge: [[-92, 146], [88, 140]], pi: [[-140, 316], [124, 318]]},
  pouvoir: {tete: [4, -308], cou: [0, -254], ep: [[-84, -218], [84, -218]], co: [[-172, -222], [172, -222]], ma: [[-196, -350], [196, -350]], ha: [[-28, 0], [28, 0]], ge: [[-58, 158], [66, 150]], pi: [[-82, 322], [98, 316]]},
  lancer: {tete: [-26, -296], cou: [-18, -246], ep: [[-98, -198], [62, -222]], co: [[-186, -182, 1.2], [136, -282]], ma: [[-286, -226, 1.6], [74, -378]], ha: [[-28, 0], [28, 0]], ge: [[-112, 130, 1.1], [92, 140]], pi: [[-130, 296], [176, 296]], dos: [1]}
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

  /* Fuseau entre deux ronds : doigts, manches, tuyaux */
  const fuseau = ([x1, y1], r1, [x2, y2], r2) => { const d = Math.hypot(x2 - x1, y2 - y1) || 1, a = Math.atan2(y2 - y1, x2 - x1), b = Math.acos(Math.max(-1, Math.min(1, (r1 - r2) / d))), p = (x, y, q, t) => `${f(x + Math.cos(t) * q)} ${f(y + Math.sin(t) * q)}`; return `M${p(x1, y1, r1, a + b)}A${f(r1)} ${f(r1)} 0 ${b < Math.PI / 2 ? 1 : 0} 1 ${p(x1, y1, r1, a - b)}L${p(x2, y2, r2, a - b)}A${f(r2)} ${f(r2)} 0 ${b > Math.PI / 2 ? 1 : 0} 1 ${p(x2, y2, r2, a + b)}Z`; };
  const entre = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  /* Contour souple qui passe par tous les points */
  const souple = (q, ouvert = false) => { const n = q.length, P = i => ouvert ? q[Math.max(0, Math.min(n - 1, i))] : q[(i + n) % n]; let d = `M${f(q[0][0])} ${f(q[0][1])}`; for (let i = 0; i < n - (ouvert ? 1 : 0); i++) { const [a, b, c, e] = [P(i - 1), P(i), P(i + 1), P(i + 2)]; d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`; } return d + (ouvert ? '' : 'Z'); };
  k.fuseau = fuseau; k.souple = souple;

  /* Volumes d'une ou plusieurs pièces [contour, couleur] : aplat, demi-teinte hachurée, ombre franche, puis double liseré sur le contour de l'ensemble */
  const cadre = 'x="-900" y="-900" width="1800" height="1800"', masquer = (m, dedans) => `<mask id="${m}" maskUnits="userSpaceOnUse" ${cadre}>${dedans}</mask>`, blanc = `<rect ${cadre} fill="#fff"/>`;
  k.volumes = (L, {ombre = 15, trait = 13, liseres = true, silhouette = false} = {}) => { const tout = L.map(([d]) => `<path d="${d}"/>`).join(''), contour = `<g fill="${ENCRE}" stroke="${ENCRE}" stroke-width="${trait}" stroke-linejoin="round">${tout}</g>`; if (silhouette) return contour;
    return contour + L.map(([d, teinte, plus = '']) => { const q = id('p'); return `<clipPath id="${q}"><path d="${d}"/></clipPath>${masquer(q + 'a', blanc + `<path d="${d}" transform="translate(${ombre} ${f(-ombre * .45)})"/>`)}${masquer(q + 'b', blanc + `<path d="${d}" transform="translate(${f(ombre * 2)} ${f(-ombre * .9)})"/>`)}${masquer(q + 'c', blanc + `<path d="${d}" transform="translate(${f(-ombre * .8)} ${f(ombre * .5)})"/>`)}<path d="${d}" fill="${ENCRE}" stroke="${ENCRE}" stroke-width="5" stroke-linejoin="round"/><g clip-path="url(#${q})"><path d="${d}" fill="${teinte}"/><path d="${d}" fill="#fff" opacity=".2" mask="url(#${q}c)"/><path d="${d}" fill="${ENCRE}" opacity=".2" mask="url(#${q}b)"/><path d="${d}" fill="url(#hachures)" mask="url(#${q}b)"/>${plus}<path d="${d}" fill="${ENCRE}" opacity=".86" mask="url(#${q}a)"/></g>`; }).join('')
      + (liseres ? [[6, -2, froid], [-7, 4, chaud]].map(([dx, dy, teinte]) => { const m = id('m'); return masquer(m, `<g fill="#fff">${tout}</g><g fill="#000" transform="translate(${dx} ${dy})">${tout}</g>`) + `<rect ${cadre} fill="${teinte}" mask="url(#${m})"/>`; }).join('') : ''); };

  /* Membre en deux segments : le contour suit les muscles, côté extérieur et côté intérieur. Une articulation [x, y, z] avec z > 1 vient vers le lecteur */
  const BRAS = [[-.1, 20, 12], [.12, 33, 24], [.36, 33, 27], [.62, 23, 29], [.86, 19, 21], [1.1, 24, 20], [1.32, 27, 23], [1.62, 19, 17], [1.94, 13, 12]], JAMBE = [[-.1, 20, 20], [.04, 36, 30], [.2, 46, 36], [.44, 45, 39], [.72, 33, 33], [.94, 27, 26], [1.1, 26, 27], [1.34, 33, 34], [1.6, 25, 24], [1.95, 14, 14]];
  const membre = (a, b, c, profil, cote, gros, de = -9, a2 = 9, evase = 0) => {
    const u = (p, q) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / d, (q[1] - p[1]) / d]; }, d1 = u(a, b), d2 = u(b, c), z = [a, b, c].map(p => p[2] || 1);
    const en = (t, l) => { const o = t <= 1 ? entre(a, b, t) : entre(b, c, t - 1), m = Math.max(0, Math.min(1, (t - .75) * 2)), v = [d1[0] * (1 - m) + d2[0] * m, d1[1] * (1 - m) + d2[1] * m], n = Math.hypot(...v) || 1, e = (t <= 1 ? z[0] + (z[1] - z[0]) * Math.max(0, t) : z[1] + (z[2] - z[1]) * (t - 1)) * gros; return [o[0] - v[1] / n * l * cote * e, o[1] + v[0] / n * l * cote * e]; };
    const P = profil.filter(q => q[0] >= de && q[0] <= a2), G = P.map(([t, x], i) => en(t, x + (i ? 0 : evase))), D = P.map(([t, , x], i) => en(t, -x - (i ? 0 : evase))).reverse();
    return {d: souple([...G, ...D]), en, angle: Math.atan2(d2[1], d2[0]) * 180 / Math.PI, z: z[2]}; };

  /* Main au bout de l'avant-bras, qui part vers la droite : poing serré ou main ouverte */
  const MAINS = {
    poing: [souple([[-16, -13], [-2, -19], [14, -21], [26, -15], [30, -3], [28, 10], [18, 20], [2, 20], [-14, 13]]), `<path d="M9 -20Q15 -14 11 -8Q17 -3 12 3Q17 8 11 13M14 -9L29 -8M14 2L30 3M13 12L26 12" fill="none"/><path d="M-8 15Q-2 3 11 6Q21 9 17 17Q8 23 -8 15Z" fill="rgba(255,255,255,.16)"/>`],
    ouverte: [souple([[-15, -12], [0, -17], [14, -22], [34, -33], [39, -28], [24, -13], [46, -13], [48, -7], [26, -2], [46, 5], [45, 11], [24, 9], [37, 21], [32, 26], [14, 17], [6, 20], [12, 35], [5, 38], [-6, 20], [-15, 12]]), `<path d="M4 -8Q10 2 2 14M12 -14L18 -11M17 -3L23 -2M15 8L21 9" fill="none"/>`]
  };

  /* Tête de trois quarts, tournée vers la droite. Visage schématique : il ne cherche à ressembler à personne */
  const TETE = 'M-27 -4C-34 -34 -18 -55 6 -54C28 -53 38 -34 35 -14L37 -3L33 4L35 14L31 27L20 41Q10 47 2 43L-14 30L-21 14Z';
  const tete = ({peau, masque, forme, cheveux, coupe, yeux, casque}) => {
    const regard = yeux ? `<g fill="${yeux}" stroke="${ENCRE}" stroke-width="2.5" stroke-linejoin="round"><path d="M-13 -7L7 1L5 7Q-8 7 -13 -7Z"/><path d="M33 -8L17 1L18 7Q29 6 33 -8Z"/></g>` : `<g fill="#fff"><path d="M-10 0Q-2 -6 7 3Q-2 7 -10 0Z"/><path d="M17 3Q24 -5 31 0Q26 6 17 3Z"/></g><g fill="${ENCRE}"><circle cx="1" cy="0.5" r="3.4"/><circle cx="25" cy="0.5" r="3.2"/></g>`;
    const traits = `<g fill="${ENCRE}"><path d="M-15 -10Q-3 -14 9 -4L8 0Q-3 -8 -14 -5Z"/><path d="M15 -4Q24 -13 34 -10L33 -6Q25 -8 16 0Z"/><path d="M12 -4L13 8L19 15L11 18L7 14L11 13L9 4Z"/><path d="M-1 27Q10 23 24 26Q12 29 -1 27Z"/><path d="M6 33Q12 31 18 33L15 36L8 36Z" opacity=".7"/><path d="M-22 8L-10 13L-5 27L3 43L-14 31Z" opacity=".8"/></g>`;
    const ecran = forme === 'integral' ? `<path d="${TETE}" fill="${masque}"/><path d="M12 -54Q16 -20 13 44" stroke="${ENCRE}" stroke-width="2.5" fill="none" opacity=".5"/>` : forme === 'cagoule' ? `<path d="M-34 44V-60H42V4L34 11L22 10L15 20L6 11L-10 13L-12 31L0 46Z" fill="${masque}"/><path d="M42 4L34 11L22 10L15 20L6 11L-10 13L-12 31L0 46" fill="none" stroke="${ENCRE}" stroke-width="3.5"/>` : `<path d="M-28 -9L-14 -14L12 -8L36 -14L36 2L26 9L16 8L12 4L7 9L-6 10L-26 2Z" fill="${masque}" stroke="${ENCRE}" stroke-width="3"/>`;
    const face = `${masque ? ecran : ''}${forme === 'integral' && masque ? `<path d="M-22 8L-10 13L-5 27L3 43L-14 31Z" fill="${ENCRE}" opacity=".7"/>` : traits}${regard}`;
    const poil = !cheveux || masque && forme !== 'loup' ? '' : k.volumes([[coupe === 'long' ? souple([[30, -44], [10, -64], [-18, -62], [-38, -40], [-40, -12], [-46, 14], [-66, 36], [-88, 42], [-70, 54], [-82, 70], [-54, 66], [-44, 84], [-24, 58], [-20, 34], [-22, 10], [-14, -14], [-4, -30], [12, -36], [30, -28], [37, -14], [39, -32]]) : 'M-29 6L-36 -14L-34 -40L-24 -50L-20 -62L-4 -62L10 -70L18 -62L34 -58L32 -48L41 -36L37 -14L32 -28L18 -36L8 -28L-4 -34L-14 -22L-18 -8L-22 6Z', cheveux]], {ombre: 7, trait: 8, liseres: false}) + `<g fill="none" stroke="${ENCRE}" stroke-width="3" opacity=".7"><path d="M-22 -48Q-2 -58 14 -42M-30 -30Q-14 -46 4 -40"/></g><path d="M0 -60Q20 -62 32 -46" fill="none" stroke="#fff" stroke-width="4" opacity=".55"/>`;
    return `${k.volumes([[TETE, masque && forme === 'integral' ? masque : peau, face]], {ombre: 9, trait: 11})}${!masque || forme === 'loup' ? `<path d="M-22 -6Q-35 -10 -33 4Q-30 16 -20 13Z" fill="${peau}" stroke="${ENCRE}" stroke-width="4"/>` : ''}${poil}${casque || ''}`; };

  /* Personnage. pose : nom d'une pose ou articulations ; corps : carrure (1 massif, .8 fin) ; femme : buste plus étroit.
     Couleurs : haut, bas, gants, bottes (égaux à « peau » pour des bras ou des mains nus), ceinture ('' pour aucune), cape, peau.
     Tête : masque (couleur) avec forme 'integral', 'cagoule' (bas du visage nu) ou 'loup' ; cheveux (couleur) et coupe 'court' ou 'long' ; yeux (couleur, sinon un regard humain) ;
     casque (SVG dans le repère de la tête, centrée sur 0, de -54 à 45) ; incline (degrés). mains : ['poing' | 'ouverte', idem].
     buste (SVG posé sur le torse, sous les bras), devant et derriere (SVG dans le repère du personnage), miroir, muscles (false sous une armure ou un vêtement) */
  k.heros = (x, y, echelle, {pose = 'debout', corps = 1, femme = false, haut = costume, bas = haut, gants = accent, bottes = gants, peau = '#d99a6c', masque = '', forme = 'integral', cheveux = '', coupe = 'court', yeux = masque ? '#fff' : '', ceinture = chaud, cape, casque = '', incline = 0, mains = ['poing', 'poing'], buste = '', devant = '', derriere = '', miroir = false, silhouette = false, muscles = true} = {}) => {
    const p = typeof pose === 'string' ? POSES[pose] : pose, c = corps, mil = entre(p.ep[0], p.ep[1], .5), toutes = [], V = o => { toutes.push(...o); return silhouette ? '' : k.volumes(o, {trait: 0, liseres: false}); }, dos = p.dos || [];
    const ep = p.ep.map(e => [...entre(mil, e, (femme ? .74 : .84) * (.4 + .6 * c)), e[2] || 1]);
    /* Repère du buste : u de -1 à 1 en travers, t de 0 (épaules) à 1 (bassin) */
    const L = femme ? [[0, 58], [.2, 60], [.42, 48], [.62, 38], [.84, 48], [1.02, 60]] : [[0, 74], [.2, 78], [.42, 66], [.64, 52], [.84, 49], [1.02, 53]], angle = Math.atan2(ep[1][1] - ep[0][1], ep[1][0] - ep[0][0]);
    const larg = t => { let i = 0; while (i < L.length - 2 && t > L[i + 1][0]) i++; return (L[i][1] + (L[i + 1][1] - L[i][1]) * (t - L[i][0]) / (L[i + 1][0] - L[i][0])) * c; }, T = (u, t) => { const o = entre(mil, [0, 0], t), w = u * larg(t), q = angle * (1 - t); return [o[0] + Math.cos(q) * w, o[1] + Math.sin(q) * w]; };
    const [cx, cy] = p.cou, cote = (s, L2) => L2.map(t => T(s, t)), torse = souple([[cx - 16, cy - 4], [cx - 26, cy + 14], T(-.84, -.15), ...cote(-1, [.06, .22, .42, .62, .82, 1.02]), T(-.5, 1.2), T(0, 1.34), T(.5, 1.2), ...cote(1, [1.02, .82, .62, .42, .22, .06]), T(.84, -.15), [cx + 26, cy + 14], [cx + 16, cy - 4]]);
    const plume = (q, w = 7) => { const g = q.map(([u, t]) => T(u, t)), n = g.length; return `<path d="${souple([...g, ...g.slice(1, -1).reverse().map(([a, b], i) => [a + w * .35, b + w * Math.sin((i + 1) / (n - 1) * Math.PI)])])}"/>`; };
    const plis = muscles || silhouette ? '' : `<g fill="${ENCRE}" opacity=".8">${plume([[-.9, .2], [-.5, .3], [-.25, .28]], 7)}${plume([[.9, .2], [.55, .32], [.3, .3]], 7)}${plume([[-.95, .66], [-.5, .74], [-.1, .7]], 8)}${plume([[.95, .74], [.45, .84], [.1, .82]], 8)}${plume([[-.8, .84], [-.45, .9], [-.2, .88]], 6)}${femme ? plume([[-.72, .36], [-.4, .42], [-.06, .36]], 6) + plume([[.08, .36], [.42, .42], [.72, .36]], 6) : ''}</g>`;
    const modele = !muscles ? plis : `<g fill="${ENCRE}" opacity=".88">${femme ? plume([[-.86, .3], [-.5, .41], [-.08, .36]], 9) + plume([[.08, .36], [.46, .42], [.84, .3]], 9) + plume([[-.4, .62], [-.3, .76], [-.34, .9]], 6) + plume([[.4, .62], [.3, .76], [.34, .9]], 6) : plume([[-.94, .24], [-.6, .37], [-.26, .37], [-.02, .3]], 12) + plume([[.02, .3], [.28, .38], [.62, .37], [.94, .23]], 12) + plume([[0, .05], [.015, .2], [0, .36], [0, .62], [0, .9]], 5) + plume([[-.42, .5], [-.22, .535], [-.02, .5]], 7) + plume([[.04, .5], [.24, .535], [.44, .5]], 7) + plume([[-.42, .64], [-.22, .67], [-.02, .64]], 7) + plume([[.04, .64], [.24, .67], [.44, .64]], 7) + plume([[-.38, .78], [-.2, .8], [-.02, .78]], 6) + plume([[.04, .78], [.2, .8], [.4, .78]], 6) + plume([[-.52, .44], [-.56, .62], [-.46, .8], [-.3, 1]], 8) + plume([[.52, .44], [.58, .62], [.48, .8], [.3, 1]], 8) + [.42, .5, .58].map(t => plume([[-.98, t], [-.78, t + .035], [-.64, t + .01]], 6) + plume([[.98, t], [.78, t + .035], [.64, t + .01]], 6)).join('')}${plume([[-.62, -.01], [-.3, .05], [-.04, .04]], 4)}${plume([[.04, .04], [.3, .05], [.62, -.01]], 4)}</g>`;
    const taille = !ceinture ? '' : `<path d="${tour([T(-1.1, .93), T(-.5, .985), T(0, 1), T(.5, .985), T(1.1, .93), T(1.1, 1.05), T(.5, 1.105), T(0, 1.12), T(-.5, 1.105), T(-1.1, 1.05)])}" fill="${ceinture}" stroke="${ENCRE}" stroke-width="5"/><path d="${tour([T(-.28, .975), T(.28, .975), T(.24, 1.145), T(-.24, 1.145)])}" fill="${chaud}" stroke="${ENCRE}" stroke-width="5"/>`;
    const membreNu = (m, L2) => silhouette ? '' : `<g fill="none" stroke="${ENCRE}" stroke-linecap="round" opacity=".85">${L2.map(([q, w]) => `<path d="${souple(q.map(a => m.en(...a)), true)}" stroke-width="${w}"/>`).join('')}</g>`;
    const bras = i => { const s = i ? -1 : 1, J = [ep[i], p.co[i], p.ma[i]], m = membre(...J, BRAS, s, c), g = gants === haut ? null : membre(...J, BRAS, s, c, 1.05, 9, gants === peau ? 0 : 6), [hx, hy] = p.ma[i], [main, plis] = MAINS[mains[i]], e = c * m.z, fl = Math.cos(m.angle * Math.PI / 180) * s < 0 ? 1 : -1;
      const R = m.angle * Math.PI / 180, place = d => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, a, b) => { const X = (+a + 8) * e, Y = +b * e * fl; return `${f(hx + Math.cos(R) * X - Math.sin(R) * Y)} ${f(hy + Math.sin(R) * X + Math.cos(R) * Y)}`; });
      return V([[place(main), gants], [m.d, haut], ...(g ? [[g.d, gants]] : [])]) + membreNu(m, [...(muscles ? [[[[.5, 31], [.44, 12], [.2, -6]], 5], [[[.56, -20], [.74, -12], [.84, 2]], 4]] : []), [[[1.16, 12], [1.36, 6], [1.6, 7]], 3.5]]) + (silhouette ? '' : `<g transform="translate(${f(hx)} ${f(hy)}) rotate(${f(m.angle)}) scale(${f(e * 10) / 10} ${f(e * fl * 10) / 10}) translate(8 0)" stroke="${ENCRE}" stroke-width="3.2" stroke-linecap="round">${plis}</g>`); };
    const jambe = i => { const s = i ? -1 : 1, h = [p.ha[i][0] * 1.05 * c, p.ha[i][1] + 14, p.ha[i][2] || 1], J = [h, p.ge[i], p.pi[i]], m = membre(...J, JAMBE, s, c * (femme ? .94 : 1)), g = bottes === bas ? null : membre(...J, JAMBE, s, c * (femme ? .94 : 1), 1.2, 9, 6), [qx, qy] = p.pi[i], v = Math.sign(qx - p.ge[i][0] || -s) || 1, z = p.pi[i][2] || 1;
      return V([[souple([[qx - 17 * v * z, qy - 12 * z], [qx + 12 * v * z, qy - 14 * z], [qx + 32 * v * z, qy + 4 * z], [qx + 58 * v * z, qy + 14 * z], [qx + 58 * v * z, qy + 26 * z], [qx + 10 * v * z, qy + 27 * z], [qx - 19 * v * z, qy + 24 * z]]), bottes], [m.d, bas], ...(g ? [[g.d, bottes]] : [])]) + membreNu(m, muscles ? [[[[.24, 20], [.52, 10], [.8, 14]], 4.5], [[[.72, -24], [.86, -8], [.94, 8]], 4.5], [[[1.2, -8], [1.44, -14], [1.7, -6]], 3.5]] : []); };
    const [tx, ty] = p.tete, cou = souple([[cx - 20 * c, cy + 16], [cx - 17 * c, cy - 6], [tx - 15, ty + 18], [tx + 16, ty + 22], [cx + 18 * c, cy - 6], [cx + 21 * c, cy + 16], [cx, cy + 26]]), nue = !masque || forme === 'loup';
    /* Le bassin prend la couleur du bas */
    const bassin = `<path d="${tour([T(-1.5, 1), T(1.5, 1), T(1.5, 1.6), T(-1.5, 1.6)])}" fill="${bas}"/>`;
    const fond1 = dos.map(bras).join(''), fond2 = jambe(0) + jambe(1), fond3 = V([[torse, haut, bassin], [cou, nue ? peau : masque]]), fond4 = [0, 1].filter(i => !dos.includes(i)).map(bras).join('');
    const tout = toutes.map(([d]) => `<path d="${d}"/>`).join(''), liseres = silhouette ? '' : [[6, -2, froid], [-7, 4, chaud]].map(([dx, dy, teinte]) => { const m = id('m'); return masquer(m, `<g fill="#fff">${tout}</g><g fill="#000" transform="translate(${dx} ${dy})">${tout}</g>`) + `<rect ${cadre} fill="${teinte}" mask="url(#${m})"/>`; }).join('');
    return `<g transform="translate(${f(x)} ${f(y)}) scale(${miroir ? -echelle : echelle} ${echelle})">${cape ? k.cape(ep[0], ep[1], {couleur: cape}) : ''}${derriere}<g fill="${ENCRE}" stroke="${ENCRE}" stroke-width="14" stroke-linejoin="round">${tout}</g>${fond1}${fond2}${fond3}${silhouette ? '' : buste + modele + taille}${fond4}${liseres}<g transform="translate(${f(tx)} ${f(ty)}) rotate(${incline})">${silhouette ? `<path d="${TETE}" fill="${ENCRE}"/>` : tete({peau, masque, forme, cheveux, coupe, yeux, casque})}</g>${devant}</g>`; };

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
<pattern id="hachures" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><rect width="9" height="3.6" fill="${ENCRE}" opacity=".62"/></pattern>
<linearGradient id="fondu" x1="0" y1="0" x2="1" y2="0"><stop offset=".45" stop-color="#000"/><stop offset=".6" stop-color="#fff"/></linearGradient><mask id="droite" maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill="url(#fondu)"/></mask>
<linearGradient id="pied" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ENCRE}" stop-opacity="0"/><stop offset=".55" stop-color="${ENCRE}" stop-opacity=".9"/><stop offset="1" stop-color="${ENCRE}"/></linearGradient></defs>
<g filter="url(#plume)">${scene}</g><rect y="850" width="${W}" height="500" fill="url(#pied)"/><rect width="${W}" height="${H}" filter="url(#grain)" opacity=".2" style="mix-blend-mode:overlay"/>
<rect x="11" y="11" width="${W - 22}" height="${H - 22}" fill="none" stroke="${ENCRE}" stroke-width="22"/><rect x="25" y="25" width="${W - 50}" height="${H - 50}" fill="none" stroke="#fff" stroke-width="5"/></svg>
<div class="marque">UNIVERS MARVEL</div><div class="bas"><h1>${esc(titre)}</h1>${accroche ? `<p>${esc(accroche)}</p>` : ''}</div><div class="mention">Encyclopédie non officielle · Illustration originale</div>`;
}

/* Modèle de scène, un personnage : ses couleurs et ses attributs (marteau, cape rouge, foudre), dans une composition originale */
export const palette = 'nuit';
export default k => {
  const marteau = `<g transform="translate(174 -450) rotate(16)">${k.forme([[-9, -70], [9, -70], [9, 70], [-9, 70]], '#7a4a24', 7)}${k.forme([[-66, -142], [66, -142], [76, -128], [76, -78], [66, -64], [-66, -64], [-76, -78], [-76, -128]], '#a9b6c8', 9)}${k.forme([[-66, -142], [66, -142], [76, -128], [-76, -128]], '#fff')}${k.forme([[-76, -96], [76, -96], [76, -78], [66, -64], [-66, -64], [-76, -78]], '#46536a')}${k.forme([[-46, -142], [-36, -142], [-36, -64], [-46, -64]], k.encre)}${k.forme([[36, -142], [46, -142], [46, -64], [36, -64]], k.encre)}</g>`;
  const disque = (x, y) => `<circle cx="${x}" cy="${y}" r="17" fill="#c9d4e2" stroke="${k.encre}" stroke-width="5"/><path d="M${x - 9} ${y - 6}a12 12 0 0 1 16 -4" stroke="#fff" stroke-width="5" fill="none"/>`;
  return k.ciel(760, 190, {haut: '#050b24', bas: '#1a4f9c', foyer: k.froid, rayon: 820}) + k.rayons(760, 190, {couleur: '#050b24', opacite: .6, vide: 260}) + k.trame(0, 300, k.W, 700, {opacite: .45})
    + k.ville(1030, 330, {couleur: '#0a1a3c', lumiere: k.froid, fenetres: .12})
    + k.eclair(40, 0, 210, 760, {largeur: 22}) + k.eclair(1060, 0, 745, 190, {largeur: 30}) + k.eclair(520, 0, 690, 190, {largeur: 24})
    + k.heros(470, 860, 1.36, {pose: 'envol', corps: 1.14, haut: '#2b3a5c', bas: '#1f2947', gants: '#b9c4d4', bottes: '#8f9bb0', peau: '#e3ab84', cheveux: '#f2c14e', coupe: 'long', yeux: '#dff8ff', cape: '#d81e2c', ceinture: '#8f9bb0', derriere: marteau, buste: [[-22, -168], [58, -180], [-14, -106], [46, -114]].map(q => disque(...q)).join('')})
    + k.eclats(700, 420, 480, {couleur: k.froid, taille: 15, nombre: 44});
};

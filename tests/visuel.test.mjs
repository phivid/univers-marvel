/* Visuels et sujets du jour de l'agent des réseaux sociaux */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {FOND, FONDS, PALETTES, atelier} from './atelier.mjs';
import {lire} from './outils.mjs';
import {choisir, dessiner, sections} from './visuel.mjs';

test('le visuel d’une fiche est un JPEG de 1080 × 1350, avec son lien à partager', async () => {
  const {titre, lien, image} = await dessiner('#p-thor');
  assert.equal(titre, 'Thor');
  /* Sans « #app », un lien posté mènerait à la page sans diagrammes */
  assert.equal(lien, 'https://phivid.github.io/univers-marvel/personnages/thor/#app');
  /* Les dimensions se lisent dans l'en-tête SOF du JPEG */
  let i = 2;
  while (![0xc0, 0xc2].includes(image[i + 1])) i += 2 + image.readUInt16BE(i + 2);
  assert.deepEqual([image.readUInt16BE(i + 7), image.readUInt16BE(i + 5)], [1080, 1350]);
  await assert.rejects(dessiner('#p-inconnu'), /aucune fiche publique/);
});

test('les fonds se dessinent dans toutes les couleurs, sans image ni valeur indéfinie, toujours à l’identique', () => {
  for (const nom of Object.keys(PALETTES)) for (const fond of Object.values(FONDS)) {
    const svg = fond(atelier('essai', nom));
    assert.ok(svg.length > 2000 && !/NaN|undefined|<image|href/.test(svg), nom);
    assert.equal(fond(atelier('essai', nom)), svg);
  }
  for (const t of Object.keys(FOND)) assert.ok(FONDS[FOND[t]], t);
});

test('le titre est écrit en entier : coupé en lignes, précision et long sous-titre dans le bandeau', async () => {
  const veuve = await dessiner('#p-black-widow');
  assert.equal(veuve.titre, 'La Veuve noire (Black Widow)');
  assert.deepEqual([veuve.place.lignes.join(' '), veuve.place.bandeau], ['LA VEUVE NOIRE', 'Black Widow']);
  const guerre = await dessiner('#x-conflit-civil-war', {accroche: 'Deux amis, deux idées de la liberté.'});
  assert.deepEqual([guerre.place.lignes.join(' '), guerre.place.bandeau], ['CIVIL WAR', 'Captain America contre Iron Man']);
  /* Le contour et le relief débordent des lettres : avec une marge plus étroite, ces titres touchaient le cadre */
  for (const h of ['#p-frank-dean', '#p-hulk']) {
    const {place} = await dessiner(h);
    assert.ok(place.gauche >= 75 && place.droite <= 930, `${h} ${place.gauche} ${place.droite}`);
  }
  await assert.rejects(dessiner('#p-thor', {accroche: 'trop long '.repeat(80)}), /trop longue/);
  await assert.rejects(dessiner('#p-thor', {fond: 'inconnu'}), /choix possibles/);
});

test('le sujet du jour fait le tour des sections, sans reprendre une fiche avant la fin de la liste', async () => {
  const S = await sections(), noms = Object.keys(S), jour = n => new Date(Date.UTC(2027, 0, 1 + n)).toISOString().slice(0, 10);
  assert.equal(new Set(noms.map((_, n) => choisir(S, jour(n)).section)).size, noms.length);
  for (const d of [0, 1, 2, 3, 4, 5]) {
    const a = choisir(S, jour(d)), b = choisir(S, jour(d + noms.length));
    assert.equal(a.section, b.section);
    if (S[a.section].length >= 10) assert.equal(new Set([...a.fiches, ...b.fiches]).size, 10, a.section);
  }
  assert.throws(() => choisir(S, 'demain'), /date attendue/);
});

test('les agents quotidiens visent des commandes et des fichiers qui existent, et ne publient rien', () => {
  const veille = lire('.claude/agents/veille-marvel.md'), reseaux = lire('.claude/agents/reseaux-sociaux.md');
  for (const [nom, t] of [['veille-marvel', veille], ['reseaux-sociaux', reseaux]]) {
    assert.match(t, new RegExp(`^---\nname: ${nom}\ndescription: .+\n---\n`), nom);
    /* Sans ce filtre, le texte d'une pull request venue d'un inconnu entrerait dans la session */
    assert.ok(t.includes('.head.repo.full_name=="phivid/univers-marvel"') && t.includes('startswith("claude/veille-")'), nom);
  }
  /* La veille passe toujours par une pull request, et ne fusionne que le commit testé */
  assert.ok(veille.includes('jamais de push sur `main`') && veille.includes('-f sha=<sha testé>'));
  assert.ok(veille.includes('elle ne touche ni `.github/`, ni `.claude/`, ni `AGENTS.md`'));
  assert.ok(reseaux.includes('Tu ne publies rien'));
});

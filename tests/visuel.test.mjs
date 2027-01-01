/* Visuels et sujets du jour de l'agent des réseaux sociaux */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {DECOR, DECORS, PALETTES, POSES, atelier} from './atelier.mjs';
import thor from './scenes/thor.mjs';
import bayville from './scenes/bayville.mjs';
import {lire} from './outils.mjs';
import {choisir, dessiner, sections} from './visuel.mjs';

test('le visuel d’une fiche est un JPEG de 1080 × 1350, avec le lien de sa page publique', async () => {
  const {titre, lien, image} = await dessiner('#p-thor');
  assert.equal(titre, 'Thor');
  assert.equal(lien, 'https://phivid.github.io/univers-marvel/personnages/thor/');
  /* Les dimensions se lisent dans l'en-tête SOF du JPEG */
  let i = 2;
  while (![0xc0, 0xc2].includes(image[i + 1])) i += 2 + image.readUInt16BE(i + 2);
  assert.deepEqual([image.readUInt16BE(i + 7), image.readUInt16BE(i + 5)], [1080, 1350]);
  await assert.rejects(dessiner('#p-inconnu'), /aucune fiche publique/);
});

test('les scènes modèles et les décors de secours se dessinent sans image ni valeur indéfinie, toujours à l’identique', async () => {
  for (const nom of Object.keys(PALETTES)) for (const f of [...Object.values(DECORS), thor, bayville]) {
    const svg = f(atelier('essai', nom));
    assert.ok(svg.length > 2000 && !/NaN|undefined|<image|href/.test(svg), nom);
    assert.equal(f(atelier('essai', nom)), svg);
  }
  const k = atelier('essai');
  for (const pose of Object.keys(POSES)) assert.doesNotMatch(k.heros(0, 0, 1, {pose, cape: '#f00', cheveux: '#000', miroir: true}), /NaN|undefined/, pose);
  for (const t of Object.keys(DECOR)) assert.ok(DECORS[DECOR[t]], t);
});

test('une scène dessinée par l’agent est refusée si elle contient une image, et un long titre tient dans le visuel', async () => {
  const d = mkdtempSync(join(tmpdir(), 'um-scene-')), scene = join(d, 'scene.mjs');
  try {
    writeFileSync(scene, `export default () => '<image href="https://cdn.marvel.com/x.jpg"/>'`);
    await assert.rejects(dessiner('#p-thor', {scene}), /ni image/);
  } finally { rmSync(d, {recursive: true}); }
  const {image} = await dessiner('#x-conflit-civil-war', {accroche: 'Deux amis, deux idées de la liberté : un seul camp peut avoir raison.'});
  assert.ok(image.length > 50000);
  await assert.rejects(dessiner('#p-thor', {accroche: 'trop long '.repeat(80)}), /trop long/);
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
  assert.ok(veille.includes('ni push sur `main`, ni fusion'));
  assert.ok(reseaux.includes('Tu ne publies rien'));
});

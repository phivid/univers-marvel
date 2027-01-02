/* Visuel Instagram d'une fiche (JPEG de 1080 × 1350) : son titre en lettrage d'onomatopée sur un fond de comics, dessinés par « atelier.mjs ».
   Aucune demande ne sort de la machine, et ni personnage ni image de Marvel n'entre dans le dessin.
   Usage : node visuel.mjs <adresse de la fiche, comme « #p-thor »> <fichier.jpg> [--accroche texte] [--fond nom] [--palette nom]
           node visuel.mjs --focus [AAAA-MM-JJ]   section du jour et fiches proposées, sans rien dessiner */
import {writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {parseArgs} from 'node:util';
import {chromium} from 'playwright-core';
import {FOND, FONDS, H, PALETTES, W, affiche, alea, atelier, lettrer} from './atelier.mjs';
import {json, servir, slug} from './outils.mjs';
import {ADRESSE} from './pages.mjs';

const pgcd = (a, b) => b ? pgcd(b, a % b) : a;

/* Une section par jour, à tour de rôle, et des fiches nouvelles à chaque tour : la date suffit, rien n'est à mémoriser */
export function choisir(sections, jour, nombre = 5) {
  const noms = Object.keys(sections), n = Math.floor(Date.parse(jour + 'T00:00:00Z') / 864e5);
  if (!/^\d{4}-\d\d-\d\d$/.test(jour) || Number.isNaN(n)) throw new Error(`date attendue (AAAA-MM-JJ) : ${jour}`);
  const section = noms[n % noms.length], L = sections[section], tour = Math.floor(n / noms.length);
  /* Le pas, premier avec la longueur, passe par toutes les fiches sans suivre l'ordre alphabétique */
  let pas = Math.max(1, Math.round(L.length * .618));
  while (pgcd(pas, L.length) !== 1) pas++;
  return {section, fiches: [...Array(Math.min(nombre, L.length))].map((_, k) => L[(tour * nombre + k) * pas % L.length])};
}

async function avecApplication(faire) {
  const navigateur = await chromium.launch({executablePath: process.env.CHROMIUM || undefined}), site = await servir();
  try {
    const contexte = await navigateur.newContext({serviceWorkers: 'block', reducedMotion: 'reduce', colorScheme: 'light'});
    await contexte.route(u => !u.href.startsWith(site.url) && !['data:', 'blob:'].includes(u.protocol), r => r.abort());
    const p = await contexte.newPage();
    await p.addInitScript(() => {
      document.addEventListener('um:index', e => { window.__index = e.detail; });
      document.addEventListener('um:bios', () => { window.__bios = true; });
    });
    await p.goto(site.url);
    await p.waitForFunction(() => window.__bios && window.__index);
    return await faire(p, site.url);
  } finally {
    await navigateur.close();
    await site.arreter();
  }
}

/* Les fiches qui ont une page publique, par section */
export const sections = () => avecApplication(async p => {
  const L = await p.evaluate(() => [...new Map(window.__index.map(e => [e.href, self.umPage(e.href)])).entries()].filter(e => e[1]));
  /* Un personnage sans texte détaillé donnerait un message trop mince */
  const bios = json('bios.json'), minces = new Set(json('chars.json').filter(c => !bios[c.n]?.pou).map(c => '#p-' + slug(c.n))), S = {};
  for (const [h, chemin] of L.sort((a, b) => a[0] < b[0] ? -1 : 1)) if (!minces.has(h)) (S[chemin.split('/')[0]] ||= []).push(h);
  return Object.fromEntries(Object.entries(S).sort((a, b) => a[0] < b[0] ? -1 : 1));
});

/* fond et palette : noms de FONDS et de PALETTES ; sans eux, le fond suit la sorte de fiche et les couleurs varient d'une fiche à l'autre */
export const dessiner = (fiche, {accroche = '', fond, palette} = {}) => avecApplication(async (p, base) => {
  const r = await p.evaluate(h => {
    if (!window.__index.some(e => e.href === h) || !self.umPage(h)) return null;
    history.replaceState(null, '', h);
    dispatchEvent(new HashChangeEvent('hashchange'));
    return {titre: document.querySelector('dialog[open] h3').textContent.trim(), chemin: self.umPage(h)};
  }, fiche);
  if (!r) throw new Error(`${fiche} : aucune fiche publique à cette adresse`);
  const hasard = alea(r.chemin), tirer = o => Object.keys(o)[Math.floor(hasard() * Object.keys(o).length)], couleurs = tirer(PALETTES);
  palette ||= couleurs; fond ||= FOND[r.chemin.split('/')[0]] || tirer({explosion: 1, foudre: 1, choc: 1});
  for (const [nom, L] of [[palette, PALETTES], [fond, FONDS]]) if (!Object.hasOwn(L, nom)) throw new Error(`${nom} : choix possibles, ${Object.keys(L).join(', ')}`);
  await p.setViewportSize({width: W, height: H});
  await p.setContent(affiche({accroche, fond: FONDS[fond](atelier(r.chemin, palette)), palette, base}));
  const place = await p.evaluate(lettrer, r.titre);
  if (place.accroche > 170) throw new Error('l’accroche est trop longue pour le visuel');
  if (place.taille < 60 || place.gauche < 75 || place.droite > W - 150) throw new Error('le titre ne tient pas dans le visuel');
  /* « #app » : la messagerie lit la page publique pour son aperçu, le lecteur arrive dans l'application, avec ses diagrammes */
  return {titre: r.titre, place, lien: ADRESSE + r.chemin + '#app', image: await p.screenshot({type: 'jpeg', quality: 92})};
});

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const {values: o, positionals: [a, b]} = parseArgs({allowPositionals: true, options: {focus: {type: 'boolean'}, accroche: {type: 'string'}, fond: {type: 'string'}, palette: {type: 'string'}}});
  if (o.focus) console.log(JSON.stringify(choisir(await sections(), a || new Date().toISOString().slice(0, 10)), null, 1));
  else if (a && b) { const {titre, lien, image} = await dessiner(a, o); await writeFile(resolve(b), image); console.log(`${titre}\n${lien}\n${resolve(b)}`); }
  else throw new Error('Usage : node visuel.mjs <#fiche> <fichier.jpg> [--accroche texte] [--fond nom] [--palette nom] | --focus [AAAA-MM-JJ]');
}

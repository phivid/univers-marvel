/* Visuel Instagram d'une fiche (JPEG de 1080 × 1350) : une illustration originale façon comics, dessinée par « atelier.mjs ».
   Aucune demande ne sort de la machine, et aucune image de Marvel n'entre dans le dessin.
   Usage : node visuel.mjs <adresse de la fiche, comme « #p-thor »> <fichier.jpg> [--accroche texte] [--scene scene.mjs] [--palette nom]
           node visuel.mjs --focus [AAAA-MM-JJ]   section du jour et fiches proposées, sans rien dessiner */
import {writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {parseArgs} from 'node:util';
import {chromium} from 'playwright-core';
import {DECOR, DECORS, H, PALETTES, W, affiche, alea, atelier} from './atelier.mjs';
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

const PAR_TYPE = {affrontements: 'braise', sagas: 'braise', gemmes: 'cosmique', espace: 'cosmique', univers: 'cosmique', dimensions: 'cosmique', cosmologie: 'cosmique', royaumes: 'crepuscule'};

/* scene : module dont l'export par défaut est (k) => SVG, et qui peut exporter aussi « palette » */
export const dessiner = (fiche, {accroche = '', scene, palette} = {}) => avecApplication(async (p, base) => {
  const r = await p.evaluate(h => {
    if (!window.__index.some(e => e.href === h) || !self.umPage(h)) return null;
    history.replaceState(null, '', h);
    dispatchEvent(new HashChangeEvent('hashchange'));
    return {titre: document.querySelector('dialog[open] h3').textContent.trim(), chemin: self.umPage(h), fond: getComputedStyle(document.querySelector('dialog[open] .mh')).backgroundColor};
  }, fiche);
  if (!r) throw new Error(`${fiche} : aucune fiche publique à cette adresse`);
  const type = r.chemin.split('/')[0], noms = Object.keys(PALETTES), propre = scene && await import(pathToFileURL(resolve(scene)).href);
  palette ||= propre?.palette || PAR_TYPE[type] || noms[Math.floor(alea(r.chemin)() * noms.length)];
  if (!PALETTES[palette]) throw new Error(`palette inconnue : ${palette} (${noms.join(', ')})`);
  const svg = (propre?.default || DECORS[DECOR[type] || 'eclat'])(atelier(r.chemin, palette, r.fond));
  /* Une illustration est dessinée, jamais collée : aucune image, aucun fichier extérieur */
  if (/<(image|script|foreignObject|iframe|use)\b|(?:href|src)\s*=|url\((?!#)/i.test(svg)) throw new Error('la scène ne doit contenir ni image, ni script, ni adresse');
  if (/NaN|undefined/.test(svg)) throw new Error('la scène contient une valeur indéfinie');
  await p.setViewportSize({width: W, height: H});
  await p.setContent(affiche({titre: r.titre, accroche, scene: svg, palette, base}));
  const place = await p.evaluate(async () => {
    await Promise.all(['190px Anton', '700 37px "Source Sans 3"'].map(f => document.fonts.load(f, 'Aé’…')));
    /* Le titre prend toute la largeur, sur deux lignes au plus tant qu'il reste lisible */
    const t = document.querySelector('h1'), bas = document.querySelector('.bas');
    let c = 190;
    const lignes = () => Math.round(t.offsetHeight / (c * 1.12)), deborde = () => t.scrollWidth > t.clientWidth + 1 || t.clientWidth > 951 || lignes() > (c > 84 ? 2 : 3) || bas.offsetHeight > 430;
    while (deborde() && c > 50) t.style.fontSize = (c -= 4) + 'px';
    /* Le cartouche se resserre sur ses lignes équilibrées */
    const a = document.querySelector('p');
    if (a) { const s = document.createRange(); s.selectNodeContents(a); a.style.width = Math.ceil(s.getBoundingClientRect().width) + 62 + 'px'; }
    return !deborde();
  });
  if (!place) throw new Error('le titre ou l’accroche est trop long pour le visuel');
  return {titre: r.titre, lien: ADRESSE + r.chemin, image: await p.screenshot({type: 'jpeg', quality: 92})};
});

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const {values: o, positionals: [a, b]} = parseArgs({allowPositionals: true, options: {focus: {type: 'boolean'}, accroche: {type: 'string'}, scene: {type: 'string'}, palette: {type: 'string'}}});
  if (o.focus) console.log(JSON.stringify(choisir(await sections(), a || new Date().toISOString().slice(0, 10)), null, 1));
  else if (a && b) { const {titre, lien, image} = await dessiner(a, o); await writeFile(resolve(b), image); console.log(`${titre}\n${lien}\n${resolve(b)}`); }
  else throw new Error('Usage : node visuel.mjs <#fiche> <fichier.jpg> [--accroche texte] [--scene scene.mjs] [--palette nom] | --focus [AAAA-MM-JJ]');
}

/* Visuel Instagram d'une fiche (JPEG de 1080 × 1350) : la carte de partage de l'application, prise dans Chromium.
   Aucune demande ne sort de la machine : les portraits sont remplacés par des initiales, sans image de Marvel.
   Usage : node visuel.mjs <adresse de la fiche, comme « #p-thor »> <fichier.jpg>
           node visuel.mjs --focus [AAAA-MM-JJ]   section du jour et fiches proposées, sans rien dessiner */
import {writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright-core';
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
      /* Le partage remet la carte au script au lieu d'ouvrir la feuille du téléphone */
      Object.defineProperty(navigator, 'canShare', {value: () => true});
      Object.defineProperty(navigator, 'share', {value: async d => { window.__envoi = d; }});
    });
    await p.goto(site.url);
    await p.waitForFunction(() => window.__bios && window.__index);
    return await faire(p);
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

export const dessiner = fiche => avecApplication(async p => {
  const r = await p.evaluate(async h => {
    if (!window.__index.some(e => e.href === h) || !self.umPage(h)) return null;
    history.replaceState(null, '', h);
    dispatchEvent(new HashChangeEvent('hashchange'));
    document.querySelector('dialog[open] .partage button').click();
    for (let i = 0; !window.__envoi && i < 200; i++) await new Promise(ok => setTimeout(ok, 50));
    const f = window.__envoi?.files?.[0];
    if (!f) throw new Error('la carte n’a pas été dessinée');
    const url = await new Promise(ok => { const l = new FileReader(); l.onload = () => ok(l.result); l.readAsDataURL(f); });
    return {titre: document.querySelector('dialog[open] h3').textContent.trim(), chemin: self.umPage(h), image: url.split(',')[1]};
  }, fiche);
  if (!r) throw new Error(`${fiche} : aucune fiche publique à cette adresse`);
  return {titre: r.titre, lien: ADRESSE + r.chemin, image: Buffer.from(r.image, 'base64')};
});

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [a, b] = process.argv.slice(2);
  if (a === '--focus') console.log(JSON.stringify(choisir(await sections(), b || new Date().toISOString().slice(0, 10)), null, 1));
  else if (a && b) { const {titre, lien, image} = await dessiner(a); await writeFile(resolve(b), image); console.log(`${titre}\n${lien}\n${resolve(b)}`); }
  else throw new Error('Usage : node visuel.mjs <#fiche> <fichier.jpg> | --focus [AAAA-MM-JJ]');
}

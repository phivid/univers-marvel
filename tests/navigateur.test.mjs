/* Tests dans Chromium, sur la page réelle avec sa politique de sécurité */
import {test, describe, before, after} from 'node:test';
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {servir, json, slug} from './outils.mjs';

const IMAGES = /^https:\/\/(cdn\.marvel\.com|upload\.wikimedia\.org)\//;
/* Les portraits sont remplacés par un pixel : les tests ne dépendent ni de Marvel ni de Wikimedia */
const PIXEL = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
let navigateur, site;

before(async () => {
  site = await servir();
  navigateur = await chromium.launch({executablePath: process.env.CHROMIUM || undefined});
});
after(async () => {
  await navigateur?.close();
  await site?.arreter();
});

async function ouvrir({largeur = 1280, serviceWorker = false, url = site.url} = {}) {
  const contexte = await navigateur.newContext({viewport: {width: largeur, height: 800}, serviceWorkers: serviceWorker ? 'allow' : 'block'});
  await contexte.route(IMAGES, r => r.fulfill({contentType: 'image/png', body: PIXEL}));
  const page = await contexte.newPage();
  const erreurs = [], tiers = [];
  page.on('pageerror', e => erreurs.push(e.message));
  page.on('console', m => { if (m.type() === 'error') erreurs.push(m.text()); });
  page.on('request', r => { if (!r.url().startsWith(url) && !r.url().startsWith('data:') && !IMAGES.test(r.url())) tiers.push(r.url()); });
  await page.goto(url);
  await pret(page);
  return {contexte, page, erreurs, tiers};
}

async function pret(page) {
  await page.waitForFunction(() => document.querySelectorAll('#cGrid .pc').length > 0);
  await page.waitForLoadState('networkidle');
}

const etat = page => page.evaluate(async () => {
  await document.fonts.ready;
  return {
    cartes: document.querySelectorAll('#cGrid .pc').length,
    d3: typeof window.d3,
    polices: [...document.fonts].filter(f => f.status === 'loaded').length,
    deborde: document.documentElement.scrollWidth - window.innerWidth
  };
});

for (const largeur of [1280, 360]) {
  test(`la page se charge sans erreur en ${largeur} px`, async () => {
    const {contexte, page, erreurs, tiers} = await ouvrir({largeur});
    const e = await etat(page);
    assert.equal(e.cartes, 60);
    assert.equal(e.d3, 'object');
    assert.ok(e.polices > 0, 'aucune police chargée');
    assert.ok(e.deborde <= 0, `la page déborde de ${e.deborde} px`);
    assert.deepEqual(tiers, []);
    assert.deepEqual(erreurs, []);
    await contexte.close();
  });
}

test('toutes les fiches s’ouvrent et aucun lien ne mène nulle part', {timeout: 600_000}, async () => {
  const {contexte, page, erreurs} = await ouvrir({largeur: 360});
  const fiches = json('fiches.json');
  const depart = json('chars.json').map(c => 'p-' + slug(c.n));
  for (const [section, entrees] of Object.entries(fiches)) {
    if (section === 'serie') continue;
    if (section === 'film') { depart.push(...Object.keys(entrees).map(cle => 'f-' + cle)); continue; }
    for (const cle of Object.keys(entrees)) depart.push(`x-${section === 'typ' ? 'type' : section}-${cle}`);
  }
  const bilan = await page.evaluate(async depart => {
    const liens = racine => [...racine.querySelectorAll('a[href^="#"]')].map(a => a.getAttribute('href').slice(1)).filter(Boolean);
    const univers = new Set([...document.querySelectorAll('#vList [data-u]')].map(b => b.dataset.u));
    const file = [...depart, ...liens(document.body)], vus = new Set(), echecs = [];
    let ouvertes = 0;
    const signaler = m => { if (echecs.length < 25) echecs.push(m); };
    const controler = (dialogue, h) => {
      const texte = dialogue.innerText.match(/.{0,30}(undefined|NaN|\[object|Chargement).{0,10}/);
      if (texte) signaler(`${h} : texte suspect « ${texte[0]} »`);
      if (dialogue.scrollWidth > dialogue.clientWidth + 1) signaler(`${h} : la fiche déborde`);
    };
    while (file.length) {
      const h = file.shift();
      if (vus.has(h)) continue;
      vus.add(h);
      const sorte = h.match(/^([pfxu])-/)?.[1];
      if (sorte === 'u') { if (!univers.has(h.slice(2))) signaler(`${h} : univers inconnu`); continue; }
      if (!sorte) { if (!document.getElementById(h)) signaler(`${h} : ancre inconnue`); continue; }
      document.querySelectorAll('dialog[open]').forEach(d => d.close());
      await new Promise(ok => { addEventListener('hashchange', ok, {once: true}); location.hash = h; });
      const dialogue = document.querySelector({p: '#dlg', f: '#fdlg', x: '#xdlg'}[sorte]);
      if (!dialogue.open) { signaler(`${h} : la fiche ne s’ouvre pas`); continue; }
      ouvertes++;
      controler(dialogue, h);
      file.push(...liens(dialogue));
      /* Fiche d'une œuvre : chaque lieu du diagramme affiche un encart avec ses propres liens */
      for (const lieu of dialogue.querySelectorAll('.fpl')) {
        lieu.dispatchEvent(new MouseEvent('click', {bubbles: true}));
        const encart = document.getElementById('fpInfo');
        if (!encart.querySelector('.xmore')) signaler(`${h} : lieu sans fiche`);
        file.push(...liens(encart));
      }
    }
    return {ouvertes, echecs};
  }, depart);
  assert.deepEqual(bilan.echecs, []);
  assert.ok(bilan.ouvertes >= depart.length, `seulement ${bilan.ouvertes} fiches ouvertes`);
  assert.deepEqual(erreurs, []);
  console.log(`${bilan.ouvertes} fiches ouvertes`);
  await contexte.close();
});

test('les portraits s’affichent, y compris dans le diagramme d’un film', async () => {
  const {contexte, page, erreurs} = await ouvrir();
  await page.locator('#cGrid .pc .pt-img').first().scrollIntoViewIfNeeded();
  await page.waitForSelector('#cGrid .pc .pt-img.ok');
  await page.evaluate(() => { location.hash = 'f-iron-man'; });
  await page.waitForFunction(() => {
    const portraits = [...document.querySelectorAll('#fdC image[data-pt]')];
    return portraits.length > 0 && portraits.every(i => i.parentNode.classList.contains('ok'));
  });
  assert.deepEqual(erreurs, []);
  await contexte.close();
});

test('la politique de sécurité bloque un script injecté', async () => {
  const {contexte, page} = await ouvrir();
  const execute = await page.evaluate(async () => {
    const script = document.createElement('script');
    script.textContent = 'window.__injecte = "script"';
    document.body.append(script);
    document.body.insertAdjacentHTML('beforeend', '<img src="introuvable.png" alt="" onerror="window.__injecte = \'attribut\'">');
    await new Promise(ok => setTimeout(ok, 500));
    return window.__injecte ?? null;
  });
  assert.equal(execute, null);
  await contexte.close();
});

describe('hors-ligne', () => {
  test('l’application fonctionne sans réseau après une seule visite', async () => {
    const propre = await servir();
    const {contexte, page, erreurs} = await ouvrir({serviceWorker: true, url: propre.url});
    await page.evaluate(() => navigator.serviceWorker.ready);
    await propre.arreter();
    await contexte.setOffline(true);
    await page.reload();
    await pret(page);
    const e = await etat(page);
    assert.equal(e.cartes, 60);
    assert.equal(e.d3, 'object');
    assert.ok(e.polices > 0, 'aucune police hors-ligne');
    await page.evaluate(() => { location.hash = 'p-thor'; });
    await page.waitForSelector('#dlg[open] h4');
    assert.deepEqual(erreurs.filter(m => !/Failed to load resource|ERR_/.test(m)), []);
    await contexte.close();
  });
});

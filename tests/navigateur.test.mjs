/* Tests dans Chromium, sur la page réelle avec sa politique de sécurité */
import {test, describe, before, after} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {chromium} from 'playwright-core';
import {servir, json, slug} from './outils.mjs';

const IMAGES = /^https:\/\/(cdn\.marvel\.com|upload\.wikimedia\.org|static\.wikia\.nocookie\.net)\//;
/* Les portraits sont remplacés par un pixel : les tests ne dépendent ni de Marvel ni de Wikimedia */
const PIXEL = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
let navigateur, site;
const SECTIONS = ['accueil', 'timeline', 'orbites', 'histoire', 'cosmologie', 'multivers', 'mondes', 'gemmes', 'especes', 'equipes', 'personnages', 'chiffres', 'sagas',
  'ca-chauffe', 'mcu', 'series', 'series-animees', 'sony-fox', 'parcours', 'glossaire', 'trous-noirs', 'sources', 'plus'];

before(async () => {
  site = await servir();
  /* Marvel et Wikimedia sont rendus introuvables : même une demande qui échapperait à l'interception n'y arrive pas */
  navigateur = await chromium.launch({executablePath: process.env.CHROMIUM || undefined,
    args: ['--no-proxy-server', '--host-resolver-rules=MAP cdn.marvel.com ~NOTFOUND, MAP upload.wikimedia.org ~NOTFOUND, MAP static.wikia.nocookie.net ~NOTFOUND']});
});
after(async () => {
  await navigateur?.close();
  await site?.arreter();
});

async function ouvrir({largeur = 1280, serviceWorker = false, url = site.url, theme = 'light', reducedMotion = 'no-preference'} = {}) {
  const contexte = await navigateur.newContext({viewport: {width: largeur, height: 800}, colorScheme: theme, reducedMotion, serviceWorkers: serviceWorker ? 'allow' : 'block'});
  await contexte.route(IMAGES, r => r.fulfill({contentType: 'image/png', headers: {'access-control-allow-origin': '*'}, body: PIXEL}));
  const page = await contexte.newPage();
  suivre(page);
  /* L'index de la recherche globale est gardé pour être contrôlé */
  await page.addInitScript(() => document.addEventListener('um:index', e => { window.__index = e.detail; }));
  await page.addInitScript(() => document.addEventListener('um:timeline', e => { window.__timeline = e.detail; }));
  const erreurs = [], tiers = [];
  page.on('pageerror', e => erreurs.push(e.message));
  page.on('console', m => { if (m.type() === 'error') erreurs.push(m.text()); });
  page.on('request', r => { if (!r.url().startsWith(url) && !r.url().startsWith('data:') && !IMAGES.test(r.url())) tiers.push(r.url()); });
  await page.goto(url);
  await pret(page);
  return {contexte, page, erreurs, tiers};
}

const suivis = new WeakMap();
function suivre(page) {
  const s = {enCours: new Set(), depuis: Date.now()}, fin = r => { s.enCours.delete(r); s.depuis = Date.now(); };
  suivis.set(page, s);
  page.on('request', r => { s.enCours.add(r); s.depuis = Date.now(); });
  page.on('requestfinished', fin);
  page.on('requestfailed', fin);
}

async function pret(page) {
  await page.waitForFunction(() => document.querySelectorAll('#cGrid .pc').length > 0);
  /* Aucune requête en cours pendant une demi-seconde. « networkidle » de Playwright n'est parfois jamais signalé,
     alors que plus rien n'est en vol, quand la page s'ouvre directement sur une fiche */
  const s = suivis.get(page), limite = Date.now() + 30_000;
  while (s.enCours.size || Date.now() - s.depuis < 500) {
    if (Date.now() > limite) throw new Error(`requêtes sans fin : ${[...s.enCours].map(r => r.url()).join(', ')}`);
    await new Promise(r => setTimeout(r, 50));
  }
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

/* Une section à la fois : affiche celle d'un élément, comme le ferait un lien vers elle */
async function voir(page, selecteur) {
  const id = await page.locator(selecteur).first().evaluate(e => e.closest('#contenu > section').id);
  await page.evaluate(id => { location.hash = id; }, id);
  await page.locator('#' + id).waitFor();
}
/* Déplie un groupe de filtres par son bouton rond */
const filtres = (page, id) => page.locator(`.filtre > button[aria-controls="${id}"]`).click();

/* Met un diagramme à plat, à l'écran, et attend qu'il soit posé */
const POSER = `window.poserDiagramme = async (h, vue = '2d') => {
  const section = h.closest('#contenu > section');
  if (section && !section.hasAttribute('data-vu')) { const change = new Promise(r => addEventListener('hashchange', r, {once: true})); location.hash = section.id; await change; }
  h.scrollIntoView({block: 'center', behavior: 'instant'});
  h.scene.changer(vue, true);
  const image = () => new Promise(r => requestAnimationFrame(r));
  for (let n = 0; n < 200; n++) { await image(); if (n > 1 && !h.dataset.bouge && h.querySelector('.dgn:not(.hors)')) return h.scene; }
  throw new Error('diagramme jamais posé : ' + location.hash);
}`;

for (const largeur of [1280, 360]) {
  test(`la page se charge sans erreur en ${largeur} px`, async () => {
    const {contexte, page, erreurs, tiers} = await ouvrir({largeur});
    const e = await etat(page);
    assert.equal(e.cartes, largeur < 640 ? 20 : 60);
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
    /* Tout résultat de la recherche globale doit mener quelque part */
    depart.push(...window.__index.map(e => e.href.slice(1)));
    const liens = racine => [...racine.querySelectorAll('a[href^="#"]')].map(a => a.getAttribute('href').slice(1)).filter(Boolean);
    const univers = new Set([...document.querySelectorAll('#vList [data-u]')].map(b => b.dataset.u));
    const file = [...depart, ...liens(document.body)], vus = new Set(), echecs = [];
    let ouvertes = 0;
    const signaler = m => { if (echecs.length < 25) echecs.push(m); };
    const controler = (dialogue, h) => {
      const texte = dialogue.innerText.match(/.{0,30}(undefined|NaN|\[object|Chargement|déroule en \?).{0,10}/);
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

test('aucun guillemet ni signe double ne peut rester seul en bout de ligne', async () => {
  const {contexte, page, erreurs} = await ouvrir({largeur: 360});
  /* Un signe précédé (ou, pour «, suivi) d'une espace ordinaire peut passer seul à la ligne */
  const seuls = sel => page.evaluate(sel => { const w = document.createTreeWalker(document.querySelector(sel), 4), l = [];
    while (w.nextNode()) { const m = w.currentNode.data.match(/.{0,20}(?:« | [»;:!?]).{0,20}/); if (m && !w.currentNode.parentNode.closest('script,style')) l.push(m[0]); } return l; }, sel);
  for (const [h, sel] of [['f-cloak-dagger-saison-1', '#fdC'], ['f-les-agents-du-s-h-i-e-l-d-saison-2', '#fdC'], ['p-thor', '#dlgC'], ['x-conflit-civil-war', '#xdC'], ['x-franchise-lego', '#xdC']]) {
    await page.evaluate(h => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); location.hash = h; }, h);
    await page.waitForFunction(sel => document.querySelector(sel)?.closest('dialog')?.open && document.querySelector(sel + ' h3'), sel);
    await page.waitForTimeout(300);
    assert.deepEqual(await seuls(sel), [], h);
  }
  /* Le combat affiché au toucher d'un numéro */
  await page.evaluate(() => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); location.hash = 'x-conflit-civil-war'; });
  await page.waitForSelector('#xdC .cnb');
  await page.evaluate(() => document.querySelector('#xdC .cnb').click());
  await page.waitForSelector('#xdC .cfp p');
  assert.deepEqual(await seuls('#xdC .cfp'), []);
  /* Le texte d'une étape des frises de la page */
  await page.evaluate(() => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); });
  for (const z of ['#histList', '#sgList']) {
    await voir(page, z);
    await page.locator(z + ' .dg').scrollIntoViewIfNeeded();
    await page.locator(z + ' [data-m=avance]').click();
    await page.waitForSelector(z + ' .dgi h3');
    assert.deepEqual(await seuls(z), [], z);
  }
  /* Les textes fixes de la page */
  assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('p.lead,.bhleg')].map(e => e.textContent).filter(t => /« | [»;:!?]/.test(t))), []);
  assert.deepEqual(erreurs, []);
  await contexte.close();
});

test('les portraits s’affichent, y compris dans le diagramme d’un film', async () => {
  const {contexte, page, erreurs} = await ouvrir();
  await voir(page, '#cGrid');
  await page.locator('#cGrid .pc .pt-img').first().scrollIntoViewIfNeeded();
  await page.waitForSelector('#cGrid .pc .pt-img.ok');
  await page.evaluate(() => { location.hash = 'f-iron-man'; });
  await page.locator('#fdC .dg').last().scrollIntoViewIfNeeded();
  await page.waitForFunction(() => {
    const portraits = [...document.querySelectorAll('#fdC .dgn img[data-pt]')];
    return portraits.length > 0 && portraits.every(i => i.parentNode.classList.contains('ok'));
  });
  assert.deepEqual(erreurs, []);
  await contexte.close();
});

test('l’image d’un personnage suit l’œuvre ; ailleurs, c’est la plus récente à l’écran', async () => {
  const {contexte, page, erreurs} = await ouvrir();
  const persos = json('chars.json');
  const image = (n, libelle) => { const c = persos.find(x => x.n === n); return [[c.il, c.i], ...c.v].find(([l]) => l === libelle)[1]; };
  const dans = async (adresse, zone, slug) => {
    await page.evaluate(h => { location.hash = h; }, adresse);
    /* L'image est lue dans le code source de la fiche : le chargement ne compte pas */
    const lien = page.locator(`${zone} .dg a[href="#p-${slug}"] img`).first();
    await lien.waitFor({state: 'attached'});
    return lien.getAttribute('src');
  };
  for (const [adresse, zone, nom, slug, libelle] of [
    ['f-captain-america-1990', '#fdC', 'Captain America', 'captain-america', 'Film · Captain America (1990)'],
    ['f-captain-america-first-avenger', '#fdC', 'Captain America', 'captain-america', 'Film · MCU'],
    ['f-daredevil', '#fdC', 'Daredevil', 'daredevil', 'Film · Daredevil (Fox)'],
    ['f-daredevil-saison-1', '#fdC', 'Daredevil', 'daredevil', 'Série · MCU'],
    ['f-hulk', '#fdC', 'Hulk', 'hulk', 'Film · Hulk (2003)'],
    ['f-what-if-saison-2', '#fdC', 'Captain Carter', 'captain-carter', 'Animation · What If…?'],
    ['f-the-marvel-super-heroes', '#fdC', 'Captain America', 'captain-america', 'Comics'],
    ['x-conflit-civil-war', '#xdC', 'Captain America', 'captain-america', 'Comics'],
  ]) assert.equal(await dans(adresse, zone, slug), image(nom, libelle), adresse);
  /* Sujet général : Daredevil est plus récent en série qu'au cinéma ; un dessin animé ne passe pas devant une actrice */
  for (const [nom, slug, libelle] of [['Daredevil', 'daredevil', 'Série · MCU'], ['Black Widow', 'black-widow', 'Film · MCU'], ['Docteur Fatalis', 'docteur-fatalis', 'Film · Les 4 Fantastiques : Premiers pas'], ['Captain Carter', 'captain-carter', 'Film · Terre-838 (MCU)']]) {
    await page.evaluate(h => { location.hash = h; }, `p-${slug}`);
    await page.waitForFunction(h => document.querySelector('#dlg[open]') && location.hash === h, `#p-${slug}`);
    await page.waitForFunction(src => document.querySelector('#dlg .mh img[data-pt]')?.getAttribute('src') === src, image(nom, libelle), {timeout: 5000}).catch(() => assert.fail(nom));
  }
  assert.deepEqual(erreurs, []);
  await contexte.close();
});

test('la fiche montre les représentations à l’écran, film d’abord et comics en dernier', async () => {
  const {contexte, page, erreurs} = await ouvrir({largeur: 360});
  await page.evaluate(() => { location.hash = 'p-wolverine'; });
  await page.waitForSelector('#dlg[open] .reps figure');
  const legendes = await page.locator('#dlg .reps figcaption').allInnerTexts();
  assert.ok(legendes.length >= 3, legendes.join(', '));
  assert.match(legendes[0], /^Film · /);
  assert.equal(legendes.at(-1), 'Comics');
  /* La première est l'icône de la fiche */
  const premiere = await page.locator('#dlg .reps img').first().getAttribute('src');
  assert.equal(await page.locator('#dlg .mh img[data-pt]').getAttribute('src'), premiere);
  for (const image of await page.locator('#dlg .reps .pt-img').all()) {
    await image.scrollIntoViewIfNeeded();
    await image.and(page.locator('.ok')).waitFor();
  }
  assert.equal(await page.locator('#dlg').evaluate(d => d.scrollWidth - d.clientWidth), 0);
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

describe('recherche globale', () => {
  const titres = page => page.locator('#rechL [role=option] b').allInnerTexts();

  test('l’index couvre tous les personnages et toutes les sortes de fiches', async () => {
    const {contexte, page} = await ouvrir();
    await page.waitForFunction(() => window.__index?.length);
    const index = await page.evaluate(() => window.__index.map(({href, group}) => ({href, group})));
    assert.equal(index.filter(e => e.group === 'Personnages').length, json('chars.json').length);
    for (const debut of ['#p-', '#f-', '#x-team-', '#x-lieu-', '#x-verse-', '#x-saga-', '#x-conflit-', '#x-hist-', '#x-gem-', '#x-species-', '#x-createur-', '#x-phase-', '#x-franchise-', '#g-']) {
      assert.ok(index.some(e => e.href.startsWith(debut)), `aucune entrée ${debut}`);
    }
    await contexte.close();
  });

  test('clavier : ouvrir, chercher sans accents ni tirets, choisir, fermer', async () => {
    const {contexte, page, erreurs} = await ouvrir();
    await page.keyboard.press('Control+k');
    await page.waitForSelector('#rech[open]');
    await page.keyboard.type('spiderman');
    assert.equal((await titres(page))[0], 'Spider-Man');
    await page.locator('#rech input').fill('eternels');
    assert.ok((await titres(page)).some(t => /Éternels/.test(t)));
    await page.locator('#rech input').fill('zzzzzz');
    assert.equal(await page.locator('#rech [role=status]').innerText(), 'Aucun résultat');
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#rech input').inputValue(), '');
    await page.keyboard.press('Escape');
    await page.waitForSelector('#rech', {state: 'hidden'});

    await page.locator('#rechBtn').focus();
    await page.keyboard.press('Enter');
    await page.keyboard.type('thor');
    assert.equal(await page.locator('#rechL [aria-selected=true] b').innerText(), 'Thor');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('Enter');
    await page.waitForSelector('#dlg[open] h4');
    assert.equal(await page.title(), 'Thor — Univers Marvel');
    await page.keyboard.press('Escape');
    await page.waitForSelector('#dlg', {state: 'hidden'});
    assert.equal(await page.evaluate(() => document.activeElement.id), 'rechBtn');
    await page.waitForFunction(() => document.title.startsWith('Univers Marvel : '));
    assert.deepEqual(erreurs, []);
    await contexte.close();
  });

  test('en 360 px : voir tous les résultats d’un groupe, puis suivre un terme du glossaire', async () => {
    const {contexte, page, erreurs} = await ouvrir({largeur: 360});
    await page.locator('#rechBtn').click();
    await page.keyboard.type('spider');
    const avant = (await titres(page)).length;
    await page.locator('#rechL .rmore').first().click();
    assert.ok((await titres(page)).length > avant);
    assert.ok(await page.evaluate(() => { const d = document.getElementById('rech'); return d.scrollWidth <= d.clientWidth; }), 'la recherche déborde');
    await page.locator('#rech input').fill('variante');
    await page.locator('#rechL a[href="#g-variante"]').click();
    await page.waitForFunction(() => document.activeElement?.id === 'g-variante');
    assert.deepEqual(erreurs, []);
    await contexte.close();
  });
});

test('frises : le MCU et les films Sony et Fox ont chacun leurs ordres et leur sélection', async () => {
  const {contexte, page, erreurs} = await ouvrir();
  const selection = id => page.locator(`${id} h3`).innerText();
  const mcu = await selection('#mcuInfo');
  await voir(page, '#hfTrack');
  await page.locator('#hfTrack .dot[aria-label="Logan"]').click();
  await page.waitForSelector('#fdlg[open] h4');
  await page.keyboard.press('Escape');
  assert.match(await selection('#hfInfo'), /^Logan/);
  assert.equal(await selection('#mcuInfo'), mcu);
  assert.equal(await page.locator('#mcuTrack .dot[aria-pressed=true]').count(), 1);
  await page.locator('#hOrdC').click();
  const titres = await page.locator('#hfList button.ml b').allInnerTexts();
  assert.equal(titres.length, await page.locator('#hfTrack .dot').count());
  assert.ok(titres.indexOf('X-Men : Le Commencement') < titres.indexOf('X-Men'));
  assert.ok(titres.indexOf('Madame Web') < titres.indexOf('Venom'));
  assert.equal(await page.locator('#hfList h3.uh a[href^="#x-verse-"]').count(), await page.locator('#hfList h3.uh').count());
  assert.equal(await page.locator('#mOrdR').getAttribute('aria-pressed'), 'true');
  assert.deepEqual(erreurs, []);
  await contexte.close();
});

test('« En chiffres » : les films hors MCU par série, avec leur fiche détaillée', async () => {
  const {contexte, page, erreurs} = await ouvrir({largeur: 360});
  const barres = await page.locator('#chHors a.br').evaluateAll(l => l.map(a => [a.getAttribute('href'), +a.querySelector('.v').textContent]));
  assert.equal(barres.length, 20);
  assert.ok(barres.every(([h]) => h.startsWith('#x-franchise-')));
  /* Les barres comptent tous les films de la section, ni plus ni moins */
  assert.equal(barres.reduce((n, [, v]) => n + v, 0), await page.locator('#hfList button.ml').count());
  await voir(page, '#chiffres');
  await page.locator('#chiffres a[href="#x-stats-sony-fox"]').click();
  await page.waitForSelector('dialog[open] h4');
  const titres = await page.locator('dialog[open] h4').allInnerTexts();
  for (const t of ['Films par série', 'Séries et décennies de sortie', 'Studios et formats', 'Sorties par année', 'Films par univers', 'Lieux les plus vus']) {
    assert.ok(titres.some(x => x.toLowerCase() === t.toLowerCase()), `section absente : ${t}`);
  }
  assert.ok(await page.locator('dialog[open] a.br[href^="#p-"]').count() > 0);
  /* Aucune barre ni valeur ne sort de la fiche */
  assert.equal(await page.locator('dialog[open]').evaluate(d => { const f = d.getBoundingClientRect(); return [...d.querySelectorAll('.br, .br .v')].filter(e => { const r = e.getBoundingClientRect(); return r.left < f.left || r.right > f.right; }).length; }), 0);
  assert.deepEqual(erreurs, []);
  await contexte.close();
});

test('un autre nom mène à la fiche, sans confondre deux personnes', async () => {
  const {contexte, page, erreurs} = await ouvrir();
  const fiche = async adresse => {
    await page.evaluate(h => { location.hash = h; }, adresse);
    const d = page.locator('dialog[open]');
    await d.locator('h4').first().waitFor();
    return d;
  };
  for (const [adresse, texte, cible] of [
    ['p-la-guepe', 'Hank Pym', '#p-ant-man-hank-pym'],
    ['p-havok', 'Cyclope \\(Cyclops\\)', '#p-cyclope'],
    ['x-lieu-etoile-a-neutrons', 'La Femme invisible \\(Invisible Woman\\)', '#p-la-femme-invisible'],
    ['x-team-GG', 'Les Badoon', '#x-species-badoon'],
    ['x-team-NM', 'Le Club des Damnés', '#x-team-HC']
  ]) {
    const d = await fiche(adresse);
    assert.equal(await d.locator('.xchips a.chip', {hasText: new RegExp(`^${texte}$`)}).first().getAttribute('href'), cible, `${adresse} : ${texte}`);
  }
  /* La femme du Caïd n'est pas la Vanessa de Deadpool */
  const caid = await fiche('p-le-caid');
  assert.equal(await caid.locator('.xchips a.chip', {hasText: /^Vanessa Fisk/}).first().getAttribute('href'), '#p-vanessa-fisk');
  assert.deepEqual(erreurs, []);
  await contexte.close();
});

test('noms : original entre parenthèses partout, sauf dans les diagrammes', async () => {
  const {contexte, page, erreurs} = await ouvrir();
  const fiche = async h => { await page.evaluate(h => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); location.hash = h; }, h); await page.waitForSelector('dialog[open] h3'); return page.locator('dialog[open] h3').first().innerText(); };
  assert.equal(await fiche('p-black-widow'), 'La Veuve noire (Black Widow)');
  assert.equal(await fiche('p-hawkeye-kate-bishop'), 'Œil-de-Faucon (Hawkeye, Kate Bishop)');
  assert.equal(await fiche('p-thor'), 'Thor');
  /* Deux fiches fusionnées : l'ancienne adresse reste bonne */
  assert.equal(await fiche('p-grim-reaper'), 'Le Faucheur (Grim Reaper)');
  assert.equal(await fiche('p-joe-mcgillicuddy'), 'Ezekiel Stane');
  assert.equal(await fiche('x-earth-latverie'), 'Latvérie (Latveria)');
  assert.equal(await fiche('x-lieu-chambre-rouge'), 'Chambre rouge (Red Room)');
  await fiche('x-team-AV');
  assert.ok((await page.locator('dialog[open] .chip').allTextContents()).includes('La Sorcière rouge (Scarlet Witch)'));
  await fiche('f-avengers');
  const noms = await page.locator('dialog[open] .dg .nm').allTextContents();
  assert.ok(noms.includes('La Veuve noire') && noms.includes('Œil-de-Faucon'), noms.join(', '));
  assert.ok(!noms.some(n => n.includes('(Black Widow)')), noms.join(', '));
  await page.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close()));
  await page.click('#rechBtn');
  /* Les deux noms trouvent la fiche, en tête */
  for (const [q, titre] of [['black widow', 'La Veuve noire (Black Widow)'], ['tornade', 'Tornade (Storm)'], ['storm', 'Tornade (Storm)'], ['latveria', 'Latvérie (Latveria)']]) {
    await page.fill('#rech input', q);
    assert.equal(await page.locator('#rech [role=option] b').first().innerText(), titre, q);
  }
  assert.deepEqual(erreurs, []);
  await contexte.close();
});

test('films hors MCU : section, fiches de personnage et liens', async () => {
  const {contexte, page, erreurs} = await ouvrir();
  assert.equal(await page.locator('#hfPhases a[href^="#x-franchise-"]').count(), 20);
  await voir(page, '#hfList');
  const films = await page.locator('#hfList button.ml').count();
  assert.ok(films >= 34);
  assert.equal(await page.locator('#hfTrack .dot').count(), films);
  /* Aucun point de la frise ne doit en recouvrir un autre */
  const centres = await page.evaluate(() => document.querySelector('#hfTrack .dg').scene.plan().q);
  assert.deepEqual(centres.filter(([x, y], i) => centres.some(([a, b], j) => j > i && Math.hypot(x - a, y - b) < 18)), []);
  await page.locator('#hfList button.ml', {hasText: /^\d+Deadpool ·/}).click();
  await page.waitForSelector('#fdlg[open] h4');
  assert.match(await page.locator('#fdlg .mh span').innerText(), /X-Men et Deadpool · Fox/);
  assert.equal(await page.locator('#fdC a[href^="https://www.marvel.com"]').count(), 0);
  await page.keyboard.press('Escape');
  /* Fermer revient à l'adresse d'où la fiche a été ouverte */
  await page.waitForFunction(() => location.hash === '#sony-fox' && !document.querySelector('dialog[open]'));
  const fiche = async h => { await page.evaluate(h => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); location.hash = h; }, h); await page.waitForSelector('dialog[open] h4'); };
  await fiche('p-wolverine');
  assert.ok(await page.locator('#dlgC a[href="#f-logan"]').count() > 0);
  /* Une série Netflix ne doit pas renvoyer au film Fox du même titre */
  await fiche('p-elektra');
  const ecran = await page.locator('#dlgC h4:text-is("À l\'écran") + p').innerHTML();
  assert.match(ecran, /<a href="#f-daredevil">Daredevil<\/a> \(Fox, 2003\)&nbsp;; Daredevil \(Netflix/);
  await fiche('x-annee-2002');
  assert.ok(await page.locator('#xdlg a[href="#f-spider-man"]').count() > 0);
  assert.deepEqual(erreurs, []);
  await contexte.close();
});

test('autres séries et courts métrages : section, chronologie, fiches et liens', async () => {
  const {contexte, page, erreurs} = await ouvrir();
  assert.equal(await page.locator('#tvPhases a[href^="#x-franchise-"]').count(), 25);
  assert.equal(await page.locator('#tvTrack .dot').count(), 71);
  assert.equal(await page.locator('#tvList button.ml').count(), 71);
  await voir(page, '#tvList');
  await page.locator('#nOrdC').click();
  const titres = await page.locator('#tvList button.ml b').allInnerTexts();
  assert.equal(titres.length, 71);
  /* marvel.com ne place pas ces séries : elles suivent, et chaque univers a son titre */
  assert.deepEqual(await page.locator('#tvList h3').allInnerTexts(), ['Hors de la chronologie de marvel.com', 'Terre-57780 · Spidey Super Stories', 'Terre-730911 · The Amazing Spider-Man (télévision)', "Terre-400005 · L'Incroyable Hulk (télévision)", 'Terre-51778 · Spider-Man japonais', 'Terre-96173 · Téléfilm Docteur Strange', 'Terre-600043 · Téléfilms Captain America', 'Terre-635972 · Pilote Power Pack', 'Terre-700029 · Téléfilm Generation X', 'Terre-5724 · Téléfilm Nick Fury', 'Terre-26320 · Univers des films Blade', 'Terre-16828 · Team Thor', 'Terre-17040 · Legion', 'Terre-10005 · Univers X-Men de la Fox', 'Terre-17372 · The Gifted', 'Helstrom', 'Terre-62533 · Univers de Spider-Noir']);
  assert.doesNotMatch(await page.locator('#tvList').innerText(), /déroule en \?/);
  assert.ok(titres.indexOf('Agent Carter (court métrage)') < titres.indexOf('Le Consultant'));
  assert.ok(titres.indexOf('Daredevil, saison 1') < titres.indexOf('The Defenders'));
  await page.locator('#tvList button.ml', {hasText: 'Daredevil, saison 1'}).click();
  await page.waitForSelector('#fdlg[open] h4');
  assert.match(await page.locator('#fdlg .mh span').innerText(), /Daredevil · Netflix/);
  const texte = await page.locator('#fdlg').innerText();
  assert.match(texte, /I Am Groot/);
  assert.match(texte, /Jessica Jones, saison 1/);
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => location.hash === '#series' && !document.querySelector('dialog[open]'));
  const fiche = async h => { await page.evaluate(h => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); location.hash = h; }, h); await page.waitForSelector('dialog[open] h4'); };
  await fiche('p-daredevil');
  assert.ok(await page.locator('#dlgC a[href="#f-daredevil-saison-3"]').count() > 0);
  assert.ok(await page.locator('#dlgC a[href="#f-the-defenders"]').count() > 0);
  /* Une série d’un autre univers le dit, et la première apparition à l’écran mène à la série */
  await fiche('f-legion-saison-1');
  assert.match(await page.locator('#fdlg').innerText(), /un autre univers, hors de la chronologie du MCU/);
  assert.ok(await page.locator('#fdlg a[href="#u-17040"]').count() > 0);
  await fiche('f-runaways-saison-1');
  assert.match(await page.locator('#fdlg').innerText(), /marvel\.com ne place pas cette saison/);
  await fiche('p-quake');
  assert.ok(await page.locator('#dlgC a[href="#f-les-agents-du-s-h-i-e-l-d-saison-1"]').count() > 0);
  for (const [c, w] of [['megawatt', 'spider-noir'], ['jocasta', 'visionquest']]) {
    await fiche('p-' + c);
    assert.ok(await page.locator('#dlgC a[href="#f-' + w + '"]').count() > 0, c + ' → ' + w);
  }
  await fiche('x-franchise-os');
  assert.equal(await page.locator('#xdlg a[href="#f-article-47"]').count() > 0, true);
  assert.deepEqual(erreurs, []);
  await contexte.close();
});

test('films et séries anciens : liens sans confusion de titres, formats et univers', async () => {
  const {contexte, page, erreurs} = await ouvrir();
  const fiche = async h => { await page.evaluate(h => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); location.hash = h; }, h); await page.waitForSelector('dialog[open] h4'); };
  const ecran = () => page.locator('#dlgC h4:text-is("À l\'écran") + p a').first().getAttribute('href');
  /* Un même titre désigne un film du MCU, un film hors MCU ou une ancienne série */
  for (const [personnage, cible] of [
    ['p-jack-mcgee', '#f-l-incroyable-hulk-telefilm-pilote'],
    ['p-abomination', '#f-l-incroyable-hulk'],
    ['p-rita-conway', '#f-the-amazing-spider-man-saison-1'],
    ['p-mary-parker', '#f-the-amazing-spider-man'],
    ['p-blade', '#f-blade']
  ]) {
    await fiche(personnage);
    assert.equal(await ecran(), cible, personnage);
  }
  for (const [adresse, attendu] of [
    ['f-blade', /New Line/],
    ['f-docteur-strange-telefilm-1978', /Téléfilm/],
    ['f-slingshot', /Websérie/],
    ['f-spidey-super-stories', /octobre 1974/]
  ]) {
    await fiche(adresse);
    assert.match(await page.locator('#fdlg').innerText(), attendu, adresse);
  }
  assert.doesNotMatch(await page.locator('#fdlg').innerText(), /1(er)? octobre 1974/);
  /* Chaque univers ancien a sa ligne temporelle dans le parcours */
  await page.evaluate(() => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); });
  await page.evaluate(() => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); });
  await voir(page, '#pvList');
  await page.click('#pvL');
  const titres = await page.locator('#pvList h3').allInnerTexts();
  for (const t of ['Blade · Terre-26320', "L'Incroyable Hulk à la télévision · Terre-400005", 'Man-Thing · Terre-58460'])
    assert.ok(titres.some(x => x.toLowerCase() === t.toLowerCase()), t);
  assert.deepEqual(erreurs, []);
  await contexte.close();
});

test('courts métrages récents : fiches, liens et place dans les parcours', async () => {
  const {contexte, page, erreurs} = await ouvrir();
  const fiche = async h => { await page.evaluate(h => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); location.hash = h; }, h); await page.waitForSelector('dialog[open] h4'); };
  /* Un court métrage que marvel.com ne place pas le dit, sans parler de série */
  await fiche('f-peter-s-to-do-list');
  const texte = await page.locator('#fdlg').innerText();
  assert.match(texte, /ne place pas ce court métrage/);
  assert.doesNotMatch(texte, /cette série/);
  await fiche('p-darryl-jacobson');
  assert.ok(await page.locator('#dlgC a[href="#f-team-thor"]').count() > 0);
  await fiche('p-betty-brant');
  assert.ok(await page.locator('#dlgC a[href="#f-teachers-travel-tips"]').count() > 0);
  await page.evaluate(() => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); });
  await page.evaluate(() => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); });
  await voir(page, '#pvList');
  await page.click('#pvL');
  /* Les titres de chaque bloc de la ligne temporelle */
  const blocs = await page.$eval('#pvList', l => [...l.children].reduce((b, e) => {
    if (e.tagName === 'H3') b.push([e.textContent]);
    else if (e.classList.contains('pv')) b.at(-1).push(e.querySelector('a, b').textContent);
    return b;
  }, []));
  const bloc = titre => blocs.find(b => b[0] === titre)?.slice(1) || [];
  const xm = bloc('X-Men de la Fox · Terre-10005');
  assert.equal(xm.indexOf('No Good Deed'), xm.indexOf('Deadpool') + 1, 'No Good Deed suit Deadpool');
  assert.ok(bloc('Courts métrages hors de la chronologie de marvel.com').includes("Peter's To-Do List"));
  assert.ok(!bloc("Séries d'ABC, Hulu et Freeform").includes("Peter's To-Do List"));
  assert.deepEqual(bloc('Team Thor · Terre-16828'), ['Team Thor', 'Team Thor : Partie 2', 'Team Darryl']);
  assert.deepEqual(erreurs, []);
  await contexte.close();
});

test('films d’animation : fiches, pays de sortie, images créditées et lignes temporelles', async () => {
  const {contexte, page, erreurs} = await ouvrir();
  const fiche = async h => { await page.evaluate(h => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); location.hash = h; }, h); await page.waitForSelector('dialog[open] h4'); };
  /* Une œuvre japonaise n'est pas datée des États-Unis */
  const sortie = () => page.locator('#fdC dl dd').first().innerText();
  for (const s of ['dracula-sovereign-of-the-damned', 'frankenstein-legend-of-terror', 'spider-man-serie-japonaise', 'spider-man-film-japonais-1978']) {
    await fiche('f-' + s);
    assert.match(await sortie(), /\(Japon\)$/, s);
  }
  await fiche('f-les-vengeurs-ultimate');
  assert.match(await sortie(), /\(États-Unis\)$/);
  /* Les portraits des diagrammes viennent aussi de la Marvel Database : la mention le dit */
  assert.match(await page.locator('#fdC').innerText(), /Images © Marvel[^\n]*Marvel Database\./);
  await fiche('p-domini');
  assert.match(await page.locator('#dlgC').innerText(), /Image © Marvel, affichée depuis la Marvel Database\./);
  /* La fiche d'un personnage mène au film cité dans « À l'écran » */
  await fiche('p-hiro-hamada');
  assert.equal(await page.locator('#dlgC h4:text-is("À l\'écran") + p a').getAttribute('href'), '#f-les-nouveaux-heros');
  await page.evaluate(() => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); });
  await page.evaluate(() => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); });
  await voir(page, '#pvList');
  await page.click('#pvL');
  const blocs = await page.$eval('#pvList', l => [...l.children].reduce((b, e) => {
    if (e.tagName === 'H3') b.push([e.textContent]);
    else if (e.classList.contains('pv')) b.at(-1).push(e.querySelector('a, b').textContent);
    return b;
  }, []));
  const bloc = titre => blocs.find(b => b[0] === titre)?.slice(1);
  assert.deepEqual(bloc('Téléfilms Toei · Terre-800801'), ['Frankenstein : Legend of Terror', 'Dracula : Sovereign of the Damned']);
  assert.deepEqual(bloc('Wolverine, les Avengers et Hulk vs. · Terre-8096').slice(0, 2), ['Thor : Légendes d’Asgard', 'Hulk vs. Thor et Wolverine']);
  assert.deepEqual(erreurs, []);
  await contexte.close();
});

test('séries animées : section, univers, fiches, liens et parcours', async () => {
  const {contexte, page, erreurs} = await ouvrir();
  assert.equal(await page.locator('#animPhases a[href^="#x-franchise-"]').count(), 64);
  assert.equal(await page.locator('#animTrack .dot').count(), 174);
  /* La frise a une ligne pour Disney et une pour les séries japonaises */
  await page.evaluate(POSER);
  const lignesFrise = await page.evaluate(async () => {
    const h = document.querySelector('#animTrack .dg'), scene = await window.poserDiagramme(h), haut = e => new DOMMatrix(e.style.transform).f;
    const noms = [...h.querySelectorAll('.dgr')].map(l => [haut(l), l.textContent]), {q} = scene.plan(), e = haut(scene.els[scene.els.length - 1]) - q.at(-1)[1];
    return scene.els.map((p, i) => [p.getAttribute('aria-label'), noms.filter(([y]) => y < q[i][1] + e).at(-1)[1]]);
  });
  const ligne = Object.fromEntries(lignesFrise);
  assert.equal(lignesFrise.filter(([, l]) => l === 'Japon').length, 7);
  assert.equal(ligne['Marvel Future Avengers, saison 1'], 'Japon');
  assert.equal(ligne['Ultimate Spider-Man, saison 1'], 'Disney');
  assert.equal(ligne['M.O.D.O.K.'], 'Autres chaînes');
  assert.equal(ligne['X-Men (1992), saison 1'], 'Fox Kids');
  /* Ce qui n'est pas une série a sa ligne */
  assert.equal(ligne['Baymax!'], 'Disney');
  for (const t of ['Iron Man: Extremis', 'Black Panther (2010)', 'Avengers: Mech Strike']) assert.equal(ligne[t], 'Motion comics', t);
  for (const t of ['What The--?!', 'Spider-Ham: Caught in a Ham', 'LEGO Marvel Avengers: Code Red'])
    assert.equal(ligne[t], 'Courts, spéciaux et webséries', t);
  assert.equal(await page.locator('#animList button.ml').count(), 174);
  await voir(page, '#animList');
  await page.locator('#aOrdC').click();
  assert.equal(await page.locator('#animList button.ml').count(), 174);
  /* Un bloc par univers : ils n'ont pas de chronologie commune */
  const univers = await page.locator('#animList h3').allInnerTexts();
  assert.equal(univers.length, 55);
  assert.ok(univers.includes('Terre-92131 · X-Men et Spider-Man des années 1990'), univers.join(', '));
  await page.locator('#animList button.ml', {hasText: 'X-Men (1992), saison 1'}).click();
  await page.waitForSelector('#fdlg[open] h4');
  assert.equal(await page.locator('#fdlg .mh span').innerText(), 'Animation · X-Men (1992) · Fox Kids');
  assert.match(await page.locator('#fdC').innerText(), /Saison n° 1 sur 5/);
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !document.querySelector('dialog[open]'));
  /* « À l'écran » mène à la série citée */
  for (const [perso, cible] of [['morph', 'x-men-1992-saison-1'], ['century', 'iron-man-1994-saison-1'], ['lady-dorma', 'the-marvel-super-heroes'],
      ['robbie-robertson', 'spider-man-telefilm-1977'], ['swarm', 'spider-man-and-his-amazing-friends-saison-1'],
      ['spyke', 'x-men-evolution-saison-1'], ['lucia-von-bardas', 'les-4-fantastiques-2006'], ['armor', 'marvel-anime-x-men'],
      ['obake', 'les-nouveaux-heros-la-serie-saison-1'], ['hit-monkey', 'hit-monkey-saison-1'],
      ['songbird', 'marvel-rising-battle-of-the-bands'], ['demolition-man', 'lego-marvel-avengers-mission-demolition'],
      ['docteur-crawdaddy', 'spider-ham-caught-in-a-ham'], ['maya-hansen', 'iron-man-extremis'],
      ['kavita-rao', 'x-men-l-affrontement-final'], ['zuras', 'eternals-motion-comic'], ['kingo', 'les-eternels'],
      ['anathi', 'marvel-realm-of-champions-realm-on-the-march'], ['ultimo', 'iron-man-advertorial']]) {
    await page.evaluate(p => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); location.hash = 'p-' + p; }, perso);
    await page.waitForSelector('#dlg[open] h4');
    assert.equal(await page.locator('#dlgC h4:text-is("À l\'écran") + p a').getAttribute('href'), '#f-' + cible, perso);
  }
  assert.match(await page.locator('#dlgC').innerText(), /Séries et courts animés avec sa fiche/);
  await page.evaluate(() => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); });
  const lire = () => page.$eval('#pvList', l => [...l.children].reduce((b, e) => {
    if (e.tagName === 'H3') b.push([e.textContent]);
    else if (e.classList.contains('pv')) b.at(-1).push(e.querySelector('a, b').textContent);
    return b;
  }, []));
  await page.evaluate(() => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); });
  await voir(page, '#pvList');
  await page.click('#pvL');
  const lignes = await lire(), bloc = lignes.find(b => b[0] === 'X-Men et Spider-Man animés · Terre-92131');
  assert.equal(bloc.length - 1, 12);
  assert.ok(bloc.includes('X-Men (1992), saison 1') && bloc.includes("X-Men '97, saison 2"));
  const titres = await page.locator('#animList button.ml b').allInnerTexts();
  /* Chaque série animée est dans une ligne temporelle, et une seule */
  for (const t of titres) assert.equal(lignes.flatMap(b => b.slice(1)).filter(x => x === t).length, 1, t);
  await page.click('#pvC');
  assert.equal((await lire()).find(b => b[0] === 'Séries et courts métrages animés').length - 1, 174);
  assert.deepEqual(erreurs, []);
  await contexte.close();
});

test('courts, spéciaux et webséries animés : fiches, filtres du parcours et Spider-Verse', async () => {
  const {contexte, page, erreurs} = await ouvrir();
  const fiche = async s => {
    await page.evaluate(h => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); location.hash = 'f-' + h; }, s);
    await page.waitForSelector('#fdlg[open] h4');
    return page.locator('#fdC').innerText();
  };
  const special = await fiche('lego-marvel-avengers-code-red');
  assert.match(await page.locator('#fdlg .mh span').innerText(), /^Épisode spécial/);
  assert.match(special, /Œuvre n° \d+ sur 11 de «\u00a0LEGO Marvel\u00a0»/);
  assert.match(special, /Auteurs/i);
  assert.match(await fiche('spider-ham-caught-in-a-ham'), /Studio|Auteurs/i);
  await page.evaluate(() => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); });
  const titres = () => page.$$eval('#pvList .pv', l => l.map(e => e.querySelector('a, b').textContent));
  const trois = ['LEGO Marvel Avengers: Code Red', 'What The--?!', 'X-Men (1992), saison 1'];
  const presents = async () => { const t = await titres(); return trois.map(x => t.includes(x)); };
  assert.deepEqual(await presents(), [true, true, true]);
  /* Un court animé suit les deux filtres, une série animée le seul filtre « Animation » */
  await voir(page, '#pvList');
  await filtres(page, 'pvFiltres');
  await page.click('#pvFiltres [data-k="S"]');
  assert.deepEqual(await presents(), [false, false, true]);
  await page.click('#pvFiltres [data-k="S"]');
  await page.click('#pvFiltres [data-k="A"]');
  assert.deepEqual(await presents(), [false, false, false]);
  await page.click('#pvFiltres [data-k="A"]');
  await page.click('#pvL');
  const bloc = await page.$eval('#pvList', l => {
    const t = [...l.children], i = t.findIndex(e => e.tagName === 'H3' && e.textContent === 'Spider-Verse'), b = [];
    for (const e of t.slice(i + 1)) { if (e.tagName === 'H3') break; if (e.classList.contains('pv')) b.push(e.querySelector('a, b').textContent); }
    return b;
  });
  assert.deepEqual(bloc, ['Spider-Ham: Caught in a Ham', 'Spider-Man : New Generation', 'The Spider Within: A Spider-Verse Story',
    'Spider-Man : Across the Spider-Verse', 'Spider-Man : Beyond the Spider-Verse']);
  assert.deepEqual(erreurs, []);
  await contexte.close();
});

test('motion comics : fiches, date réduite à l’année et filtres du parcours', async () => {
  const {contexte, page, erreurs} = await ouvrir();
  const ouvrirFiche = async h => {
    await page.evaluate(a => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); location.hash = a; }, h);
    await page.waitForSelector(h.startsWith('f-') ? '#fdlg[open] h4' : '#xdlg[open] h4');
    return page.locator(h.startsWith('f-') ? '#fdC' : '#xdC').innerText();
  };
  for (const s of ['iron-man-extremis', 'black-panther-2010']) {
    await ouvrirFiche('f-' + s);
    assert.match(await page.locator('#fdlg .mh span').innerText(), /^Motion comic/, s);
  }
  const feuilleton = await ouvrirFiche('f-the-secret-adventures-of-captain-america');
  assert.match(feuilleton, /1999 \(États-Unis\)/);
  assert.doesNotMatch(feuilleton, /Invalid|NaN|undefined/);
  /* Une série et sa série de courts sont réunies, sans les confondre */
  const moon = await ouvrirFiche('x-franchise-moon');
  assert.match(moon, /Les œuvres/i);
  assert.match(moon, /2 saisons, 1 websérie/);
  assert.match(await ouvrirFiche('x-franchise-jouets'), /La collection/i);
  for (const s of ['spider-noir', 'visionquest', 'eyes-of-wakanda']) assert.match(await ouvrirFiche('f-' + s), /Ce qui se passe/i, s);
  for (const s of ['iron-man', 'avengers-endgame', 'black-widow', 'les-4-fantastiques-premiers-pas']) assert.match(await ouvrirFiche('f-' + s), /Ce qui se passe/i, s);
  /* Le premier du mois s’écrit « 1er » */
  assert.match(await ouvrirFiche('f-x-men-97-saison-2'), /1er juillet 2026/);
  const studio = await ouvrirFiche('x-franchise-mka');
  assert.match(studio, /La collection/i);
  assert.match(studio, /14 motion comics/);
  await page.evaluate(() => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); });
  /* Un motion comic suit le seul filtre « Animation » */
  const present = async () => (await page.$$eval('#pvList .pv', l => l.map(e => e.querySelector('a, b').textContent))).includes('Iron Man: Extremis');
  await voir(page, '#pvList');
  await filtres(page, 'pvFiltres');
  await page.click('#pvFiltres [data-k="S"]');
  assert.equal(await present(), true);
  await page.click('#pvFiltres [data-k="A"]');
  assert.equal(await present(), false);
  assert.deepEqual(erreurs, []);
  await contexte.close();
});

test('une série animée ouverte par son adresse se ferme sur sa section', async () => {
  const {contexte, page, erreurs} = await ouvrir({url: site.url + '#f-spider-woman-1979'});
  await page.waitForSelector('#fdlg[open] h4');
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => location.hash === '#series-animees' && !document.querySelector('dialog[open]'));
  assert.deepEqual(erreurs, []);
  await contexte.close();
});

test('une série ouverte par son adresse se ferme sur sa section', async () => {
  const {contexte, page, erreurs} = await ouvrir({url: site.url + '#f-the-punisher-saison-2'});
  await page.waitForSelector('#fdlg[open] h4');
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => location.hash === '#series' && !document.querySelector('dialog[open]'));
  assert.deepEqual(erreurs, []);
  await contexte.close();
});

/* Sur Android, le bouton Retour envoie à la fiche la même demande de fermeture que la touche Échap */
test('Retour remonte d’une fiche à la fois ; la croix revient à la page', async () => {
  const {contexte, page, erreurs} = await ouvrir({largeur: 360, reducedMotion: 'reduce'});
  const attendre = (hash, fiche) => page.waitForFunction(([h, f]) => (h.endsWith('-') ? location.hash.startsWith(h) : location.hash === h)
    && [...document.querySelectorAll('dialog[open]')].map(d => d.id).join() === f, [hash, fiche]);
  const ici = () => page.evaluate(() => ({hash: location.hash, y: Math.round(scrollY), rang: navigation.currentEntry.index}));
  const film = page.locator('#mcuList button.ml').nth(5);
  await voir(page, '#mcuList');
  /* Au milieu de l'écran : ni sous les pastilles, ni sous les onglets */
  const centrer = () => film.evaluate(e => e.scrollIntoView({block: 'center', behavior: 'instant'}));
  const hauteur = () => film.evaluate(e => Math.round(e.getBoundingClientRect().top));
  /* Le premier toucher change la carte détaillée au-dessus de la liste : la page ne doit pas bouger à l'écran,
     ni à l'ouverture, ni au retour */
  await centrer();
  const avant = await hauteur();
  await film.click(); await attendre('#f-', 'fdlg');
  await page.keyboard.press('Escape'); await attendre('#mcu', '');
  await page.waitForFunction(y => Math.abs(document.querySelectorAll('#mcuList button.ml')[5].getBoundingClientRect().top - y) <= 2, avant, {timeout: 5000})
    .catch(async () => assert.fail(`${avant} puis ${await hauteur()}`));
  await centrer();
  const depart = await ici();
  const ouvrirPile = async () => {
    await film.click(); await attendre('#f-', 'fdlg');
    const hFilm = (await ici()).hash;
    await page.locator('#fdC a[href^="#p-"]').first().click(); await attendre('#p-', 'dlg');
    const hPerso = (await ici()).hash;
    await page.locator('#dlgC a[href^="#f-"]').first().click(); await attendre('#f-', 'fdlg');
    return [hFilm, hPerso];
  };

  const [hFilm, hPerso] = await ouvrirPile();
  /* La fiche d'une œuvre ouverte depuis une autre fiche a aussi son bouton de retour */
  assert.equal(await page.locator('#fdlg .bkb').count(), 1);
  await page.keyboard.press('Escape'); await attendre(hPerso, 'dlg');
  await page.keyboard.press('Escape'); await attendre(hFilm, 'fdlg');
  assert.equal(await page.locator('#fdlg .bkb').count(), 0);
  await page.keyboard.press('Escape'); await attendre(depart.hash, '');
  assert.deepEqual(await ici(), depart);

  /* La croix ferme toute la pile : Retour ne rouvrira rien */
  await ouvrirPile();
  await page.locator('#fdlg .xbtn').click(); await attendre(depart.hash, '');
  assert.deepEqual(await ici(), depart);

  /* Un lien vers un univers quitte la fiche, et l'historique y ramène */
  await film.click(); await attendre('#f-', 'fdlg');
  await page.locator('#fdC .dg a[href^="#u-"]').first().click(); await attendre('#u-', '');
  await page.goBack(); await attendre(hFilm, 'fdlg');
  assert.deepEqual(erreurs, []);
  await contexte.close();
});

test('l’année de la première apparition n’est écrite qu’une fois', async () => {
  const {page} = await ouvrir(1280);
  const lu = async id => {
    await page.evaluate(h => { location.hash = h; }, id);
    await page.waitForFunction(h => document.querySelector('#dlg[open]') && location.hash === '#' + h, id);
    return (await page.locator('#dlg dt:text-is("1re apparition") + dd').textContent()).trim();
  };
  assert.equal(await lu('p-corvus-glaive'), 'Free Comic Book Day 2013 (Infinity) #1');
  assert.equal(await lu('p-black-dwarf-cull-obsidian'), 'New Avengers vol. 3 #8 (2013)');
  assert.match(await lu('p-iron-man'), /\(\d{4}\)$/);
  await page.close();
});

test('l’en-tête : le titre et la recherche ; les onglets en bas sur petit écran, en haut sur grand écran', async () => {
  for (const largeur of [320, 360, 999, 1000, 1280]) {
    const {contexte, page, erreurs} = await ouvrir({largeur});
    const onglets = page.getByRole('navigation', {name: 'Sections', exact: true}).getByRole('link');
    assert.deepEqual((await onglets.allInnerTexts()).map(t => t.replace(/\s+/g, ' ').trim()), ['Accueil', 'Films et séries', 'Personnages', 'Univers', 'Plus']);
    /* Le titre « Univers Marvel » tient sur une ligne sans que rien ne se chevauche */
    assert.equal(await page.locator('header.top .logo').innerText(), 'UNIVERS MARVEL');
    assert.ok((await page.locator('header.top .logo').boundingBox()).height < 35, 'titre sur une seule ligne');
    const bords = await page.locator('header.top .logo, nav.onglets a, #rechBtn').evaluateAll(l => l.map(e => e.getBoundingClientRect()).map(r => ({x: r.left, y: r.top, d: r.right, b: r.bottom})));
    bords.forEach((a, i) => bords.slice(i + 1).forEach(b => assert.ok(Math.min(a.d, b.d) - Math.max(a.x, b.x) <= 0 || Math.min(a.b, b.b) - Math.max(a.y, b.y) <= 0, `chevauchement en ${largeur} px : ${JSON.stringify(bords)}`)));
    for (const o of await onglets.all()) {
      const t = await o.boundingBox();
      assert.ok(t.width >= 44 && t.height >= 44);
      assert.ok(largeur < 1000 ? Math.abs(t.y + t.height - 800) < 2 : t.y + t.height <= 54, `onglet mal placé en ${largeur} px : ${JSON.stringify(t)}`);
      assert.ok(await o.evaluate(a => a.scrollWidth <= a.clientWidth + 1), `texte coupé en ${largeur} px`);
    }
    assert.deepEqual(erreurs, []);
    await contexte.close();
  }
});

test('toute sorte de fiche donne une carte de partage, avec ou sans portrait', async () => {
  const {contexte, page, erreurs} = await ouvrir({largeur: 360});
  await page.evaluate(() => { navigator.canShare = () => true; navigator.share = async d => { window.__partage = d; }; });
  for (const id of ['p-thor', 'p-kasius', 'x-gem-pouvoir', 'x-conflit-civil-war', 'x-verse-616', 'x-stats-sony-fox']) {
    await page.evaluate(id => { window.__partage = null; location.hash = id; }, id);
    await page.waitForFunction(id => location.hash === '#' + id && document.querySelector('dialog[open] .partage'), id);
    await page.locator('dialog[open] .partage button').click();
    await page.waitForFunction(() => window.__partage);
    assert.ok(await page.evaluate(() => window.__partage.files?.[0].size > 20000), id);
  }
  assert.deepEqual(erreurs, []);
  await contexte.close();
});

test('une fiche se partage : feuille du téléphone, sinon lien copié', async () => {
  const {contexte, page, erreurs} = await ouvrir({largeur: 360, url: site.url + '#p-iron-man'});
  await contexte.grantPermissions(['clipboard-read', 'clipboard-write']);
  const bouton = page.locator('#dlg[open] .partage button');
  // Une icône seule : le nom reste donné aux lecteurs d'écran, et la cible fait 44 px
  await page.getByRole('button', {name: 'Partager cette fiche'}).waitFor();
  assert.equal((await bouton.textContent()).trim(), '');
  assert.equal(await bouton.locator('svg').count(), 1);
  const t = await bouton.boundingBox();
  assert.ok(t.width >= 44 && t.height >= 44);
  // Les liens vers les sites de référence, en bas de fiche, font au moins 24 px de haut (WCAG 2.5.8)
  assert.deepEqual(await page.locator('#dlg .links a').evaluateAll(l => l.filter(a => a.getBoundingClientRect().height < 24).map(a => a.textContent)), []);
  await page.evaluate(() => { navigator.share = undefined; });
  await bouton.click();
  await page.waitForFunction(() => document.querySelector('#dlg .partage span').textContent === 'Lien copié.');
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), site.url + 'personnages/iron-man/#app');
  /* Un appareil qui n'envoie pas de fichier reçoit le nom de la fiche et son lien */
  const texte = `Iron Man — Univers Marvel\n👉 Ouvrir la fiche : ${site.url}films-et-series/iron-man/#app`;
  await page.evaluate(() => { navigator.canShare = undefined; navigator.share = async d => { window.__partage = d; }; location.hash = 'f-iron-man'; });
  await page.locator('#fdlg[open] .partage button').click();
  assert.deepEqual(await page.evaluate(() => window.__partage), {title: 'Iron Man — Univers Marvel', text: texte});
  /* Les autres envoient une carte illustrée, avec le lien en légende. Un refus du navigateur la garde pour le toucher suivant */
  await page.evaluate(() => { window.__partage = null; window.__refus = 1; navigator.canShare = () => true;
    navigator.share = async d => { if (window.__refus--) throw new DOMException('', 'NotAllowedError'); window.__partage = d; }; });
  await page.locator('#fdlg[open] .partage button').click();
  await page.waitForFunction(() => /touchez de nouveau/.test(document.querySelector('#fdlg .partage span').textContent));
  await page.locator('#fdlg[open] .partage button').click();
  await page.waitForFunction(() => window.__partage);
  const envoi = await page.evaluate(async () => { const {files: [f], text, title} = window.__partage, i = await createImageBitmap(f);
    return {nom: f.name, type: f.type, l: i.width, h: i.height, lourd: f.size > 5e5, text, title}; });
  assert.deepEqual(envoi, {nom: 'iron-man.jpg', type: 'image/jpeg', l: 1080, h: 1350, lourd: false, title: 'Iron Man — Univers Marvel', text: texte});
  assert.equal(await page.locator('#fdlg .partage span').textContent(), '');
  /* Une seule barre par fiche, y compris après un passage à une autre */
  await page.evaluate(() => { location.hash = 'p-iron-man'; });
  await page.locator('#dlg[open] a[href^="#x-team-"]').first().click();
  await page.waitForSelector('#xdlg[open] .partage');
  assert.equal(await page.locator('#xdlg .partage').count(), 1);
  assert.deepEqual(erreurs, []);
  await contexte.close();
});

for (const largeur of [360, 1280]) {
  test(`le nom reste entier quand on fait défiler une fiche de personnage (${largeur} px)`, async () => {
    const {contexte, page, erreurs} = await ouvrir({largeur});
    const noms = json('chars.json').map(c => c.n).sort((a, b) => b.length - a.length).slice(0, 8);
    for (const n of [...noms, 'Iron Man']) {
      await page.evaluate(h => { location.hash = h; }, 'p-' + slug(n));
      await page.waitForFunction(() => document.querySelector('#dlg[open] .mh').style.top);
      const coupe = await page.evaluate(async () => {
        const d = document.querySelector('#dlg');
        d.scrollTop = d.scrollHeight;
        await new Promise(requestAnimationFrame);
        return d.getBoundingClientRect().top - d.querySelector('h3').getBoundingClientRect().top;
      });
      assert.ok(coupe <= 0.5, `${n} : ${coupe} px du nom sont rognés`);
    }
    assert.deepEqual(erreurs, []);
    await contexte.close();
  });
}

test('une fiche ouverte par son adresse se ferme sur sa section', async () => {
  const {contexte, page, erreurs} = await ouvrir({url: site.url + '#f-deadpool'});
  await page.waitForSelector('#fdlg[open] h4');
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => location.hash === '#sony-fox' && !document.querySelector('dialog[open]'));
  assert.deepEqual(erreurs, []);
  await contexte.close();
});


/* Parcourt toutes les fiches d'œuvre, et celles de personnages très entourés, et relève les diagrammes mal lisibles */
for (const largeur of [360, 1280]) {
  test(`les diagrammes de relations tiennent en largeur, sans chevauchement ni trait derrière un personnage étranger (${largeur} px)`, {timeout: 300_000}, async () => {
    const {contexte, page, erreurs} = await ouvrir({largeur, reducedMotion: 'reduce'});
    await page.waitForFunction(() => window.__index?.length);
    await page.evaluate(POSER);
    const {vus, defauts} = await page.evaluate(async () => {
      await document.fonts.ready;
      const touche = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2;
      const defauts = [];
      let vus = 0;
      for (const href of [...window.__index.map(e => e.href).filter(h => h.startsWith('#f-')), '#p-thor', '#p-wolverine', '#p-spider-man', '#p-captain-america']) {
        location.hash = href;
        await new Promise(r => addEventListener('hashchange', r, {once: true}));
        const h = document.querySelector('dialog[open] .dg[aria-label^="Diagramme des relations"]');
        if (!h) continue;
        vus++;
        const scene = await window.poserDiagramme(h), cadre = h.querySelector('.dgz').getBoundingClientRect(), {q, k, liens, bez} = scene.plan();
        const boites = scene.els.flatMap((e, n) => ['.po', '.nm'].map(c => ({n, r: e.querySelector(c).getBoundingClientRect()})));
        if (boites.some(({r}) => r.left < cadre.left - 1 || r.right > cadre.right + 1 || r.top < cadre.top - 1 || r.bottom > cadre.bottom + 1)) defauts.push(href + ' : sort du cadre');
        if (boites.some((a, i) => boites.some((b, j) => j > i && a.n !== b.n && touche(a.r, b.r)))) defauts.push(href + ' : chevauchement');
        /* Un trait qui passe derrière un personnage lui serait attribué ; un trait qui s'arrête trop tôt ne mène à personne */
        const centres = scene.els.map(e => { const r = e.querySelector('.po').getBoundingClientRect(); return [r.left + r.width / 2 - cadre.left, r.top + r.height / 2 - cadre.top, r.width / 2]; });
        liens.forEach((l, j) => {
          q.forEach((n, i) => {
            if (i === l.a || i === l.b) return;
            for (let t = 0; t <= 1; t += .01) {
              const [x, y] = bez(k[j], t);
              if (Math.hypot(x - n[0], y - n[1]) < (i ? 28 : 36)) { defauts.push(`${href} : le trait ${l.a}-${l.b} passe derrière le personnage ${i}`); break; }
            }
          });
          for (const [[x, y], [cx, cy, r]] of [[l.trait[0], centres[l.a]], [l.trait.at(-1), centres[l.b]]]) if (Math.abs(Math.hypot(x - cx, y - cy) - r) > 7) defauts.push(`${href} : le trait ${l.a}-${l.b} s'arrête loin du portrait`);
        });
      }
      return {vus, defauts};
    });
    assert.ok(vus > 370, `${vus} diagrammes seulement`);
    assert.deepEqual(defauts, []);
    assert.deepEqual(erreurs, []);
    await contexte.close();
  });
}

/* Les diagrammes d'une fiche, par leur nom */
const DIAGRAMMES = [
  ['f-avengers-infinity-war', '#fdC', 'Diagramme des relations entre les personnages', ['3d', '2d']],
  ['f-avengers-infinity-war', '#fdC', 'Diagramme des univers, dimensions et lieux', ['3d', '2d']],
  ['x-conflit-civil-war', '#xdC', 'Diagramme de l’affrontement', ['3d', '2d']],
  ['p-thor', '#dlgC', 'Diagramme des relations : Thor', ['3d', '2d']],
  ['p-thor', '#dlgC', 'Parcours de Thor', ['3d', '2d', 'tunnel']],
];
for (const largeur of [360, 1280]) {
  test(`diagrammes : ouverts en 3D, à plat et en tunnel pour une chronologie, au bouton, au clavier et en plein écran (${largeur} px)`, async () => {
    const {contexte, page, erreurs} = await ouvrir({largeur, reducedMotion: 'reduce'});
    for (const [fiche, zone, nom, vues] of DIAGRAMMES) {
      await page.evaluate(h => { if (location.hash !== '#' + h) { document.querySelectorAll('dialog[open]').forEach(d => d.close()); location.hash = h; } }, fiche);
      const d = page.locator(`${zone} .dg[aria-label^="${nom}"]`), dit = `${fiche}, ${nom}`;
      await d.waitFor();
      await d.scrollIntoViewIfNeeded();
      const pose = () => d.evaluate(async h => { h.querySelector('.dgz').scrollIntoView({block: 'center', behavior: 'instant'}); for (let n = 0; n < 200; n++) { await new Promise(r => requestAnimationFrame(r)); if (n > 2 && !h.dataset.bouge && h.querySelector('.dgn:not(.hors)')) return; } throw new Error('jamais posé'); });
      await pose();
      assert.deepEqual(await d.locator('[data-v]').evaluateAll(l => l.map(b => b.dataset.v)), vues, dit);
      assert.equal(await d.getAttribute('data-vue'), '3d', dit);
      const places = () => d.locator('.dgn').evaluateAll(l => l.map(e => e.matches('.hors') ? 'hors' : e.style.transform).join('|'));
      const mesures = () => d.evaluate(h => {
        const z = h.querySelector('.dgz').getBoundingClientRect(), chrono = !!h.querySelector('input[type=range]'), defauts = [];
        const vus = [...h.querySelectorAll('.dgn:not(.hors)')], noms = vus.map(e => e.querySelector('.nm:not(.tu)')).filter(Boolean).map(e => [e.textContent, e.getBoundingClientRect()]);
        /* Une chronologie se parcourt : tout n'y est pas à l'écran */
        if (!chrono) for (const e of h.querySelectorAll('.dgn')) { const r = (e.querySelector('.po, .cn')).getBoundingClientRect(); if (e.matches('.hors') || r.left < z.left - 1 || r.right > z.right + 1 || r.top < z.top - 1 || r.bottom > z.bottom + 1) defauts.push('hors du cadre : ' + e.textContent); }
        for (const e of h.querySelectorAll('.dgn:is(a, button)')) { if (e.matches('.hors')) continue; const r = e.getBoundingClientRect(); if (!chrono && Math.min(r.width, r.height) < 24) defauts.push(`cible trop petite : ${e.textContent} ${r.width}×${r.height}`); }
        noms.forEach(([a, r], i) => noms.slice(i + 1).forEach(([b, q]) => { if (Math.min(r.right, q.right) - Math.max(r.left, q.left) > 2 && Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top) > 2) defauts.push(`noms superposés : ${a} / ${b}`); }));
        return defauts;
      });
      for (const vue of [...vues.slice(1), '3d']) {
        const avant = await places();
        await d.locator(`[data-v="${vue}"]`).click();
        await pose();
        assert.equal(await d.locator('[data-v][aria-pressed=true]').getAttribute('data-v'), vue, dit);
        assert.notEqual(await places(), avant, `${dit} : ${vue}`);
        assert.deepEqual(await mesures(), [], `${dit} : ${vue}`);
      }
      /* Chaque geste a son bouton ; la vue de départ se retrouve */
      const depart = await places();
      for (const b of vues.includes('tunnel') ? ['avance', 'droite', 'pres'] : ['droite', 'pres']) {
        const avant = await places();
        await d.locator(`[data-m=${b}]`).click(); await pose();
        assert.notEqual(await places(), avant, `${dit} : ${b}`);
      }
      if (vues.includes('tunnel')) { await d.locator('[data-m=recule]').click(); await pose(); }
      await d.locator('[data-m=cadre]').click(); await pose();
      const [a, b] = [depart, await places()].map(t => t.split('|').map(p => p.match(/-?[\d.]+(?=px)/g)?.map(Number)));
      assert.ok(a.every((p, i) => !p === !b[i] && (!p || Math.hypot(p[0] - b[i][0], p[1] - b[i][1]) < 3)), `${dit} : vue de départ`);
      /* Plein écran, puis Retour : la fiche est toujours là, à sa place */
      await d.locator('.dge').click();
      await page.waitForSelector('#dgdlg[open] .dg');
      assert.ok(await page.evaluate(() => { const r = document.querySelector('#dgdlg .dg').getBoundingClientRect(); return r.width >= innerWidth - 2 && r.height >= innerHeight - 2 && r.bottom <= innerHeight + 1; }), `${dit} : plein écran`);
      await page.keyboard.press('Escape');
      /* Le diagramme reprend sa place à l'événement « close », un instant après la fermeture */
      await page.waitForSelector('#dgdlg:not([open], :has(.dg))', {state: 'attached'});
      assert.equal(await d.count(), 1, dit);
      assert.equal(await page.evaluate(() => document.activeElement.className), 'dge', dit);
      assert.equal(await page.evaluate(() => location.hash), '#' + fiche, dit);
    }
    assert.deepEqual(erreurs, []);
    await contexte.close();
  });
}

test('diagrammes : au clavier chaque portrait vient devant, et un lien quitte le plein écran pour sa fiche', async () => {
  const {contexte, page, erreurs} = await ouvrir({largeur: 360});
  await page.evaluate(() => { location.hash = 'p-thor'; });
  const d = page.locator('#dlgC .dg').first();
  await d.scrollIntoViewIfNeeded();
  await d.locator('.dge').click();
  await d.locator('[data-v="2d"]').focus();
  const total = await page.locator('#dgdlg .dgl a').count();
  assert.ok(total > 8);
  for (let n = 0; n < total; n++) {
    await page.keyboard.press('Tab');
    /* L'élément atteint est au premier plan, dans le cadre, et son nom est affiché */
    await page.waitForFunction(() => {
      const e = document.activeElement, h = e.closest('.dg');
      if (!e.matches('.dgl a') || h.dataset.bouge) return false;
      const r = e.querySelector('.po').getBoundingClientRect(), z = h.querySelector('.dgz').getBoundingClientRect();
      return e.style.zIndex === '99999' && !e.querySelector('.nm').matches('.tu') && r.left >= z.left && r.right <= z.right && r.top >= z.top && r.bottom <= z.bottom;
    }, null, {timeout: 8000});
  }
  const cible = await page.evaluate(() => document.activeElement.getAttribute('href'));
  await page.keyboard.press('Enter');
  await page.waitForFunction(h => location.hash === h && !document.querySelector('#dgdlg[open]') && document.querySelector('#dlg[open]'), cible);
  assert.deepEqual(erreurs, []);
  await contexte.close();
});

test('diagrammes : rien ne tourne au repos, et glisser sur un portrait n’ouvre pas sa fiche', async () => {
  const {contexte, page, erreurs} = await ouvrir({largeur: 360});
  await page.evaluate(() => { location.hash = 'f-iron-man'; });
  const d = page.locator('#fdC .dg').first();
  await d.scrollIntoViewIfNeeded();
  await page.waitForFunction(() => { const h = document.querySelector('#fdC .dg'); return !h.dataset.bouge && h.querySelector('.dgn:not(.hors)'); });
  const images = () => page.evaluate(async () => {
    const vrai = CanvasRenderingContext2D.prototype.fillRect; let n = 0;
    CanvasRenderingContext2D.prototype.fillRect = function (...a) { if (this.canvas.closest('#fdC')) n++; return vrai.apply(this, a); };
    await new Promise(r => setTimeout(r, 500));
    CanvasRenderingContext2D.prototype.fillRect = vrai;
    return n;
  });
  assert.equal(await images(), 0, 'aucun dessin au repos');
  const r = await d.locator('.dgl a').first().boundingBox(), avant = await d.locator('.dgn').nth(1).getAttribute('style');
  await page.mouse.move(r.x + r.width / 2, r.y + 20);
  await page.mouse.down();
  await page.mouse.move(r.x + r.width / 2 + 70, r.y + 25, {steps: 6});
  await page.mouse.up();
  await page.waitForTimeout(300);
  assert.equal(await page.evaluate(() => location.hash), '#f-iron-man');
  assert.notEqual(await d.locator('.dgn').nth(1).getAttribute('style'), avant, 'le diagramme a tourné');
  assert.deepEqual(erreurs, []);
  await contexte.close();
});

test('diagrammes : un portrait qui bouge pendant qu’on le touche ouvre bien sa fiche', async () => {
  const {contexte, page, erreurs} = await ouvrir({largeur: 360, reducedMotion: 'reduce'});
  await page.evaluate(POSER);
  await page.evaluate(() => { location.hash = 'f-avengers'; });
  await page.waitForSelector('#fdC .dg');
  await page.evaluate(() => window.poserDiagramme(document.querySelector('#fdC .dg'), '3d').then(() => {}));
  /* Un portrait que rien ne couvre, le plus loin de l'axe : tourner le déplace */
  const {x, y, href} = await page.evaluate(() => {
    const z = document.querySelector('#fdC .dgz').getBoundingClientRect(), axe = z.x + z.width / 2;
    return [...document.querySelectorAll('#fdC .dg .dgl a')].map(a => { const r = a.querySelector('.po').getBoundingClientRect(); return {a, x: r.x + r.width / 2, y: r.y + r.height / 2, href: a.getAttribute('href')}; })
      .filter(p => document.elementFromPoint(p.x, p.y)?.closest('a') === p.a).sort((p, q) => Math.abs(q.x - axe) - Math.abs(p.x - axe)).map(({x, y, href}) => ({x, y, href}))[0];
  });
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.evaluate(() => document.querySelector('#fdC .dg [data-m=droite]').click());
  await page.waitForFunction(([x, y, h]) => !document.querySelector('#fdC .dg').dataset.bouge && document.elementFromPoint(x, y)?.closest('a')?.getAttribute('href') !== h, [x, y, href], {timeout: 5000});
  await page.mouse.up();
  await page.waitForFunction(h => location.hash === h && document.querySelector('#dlg[open]'), href, {timeout: 5000});
  assert.deepEqual(erreurs, []);
  await contexte.close();
});

for (const largeur of [360, 1280]) {
  test(`diagrammes : à l’ouverture en 3D, aucun portrait ne passe devant le personnage central (${largeur} px)`, async () => {
    const {contexte, page, erreurs} = await ouvrir({largeur, reducedMotion: 'reduce'});
    await page.waitForFunction(() => window.__index?.length);
    await page.evaluate(POSER);
    const {vus, caches} = await page.evaluate(async () => {
      const adresses = s => window.__index.map(e => e.href).filter(h => h.startsWith(s)), caches = [];
      let vus = 0;
      for (const h of [...adresses('#p-').filter((_, i) => i % 20 === 0), ...adresses('#f-').filter((_, i) => i % 8 === 0)]) {
        document.querySelectorAll('dialog[open]').forEach(d => d.close());
        location.hash = h;
        await new Promise(r => addEventListener('hashchange', r, {once: true}));
        const d = document.querySelector('dialog[open] .dg[aria-label^="Diagramme des relations"]');
        if (!d) continue;
        vus++;
        const [a, ...autres] = (await window.poserDiagramme(d, '3d')).els.map(e => { const r = e.querySelector('.po').getBoundingClientRect(); return {x: r.x + r.width / 2, y: r.y + r.height / 2, r: r.width / 2, z: +e.style.zIndex}; });
        if (autres.some(b => b.z > a.z && Math.hypot(b.x - a.x, b.y - a.y) < (a.r + b.r) * .7)) caches.push(h);
      }
      return {vus, caches};
    });
    assert.ok(vus > 50, `${vus} diagrammes`);
    assert.deepEqual(caches, []);
    assert.deepEqual(erreurs, []);
    await contexte.close();
  });
}

test('fiche d’un personnage : ses relations et son parcours, dont chaque étape mène à sa fiche', async () => {
  const {contexte, page, erreurs} = await ouvrir({largeur: 360});
  await page.evaluate(() => { location.hash = 'p-captain-america'; });
  await page.waitForSelector('#dlg[open] .dg .dgn', {state: 'attached'});
  const etapes = await page.locator('#dlgC .dg[aria-label^="Parcours"] .dgl>*').evaluateAll(l => l.map(e => ({href: e.getAttribute('href'), an: +e.querySelector('.nm b').textContent})));
  assert.ok(etapes.length > 20, `${etapes.length} étapes`);
  assert.equal(etapes[0].an, 1941);
  assert.ok(etapes.every((e, i) => !i || e.an >= etapes[i - 1].an), 'dans l’ordre des années');
  assert.ok(etapes.some(e => e.href === '#f-avengers-endgame') && etapes.some(e => e.href.startsWith('#x-saga-')));
  const d = page.locator('#dlgC .dg[aria-label^="Parcours"]');
  await d.scrollIntoViewIfNeeded();
  await d.locator('input[type=range]').fill(String(etapes.length - 1));
  await page.waitForFunction(an => document.querySelector('#dlgC .dga b')?.textContent === String(an), etapes.at(-1).an);
  assert.deepEqual(erreurs, []);
  await contexte.close();
});

test('les animations s’arrêtent hors de l’écran et derrière une fiche', async () => {
  const {contexte, page, erreurs} = await ouvrir();
  const tourne = () => page.evaluate(async () => {
    const g = document.querySelectorAll('#orrery .dgn')[1], avant = g.style.transform;
    await new Promise(r => setTimeout(r, 400));
    return g.style.transform !== avant;
  });
  const infinies = () => page.evaluate(async () => {
    await new Promise(r => setTimeout(r, 300));
    return document.getAnimations().filter(a => a.playState === 'running' && a.effect.getTiming().iterations === Infinity).length;
  });

  await voir(page, '#orrery');
  await page.locator('#orrery').scrollIntoViewIfNeeded();
  assert.equal(await tourne(), true, 'le système des univers tourne quand il est visible');
  await voir(page, '#glossaire');
  assert.equal(await infinies(), 0, 'aucune animation sans fin devant le glossaire');
  assert.equal(await tourne(), false, 'le système des univers est arrêté hors de l’écran');
  await voir(page, '#dmSvg');
  await page.locator('#dmSvg .dgz').scrollIntoViewIfNeeded();
  await page.waitForSelector('#dmSvg .portail:not(.hors)');
  assert.ok(await infinies() > 0, 'les mondes s’animent quand ils sont visibles');
  await page.evaluate(() => { location.hash = 'p-thor'; });
  await page.waitForSelector('#dlg[open] h4');
  assert.equal(await infinies(), 0, 'rien ne s’anime derrière une fiche');
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !document.querySelector('dialog[open]'));
  assert.ok(await infinies() > 0, 'les animations reprennent à la fermeture');
  assert.deepEqual(erreurs, []);
  await contexte.close();
});

test('un diagramme de la page n’est calculé qu’à l’approche de l’écran, sans déplacer la suite, et ne bouge plus une fois posé', async () => {
  for (const reducedMotion of ['no-preference', 'reduce']) {
    const {contexte, page, erreurs} = await ouvrir({largeur: 360, reducedMotion});
    const poses = () => page.locator('#graph .dgn:not(.hors)').count();
    assert.ok(await page.locator('#graph .dgn').count() > 100, 'les personnages sont dans le réseau');
    await page.waitForTimeout(500);
    assert.equal(await poses(), 0, `${reducedMotion} : aucun calcul à l’ouverture de la page`);
    const hauteur = () => page.locator('#graph').evaluate(e => e.offsetHeight);
    const avant = await page.evaluate(() => new Promise(ok => { addEventListener('hashchange', () => ok(document.getElementById('graph').offsetHeight), {once: true}); location.hash = 'equipes'; }));
    assert.ok(avant > 300, `${reducedMotion} : hauteur réservée ${avant}`);
    await page.locator('#graph').scrollIntoViewIfNeeded();
    await page.waitForFunction(() => { const h = document.querySelector('#graph .dg'); return !h.dataset.bouge && h.querySelector('.dgn:not(.hors)'); });
    assert.equal(await hauteur(), avant, 'la place était réservée');
    const trace = () => page.evaluate(() => [...document.querySelectorAll('#graph .dgn')].map(e => e.style.transform).join());
    const repos = await trace();
    await page.waitForTimeout(400);
    assert.equal(await trace(), repos, `${reducedMotion} : rien ne bouge au repos`);
    assert.deepEqual(erreurs, []);
    await contexte.close();
  }
});

/* Les diagrammes de la page : bloc, vues proposées, vue d'ouverture */
const CHRONO = ['3d', '2d', 'tunnel'], DEUX = ['3d', '2d'];
const DE_LA_PAGE = {orrery: DEUX, histList: CHRONO, pyr: DEUX, vDia: DEUX, yggsvg: DEUX, spSvg: DEUX, dmSvg: DEUX, gauntlet: DEUX, graph: DEUX, sgList: CHRONO, mcuTrack: CHRONO, tvTrack: CHRONO, animTrack: CHRONO, hfTrack: CHRONO};
const BARRES = {chDec: CHRONO, chType: DEUX, chCre: DEUX, chMcu: DEUX, chHors: DEUX, chTeam: DEUX};
for (const largeur of [360, 1280]) {
  test(`diagrammes de la page : tous en 3D et en 2D, en tunnel pour une chronologie, dans leur cadre (${largeur} px)`, async () => {
    const {contexte, page, erreurs} = await ouvrir({largeur, reducedMotion: 'reduce'});
    await page.evaluate(POSER);
    const vus = await page.locator('main .dg').evaluateAll(l => l.map(h => [h.closest('[id]').id, h.dataset.vue, [...h.querySelectorAll('[data-v]')].map(b => b.dataset.v)]));
    const attendus = [...Object.entries(DE_LA_PAGE).map(([id, v]) => [id, '3d', v]), ...Object.entries(BARRES).map(([id, v]) => [id, '2d', v])];
    const ordre = l => l.map(x => JSON.stringify(x)).sort();
    assert.deepEqual(ordre(vus), ordre(attendus), 'tout nouveau diagramme s’ajoute à cette liste');
    /* Plus aucun dessin en dehors du moteur commun, du globe et de la Timeline */
    assert.deepEqual(await page.locator('main canvas').evaluateAll(l => l.filter(c => !c.closest('.dg, #timeline')).map(c => c.id)), ['erCv']);
    const defauts = await page.evaluate(async cas => {
      const L = [];
      for (const [id, , vues] of cas) for (const vue of vues) {
        const h = document.querySelector(`#${id} .dg`), plat = h.querySelector('.dgb');
        if (plat && vue === '2d') { h.scene.changer(vue, true); if (!plat.getClientRects().length) L.push(`${id} : barres absentes en 2D`); continue; }
        await window.poserDiagramme(h, vue);
        const z = h.querySelector('.dgz').getBoundingClientRect(), chrono = !!h.querySelector('input[type=range]'), els = [...h.querySelectorAll('.dgn')];
        if (z.left < 0 || z.right > innerWidth + 1) L.push(`${id} ${vue} : cadre hors de la page`);
        for (const e of els) {
          if (e.matches('.hors')) { if (!chrono) L.push(`${id} ${vue} : absent ${e.textContent}`); continue; }
          const q = e.querySelector('.po') || e, r = q.getBoundingClientRect();
          if (!chrono && (r.left < z.left - 2 || r.right > z.right + 2 || r.top < z.top - 2 || r.bottom > z.bottom + 2)) L.push(`${id} ${vue} : hors du cadre ${e.textContent}`);
          /* Une foule de points garde une cible réduite : la recherche et le filtre donnent le même accès */
          if (e.matches('a, button') && !e.matches('.pt')) { const c = e.getBoundingClientRect(); if (Math.min(c.width, c.height) < 24) L.push(`${id} ${vue} : cible ${Math.round(c.width)}×${Math.round(c.height)} ${e.textContent}`); }
        }
        const noms = els.filter(e => !e.matches('.hors')).map(e => e.querySelector('.nm:not(.tu)')).filter(Boolean).map(e => [e.textContent, e.getBoundingClientRect()]).filter(([, r]) => r.width);
        noms.forEach(([a, r], i) => noms.slice(i + 1).forEach(([b, q]) => { if (Math.min(r.right, q.right) - Math.max(r.left, q.left) > 2 && Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top) > 2) L.push(`${id} ${vue} : noms superposés ${a} / ${b}`); }));
      }
      return L;
    }, attendus);
    assert.deepEqual(defauts, []);
    /* Le globe a ses deux vues ; à plat, tous les lieux de la Terre sont visibles */
    await voir(page, '#erV');
    const points = v => page.locator('#erV [data-v="' + v + '"]').click().then(() => page.waitForTimeout(400)).then(() => page.locator('#erCv').evaluate(c => c.offsetWidth / c.offsetHeight));
    await page.locator('#erV').scrollIntoViewIfNeeded();
    assert.ok(await points('2d') > 1.05, 'la carte à plat est plus large que haute');
    assert.equal(await page.locator('#erV [aria-pressed=true]').getAttribute('data-v'), '2d');
    assert.ok(Math.abs(await points('3d') - 1) < .02, 'le globe est rond');
    assert.deepEqual(erreurs, []);
    await contexte.close();
  });
}

test('diagrammes de la page : chaque élément mène à son détail, les recherches et les filtres suivent', async () => {
  const {contexte, page, erreurs} = await ouvrir({largeur: 360, reducedMotion: 'reduce'});
  await page.evaluate(POSER);
  const poser = (id, vue = '2d') => page.evaluate(([id, vue]) => window.poserDiagramme(document.querySelector(`#${id} .dg`), vue).then(() => {}), [id, vue]);
  /* Un vrai toucher, au centre de l'élément : rien ne doit le recouvrir */
  const toucher = s => page.locator(s).first().click();
  const fermer = async () => { await page.keyboard.press('Escape'); await page.waitForFunction(() => !document.querySelector('dialog[open]')); };

  await poser('orrery');
  await toucher('#orrery [data-id="1610"]');
  assert.match(await page.locator('#vinfo').innerText(), /1610/);
  assert.equal(await page.locator('#orrery .dgn[aria-pressed=true]').count(), 1);

  await poser('yggsvg');
  await toucher('#yggsvg .dgn:is(a, button)');
  await page.waitForSelector('dialog[open]');
  await fermer();

  await poser('spSvg');
  await toucher('#spSvg [data-i="1"]');
  assert.ok(await page.locator('#spPop a[href^="#x-space-"]').isVisible());
  await page.locator('#spBar input').fill('titan');
  await page.waitForTimeout(300);
  const eteints = await page.locator('#spSvg .dgn').evaluateAll(l => l.map(e => +getComputedStyle(e).opacity));
  assert.ok(eteints.some(o => o < .5) && eteints.some(o => o > .9), 'la recherche met les résultats en avant');
  await page.locator('#spBar input').fill('');

  await poser('dmSvg');
  await toucher('#dmSvg .portail');
  await page.waitForSelector('#ddlg[open]');
  await fermer();
  /* Depuis le plein écran, une fiche s'ouvre par-dessus la page */
  await page.locator('#dmSvg .dge').click();
  await page.waitForSelector('#dgdlg[open] .portail');
  await page.locator('#dgdlg [data-v="2d"]').click();
  await page.waitForTimeout(300);
  await toucher('#dgdlg .portail');
  await page.waitForSelector('#ddlg[open]');
  await page.waitForSelector('#dgdlg:not([open], :has(.dg))', {state: 'attached'});
  assert.equal(await page.locator('#dmSvg .dg').count(), 1, 'le diagramme a repris sa place');
  await fermer();

  await poser('gauntlet');
  await toucher('#gauntlet [data-i="3"]');
  const gemme = await page.locator('#gemd h3').innerText();
  assert.ok(gemme.includes(await page.locator('#gauntlet [data-i="3"] .nm').innerText()), gemme);
  await page.locator('#gC').click();
  assert.equal(await page.locator('#gauntlet .dg').getAttribute('data-vue'), '2d', 'la vue choisie est gardée');

  await poser('graph');
  await filtres(page, 'gFilt');
  await page.locator('#gFilt button').nth(1).click();
  await poser('graph');
  const membres = await page.locator('#graph a.pt').evaluateAll(l => l.map(e => +getComputedStyle(e).opacity < .5 || e.matches('.hors, .tu, .off')));
  assert.ok(membres.some(Boolean), 'le filtre par équipe écarte des personnages');

  await poser('vDia');
  /* Un univers relié prend la place du premier, dans la même vue, sans perdre la place du clavier */
  await page.locator('#vDia a[data-u="1610"]').focus();
  await page.keyboard.press('Enter');
  assert.match(await page.locator('#vDia .dg').getAttribute('aria-label'), /Univers Ultimate/);
  assert.equal(await page.locator('#vDia .dg').getAttribute('data-vue'), '2d');
  assert.equal(await page.evaluate(() => !!document.activeElement.closest('#vDia')), true, 'le clavier reste dans le diagramme');
  await poser('vDia');
  const perso = page.locator('#vDia a[href^="#p-"]:not(.hors)').first(), lien = await perso.getAttribute('href');
  await perso.focus();
  await page.keyboard.press('Enter');
  await page.waitForFunction(h => location.hash === h && document.querySelector('dialog[open]'), lien, {timeout: 8000});
  assert.deepEqual(erreurs, []);
  await contexte.close();
});

test('graphiques à barres : ouverts en 2D, et chaque barre garde son nombre et sa fiche en 3D', async () => {
  const {contexte, page, erreurs} = await ouvrir({largeur: 360, reducedMotion: 'reduce'});
  await page.evaluate(POSER);
  const comparer = racine => page.evaluate(async racine => {
    const L = [];
    for (const h of document.querySelectorAll(`${racine} .dg:has(.dgb)`)) {
      if (h.dataset.vue !== '2d') L.push(`${h.ariaLabel} : pas ouvert en 2D`);
      const lire = (s, n) => [...h.querySelectorAll(s)].map(e => (e.getAttribute('href') || '') + ' ' + e.querySelector(n)?.textContent.trim());
      const plat = lire('.br', '.v'), vol = lire('.dgl>*', '.nm b');
      if (!plat.length || plat.join('|') !== vol.join('|')) L.push(`${h.ariaLabel} : ${plat.slice(0, 3)} / ${vol.slice(0, 3)}`);
    }
    return [document.querySelectorAll(`${racine} .dg:has(.dgb)`).length, L];
  }, racine);
  assert.deepEqual(await comparer('#chiffres'), [6, []]);
  await page.evaluate(() => { location.hash = 'x-stats-sony-fox'; });
  await page.waitForSelector('dialog[open] .dgb');
  const [n, defauts] = await comparer('dialog[open]');
  assert.ok(n >= 5, `${n} graphiques`);
  assert.deepEqual(defauts, []);
  /* Une suite d'années se traverse en tunnel */
  assert.ok(await page.locator('dialog[open] .dg:has(.dgb) [data-v=tunnel]').count() > 0);
  assert.deepEqual(erreurs, []);
  await contexte.close();
});

describe('accessibilité', () => {
  const axe = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
  /* Fiches ouvertes pour l'audit ; « recherche » ouvre la recherche globale */
  const VUES = [...SECTIONS.filter(s => s !== 'timeline'), 'p-thor', 'f-avengers-doomsday', 'f-loki', 'x-team-AV', 'x-conflit-civil-war', 'x-verse-616', 'x-realm-asgard', 'x-stats-equipes', 'x-createur-stan-lee', 'f-spider-man-new-generation', 'p-wolverine', 'x-verse-ssu', 'x-franchise-xm', 'f-daredevil-saison-1', 'f-le-consultant', 'x-franchise-ndd', 'f-agent-carter-saison-1', 'f-legion-saison-1', 'x-verse-helstrom', 'x-franchise-aos', 'f-x-men-1992-saison-1', 'x-franchise-amaz', 'p-attuma', 'x-verse-8107', 'f-spidey-et-ses-amis-extraordinaires-saison-1', 'f-marvel-anime-wolverine', 'x-franchise-usm', 'x-verse-12041', 'p-obake', 'f-lego-marvel-avengers-code-red', 'f-spider-ham-caught-in-a-ham', 'x-franchise-lego', 'p-songbird', 'f-iron-man-extremis', 'x-franchise-mka', 'x-verse-21127', 'p-maya-hansen', 'f-edge-of-venomverse', 'x-franchise-jouets', 'x-verse-courts', 'p-lilith-mere-des-demons', 'f-spider-noir', 'f-visionquest', 'timeline', 'recherche'];

  for (const [theme, largeur] of [['light', 1280], ['dark', 360]]) {
    test(`aucun défaut détecté par axe-core (thème ${theme}, ${largeur} px)`, async () => {
      const {contexte, page} = await ouvrir({theme, largeur, reducedMotion: 'reduce'});
      await page.evaluate(axe);
      const echecs = [];
      for (const vue of VUES) {
        await page.evaluate(h => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); location.hash = h; }, ['recherche', 'timeline'].includes(vue) ? '' : vue);
        if (SECTIONS.includes(vue) && vue !== 'timeline') await page.locator('#' + vue).waitFor();
        else if (vue === 'recherche') { await page.keyboard.press('Control+k'); await page.keyboard.type('thor'); }
        else if (vue === 'timeline') {
          /* Plein écran, avec un élément choisi et le volet des calques ouvert */
          await page.locator('#timeline').scrollIntoViewIfNeeded(); await page.waitForFunction(() => document.getElementById('tl').dataset.elements);
          await page.locator('#tlE').click(); await page.locator('#tlS').click(); await page.locator('#tlI').fill('thor'); await page.keyboard.press('Enter'); await page.locator('#tlF').click();
        }
        else if (vue) await page.waitForSelector('dialog[open] h3', {timeout: 5000}).catch(() => { throw new Error(`la fiche ${vue} ne s’ouvre pas`); });
        const violations = await page.evaluate(async () => {
          const resultat = await window.axe.run(document.querySelector('dialog[open]') || document, {
            resultTypes: ['violations'],
            /* axe prend les adresses de fiches (#p-…) pour des liens d'évitement */
            rules: {'skip-link': {enabled: false}}
          });
          return resultat.violations.flatMap(v => v.nodes
            .map(n => `${v.id} : ${n.target.join(' ')}`));
        });
        echecs.push(...violations.slice(0, 5).map(v => `${vue || 'page'} : ${v}`));
      }
      assert.deepEqual(echecs, []);
      await contexte.close();
    });
  }

  test('lien d’évitement, liste du MCU et gemmes au clavier, focus entre deux fiches', async () => {
    const {contexte, page, erreurs} = await ouvrir();
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement.className), 'skip');
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => document.activeElement.id === 'contenu');

    await voir(page, '#gauntlet');
    await page.locator('#gauntlet .gm').nth(2).focus();
    await page.keyboard.press(' ');
    assert.equal(await page.locator('#gauntlet .gm').nth(2).getAttribute('aria-pressed'), 'true');

    await voir(page, '#mcuList');
    await page.locator('#mcuList button.ml').first().focus();
    await page.keyboard.press('Enter');
    await page.waitForSelector('#fdlg[open] h4');
    await page.locator('#fdC a[href^="#p-"]').first().focus();
    await page.keyboard.press('Enter');
    await page.waitForSelector('#dlg[open] h4');
    await page.locator('#dlgC a[href^="#p-"]').first().focus();
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => document.activeElement.id === 'dlgT');
    assert.deepEqual(erreurs, []);
    await contexte.close();
  });

  test('rien ne déborde en 320 px de large', async () => {
    const {contexte, page} = await ouvrir({largeur: 320});
    for (const id of SECTIONS) {
      await voir(page, '#' + id);
      assert.ok((await etat(page)).deborde <= 0, id);
    }
    await contexte.close();
  });
});

test('« Ça chauffe » : filtres, adversaires d’un personnage et liens depuis les autres fiches', async () => {
  const {contexte, page, erreurs} = await ouvrir({largeur: 360});
  const total = await page.locator('#cfGrid>*').count();
  assert.equal(await page.locator('#cfR .dg').count(), 0, 'portraits chargés trop tôt');
  await voir(page, '#cfF');
  await filtres(page, 'cfF');
  await page.locator('#cfF [data-f=E]').click();
  const ecran = await page.locator('#cfGrid>*').count();
  assert.ok(ecran > 5 && ecran < total);
  assert.equal(await page.locator('#cfGrid [href="#x-conflit-ecran-civil-war"]').count(), 1);
  /* Le diagramme ne charge ses portraits qu’à l’approche de l’écran */
  await page.locator('#cfS').scrollIntoViewIfNeeded();
  await page.waitForSelector('#cfR .dg');
  /* Le chef d’Hydra de Secret Empire n’est pas le vrai Captain America */
  assert.ok(!(await page.locator('#cfR').innerHTML()).includes('Rick Jones'));
  /* Ni le Xavier de la Terre-838, tué par Wanda, le vrai Professeur X */
  await page.selectOption('#cfS', 'Professeur X');
  assert.ok((await page.locator('#cfR').innerHTML()).includes('Magn'));
  assert.ok(!(await page.locator('#cfR').innerHTML()).includes('La Sorcière rouge'));
  await page.selectOption('#cfS', 'Knull');
  assert.equal(await page.locator('#cfR .dgl a').count(), 5);
  for (const [fiche, attendu] of [['p-knull', 'king-in-black'], ['x-saga-2006-civil-war', 'civil-war'], ['f-avengers-infinity-war', 'ecran-infinity-war']]) {
    await page.evaluate(h => { location.hash = h; }, fiche);
    await page.waitForSelector(`dialog[open] a[href="#x-conflit-${attendu}"]`, {state: 'attached'});
  }
  assert.deepEqual(erreurs, []);
  await contexte.close();
});

for (const largeur of [1280, 360]) {
  test(`« Ça chauffe » : aucun trait ni numéro ne couvre un autre portrait en ${largeur} px`, async () => {
    const {contexte, page, erreurs} = await ouvrir({largeur});
    await page.evaluate(POSER);
    const {vus, defauts} = await page.evaluate(async () => {
      const defauts = [];
      let vus = 0;
      for (const href of [...document.querySelectorAll('#cfGrid a')].map(a => a.getAttribute('href'))) {
        document.querySelectorAll('dialog[open]').forEach(d => d.close());
        await new Promise(ok => { addEventListener('hashchange', ok, {once: true}); location.hash = href; });
        const scene = await window.poserDiagramme(document.querySelector('#xdC .dg')), {q, k, liens, bez} = scene.plan();
        const noeuds = q.slice(0, -liens.length), numeros = q.slice(-liens.length);
        vus++;
        k.forEach((trait, j) => {
          const loin = (n, p) => Math.hypot(n[0] - p[0], n[1] - p[1]);
          noeuds.forEach((n, i) => {
            if (i === liens[j].a || i === liens[j].b) return;
            for (let t = 0; t <= 1; t += .01) if (loin(n, bez(trait, t)) < 26) { defauts.push(`${href} : trait ${j}`); return; }
          });
        });
        numeros.forEach((a, i) => {
          if (noeuds.some(n => Math.hypot(a[0] - n[0], a[1] - n[1]) < 33) || numeros.slice(i + 1).some(b => Math.hypot(a[0] - b[0], a[1] - b[1]) < 21)) defauts.push(`${href} : numéro mal placé`);
        });
        /* Ce qui est affiché est bien ce plan : chaque numéro est au centre de sa place */
        const z = document.querySelector('#xdC .dgz').getBoundingClientRect(), c = scene.els.map(e => { const r = e.querySelector('.cn, .po').getBoundingClientRect(); return [r.left + r.width / 2 - z.left, r.top + r.height / 2 - z.top]; });
        const bas = q.reduce((m, n, i) => n[1] > q[m][1] ? i : m, 0), haut = q.reduce((m, n, i) => n[1] < q[m][1] ? i : m, 0), e = (c[bas][1] - c[haut][1]) / (q[bas][1] - q[haut][1]);
        if (!(e > .5) || c.some(([x, y], i) => Math.hypot(x - c[haut][0] - (q[i][0] - q[haut][0]) * e, y - c[haut][1] - (q[i][1] - q[haut][1]) * e) > 2)) defauts.push(`${href} : affichage différent du plan`);
      }
      return {vus, defauts};
    });
    assert.ok(vus >= 42);
    assert.deepEqual(defauts, []);
    assert.deepEqual(erreurs, []);
    await contexte.close();
  });
}

test('« Ça chauffe » : un numéro du diagramme affiche le texte de son combat, au toucher et au clavier', async () => {
  const {contexte, page, erreurs} = await ouvrir({largeur: 360});
  await page.evaluate(() => { location.hash = 'x-conflit-spider-verse'; });
  const numero = k => page.locator(`#xdC .cnb[aria-pressed][data-k="${k}"]`), panneau = page.locator('#xdC .cfp');
  await numero(0).waitFor();
  const recits = json('fiches.json').conflit['spider-verse'].due.map(d => d[2]);
  assert.equal(await page.locator('#xdC .cnb[aria-pressed]').count(), recits.length);
  assert.ok(!(await panneau.isVisible()));
  for (const k of [0, recits.length - 1]) {
    await numero(k).click();
    assert.equal(await panneau.locator('p').innerText(), recits[k]);
    assert.equal(await numero(k).getAttribute('aria-pressed'), 'true');
    assert.equal(await page.locator('#xdC .cnb[aria-pressed=true]').count(), 1);
    await page.waitForFunction(k => {
      const b = document.querySelector(`#xdC .cnb.on[data-k="${k}"]`).getBoundingClientRect(), p = document.querySelector('#xdC .cfp').getBoundingClientRect();
      return p.bottom <= innerHeight + 1 && b.top >= 0 && b.bottom <= p.top;
    }, k);
  }
  await panneau.locator('[aria-label="Combat suivant"]').click();
  assert.equal(await panneau.locator('p').innerText(), recits[0]);
  await panneau.locator('[aria-label="Fermer le combat"]').click();
  assert.ok(!(await panneau.isVisible()));
  assert.equal(await page.evaluate(() => document.activeElement.dataset.k), '0');
  await page.keyboard.press('Enter');
  assert.equal(await panneau.locator('p').innerText(), recits[0]);
  await page.keyboard.press('Space');
  assert.ok(!(await panneau.isVisible()));
  assert.deepEqual(erreurs, []);
  await contexte.close();
});

test('sur petit écran, les longues listes sont repliées et s’ouvrent à la demande', async () => {
  const {contexte, page, erreurs} = await ouvrir({largeur: 360});
  const visibles = id => page.locator(`#${id}>*:visible`).count();
  for (const [id, debut] of [['tGrid', 6], ['cfGrid', 6], ['mcuList', 12], ['hfList', 12], ['tvList', 12], ['tvPhases', 6], ['hfPhases', 6], ['animList', 12], ['animPhases', 6], ['glGrid', 8], ['bhList', 8]]) {
    await voir(page, '#' + id);
    assert.equal(await visibles(id), debut, id);
    const bouton = page.locator(`.deplier[aria-controls="${id}"]`);
    await bouton.click();
    assert.equal(await bouton.getAttribute('aria-expanded'), 'true');
    assert.equal(await visibles(id), await page.locator(`#${id}>*`).count(), id);
    await bouton.click();
    assert.equal(await visibles(id), debut, id);
  }
  assert.equal(await page.locator('.deplier[aria-controls="tGrid"]').innerText(), `Voir les ${await page.locator('#tGrid>*').count()} équipes`);
  await voir(page, '#cGrid');
  await page.locator('#more').click();
  assert.equal(await page.locator('#cGrid .pc').count(), 40);
  /* Un lien vers un terme caché ouvre le glossaire et l'atteint */
  const cache = await page.locator('#glGrid>*').last().getAttribute('id');
  await page.evaluate(id => { location.hash = id; }, cache);
  await page.waitForFunction(id => document.activeElement.id === id, cache);
  assert.ok(await page.locator('#' + cache).isVisible());
  assert.deepEqual(erreurs, []);
  await contexte.close();
});

test('sur grand écran, les listes sont entières', async () => {
  const {contexte, page} = await ouvrir();
  for (const id of ['tGrid', 'cfGrid', 'mcuList', 'hfList', 'tvList', 'tvPhases', 'hfPhases', 'animList', 'animPhases', 'glGrid', 'bhList']) {
    await voir(page, '#' + id);
    assert.equal(await page.locator('.deplier:visible').count(), 0, id);
    assert.equal(await page.locator(`#${id}>*:visible`).count(), await page.locator(`#${id}>*`).count(), id);
  }
  await contexte.close();
});

test('les points des frises sont assez espacés pour être visés au doigt', async () => {
  const {contexte, page} = await ouvrir({largeur: 360, reducedMotion: 'reduce'});
  await page.evaluate(POSER);
  for (const [id, points] of [['mcuTrack', '.dot'], ['hfTrack', '.dot'], ['tvTrack', '.dot'], ['animTrack', '.dot'], ['sgList', '.ev'], ['histList', '.ev']]) {
    const {proches, total} = await page.evaluate(async ([id, points]) => {
      const h = document.querySelector(`#${id} .dg`), scene = await window.poserDiagramme(h), {q} = scene.plan();
      /* À l'écran, l'échelle est celle du plan : la place affichée de deux points visibles le confirme */
      const [a, b] = scene.els.map((e, i) => [new DOMMatrix(e.style.transform), q[i], e]).filter(v => !v[2].matches('.hors'));
      if (b && Math.abs((b[0].e - a[0].e) - (b[1][0] - a[1][0])) > 1) return {proches: -1};
      return {total: h.querySelectorAll(points).length, proches: q.flatMap((a, i) => q.slice(i + 1).map(b => Math.hypot(a[0] - b[0], a[1] - b[1]))).filter(d => d < 24).length};
    }, [id, points]);
    assert.ok(total > 20, id);
    assert.equal(proches, 0, id);
  }
  await contexte.close();
});

test('les raccourcis de l’application installée mènent au bon endroit', async () => {
  const {contexte, page, erreurs} = await ouvrir({largeur: 360});
  for (const {url} of json('manifest.webmanifest').shortcuts) {
    await page.goto('about:blank');
    await page.goto(new URL(url, site.url).href);
    await pret(page);
    if (url.endsWith('#rechercher')) {
      await page.waitForSelector('#rech[open]');
      assert.equal(new URL(page.url()).hash, '');
    } else {
      const id = url.split('#')[1];
      await page.waitForFunction(id => { const r = document.getElementById(id).getBoundingClientRect(); return r.top < 130 && r.bottom > 400; }, id);
    }
  }
  assert.deepEqual(erreurs, []);
  await contexte.close();
});

test('frises : les trois vues s’ouvrent sur l’œuvre sélectionnée et gardent les noms de leurs lignes', async () => {
  for (const largeur of [360, 1280]) {
    const {contexte, page, erreurs} = await ouvrir({largeur, reducedMotion: 'reduce'});
    await page.evaluate(POSER);
    for (const id of ['mcuTrack', 'hfTrack', 'tvTrack', 'animTrack']) for (const vue of ['3d', '2d', 'tunnel']) {
      const etat = await page.evaluate(async ([id, vue]) => {
        const h = document.querySelector(`#${id} .dg`);
        await window.poserDiagramme(h, vue);
        const cadre = h.querySelector('.dgz').getBoundingClientRect(), dedans = e => { const r = e.getBoundingClientRect(); return !e.closest('.hors') && r.left >= cadre.left - 1 && r.right <= cadre.right + 1 && r.top >= cadre.top - 1 && r.bottom <= cadre.bottom + 1; };
        return {choisie: dedans(h.querySelector('.dot[aria-pressed=true] .po')), points: [...h.querySelectorAll('.dot .po')].filter(dedans).length, lignes: [...h.querySelectorAll('.dgr')].map(dedans)};
      }, [id, vue]);
      const dit = `${id}, ${vue}, ${largeur} px : ${JSON.stringify(etat)}`;
      assert.ok(etat.choisie, `l’œuvre sélectionnée est hors du cadre (${dit})`);
      /* Au bout du tunnel, il ne reste devant soi que les dernières œuvres */
      assert.ok(etat.points >= (vue === 'tunnel' ? 2 : 5), `points visibles (${dit})`);
      /* À plat, tous les noms ; en volume, un nom qui en couvrirait un autre peut manquer */
      assert.ok(etat.lignes.length >= 3 && (vue === '2d' ? etat.lignes.every(Boolean) : etat.lignes.filter(Boolean).length >= Math.min(3, etat.lignes.length)), `noms de lignes (${dit})`);
    }
    assert.deepEqual(erreurs, []);
    await contexte.close();
  }
});

test('frises de l’histoire et des sagas : boutons, curseur, filtre et lecture montrent le texte de chaque étape', async () => {
  const {contexte, page, erreurs} = await ouvrir({largeur: 360, reducedMotion: 'reduce'});
  for (const [zone, groupe, lecture] of [['#histList', '#eraBtns', '#histPlay'], ['#sgList', '#sgDec', '#sgPlay']]) {
    await voir(page, zone);
    const d = page.locator(`${zone} .dg`), texte = () => d.locator('.dgi h3').innerText(), attendre = n => page.waitForFunction(([z, n]) => { const e = [...document.querySelectorAll(z + ' .ev')]; return e.findIndex(b => b.getAttribute('aria-pressed') === 'true') === n; }, [zone, n]);
    await d.scrollIntoViewIfNeeded();
    const noms = await d.locator('.ev .nm').allTextContents();
    await d.locator('[data-m=avance]').click(); await attendre(1);
    assert.ok((await texte()).startsWith(noms[1]), zone);
    assert.equal(await d.locator('.dgi a.xmore').count(), 1, zone);
    await d.locator('input[type=range]').fill(String(noms.length - 1)); await attendre(noms.length - 1);
    assert.ok((await texte()).startsWith(noms.at(-1)), zone);
    await d.locator('.ev').nth(noms.length - 1).click(); await attendre(noms.length - 1);
    /* Un filtre redessine la frise dans la même vue */
    await d.locator('[data-v=tunnel]').click();
    await filtres(page, groupe.slice(1));
    await page.locator(`${groupe} button`).nth(2).click();
    assert.ok(await d.locator('.ev').count() < noms.length, zone);
    assert.equal(await d.getAttribute('data-vue'), 'tunnel', zone);
    await page.locator(lecture).click(); await attendre(0);
    await page.locator(lecture).click();
    assert.equal(await page.locator(lecture).innerText(), '▶ Lecture animée');
  }
  assert.deepEqual(erreurs, []);
  await contexte.close();
});

test('parcours de visionnage : trois ordres, toutes les œuvres, filtres et cases « vu »', async () => {
  const {contexte, page, erreurs} = await ouvrir({largeur: 360});
  const titres = () => page.$$eval('#pvList .pv', l => l.map(e => e.querySelector('a, b').textContent));
  const sortie = await titres();
  assert.ok(sortie.length >= 183, `${sortie.length} œuvres`);
  assert.equal(new Set(sortie).size, sortie.length, 'une œuvre en double');
  await voir(page, '#pvList');
  for (const id of ['#pvC', '#pvL']) {
    await page.click(id);
    const l = await titres();
    assert.deepEqual([...l].sort(), [...sortie].sort(), `${id} : chaque œuvre une fois et une seule`);
  }
  /* Parcours conseillé : les autres univers précèdent le film qui les réunit */
  await page.click('#pvC');
  const c = await titres(), avant = (a, b) => assert.ok(c.indexOf(a) < c.indexOf(b), `${a} avant ${b}`);
  for (const t of ['Spider-Man', 'Spider-Man 3', "The Amazing Spider-Man : Le Destin d'un héros"]) avant(t, 'Spider-Man : No Way Home');
  for (const t of ['X-Men', 'Logan', 'Deadpool 2']) avant(t, 'Deadpool & Wolverine');
  /* Après un détour, un titre annonce le retour au MCU */
  const titreDe = t => page.$eval(`#pvList input[aria-label="Vu : ${t}"]`, e => {
    let x = e.closest('.pv');
    while (x && x.tagName !== 'H3') x = x.previousElementSibling;
    return x?.textContent;
  });
  assert.equal(await titreDe('Iron Man'), 'Le MCU');
  assert.equal(await titreDe('Spider-Man : No Way Home'), 'Retour au MCU');
  assert.equal(await titreDe('Deadpool & Wolverine'), 'Retour au MCU');
  /* Ligne temporelle : l'ordre de l'histoire, pas celui des sorties */
  await page.click('#pvL');
  const l = await titres();
  assert.ok(l.indexOf('Captain America : First Avenger') < l.indexOf('Iron Man'), 'histoire du MCU');
  assert.ok(l.indexOf('X-Men : Le Commencement') < l.indexOf('X-Men'), 'histoire des X-Men');
  /* Filtres */
  await filtres(page, 'pvFiltres');
  await page.click('#pvFiltres [data-k="S"]');
  await page.click('#pvFiltres [data-k="A"]');
  const films = await titres();
  assert.ok(films.length < sortie.length && !films.includes('WandaVision') && !films.includes('Spider-Verse') && !films.includes('What If…?'));
  assert.ok(!films.includes('Daredevil, saison 1') && !films.includes('Article 47'));
  /* Une case cochée est gardée au rechargement */
  await page.click('#pvS');
  await page.locator('.deplier[aria-controls="pvList"]').click();
  await page.locator('#pvList input[data-s="iron-man"]').check();
  await page.reload();
  await pret(page);
  assert.ok(await page.locator('#pvList input[data-s="iron-man"]').isChecked());
  assert.match(await page.textContent('#pvCompte'), /^1 vu sur \d+$/);
  /* La liste est repliée sur téléphone, et chaque titre mène à sa fiche */
  assert.ok(await page.locator('#pvList + .deplier').isVisible());
  await page.locator('#pvList + .deplier').click();
  await page.locator('#pvList a[href="#f-iron-man"]').click();
  await page.waitForSelector('#fdlg[open]');
  assert.deepEqual(erreurs, []);
  await contexte.close();
});

test('les cases « vu » s’exportent dans un fichier et s’importent sur un autre appareil', async () => {
  const premier = await ouvrir({largeur: 360});
  await voir(premier.page, '#pvList');
  await premier.page.locator('.deplier[aria-controls="pvList"]').click();
  await premier.page.locator('#pvList input[data-s="iron-man"]').check();
  const [dl] = await Promise.all([premier.page.waitForEvent('download'), premier.page.click('#pvExporter')]);
  assert.match(dl.suggestedFilename(), /^univers-marvel-vu-\d{4}-\d{2}-\d{2}\.json$/);
  const fichier = await dl.path(), contenu = JSON.parse(readFileSync(fichier, 'utf8'));
  assert.deepEqual(contenu, {application: 'univers-marvel', vu: ['iron-man']});

  const autre = await ouvrir({largeur: 360});
  const {page} = autre, message = () => page.textContent('#pvSauve');
  const importer = async (f, attendu) => {
    const [choix] = await Promise.all([page.waitForEvent('filechooser'), page.click('#pvImporter')]);
    await choix.setFiles(f);
    await page.waitForFunction(t => document.querySelector('#pvSauve').textContent.includes(t), attendu);
  };
  await voir(page, '#pvList');
  const faux = (name, texte) => ({name, mimeType: 'application/json', buffer: Buffer.from(texte)});
  await page.locator('.deplier[aria-controls="pvList"]').click();
  const deja = page.locator('#pvList input[data-s]').nth(1);
  await deja.check();
  await importer(fichier, '1 œuvre ajoutée');
  assert.ok(await page.locator('#pvList input[data-s="iron-man"]').isChecked());
  assert.ok(await deja.isChecked(), 'l’import ne décoche rien');
  assert.match(await page.textContent('#pvCompte'), /^2 vus sur \d+$/);
  await importer(fichier, 'Rien à ajouter');
  await importer(faux('a.json', 'pas du JSON'), 'Rien n’a changé'.replace('’', "'"));
  await importer(faux('b.json', '{"vu":["thor"]}'), 'pas une liste');
  await importer(faux('c.json', '{"application":"univers-marvel","vu":["<img>", 3, "inconnue"]}'), 'Rien à ajouter');
  assert.match(await message(), /Rien à ajouter/);
  await page.reload();
  await pret(page);
  assert.match(await page.textContent('#pvCompte'), /^2 vus sur \d+$/);
  assert.deepEqual([...premier.erreurs, ...autre.erreurs], []);
  await premier.contexte.close();
  await autre.contexte.close();
});

test('une section demandée par son adresse reste atteinte quand les fiches arrivent tard', async () => {
  const {contexte, page, erreurs} = await ouvrir({largeur: 360});
  await contexte.route('**/chars.json', async r => { await new Promise(ok => setTimeout(ok, 1500)); await r.continue(); });
  for (const id of ['personnages', 'mcu']) {
    await page.goto('about:blank');
    await page.goto(`${site.url}#${id}`);
    await pret(page);
    await page.waitForTimeout(2500);
    const haut = await page.evaluate(id => Math.round(document.getElementById(id).getBoundingClientRect().top), id);
    assert.ok(haut >= 0 && haut < 130, `${id} à ${haut} px du haut`);
  }
  assert.deepEqual(erreurs, []);
  await contexte.close();
});

test('rien ne s’allonge au-dessus d’une section après le défilement qui y mène', async () => {
  const {contexte, page, erreurs} = await ouvrir({largeur: 360});
  /* Hauteur de ce qui précède la section, relevée à l’instant du défilement */
  await page.addInitScript(() => {
    const avant = s => [...document.querySelectorAll('main > section')].filter(x => x.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_FOLLOWING).map(x => `${x.id}:${x.offsetHeight}`);
    const defiler = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = function (o) { if (this.matches('section')) window.__avant = avant(this); defiler.call(this, o); };
    window.__precede = avant;
  });
  await page.goto('about:blank');
  await page.goto(`${site.url}#personnages`);
  await pret(page);
  const {avant, apres} = await page.evaluate(() => ({avant: window.__avant, apres: window.__precede(document.getElementById('personnages'))}));
  assert.ok(avant.some(h => h.startsWith('equipes:')), 'les équipes précèdent les personnages');
  assert.deepEqual(apres, avant);
  assert.deepEqual(erreurs, []);
  await contexte.close();
});

describe('hors-ligne', () => {
  test('quand le réseau ne répond plus, la copie locale s’ouvre sans attendre', async t => {
    const lent = await servir();
    /* Fermé même si le test échoue, sinon il bloque la suite */
    t.after(() => lent.arreter());
    const {contexte, page} = await ouvrir({serviceWorker: true, url: lent.url});
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.reload();
    await pret(page);
    lent.figer();
    const debut = Date.now();
    await page.reload({timeout: 20_000});
    await page.waitForFunction(() => document.querySelectorAll('#cGrid .pc').length > 0, null, {timeout: 20_000});
    const duree = Date.now() - debut;
    assert.ok(duree < 10_000, `${duree} ms pour ouvrir la copie locale`);
    await contexte.close();
  });

  test('les portraits déjà vus restent disponibles sans réseau', async t => {
    const propre = await servir();
    /* Fermé même si le test échoue, sinon il bloque la suite */
    t.after(() => propre.arreter());
    const {contexte, page} = await ouvrir({serviceWorker: true, url: propre.url});
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.reload();
    await pret(page);
    await voir(page, '#cGrid');
    const portrait = page.locator('#cGrid .pc .pt-img').first();
    await portrait.scrollIntoViewIfNeeded();
    /* L'attente est faite dans la page : waitForFunction n'attend pas le résultat d'une promesse.
       Une réponse « opaque » compterait plusieurs Mo dans le quota de stockage */
    assert.equal(await portrait.locator('img').evaluate(async img => {
      const cache = await caches.open('um-portraits');
      for (let i = 0; i < 200; i++) {
        const copie = await cache.match(img.src);
        if (copie) return copie.type;
        await new Promise(ok => setTimeout(ok, 50));
      }
      return 'portrait pas gardé';
    }), 'cors');
    await contexte.unroute(IMAGES);
    await propre.arreter();
    await contexte.setOffline(true);
    await page.reload();
    await page.waitForFunction(() => document.querySelectorAll('#cGrid .pc').length > 0);
    await portrait.scrollIntoViewIfNeeded();
    await page.waitForSelector('#cGrid .pc .pt-img.ok');
    await contexte.close();
  });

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

/* Des liens déjà partagés et des moteurs de recherche visent ces adresses : déplacer une section ne doit pas les casser */
test('chaque adresse de section mène à sa section, par les onglets comme par un lien direct', async () => {
  const place = (page, id) => page.waitForFunction(id => {
    const section = document.getElementById(id), y = section.getBoundingClientRect().top, fin = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
    /* Une section cachée a un rectangle nul : elle passerait pour être en haut */
    return section.getClientRects().length > 0 && y > -5 && (y < 130 || fin);
  }, id, {timeout: 8000}).catch(() => assert.fail(`#${id} : la section n’est pas à l’écran`));
  for (const largeur of [360, 1280]) {
    const {contexte, page, erreurs} = await ouvrir({largeur, reducedMotion: 'reduce'});
    assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('main > section')].map(s => s.id)), SECTIONS);
    const affichees = () => page.evaluate(() => [...document.querySelectorAll('main > section')].filter(s => s.getClientRects().length).map(s => s.id));
    const onglets = page.getByRole('navigation', {name: 'Sections', exact: true});
    assert.deepEqual(await affichees(), ['accueil', 'timeline']);
    const atteintes = new Set(['accueil', 'timeline']);
    for (const [onglet, nom] of [['films', 'Films et séries'], ['persos', 'Personnages'], ['univers', 'Univers'], ['plus', 'Plus']]) {
      await onglets.getByRole('link', {name: nom}).click();
      const liens = await page.locator(`nav.sous [data-onglet="${onglet}"] a`).evaluateAll(l => l.map(a => a.hash.slice(1)));
      if (onglet === 'plus') {
        /* L'écran change avec l'adresse, juste après le toucher : l'attendre avant de le lire */
        await place(page, 'plus');
        assert.deepEqual(await affichees(), ['plus']);
        assert.deepEqual(await page.locator('#plusListe a').evaluateAll(l => l.map(a => a.hash.slice(1))), liens);
        atteintes.add('plus');
      }
      for (const id of [...liens].reverse()) {
        if (onglet === 'plus') { await onglets.getByRole('link', {name: nom}).click(); await page.locator(`#plusListe a[href="#${id}"]`).click(); }
        else await page.locator(`nav.sous a[href="#${id}"]`).click();
        await place(page, id);
        assert.deepEqual(await affichees(), [id]);
        assert.equal(await onglets.locator('[aria-current]').getAttribute('data-onglet'), onglet, id);
        assert.equal(await page.locator('nav.sous a[aria-current]:visible').getAttribute('href'), '#' + id);
        atteintes.add(id);
      }
    }
    assert.deepEqual([...atteintes].sort(), [...SECTIONS].sort(), 'chaque section a son onglet');
    await onglets.getByRole('link', {name: 'Accueil'}).click();
    await place(page, 'accueil');
    assert.deepEqual(await affichees(), ['accueil', 'timeline']);
    assert.deepEqual(erreurs, []);
    await contexte.close();
  }
  await Promise.all(['timeline', 'orbites', 'multivers', 'personnages', 'mcu', 'parcours'].map(async id => {
    const {contexte, page} = await ouvrir({largeur: 360, url: site.url + '#' + id});
    await place(page, id);
    await contexte.close();
  }));
});

test('un lien direct ne dépasse pas sa section quand les fiches arrivent pendant le défilement', async () => {
  await Promise.all([100, 250, 400, 600].map(async retard => {
    const contexte = await navigateur.newContext({viewport: {width: 360, height: 800}, reducedMotion: 'no-preference', serviceWorkers: 'block'});
    await contexte.route(IMAGES, r => r.fulfill({contentType: 'image/png', headers: {'access-control-allow-origin': '*'}, body: PIXEL}));
    const page = await contexte.newPage();
    /* Les fiches n'arrivent qu'une fois la page chargée, donc quand le navigateur a commencé à rejoindre la section */
    let chargee; const charge = new Promise(ok => { chargee = ok; });
    page.on('load', () => setTimeout(chargee, retard));
    await contexte.route('**/chars.json', async r => { await charge; await r.continue(); });
    await page.goto(site.url + '#parcours');
    await page.waitForFunction(() => document.querySelectorAll('#cGrid .pc').length > 0);
    await page.waitForTimeout(1500);
    const y = await page.evaluate(() => document.getElementById('parcours').getBoundingClientRect().top);
    assert.ok(y > -5 && y < 130, `fiches reçues ${retard} ms après la page : section à ${Math.round(y)} px`);
    /* Ensuite seulement, le défilement est animé */
    assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior), 'smooth');
    await contexte.close();
  }));
});

test('une section à la fois : Retour revient à la précédente, à l’endroit quitté', async () => {
  const {contexte, page, erreurs} = await ouvrir({largeur: 360, reducedMotion: 'reduce'});
  const onglets = page.getByRole('navigation', {name: 'Sections', exact: true});
  await onglets.getByRole('link', {name: 'Films et séries'}).click();
  await page.locator('#mcuList button.ml').nth(8).scrollIntoViewIfNeeded();
  const y = await page.evaluate(() => Math.round(scrollY));
  assert.ok(y > 300);
  await onglets.getByRole('link', {name: 'Personnages'}).click();
  await page.waitForFunction(() => location.hash === '#personnages' && scrollY === 0);
  await page.goBack();
  await page.waitForFunction(y => location.hash === '#mcu' && Math.abs(scrollY - y) < 3, y);
  assert.deepEqual(erreurs, []);
  await contexte.close();
});

test('une fiche fermée sans retour possible garde la section affichée', async () => {
  const contexte = await navigateur.newContext({viewport: {width: 360, height: 800}, serviceWorkers: 'block'});
  await contexte.route(IMAGES, r => r.fulfill({contentType: 'image/png', headers: {'access-control-allow-origin': '*'}, body: PIXEL}));
  const page = await contexte.newPage();
  /* Navigateur sans l'API Navigation : la croix remplace seulement l'adresse */
  await page.addInitScript(() => Object.defineProperty(window, 'navigation', {value: undefined}));
  await page.goto(site.url + '#equipes');
  await page.waitForFunction(() => document.querySelectorAll('#cGrid .pc').length > 0);
  await page.evaluate(() => { location.hash = 'p-thor'; });
  await page.locator('#dlg[open] .xbtn').click();
  await page.waitForFunction(() => location.hash === '#equipes' && !document.querySelector('dialog[open]'));
  assert.ok(await page.locator('#equipes').isVisible());
  await contexte.close();
});

test('aucune fiche n’est placée dans une section : elle s’ouvre depuis toutes', async () => {
  const {contexte, page} = await ouvrir({largeur: 360});
  assert.deepEqual(await page.locator('main section dialog').evaluateAll(l => l.map(d => d.id)), []);
  await voir(page, '#glossaire');
  await page.evaluate(() => { location.hash = 'f-iron-man'; });
  await page.waitForSelector('#fdlg[open] h4');
  assert.ok((await page.locator('#fdlg').boundingBox()).height > 300);
  await contexte.close();
});

test('un lien vers une autre section l’affiche', async () => {
  const {contexte, page, erreurs} = await ouvrir({largeur: 360, reducedMotion: 'reduce'});
  await page.evaluate(POSER);
  const arrive = id => page.waitForFunction(id => location.hash === '#' + id && !document.querySelector('dialog[open]') && document.getElementById(id).getClientRects().length, id);
  /* Un univers touché sur la carte en orbite ne quitte pas la carte : son lien, lui, mène au multivers */
  await voir(page, '#orrery');
  await page.evaluate(() => { location.hash = 'u-1610'; });
  await page.locator('#multivers').waitFor();
  await voir(page, '#glossaire');
  await page.evaluate(() => { location.hash = 'x-team-AV'; });
  await page.locator('#xdlg[open] [data-graph]').click();
  await arrive('equipes');
  await voir(page, '#glossaire');
  await page.evaluate(() => { location.hash = 'x-type-H'; });
  await page.locator('#xdlg[open] [data-list]').first().click();
  await arrive('personnages');
  assert.deepEqual(erreurs, []);
  await contexte.close();
});

test('tous les filtres sont repliés derrière un bouton rond, et le choix reste écrit', async () => {
  for (const largeur of [360, 1280]) {
    const {contexte, page, erreurs} = await ouvrir({largeur, reducedMotion: 'reduce'});
    const GROUPES = ['eraBtns', 'sgDec', 'cfF', 'gFilt', 'pvFiltres', 'persoFiltres'];
    assert.deepEqual((await page.locator('.filtre > button').evaluateAll(l => l.map(b => b.getAttribute('aria-controls')))).sort(), [...GROUPES].sort());
    for (const id of GROUPES) {
      await voir(page, '#' + id);
      const groupe = page.locator('#' + id), bouton = page.locator(`.filtre > button[aria-controls="${id}"]`), etat = page.locator(`.filtre:has(> button[aria-controls="${id}"]) [role=status]`);
      assert.ok(await groupe.isHidden(), id);
      const t = await bouton.boundingBox(), rond = await bouton.evaluate(b => getComputedStyle(b).borderRadius);
      assert.ok(t.width === 44 && t.height === 44 && parseFloat(rond) >= 22, `${id} : bouton rond de 44 px`);
      assert.ok(await bouton.getAttribute('aria-label'), id);
      assert.equal(await etat.textContent(), '', id);
      await bouton.click();
      assert.equal(await bouton.getAttribute('aria-expanded'), 'true');
      assert.ok(await groupe.isVisible(), id);
      if (id === 'persoFiltres') await page.selectOption('#fT', 'H');
      else await groupe.locator('button').nth(id === 'pvFiltres' ? 0 : 1).click();
      await bouton.click();
      assert.ok(await groupe.isHidden(), id);
      assert.notEqual(await etat.textContent(), '', `${id} : le choix n’est pas écrit`);
    }
    /* La recherche par nom des personnages reste à l'écran */
    await voir(page, '#q');
    assert.ok(await page.locator('#q').isVisible());
    assert.deepEqual(erreurs, []);
    await contexte.close();
  }
});

describe('Timeline', () => {
  test('elle se voit dès l’ouverture de la page', async () => {
    for (const [largeur, haut] of [[360, 270], [1280, 320]]) {
      const {contexte, page, erreurs} = await ouvrir({largeur});
      const y = await page.evaluate(() => document.querySelector('#tl').getBoundingClientRect().top + scrollY);
      assert.ok(y <= haut, `le cadre commence à ${y} px en ${largeur} px`);
      /* Sans défiler ni toucher à rien */
      await page.waitForFunction(() => document.querySelector('#tlMsg').hidden);
      assert.deepEqual(erreurs, []);
      await contexte.close();
    }
  });

  const etatTl = page => page.evaluate(() => ({...document.getElementById('tl').dataset}));
  /* La scène est posée quand plus rien ne bouge, portraits demandés compris */
  const posee = page => page.evaluate(() => new Promise((ok, non) => {
    const s = document.getElementById('tl'), debut = Date.now();
    let calme = 0;
    const voir = () => { calme = s.dataset.bouge ? 0 : calme + 1; if (calme > 2) ok(); else if (Date.now() - debut > 15000) non(new Error('la Timeline ne se pose pas')); else setTimeout(voir, 80); };
    voir();
  }));
  const aller = async page => { await page.evaluate(() => document.getElementById('timeline').scrollIntoView({behavior: 'instant'})); await page.waitForFunction(() => document.getElementById('tl').dataset.elements); await posee(page); };
  const images = page => page.evaluate(async () => { let n = 0; const vrai = window.requestAnimationFrame; window.requestAnimationFrame = f => { if (/active\(\)/.test(f)) n++; return vrai.call(window, f); }; await new Promise(r => setTimeout(r, 500)); window.requestAnimationFrame = vrai; return n; });

  test('elle n’est pas calculée derrière une fiche ni loin de l’écran', async () => {
    for (const ancre of ['#p-thor', '#sources']) {
      const {contexte, page, erreurs} = await ouvrir({largeur: 360, url: site.url + ancre});
      await page.waitForFunction(() => window.__timeline);
      await page.waitForTimeout(300);
      assert.equal((await etatTl(page)).elements, undefined, ancre);
      if (ancre === '#p-thor') await page.locator('#dlg .xbtn').click(); else await voir(page, '#tl');
      /* Fiche ouverte par son adresse : sa section, les personnages, est alors dessous */
      if (ancre === '#p-thor') await voir(page, '#tl');
      await page.waitForFunction(() => document.querySelector('#tl').dataset.elements);
      assert.deepEqual(erreurs, []);
      await contexte.close();
    }
  });

  test('elle n’attend pas les biographies, qui la complètent ensuite', async () => {
    const plat = t => slug(t).replaceAll('-', ' '), noms = json('chars.json'), bios = json('bios.json');
    /* Un surnom que seules les biographies donnent */
    const c = noms.find(c => c.y > 1939 && bios[c.n]?.ali?.some(a => plat(a).length > 9 && !noms.some(x => plat(`${x.n} ${x.fr || ''} ${x.r}`).includes(plat(a))))), surnom = bios[c.n].ali.find(a => plat(a).length > 9 && !noms.some(x => plat(`${x.n} ${x.fr || ''} ${x.r}`).includes(plat(a))));
    for (const echec of [false, true]) {
      const contexte = await navigateur.newContext({viewport: {width: 360, height: 800}, reducedMotion: 'reduce', serviceWorkers: 'block'});
      await contexte.route(IMAGES, r => r.fulfill({contentType: 'image/png', headers: {'access-control-allow-origin': '*'}, body: PIXEL}));
      let livrer; const attente = new Promise(ok => { livrer = ok; });
      await contexte.route('**/bios.json', async r => { await attente; await (echec ? r.fulfill({status: 500, body: ''}) : r.continue()); });
      const page = await contexte.newPage(), erreurs = [];
      page.on('pageerror', e => erreurs.push(e.message));
      await page.goto(site.url);
      await page.waitForFunction(() => document.getElementById('tl').dataset.elements);
      const cherche = () => page.evaluate(q => { const i = document.getElementById('tlI'); i.value = q; i.dispatchEvent(new Event('input')); return [...document.querySelectorAll('#tlRes button')].map(b => b.dataset.h); }, surnom);
      const adresse = '#p-' + slug(c.n);
      assert.ok(!(await cherche()).includes(adresse), 'le surnom n’est pas encore connu');
      /* Une fiche ouverte entre-temps le dit, puis se complète */
      await page.evaluate(h => { location.hash = h; }, adresse);
      await page.waitForFunction(() => document.querySelector('#dlg[open]')?.textContent.includes('Chargement des détails…'));
      livrer();
      await page.waitForFunction(() => !document.querySelector('#dlg[open]').textContent.includes('Chargement des détails…'));
      assert.equal(await page.evaluate(() => document.getElementById('dlg').textContent.includes('n\'ont pas pu être chargés')), echec);
      if (!echec) {
        assert.ok((await page.locator('#dlg').textContent()).replaceAll('\u00a0', ' ').includes(surnom), 'la fiche s’est complétée');
        assert.equal((await etatTl(page)).bios, 'oui');
        assert.ok((await cherche()).includes(adresse), `« ${surnom} » se trouve dans la Timeline`);
      }
      /* Les autres fiches ne dépendent pas des biographies */
      await page.evaluate(() => { location.hash = '#x-gem-esprit'; });
      await page.waitForSelector('#xdlg[open]');
      assert.doesNotMatch(await page.locator('#xdlg').textContent(), /Chargement des détails|pas pu être chargés/);
      assert.deepEqual(erreurs, []);
      await contexte.close();
    }
  });

  test('toutes les fiches y sont, à leur date et sur une branche déjà née', async () => {
    const {contexte, page, erreurs} = await ouvrir();
    await page.waitForFunction(() => window.__timeline);
    const b = await page.evaluate(() => {
      const d = window.__timeline(), h = new Map(d.items.map(i => [i.h, i])), ne = new Map(d.items.filter(i => i.c === 'u').map(i => [i.b, i.y])), branches = new Set(d.branches.map(x => x.id));
      const index = window.__index.map(e => e.href);
      return {n: d.items.length, doubles: d.items.length - h.size,
        absentes: index.filter(x => /^#[pfx]-/.test(x) && !/^#x-(annee|dec|type|stats)-/.test(x) && !h.has(x)),
        inconnues: d.items.map(i => i.h).filter(x => !index.includes(x)),
        mal: d.items.filter(i => !(i.y >= 1939 && i.y < 2100) || !i.n || !i.d || !i.t || !branches.has(i.b) || (i.m !== undefined && !(i.m >= 0 && i.m < 1)) || i.y < ne.get(i.b)).map(i => i.h),
        /* Un élément sans date propre dit comment il a été placé */
        muets: d.items.filter(i => (i.c === 'l' || i.c === 'c') && !i.rep).map(i => i.h),
        liens: [...d.liens].filter(([a, l]) => !h.has(a) || [...l].some(x => !h.has(x))).length,
        thor: d.liens.get('#p-thor').has('#f-thor'),
        retoursPerdus: d.retours.filter(r => r.some(x => !h.has(x))).length, retoursDoubles: d.retours.length - new Set(d.retours.map(String)).size,
        /* Un lieu revient à chaque œuvre où sa fiche le dit visible */
        wakanda: ['#f-black-panther', '#f-captain-america-civil-war', '#f-eyes-of-wakanda'].every(f => d.retours.some(r => r[0] === '#x-earth-wakanda' && r[1] === f))};
    });
    assert.deepEqual({...b, n: 0}, {n: 0, doubles: 0, absentes: [], inconnues: [], mal: [], muets: [], liens: 0, thor: true, retoursPerdus: 0, retoursDoubles: 0, wakanda: true});
    assert.ok(b.n > 2400);
    assert.deepEqual(erreurs, []);
    await contexte.close();
  });

  test('en 360 px : vues, déplacements, plein écran, fiche par-dessus et retour', async () => {
    const {contexte, page, erreurs} = await ouvrir({largeur: 360});
    await aller(page);
    /* Rien ne tourne quand rien ne bouge */
    assert.equal(await images(page), 0);
    const annee = async () => +(await etatTl(page)).annee;
    const a0 = await annee();
    await page.getByRole('button', {name: 'Avancer dans le temps'}).click(); await posee(page);
    assert.ok(await annee() > a0);
    /* Glisser d'un doigt vers la droite recule dans le temps */
    const z = await page.locator('#tlCv').boundingBox(), y = z.y + 200;
    const a1 = await annee();
    await page.mouse.move(z.x + 80, y); await page.mouse.down(); await page.mouse.move(z.x + 280, y, {steps: 8}); await page.mouse.up(); await posee(page);
    assert.ok(await annee() < a1);
    /* Boutons assez grands pour le doigt */
    for (const r of await page.locator('#tl button:visible').evaluateAll(l => l.map(e => e.getBoundingClientRect()).map(r => [r.width, r.height]))) assert.ok(r[0] >= 24 && r[1] >= 44, JSON.stringify(r));

    await page.locator('#tlE').click();
    assert.ok(await page.locator('#tldlg[open] #tl').isVisible());
    for (const v of ['2d', 'tunnel', '3d']) { await page.locator(`#tl [data-v="${v}"]`).click(); await posee(page); assert.equal((await etatTl(page)).vue, v); }
    await page.getByRole('slider', {name: 'Année'}).fill('1963'); await posee(page);
    assert.equal(await annee(), 1963);
    assert.equal(await page.locator('#tlAn').getAttribute('href'), '#x-annee-1963');

    await page.locator('#tlS').click();
    await page.locator('#tlI').fill('sorciere rouge');
    await page.keyboard.press('Enter'); await posee(page);
    assert.equal((await etatTl(page)).sel, '#p-scarlet-witch');
    assert.ok(+(await etatTl(page)).portraits > 0, 'le portrait est dessiné');
    await page.locator('#tlC').getByRole('button', {name: /^Voir ses \d+ apparitions$/}).click(); await posee(page);
    await page.locator('#tlC').getByRole('link', {name: 'Ouvrir la fiche'}).click();
    await page.waitForSelector('#dlg[open] h4');
    assert.equal(await images(page), 0, 'rien ne se dessine derrière une fiche');
    /* Retour referme la fiche et rend la Timeline, puis la Timeline rend la page */
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !document.getElementById('dlg').open);
    assert.ok(await page.locator('#tldlg').evaluate(d => d.open));
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !document.getElementById('tldlg').open);
    assert.ok(await page.locator('#tlHote #tl').isVisible());

    /* Un lien vers une section, suivi depuis une fiche, referme aussi le plein écran */
    await page.locator('#tlE').click();
    await page.evaluate(() => { location.hash = 'x-verse-616'; });
    await page.waitForSelector('#xdlg[open] h4');
    await page.locator('#xdC a[href="#u-616"]').click();
    await page.waitForFunction(() => !document.querySelector('dialog[open]'));
    assert.deepEqual(erreurs, []);
    await contexte.close();
  });

  test('ce qui revient est répété à chaque œuvre, et un fil mène d’une apparition à l’autre', async () => {
    const {contexte, page, erreurs} = await ouvrir({largeur: 360, reducedMotion: 'reduce'});
    await aller(page);
    assert.ok(+(await etatTl(page)).retours > 5000);
    const choisir = async q => { await page.locator('#tlS').click(); await page.locator('#tlI').fill(q); await page.keyboard.press('Enter'); await posee(page); };
    await choisir('wakanda');
    const carte = page.locator('#tlC'), n = +(await carte.innerText()).match(/Apparition 1 sur (\d+)/)[1];
    assert.ok(n > 5);
    const vues = new Set([(await etatTl(page)).sel]);
    for (let k = 2; k <= n; k++) {
      await carte.getByRole('button', {name: 'Apparition suivante'}).click();
      assert.match(await carte.innerText(), new RegExp(`Revient dans [\\s\\S]*Apparition ${k} sur ${n}`));
      vues.add((await etatTl(page)).sel);
    }
    assert.equal(vues.size, n);
    assert.ok(await carte.getByRole('button', {name: 'Apparition suivante'}).isDisabled());
    /* Toutes ouvrent la même fiche */
    assert.equal(await carte.getByRole('link', {name: 'Ouvrir la fiche'}).getAttribute('href'), '#x-earth-wakanda');
    await carte.getByRole('button', {name: `Voir ses ${n} apparitions`}).click(); await posee(page);
    /* Une œuvre montre ce qui l'entoure */
    await choisir('avengers endgame');
    await carte.getByRole('button', {name: 'Voir ce qui l’entoure'}).click(); await posee(page);
    /* Le calque « Réapparitions » les masque */
    await page.locator('#tlF').click(); await page.locator('#tlQ [data-r]').click(); await page.locator('#tlF').click();
    await choisir('wakanda');
    assert.doesNotMatch(await carte.innerText(), /Apparition/);
    assert.deepEqual(erreurs, []);
    await contexte.close();
  });

  test('clavier, calques, branches et voyage', async () => {
    const {contexte, page, erreurs} = await ouvrir();
    await aller(page);
    const cv = page.locator('#tlCv');
    await cv.focus();
    await page.keyboard.press('Home'); await posee(page);
    assert.equal((await etatTl(page)).annee, '1939');
    await page.keyboard.press('PageDown'); await posee(page);
    const premier = (await etatTl(page)).sel;
    assert.match(premier, /^#[pfx]-/);
    await page.keyboard.press('PageDown'); await posee(page);
    assert.notEqual((await etatTl(page)).sel, premier);
    await page.keyboard.press('Enter');
    await page.waitForSelector('dialog[open] h4');
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !document.querySelector('dialog[open]'));

    await page.locator('#tlF').click();
    assert.equal(await page.locator('#tlQ button').count(), 14);
    await page.locator('#tlQ [data-c=p]').click();
    assert.equal(await page.locator('#tlQ [data-c=p]').getAttribute('aria-pressed'), 'false');
    await page.selectOption('#tlBr', '10005'); await posee(page);
    assert.ok(+(await etatTl(page)).annee >= 2000);
    /* Chercher un élément d'un calque caché le fait réapparaître */
    await page.locator('#tlS').click(); await page.locator('#tlI').fill('thor'); await page.keyboard.press('Enter'); await posee(page);
    assert.equal((await etatTl(page)).sel, '#p-thor');
    assert.equal(await page.locator('#tlQ [data-c=p]').getAttribute('aria-pressed'), 'true');

    const voyage = page.getByRole('button', {name: 'Voyage dans le temps'}), avant = +(await etatTl(page)).annee;
    await voyage.click();
    await page.waitForFunction(a => +document.getElementById('tl').dataset.annee > a, avant);
    await voir(page, '#glossaire');
    await page.waitForFunction(() => document.getElementById('tlP').getAttribute('aria-pressed') === 'false');
    assert.equal(await images(page), 0, 'le voyage s’arrête hors de l’écran');
    assert.deepEqual(erreurs, []);
    await contexte.close();
  });

  test('pincer à deux doigts plonge dans la Timeline', async () => {
    const {contexte, page, erreurs} = await ouvrir({largeur: 360, reducedMotion: 'reduce'});
    await aller(page);
    await page.locator('#tlE').click(); await posee(page);
    await page.locator('#tl [data-v="2d"]').click(); await posee(page);
    const echelle = async () => +(await etatTl(page)).echelle, avant = await echelle();
    await page.evaluate(() => {
      const cv = document.getElementById('tlCv'), r = cv.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      cv.setPointerCapture = () => {};
      const p = (t, id, d) => cv.dispatchEvent(new PointerEvent(t, {pointerId: id, pointerType: 'touch', clientX: x + d, clientY: y, bubbles: true}));
      p('pointerdown', 11, -30); p('pointerdown', 12, 30);
      for (let k = 1; k <= 8; k++) { p('pointermove', 11, -30 - k * 12); p('pointermove', 12, 30 + k * 12); }
      p('pointerup', 11, -126); p('pointerup', 12, 126);
    });
    await posee(page);
    assert.ok(await echelle() > avant * 2, `échelle ${avant} puis ${await echelle()}`);
    assert.equal((await etatTl(page)).sel ?? '', '', 'un pincement ne choisit rien');
    assert.deepEqual(erreurs, []);
    await contexte.close();
  });
});

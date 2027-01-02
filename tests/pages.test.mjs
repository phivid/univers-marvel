/* Les pages publiques : une par fiche, lues par les moteurs de recherche et les messageries */
import {test, describe, before, after} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, mkdtempSync, readFileSync, rmSync} from 'node:fs';
import {createRequire} from 'node:module';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {chromium} from 'playwright-core';
import {json, lire, servir, slug} from './outils.mjs';
import {ADRESSE, fabriquer} from './pages.mjs';

const EXEMPLES = ['personnages/thor/', 'films-et-series/iron-man/', 'affrontements/civil-war/', 'univers/616/', 'equipes/AV/', 'lieux/new-york/', 'epoques/argent/', 'personnages/', 'plan/', '404.html'];

describe('pages publiques', () => {
  let dossier, bilan, site, navigateur;
  const contenu = c => readFileSync(join(dossier, c, 'index.html'), 'utf8');
  before(async () => {
    dossier = mkdtempSync(join(tmpdir(), 'um-pages-'));
    bilan = await fabriquer(dossier);
    site = await servir(dossier);
    navigateur = await chromium.launch({executablePath: process.env.CHROMIUM || undefined,
      args: ['--no-proxy-server', '--host-resolver-rules=MAP cdn.marvel.com ~NOTFOUND, MAP upload.wikimedia.org ~NOTFOUND, MAP static.wikia.nocookie.net ~NOTFOUND']});
  });
  after(async () => {
    await navigateur?.close();
    await site?.arreter();
    rmSync(dossier, {recursive: true, force: true});
  });

  test('chaque fiche a sa page, avec son titre, son résumé et son aperçu', () => {
    for (const c of json('chars.json')) assert.ok(existsSync(join(dossier, 'personnages', slug(c.n), 'index.html')), c.n);
    /* Les biographies se chargent en dernier : aucune page ne doit être fabriquée sans la sienne */
    const plat = t => t.replace(/<[^>]*>/g, '').replace(/&[^;]+;|[^\p{L}]/gu, ''), bios = json('bios.json');
    assert.deepEqual(json('chars.json').filter(c => bios[c.n]?.bio?.length && !plat(contenu(`personnages/${slug(c.n)}/`)).includes(plat([bios[c.n].bio].flat()[0].replace(/&/g, '')).slice(0, 60))).map(c => c.n), []);
    const titres = new Map(), defauts = [];
    for (const c of bilan.chemins) {
      const h = contenu(c), lu = re => h.match(re)?.[1], titre = lu(/<title>([^<]+)<\/title>/), resume = lu(/<meta name="description" content="([^"]*)"/);
      const verifier = (ok, quoi) => { if (!ok && defauts.length < 25) defauts.push(`${c} : ${quoi}`); };
      verifier(titre && !titres.has(titre), `titre absent ou déjà pris par ${titres.get(titre)}`);
      titres.set(titre, c);
      verifier(resume?.length >= 25, `résumé trop court « ${resume} »`);
      verifier(lu(/<link rel="canonical" href="([^"]+)"/) === ADRESSE + c, 'adresse canonique');
      verifier(h.match(/<h1>/g)?.length === 1, 'un seul h1 attendu');
      verifier(!/undefined|NaN|\[object|<button|<h4|Touchez un/.test(h), 'reste de l’application');
      verifier(existsSync(join(dossier, lu(/<meta property="og:image" content="([^"]+)"/).slice(ADRESSE.length))), 'image d’aperçu');
      /* Même sécurité que l'application : aucun script en ligne, sauf les données structurées, qui ne s'exécutent pas */
      verifier(h.includes(lire('index.html').match(/<meta http-equiv="Content-Security-Policy"[^>]*>/)[0]), 'politique de sécurité');
      verifier(!/<script(?! src="[./]+ouvrir\.js"| type="application\/ld\+json")/.test(h) && !/<[a-z][^<>]*\son[a-z]+\s*=/i.test(h), 'script en ligne');
      for (const [, l] of h.matchAll(/(?:href|src)="([^"]+)"/g)) {
        if (/^(https:|#contenu$)/.test(l)) continue;
        const [chemin, ancre] = l.split('#'), u = decodeURIComponent(new URL(chemin, 'http://x/' + c).pathname);
        verifier(existsSync(join(dossier, u.endsWith('/') ? u + 'index.html' : u)), `lien mort ${l}`);
        verifier(ancre === undefined || /^[pfxu]-[\w-]+$/.test(ancre), `ancre ${l}`);
      }
    }
    assert.deepEqual(defauts, []);
  });

  test('une page garde les chiffres des graphiques à barres, sans les diagrammes qui demandent l’application', () => {
    const equipe = contenu('equipes/XM/');
    assert.ok((equipe.match(/class="br"/g) || []).length >= 3, 'barres de l’équipe');
    for (const c of ['equipes/XM/', 'personnages/thor/', 'films-et-series/iron-man/', 'affrontements/civil-war/']) assert.doesNotMatch(contenu(c), /class="dg[ "]|<canvas/, c);
  });

  test('à la place de chaque diagramme, une page propose de l’ouvrir dans l’application', () => {
    const lien = h => `<p><a class="voir" href="../../${h}">Voir le diagramme dans l’application</a></p>`;
    const thor = contenu('personnages/thor/');
    for (const titre of ['Ses relations en diagramme', 'Son parcours, des comics à l’écran']) assert.match(thor, new RegExp(`<h2>${titre}</h2>\\s*${lien('#p-thor')}`), titre);
    assert.ok(contenu('films-et-series/iron-man/').includes(lien('#f-iron-man')), 'film');
    assert.ok(contenu('affrontements/civil-war/').includes(lien('#x-conflit-civil-war')), 'affrontement');
    /* Aucun titre ne reste sans rien dessous */
    assert.deepEqual(bilan.chemins.filter(c => /<\/h2>\s*(<h2>|<\/main>)/.test(contenu(c))), []);
  });

  test('le plan du site liste toutes les pages, et rien d’interne n’est publié', () => {
    const urls = [...readFileSync(join(dossier, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
    assert.deepEqual(urls, ['', ...bilan.chemins].map(c => ADRESSE + c));
    for (const f of ['AGENTS.md', 'CLAUDE.md', 'VERIFICATIONS.md', 'README.md', 'tests', '.github', '.git']) assert.ok(!existsSync(join(dossier, f)), f);
    const liste = [...lire('sw.js').match(/const FILES=\[([\s\S]*?)\];/)[1].matchAll(/'([^']+)'/g)].map(m => m[1]);
    assert.deepEqual(liste.filter(f => !existsSync(join(dossier, f))), [], 'fichiers de l’application non publiés');
    assert.equal(readFileSync(join(dossier, 'googlef3a3e75edd920688.html'), 'utf8').trim(), 'google-site-verification: googlef3a3e75edd920688.html');
    /* Le résumé d'un film ne révèle rien : c'est son synopsis */
    assert.match(contenu('films-et-series/iron-man/'), /<meta name="description" content="Capturé en Afghanistan/);
  });

  test('les pages se lisent sur un téléphone, sans erreur ni défaut d’accessibilité', async () => {
    const axe = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
    for (const colorScheme of ['light', 'dark']) {
      const contexte = await navigateur.newContext({viewport: {width: 360, height: 800}, colorScheme, serviceWorkers: 'block'}), page = await contexte.newPage(), erreurs = [];
      page.on('pageerror', e => erreurs.push(e.message));
      page.on('console', m => { if (m.type() === 'error' && !/ERR_NAME_NOT_RESOLVED/.test(m.text())) erreurs.push(m.text()); });
      for (const c of EXEMPLES) {
        /* La page 404 vise l'adresse publique : seule sa lisibilité est contrôlée ailleurs */
        if (c === '404.html') { assert.match(readFileSync(join(dossier, c), 'utf8'), /href="\/univers-marvel\/"/); continue; }
        assert.equal((await page.goto(site.url + c)).status(), 200, c);
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${c} déborde`);
        await page.evaluate(axe);
        const v = await page.evaluate(() => window.axe.run(document, {runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']}).then(r => r.violations.map(x => `${x.id} : ${x.nodes[0].html.slice(0, 150)}`)));
        assert.deepEqual(v, [], `${c} (${colorScheme})`);
      }
      assert.deepEqual(erreurs, []);
      await contexte.close();
    }
  });

  test('un lien partagé ouvre la fiche dans l’application, même hors-ligne', async () => {
    const contexte = await navigateur.newContext({viewport: {width: 360, height: 800}}), page = await contexte.newPage();
    const ouverte = titre => page.waitForFunction(t => document.querySelector('dialog[open] h3')?.textContent.trim() === t, titre);
    await page.goto(site.url + 'personnages/thor/#app');
    await ouverte('Thor');
    assert.equal(page.url(), site.url + '#p-thor');
    await page.locator('dialog[open] .dg canvas').first().waitFor({state: 'attached'});
    /* Un lien posté sans « #app » : le diagramme manquant mène à la fiche qui le dessine */
    await page.goto(site.url + 'personnages/thor/');
    await page.locator('.voir').first().click();
    await ouverte('Thor');
    await page.locator('dialog[open] .dg canvas').first().waitFor({state: 'attached'});
    /* Sans « #app », la page reste elle-même : un visiteur venu d'un moteur lit ce que le moteur a lu */
    await page.goto(site.url + 'personnages/hulk/');
    assert.equal(await page.locator('h1').textContent(), 'Hulk');
    await page.locator('.bouton').click();
    await ouverte('Hulk');
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.waitForFunction(() => navigator.serviceWorker.controller);
    await contexte.setOffline(true);
    await page.goto(site.url + 'films-et-series/iron-man/#app');
    await ouverte('Iron Man');
    await page.goto(site.url + 'plan/');
    await page.waitForSelector('#accueil');
    await contexte.close();
  });
});

/* Contrôles sans navigateur : données, politique de sécurité, liste hors-ligne */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {existsSync, readdirSync, readFileSync} from 'node:fs';
import {join, posix} from 'node:path';
import {RACINE, lire, json, slug} from './outils.mjs';

const html = lire('index.html');
const persos = json('chars.json');
const scripts = readdirSync(RACINE).filter(f => f.endsWith('.js'));
const csp = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/)?.[1] || '';
const directive = nom => csp.split(';').map(d => d.trim().split(/\s+/)).find(d => d[0] === nom)?.slice(1) || [];

test('les fichiers JavaScript sont syntaxiquement valides', () => {
  for (const f of scripts) execFileSync(process.execPath, ['--check', join(RACINE, f)], {stdio: 'pipe'});
});

test('chars.json : noms uniques et champs valides', () => {
  const equipes = lire('app.js').match(/const TEAMS=\{([\s\S]*?)\n\};/)[1];
  const codes = [...equipes.matchAll(/^([A-Z0-9]+):\[/gm)].map(m => m[1]);
  assert.ok(codes.length > 10, 'codes d’équipes introuvables dans app.js');
  const images = directive('img-src').filter(s => s.startsWith('https://'));
  const vus = new Set(), erreurs = [];
  for (const c of persos) {
    const faux = m => erreurs.push(`${c.n} : ${m}`);
    if (!c.n || vus.has(slug(c.n))) faux('nom vide ou en double');
    vus.add(slug(c.n));
    for (const k of ['r', 'a', 'c', 'u', 'o', 'p', 'm', 'b']) if (typeof c[k] !== 'string') faux(`champ ${k} absent`);
    if (!['H', 'V', 'A', 'C'].includes(c.t)) faux(`type ${c.t}`);
    for (const g of c.g) if (!codes.includes(g)) faux(`équipe ${g}`);
    if (!Number.isInteger(c.y) || c.y < 1900 || c.y > 2100) faux(`année ${c.y}`);
    if (c.w && !c.w.startsWith('https://www.marvel.com/')) faux(`page officielle ${c.w}`);
    if (c.i && !images.some(h => c.i.startsWith(h + '/'))) faux(`portrait sur un hôte non autorisé ${c.i}`);
    /* Plusieurs représentations : "il" nomme le portrait, "v" liste les autres, les comics en dernier */
    if (!c.v !== !c.il) faux('"il" et "v" vont ensemble');
    if ('ix' in c && !(Number.isInteger(c.ix) && c.ix >= 0 && c.ix <= 100 && c.i)) faux(`cadrage ${c.ix}`);
    if (c.v) {
      const rangs = [c.il, ...c.v.map(([l]) => l)].map(l => ['Film · ', 'Série · ', 'Animation · ', 'Comics'].findIndex(d => l.startsWith(d)));
      if (rangs.some((r, k) => r < 0 || r < rangs[k - 1])) faux(`ordre film, série, animation, comics : ${[c.il, ...c.v.map(([l]) => l)].join(', ')}`);
      const adresses = [c.i, ...c.v.map(([, u]) => u)];
      if (new Set(adresses).size !== adresses.length) faux('représentation en double');
      for (const u of adresses) if (!images.some(h => u?.startsWith(h + '/'))) faux(`image sur un hôte non autorisé ${u}`);
    }
  }
  assert.deepEqual(erreurs, []);
});

test('chaque libellé d’image est rattaché à une œuvre par app.js', () => {
  const app = lire('app.js'), regles = app.slice(app.indexOf('const IMG_MCU='), app.indexOf('const vues='));
  const libelles = new Set(persos.filter(c => c.v).flatMap(c => [c.il, ...c.v.map(([l]) => l)]).filter(l => l !== 'Comics'));
  const connus = new Set([...regles.matchAll(/"([^"]*)"/g)].map(m => m[1].split('>').pop()).filter(l => / · /.test(l)));
  assert.deepEqual([...libelles].filter(l => !connus.has(l)), [], 'libellés sans règle');
  assert.deepEqual([...connus].filter(l => !libelles.has(l)), [], 'règles sans image');
});

test('le hors-ligne garde les images de tous les hébergeurs autorisés', () => {
  const hotes = lire('sw.js').match(/HOTES=\[(.*?)\]/)[1];
  for (const h of directive('img-src').filter(s => s.startsWith('https://'))) assert.ok(hotes.includes(`'${h.slice(8)}'`), `${h} absent de HOTES`);
});

test('bios.json ne contient que des personnages connus', () => {
  const noms = new Set(persos.map(c => c.n));
  assert.deepEqual(Object.keys(json('bios.json')).filter(n => !noms.has(n)), []);
});

test('signes et objets emblématiques : forme, liens vers les gemmes et cas de Vision', () => {
  const gemmes = new Set([...lire('app.js').match(/\nconst GEMS=\[([\s\S]*?)\];\n/)[1].matchAll(/^\["([^"]+)"/gm)].map(m => `#x-gem-${slug(m[1])}`));
  assert.equal(gemmes.size, 6);
  const bios = json('bios.json');
  for (const [nom, b] of Object.entries(bios)) {
    if (!b.sig) continue;
    assert.ok(Array.isArray(b.sig) && b.sig.length, nom);
    for (const x of b.sig) {
      assert.ok(x.length === 2 || x.length === 3, `${nom} : ${x[0]}`);
      assert.ok(x.every(v => typeof v === 'string' && v.trim()), `${nom} : ${x[0]}`);
      if (x[2]) assert.ok(gemmes.has(x[2]), `${nom} : ${x[2]}`);
    }
  }
  /* La fiche de Vision ne disait rien de la pierre à son front */
  assert.ok(bios.Vision.sig.some(x => x[1].includes('joyau solaire')));
  assert.ok(bios.Vision.sig.some(x => x[2] === '#x-gem-esprit'));
});

test('la filiation de Diablo concorde entre les fiches', () => {
  /* Comics, 2023 : Destinée l’a mis au monde, Mystique est son second parent, Azazel n’est pas son père */
  const bios = json('bios.json');
  assert.deepEqual(bios['Diablo (Kurt Wagner)'].fam, ['Destinée (mère)', 'Mystique (second parent)']);
  for (const n of ['Destinée', 'Mystique']) assert.ok(bios[n].fam.includes('Diablo (Kurt Wagner) (fils)'), n);
  const textes = [bios.Azazel.bio.join(' '), persos.find(c => c.n === 'Azazel').o, persos.find(c => c.n === 'Mystique').o];
  for (const t of textes) assert.doesNotMatch(t, /(est présenté comme le|, )père de Diablo|mère de Diablo/);
});

test('une fiche des comics ne donne pas sans le dire un personnage créé pour le MCU', () => {
  const parNom = new Map(persos.map(c => [c.n, c])), oublis = [];
  for (const [nom, bio] of Object.entries(json('bios.json'))) {
    if (parNom.get(nom)?.u !== '616') continue;
    for (const lien of ['all', 'enn', 'fam'].flatMap(k => bio[k] || [])) {
      const cible = parNom.get(lien) || parNom.get(lien.replace(/ \([^)]*\)/g, ''));
      if (cible?.u === '199999' && !/film|série|MCU|écran|comics/.test(lien)) oublis.push(`${nom} : ${lien}`);
    }
  }
  assert.deepEqual(oublis, []);
});

test('distributions complémentaires et fiches de film désignent des fiches existantes', () => {
  const source = lire('app.js').match(/\nconst FILMS=(\{[\s\S]*?\});\n/)[1];
  const oeuvres = new Function('return ' + source)();
  const noms = new Set(persos.map(c => c.n));
  const inconnus = Object.entries(oeuvres).flatMap(([titre, f]) => (f[7] || []).filter(n => !noms.has(n)).map(n => `${titre} : ${n}`));
  assert.deepEqual(inconnus, []);
  const titres = new Set(Object.keys(oeuvres).map(slug));
  assert.deepEqual(Object.keys(json('fiches.json').film).filter(k => !titres.has(k)), []);
});

test('tous les personnages des distributions de films et de séries ont une fiche', () => {
  const source = lire('app.js').match(/\nconst FILMS=(\{[\s\S]*?\});\n/)[1];
  const noms = new Set(persos.map(c => c.n));
  const manquants = Object.entries(new Function('return ' + source)())
    .flatMap(([titre, f]) => [...f[3], ...(f[7] || [])].filter(n => !noms.has(n)).map(n => `${titre} : ${n}`));
  assert.deepEqual(manquants, []);
});

test('les autres noms mènent à des fiches, et aucun personnage qui a une fiche n’est laissé sans lien', () => {
  const app = lire('app.js');
  const table = nom => new Function('return ' + app.match(new RegExp(`\\nconst ${nom}=([\\[{][\\s\\S]*?[\\]}]);\\n`))[1])();
  const noms = new Set(persos.map(c => c.n)), alias = table('ALIAS');
  assert.deepEqual(Object.values(alias).filter(n => !noms.has(n)), []);
  assert.deepEqual(Object.keys(alias).filter(n => noms.has(n)), [], 'autre nom identique à une fiche');
  const especes = Object.values(table('SPECIES_ALIAS'));
  assert.deepEqual(especes.filter(k => !json('fiches.json').species[k]), []);
  /* « Autres membres connus » s'affiche sans lien */
  assert.deepEqual(table('SPCH').flatMap(e => e.x).filter(n => noms.has(n) || alias[n]), []);
});

test('films Sony et Fox : chacun a sa série, sa fiche, ses lieux et une distribution complète', () => {
  const app = lire('app.js');
  const table = (re, quoi) => new Function('return ' + (app.match(re)?.[1] ?? assert.fail(`table ${quoi} introuvable`)))();
  const oeuvres = table(/\nconst FILMS=(\{[\s\S]*?\});\n/, 'FILMS'), lieux = table(/\nconst FPL=(\{[\s\S]*?\});\n/, 'FPL');
  const hors = table(/\nconst HORS=(\[[\s\S]*?\]);\n/, 'HORS'), series = table(/\nconst HGR=(\{[\s\S]*?\});\n/, 'HGR');
  const mcu = table(/\nconst MCU=(\[[\s\S]*?\]);\n/, 'MCU'), textes = json('fiches.json').film;
  const noms = new Set(persos.map(c => c.n)), adresses = new Set(mcu.map(m => slug(m[0]))), erreurs = [];
  for (const [titre, date, format, serie] of hors) {
    const faux = m => erreurs.push(`${titre} : ${m}`), f = oeuvres[titre];
    if (adresses.has(slug(titre))) faux('adresse déjà prise');
    adresses.add(slug(titre));
    if (!series[serie]) faux(`série ${serie}`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !['F', 'A'].includes(format)) faux('date ou format');
    if (!lieux[titre]?.length) faux('pas de lieux');
    if (!f) { faux('pas de fiche dans FILMS'); continue; }
    if (f[3].length > 16) faux(`${f[3].length} personnages dans le diagramme`);
    for (const n of [...f[3], ...(f[7] || [])]) if (!noms.has(n)) faux(`${n} sans fiche`);
    for (const r of f[4].split(' ').filter(Boolean)) {
      const m = r.match(/^(\d+)-(\d+)[AEFLM]$/);
      if (!m || +m[1] >= f[3].length || +m[2] >= f[3].length) faux(`relation ${r}`);
    }
    if (date < '2026-12-25' && !textes[slug(titre)]) faux('pas de récit dans fiches.json');
  }
  assert.ok(hors.length >= 34);
  assert.deepEqual(erreurs, []);
});

test('autres séries et courts métrages : groupe, fiche, univers, lieux, distribution et chronologie', () => {
  const app = lire('app.js');
  const table = nom => new Function('return ' + (app.match(new RegExp(`\\nconst ${nom}=([\\[{][\\s\\S]*?[\\]}]);\\n`))?.[1] ?? assert.fail(`table ${nom} introuvable`)))();
  const fiches = table('FILMS'), lieux = table('FPL'), groupes = table('TGR'), tele = table('TELE'), anim = table('ANIM'), histoire = table('MSTORY'), textes = json('fiches.json');
  const verses = new Set(table('VERSES').map(v => v.id));
  const noms = new Set(persos.map(c => c.n)), erreurs = [];
  const adresses = new Set([...table('MCU'), ...table('HORS')].map(m => slug(m[0])));
  for (const [titre, date, format, groupe] of tele) {
    const faux = m => erreurs.push(`${titre} : ${m}`), f = fiches[titre];
    if (adresses.has(slug(titre))) faux('adresse déjà prise');
    adresses.add(slug(titre));
    if (!groupes[groupe]) faux(`groupe ${groupe}`);
    if (!/^\d{4}-\d{2}(-\d{2})?$/.test(date) || !['S', 'C', 'T', 'W'].includes(format)) faux('date ou format');
    if (!lieux[titre]?.length) faux('pas de lieux');
    /* marvel.com place les séries Netflix et les cinq « One-Shots » ; il ne place pas les autres */
    if ((groupes[groupe]?.[1] === 'Netflix' || groupe === 'os') && !histoire.includes(titre)) faux('absent de la chronologie du MCU');
    const univers = f?.[5] || '199999';
    if (!verses.has(univers)) faux(`univers ${univers} sans fiche`);
    if (lieux[titre]?.some(([u]) => u !== univers)) faux('lieux dans un autre univers que l’œuvre');
    if (!textes.serie[slug(titre)]) faux('pas de récit dans fiches.json');
    if (!f) { faux('pas de fiche dans FILMS'); continue; }
    if (f[3].length > 16) faux(`${f[3].length} personnages dans le diagramme`);
    for (const n of [...f[3], ...(f[7] || [])]) if (!noms.has(n)) faux(`${n} sans fiche`);
    for (const r of f[4].split(' ').filter(Boolean)) {
      const m = r.match(/^(\d+)-(\d+)[AEFLM]$/);
      if (!m || +m[1] >= f[3].length || +m[2] >= f[3].length) faux(`relation ${r}`);
    }
  }
  assert.deepEqual(tele.map(t => t[1]), tele.map(t => t[1]).sort(), 'TELE suit les dates');
  assert.deepEqual(Object.keys(groupes).filter(k => !textes.franchise[k] || ![...tele, ...anim].some(t => t[3] === k)), []);
  const parFormat = f => tele.filter(t => t[2] === f).length;
  assert.deepEqual(['S', 'C', 'T', 'W'].map(parFormat), [45, 13, 12, 1]);
  /* Le jour n'est omis que lorsqu'il n'est pas établi */
  assert.deepEqual(tele.filter(t => t[1].length === 7).map(t => t[0]), ['Spidey Super Stories']);
  assert.deepEqual(erreurs, []);
});

test('une image tirée d’une série n’est pas annoncée comme venant d’un film', () => {
  const serie = /Agents_of_S\.H\.I\.E\.L\.D|Inhumans|TV_series/;
  assert.deepEqual(persos.filter(c => [[c.il, c.i], ...(c.v || [])].some(([l, u]) => l?.startsWith('Film') && serie.test(u || ''))).map(c => c.n), []);
});

test('aucune image de personnage ne vient d’un jeu vidéo', () => {
  assert.deepEqual(persos.filter(c => [c.i, ...(c.v || []).map(([, u]) => u)].some(u => /video_game/i.test(decodeURIComponent(u || '')))).map(c => c.n), []);
});

test('aucune première apparition n’est laissée « à vérifier »', () => {
  assert.deepEqual(persos.filter(c => /à vérifier/i.test(c.a)).map(c => c.n), []);
});

test('un lien partagé a une image et un texte d’aperçu', () => {
  const og = n => html.match(new RegExp(`<meta property="og:${n}" content="([^"]+)">`))?.[1];
  assert.ok(og('title') && og('description'));
  const base = 'https://phivid.github.io/univers-marvel/';
  assert.ok(og('image').startsWith(base), 'l’adresse de l’image doit être complète');
  const image = readFileSync(join(RACINE, og('image').slice(base.length)));
  assert.equal(image.readUInt16BE(0), 0xffd8);
  assert.ok(image.length < 300_000, 'au-delà, des messageries n’affichent pas l’image');
});

test('la description de la page annonce le bon nombre de personnages', () => {
  const annonce = html.match(/name="claude:search"[^>]*?(\d+) fiches personnages/)?.[1];
  assert.equal(Number(annonce), persos.length);
});

test('la politique de sécurité reste stricte', () => {
  assert.deepEqual(directive('default-src'), ["'self'"]);
  assert.deepEqual(directive('script-src'), ["'self'"]);
  assert.deepEqual(directive('object-src'), ["'none'"]);
});

test('aucun script en ligne, gestionnaire en attribut ni ressource tierce', () => {
  for (const balise of html.match(/<script\b[^>]*>/g) || []) assert.match(balise, /\ssrc="(?!https?:|\/\/)[^"]+"/, balise);
  /* L'adresse canonique n'est pas chargée : c'est la seule adresse complète admise */
  for (const balise of (html.match(/<link\b[^>]*>/g) || []).filter(b => b !== '<link rel="canonical" href="https://phivid.github.io/univers-marvel/">')) assert.doesNotMatch(balise, /href="(https?:|\/\/)/, balise);
  assert.doesNotMatch(html, /<[a-z][^<>]*\son[a-z]+\s*=/i);
  for (const f of scripts) assert.doesNotMatch(lire(f), /\son(click|load|error|input|change|submit|key\w+|mouse\w+|focus|blur)=\\?["']/, f);
});

test('les scripts de l’application sont demandés ensemble, dès l’en-tête', () => {
  /* nav.js, minuscule, est appelé dès le haut de la page */
  const charges = [...html.matchAll(/<script\b[^>]*\ssrc="([^"]+)"/g)].map(m => m[1]).filter(f => f !== 'nav.js');
  const annonces = [...html.slice(0, html.indexOf('</head>')).matchAll(/<link rel="preload" as="script" href="([^"]+)">/g)].map(m => m[1]);
  assert.deepEqual(annonces, charges);
});

test('la liste hors-ligne de sw.js contient tout ce que l’application charge', () => {
  const liste = [...lire('sw.js').match(/const FILES=\[([\s\S]*?)\];/)[1].matchAll(/'([^']+)'/g)].map(m => m[1]);
  const besoins = new Set(['index.html']);
  const ajouter = (ref, base = '') => { if (ref && !/^(https?:|data:|#)/.test(ref)) besoins.add(posix.join(base, ref)); };
  for (const [, ref] of html.matchAll(/<script\b[^>]*\ssrc="([^"]+)"/g)) ajouter(ref);
  for (const [, ref] of html.matchAll(/<link\b[^>]*\shref="([^"]+)"/g)) ajouter(ref);
  for (const [, ref] of lire('fonts/fonts.css').matchAll(/url\(['"]?([^'")]+)/g)) ajouter(ref, 'fonts');
  for (const f of scripts.filter(f => f !== 'sw.js')) for (const [, ref] of lire(f).matchAll(/(?:fetch|getJSON)\('([^']+)'/g)) ajouter(ref);
  for (const icone of json('manifest.webmanifest').icons) ajouter(icone.src);
  assert.deepEqual([...besoins].filter(f => !liste.includes(f)), [], 'fichiers chargés mais absents de FILES');
  assert.deepEqual(liste.filter(f => f !== './' && !existsSync(join(RACINE, f))), [], 'fichiers de FILES introuvables');
});

test('les raccourcis et les captures du manifeste existent aux tailles annoncées', () => {
  const manifeste = json('manifest.webmanifest');
  /* Largeur et hauteur lues dans le fichier : en-tête PNG, ou segment « début d'image » d'un JPEG */
  const taille = f => {
    const o = readFileSync(join(RACINE, f));
    if (o.readUInt32BE(0) === 0x89504e47) return `${o.readUInt32BE(16)}x${o.readUInt32BE(20)}`;
    for (let i = 2; i < o.length; i += 2 + o.readUInt16BE(i + 2))
      if (o[i + 1] >= 0xc0 && o[i + 1] <= 0xc2) return `${o.readUInt16BE(i + 7)}x${o.readUInt16BE(i + 5)}`;
  };
  assert.equal(manifeste.shortcuts.length, 3);
  const images = [...manifeste.shortcuts.flatMap(r => r.icons), ...manifeste.screenshots];
  for (const i of images) assert.equal(taille(i.src), i.sizes, i.src);
  for (const forme of ['narrow', 'wide']) assert.ok(manifeste.screenshots.some(c => c.form_factor === forme), forme);
});

test('d3 est la version 7.8.5 non modifiée', () => {
  const empreinte = createHash('sha512').update(readFileSync(join(RACINE, 'vendor/d3.min.js'))).digest('base64');
  assert.equal(empreinte, 'M7nHCiNUOwFt6Us3r8alutZLm9qMt4s9951uo8jqO4UwJ1hziseL6O3ndFyigx6+LREfZqnhHxYjKRJ8ZQ69DQ==');
});

test('« À l’écran » : le studio d’un film d’animation est reconnu, sinon le lien n’est pas créé', () => {
  const app = lire('app.js');
  const hors = new Function('return ' + app.match(/\nconst HORS=(\[[\s\S]*?\]);\n/)[1])();
  const studios = new RegExp(app.match(/\/\^ \\\((\(Sony[^)]*\))\//)[1]);
  const oublies = persos.filter(c => hors.some(([t, , format]) => format === 'A' && c.m.startsWith(t + ' (') && !studios.test(c.m.slice(t.length + 2).split(',')[0])));
  assert.deepEqual(oublies.map(c => `${c.n} : ${c.m}`), []);
});

test('séries animées : groupe, fiche, univers animé, lieux, distribution et récit', () => {
  const app = lire('app.js');
  const table = nom => new Function('return ' + (app.match(new RegExp(`\\nconst ${nom}=([\\[{][\\s\\S]*?[\\]}]);\\n`))?.[1] ?? assert.fail(`table ${nom} introuvable`)))();
  const fiches = table('FILMS'), lieux = table('FPL'), groupes = table('TGR'), anim = table('ANIM'), textes = json('fiches.json');
  const verses = new Map(table('VERSES').map(v => [v.id, v])), noms = new Set(persos.map(c => c.n)), erreurs = [];
  const adresses = new Set([...table('MCU'), ...table('HORS'), ...table('TELE')].map(m => slug(m[0])));
  for (const [titre, date, format, groupe] of anim) {
    const faux = m => erreurs.push(`${titre} : ${m}`), f = fiches[titre];
    if (adresses.has(slug(titre))) faux('adresse déjà prise');
    adresses.add(slug(titre));
    if (!groupes[groupe]) faux(`groupe ${groupe}`);
    if (!/^\d{4}(-\d{2}(-\d{2})?)?$/.test(date) || !['A', 'C', 'M', 'W', 'X'].includes(format)) faux('date ou format');
    if (!textes.serie[slug(titre)]) faux('pas de récit dans fiches.json');
    if (!f) { faux('pas de fiche dans FILMS'); continue; }
    /* Chaque série animée est dans un univers d'animation, qui a sa fiche détaillée */
    if (verses.get(f[5])?.k !== 'a') faux(`univers ${f[5]}`);
    if (!textes.verse[f[5]]) faux('univers sans texte');
    if (!lieux[titre]?.length || lieux[titre].some(([u]) => u !== f[5])) faux('lieux');
    if (f[3].length > 16) faux(`${f[3].length} personnages dans le diagramme`);
    for (const n of [...f[3], ...(f[7] || [])]) if (!noms.has(n)) faux(`${n} sans fiche`);
    for (const r of f[4].split(' ').filter(Boolean)) {
      const m = r.match(/^(\d+)-(\d+)[AEFLM]$/);
      if (!m || +m[1] >= f[3].length || +m[2] >= f[3].length) faux(`relation ${r}`);
    }
  }
  assert.deepEqual(anim.map(t => t[1]), anim.map(t => t[1]).sort(), 'ANIM suit les dates');
  assert.equal(anim.length, 174);
  assert.equal(anim.filter(t => t[2] === 'M').length, 25);
  /* Deux œuvres dont seule l'année est connue */
  assert.deepEqual(anim.filter(t => t[1].length === 4).map(t => t[0]), ['The Secret Adventures of Captain America', 'Iron Man Advertorial']);
  /* Deux productions LEGO dont le jour de sortie n'est pas établi */
  assert.deepEqual(anim.filter(t => t[1].length === 7).map(t => t[0]),
    ['LEGO Marvel Super Heroes: Guardians of the Galaxy – The Thanos Threat', 'LEGO Marvel Spider-Man: Vexed by Venom']);
  /* La date d'une série japonaise n'est pas celle des États-Unis : la fiche dit « Japon » */
  const pays = table('PAYS'), japonaises = anim.filter(([, , , g]) => /^(Animax|TV Tokyo|Dlife)$/.test(groupes[g][1]));
  assert.equal(japonaises.length, 7);
  assert.deepEqual(japonaises.filter(([t]) => pays[t] !== 'Japon').map(([t]) => t), []);
  assert.deepEqual(erreurs, []);
});

test('les films du MCU sortis, les séries du MCU et « Spider-Noir » ont leur récit avec révélations', () => {
  const app = lire('app.js'), textes = json('fiches.json');
  const mcu = new Function('return ' + app.match(/\nconst MCU=(\[[\s\S]*?\]);\n/)[1])();
  const recit = m => textes[m[2] === 'F' ? 'film' : 'serie'][slug(m[0])]?.txt?.length;
  /* Date fixe : un film à venir n'a pas de récit. La repousser à chaque sortie. */
  assert.equal(mcu.filter(m => m[2] === 'F' && m[1] < '2027').length, 39);
  assert.deepEqual(mcu.filter(m => (m[2] !== 'F' || m[1] < '2027') && !recit(m)).map(m => m[0]), []);
  assert.ok(textes.serie['spider-noir']?.txt.length, 'Spider-Noir');
  /* Une série raconte toute sa saison, fin comprise : quelques phrases n'y suffisent pas */
  const courts = mcu.filter(m => m[2] !== 'F' && textes.serie[slug(m[0])].txt.join('').length < 500).map(m => m[0]);
  assert.deepEqual(courts, [], 'récits trop courts');
  assert.deepEqual(mcu.filter(m => m[2] === 'F' && m[1] < '2027' && textes.film[slug(m[0])].txt.join('').length < 1500).map(m => m[0]), [], 'récits de films du MCU trop courts');
  /* Toutes les séries en prises de vues réelles hors Disney+, de « Spidey Super Stories » à « Spider-Noir » */
  const tele = new Function('return ' + app.match(/\nconst TELE=(\[[\s\S]*?\]);\n/)[1])();
  const saisons = tele.filter(m => m[2] === 'S'), telefilms = tele.filter(m => m[2] === 'T');
  assert.ok(saisons.length >= 45);
  assert.ok(telefilms.length >= 12);
  assert.deepEqual(telefilms.filter(m => textes.serie[slug(m[0])].txt.join('').length < 700).map(m => m[0]), [], 'récits de téléfilms trop courts');
  assert.deepEqual(saisons.filter(m => textes.serie[slug(m[0])].txt.join('').length < 1000).map(m => m[0]), [], 'récits de saisons trop courts');
  /* Toutes les séries animées depuis 1989, sans exception */
  const anim = new Function('return ' + app.match(/\nconst ANIM=(\[[\s\S]*?\]);\n/)[1])().filter(m => m[2] === 'A' && m[1] >= '1989');
  assert.ok(anim.length >= 74);
  assert.deepEqual(anim.filter(m => textes.serie[slug(m[0])].txt.join('').length < 1000).map(m => m[0]), [], 'récits de séries animées trop courts');
  /* Tous les films hors MCU sortis, animation comprise, sans exception */
  const hors = new Function('return ' + app.match(/\nconst HORS=(\[[\s\S]*?\n?\]);\n/)[1])().filter(m => m[1] < '2027');
  assert.equal(hors.length, 62);
  assert.deepEqual(hors.filter(m => textes.film[slug(m[0])].txt.join('').length < 1500).map(m => m[0]), [], 'récits de films trop courts');
  /* Toutes les sagas des comics, fin comprise */
  const sagas = Object.entries(textes.saga);
  assert.equal(sagas.length, 39);
  assert.deepEqual(sagas.filter(([, s]) => s.txt.join('').length < 1000).map(([k]) => k), [], 'récits de sagas trop courts');
  /* Toutes les équipes et organisations */
  const equipes = Object.entries(textes.team);
  assert.ok(equipes.length >= 32);
  assert.deepEqual(equipes.filter(([, s]) => s.txt.join('').length < 1000).map(([k]) => k), [], "histoires d'équipes trop courtes");
  /* Tous les univers ont leur histoire entière, ceux des séries animées compris */
  const univers = new Function('return ' + app.match(/\nconst VERSES=(\[[\s\S]*?\n?\]);\n/)[1])();
  assert.ok(univers.length >= 121);
  assert.deepEqual(univers.filter(v => !textes.verse[v.id]?.txt?.length).map(v => v.id), [], 'univers sans texte');
  assert.deepEqual(univers.filter(v => textes.verse[v.id].txt.join('').length < 700).map(v => v.id), [], "histoires d'univers trop courtes");
  const connus = new Set(persos.map(c => c.n));
  assert.deepEqual(sagas.flatMap(([k, s]) => (s.pers || []).filter(n => !connus.has(n)).map(n => `${k} : ${n}`)), [], 'personnages de sagas sans fiche');
  /* Œuvres courtes : celles dont les sources racontent toute l'histoire ; les deux vidéos restantes n'ont pas d'intrigue */
  const courtes = [...new Function('return ' + app.match(/\nconst TELE=(\[[\s\S]*?\]);\n/)[1])().filter(m => 'CW'.includes(m[2])), ...new Function('return ' + app.match(/\nconst ANIM=(\[[\s\S]*?\]);\n/)[1])().filter(m => ['mka', 'bp10', 'phineas'].includes(m[3]))]
    .filter(m => !["Teachers' Travel Tips", 'Deadpool and Korg React'].includes(m[0]));
  assert.equal(courtes.length, 28);
  assert.deepEqual(courtes.filter(m => textes.serie[slug(m[0])].txt.join('').length < 500).map(m => m[0]), [], "récits d'œuvres courtes trop courts");
  /* Courts, spéciaux, webséries et motion comics animés : sont plus brefs ceux qui n'ont pas d'intrigue, ou dont aucune source ne raconte les épisodes */
  const courtsAnimes = new Function('return ' + app.match(/\nconst ANIM=(\[[\s\S]*?\]);\n/)[1])().filter(m => m[2] !== 'A');
  assert.ok(courtsAnimes.length >= 87);
  assert.deepEqual(courtsAnimes.filter(m => textes.serie[slug(m[0])].txt.join('').length < 500).map(m => m[0]),
    ['What The--?!', 'Spider-Ham: Caught in a Ham', 'Baymax & Mochi', 'Venom Files', 'Groot Suits Up as the Avengers!', "Marvel's Infinity Games", 'Fantastic Four: Adventures with H.E.R.B.I.E.'],
    'récits de courts animés trop courts');
  /* « Le Scarabée » est Cyrus Maldor, du serial de 1944, pas Beetle (Abner Jenkins), l'adversaire de Spider-Man */
  const scarabee = Object.entries(new Function('return ' + app.match(/\nconst FILMS=(\{[\s\S]*?\n\});/)[1])())
    .filter(([, f]) => [...f[3], ...(f[7] || [])].includes('Le Scarabée')).map(([t]) => t);
  assert.deepEqual(scarabee, ['Captain America (serial, 1944)']);
  /* Un seul découpage en saisons pour X-Men (1992), celui de la production : 76 épisodes en tout */
  const episodes = [1, 2, 3, 4, 5].map(n => parseInt(textes.serie['x-men-1992-saison-' + n].inf.find(i => i[0] === 'Épisodes')[1], 10));
  assert.deepEqual(episodes, [13, 13, 19, 21, 10]);
  /* X-Men : Evolution suit l'ordre de diffusion : X-23 n'arrive qu'en saison 4, dans le texte comme dans la distribution */
  const evo = [1, 2, 3, 4].map(n => textes.serie['x-men-evolution-saison-' + n]);
  assert.deepEqual(evo.map(s => parseInt(s.inf.find(i => i[0] === 'Épisodes')[1], 10)), [13, 17, 9, 13]);
  const films = new Function('return ' + app.match(/\nconst FILMS=(\{[\s\S]*?\n\});\n/)[1])();
  /* Dans un diagramme des relations, chaque personnage a au moins un lien ; les autres vont dans « Aussi à l'écran » */
  const isoles = Object.entries(films).filter(([, f]) => f[3].length > 1).flatMap(([t, f]) => {
    const lies = new Set((f[4] || '').split(' ').flatMap(r => (r.match(/^(\d+)-(\d+)[A-Z]$/) || []).slice(1).map(Number)));
    return f[3].filter((n, i) => !lies.has(i)).map(n => `${t} : ${n}`);
  });
  assert.deepEqual(isoles, [], 'personnages sans lien dans leur diagramme');
  const x23 = n => JSON.stringify([evo[n - 1], films['X-Men : Evolution, saison ' + n]]).includes('X-23');
  assert.deepEqual([x23(3), x23(4)], [false, true]);
  assert.doesNotMatch(app + lire('chars.json'), /détails volontairement limités/);
});

test('noms : français en principal, original entre parenthèses quand il diffère', () => {
  const cle = s => slug(s.replace(/ \([^()]*\)$/, '').replace(/^(le |la |les |l'|the )/i, ''));
  for (const c of persos) {
    for (const k of ['fr', 'vo']) if (k in c) assert.ok(typeof c[k] === 'string' && c[k].trim(), `${c.n} : ${k}`);
    if (c.fr) assert.notEqual(c.fr, c.n, c.n);
    /* Un original identique au français (à l'accent ou à l'article près) ne se répète pas */
    if (c.vo) assert.notEqual(cle(c.vo), cle(c.fr || c.n), `${c.n} : ${c.vo}`);
  }
  const de = n => persos.find(c => c.n === n);
  assert.deepEqual([de('Black Widow').fr, de('Black Widow').vo], ['La Veuve noire', 'Black Widow']);
  assert.deepEqual([de('Tornade').fr, de('Tornade').vo], [undefined, 'Storm']);
  assert.deepEqual([de('Thor').fr, de('Thor').vo], [undefined, undefined]);
  /* Deux fiches du même nom affiché seraient le même personnage en double */
  const affiches = persos.map(c => `${c.fr || c.n}|${c.vo || ''}`);
  assert.deepEqual(affiches.filter((n, i) => affiches.indexOf(n) !== i), []);
  /* Chaque lieu doté d'un nom original existe sous ce nom dans l'application */
  const code = lire('app.js'), lieux = [...code.match(/\nconst VOL=\{([\s\S]*?)\};\n/)[1].matchAll(/"([^"]+)":"/g)].map(m => m[1]);
  assert.ok(lieux.includes('Latvérie') && lieux.length > 30);
  const reste = code.replace(/\nconst VOL=\{[\s\S]*?\};\n/, '\n');
  for (const n of lieux) assert.ok(reste.includes(n) || reste.includes(n.replaceAll("'", "\\'")), n);
});

test('lieux vus à l’écran : chacun a son histoire, en deux paragraphes au moins', () => {
  const app = lire('app.js'), textes = json('fiches.json').lieu;
  const table = nom => new Function('return ' + (app.match(new RegExp(`\\nconst ${nom}=([\\[{][\\s\\S]*?[\\]}]);\\n`))?.[1] ?? assert.fail(`table ${nom} introuvable`)))();
  /* Même liste que LIEUX (app.js) : les lieux de FPL hors royaumes, espace, Terre et dimensions, qui ont leurs propres sections */
  const ailleurs = new Set(['REALMS', 'SPACE', 'EARTH', 'DIMS'].flatMap(t => table(t).map(x => x[0])));
  const lieux = new Set(Object.values(table('FPL')).flatMap(l => l.flatMap(([, g]) => Object.values(g).flatMap(v => v.split(';')))).filter(n => !ailleurs.has(n)));
  assert.ok(lieux.size > 200, 'liste des lieux introuvable');
  assert.deepEqual([...lieux].filter(n => (textes[slug(n)]?.txt?.length ?? 0) < 2 || textes[slug(n)].txt.join('').length < 500), [], 'récits de lieux trop courts');
  assert.match(app, /rich\(XD\.lieu\?\.\[k\],'Son histoire \(avec révélations\)'\)/);
});

test('espèces, royaumes, dimensions et lieux de l’espace ou de la Terre : chacun a son histoire, en deux paragraphes au moins', () => {
  const textes = json('fiches.json');
  for (const section of ['species', 'realm', 'dim', 'space', 'earth'])
    assert.deepEqual(Object.entries(textes[section]).filter(([, d]) => (d.txt?.length ?? 0) < 2 || d.txt.join('').length < 500).map(([k]) => `${section}/${k}`), [], 'textes trop courts');
  assert.match(lire('app.js'), /rich\(d,t==='species'\?'Histoire et particularités \(avec révélations\)':'Son histoire \(avec révélations\)'\)/);
});

test('« Ça chauffe » : camps, combats et références de chaque affrontement', () => {
  const bloc = lire('app.js').match(/const CONFL=(\[[\s\S]*?\n?\]);\n\n/)[1];
  const table = JSON.parse(bloc), recits = json('fiches.json').conflit, noms = new Set(persos.map(c => c.n)), defauts = [];
  const sagas = json('fiches.json').saga, app = lire('app.js');
  assert.deepEqual(table.map(x => x[0]).sort(), Object.keys(recits).sort());
  assert.deepEqual(table.map(x => x[1]), table.map(x => x[1]).sort((a, b) => a - b), 'ordre chronologique');
  for (const [cle, , , genre, echelle, ou, ref, resume, lien, camps] of table) {
    const faux = m => defauts.push(`${cle} : ${m}`), tous = camps.flatMap(c => c[1]), d = recits[cle];
    if (cle !== slug(cle)) faux('clé');
    if (!'GHDR'.includes(genre) || !echelle || !ou || !ref || !resume) faux('champ vide');
    if (camps.length < 2 || camps.length > 3 || camps.slice(0, 2).some(c => c[1].length > 9) || camps[2]?.[1].length > 3) faux('camps trop grands pour le diagramme');
    if (new Set(tous).size !== tous.length) faux('personnage dans deux camps');
    tous.filter(p => !noms.has(p)).forEach(p => faux(`${p} n’a pas de fiche`));
    if (lien && !sagas[lien] && !app.includes(`["${lien}",`)) faux(`lien inconnu ${lien}`);
    for (const k of ['decl', 'enj', 'tour', 'fin']) if (!d[k]) faux(`${k} manque`);
    if (!d.due.length || !d.cons.length) faux('combats ou conséquences manquants');
    for (const [a, b, texte, issue] of d.due) {
      [...a.split('+'), ...b.split('+')].filter(p => !tous.includes(p)).forEach(p => faux(`${p} se bat sans être dans un camp`));
      if (!texte || typeof issue !== 'string') faux(`combat ${a} / ${b} incomplet`);
    }
    (d.pas || []).filter(([p]) => !tous.includes(p)).forEach(([p]) => faux(`${p} change de camp sans en avoir`));
  }
  assert.deepEqual(defauts, []);
});

test('relations : aucune fiche ne cite son propre personnage', () => {
  // la fiche de Joseph Manfredi racontait l'histoire de son père et le citait, lui, comme fils
  const defauts = [];
  for (const [nom, b] of Object.entries(JSON.parse(lire('bios.json')))) {
    for (const k of ['fam', 'all', 'enn']) for (const l of b[k] || []) if (!persos.some(c => c.n === l) && l.replace(/ \([^()]*\)$/, '') === nom) defauts.push(`${nom} (${k}) : ${l}`);
  }
  assert.deepEqual(defauts, []);
});

test('le journal des vérifications reste hors des consignes', () => {
  assert.doesNotMatch(lire('AGENTS.md'), /^- (Vérifié|Relecture)[^\n]*\b20\d\d\b/m, 'une vérification s’ajoute à VERIFICATIONS.md');
  assert.match(lire('AGENTS.md'), /VERIFICATIONS\.md/);
  assert.match(lire('VERIFICATIONS.md'), /^- Vérifié/m);
});

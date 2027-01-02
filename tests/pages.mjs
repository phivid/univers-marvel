/* Fabrique le site publié : l'application, et à côté une vraie page HTML par fiche, lisible sans JavaScript.
   Ce qui suit un « # » n'est lu ni par les moteurs de recherche ni par les messageries : sans ces pages, le site n'en a qu'une.
   Le contenu est pris dans les fiches de l'application, ouvertes une à une dans Chromium : rien n'est écrit deux fois.
   Usage : node pages.mjs <dossier de sortie, vide ou absent> */
import {cp, mkdir, readdir, writeFile} from 'node:fs/promises';
import {join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright-core';
import {RACINE, json, lire, servir} from './outils.mjs';

export const ADRESSE = 'https://phivid.github.io/univers-marvel/';
/* Seul ce qui sert à l'application est publié : ni les tests, ni les consignes, ni le journal */
const PUBLIES = ['index.html', 'app.js', 'diagrammes.js', 'fiches.css', 'install.js', 'nav.js', 'ouvrir.js', 'pages.js', 'recherche.js', 'sw.js', 'timeline.js',
  'bios.json', 'chars.json', 'fiches.json', 'land.json', 'manifest.webmanifest', 'captures', 'fonts', 'icons', 'vendor',
  /* Preuve de propriété demandée par la Search Console de Google : à garder telle quelle */
  'googlef3a3e75edd920688.html'];
/* Nom de chaque section, et ce que le titre d'une page ajoute à son nom */
const NOMS = {personnages: ['Personnages', 'biographie, pouvoirs et films'], 'films-et-series': ['Films et séries', 'synopsis, personnages et chronologie'],
  equipes: ['Équipes', 'équipe Marvel'], royaumes: ['Royaumes', 'royaume Marvel'], espace: ['Planètes et lieux de l’espace', 'lieu de l’espace Marvel'],
  terre: ['Lieux de la Terre', 'lieu de l’univers Marvel'], dimensions: ['Dimensions', 'dimension Marvel'], lieux: ['Lieux vus à l’écran', 'dans les films et séries Marvel'],
  univers: ['Univers du multivers', 'univers du multivers Marvel'], sagas: ['Sagas des comics', 'saga des comics Marvel'], affrontements: ['Affrontements', 'affrontement Marvel'],
  dates: ['Grandes dates', 'histoire de Marvel'], gemmes: ['Gemmes de l’infini', 'pouvoirs et histoire'], especes: ['Espèces et peuples', 'espèce Marvel'],
  cosmologie: ['Cosmologie', 'cosmologie Marvel'], epoques: ['Époques des comics', 'époque des comics Marvel'], phases: ['Phases du MCU', 'films et séries du MCU'],
  franchises: ['Séries de films et de télévision', 'films et séries Marvel']};
const DROITS = 'Marvel, ses personnages et ses titres sont des marques de Marvel Characters, Inc. et de The Walt Disney Company. Site documentaire non officiel, sans lien avec Marvel. Images © Marvel et les studios concernés, affichées depuis Marvel.com, Wikipédia ou la Marvel Database.';

const esc = s => s.replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[c]);
const court = (t, n) => t.length <= n ? t : t.slice(0, n - 1).replace(/[\s,;:.]+\S*$/, '') + '…';

/* La politique de sécurité est celle de l'application */
const politique = html => html.match(/<meta http-equiv="Content-Security-Policy"[^>]*>/)[0];

function page({csp, chemin, titre, resume, corps, appli, image, base = '../../', fil = [], indexable = true}) {
  const url = ADRESSE + chemin, img = ADRESSE + (image || 'icons/partage.jpg');
  const miettes = fil.length ? `<script type="application/ld+json">${JSON.stringify({'@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: fil.map(([nom, ou], i) => ({'@type': 'ListItem', position: i + 1, name: nom, item: ADRESSE + ou}))}).replace(/</g, '\\u003c')}</script>\n` : '';
  return `<!DOCTYPE html>
<html lang="fr"${appli ? ` data-appli="${base}${esc(appli)}"` : ''}>
<head>
<meta charset="utf-8">
${csp}
<meta name="referrer" content="no-referrer">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titre)}</title>
<meta name="description" content="${esc(resume)}">
${indexable ? `<link rel="canonical" href="${url}">
<meta property="og:type" content="article">
<meta property="og:locale" content="fr_FR">
<meta property="og:site_name" content="Univers Marvel">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(titre.replace(/ – Univers Marvel$/, ''))}">
<meta property="og:description" content="${esc(resume)}">
<meta property="og:image" content="${img}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(titre)}">
<meta name="twitter:card" content="summary_large_image">
` : '<meta name="robots" content="noindex">\n'}<meta name="theme-color" content="#e62429">
${appli ? `<script src="${base}ouvrir.js"></script>\n` : ''}<link rel="icon" type="image/png" sizes="32x32" href="${base}icons/icon-32.png">
<link rel="stylesheet" href="${base}fonts/fonts.css">
<link rel="stylesheet" href="${base}fiches.css">
${miettes}</head>
<body>
<a class="saut" href="#contenu">Aller au contenu</a>
<header><nav class="barre" aria-label="Fil d’Ariane"><a href="${base}">Univers Marvel</a>${fil.slice(1, -1).map(([n, ou]) => ` <span aria-hidden="true">›</span> <a href="${base}${ou}">${esc(n)}</a>`).join('')}</nav></header>
<main id="contenu">
${corps}
</main>
<footer><p><a href="${base}plan/">Toutes les fiches</a></p><p>${DROITS}</p></footer>
</body>
</html>
`;
}

/* Dans la page : ouvre chaque fiche et en tire un contenu qui se lit sans l'application */
async function extraire({fiches, toutes, combats, francais}) {
  const propre = t => t.replace(/\s+/g, ' ').trim(), sortie = [];
  const texte = el => { if (!el) return ''; const k = el.cloneNode(true); k.querySelectorAll('button').forEach(b => b.remove()); return propre(k.textContent); };
  const cv = document.createElement('canvas'), x = cv.getContext('2d');
  cv.width = 1200; cv.height = 630;
  await Promise.all(['90px Anton', '36px "Source Sans 3"', '700 36px "Source Sans 3"'].map(f => document.fonts.load(f, 'Aé’…')));
  /* Image d'aperçu : une composition du site, sans image de Marvel */
  const apercu = async (titre, sous, fond) => {
    const lignes = (t, max) => { const L = []; let l = ''; for (const m of t.split(' ')) { const e = l ? l + ' ' + m : m; if (l && x.measureText(e).width > max) { L.push(l); l = m; } else l = e; } L.push(l); return L; };
    x.fillStyle = '#111114'; x.fillRect(0, 0, 1200, 630);
    x.fillStyle = fond; x.beginPath(); x.moveTo(0, 0); x.lineTo(1200, 0); x.lineTo(1200, 90); x.lineTo(0, 250); x.fill();
    x.fillStyle = 'rgba(0,0,0,.2)';
    for (let j = 0; j < 10; j++) for (let i = 0; i <= 46; i++) { x.beginPath(); x.arc(i * 26 + (j % 2) * 13, j * 26, 1 + j * .8, 0, 7); x.fill(); }
    let t = 120, T;
    do { x.font = t + 'px Anton'; T = lignes(titre.toUpperCase(), 1080); t -= 6; } while ((T.length > 2 || T.some(l => x.measureText(l).width > 1080)) && t > 44);
    t += 6; T = T.slice(0, 3);
    let y = 450 - (T.length - 1) * t * 1.18;
    x.fillStyle = '#e62429'; x.fillRect(60, y - t * 1.18 - 26, 130, 12);
    x.fillStyle = '#fff'; for (const l of T) { x.fillText(l, 60, y); y += t * 1.18; }
    x.font = '700 36px "Source Sans 3"'; x.fillStyle = '#ff8a8d';
    const S = lignes(sous, 1080); x.fillText(S[0] + (S[1] ? '…' : ''), 60, 512);
    x.fillStyle = '#e62429'; x.fillRect(0, 550, 1200, 80); x.fillStyle = '#fff'; x.font = '40px Anton'; x.fillText('UNIVERS MARVEL', 60, 606);
    x.font = '28px "Source Sans 3"'; x.textAlign = 'right'; x.fillText('Encyclopédie non officielle, en français', 1140, 602); x.textAlign = 'left';
    return cv.toDataURL('image/jpeg', .75).split(',')[1];
  };
  for (const h of fiches) {
    history.replaceState(null, '', h);
    dispatchEvent(new HashChangeEvent('hashchange'));
    const d = document.querySelector('dialog[open]');
    if (!d) throw new Error(h + ' : la fiche ne s’ouvre pas');
    const tete = d.querySelector('.mh'), titre = propre(tete.querySelector('h3').textContent), s = texte(tete.querySelector('h3 + span')), sous = s === titre ? '' : s;
    const fond = getComputedStyle(tete).backgroundColor, m = d.querySelector('.mb').cloneNode(true);
    m.querySelector('.partage')?.remove();
    /* Résumé sans révélations : la biographie, le synopsis ou la présentation */
    const apres = t => [...m.querySelectorAll('h4')].find(e => e.textContent.trim().startsWith(t))?.nextElementSibling;
    let p = h.startsWith('#p-') ? apres('Biographie') : h.startsWith('#f-') ? apres('Synopsis') : m.querySelector('p:not(.small,.links)'), resume = '';
    while (p?.matches('p:not(.small,.links)') && resume.length < 90) { resume = propre(resume + ' ' + texte(p)); if (h.startsWith('#f-')) break; p = p.nextElementSibling; }
    /* Les diagrammes demandent l'application : à leur place, un lien qui y ouvre la fiche */
    const versAppli = () => { const p = document.createElement('p'), a = p.appendChild(document.createElement('a')); a.className = 'voir'; a.setAttribute('href', '../../' + h); a.textContent = 'Voir le diagramme dans l’application'; return p; };
    /* Un trou noir donne sa note, un diagramme son équivalent en texte */
    m.querySelectorAll('.bhb').forEach(b => { const n = document.createElement('span'); n.className = 'note'; n.textContent = `(À savoir : ${b.dataset.note})`; b.replaceWith(n); });
    const cfz = m.querySelector('.cfz');
    if (cfz) {
      const u = document.createElement('ul');
      for (const [a, b, t, issue] of combats[h.slice(11)]) {
        const li = u.appendChild(document.createElement('li')), noms = v => v.split('+').map(n => francais[n.trim()] || n.trim()).join(' et '), g = li.appendChild(document.createElement('b'));
        g.textContent = `${noms(a)} contre ${noms(b)}`;
        const fin = {a: `Avantage : ${noms(a)}.`, b: `Avantage : ${noms(b)}.`, n: 'Sans vainqueur.', i: 'Combat interrompu.'}[issue] ?? (issue ? issue + (/[.!?…]$/.test(issue) ? '' : '.') : '');
        li.append(` : ${t} ${fin}`);
      }
      cfz.replaceWith(versAppli(), u);
    }
    /* Un graphique à barres garde ses lignes ; les autres diagrammes ont leur équivalent en texte */
    m.querySelectorAll('.dgb').forEach(e => e.closest('.dg').replaceWith(...e.childNodes));
    m.querySelectorAll('button,.fleg,.fstrip').forEach(e => e.remove());
    m.querySelectorAll('.dg').forEach(e => e.replaceWith(versAppli()));
    m.querySelectorAll('p.small').forEach(e => { if (/^(Touchez un|La flèche va|De sa création|\d+ personnages sur|Ordre de l'histoire|Images ©)/.test(propre(e.textContent))) e.remove(); });
    m.querySelectorAll('details').forEach(e => { e.querySelector('summary')?.remove(); e.replaceWith(...e.childNodes); });
    m.querySelectorAll('table').forEach(e => { const w = document.createElement('div'); w.className = 'tw'; w.tabIndex = 0; w.setAttribute('role', 'region'); w.setAttribute('aria-label', 'Tableau'); e.replaceWith(w); w.append(e); });
    m.querySelectorAll('.scroll,.row,.xchips').forEach(e => { if (!propre(e.textContent) && !e.querySelector('img')) e.remove(); });
    for (const e of [...m.querySelectorAll('h4')].reverse()) { const n = e.nextElementSibling; if (!n || n.matches('h4,h2')) { e.remove(); continue; } const t = document.createElement('h2'); t.append(...e.childNodes); e.replaceWith(t); }
    const v = tete.querySelector('.pt-img img');
    const portrait = v ? `<span class="pt-img"><img src="${v.getAttribute('src').replace(/&/g, '&amp;')}" alt="" referrerpolicy="no-referrer"${v.getAttribute('style') ? ` style="${v.getAttribute('style')}"` : ''}></span>` : '';
    m.querySelectorAll('.pt-img svg').forEach(e => e.remove());
    m.querySelectorAll('[id],[aria-live],[data-pt],[tabindex="-1"]').forEach(e => ['id', 'aria-live', 'data-pt'].forEach(a => e.removeAttribute(a)));
    m.querySelectorAll('a').forEach(a => { const c = a.getAttribute('href'); if (c?.startsWith('#')) { const o = self.umPage(c); a.setAttribute('href', '../../' + (o && toutes.includes(c) ? o : c)); } });
    const annee = h.startsWith('#f-') && m.querySelector('dl dd')?.textContent.match(/\b(?:19|20)\d\d\b/)?.[0];
    sortie.push({h, chemin: self.umPage(h), titre, annee, sous, fond, resume, portrait, html: m.innerHTML.trim(), image: await apercu(titre, sous || 'L’encyclopédie de l’univers Marvel', fond)});
  }
  return sortie;
}

export async function fabriquer(dossier) {
  await mkdir(dossier, {recursive: true});
  if ((await readdir(dossier)).length) throw new Error(`${dossier} n’est pas vide`);
  const site = await servir(), navigateur = await chromium.launch({executablePath: process.env.CHROMIUM || undefined});
  try {
    const contexte = await navigateur.newContext({serviceWorkers: 'block', reducedMotion: 'reduce', colorScheme: 'light'});
    /* Aucune demande ne sort de la machine */
    await contexte.route(u => !u.href.startsWith(site.url) && u.protocol !== 'data:', r => r.abort());
    const combats = Object.fromEntries(Object.entries(json('fiches.json').conflit).map(([k, v]) => [k, v.due]));
    const francais = Object.fromEntries(json('chars.json').filter(c => c.fr).map(c => [c.n, c.fr]));
    const ouvrir = async () => {
      const p = await contexte.newPage();
      await p.addInitScript(() => document.addEventListener('um:index', e => { window.__index = e.detail; }));
      /* Les biographies arrivent en dernier : sans elles, les pages des personnages seraient presque vides */
      await p.addInitScript(() => document.addEventListener('um:bios', e => { window.__textes = e.detail.noms.length; }));
      await p.goto(site.url);
      await p.waitForFunction(() => window.__textes);
      return p;
    };
    const onglets = await Promise.all([ouvrir(), ouvrir(), ouvrir()]);
    const fiches = await onglets[0].evaluate(() => [...new Set(window.__index.map(e => e.href))].filter(h => self.umPage(h)));
    /* Trois onglets se partagent les fiches, par lots */
    const lots = [], pages = [];
    for (let i = 0; i < fiches.length; i += 60) lots.push(i);
    await Promise.all(onglets.map(async o => {
      while (lots.length) { const i = lots.shift(); pages[i / 60] = await o.evaluate(extraire, {fiches: fiches.slice(i, i + 60), toutes: fiches, combats, francais}); }
    }));
    return await ecrire(dossier, pages.flat());
  } finally {
    await navigateur.close();
    await site.arreter();
  }
}

async function ecrire(dossier, pages) {
  const csp = politique(lire('index.html')), chemins = [], sections = new Map(), titres = new Set();
  const poser = async (chemin, contenu) => { await mkdir(join(dossier, chemin), {recursive: true}); await writeFile(join(dossier, chemin, 'index.html'), contenu); chemins.push(chemin); };
  await Promise.all(PUBLIES.map(f => cp(join(RACINE, f), join(dossier, f), {recursive: true})));
  for (const p of pages) {
    const dir = p.chemin.split('/')[0], [section, plus] = NOMS[dir], nom = p.annee && !p.titre.includes(p.annee) ? `${p.titre} (${p.annee})` : p.titre;
    /* Deux fiches d'une même section peuvent porter le même nom : leur sous-titre les départage */
    let titre = `${nom} : ${plus} – Univers Marvel`;
    if (titres.has(titre)) titre = `${nom}, ${p.sous || p.chemin.split('/')[1]} – Univers Marvel`;
    if (titres.has(titre)) throw new Error(`titre en double : ${titre}`);
    titres.add(titre);
    if (!sections.has(dir)) sections.set(dir, []);
    sections.get(dir).push([p.titre, p.chemin, p.sous]);
    const corps = `<div class="titre" style="--c:${p.fond}">${p.portrait}<div><h1>${esc(p.titre)}</h1>${p.sous ? `<p>${esc(p.sous)}</p>` : ''}</div></div>
<p><a class="bouton" href="../../${p.h}">Ouvrir dans l’application</a></p>
${p.html}`;
    await poser(p.chemin, page({csp, chemin: p.chemin, titre, resume: court(p.resume.length >= 60 ? p.resume : `${nom} (${section}) : ${p.resume || plus}`, 158), corps, appli: p.h, image: p.chemin + 'apercu.jpg',
      fil: [['Univers Marvel', ''], [section, dir + '/'], [p.titre, p.chemin]]}));
    await writeFile(join(dossier, p.chemin, 'apercu.jpg'), Buffer.from(p.image, 'base64'));
  }
  const tri = new Intl.Collator('fr', {numeric: true}).compare;
  for (const [dir, L] of sections) {
    const [nom] = NOMS[dir];
    L.sort((a, b) => tri(a[0], b[0]));
    await poser(dir + '/', page({csp, chemin: dir + '/', base: '../', titre: `${nom} : les ${L.length} fiches – Univers Marvel`,
      resume: court(`${nom} de l’univers Marvel : ${L.length} fiches en français, dont ${L.slice(0, 4).map(x => x[0]).join(', ')}.`, 158), fil: [['Univers Marvel', ''], [nom, dir + '/']],
      corps: `<h1>${esc(nom)}</h1>\n<p>${L.length} fiches, par ordre alphabétique.</p>\n<ul class="lettres">${L.map(([t, c, s]) => `<li><a href="../${c}">${esc(t)}</a>${s ? ` <span class="small">${esc(court(s, 60))}</span>` : ''}</li>`).join('')}</ul>`}));
  }
  await poser('plan/', page({csp, chemin: 'plan/', base: '../', titre: 'Toutes les fiches – Univers Marvel', resume: `Les ${pages.length} fiches de l’encyclopédie non officielle de l’univers Marvel, en français : personnages, films, séries, équipes, lieux et sagas.`,
    fil: [['Univers Marvel', ''], ['Toutes les fiches', 'plan/']],
    corps: `<h1>Toutes les fiches</h1>\n<p>${pages.length} fiches, classées par sujet. <a href="../">Ouvrir l’application</a></p>\n<ul class="liste">${[...sections].map(([d, L]) => `<li><a class="chip" href="../${d}/">${esc(NOMS[d][0])} <span class="small">${L.length}</span></a></li>`).join('')}</ul>`}));
  /* GitHub Pages la sert pour toute adresse inconnue, à n'importe quelle profondeur : ses liens partent de la racine */
  const racine = new URL(ADRESSE).pathname;
  await writeFile(join(dossier, '404.html'), page({csp, chemin: '', base: racine, titre: 'Page introuvable – Univers Marvel', resume: 'Cette page n’existe pas.', indexable: false,
    corps: `<h1>Page introuvable</h1>\n<p>Cette adresse ne mène à aucune fiche.</p>\n<p><a class="bouton" href="${racine}">Ouvrir l’application</a></p>`}));
  await writeFile(join(dossier, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['', ...chemins].map(c => `<url><loc>${ADRESSE}${c}</loc></url>`).join('\n')}\n</urlset>\n`);
  return {pages: pages.length, chemins};
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (!process.argv[2]) throw new Error('Usage : node pages.mjs <dossier de sortie>');
  const {pages, chemins} = await fabriquer(resolve(process.argv[2]));
  console.log(`${pages} fiches, ${chemins.length} pages`);
}

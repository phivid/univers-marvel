/* Ce que les deux séries de tests partagent */
import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
import {readFile} from 'node:fs/promises';
import {extname, join, resolve, sep} from 'node:path';
import {fileURLToPath} from 'node:url';

/* RACINE permet de tester une copie modifiée de l'application */
export const RACINE = resolve(process.env.RACINE || fileURLToPath(new URL('..', import.meta.url)));
export const lire = f => readFileSync(join(RACINE, f), 'utf8');
export const json = f => JSON.parse(lire(f));
export const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const TYPES = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.jpg': 'image/jpeg', '.xml': 'application/xml', '.woff2': 'font/woff2'};

/* Petit serveur de fichiers, sur un port libre */
export async function servir(racine = RACINE) {
  let fige = false;
  const serveur = createServer(async (req, res) => {
    /* Réseau qui ne répond plus : la demande reste en attente */
    if (fige) return;
    let chemin = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (chemin.endsWith('/')) chemin += 'index.html';
    const fichier = join(racine, chemin);
    try {
      if (!fichier.startsWith(racine + sep)) throw new Error('hors du site');
      const contenu = await readFile(fichier);
      res.writeHead(200, {'content-type': TYPES[extname(fichier)] || 'application/octet-stream'});
      res.end(contenu);
    } catch {
      res.writeHead(404);
      res.end();
    }
  });
  await new Promise(ok => serveur.listen(0, '127.0.0.1', ok));
  return {
    url: `http://127.0.0.1:${serveur.address().port}/`,
    figer: () => { fige = true; },
    arreter: () => new Promise(ok => { serveur.close(ok); serveur.closeAllConnections(); })
  };
}

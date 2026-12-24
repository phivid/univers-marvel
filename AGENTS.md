# Univers Marvel — consignes pour les IA

Encyclopédie non officielle de l'univers Marvel, en français. Site statique publié par GitHub Pages depuis la racine de `main` : https://phivid.github.io/univers-marvel/

Toute nouvelle décision sur la gestion du code ou de l'application doit être ajoutée à ce fichier.

## Travail avec l'utilisateur

- Répondre en français.
- Ne commiter et ne pousser que sur demande.
- Un push sur `main` met le site en ligne aussitôt : vérifier ensuite la version publiée.

## Architecture

HTML, CSS, JavaScript et SVG sans framework ni étape de compilation.

| Fichier | Rôle |
| --- | --- |
| `index.html` | Structure, styles, politique de sécurité. Aucun script en ligne. |
| `app.js` | Code principal, tables des œuvres (`MCU`, `FILMS`, `FPL`) et construction des fiches (`XF`). |
| `nav.js`, `install.js` | Menu ; enregistrement du service worker et bandeau d'installation. |
| `sw.js` | Hors-ligne. |
| `chars.json` | Personnages, un par ligne. |
| `bios.json` | Biographies détaillées, indexées par nom de personnage. |
| `fiches.json` | Textes des autres fiches, classés par section. |
| `land.json` | Fond de carte du globe. |
| `vendor/`, `fonts/` | d3 et polices hébergés avec le site, avec leurs licences. |
| `tests/`, `.github/workflows/tests.yml` | Tests automatiques et leur lancement sur GitHub. |

- Le code de `app.js` est dans un bloc `{ }` : ses noms ne sont pas globaux.
- Les fiches ont une adresse : `#p-` (personnage), `#f-` (film ou série), `#x-<type>-<clé>` (autres fiches), `#u-` (univers).
- Champs de `chars.json` : `n` nom, `r` identité, `t` type (H, V, A, C), `g` codes d'équipes, `a` première apparition, `y` année, `c` créateurs, `u` univers, `o` origine, `p` pouvoirs, `m` première apparition à l'écran, `b` note « trou noir », `l` niveau cosmique, `w` page officielle, `i` URL du portrait.
- `c` ne contient que des noms de créateurs, avec une seule orthographe par personne (« Dennis O'Neil », « Christopher Yost »).

## Contenu

- Tous les textes de l'application sont en français.
- La description `claude:search` de `index.html` annonce le nombre de fiches personnages : la mettre à jour quand `chars.json` change.
- Tout élément affiché doit mener à une fiche détaillée : films, séries, spéciaux et animation, personnages (secondaires compris), équipes, lieux, planètes, univers, dimensions, gemmes, espèces, dates et sections « En chiffres ». Les fiches doivent être complètes, pas seulement un résumé.
- Fiche d'un film : synopsis, chronologie, diagramme des relations entre personnages, puis diagramme des lieux, univers et dimensions. Les diagrammes montrent les portraits.
- Chaque personnage a un portrait (`i`) ; à défaut, ses initiales s'affichent.
- Le logo « trou noir » signale une explication indisponible : mystère non résolu, histoire réécrite (retcon), information non officielle ou œuvre pas encore sortie.
- Ne rien inventer. Les textes actuels ont été rédigés de mémoire et n'ont pas été vérifiés : signaler ce qui est incertain.

## Sécurité

- Aucun script, police ou feuille de style tiers : copier dans `vendor/` ou `fonts/`, vérifier l'intégrité, garder la licence.
- La politique de sécurité (balise CSP de `index.html`) interdit les scripts en ligne, les attributs `onclick`, `onload`, `onerror`, etc., et `eval`. Attacher les événements depuis les fichiers `.js`. Ne pas l'assouplir pour contourner un blocage.
- Images distantes autorisées : `cdn.marvel.com` et `upload.wikimedia.org`. Un autre hôte impose de modifier la politique de sécurité.
- Échapper avec `esc()` tout texte inséré en HTML.
- Sur les images SVG ajoutées par `innerHTML`, attacher `load` et `error` à l'élément lui-même : Chrome ne les transmet pas à un écouteur en capture sur `document`.
- Le dépôt est public : aucun secret, aucune donnée personnelle, aucun chemin propre à une machine.

## Hors-ligne

- Tout fichier nécessaire à l'application doit figurer dans `FILES` de `sw.js`, sinon l'installation hors-ligne est incomplète.
- Quand cette liste change, incrémenter le nom du cache (`um-v2`, `um-v3`, …).
- Stratégie : réseau d'abord, cache en secours. Les portraits distants ne sont pas mis en cache.

## Requêtes vers marvel.com

Le moins possible et espacées (une toutes les 20 secondes a fonctionné). S'arrêter au premier refus, sans contourner le blocage. Réutiliser d'abord les données déjà dans les fichiers JSON.

## Git et GitHub

- `main` est protégée contre la réécriture et la suppression, administrateurs compris. Les push directs sont autorisés, sans pull request obligatoire.
- Messages de commit en anglais, à l'impératif.
- Commiter avec l'adresse GitHub `noreply` (vérifier `git config user.email`). Ne pas réécrire l'historique.

## Tests

Avant de publier, lancer les tests (Node 22 ou plus) :

```sh
cd tests
npm ci --ignore-scripts
npx playwright-core install chromium   # la première fois
npm test
```

- `donnees.test.mjs` : données, politique de sécurité, liste hors-ligne, intégrité de d3.
- `navigateur.test.mjs` : chargement en 1280 et 360 pixels, ouverture de toutes les fiches et de leurs liens, portraits, blocage d'un script injecté, hors-ligne après une seule visite.
- Ajouter un test pour toute nouvelle règle ou tout défaut corrigé. Ne pas affaiblir un test pour le faire passer.
- Les tests ne doivent contacter ni Marvel ni Wikimedia : les portraits sont remplacés par un pixel.
- GitHub les relance à chaque envoi sur `main` et sur chaque pull request. Ils ne bloquent pas la publication : un échec signale un site déjà en ligne.
- Les dépendances de test restent dans `tests/`, en version exacte. Les actions GitHub sont épinglées par commit.

## Limites connues (au 24 décembre 2026)

- Tests faits avec Chromium seulement.
- Les fiches de « Spider-Man : Brand New Day » et « Avengers : Doomsday » ne racontent pas l'intrigue et datent d'avant leur sortie.
- Beaucoup de biographies détaillées sont courtes, et des personnages cités dans les relations n'ont pas de fiche.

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
| `app.js` | Code principal, tables des œuvres (`MCU`, `HORS`, `HGR`, `TELE`, `TGR`, `FILMS`, `FPL`) et construction des fiches (`XF`). |
| `recherche.js` | Recherche globale : affichage et classement des résultats. L'index est construit par `searchIndex()` dans `app.js`. |
| `nav.js`, `install.js` | Menu ; enregistrement du service worker et bandeau d'installation. |
| `sw.js` | Hors-ligne. |
| `manifest.webmanifest`, `icons/`, `captures/` | Installation : icônes, raccourcis et captures d'écran. |
| `chars.json` | Personnages, un par ligne. |
| `bios.json` | Biographies détaillées, indexées par nom de personnage. |
| `fiches.json` | Textes des autres fiches, classés par section. |
| `land.json` | Fond de carte du globe. |
| `vendor/`, `fonts/` | d3 et polices hébergés avec le site, avec leurs licences. |
| `tests/`, `.github/workflows/tests.yml` | Tests automatiques et leur lancement sur GitHub. |

- Le code de `app.js` est dans un bloc `{ }` : ses noms ne sont pas globaux.
- Les fiches ont une adresse : `#p-` (personnage), `#f-` (film ou série), `#x-<type>-<clé>` (autres fiches), `#u-` (univers).
- Champs de `chars.json` : `n` nom (la clé), `fr` nom français et `vo` nom original (voir « Noms »), `r` identité, `t` type (H, V, A, C), `g` codes d'équipes, `a` première apparition, `y` année, `c` créateurs, `u` univers, `o` origine, `p` pouvoirs, `m` première apparition à l'écran, `b` note « trou noir », `l` niveau cosmique, `w` page officielle, `i` URL du portrait (l’image à l’écran quand il y en a une), `il` son libellé, `v` les autres représentations, `ix` cadrage horizontal en %.
- `c` ne contient que des noms de créateurs, avec une seule orthographe par personne (« Dennis O'Neil », « Christopher Yost »).

## Mobile

La plupart des consultations se font sur téléphone Android : vérifier tout changement en petit écran et au toucher.

- Retour d'Android (même demande « cancel » que la touche Échap) : remonte d'une fiche, puis la ferme. La croix et le fond ferment toute la pile et reviennent à la page, à l'endroit d'où l'on est parti, sans rien laisser que Retour puisse rouvrir.
- Toute nouvelle fiche passe par `stepBack()` pour « cancel » et `quit()` pour la fermeture ; `stay()` ferme sans revenir en arrière quand on reste sur la page pour y faire autre chose. Sans l'API Navigation, fermer remplace seulement l'adresse.
- Diagramme des relations sous 640 px : deux colonnes et le personnage central au milieu, sans défilement horizontal ni chevauchement.
- À toute largeur, un trait entre deux personnages secondaires ne passe pas sous le personnage central (`fGraph` le courbe) : on le lui attribuerait.
- Aucune animation sans fin hors de l'écran ou derrière une fiche : les boucles JavaScript testent `inView()` et s'inscrivent dans `wakers` ; les animations CSS s'arrêtent sous la classe `fige`, posée sur les seules sections animées (la poser sur toute la page ralentit l'ouverture des fiches).
- Sous 640 px, les longues listes n'affichent que leur début : classe `plie` avec `p6`, `p8` ou `p12`, et un bouton `.deplier` juste après. Toute nouvelle longue liste fait de même ; un lien qui vise un de ses éléments passe par `montrer()`. La liste des personnages avance par 20 (60 sur grand écran).
- Frises : deux points ne sont jamais à moins de 24 px l'un de l'autre (critère WCAG 2.5.8). Elles ajoutent une hauteur quand il le faut. Au-delà de 32 ans, une frise fait 30 px par année, ne date que tous les 5 ans et s'ouvre sur sa fin ; les noms des lignes restent visibles pendant le défilement.
- Raccourcis de l'application installée : `./#rechercher` ouvre la recherche, `./#personnages` et `./#mcu` les sections. Les captures du manifeste sont prises sans les portraits (initiales) : ne pas mettre d'images de Marvel ou de Wikimedia dans le dépôt.

## Contenu

- Tous les textes de l'application sont en français.
- La description `claude:search` de `index.html` annonce le nombre de fiches personnages : la mettre à jour quand `chars.json` change.
- Tout élément affiché doit mener à une fiche détaillée : films, séries, spéciaux et animation, personnages (secondaires compris), équipes, lieux, planètes, univers, dimensions, gemmes, espèces, dates et sections « En chiffres ». Les fiches doivent être complètes, pas seulement un résumé.
- Fiche d'un film : synopsis sans révélations, récit détaillé « avec révélations » (section `film` de `fiches.json`, quand elle existe), chronologie, diagramme des relations entre personnages, puis diagramme des lieux, univers et dimensions. Les diagrammes montrent les portraits.
- Tout nom d'une distribution (`FILMS`, 4ᵉ et 8ᵉ éléments) a une fiche dans `chars.json`, sous exactement le même nom.
- Les autres listes (relations, lieux, équipes, espèces) lient un libellé quand il porte le nom d'une fiche, avec ou sans précision entre parenthèses, ou figure dans `ALIAS`, `TEAM_ALIAS` ou `SPECIES_ALIAS` (`app.js`). `ALIAS` ne réunit que des noms d'une même personne (pas la Vanessa du Caïd et celle de Deadpool). Un libellé par personne : « Wiccan (fils) », « Speed (fils) ». Dans `SPCH`, `x` ne contient que des personnages sans fiche.
- Le diagramme des relations reste lisible jusqu'à 16 personnages environ. Au-delà, placer les autres dans la liste « Aussi à l'écran » (8ᵉ élément de l'entrée `FILMS`), avec des noms qui ont une fiche.
- Chaque personnage a un portrait (`i`) ; à défaut, ses initiales s'affichent.
- Portrait : la représentation à l'écran, film d'abord, puis série, puis animation ; l'image des comics ne sert de portrait que sans adaptation. La fiche montre toutes les représentations dans « Ses représentations » : `il` nomme le portrait, `v` liste les autres en `[libellé, URL]`, les comics en dernier. Libellés : `Film · …`, `Série · …`, `Animation · …`, `Comics`. Deux animations au plus.
- Ne pas prendre d'image tirée d'un jeu vidéo (un test refuse « video_game » dans l'adresse).
- Images à l'écran : marvel.com d'abord (pages `/characters/<nom>/on-screen`, MCU seulement), la Marvel Database pour le reste (image de la fiche du personnage dans chaque univers adapté : Terre-199999 pour le MCU, 41578 et 10005 pour les X-Men, 96283, 120703, 688B, 1610B pour le Spider-Verse, etc.). Une variante propre aux comics ne reçoit pas les images du personnage principal, et deux fiches qui partagent une image sont à vérifier.
- `ix` sert aux images larges dont le visage n'est pas au centre (position CSS `object-position`, reprise par les diagrammes).
- Signes et objets emblématiques : un personnage qui porte un objet, une marque ou un trait distinctif (joyau, arme, casque, masque, bouclier, faiblesse célèbre…) l'explique dans `sig` de `bios.json` : liste de `[nom, explication]`, plus l'adresse de la fiche liée quand il y en a une (`#x-gem-…`). Dire ce que c'est dans les comics et ce qui change à l'écran. La fiche l'affiche sous « Signes et objets emblématiques » (demandé le 27 décembre 2026 : la fiche de Vision ne disait rien de la pierre à son front).
- Le logo « trou noir » signale une explication indisponible : mystère non résolu, histoire réécrite (retcon), information non officielle ou œuvre pas encore sortie.
- Ne rien inventer : signaler ce qui est incertain.
- Biographies (`bio` de `bios.json`) : deux ou trois courts paragraphes rédigés avec ses propres mots, centrés sur les comics (l'écran va dans `ecr`). Quand une histoire a été réécrite, dire la version actuelle et corriger aussi les fiches liées (`fam`, `o` de `chars.json`).
- Toute série, saison ou spécial du MCU et tout film du MCU sorti a son récit « avec révélations » (section `serie` ou `film` de `fiches.json`) ; un test le vérifie (pour les films, jusqu'à une date fixe à repousser à chaque sortie). Toute nouvelle sortie reçoit le sien dès sa sortie.
- Une date affichée passe par `fmt()`, qui écrit « 1er » pour le premier du mois.

## Noms

- Personnages et lieux (demandé le 27 décembre 2026) : le nom français établi est le nom principal, suivi du nom original de Marvel entre parenthèses quand il diffère de plus qu'un accent ou un article : « La Veuve noire (Black Widow) », « Tornade (Storm) », « Thor ».
- `n` est la clé (distributions, biographies, relations, adresses `#p-`) : ne pas la renommer. Le nom français va dans `fr`, l'original dans `vo` ; pour les lieux, l'original va dans `VOL` (`app.js`).
- Titres, listes, pastilles de liens, recherche et « En chiffres » affichent le nom complet (`nomL()`, `lieuL()`). Les diagrammes, y compris leur version en texte, n'affichent que le nom français (`nomC()`).
- Un nom français n'est retenu que s'il est établi (titre ou mention « en VF » de Wikipédia en français) ; sinon le nom original reste seul. Ni la géographie réelle ni les descriptions (« Ferme des Barton ») n'ont de nom original.
- Les textes rédigés (biographies, récits, résumés) ne sont pas concernés.

## Films hors MCU

- Section `#sony-fox` (menu « Hors MCU », titre « Films hors MCU » ; l'adresse et les noms `HORS`, `HGR`, `HF` sont restés ceux de « Sony & Fox ») : les longs métrages Marvel hors MCU sortis en salle ou en vidéo, et les longs métrages d'animation (téléfilms compris), sans les séries ni les téléfilms en prises de vues réelles : Sony, Fox, Blade (New Line), Howard the Duck et Hulk (Universal), les Punisher (New World, Lionsgate), Man-Thing (Lionsgate), Captain America de 1944 (Republic) et de 1990 (21st Century). Pas couverts : « Les 4 Fantastiques » de 1994, jamais sorti ; les séries animées, les épisodes spéciaux, les courts métrages et les productions LEGO en animation (section « Séries animées »).
- La section fonctionne comme celle du MCU : cartes (une par série), frise, carte de détail, liste, ordre de sortie ou chronologique, lecture animée. Les deux sections passent par `oeuvres()` : un changement de l'une vaut pour l'autre.
- Les univers hors MCU n'ont pas de chronologie commune : l'ordre de l'histoire est donné univers par univers.
- Chaque série a une fiche `#x-franchise-<clé>`, avec son texte dans la section `franchise` de `fiches.json`.
- « En chiffres » : la carte « Films hors MCU par série » et la fiche `#x-stats-sony-fox` sont calculées sur `HF` (films annoncés compris) ; les graphiques « MCU » ne les mélangent pas. Le studio d'un film est le premier de sa série, sauf exception dans `HSTU`.
- `HORS` : `[titre, date de sortie américaine, format F ou A, série]` ; `HGR` : nom, studio, couleur et nom court de chaque série ; `HSTORY` : ordre de l'histoire quand il diffère de l'ordre de sortie, et `HNOTE` : ce qu'il a d'incertain. La fiche (`FILMS`), les lieux (`FPL`) et le récit (`fiches.json`, section `film`) utilisent le même titre qu'une œuvre du MCU.
- `OE` réunit `MCU`, `HORS` puis `TELE` : les indices du MCU ne changent pas. Tout ce qui ouvre ou relie une fiche passe par `OE` ; la frise, la liste, les phases et les chiffres « MCU » restent sur `MCU`.
- Films d'animation : format `A`, groupes `toeif` (téléfilms Toei), `maf` (Marvel Animated Features), `anime` (Marvel Anime), `mrv` (films Marvel Animation), `rising` et `bh6` (Disney). Un titre français n'est repris que s'il est établi ; sinon le titre original reste.
- Chaque univers d'animation a son entrée dans `VERSES` (`k:"a"`, `r:5`, donc absente du schéma des orbites), un libellé dans `SH` et son bloc dans `LIGNES`. `HSTORY` se donne par série ou par univers ; l'univers l'emporte.
- La date d'une œuvre japonaise n'est pas celle des États-Unis : son titre figure dans `PAYS` (`app.js`).
- Un titre doit donner une adresse `#f-` unique, MCU compris.
- Dans le champ `m` d'un personnage, écrire `Titre (Studio, année)` avec l'un des studios reconnus par `scrF` (Sony, Fox, New Line, Universal, Lionsgate, Republic, New World, 21st Century, Toei, Marvel Animation, Disney) : c'est ce qui crée le lien (« Daredevil (Netflix, …) » ne doit pas mener au film de la Fox). Tout nouveau studio s'ajoute à `scrF`.

## Autres séries, téléfilms et courts métrages

- Section `#series` (menu « Séries ») : les séries, téléfilms, pilotes et la websérie « Slingshot » en prises de vues réelles hors Disney+, de 1974 à 2026 (« Spider-Noir », sur MGM+, compris), et les courts métrages en prises de vues réelles (5 « One-Shots », 3 « Team Thor », 4 autres). Elle fonctionne comme celles du MCU et des films hors MCU : elle passe aussi par `oeuvres()`. Pas couverts : l'animation (voir « Séries animées »), « Mutant X », « Night Man », les films de fans, les vidéos promotionnelles (« X-Men: The Mutant Watch »…), les clips (« Guardians' Inferno ») et les fausses chaînes d'information en ligne (« WHiH Newsfront », « TheDailyBugle.net »).
- `TELE` : `[titre, date de première diffusion américaine, format, groupe, précision]`, dans l'ordre des dates. Formats : `S` série, `C` court métrage, `T` téléfilm ou pilote, `W` websérie. Une date dont le jour n'est pas établi s'écrit `AAAA-MM` (un test en tient la liste). `TGR` : nom, diffuseur, couleur et nom court de chaque groupe. La fiche est dans `FILMS`, les lieux dans `FPL`, le récit dans la section `serie` de `fiches.json`, et chaque groupe a un texte dans la section `franchise` (fiche `#x-franchise-<clé>`).
- Une saison est une œuvre : titre « Daredevil, saison 1 » ; une série d'une seule saison garde son nom (« Inhumans », « Helstrom »). Ce qui partage son titre avec une autre œuvre le précise entre parenthèses : « Agent Carter (court métrage) » (« Agent Carter » est le groupe de la série), « Docteur Strange (téléfilm, 1978) ».
- Les séries Netflix et les cinq « One-Shots » (groupe `os`) figurent dans `MSTORY`, à la place que la chronologie de marvel.com leur donne. marvel.com ne place pas les autres œuvres, courts métrages compris : ne pas les y ajouter. Elles suivent à part (« Hors de la chronologie de marvel.com »), leur lien avec les films étant débattu. La frise, les phases et les chiffres « MCU » ne comptent aucune de ces œuvres.
- Un autre univers (les œuvres d'avant 2013, Legion, The Gifted, Helstrom) : le 6ᵉ élément de `FILMS`, les lieux dans `FPL` et le champ `u` des personnages reprennent l'identifiant d'une entrée de `VERSES`, et l'œuvre ou la série a son bloc dans `LIGNES`.
- « Team Thor » (groupe `tt`, Terre-16828 d'après la Marvel Database) reste à part des « One-Shots », bien que Disney+ l'ait classé parmi eux. « No Good Deed », « Peter's To-Do List », « Teachers' Travel Tips » et « Deadpool and Korg React » forment le groupe `bonus`.
- Un court métrage d'un univers qui a déjà un bloc de films dans `LIGNES` s'ajoute à ce bloc (5ᵉ élément) et à `HSTORY`, à sa place dans l'histoire (« No Good Deed » chez les X-Men).
- Dans le champ `m` d'un personnage, écrire `Nom de la série (diffuseur, année)` avec le nom et le diffuseur de `TGR`, qui mène à la première saison ; un nom qui porte déjà son année s'écrit `Iron Man (1994), série animée` ; pour un téléfilm, `Titre (diffuseur, année)` avec son titre exact.
- Une année d'histoire inconnue s'écrit `''` ou `?` dans `FILMS` : ne pas l'afficher.
- Portrait : un téléfilm compte comme un film (libellé « Film · … »). Il passe donc avant une série, même plus connue (Dum Dum Dugan, Morgane la Fée). Un personnage vu seulement en série n'a pas de libellé « Film · … ».

## Séries animées

- Section `#series-animees` (menu « Séries animées », titre « Séries et courts métrages animés ») : les séries animées Marvel depuis 1966, diffusées à la télévision ou en ligne (Hulu, Disney+), les animes japonais, le pilote « Pryde of the X-Men », et depuis 2009 les courts métrages, épisodes spéciaux, webséries et productions LEGO en animation, ainsi que les « motion comics » depuis 1999 (des comics mis en mouvement et doublés). Elle passe aussi par `oeuvres()`. L'animation du MCU reste dans la section MCU. Les séries courtes en ligne comprennent celles nées autour de jouets (animées image par image) ou de jeux vidéo, et celles qui réutilisent des images d'autres séries (« Kang vs. The Avengers », « Infinity Games »). Pas couverts : les montages et résumés parodiques (« Marvel Mash-Ups », « Marvel TL;DR », « Marvel Long Story Short! »), les vidéos documentaires ou de classement (« Marvel 101 », « Marvel Top 10 », « Today in Marvel History », « Get To Know »), les vidéos éducatives ou pour tout-petits (« Kids 101 », « Chibi Tiny Tales », « Ready for Preschool », « Marvel's Super Stories », « Spider-Man: Safety Series »), les clips isolés et les films d'attraction.
- `ANIM` : `[titre, date de première diffusion américaine, format, groupe de TGR]`, dans l'ordre des dates. Formats : `A` série, `X` épisode spécial, `C` court métrage, `W` websérie ou série de courts, `M` motion comic. Une saison est une œuvre, comme en prises de vues réelles ; une websérie ou une série de courts est une seule œuvre, datée de sa première mise en ligne. Une date dont le jour n'est pas établi s'écrit `AAAA-MM` ; `AAAA` seul est réservé à « The Secret Adventures of Captain America » et « Iron Man Advertorial » (un test tient les deux listes). Une série japonaise prend sa date de diffusion au Japon et son titre figure dans `PAYS`. La fiche est dans `FILMS` (sans année d'histoire), les lieux dans `FPL`, le récit dans la section `serie` de `fiches.json`, et chaque groupe a un texte dans la section `franchise`.
- Dans le parcours, un court ou un spécial animé suit les deux filtres « Séries, spéciaux et courts » et « Animation » ; une série animée ou un motion comic, le seul filtre « Animation ».
- Un motion comic est une œuvre par mini-série ou par arc (les quatre arcs d'« Astonishing X-Men » ont chacun leur fiche). Ceux de Marvel Knights Animation sont sur la Terre-21127 avec « Black Panther » (2010), d'après la Marvel Database ; leur date est la première mise en vente (téléchargement, sinon DVD). Un titre déjà pris reçoit « (motion comic) ».
- Dans le champ `m` d'un personnage vu d'abord dans une de ces œuvres courtes, écrire `Titre (diffuseur, année)` avec le titre exact de l'œuvre : le nom d'un groupe ne mène qu'à une série.
- `OE` réunit `MCU`, `HORS`, `TELE` puis `ANIM`. `isT` vaut pour `TELE` et `ANIM` (groupes de `TGR`), `isA` pour les seules séries animées ; `TV` ne contient que les prises de vues réelles et `TVA` les séries animées. Les fiches (personnages, équipes, années, œuvres) les listent séparément.
- Les titres restent ceux d'origine quand aucun titre français n'est établi.
- Frise : une ligne pour ABC, NBC, Fox Kids, « Syndication et UPN », Disney (toutes ses chaînes), les autres chaînes, le Japon, une pour les courts, spéciaux et webséries, et une dernière pour les motion comics. Un nouveau diffuseur va dans « Autres chaînes » tant que la fonction `lane` d'`aInfo` ne dit rien d'autre.
- Chaque univers d'animation a son entrée dans `VERSES` (`k:"a"`, `r:5`), un texte dans la section `verse` et son bloc dans `LIGNES`. Il n'y a pas de chronologie commune : l'ordre de l'histoire est donné univers par univers. Un univers qui a déjà un bloc (films compris) y reçoit ses séries et ses courts. `marvel.com` ne place pas ces séries : ne pas les ajouter à `MSTORY`.
- La série X-Men de 1992, Spider-Man de 1994 et X-Men '97 partagent l'univers d'identifiant `x97`, Terre-92131 selon la Marvel Database. Il est le seul des univers de ces séries à figurer dans le schéma des orbites.
- Portrait d'un personnage sans image filmée : l'image de la série animée ; un personnage créé pour l'écran prend dans `u` le numéro de l'univers de sa série.
- Une série liée à un jeu : l'image d'un personnage vient des épisodes de la série, jamais du jeu.
- Les séries courtes sans numéro de Terre établi partagent l'univers `courts` (numéro `?`), comme les motion comics de Marvel HQ partagent `mhq` : ce n'est pas une réalité commune, et la fiche le dit.

## Parcours de visionnage

- Section `#parcours` : toutes les œuvres, dans trois ordres (par sortie, parcours conseillé, par ligne temporelle), avec des filtres (séries et spéciaux, animation, facultatifs) et des cases « vu » gardées sur l'appareil seulement (`localStorage`, clé `um-vu`).
- Toute nouvelle œuvre doit apparaître dans les trois ordres. Les univers n'ont pas de chronologie commune : ne pas les mélanger dans une seule frise.
- `MSTORY` : ordre de l'histoire du MCU, repris de l'article « MCU Complete Timeline » de marvel.com (mis à jour le 22 octobre 2026). Y insérer une nouvelle œuvre à la place que marvel.com lui donne ; sans place officielle, elle suit les autres par date de sortie. `CHRONO` (Infinity Saga) suit le même ordre.
- `PARCOURS` : avant un film du MCU qui réunit des univers, ce qu'il faut voir et ce qui est facultatif. `VOIR` : les séries dont des films dépendent ; les autres séries et l'animation du MCU sont facultatives. `LIGNES` : les lignes temporelles distinctes.
- Ce parcours conseillé est un choix éditorial de l'application, pas un ordre officiel : ne pas le présenter comme tel.

## Recherche globale

- Bouton « Rechercher » de l'en-tête, ou Ctrl+K (Cmd+K). Pas de raccourci à une seule touche : la règle WCAG 2.1.4 l'interdit sans réglage pour le désactiver.
- Tout ce qui a une fiche, et le glossaire, doit figurer dans `searchIndex()` : ajouter toute nouvelle sorte de fiche à cet endroit.
- La recherche ignore les accents, la casse et la ponctuation. Elle porte sur les noms, les alias et les résumés courts, pas sur les biographies détaillées.

## Accessibilité

- Viser le niveau AA des règles WCAG.
- Tout ce qui se clique doit aussi s'utiliser au clavier : préférer `<button>` et `<a href>` ; un élément SVG cliquable reçoit `tabindex`, `role`, un nom, et réagit à Entrée et Espace.
- Sur un fond de couleur, prendre la couleur du texte avec `fgOn(fond)`. Ne pas colorer un texte avec une couleur venue des données (gemmes, équipes) : la mettre en liseré.
- Ouvrir une fiche avec `showSheet()`, qui gère le focus et le titre de la page.
- Le contenu de la page est dans `<main id="contenu">`, atteint par le lien « Aller au contenu ».
- Vérifié avec axe-core et au clavier dans Chromium, pas avec un vrai lecteur d'écran.

## Vérification des faits

- Sources : marvel.com en premier (voir « Recherches en ligne »), puis Wikipédia en anglais (œuvres, sagas, personnages) et Marvel Database sur Fandom (numéros de comics), interrogées par leur API, par lots et avec des pauses.
- L'année d'une première apparition est celle de la date de couverture du numéro, pas de la mise en vente.
- Résumer avec ses propres mots : ne pas recopier ni traduire les paragraphes d'une source.
- Vérifié le 24 décembre 2026 : dates et auteurs des œuvres, présence des personnages dans les distributions, numéros cités et leur année, premières apparitions et créateurs des personnages qui ont un article, sagas récentes. Les biographies et les autres textes rédigés de mémoire n'ont pas été relus en entier.
- Vérifié le 25 décembre 2026 sur Wikipédia en anglais : dates, réalisation, scénario, durée, recettes, distribution et récit des films Sony et Fox sortis ; sur Marvel Database : première apparition et créateurs des 53 personnages ajoutés avec eux. La partie « comics » de leurs biographies est rédigée de mémoire.
- Vérifié de même pour les 31 personnages des distributions : première apparition et créateurs des personnages issus des comics ; leurs biographies sont en partie rédigées de mémoire.
- Vérifié le 25 décembre 2026 pour les séries Netflix et les One-Shots : dates sur les pages de saison de marvel.com (saisons 1 de Daredevil, Jessica Jones et Luke Cage et One-Shots : Wikipédia en anglais, titres français des One-Shots sur Wikipédia en français) ; épisodes, auteurs et distributions sur Wikipédia en anglais ; première apparition et créateurs des 42 personnages ajoutés sur Marvel Database. Leurs biographies et les lieux des œuvres sont en partie rédigés de mémoire.
- Vérifié le 26 décembre 2026 pour les séries d'ABC, Hulu, Freeform, FX et Fox : dates, épisodes, auteurs, distributions et récits sur Wikipédia en anglais ; univers, première apparition et créateurs des personnages issus des comics sur Marvel Database. Leurs biographies et les lieux des œuvres sont en partie rédigés de mémoire.
- Vérifié le 26 décembre 2026 pour les films hors MCU ajoutés (Blade, les Punisher, Hulk, Howard the Duck, Man-Thing, les Captain America) et pour les téléfilms et séries d'avant 2013, « Blade, la série » et « Slingshot » : dates, auteurs, distributions et récits sur Wikipédia en anglais ; univers, première apparition et créateurs des personnages issus des comics sur Marvel Database. La partie « comics » de leurs biographies et les lieux des œuvres sont en partie rédigés de mémoire. L'intrigue détaillée du film japonais de Spider-Man n'a pas été retrouvée, ni le jour de lancement de « Spidey Super Stories ».
- Vérifié le 26 décembre 2026 pour les sept courts métrages ajoutés après les « One-Shots » : bonus vidéo sur marvel.com ; dates, auteurs, distributions et récits sur Wikipédia en anglais et la Marvel Database. Le récit de « Peter's To-Do List » reste sommaire faute de source détaillée. Les lieux sont en partie rédigés de mémoire.
- Vérifié de même pour Vulcan, Umar, le Roi d'Ombre, Stryfe et les Sentinelles : première apparition et créateurs (Wikipédia et Marvel Database) ; biographies résumées à partir de ces articles, complétées de mémoire.
- Le 25 décembre 2026, les biographies de 50 personnages très présents à l'écran (Professeur X, Magneto, Tante May, Deadpool, Venom, Elektra…) ont été réécrites d'après leur page marvel.com et Wikipédia en anglais, complétées par endroits de mémoire. Les champs voisins (`his`, `fam`, `all`, `enn`, `pou`) n'ont pas été relus.
- Le 25 décembre 2026, 50 autres biographies (Gwen Stacy, Jane Foster, Cable, Namor, Blade, Kitty Pryde…) ont été réécrites de la même façon. Leurs champs voisins n'ont été que survolés (trois contradictions corrigées).
- Vérifié le 26 décembre 2026 pour les 18 films d'animation ajoutés : dates, auteurs, distributions et récits sur Wikipédia en anglais et en japonais, la Marvel Database et le wiki Marvel Animated ; univers, première apparition et créateurs des personnages issus des comics sur Marvel Database. marvel.com n'a été interrogé que pour les images MCU de Miek et d'Algrim (aucune page). Les récits d'« Iron Man et Hulk : Heroes United » et de « Frost Fight! » restent partiels faute de source détaillée. La partie « comics » des biographies et les lieux sont en partie rédigés de mémoire.
- Vérifié le 26 décembre 2026 pour les séries animées de 1966 à 1999 (33 saisons) : dates, auteurs, diffuseurs et récits sur Wikipédia en anglais ; univers, première apparition et créateurs des personnages issus des comics sur Marvel Database ; rôles filmés des nouveaux personnages sur Wikipédia en anglais. marvel.com n'a été interrogé que pour quatre pages « on-screen » (aucune). Les récits sont résumés à l'échelle de la saison, les distributions de personnages ne sont pas exhaustives, et la partie « comics » des biographies comme les lieux sont en partie rédigés de mémoire. La « première apparition à l'écran » des nouveaux personnages est la plus ancienne parmi les œuvres de l'application ; celle des personnages déjà fichés n'a pas été revue.
- Vérifié le 26 décembre 2026 pour les séries animées depuis 2000 (54 saisons) : dates, auteurs, diffuseurs et récits sur Wikipédia en anglais ; distributions recoupées avec les articles et les listes d'épisodes ; univers, première apparition et créateurs des personnages issus des comics sur Marvel Database. marvel.com n'a été interrogé que pour 18 pages de séries probables (aucune). Les récits sont résumés à l'échelle de la saison, les distributions de personnages ne sont pas exhaustives, et la partie « comics » des biographies comme les lieux sont en partie rédigés de mémoire.
- Vérifié le 26 décembre 2026 pour les courts métrages, spéciaux, webséries et productions LEGO en animation (38 œuvres) : dates, auteurs, diffuseurs et récits sur Wikipédia en anglais et la Marvel Database ; univers, première apparition et créateurs des personnages issus des comics sur Marvel Database. marvel.com n'a été interrogé que pour 17 pages de séries probables (cinq trouvées). Les récits des mini-séries LEGO et de plusieurs séries de courts sont sommaires faute de source détaillée, les distributions de personnages ne sont pas exhaustives, et la partie « comics » des biographies comme les lieux sont en partie rédigés de mémoire. Le jour de sortie de « The Thanos Threat » et de « Vexed by Venom » n'a pas été retrouvé.
- Vérifié le 26 décembre 2026 pour les motion comics (24 œuvres) : dates et auteurs sur Wikipédia en anglais, la Marvel Database et le wiki Marvel Animated ; rôles doublés sur le wiki Marvel Animated, apparitions sur la Marvel Database ; univers, première apparition et créateurs des personnages issus des comics sur Marvel Database. marvel.com n'a été interrogé que pour deux pages. Les récits des adaptations sont résumés d'après les comics adaptés, pas d'après les épisodes, et ceux des séries courtes pour enfants sont sommaires. La partie « comics » des biographies et les lieux sont en partie rédigés de mémoire. « The Secret Adventures of Captain America » n'a pas de jour de sortie connu et plusieurs de ses épisodes sont perdus. Les univers attribués à « War of the Realms » et « Absolute Carnage » divergent selon les sources (TRN1453 retenu, Marvel Database : 616).
- Vérifié le 26 décembre 2026 pour les autres séries en ligne (25 œuvres) : dates, résumés d'épisodes, auteurs et Terres sur la Marvel Database ; histoires et voix sur le wiki Marvel Animated. Les récits sont sommaires faute de source détaillée, les distributions de personnages ne sont pas exhaustives, et les auteurs manquent pour plusieurs séries. La date de « The Untold Tales of the Eternals » diverge selon les sources (wiki Marvel Animated retenu : octobre 2021 ; Marvel Database : janvier 2022). marvel.com n'a été interrogé que pour 27 pages de séries probables (une trouvée : « Edge of Venomverse », présentée comme une seule série de dix courts, découpage retenu ; la Marvel Database en compte deux). Aucune source exploitable pour « Marvel Rising: Young Storytellers » et « Marvel Challengers », absents. Les biographies des cinq personnages ajoutés et les lieux sont en partie rédigés de mémoire.
- Vérifié le 26 décembre 2026 pour les sorties de 2026 (récits de 11 séries du MCU et « Spider-Noir ») : dates, épisodes, auteurs, distributions et récits sur Wikipédia en anglais ; univers, première apparition, créateurs et interprètes des personnages sur Marvel Database, dont viennent aussi les parties « comics » des nouvelles biographies. Les 13 pages de séries demandées à marvel.com ont répondu, sans refus. marvel.com date « VisionQuest » du 14 octobre, l'application garde le 13 (date des États-Unis). Les récits sont résumés à l'échelle de la saison, les distributions de personnages ne sont pas exhaustives et les lieux sont en partie rédigés de mémoire.
- Vérifié le 26 décembre 2026 pour les récits des 23 films de l'Infinity Saga : intrigues, scénaristes, distributions, durées, recettes et scènes du générique d'après Wikipédia en anglais. Les recettes d'« Avengers : Endgame » comprennent la ressortie « Encore » de septembre 2026. marvel.com a été interrogé d'abord pour les 23 pages de films (22 obtenues, celle d'« Avengers » absente à l'adresse essayée, aucun refus) : elles ne donnent pas l'intrigue détaillée. Les récits sont résumés, et les autres textes de ces fiches (synopsis, lieux, relations) n'ont pas été relus.
- Vérifié le 27 décembre 2026 pour les récits des 14 films de la Multiverse Saga sortis de 2021 à 2025 : intrigues, scénaristes, distributions, durées, recettes et scènes du générique d'après Wikipédia en anglais. marvel.com a été interrogé d'abord pour les 14 pages de films (13 obtenues, celle des « Gardiens de la Galaxie Vol. 3 » absente à l'adresse essayée, aucun refus) : elles ne donnent pas l'intrigue détaillée. Les récits sont résumés, et les autres textes de ces fiches (synopsis, lieux, relations) n'ont pas été relus.
- Relecture du 27 décembre 2026, premier lot : les biographies des 50 personnages les plus présents à l'écran parmi ceux jamais repris (Iron Man, Hulk, Spider-Man, Captain America, Thor…) ont été réécrites d'après leur page marvel.com et Wikipédia en anglais, complétées par endroits de mémoire. marvel.com a été interrogé d'abord (50 pages : 46 avec texte, celles de Robbie Robertson et de l'oncle Ben absentes à l'adresse essayée, celles de Howard Stark et de Klaue sans texte, aucun refus). Leurs champs voisins ont été comparés aux sources là où elles en parlent (16 fiches corrigées), pas ligne par ligne : les listes d'alliés, d'ennemis et d'histoires marquantes ne sont pas toutes vérifiées.
- Relecture du 27 décembre 2026, deuxième lot : les 50 personnages suivants dans ce classement (Hiro Hamada, Silver Surfer, America Chavez, Kang, Yondu…) ont été réécrits de la même façon. marvel.com a été interrogé d'abord (50 pages : 29 avec texte, 8 sans biographie, 13 absentes à l'adresse essayée, aucun refus), puis Wikipédia en anglais, et la Marvel Database pour Mack, Wasabi et Fred. Deux erreurs de fond corrigées : l'origine d'America Chavez, réécrite en 2021, et les téléfilms où paraît Jack McGee. Leurs champs voisins (21 fiches) n'ont été comparés aux sources que là où elles en parlent ; les biographies sont complétées par endroits de mémoire.
- Relecture du 27 décembre 2026, troisième lot : les 50 personnages suivants dans ce classement (Killmonger, Baron Mordo, Dormammu, Korg, Jessica Jones…). 49 biographies ont été réécrites de la même façon ; celle du Roi d'Ombre, déjà résumée à partir de sources, est restée telle quelle. marvel.com a été interrogé d'abord (50 pages : 40 avec texte, 3 sans biographie, 7 absentes à l'adresse essayée, aucun refus), puis Wikipédia en anglais. Leurs champs voisins (13 fiches) n'ont été comparés aux sources que là où elles en parlent ; les biographies sont complétées par endroits de mémoire.
- Relecture du 27 décembre 2026, quatrième lot : les 50 personnages suivants dans ce classement (Jeri Hogarth, Misty Knight, Legion, L'Enchanteresse, Franklin Richards…) ont été réécrits de la même façon. marvel.com a été interrogé d'abord (47 pages : 35 avec texte, 2 sans biographie, 10 absentes à l'adresse essayée, aucun refus ; les trois autres personnages, créés pour l'écran, n'y ont pas été cherchés), puis Wikipédia en anglais, et la Marvel Database pour Curtis Hoyle. Erreurs corrigées : la première apparition de Curtis Hoyle (The Punisher de 1987, pas la série télévisée), le virus du Baron Strucker, Franklin Richards présenté comme un mutant et l'identité de couverture de la Contessa Valentina. Leurs champs voisins (11 fiches) n'ont été comparés aux sources que là où elles en parlent ; les biographies sont complétées par endroits de mémoire.
- Relecture du 27 décembre 2026, cinquième lot : les 50 personnages suivants dans ce classement (Mariko Yashida, Blink, Hellcat, Mockingbird, les Inhumains, les Runaways et leurs parents, les personnages de Legion…) ont été réécrits de la même façon. marvel.com a été interrogé d'abord (37 pages : 20 avec texte, 1 sans biographie, 16 absentes à l'adresse essayée, aucun refus ; les 13 autres personnages, créés pour l'écran, n'y ont pas été cherchés), puis Wikipédia en anglais. Erreurs corrigées : le père de Karolina Dean (Frank, dit « adoptif »), le numéro de la première apparition de Jigsaw dans ses histoires marquantes et la fin de Lenny Busker. Leurs champs voisins (11 fiches) n'ont été comparés aux sources que là où elles en parlent ; les biographies sont complétées par endroits de mémoire, surtout pour les personnages de Legion et les membres du Cercle.
- Relecture du 27 décembre 2026, sixième lot : les 50 personnages suivants dans ce classement (Beta Ray Bill, Ka-Zar, Malekith, Sharon Carter, le Chevalier noir, Sentry, Echo, Speed, Howard le canard…) ont été réécrits de la même façon, avec des « signes et objets emblématiques » pour 12 d'entre eux. marvel.com a été interrogé d'abord (47 pages : 30 avec texte, 10 sans biographie, 7 absentes à l'adresse essayée, aucun refus ; les 3 autres, créés pour l'écran, n'y ont pas été cherchés), puis Wikipédia en anglais, et la Marvel Database pour Videoman. Erreurs corrigées : Dazzler ne paraît pas dans « Deadpool & Wolverine » (simple rumeur) mais dans « Dark Phoenix » ; Sharon Carter est la petite-nièce de Peggy, dans les comics aussi ; Speed reparaît dans « VisionQuest ». Leurs champs voisins n'ont été comparés aux sources que là où elles en parlent ; les biographies et les signes sont complétés par endroits de mémoire (fusils de l'Exécuteur, empreinte d'Echo, couronne de Sylvie, bâton temporel).
- Relecture du 27 décembre 2026, septième lot : les 50 personnages suivants dans ce classement (Wonder Man, Rama-Tut, Banshee, Domino, Magik, Mariah Dillard, Mister Hyde, les personnages de Daredevil, d'Iron Fist, des Agents du S.H.I.E.L.D. et d'Agent Carter…) ont été réécrits de la même façon, avec des « signes et objets emblématiques » pour 13 d'entre eux. marvel.com a été interrogé d'abord (41 pages : 20 avec texte, 5 sans biographie, 16 absentes à l'adresse essayée, aucun refus ; les 9 autres, créés pour l'écran, n'y ont pas été cherchés), puis Wikipédia en anglais, et la Marvel Database pour la pierre de Candra. Corrections : première apparition à l'écran de Typhoid Mary (« Elektra », absente jusque-là), lien de parenté de Ward Meachum (frère de Harold dans les comics) et passé d'agent soviétique d'Anton Ivanov, retiré faute de source. Leurs champs voisins n'ont été comparés aux sources que là où elles en parlent ; les biographies et les signes sont complétés par endroits de mémoire (mèches rouges de Victoria Hand, soutien d'Ord à Benetech, couleurs inversées de la tache de Domino à l'écran). Lot suivant : reprendre ce classement, sans les 450 biographies déjà réécrites ni celle du Roi d'Ombre.
- Vérifié le 27 décembre 2026 pour les noms français (60 personnages) : encadrés des articles Marvel de Wikipédia en français trouvés par titre (418), puis cas douteux lus en entier. Les personnages sans article n'ont pas été vérifiés et gardent leur nom. Plusieurs noms retenus viennent des anciennes éditions françaises (Rocket pour Cannonball, Solar, Félina, Véga, Harfang, Épervier, Feu du Soleil, Le Tireur, Gueule d'or). Sans source trouvée, donc en anglais : Captain Britain, Captain Carter, Hellcat, Spider-Ham, Whirlwind, Silver Sable, Mister Negative. Les noms originaux des lieux sont donnés de mémoire. Wikipédia a refusé (429) une rafale de requêtes : grouper les titres par 50 et espacer d'au moins 8 secondes.

## Sécurité

- Aucun script, police ou feuille de style tiers : copier dans `vendor/` ou `fonts/`, vérifier l'intégrité, garder la licence.
- La politique de sécurité (balise CSP de `index.html`) interdit les scripts en ligne, les attributs `onclick`, `onload`, `onerror`, etc., et `eval`. Attacher les événements depuis les fichiers `.js`. Ne pas l'assouplir pour contourner un blocage.
- La mention sous les diagrammes et sous les portraits cite les trois sources d'images, Marvel Database comprise.
- Images distantes autorisées : `cdn.marvel.com`, `upload.wikimedia.org` et `static.wikia.nocookie.net` (Fandom, autorisé le 25 décembre 2026 pour combler les manques seulement). Un autre hôte impose de modifier la politique de sécurité.
- Fandom refuse (403) les téléchargements automatisés de ses images, mais les sert aux navigateurs (vérifié sur un PC le 25 décembre 2026). Ne pas contourner ce refus : interroger son API, et faire contrôler les images dans un vrai navigateur.
- Échapper avec `esc()` tout texte inséré en HTML.
- Sur les images SVG ajoutées par `innerHTML`, attacher `load` et `error` à l'élément lui-même : Chrome ne les transmet pas à un écouteur en capture sur `document`.
- Le dépôt est public : aucun secret, aucune donnée personnelle, aucun chemin propre à une machine.

## Hors-ligne

- Tout fichier nécessaire à l'application doit figurer dans `FILES` de `sw.js`, sinon l'installation hors-ligne est incomplète.
- Quand cette liste change, incrémenter le nom du cache (`um-v2`, `um-v3`, …).
- Stratégie : réseau d'abord, cache en secours. Si la page ne répond pas en 3 secondes, la copie locale s'ouvre, avec tous ses fichiers (pour rester d'une même version), et le réseau la met à jour pour la fois suivante.
- Les portraits vus sont gardés dans le cache `um-portraits`, conservé d'une version à l'autre. Ils sont demandés en mode `cors` : une réponse opaque compterait plusieurs Mo dans le quota du navigateur. Ne garder que les hébergeurs qui l'autorisent (les trois actuels le font).

## Recherches en ligne : marvel.com d'abord

Pour toute recherche (faits, portraits, pages officielles), interroger marvel.com (et `cdn.marvel.com` pour les images) avant toute autre source. Wikipédia et la Marvel Database ne viennent qu'ensuite, pour ce que marvel.com ne donne pas et pour recouper.

Limiter les connexions pour ne pas être bloqué :

- réutiliser d'abord les données déjà dans les fichiers JSON, et ne demander que ce qui manque ;
- une requête à la fois, espacées d'au moins 5 secondes (demandé le 27 décembre 2026, à l'essai ; 20 secondes avaient fonctionné : y revenir après un refus) ;
- ne jamais redemander une page déjà obtenue : en garder une copie hors du dépôt le temps du travail ;
- s'arrêter au premier refus (403, 429, page de contrôle), sans contourner le blocage ; continuer alors avec les autres sources et le signaler.

Pages de personnages : `robots.txt` les autorise (25 décembre 2026). Le plan du site est très incomplet (moins de la moitié des pages connues) : sinon, essayer une seule adresse probable (`/characters/<nom>`). Vérifier à l'œil chaque image avant de la retenir : la page d'une variante peut montrer le personnage d'origine.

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
- `navigateur.test.mjs` : chargement en 1280 et 360 pixels, ouverture de toutes les fiches et de leurs liens (y compris ceux de la recherche), portraits, blocage d'un script injecté, recherche globale, accessibilité (axe-core sur la page et un échantillon de fiches, clavier, 320 pixels), hors-ligne après une seule visite.
- Ajouter un test pour toute nouvelle règle ou tout défaut corrigé. Ne pas affaiblir un test pour le faire passer.
- Les tests ne doivent contacter ni Marvel, ni Wikimedia, ni Fandom : les portraits sont remplacés par un pixel, et leurs trois noms sont rendus introuvables dans le navigateur de test.
- GitHub les relance à chaque envoi sur `main` et sur chaque pull request. Ils ne bloquent pas la publication : un échec signale un site déjà en ligne.
- Les dépendances de test restent dans `tests/`, en version exacte. Les actions GitHub sont épinglées par commit.

## Limites connues (au 26 décembre 2026)

- Tests faits avec Chromium seulement. Le bouton Retour d'Android y est simulé par la touche Échap ; il a été validé sur un vrai téléphone le 25 décembre 2026. Le reste des réglages mobiles (listes repliées, frises, réseau faible, raccourcis) n'a été essayé qu'en émulation.
- Beaucoup de biographies détaillées sont courtes (482 sur 946 font moins de 300 caractères), et des équipes et des proches cités dans les relations n'ont pas de fiche.
- 29 personnages sur 946 n'ont pas de portrait (initiales) : Kasius (aucune image dans sa fiche Marvel Database, 26 décembre 2026), Captain Carter, L'Être suprême, Colonel America (zombie), O.B., Joe McGillicuddy, Riot, Général Dreykov, M. Paradox. Cherchés le 25 décembre 2026 (marvel.com, Wikipédia, Marvel Database) : ne pas les redemander sans raison nouvelle. Aucune image trouvée non plus sur Marvel Database, le 26 décembre 2026, pour des personnages des films et séries anciens : Jake Berkowitz, Shake, Tom Kimball, Général Fleming, Julie Griffith, Amy Pratt, Bella Voshenko, Capitaine Barbera, Professeur Monster, Juzo Mamiya, Lou Brackett, Docteur Mobius, Kate Neville, Shen. Ni pour ceux des films d'animation : Emily Frankenstein, Cain (Leviathan), Docteur Cruller, Docteur Fump. Ni pour ceux des séries animées : Spike Hanrahan, Ogress.
- Images à l'écran (25 décembre 2026) : 441 personnages. Celles de marvel.com ont été vérifiées à l'œil ; celles de la Marvel Database ont été choisies d'après la fiche du wiki et le nom du fichier, puis contrôlées par l'utilisateur sur une planche (aucune correction). Celles des séries Netflix et des One-Shots prises sur Marvel Database ont été contrôlées de même le 26 décembre 2026 (une correction : Amy Bendix, puis nouvelle image contrôlée). Celles des séries d’ABC, Hulu, Freeform, FX et Fox, prises sur Marvel Database, ont été contrôlées de même le 26 décembre 2026 (aucune correction). Celles des films et séries anciens, prises sur Marvel Database, ont été contrôlées de même le 26 décembre 2026 (deux corrections : Captain America de 1990, puis nouvelle image acceptée, et Professeur Monster, sans autre image). Celles des personnages ajoutés avec les courts métrages récents, prises sur Marvel Database, ont été contrôlées de même le 26 décembre 2026 (une correction : l’image des comics de Roger Harrington, retirée). Celles des films d'animation, prises sur Marvel Database, ont été soumises à l'utilisateur sur une planche le 26 décembre 2026, avant la mise en ligne (aucune correction signalée). Celles des séries animées, prises sur Marvel Database, ont été contrôlées de même le 26 décembre 2026, avant la mise en ligne (une correction : l'image de 1994 de John Jameson, retirée). Celles des séries animées depuis 2000, prises sur Marvel Database, ont été soumises à l'utilisateur sur une planche le 26 décembre 2026, avant la mise en ligne (aucune correction signalée). Celles des courts métrages et productions LEGO en animation, prises sur Marvel Database, ont été soumises à l'utilisateur sur une planche le 26 décembre 2026, avant la mise en ligne (aucune correction signalée). Celles des personnages ajoutés avec les motion comics, prises sur Marvel Database, ont été soumises à l'utilisateur sur une planche le 26 décembre 2026, avant la mise en ligne (aucune correction signalée). Celles des personnages ajoutés avec les autres séries en ligne, prises sur Marvel Database, ont été soumises à l'utilisateur sur une planche le 26 décembre 2026, avant la mise en ligne (aucune correction signalée). Celles ajoutées avec les sorties de 2026, prises sur Marvel Database, ont été soumises à l'utilisateur sur une planche le 26 décembre 2026, avant la mise en ligne (aucune correction signalée).
- Films Sony et Fox : plusieurs personnages n'ont pas d'image tirée du film (surtout ceux de Deadpool et de l'univers Sony de Venom).

# Deadlock — données du wiki

Extraction des données de Deadlock (Valve, Source 2) vers du JSON, base d'un futur wiki.

## Prérequis

- Deadlock installé (par défaut `F:/SteamLibrary/steamapps/common/Deadlock`, sinon variable `DEADLOCK_DIR`).
- Node 20 ou plus.
- `tools/vrf/Source2Viewer-CLI.exe` : [ValveResourceFormat](https://github.com/ValveResourceFormat/ValveResourceFormat), version CLI Windows x64.

## Lancer

```sh
node scripts/build-all.mjs              # extraction + construction
node scripts/build-all.mjs --no-extract # reconstruction depuis extract/
```

## Chaîne

| Étape | Script | Sortie |
|---|---|---|
| Décompilation des `scripts/*.vdata_c` du VPK | Source2Viewer-CLI | `extract/scripts/*.vdata` (KV3 texte) |
| KV3 → JSON | `scripts/dump-raw.mjs` (lecteur `scripts/kv.mjs`) | `data/raw/*.json` |
| Héros | `scripts/build-heroes.mjs` | `data/heroes.json`, `data/i18n/<langue>/heroes.json` |
| Objets et capacités | `scripts/build-abilities.mjs` | `data/items.json`, `data/abilities.json`, `data/i18n/<langue>/{items,abilities}.json` |

Les textes sont lus directement dans `game/citadel/resource/localization/` (KeyValues1, `scripts/lang.mjs`),
17 langues. Les fichiers `data/i18n` n'ont pas de repli sur l'anglais : un champ absent est un texte manquant dans le jeu.

## Médias

### Modèles 3D

`node scripts/build-all.mjs --no-extract --models` (ou `scripts/build-models.mjs` puis `scripts/fix-glb.mjs`) :
un `.glb` par héros jouable dans `extract/models/`, textures PNG à côté, et `extract/models/manifest.json`.

- **Maillages** : seuls ceux visibles par défaut (masque `m_nDefaultMeshGroupMask` du modèle), niveau de détail
  principal, sans les coques de contour. Les variantes (flacon en main, forme gonflée, têtes d'interface…) sont écartées.
- **Animations** : quelques clips seulement (liste `ANIMS`). Au repos, les armes sont liées à un os placé à l'origine ;
  c'est l'animation d'attente qui les met en main. `manifest.json` donne pour chaque héros `idle` (la pose à jouer
  par défaut) et `animations`.
- **Matériaux** (`fix-glb.mjs`) : émission ramenée à son intensité (`g_flSelfIllumScale1` < 1), et
  `extras.blend = "additive"` + `extras.opacity` pour les flammes et lueurs. La visionneuse doit appliquer ce
  mélange additif (`test3d/sheet.html` montre comment).
- Contrôle : `node test3d/capture-sheet.mjs <chrome.exe>` produit `test3d/planche.png` avec les 44 héros
  (`--web` : les modèles optimisés de `media/`, dans `test3d/planche-web.png`).

### Version web (`media/`)

`scripts/optimize-media.mjs` (lancé par `build-all.mjs --models`, dépendance `@gltf-transform/cli`) :

- `media/models/<héros>.glb` : fichier autonome, géométrie quantifiée (`KHR_mesh_quantization`), textures WebP
  intégrées, 1024 px au plus. three.js le lit sans décodeur supplémentaire. `media/models/manifest.json` donne
  `file`, `idle` et `animations` par héros.
- `media/images/…` : chaque image référencée par les données, en WebP au même chemin (`.png` → `.webp`) ; les `.svg`
  sont copiés tels quels.

### Icônes et portraits

```sh
# icônes et portraits
tools/vrf/Source2Viewer-CLI.exe -i <jeu>/game/citadel/pak01_dir.vpk -f panorama/images/heroes/,panorama/images/upgrades/ -o extract/images -d
```

`test3d/` : page de contrôle qui charge un `.glb` avec three.js 0.186 (le chargeur du wiki D&D) et en fait une capture
(`node test3d/capture.mjs <chemin de chrome.exe>`).

## Site

Application React + Vite dans `app/` : accueil, liste et fiche des héros (stats, progression par niveau, capacités), comparatif des héros, annonces officielles de Valve (`/news`, notes de patch tirées de Steam), statistiques de parties classées (source [deadlock-api.com](https://deadlock-api.com), échantillon des 30 derniers jours, rafraîchi chaque jour par la mise à jour automatique) : par héros (taux de victoire, de sélection, de bannissement, KDA, âmes, dégâts, précision, matchups, alliés ; `scripts/build-stats.mjs` → `data/stats.json`), objets les plus achetés, ordre des capacités, victoires par rang et courbe de partie d'un héros (`scripts/build-stats-more.mjs` → `data/stats-heroes.json`), achats et impact de chaque objet (`data/stats-items.json`), page Statistiques (`data/stats-game.json` : durée, rangs, origine des âmes). Une passe complète lit environ 9 Go côté API (budget partagé : `scripts/dl-api.mjs` l'étale). Les tendances sur 4 mois (`data/stats-trends.json`) sont quotidiennes, les contre-objets (`data/stats-counters.json`, environ 5 Go à eux seuls) hebdomadaires. Autres fichiers : historique des patchs par héros et objet tiré des notes de Valve (`scripts/build-history.mjs` → `data/history.json`, et `data/home.json` pour l'accueil), index de la recherche globale (`scripts/build-search.mjs` → `data/i18n/<langue>/search.json`), carte (`scripts/build-map.mjs` → `data/map.json` et `data/map/`, positions et images de deadlock-api.com, PV des fichiers du jeu). Pages `/tiers` (calculée dans le navigateur) et `/map`, boutique (une adresse par objet, variantes Améliorée et Corrompue). Les
données (`data/`) et les médias (`media/`) ne sont pas copiés dans le site construit : le serveur de développement les
sert depuis la racine du dépôt, et en production le serveur web doit servir `/data/` et `/media/` à côté de `dist/`.

```
npm run dev                                     # http://localhost:5188/
npm run typecheck
npm run build      # dist/ (pre-rendu complet)
```

L'adresse publique (balises canonical, hreflang, Open Graph, sitemaps) est https://deadlock.jlcs.dev ; la variable
`SITE_URL` la remplace si besoin. La construction fait trois passes : le client Vite, le rendu serveur
(`app/src/entry-server.tsx` vers `dist-ssr/`), puis `scripts/prerender.mjs`, qui écrit une page HTML complète par adresse
et par langue (17 langues × accueil, héros, objets, soit environ 3 700 pages), `sitemap.xml` (un sitemap par langue
dans `sitemaps/`), `robots.txt` et `404.html` (non indexée). Une page vide ou en erreur arrête la construction.

nginx, par exemple :

```nginx
root /chemin/vers/Deadlock/dist;
location /data/  { root /chemin/vers/Deadlock; }
location /media/ { root /chemin/vers/Deadlock; }
location / { try_files $uri $uri/index.html =404; }
error_page 404 /404.html;
```

### En production

https://deadlock.jlcs.dev. Sur le serveur, le dépôt est cloné dans `/opt/docker/appdata/deadlock` ; le conteneur
`deadlock` (`deploy/compose.yml`, `deploy/Caddyfile`) sert `site/{dist,data,media}`, et le Caddy principal du serveur
y renvoie `deadlock.jlcs.dev`.

### Mise à jour automatique

`deploy/auto-maj.sh`, lancé par cron (`15,45 * * * *`), réglages dans `deploy/auto-maj.env` (modèle :
`deploy/auto-maj.env.example`) :

- **nouveau build du jeu** : le numéro de changement Steam est lu anonymement ; s'il a bougé, le numéro de build est lu
  avec la session Steam (l'appli est en *prerelease*, invisible sans compte). Même compte et même volume de session
  que le wiki D&D, avec un verrou commun (`/opt/docker/appdata/.steam.lock`). SteamCMD met le jeu à jour dans
  `deadlock-game/`, puis, dans l'image `deploy/updater` (Node + Source2Viewer-CLI Linux 21.2) :
  `build-all.mjs --models` (données, images, modèles, `media/`), garde-fou `deploy/gate.mjs` (rien de perdu par
  rapport au site en ligne, un modèle et toutes les images pour chaque héros), `npm run build` ;
- **nouveau commit sur `origin/main`** : même chaîne sans Steam (`build-all.mjs --no-extract`) ;
- **nouvelle annonce Steam** : l'identifiant de la dernière annonce officielle (fil `ISteamNews`, sans compte) est comparé ;
  s'il est nouveau, `scripts/build-news.mjs` met à jour `data/news.json` (fusion avec l'historique déjà gardé), le site
  est reconstruit et publié, et `data/news.json` est poussée sur `main` ;
- **publication** : `site/dist`, `site/data` (sans `raw/`) et `site/media` sont préparés à côté puis échangés par
  renommage ; les données de chaque build sont archivées dans `deadlock-archive/<build>.tar.gz` ; après un nouveau build,
  `data/` est commitée et poussée sur `main` (« data: patch du jeu, build … ») : faire `git pull` avant de travailler ;
- **notifications** Discord : début, mise en ligne, échec. Un échec ne touche pas au site en ligne.

Tout passe par le dossier de travail `deadlock-build/` (clone de `origin/main`, `extract/`, `media/`). Commandes :
`--check` (état), `--rebuild` ou `deploy/build.sh` (republier le code), `--init` (extraction complète comparée à
`data/` du dépôt, sans publier), `--publish`, `--force`. Si la session Steam expire, se reconnecter comme pour le
wiki D&D (même volume `steam-cfg`).

`/` renvoie vers la langue du navigateur ; les anciennes adresses `?item=` renvoient vers `/items/<objet>`.

Libellés : ceux du jeu viennent de `data/i18n/<langue>/ui.json` (`scripts/build-ui.mjs`, appelé par build-all) ;
ceux écrits pour le site sont dans `app/src/i18n/{site,home,shop,more}.ts`, pour les 17 langues. Système visuel : `DESIGN.md`.

# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Même socle que le wiki Dark and Darker du même auteur (Modules/D&D) : React + Vite + react-router-dom, TypeScript,
three.js pour la 3D. Le wiki D&D ajoute un serveur Fastify + SQLite ; pour Deadlock, la présence d'une API est
à décider (les données sont aujourd'hui des JSON statiques dans data/). Hébergement : le même serveur que le wiki D&D,
déployé de la même façon.

## Users

Joueurs de Deadlock du monde entier, dans les 17 langues que le jeu traduit (english, brazilian, czech, french,
german, indonesian, italian, japanese, koreana, latam, polish, russian, schinese, spanish, thai, turkish, ukrainian).
Ils viennent vérifier une valeur exacte (dégâts, temps de recharge, coût d'un objet, effet d'une amélioration),
comprendre un héros ou un objet, ou voir un héros en 3D. Usage typique : entre deux parties, ou sur un second
écran pendant une partie.

## Product Purpose

Un wiki de fans de Deadlock (Valve) dont toutes les données viennent directement des fichiers du jeu, extraites
et reconstruites automatiquement à chaque patch. Succès : un joueur trouve la valeur exacte et à jour plus vite
qu'ailleurs, dans sa langue.

## Positioning

Données exactes tirées des fichiers du jeu, et non saisies à la main : valeurs, descriptions remplies avec les
vrais chiffres, textes officiels du jeu dans ses 17 langues, mis à jour à chaque patch. Modèles 3D de chaque héros
dans le navigateur, en pose d'attente arme en main. Des sites existent déjà (deadlock.wiki, sites de statistiques
de parties) : la différence revendiquée est l'exactitude, la fraîcheur, le multilingue complet et la 3D.

## Operating Context

- Chaîne de données : `node scripts/build-all.mjs --models` (voir README.md) produit `data/heroes.json`,
  `data/items.json`, `data/abilities.json`, `data/i18n/<langue>/`, et les médias web dans `media/`.
- Le jeu est en accès anticipé : patchs fréquents, héros ajoutés ou refaits. Le site doit encaisser des données
  qui changent (héros nouveaux, textes manquants, valeurs provisoires).
- Le même auteur maintient le wiki Dark and Darker ; habitudes partagées (déploiement, i18n, visionneuse 3D).

## Capabilities and Constraints

- Pages prévues : accueil, liste et fiche des héros (statistiques, capacités et leurs améliorations, visionneuse 3D),
  boutique des objets (catégories arme / vitalité / esprit, paliers 1 à 5, coûts, composants).
- 44 héros jouables, dont 2 au statut `experimental` (Violet, Baba) à signaler comme tels. 173 objets, 176 capacités.
- Textes : les fichiers i18n n'ont pas de repli sur l'anglais ; un champ absent est un texte manquant dans le jeu.
  16 héros récents n'ont ni rôle ni style de jeu dans les textes du jeu. Les descriptions contiennent du HTML du jeu
  et des emplacements `{s:Prop}` remplis par `scripts/render-desc.mjs`.
- Modèles 3D : environ 6 Mo par héros (`media/models/<héros>.glb`, géométrie quantifiée, textures WebP). Les
  matériaux `extras.blend = "additive"` doivent être rendus en mélange additif ; `media/models/manifest.json`
  donne la pose d'attente (`idle`) de chaque héros.
- Statistiques de parties (depuis le 2026-12-10) : elles ne sont pas dans les fichiers du jeu, elles viennent de deadlock-api.com (échantillon de parties classées) et sont toujours présentées avec leur source et leur date.
- Nom du site : Deadlock Companion (décidé le 2026-12-08). Non décidé : domaine, présence d'une API serveur.

## Brand Commitments

Nom : Deadlock Companion, toujours accompagné de la mention « wiki de fans non officiel ». Site de fans non officiel : ne pas reprendre le nom ni le logo
de Deadlock ou de Valve comme s'il s'agissait d'un site officiel.

## Evidence on Hand

- Données du jeu : `data/` (versionné), médias : `media/` (régénérables, non versionnés).
- Portraits, icônes d'objets et de capacités, logos de noms de héros (SVG) : `media/images/panorama/images/...`.
- Aucun témoignage, chiffre d'audience ni partenaire : ne pas en inventer.

## Product Principles

1. La valeur exacte d'abord : un chiffre affiché vient des fichiers du jeu, avec son unité, jamais arrondi au point
   de mentir.
2. À jour ou rien : ce qui vient d'un patch apparaît sans intervention manuelle ; ce qui manque dans le jeu est
   montré comme manquant, pas comblé.
3. Chaque langue est une langue de premier rang : aucune page n'est pensée en anglais puis traduite.
4. Rapide entre deux parties : trouver un héros ou un objet en quelques secondes, y compris sur téléphone.
5. La 3D sert à reconnaître et apprécier un héros, sans ralentir l'accès aux chiffres.

## Accessibility & Inclusion

Écritures variées (latin, cyrillique, thaï, chinois simplifié, japonais, coréen) : la typographie et les mises en
page doivent les supporter. Pas d'exigence de norme particulière établie.

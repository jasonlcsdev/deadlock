---
name: Deadlock Companion
description: Wiki de fans non officiel de Deadlock, données exactes tirées des fichiers du jeu, en 17 langues, chaque héros présenté comme un arcane de tarot.
colors:
  ink: "#141210"
  ultramarine: "#1f3f8f"
  ochre: "#e2b33a"
  vermilion: "#c8361f"
  vermilion-deep: "#a52a17"
  cold-white: "#eef0f1"
  paper: "#f6f7f8"
  paper-lit: "#ffffff"
  rule: "#cfccc4"
  mute: "#5d5a54"
typography:
  display:
    fontFamily: "Big Shoulders Display, Roboto Condensed, Avenir Next Condensed, Arial Narrow, sans-serif"
    fontSize: "clamp(48px, 5.4vw, 84px)"
    fontWeight: 800
    lineHeight: 0.85
    letterSpacing: "0.02em"
  arcanum-number:
    fontFamily: "Big Shoulders Inline Display, Big Shoulders Display, sans-serif"
    fontSize: "56px"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "0.04em"
  banner:
    fontFamily: "Big Shoulders Display, Roboto Condensed, Arial Narrow, sans-serif"
    fontSize: "44px"
    fontWeight: 800
    lineHeight: 0.9
    letterSpacing: "0.02em"
  headline:
    fontFamily: "Big Shoulders Display, Roboto Condensed, Arial Narrow, sans-serif"
    fontSize: "22px"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "0.02em"
  title:
    fontFamily: "Big Shoulders Display, Roboto Condensed, Arial Narrow, sans-serif"
    fontSize: "18px"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "0.02em"
  lead:
    fontFamily: "Archivo Variable, Archivo, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.4
  body:
    fontFamily: "Archivo Variable, Archivo, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.4
    fontFeature: "tnum"
  prose:
    fontFamily: "Archivo Variable, Archivo, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.55
  value:
    fontFamily: "Archivo Variable, Archivo, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 700
    lineHeight: 1.4
    fontFeature: "tnum"
  label:
    fontFamily: "Archivo Variable, Archivo, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 600
    lineHeight: 1.4
  caption:
    fontFamily: "Archivo Variable, Archivo, system-ui, sans-serif"
    fontSize: "11px"
    fontWeight: 400
    lineHeight: 1.25
rounded:
  none: "0px"
spacing:
  hair: "4px"
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "20px"
  xl: "24px"
  gutter: "40px"
  gutter-phone: "16px"
components:
  bar:
    backgroundColor: "{colors.ultramarine}"
    textColor: "{colors.cold-white}"
    height: "56px"
    padding: "0 40px"
  nav-link-active:
    backgroundColor: "{colors.cold-white}"
    textColor: "{colors.ultramarine}"
    rounded: "{rounded.none}"
    padding: "7px 14px"
  input-search:
    backgroundColor: "{colors.cold-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    height: "36px"
    padding: "0 12px 0 34px"
  button-action:
    backgroundColor: "{colors.cold-white}"
    textColor: "{colors.vermilion}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "5px 12px"
  button-action-hover:
    backgroundColor: "{colors.vermilion}"
    textColor: "{colors.cold-white}"
  button-flip:
    backgroundColor: "{colors.vermilion}"
    textColor: "{colors.cold-white}"
    rounded: "{rounded.none}"
    padding: "6px 11px"
  button-flip-hover:
    backgroundColor: "{colors.vermilion-deep}"
    textColor: "{colors.cold-white}"
  tab:
    textColor: "{colors.vermilion}"
    rounded: "{rounded.none}"
    padding: "8px 18px"
  tab-active:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.cold-white}"
    rounded: "{rounded.none}"
    padding: "8px 18px"
  segment:
    backgroundColor: "{colors.cold-white}"
    textColor: "{colors.vermilion}"
    rounded: "{rounded.none}"
    padding: "6px 14px"
  segment-active:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.cold-white}"
  badge:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "5px 12px"
  badge-type:
    backgroundColor: "{colors.ultramarine}"
    textColor: "{colors.cold-white}"
  badge-experimental:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.cold-white}"
  pane-header:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.cold-white}"
    typography: "{typography.title}"
    padding: "6px 12px"
  ability-slot:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    height: "66px"
  ability-slot-number:
    backgroundColor: "{colors.ochre}"
    textColor: "{colors.ink}"
    width: "44px"
  ability-slot-number-selected:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ochre}"
  arcanum-banner:
    backgroundColor: "{colors.ochre}"
    textColor: "{colors.ink}"
    typography: "{typography.banner}"
    rounded: "{rounded.none}"
  arcanum-card-mini:
    backgroundColor: "{colors.cold-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "6px"
---

# Design System: Wiki Deadlock

## Overview

**Creative North Star: "Les Arcanes"**

Chaque héros est un arcane numéroté du tarot de Marseille transposé dans le New York occulte de Deadlock. La carte (numéro romain, image, bandeau du nom) est l'objet signature : grande et collante à gauche de la fiche, réduite en jeu de cartes étalé sur la liste. Tout le reste est un tableau d'imprimeur : trait noir de gravure plein, aplats au pochoir outremer et ocre, angles droits, chiffres tabulaires alignés à droite.

La densité est celle d'un outil de consultation : le visiteur vient entre deux parties lire une valeur exacte. Le premier écran montre à la fois la carte, le nom et les tableaux de statistiques. La couleur porte une fonction, jamais de la décoration : le vermillon dit « ceci se clique », l'ocre dit « rang et numérotation », l'encre marque l'état courant. Aucune ombre, aucun arrondi, aucun dégradé : la profondeur vient des filets et des aplats.

Le système refuse la fiche de wiki sombre à onglets et grille de portraits, le néon sur noir, et toute imitation de l'interface officielle de Deadlock.

**Key Characteristics:**
- Carte-arcane : cadre d'encre 3 px, numéro romain en Big Shoulders Inline, image sur fond outremer, bandeau du nom ocre.
- Filets d'encre pleins (3 px pour les cadres majeurs, 2 px pour les éléments, 1 px couleur filet pour les lignes de tableau), angles droits partout.
- Vermillon réservé au cliquable ; l'élément courant (onglet, segment, capacité) passe à l'encre.
- Ocre pour le rang et la numérotation : rampe de rang, numéros de capacité I à IV, bandeaux de nom, emplacements de valeur.
- Chiffres tabulaires Archivo, alignés à droite, unité collée en gris.
- 17 langues de premier rang, y compris cyrillique, thaï, chinois, japonais, coréen.

## Colors

Une encre de gravure, deux aplats au pochoir et un rouge d'action sur un blanc froid : la palette du tarot de Marseille, chaque couleur liée à un rôle.

### Primary
- **Vermillon d'action** (vermilion) : uniquement ce qui se clique. Liens, onglets et segments non sélectionnés, sélecteur de tri, bouton « Copier les valeurs », bouton « Retourner · 3D », anneau de focus (3 px), curseur de saisie, bordure d'une carte de la liste au survol.
- **Vermillon profond** (vermilion-deep) : survol des liens et du bouton de retournement.

### Secondary
- **Outremer de pochoir** (ultramarine) : le bandeau de navigation, le fond des images d'arcane et de la scène 3D, le badge de type, l'en-tête de la rangée des paliers.

### Tertiary
- **Ocre de rang** (ochre) : rang et numérotation. Marqueur de la rampe de rang, case du numéro de capacité, bandeau du nom sur la carte, emplacements de valeur dans les descriptions, marque du logo, sélection de texte.

### Neutral
- **Encre de gravure** (ink) : texte, tous les filets et cadres, en-têtes de tableau en aplat, état courant (onglet, segment, capacité, badge « Expérimental »).
- **Blanc froid** (cold-white) : fond de page, texte sur aplats sombres, fond des cartes et des contrôles.
- **Papier** (paper) : intérieur des tableaux, badges et cases de capacité, un ton au-dessus du fond.
- **Papier éclairé** (paper-lit) : survol et sélection des cases de capacité, survol des segments.
- **Filet** (rule) : lignes entre les rangées de tableau et sous le fil d'Ariane.
- **Gris d'unité** (mute) : unités, sous-titres, fil d'Ariane, légende de rang, texte manquant.

### Named Rules
**The Vermilion Clicks Rule.** Le vermillon n'apparaît que sur ce qui se clique. Rien d'autre (titre, rang, alerte, décor) ne le porte.

**The Ink Marks Now Rule.** L'élément courant n'est jamais vermillon : onglet actif, segment pressé et capacité choisie passent en aplat d'encre (texte blanc froid, ou numéro ocre sur encre pour la capacité) et perdent le curseur de clic.

**The Ochre Counts Rule.** L'ocre est réservé au rang et à la numérotation : marqueur de rampe, numéros d'arcane et de capacité, bandeaux de nom, emplacements de valeur.

## Typography

**Display Font:** Big Shoulders Display 700/800 (avec Roboto Condensed, Avenir Next Condensed, Arial Narrow)
**Inline Font:** Big Shoulders Inline Display 800, pour les numéros (arcane, capacité, paliers T1 à T3)
**Body Font:** Archivo Variable (avec Archivo, system-ui)
**Cyrillic Display:** Oswald 700 (sous-ensemble cyrillique)

**Character:** Une capitale condensée d'affiche de foire pour les noms et les numéros, une grotesque sobre à chiffres tabulaires pour tout ce qui se lit et se compare. Big Shoulders, Big Shoulders Inline, Archivo et Oswald (cyrillique) sont auto-hébergées via fontsource ; le chinois, le japonais, le coréen et le thaï passent par les polices du système (Hiragino, Yu Gothic, Malgun Gothic, Microsoft YaHei, PingFang, Leelawadee, Noto) déclarées par `:lang()`.

### Hierarchy
- **Display** (800, clamp 48 à 84 px, 34 à 48 px sur téléphone, interligne 0,85, capitales) : nom du héros, titre de la liste (44 à 72 px).
- **Arcanum number** (Inline 800, 56 px, 22 px sur téléphone ; 24 px sur la liste) : numéro romain en tête de carte.
- **Banner** (800, 44 px, 17 px sur téléphone ; 19 px sur la liste) : nom dans le bandeau ocre de la carte.
- **Headline** (800, 22 px) : nom de la capacité ouverte, précédé de son numéro Inline ocre (24 px).
- **Title** (800, 18 px, capitales) : en-têtes d'encre des tableaux et des paliers.
- **Lead** (400, 17 px) : rôle du héros sous le nom, 60ch au plus ; chapeau de biographie à 19 px.
- **Body** (400, 14 px, interligne 1,4, chiffres tabulaires) : interface et lignes de tableau.
- **Prose** (400, 15 px, interligne 1,55, 75ch au plus) : descriptions de capacité ; biographie à 16 px, 70ch.
- **Value** (700, 14 px, tabulaire, aligné à droite) : la valeur, son unité collée en 500 gris d'unité.
- **Label** (600, 13 px) : badges, boutons, étiquettes.
- **Caption** (400, 11 px, gris d'unité) : légende de rang sous la rampe.

### Named Rules
**The Tabular Value Rule.** Tout chiffre est tabulaire (activé sur le corps), aligné à droite, en 700, avec son unité collée en 500 gris d'unité ; jamais arrondi au-delà de trois décimales.

**The Cyrillic Weight Rule.** En russe et en ukrainien, le display passe à Oswald 700, interlettrage 0,01em : Big Shoulders n'a pas de cyrillique.

**The Missing Is Shown Rule.** Un texte absent des fichiers du jeu s'affiche avec la marque « manquant » : italique gris d'unité, soulignement tireté 1 px, libellé « Texte absent du jeu » dans la langue. Jamais comblé par l'anglais ni par un texte inventé.

## Layout

Fiche héros en deux colonnes : carte de 360 px collante sous le bandeau (hauteur clamp 560 à 780 px), colonne principale fluide, gouttière de 40 px, largeur maximale 1520 px, marges latérales de 40 px. Les statistiques de base et l'arme sont deux tableaux côte à côte (écart 20 px) ; dessous, la rangée des quatre capacités I à IV (écart 12 px), puis le panneau de la capacité ouverte avec ses paliers T1 à T3 côte à côte à même échelle (colonne d'en-tête de 150 px).

La liste est un jeu de cartes étalé en grille auto-remplie (cartes de 150 px minimum, écart 18 × 16 px), sous un en-tête fileté de 3 px portant le titre, le compte, les segments de type et le tri.

Sous 900 px : bandeau replié (navigation masquée, recherche sur toute la largeur), marges de 16 px ; la carte se réduit à 124 px à côté du nom et ne s'agrandit que retournée sur la 3D (70vh, 540 px au plus) ; tableaux en une colonne, capacités en deux colonnes, paliers empilés ; cartes de liste de 104 px minimum.

Rythme : 4, 8, 12, 16, 20, 24 et 40 px. Bandeau de 56 px, fil d'Ariane de 40 px, lignes de tableau de 33 px.

## Elevation & Depth

Le système est plat. Aucune ombre portée : la profondeur vient des filets d'encre emboîtés (cadre 3 px, sous-cadres 2 px) et du contraste entre aplats (encre, outremer, ocre) et papier. Le seul volume est le retournement de la carte-arcane en 3D (perspective 1600 px, rotation de 180° en 0,7 s sur `cubic-bezier(.16, 1, .3, 1)`) ; la carte de la liste se soulève de 3 px au survol. Les deux mouvements disparaissent avec `prefers-reduced-motion`.

### Named Rules
**The Engraved Depth Rule.** Un plan se distingue par son filet et son aplat, jamais par une ombre.

## Shapes

Angles droits partout (0 px), y compris les champs de saisie et les listes déroulantes dont l'apparence native est retirée. Filets pleins d'encre : 3 px pour les cadres majeurs (carte, bandeau, sous les onglets et l'en-tête de liste), 2 px pour les éléments (tableaux, badges, boutons, cases), 1,5 px pour les petits signes (rampe, emplacements de valeur, pastilles). Les segments se joignent par chevauchement de leurs filets (−2 px). Silhouette récurrente : le rectangle vertical de la carte en trois étages (numéro, image, bandeau).

## Components

### Buttons
Des étiquettes encadrées, nettes, sans relief.
- **Shape:** angles droits, filet d'encre 2 px.
- **Action** (« Copier les valeurs ») : fond blanc froid, texte vermillon 600 13 px ; au survol, aplat vermillon et texte blanc froid (0,15 s).
- **Retourner · 3D** : aplat vermillon, texte blanc froid 700 12 px, icône de flèches tournantes en SVG ; survol vermillon profond. Posé sur l'image de la carte, pleine largeur sous la carte sur téléphone.
- **Focus :** anneau vermillon 3 px décalé de 2 px, sur tout élément focalisable.

### Chips
- **Badges :** papier, filet d'encre 2 px, 600 13 px. Type de héros en aplat outremer ; « Expérimental » (Violet, Baba) en aplat d'encre. Complexité en pastilles carrées de 10 px, pleines en encre.
- **Segments de type (liste) :** groupe de cases jointes, texte vermillon sur blanc froid ; segment pressé en aplat d'encre.
- **Étiquettes de biographie :** filet d'encre 2 px, 600 13 px, sans fond.

### Cards / Containers
- **Tableau (pane) :** filet d'encre 2 px, fond papier, en-tête en aplat d'encre (titre Big Shoulders 18 px à gauche, précision 12 px à droite). Lignes séparées par un filet 1 px, libellé à gauche, valeur tabulaire à droite, rampe de rang dans une colonne de 140 px (96 px sur téléphone).
- **Carte de liste :** filet d'encre 3 px, fond blanc froid, padding 6 px ; numéro romain, image sur outremer, bandeau ocre ; au survol, filet vermillon et soulèvement de 3 px. Le marqueur « Expérimental » est une étiquette d'encre dans le coin de l'image.

### Inputs / Fields
- **Recherche :** blanc froid, filet d'encre 2 px, 36 px de haut, loupe SVG d'encre à gauche ; focus par l'anneau vermillon.
- **Langue :** sur le bandeau, fond outremer, filet et texte blanc froid 700, triangle blanc froid ; chaque langue est écrite dans sa propre langue.
- **Tri :** fond blanc froid, filet d'encre, texte vermillon 600, triangle d'encre.

### Navigation
Bandeau outremer collant de 56 px, filet d'encre 3 px dessous, texte blanc froid. Liens de navigation en 600 avec filet transparent ; survol par filet blanc froid ; lien actif en case blanc froid à texte outremer. Fil d'Ariane de 40 px en 13 px gris d'unité, page courante en encre 600. Onglets : texte vermillon souligné au survol, onglet actif en aplat d'encre posé sur le filet de 3 px.

### Carte-arcane
L'objet signature. Cadre d'encre 3 px sur blanc froid, padding 10 px, trois étages sertis de filets 2 px : case du numéro romain (Inline, 64 px), image du héros sur fond outremer (cadrée par le haut), bandeau ocre du nom (Big Shoulders 44 px). Le bouton « Retourner · 3D » la fait pivoter sur son verso, qui garde numéro et bandeau et remplace l'image par la scène 3D (fond outremer, glisser pour tourner, modèle chargé seulement au premier retournement).

### Rampe de rang
Située à côté de chaque valeur. Une barre de 10 px (filet d'encre 1,5 px, fond blanc froid) représente l'échelle fixe min..max commune aux héros jouables, avec un trait médian d'encre ; un seul marqueur ocre de 7 × 15 px cerclé d'encre donne la position. Aucun remplissage. Dessous, la légende 11 px gris d'unité « rang r sur n · k ex æquo » (le second terme seulement s'il y a égalité), traduite dans les 17 langues.

### Case de capacité
Grille de 44 px + texte, 66 px de haut au moins, filet d'encre 2 px, fond papier. Numéro romain Inline sur aplat ocre, séparé par un filet ; nom 15 px, temps de recharge ou « Passive » en 12 px gris d'unité. Survol : papier éclairé et nom vermillon. Sélection : papier éclairé, numéro ocre sur aplat d'encre, nom en encre.

## Do's and Don'ts

### Do:
- **Do** réserver le vermillon (vermilion) aux liens, onglets, segments, boutons et au focus ; marquer l'élément courant en aplat d'encre.
- **Do** utiliser l'ocre (ochre) pour le rang et la numérotation seulement.
- **Do** afficher toute valeur en chiffres tabulaires alignés à droite, unité collée en gris d'unité, et la situer avec la rampe de rang à échelle fixe min..max et sa légende « rang r sur n · k ex æquo ».
- **Do** prendre les libellés du jeu dans `data/i18n/<langue>/ui.json` et n'écrire dans `app/src/i18n/site.ts` que les libellés propres au site, pour les 17 langues.
- **Do** montrer un texte absent du jeu avec la marque `.missing`, sans repli sur l'anglais.
- **Do** tenir les angles droits et les filets d'encre pleins (3 / 2 / 1,5 / 1 px) sur tout nouvel élément.
- **Do** auto-héberger les polices latines et cyrilliques via fontsource ; déclarer les polices du système pour le CJK et le thaï par `:lang()`.
- **Do** garder pour les images publiées leur provenance : portraits et icônes de capacité tirés du jeu (`media/images/panorama/...`, convertis en WebP par `scripts/optimize-media.mjs`), modèles 3D tirés des fichiers du jeu par `scripts/build-models.mjs`, favicon dessinée (`app/public/favicon.svg`).

### Don't:
- **Don't** colorer en vermillon un élément non cliquable, ni l'élément courant.
- **Don't** remplir la rampe de rang comme une jauge ni changer son échelle d'un héros à l'autre.
- **Don't** ajouter d'ombre, d'arrondi ni de dégradé décoratif.
- **Don't** reprendre l'interface officielle de Deadlock, le néon sur noir, ni la fiche de wiki sombre à onglets.
- **Don't** afficher un chiffre absent des fichiers du jeu (coûts en points des améliorations, builds, taux de victoire).

## Open Items

Points soulevés par la revue de finition, non décidés par l'utilisateur. Ils ne sont pas des règles du système.

- **Portraits (décidé le 2026-12-08) :** les cartes gardent les portraits peints du jeu ; pas de planches gravées. La gravure reste dans le trait des cadres, pas dans l'image.
- **Nom du site (décidé le 2026-12-08) :** « Deadlock Companion », toujours suivi de « wiki de fans non officiel » (visible aussi sur téléphone). Le bandeau et le fil d'Ariane sont alignés sur le conteneur des pages (1520 px, marges de 40 px).
- **Polices d'affichage CJK auto-hébergées :** le chinois, le japonais et le coréen (et le thaï) affichent les noms en polices du système ; une police d'affichage auto-hébergée reste à décider.

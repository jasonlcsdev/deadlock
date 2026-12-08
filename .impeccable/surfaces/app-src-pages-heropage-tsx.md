---
version: 1
slug: "app-src-pages-heropage-tsx"
primary_target: "app/src/pages/HeroPage.tsx"
related_targets: []
---

# Fiche héros

Mode : Operate (le visiteur vérifie une valeur exacte, comprend un héros, le regarde en 3D). Ordinateur et téléphone à égalité. Le héros et ses chiffres partagent le premier écran.

Audience et tâche : joueurs de Deadlock dans les 17 langues du jeu, entre deux parties ou sur un second écran. Trouver PV, DPS, temps de recharge, effet d'une amélioration ; voir le héros en 3D.

Contraintes : pas de style néon sur noir, pas d'air de wiki générique ; ne jamais imiter l'interface officielle de Deadlock ; aucun chiffre ni fait absent des données (pas de coût en points des améliorations, pas de builds) ; textes manquants dans le jeu montrés comme manquants ; Violet et Baba marqués « expérimental ».

Esquisse retenue : .impeccable/mocks/decision/assigned.html

## Direction contract

THESIS: Chaque héros est un arcane numéroté du New York occulte de Deadlock : sa carte (portrait du jeu dans un cadre au trait de gravure, numéro, bandeau du nom) se retourne sur son modèle 3D, et ses chiffres exacts s'alignent à côté en tableaux. Refuse la fiche de wiki sombre à onglets et grille de portraits.

OWN-WORLD: Tarot de Marseille : trait noir de gravure (#141210), aplats au pochoir outremer #1f3f8f (bandeau de navigation et cadres), ocre #e2b33a (classement, rangs), vermillon #c8361f réservé à ce qui se clique, sur un blanc froid #eef0f1. Noms et chiffres d'arcane en Big Shoulders Display / Inline, interface en Archivo à chiffres tabulaires. Filets noirs pleins, angles droits.

STORY: Le visiteur reconnaît le héros d'un coup d'œil (carte, nom, rôle), lit ses valeurs sans chercher, situe chaque valeur parmi les 44 héros, puis lit ses capacités et leurs trois paliers. Il retourne la carte pour voir le modèle 3D.

FIRST VIEWPORT: Bandeau outremer en haut (nom du site, Héros, Objets, recherche, langue). Fil d'Ariane. À gauche, la carte-arcane (≈360 px de large, ≈ toute la hauteur utile) avec le contrôle « Retourner · 3D ». À droite : nom en grande capitale condensée, rôle, badges (type, complexité, statut), onglets, puis tableau des statistiques avec rampe de rang ocre, bloc de l'arme, et la rangée des quatre capacités I à IV.

FORM: Les Arcanes (tarot), candidat 5 de ma liste ordonnée. seed:afb56d7dd49fc776. Raises : vermillon réservé au cliquable (de l'application grand public) ; rampe de rang fixe commune aux 44 héros (de l'atlas céleste) ; paliers T1-T3 côte à côte à même échelle (du folio botanique) ; chiffres tabulaires alignés à droite, unité collée (de la jaquette de cassette). Interaction signature : la carte qui se retourne du portrait au modèle 3D.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

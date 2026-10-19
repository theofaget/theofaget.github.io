# Portfolio Théo Faget — direction artistique

## 1. Analyse du profil

Ce qui distingue Théo d'un autre élève ingénieur énergie :

| Élément | Pourquoi c'est différenciant |
|---|---|
| 73 postes sources audités (Enedis) | Infrastructure critique, terrain, données : l'industrie réelle |
| 8ᵉ sur 45 écuries (Formula Student) | Classement international mesurable, dès la 1ʳᵉ participation |
| Porteur et chef de projet d'AdviCEMS, équipe de 6 | Initiative, PMO, direction technique : la trajectoire « chef de projet » |
| Bourse UMN + Passeport nucléaire | Ouverture vers le nucléaire et les grands projets scientifiques |
| NTNU Ålesund (Norvège) | International, smart buildings, stockage, appels d'offres |
| G2E ING : audits, DPE, chiffrage, client | Double compétence technique et affaires |

**Storytelling** : « du modèle au terrain ». Théo modélise des systèmes (microgrid, ACV, thermique),
les confronte au réel (postes sources, visites de bâtiments) et organise les équipes qui les font
exister. Le site ne le dit jamais en slogan : il le montre par la forme d'un **dossier d'ingénierie**.

## 2. Concept : la planche technique

Le site est composé comme un jeu de **planches de dessin technique**. Conventions réelles du métier,
détournées en langage graphique :

- **Cadre de planche** : un trait fin cadre en permanence la fenêtre, avec des repères de coupe aux coins.
- **Cartouche** : le bloc d'informations des plans (n° de planche, échelle, date, indice) devient le
  porte-métadonnées du site (spécialité, statut, coordonnées).
- **Cotes** : les lignes de cotation mesurent les chiffres clés au lieu de les décorer.
- **Nomenclature** : la liste des pièces d'un plan devient la matrice des compétences.
- **Gantt** : le parcours est présenté comme un planning de projet, l'outil de pilotage que Théo utilise.
- **Le chiffre devient la quantité dessinée** : 73 postes, ce sont 73 carrés ; 8ᵉ sur 45, ce sont 45 traits dont un rempli.

## 3. Tokens

### Couleurs (5)
| Nom | Hex | Rôle |
|---|---|---|
| Calque | `#E4E5E0` | fond principal : papier calque gris froid, ni crème ni blanc |
| Encre | `#101722` | texte, traits, sections sombres |
| Graphite | `#575E69` | texte secondaire (contraste AA sur calque) |
| Signal | `#FFC20E` | accent unique : jaune de signalisation industrielle (RAL 1003), toujours en aplat, jamais en texte sur fond clair |
| Trait | `#B7BAB3` | filets secondaires |

Choix : pas de bleu « blueprint », pas de crème/terracotta, pas de noir et vert acide. Le jaune
signal vient du marquage industriel et électrique (postes, halls, consignes), c'est le monde de Théo.

### Typographie (2 familles)
- **Archivo** (variable, axes largeur 62→125 et graisse 100→900) : titres, chiffres, interface.
  En *ultra-condensé* pour le monumental, en *étendu* pour les petites métadonnées de cartouche.
  Le changement contrôlé de typographie passe par l'axe de largeur, pas par une troisième police.
- **Newsreader** (serif éditoriale à corps optique) : textes de lecture et grandes phrases.
- Pas de monospace : les plans utilisent un lettrage technique, pas du code. L'Archivo étendu joue ce rôle.

Échelle fluide : méga (nom) 42vw, monumental clamp(4.5rem → 15rem), titre clamp(2.5rem → 6rem),
déclaration clamp(1.5rem → 2.4rem), texte 1.1875rem / 1.55, interface 0.9375rem, cartouche 0.75rem.

### Grille et espacement
12 colonnes, gouttière `clamp(1rem, 2vw, 2rem)`, marges `clamp(1.25rem, 5vw, 6rem)`, largeur max 1760px.
Espacement par paliers de 0,5rem ; respiration de section `clamp(6rem, 14vw, 13rem)`.
**Radius : 0.** C'est un langage architectural : seul le curseur est rond.

### Mouvement
Une seule séquence orchestrée : au chargement, le cadre se trace et les lettres FAGET montent de leur masque.
Ensuite, uniquement :
- lettres du nom qui s'épaississent sous le curseur, ou dérivent très lentement (14 s) au repos ;
- cotes qui se tracent quand un chiffre entre à l'écran ;
- balayage jaune au survol des dossiers ;
- transition de page native (View Transitions) entre les dossiers.
Courbe unique `cubic-bezier(.2,.7,0,1)`, durées 0,6 à 1,2 s. `prefers-reduced-motion` coupe tout.

## 4. Les 3 composants

1. **Planche** : en-tête de section avec numéro monumental, titre et cartouche de métadonnées.
2. **Cote** : chiffre monumental, unité en serif italique, ligne de cotation qui se trace, légende,
   et option *tally* (la quantité dessinée).
3. **Dossier** : ligne-panneau de projet pleine largeur, avec balayage jaune au survol ; en version
   « vedette », elle occupe un écran entier avec schéma.

## 5. Structure

```
index.html
 01 Accueil      affiche : phrase serif, portrait, FAGET monumental, cartouche, bandeau de coordonnées
 02 Profil       split : numéro collant / 3 phrases courtes + ce que je cherche
 03 Missions     narration collante : à gauche la cote change (56 → 73), à droite les missions G2E puis Enedis
 04 Projets      section encre : AdviCEMS en panneau vedette + dossiers Formula Student et ce site
 05 Parcours     Gantt 2022–2027
 06 Compétences  nomenclature : matrice compétences × missions (uniquement les liens établis)
 07 Contact      adresse e-mail monumentale, copier, CV, LinkedIn
dossiers/*.html  études de cas : Contexte → Problème → Rôle → Méthode → Décisions → Résultats
```

Mobile (pensé à part, pas en version dégradée) : FAGET passe à la verticale le long du bord droit,
le Gantt devient une pile de pistes, la narration collante laisse place à une figure par mission,
et l'index latéral devient un menu plein écran numéroté.

## 6. Revue contre les poncifs

- Grand chiffre + petit libellé + dégradé : remplacé par la *cote* (le trait mesure) et le *tally* (la quantité dessinée).
- Étiquettes en capitales espacées au-dessus de chaque titre : supprimées, les métadonnées vivent dans le cartouche, en bas de casse étendue.
- Séparateurs « A · B · C » et flèches → : absents.
- Numérotation 01–07 : conservée, car c'est réellement une suite de planches (la demande l'exige, et le concept la justifie).
- Filets fins et radius zéro : assumés, car c'est la grammaire du dessin technique, la demande parle de « bordures architecturales ».

# Portfolio Théo Faget — direction artistique

## 1. Analyse du profil

Ce qui distingue Théo d'un autre élève ingénieur énergie :

| Élément | Pourquoi c'est différenciant |
|---|---|
| 73 postes sources audités (Enedis) | Infrastructure critique, terrain, données : l'industrie réelle |
| Premier bilan carbone d'une monoplace (Formula Student) | 229 kg CO₂e analysés, écurie 8ᵉ sur 41 en Concept Class |
| Porteur et chef de projet d'AdviCEMS, projet à six élèves-ingénieurs | Initiative et organisation : la trajectoire « chef de projet » |
| Bourse UMN + Passeport nucléaire | Ouverture vers le nucléaire et les grands projets scientifiques |
| NTNU Ålesund (Norvège) | International, smart buildings, stockage, appels d'offres |
| G2E ING : audits, DPE, chiffrage, client | Double compétence technique et affaires |

**Storytelling** : « du modèle au terrain ». Théo modélise des systèmes (bâtiment, ACV, thermique),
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
- **Le chiffre devient la quantité dessinée** : 73 postes, ce sont 73 carrés ; 229 kg CO₂e, c'est une barre découpée par poste. Un chiffre sans contexte n'a pas sa place.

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
- transition de page native (View Transitions) entre les dossiers ;
- sur un dossier : le titre monte de son masque et réagit au curseur comme FAGET, un trait jaune suit la lecture sur le bord du cadre, et les images se révèlent une fois ;
- partout : rideau jaune entre les pages, réticule de dessin avec coordonnées, règle graduée sur le cadre, mots qui montent de leur masque, numéros qui se remplissent de jaune, axe de largeur d'Archivo au survol, ligne « Aujourd'hui » sur le Gantt, aperçu d'image sur la liste des dossiers, bandeau lié à la vitesse de défilement.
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
 02 Profil       synoptique (css/profil.css, js/profil.js) : qui je suis, ce qui m'alimente en dehors de l'école, plan « Où trouver quoi »
 03 Stages       narration collante : à gauche la cote change (B à A, puis 73 postes), à droite les missions et leurs livrables
 04 Projets      section encre : ADVICEMS en panneau vedette + dossiers Formula Student et ce site
 05 Parcours     Gantt 2022–2027
 06 Compétences  nomenclature : matrice compétences × missions (uniquement les liens établis)
 07 Contact      adresse e-mail monumentale, copier, CV, LinkedIn
dossiers/*.html  fiches courtes : couverture, essentiel, 2 à 4 actions, planche, phrase à retenir
```

Une fiche se comprend en moins d'une minute. L'essentiel (contexte, rôle, résultat) arrive dès le deuxième écran,
sur fond encre. Chaque action tient en deux ou trois lignes, à côté d'une image qui reste à l'écran le temps de la lire.

Mobile (pensé à part, pas en version dégradée) : FAGET passe à la verticale le long du bord droit,
le Gantt devient une pile de pistes, et une barre fixe garde le CV, l'e-mail et l'appel sous le pouce.

### Refonte du 1er novembre 2026 : cette organisation remplace le schéma ci-dessus

```
index.html
 Accueil       phrase, 3 compétences, 2 boutons, portrait, FAGET, cartouche
 01 Projets    panneau CEA avec faisceaux, puis 4 cartes identiques (type, nom, mon rôle, résultat)
 02 Compétences celles du CV (expertises, management), chacune reliée à ses projets
 03 Profil     qui je suis, Gantt du parcours, ce qui m'alimente, après le stage
 04 Contact    e-mail, téléphone, CV, LinkedIn
dossiers/*.html  couverture, contexte / mon rôle / résultat, ce que j'ai fait, photos, aller plus loin
dossiers/cea-lmj.html  couverture, tir du laser au défilement, puis le même plan
```

Navigation unique : Projets, Profil, CV (téléchargement direct), Contact. L'index latéral, le menu plein écran,
le bandeau et le plan « Où trouver quoi » sont supprimés.

**Le hall noir** : la page CEA passe entière sur fond encre. Deux couleurs n'existent que là, dans le dessin du laser :
infrarouge `#FF4A2A` et ultraviolet `#A78BFF`. Ces lumières étant invisibles, ces couleurs sont une convention, indiquée sur la page.
Le jaune signal reste l'unique accent de l'interface.

**Lenis** rend le défilement fluide sur tout le site, sauf au tactile et si le visiteur préfère moins de mouvement.

### Décembre 2026 : textes resserrés, stages réunis, nouveaux projets

```
index.html
 Accueil       phrase, 2 boutons, portrait, THÉO / FAGET sur deux lignes, cartouche
 01 Projets    panneau CEA avec faisceaux, puis 6 cartes identiques sur 3 colonnes :
               AdviCEMS, G2E, Enedis, Formula Student, Startpage, Ce portfolio
 02 Compétences les 8 du CV reliées aux projets, roue des 16 outils du CV
 03 Profil     qui je suis, Gantt du parcours, après le stage
 04 Contact    e-mail, téléphone, CV, LinkedIn
dossiers/cea-lmj.html      le stage CEA : couverture, le tir du laser au défilement, puis le stage
dossiers/experiences.html  couverture avec frise 2025–2027, puis une fiche par stage (G2E, Enedis),
                           puis le bandeau de fin (.case-next, fond encre) « Laser Mégajoule » vers la page CEA
dossiers/advicems.html     maquette 3D de l'école, dépliant, capture de l'outil
dossiers/formula-student.html  photos, puis mon rapport à télécharger
dossiers/startpage.html    l'appli, puis comment elle est faite (schéma, chiffres, technologies)
dossiers/ce-site.html      vue éclatée, couleurs, caractères, la roue en petit
                           (ces cinq pages finissent aussi par le bandeau .case-next, vers la page suivante)
cv/                        le CV en page web, et son PDF
en/                        la version anglaise, page pour page, CV compris (en/cv/)
```

- **Le nom, sur deux lignes** (23/12) : THÉO au-dessus de FAGET, à la même taille, en Archivo étroit (62 %),
  dans les 8 colonnes à gauche du portrait, centré en hauteur entre les boutons et le cartouche (rangées 2 à 4).
  FAGET ne traverse plus la page et le prénom n'est plus un petit libellé.
  `main.js` règle la taille : le mot le plus long remplit sa colonne, sans empiéter sur la phrase et le cartouche.
  Les lettres montent toujours de leur masque, ligne par ligne, et s'épaississent sous le curseur.
  Au téléphone, les deux lignes passent sous le portrait, à l'horizontale.

- **Une fiche de stage = un écran** (`.xp1`, `css/textes.css`) : en-tête (numéro, nom, sous-titre, période / durée / lieu)
  à gauche, image à droite (mosaïque G2E, transformateur et 73 carrés), puis 4 phases et le résultat.
  Réglée pour 1440 × 900 et 1366 × 768.
- **Le hall noir reste** : la page CEA garde le tir du laser, avec ses deux couleurs conventionnelles (infrarouge, ultraviolet).
  Elle passe sur les textes de décembre : couverture CEA/CESTA, le tir, l'objectif, puis « Ce que je vais faire ».
- **Navigation** : Projets, Profil, CV (la page du CV, avec le PDF à télécharger), Contact, puis FR | EN.
  Les boutons « Télécharger le CV » donnent le PDF directement.
- **Retirés** : le DPE de l'Esterel, « Ce qui m'alimente », le détail écrit du bilan carbone,
  la section IA et les captures du portfolio. Ils restent dans le commit `aa98fa9`.
- **Mêmes conventions pour les ajouts** : filets, cartouche, radius 0, images en gris qui reprennent leurs couleurs au survol.

## 6. Revue contre les poncifs

- Grand chiffre + petit libellé + dégradé : remplacé par la *cote* (le trait mesure) et le *tally* (la quantité dessinée).
- Étiquettes en capitales espacées au-dessus de chaque titre : supprimées, les métadonnées vivent dans le cartouche, en bas de casse étendue.
- Séparateurs « A · B · C » et flèches → : absents.
- Numérotation 01–07 : conservée, car c'est réellement une suite de planches (la demande l'exige, et le concept la justifie).
- Filets fins et radius zéro : assumés, car c'est la grammaire du dessin technique, la demande parle de « bordures architecturales ».

# Portfolio Théo Faget : direction artistique

## 1. L'idée

Montrer les projets sous la forme où un recruteur les découvre : des pages web.
L'accueil tient en une image. Un portable, entouré de cinq fenêtres de navigateur, une par projet.
Chaque fenêtre est une vraie mini-page et un lien ; le portable porte l'introduction.
Sous la scène, seulement qui est Théo et comment le joindre. Les projets se trouvent dans les fenêtres et dans le menu Projets.

Le fil : « du modèle au terrain ». Théo modélise des systèmes (bâtiment, bilan carbone, thermique),
les confronte au réel (postes sources, visites de bâtiments) et organise les équipes qui les font exister.

Fond blanc cassé, noir, rien d'autre : la couleur vient des photos.

## 2. Couleurs

| Variable | Hex | Rôle |
|---|---|---|
| `--bg` | `#F4F4F2` | fond : blanc cassé |
| `--paper` | `#FFFFFF` | fenêtres et cartes |
| `--ink` | `#1C1B1A` | texte |
| `--ink-2` | `#6E6C68` | texte secondaire |
| `--line` | `#E3E2DE` | filets |
| `--dark` | `#2D2A28` | boutons, cartes sombres (contact, chiffres de Startpage) |
| `--night` | `#121212` | fonds noirs : logo inversé, couche 3 de la vue éclatée, feuille du stage CEA |

Exception voulue : les trois points des barres de fenêtre gardent leurs couleurs habituelles
(`#FF5F57`, `#FEBC2E`, `#28C840`). Photos, captures et dépliant gardent les leurs.

La page « Ce portfolio » présente tout cela sous forme de charte graphique (section `id="charte"`).

## 3. Typographie

- **Newsreader** (serif) : titres, grandes phrases, chiffres. En italique pour les numéros (01, « 2 sur 6 »).
- **Archivo** (sans) : texte, interface, petites étiquettes en capitales espacées (PÉRIODE, PROFIL).

Deux familles, auto-hébergées. Pas de troisième police ; les valeurs techniques de la charte (HEX, RVB, tailles) sont en monospace système.

## 4. Composants

1. **La fenêtre de navigateur** (`.bw`, `.win`) : barre à trois points et adresse. C'est la signature du site :
   fenêtres de l'accueil, couverture de chaque page projet, plaques de la vue éclatée.
2. **La carte** : blanche, arrondi de 12 px, ombre douce. En version sombre pour le contact.
   **La feuille** : une carte de 22 px d'arrondi, une par stage, compacte pour tenir dans un écran (1366 × 768 compris) :
   le nom (2 à 2,9 rem) et les faits à gauche, la photo à droite, les quatre missions en cartes dessous.
3. **Le bouton pilule** : noir plein pour l'action principale (le CV), contour pour le reste.
   Les étiquettes (outils, compétences) reprennent la pilule en petit.
4. **Le menu Projets** : une liste de cinq pages (Expériences professionnelles, AdviCEMS, Formula Student, Startpage,
   Ce portfolio) ; miniature, titre en serif, type et année. La page en cours est marquée.
   L'en-tête ne garde que Profil, Projets, la langue et CV.
5. **Le sélecteur de langue** : FR | EN dans une pilule à filet, la langue de la page sur fond blanc.
   Sur téléphone, le nom à côté du monogramme s'efface pour lui laisser la place.

## 5. Mouvement

Une seule courbe : `cubic-bezier(.2, .7, 0, 1)`.
- Accueil : fenêtres et portable entrent une fois par visite, puis suivent légèrement la souris et le défilement.
- Partout : les blocs montent et apparaissent une fois, à leur arrivée à l'écran.
- D'une page à l'autre : la fenêtre cliquée devient la couverture de la page projet (View Transitions).
- Expériences professionnelles : les barres de la frise se tracent à l'arrivée ; un repère marque le jour.
- AdviCEMS : la maquette 3D tourne lentement ; on la fait pivoter au doigt, à la souris ou au clavier.
- Page « Ce portfolio » : les couches s'écartent au défilement ; un curseur et une légende pour les manipuler.

`prefers-reduced-motion` coupe tout : scène fixe, maquette et vue éclatée immobiles.

## 6. Structure

```
index.html        scène (portable + 5 fenêtres)
                  Profil : photo, phrase, faits clés, parcours, compétences
                  Contact : carte sombre, e-mail, téléphone, copier, CV, LinkedIn
dossiers/*.html   retour, type et année, titre, chapeau, infos, couverture dans une fenêtre,
                  Contexte / Mon rôle / Résultat, Ce que j'ai fait (2 à 4 actions, image et texte en alternance)
experiences.html  les trois stages sur une page : frise 2025-2027, puis une feuille par stage
                  (nom en grand, couverture, période, durée, lieu, 4 cartes, résultat, outils)
advicems.html     en plus : l'EIGSI en 3D, le dépliant de prospection, l'outil en capture
formula-student.html
                  en plus : les photos de l'écurie, puis le rapport à télécharger
startpage.html    l'appli : captures des fonctions, autres modules, schéma navigateur ⇄ Vercel ⇄ Supabase, chiffres
ce-site.html      la vue éclatée en grand, puis la charte graphique :
                  logo, couleurs, typographie, composants, mouvement
```

Chaque page a sa version anglaise dans `en/`, même structure, mêmes images.

Sur téléphone : la scène se resserre (les fenêtres latérales débordent de l'écran), le menu Projets
s'ouvre sur toute la largeur, les blocs passent en une colonne.

## 7. Règles d'écriture

- Une phrase, un fait. Pas de phrase de conclusion ni de « ce que j'en retiens ».
- Un chiffre seulement avec son contexte. Quand c'est possible, il est dessiné :
  73 postes, ce sont 73 carrés ; trois stages, trois barres sur une frise.
- Les images qui ne sont pas de Théo sont créditées.

## Historique

- Décembre 2026 : refonte « vitrine », fond blanc cassé et fenêtres de navigateur. Elle remplace la
  « planche technique » de l'automne 2026 (calque gris, encre, jaune signal, arrondis nuls, GSAP et Lenis).
- 22 décembre 2026 : une seule page Stages au lieu de trois (859 mots → 370), le rapport Formula Student complet,
  l'EIGSI en 3D et le dépliant sur AdviCEMS, la charte graphique sur « Ce portfolio ».
  Le tir du laser et la section sur l'IA sont retirés (ils restent dans l'historique git).
- 22 décembre 2026 : version anglaise de tout le site (`en/`), bouton FR | EN dans l'en-tête.
- 22 décembre 2026 : page « Expériences professionnelles » (frise et feuilles) à la place de « Stages », menu Projets à plat,
  plus de lien « projet suivant ». AdviCEMS : Pléiades, vraie photo du bâtiment, l'outil en fin de page, sans le pivot.
  Formula Student : le texte du rapport est retiré, le PDF reste. Nouvelle page Startpage.
- 23 décembre 2026 : feuilles des stages compactes (un stage par écran). AdviCEMS : « Le projet » et « Pourquoi »
  à la place de « Mon rôle ». Formula Student : « mon rapport ». L'ancienne version revient dans `v1/`,
  avec un sélecteur « Ancienne | Nouvelle » sur toutes les pages, le temps de choisir.

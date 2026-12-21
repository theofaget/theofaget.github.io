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
| `--dark` | `#2D2A28` | boutons, cartes sombres (contact, projet suivant) |
| `--night` | `#121212` | sections noires : le tir du laser, la méthode avec l'IA |

Exceptions voulues :
- les trois points des barres de fenêtre gardent leurs couleurs habituelles (`#FF5F57`, `#FEBC2E`, `#28C840`) ;
- dans le dessin du laser, infrarouge `#FF4A2A`, ultraviolet `#A78BFF`, source `#FFC20E`.
  Ces lumières sont invisibles : ces couleurs sont une convention, indiquée sur la page.

## 3. Typographie

- **Newsreader** (serif) : titres, grandes phrases, chiffres. En italique pour les numéros (01, « 2 sur 6 »).
- **Archivo** (sans) : texte, interface, petites étiquettes en capitales espacées (PÉRIODE, PROFIL).

Deux familles, auto-hébergées. Pas de troisième police ; le code de la section IA est en monospace système.

## 4. Composants

1. **La fenêtre de navigateur** (`.bw`, `.win`) : barre à trois points et adresse. C'est la signature du site :
   fenêtres de l'accueil, couverture de chaque page projet, plaques de la vue éclatée.
2. **La carte** : blanche, arrondi de 12 px, ombre douce. En version sombre pour le contact et le projet suivant.
3. **Le bouton pilule** : noir plein pour l'action principale (le CV), contour pour le reste.
   Les étiquettes (outils, compétences) reprennent la pilule en petit.
4. **Le menu Projets** : miniature, titre en serif, type et année. La page en cours est marquée.

## 5. Mouvement

Une seule courbe : `cubic-bezier(.2, .7, 0, 1)`.
- Accueil : fenêtres et portable entrent une fois par visite, puis suivent légèrement la souris et le défilement.
- Partout : les blocs montent et apparaissent une fois, à leur arrivée à l'écran.
- D'une page à l'autre : la fenêtre cliquée devient la couverture de la page projet (View Transitions).
- Page CEA : le tir avance avec le défilement ; au-dessus des sections noires, l'en-tête passe en noir.
- Page « Ce portfolio » : les couches s'écartent au défilement ; un curseur et une légende pour les manipuler.

`prefers-reduced-motion` coupe tout : scène fixe, image fixe du tir, vue éclatée immobile.

## 6. Structure

```
index.html        scène (portable + 5 fenêtres)
                  Profil : photo, phrase, faits clés, parcours, compétences
                  Contact : carte sombre, e-mail, téléphone, copier, CV, LinkedIn
dossiers/*.html   retour, type et année, titre, chapeau, infos, couverture dans une fenêtre,
                  Contexte / Mon rôle / Résultat, Ce que j'ai fait (2 à 4 actions, image et texte en alternance),
                  projet suivant
cea-lmj.html      en plus : le tir du laser, les phases du stage, ce que Théo y apporte, la galerie
ce-site.html      la vue éclatée en grand, puis la méthode avec l'IA :
                  la session de l'agent, Cadrer / Déléguer / Contrôler, qui fait quoi
```

Sur téléphone : la scène se resserre (les fenêtres latérales débordent de l'écran), le menu Projets
s'ouvre sur toute la largeur, les blocs passent en une colonne.

## 7. Règles d'écriture

- Une phrase, un fait. Pas de phrase de conclusion ni de « ce que j'en retiens ».
- Un chiffre seulement avec son contexte. Quand c'est possible, il est dessiné :
  73 postes, ce sont 73 carrés ; 229 kg CO₂e, une barre découpée par poste ; le DPE, des barres de B à A.
- Les images qui ne sont pas de Théo sont créditées.

## Historique

- Décembre 2026 : refonte « vitrine », fond blanc cassé et fenêtres de navigateur. Elle remplace la
  « planche technique » de l'automne 2026 (calque gris, encre, jaune signal, arrondis nuls, GSAP et Lenis).

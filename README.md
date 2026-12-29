# Portfolio Théo Faget

Site statique HTML / CSS / JavaScript, sans framework ni étape de compilation.
GSAP, ScrollTrigger, SplitText et Lenis arrivent par CDN (version figée) ; sans eux, tout reste lisible.
En ligne sur **https://theofaget.github.io** (GitHub Pages, branche `main`).
Direction artistique « planche technique » : voir `DESIGN.md`.

## Structure

```
index.html                Accueil : accueil (THÉO / FAGET sur deux lignes, à côté du portrait), projets (panneau CEA
                          « Lancer le tir » + 6 cartes), compétences, profil, contact
dossiers/                 Une page par sujet
  cea-lmj.html            Stage de fin d'études au CEA/CESTA : le tir du Laser Mégajoule dessiné au défilement,
                          puis le stage (#stage)
  experiences.html        Les stages G2E Ingénierie (#g2e) et Enedis (#enedis) : frise 2025-2027 (le CEA y renvoie
                          à sa page), puis une fiche par stage, un écran chacune, et en bas le bandeau
                          « Laser Mégajoule » vers la page CEA
  advicems.html           AdviCEMS : l'EIGSI en maquette 3D, ce que nous avons fait, le dépliant, l'outil (#outil)
  formula-student.html    Formula Student, puis mon rapport à télécharger (#rapport)
  startpage.html          Startpage, mon appli de gestion : ce qu'elle fait, puis comment elle est faite
  ce-site.html            Ce portfolio : la vue éclatée, couleurs, caractères, la roue en petit
  stages.html, g2e.html, enedis.html
                          Anciennes adresses : elles renvoient vers experiences.html et la bonne fiche
                          (stages.html#cea et experiences.html#cea vers cea-lmj.html)
en/                       La version anglaise : mêmes pages, mêmes noms (en/index.html, en/dossiers/…, en/cv/)
cv/
  index.html              Le CV en page web, avec FR | EN et « Télécharger le PDF »
  CV-Theo-Faget.pdf       Le même CV en PDF, imprimé depuis cv/index.html
  photo.jpg               La photo du CV (le CV anglais utilise la même)
en/cv/
  index.html              Le CV en anglais, même mise en page
  CV-Theo-Faget-EN.pdf    Son PDF, imprimé depuis en/cv/index.html
css/
  tokens.css              LE design system : couleurs, typo, grille, mouvement
  fonts.css               Déclaration des polices
  main.css                Composants et mises en page
  profil.css              Section Profil de l'accueil
  laser.css               Page CEA : le hall noir et le tir au défilement
  textes.css              Ajouts de décembre 2026 : fiches de stage, mosaïque, maquette 3D, dépliant, rapport,
                          schéma de Startpage, cartes sur 3 colonnes, petite roue, sélecteur FR | EN
  ce-site.css             Page « Ce portfolio » : vue éclatée, couleurs, caractères
js/
  main.js                 Interactions, Lenis, rideau entre les pages, faisceaux, tally, roue des logiciels,
                          repère « Aujourd'hui » des frises, copie de l'adresse
  laser.js                Le tir du laser, dessiné sur un canvas au défilement (rythme : tableau T en tête de fichier ;
                          libellés anglais : tableau EN)
  maquette.js             La maquette 3D d'AdviCEMS, en WebGL, sans bibliothèque
  ce-site.js              La vue éclatée
fonts/                    Archivo et Newsreader, auto-hébergées (licence OFL)
images/                   theo.jpg (portrait), bureau-*, logos/, un dossier par projet
docs/                     Le rapport Formula Student en PDF
favicon.svg, apple-touch-icon.png
og.jpg, og-en.jpg         Aperçu affiché quand on partage le lien, en français et en anglais
```

## Deux langues

Chaque page existe en français (à la racine) et en anglais (dans `en/`).
**Une modification de contenu se fait dans les deux fichiers** : `dossiers/experiences.html` et `en/dossiers/experiences.html`, etc.
- Les pages anglaises utilisent les mêmes images, CSS et JS, avec un `../` de plus dans les chemins.
- Le sélecteur FR | EN de l'en-tête (`.lang`) mène à la même page dans l'autre langue ; l'ancre suit (`#g2e`, `#outil`…).
- Chaque `<head>` déclare les deux versions (`hreflang`), pour les moteurs de recherche.
- Les textes écrits par les scripts (« Adresse copiée », « Aujourd'hui », les libellés et les valeurs du tir du laser)
  suivent la langue de la page (`<html lang>`).
- Le CV existe dans les deux langues : les pages anglaises mènent à `en/cv/` et leurs boutons « Download CV »
  donnent `en/cv/CV-Theo-Faget-EN.pdf`.
- Restent en français dans les deux versions : le dépliant AdviCEMS, le schéma Pléiades, la capture de l'outil
  et celles de Startpage. Le rapport Formula Student (PDF) est en anglais.

## Le CV

- `cv/index.html` est le CV en HTML, `en/cv/index.html` sa traduction anglaise, avec la même mise en page.
  Le lien « CV » de l'en-tête ouvre la page de la langue du site ; les boutons « Télécharger le CV » donnent
  directement le PDF. En haut de chaque CV, FR | EN passe à l'autre langue.
- Pour le modifier : changer les deux fichiers, puis refaire les deux PDF. Ouvrir chaque page dans Chrome, Ctrl+P,
  destination « Enregistrer au format PDF », marges « Aucune », cocher « Graphiques d'arrière-plan »,
  et enregistrer sous `cv/CV-Theo-Faget.pdf` et `en/cv/CV-Theo-Faget-EN.pdf` (mêmes noms). La barre du haut ne s'imprime pas.
- **Chaque CV doit tenir sur sa page A4** : la feuille coupe sans prévenir ce qui dépasse en bas. Après un ajout,
  vérifier que la dernière ligne (« Smart buildings… ») est toujours visible ; l'anglais, plus long, déborde plus vite.
- Sur téléphone, la page A4 se réduit à la largeur de l'écran (petit script en bas de chaque CV).

## Travailler dans VSCode

1. Fichier → Ouvrir le dossier… → `theofaget.github.io`.
2. Installer l'extension **Live Server**, puis clic droit sur `index.html` → « Open with Live Server ».
   Une vraie adresse plutôt qu'un double-clic : les polices et la maquette 3D en ont besoin.
3. Pour changer une couleur, une taille ou un espacement partout : `css/tokens.css`.

## Modifier le contenu

- **Une carte de projet** : section `id="projets"` de `index.html`. Le panneau noir du CEA, puis 6 cartes `<a class="pj">`
  (type, nom, deux lignes, lien) dans `.pj-grid--3`, 3 par ligne sur ordinateur.
- **Le stage CEA** : `dossiers/cea-lmj.html`. Couverture, le tir, puis l'objectif (`id="stage"`) et « Ce que je vais faire ».
  La page entière est sur fond encre (`<body class="case case--laser" data-theme="encre">`).
- **Le tir du laser** : textes des six étapes dans la section `.laser-run` de `dossiers/cea-lmj.html` (et de la page anglaise) ;
  dessin, rythme (tableau `T`) et libellés du dessin dans `js/laser.js`. Les chiffres viennent de la description publique
  de l'installation par le CEA, citée en bas de page.
- **Un stage G2E ou Enedis** : un bloc `<section class="xp1" id="…">` de `dossiers/experiences.html` : numéro, nom, sous-titre,
  période / durée / lieu, image, 4 cases « Ce que j'ai fait », puis résultat (facultatif) et outils.
  Chaque fiche est réglée pour tenir dans un écran d'ordinateur : garder les textes courts.
- **La frise des stages** : couverture de `dossiers/experiences.html`. Chaque barre porte `--from` et `--to` en années
  depuis 2025 (0,42 = début juin 2025) ; `data-from="2025"` et `data-years="3"` règlent le repère « Aujourd'hui ».
- **Une page projet** : même plan partout. Couverture et cartouche, l'essentiel, « Ce que nous avons fait » (2 à 4 actions),
  puis les photos, et en bas le bandeau « Projet suivant » (`.case-next`). La suite fait le tour des six pages :
  Expériences, CEA, AdviCEMS, Formula Student, Startpage, Ce portfolio, puis retour aux Expériences.
- **Les compétences** : section `id="competences"` de `index.html`, mêmes intitulés que le CV (« Expertises », « Management »),
  chacun avec un lien vers le projet concerné. Si le CV change, les changer aussi ici, en français et en anglais.
- **La roue des logiciels** : même section, un `<li>` par logiciel : les 16 outils du CV, dans le même ordre. `data-name` et `data-use`
  remplissent le centre de la roue. Logos dans `images/logos/`. La petite roue de `dossiers/ce-site.html` est une copie :
  la mettre à jour aussi. La taille des cases (`--tile`, 10,6 % de la roue, dans `css/main.css`) est réglée pour 16 outils :
  la réduire si on en ajoute.
- **La maquette 3D** (AdviCEMS) : `<div class="maquette" data-maquette="…/eigsi">`. Les lettres A, B, C sont
  des `<span data-bat>` : leur position 3D est dans `eigsi.json`, `js/maquette.js` les suit à l'écran.
  Sans WebGL, l'image fixe reste.
- **Le dépliant** : `dossiers/advicems.html`, images `depliant-recto.jpg` et `depliant-verso.jpg`.
- **Le rapport Formula Student** : section `id="rapport"` de `dossiers/formula-student.html`, lien vers le PDF de `docs/`.
- **Startpage** : `dossiers/startpage.html`. Le schéma « Comment c'est fait » est en HTML (`.archi1`), les chiffres
  en `.sp1-nums`. Captures dans `images/startpage/`.
- **La vue éclatée** : section `.eclate` de `dossiers/ce-site.html`, une `.eclate-plate` et un bouton `data-layer` par couche.
- **Le portrait** : `images/theo.jpg` (942 × 1408). Changer aussi `width` et `height` dans `index.html` si la taille change.
- **La photo du bureau** : section `id="contact"` de `index.html`, fichiers `images/bureau-800` et `bureau-1600`, en WebP et en JPG.

Règle d'écriture : chaque phrase apporte un fait. Pas de phrase de conclusion, pas de chiffre sans contexte.

## Ajouter des photos

Dans une page projet, chaque action a une image, dans un bloc `<figure class="action-fig">` (modèle : `dossiers/advicems.html`).
- Pour changer une photo : `src`, `alt`, `width`, `height` et la légende.
- Photo : `action-fig`, recadrée et passée en gris. Plan ou capture : ajouter `action-fig--drawing`, l'image reste entière.
- Sur GitHub, respecter exactement les majuscules et minuscules des noms de fichiers.
- Format conseillé : JPG, 2000 px de large au maximum, moins de 500 Ko (compresser sur squoosh.app).

## Ajouter un projet

1. Dupliquer une page de `dossiers/` et changer le contenu. Garder la page courte : 2 à 4 actions.
2. Ajouter une carte `<a class="pj">` dans la section Projets de `index.html`.
3. Faire la page anglaise dans `en/dossiers/` et la carte dans `en/index.html`.
4. Créer `images/<nom-du-projet>/`.

## Droits et confidentialité

- **Stage CEA** : le site de Le Barp est un site de défense. Faire valider `dossiers/cea-lmj.html` par le tuteur.
- **Photos du LMJ** : autorisation confirmée par Théo le 1er novembre 2026. Elles viennent de www-lmj.cea.fr et www-dam.cea.fr, créditées © CEA. Garder la trace de cet accord.
- **Photos Formula Student** : elles viennent du site de l'EIGSI Formula Team, dont les mentions légales demandent une autorisation écrite de l'association.
- **Rapport Formula Student** : la carte des fournisseurs du PDF porte un filigrane de banque d'images (123RF).
- **Dépliant AdviCEMS** : travail de l'équipe ; seules les deux faces sont publiées, en image.
- **Photo du bâtiment et schéma Pléiades (AdviCEMS)** : tirés du rapport commun du projet S9 énergie de l'EIGSI (photo de drone,
  auteur non indiqué). Le schéma est dessiné d'après le calcul Pléiades sur le modèle de l'école, ce n'est pas une capture du logiciel.
- **Startpage** : captures de l'appli en ligne, vérifiées une à une, contenu personnel flouté (widgets de l'accueil, noms des
  camarades dans le planning). Ne jamais publier les Réglages (e-mail du compte), le Budget, le Bien-être, les Tâches, les Notes,
  les Documents, ni les écrans Après CEA et Gadgets.
- **Enedis** : ne publier que des photos autorisées (pas de schéma ni de document interne).
- **CV** : il affiche le téléphone et l'adresse e-mail de l'école, comme le reste du site.

## Mettre en ligne

GitHub Pages publie la branche `main`, dossier racine. Commit puis push (dans VSCode : Source Control → Commit → Sync) :
le site est à jour en 1 à 2 minutes.

Si l'adresse change, remplacer `https://theofaget.github.io` dans les balises `canonical`, `alternate` et `og:` de chaque page
(Ctrl+Shift+H dans VSCode pour remplacer partout).

## Qualité

- HTML sémantique, navigation au clavier, lien d'évitement, focus visible jaune et encre.
- `prefers-reduced-motion` : animations, curseur, rideau et défilement fluide désactivés ; la roue et la maquette ne bougent plus seules ;
  le tir du laser devient une image fixe au-dessus du texte des six étapes. Sans JavaScript, il reste le texte des six étapes.
- Le téléphone a ses propres compositions : nom sur deux lignes sous le portrait, frises en pistes, fiches de stage empilées,
  barre fixe CV, e-mail, appel.
- Une zone `data-theme="encre"` fait passer l'en-tête en clair sur fond noir quand elle passe dessous.
- Polices auto-hébergées. Seules GSAP et Lenis passent par un CDN, en version figée ; la page du CV charge Inter chez Google Fonts.

# Portfolio Théo Faget

Site statique en HTML, CSS et JavaScript : sans framework, sans bibliothèque externe, sans étape de compilation.
En ligne sur **https://theofaget.github.io** (GitHub Pages, branche `main`).
Direction artistique : voir `DESIGN.md`.

## Structure

```
index.html                Accueil : le portable entouré des 5 fenêtres, puis Profil et Contact
dossiers/                 Les pages, toujours le même plan
  experiences.html        Expériences professionnelles : frise, puis CEA/CESTA (#cea), G2E Ingénierie (#g2e), Enedis (#enedis)
  advicems.html           AdviCEMS : l'EIGSI en 3D, ce que nous avons fait, le dépliant, l'outil (#outil)
  formula-student.html    Formula Student, puis le rapport à télécharger (#rapport)
  startpage.html          Startpage, mon appli de gestion : fonctions, puis comment elle est faite
  ce-site.html            Ce portfolio : la vue éclatée, puis la charte graphique
  stages.html, cea-lmj.html, g2e.html, enedis.html
                          Anciennes adresses : elles renvoient vers experiences.html (et son ancre)
en/                       La version anglaise : mêmes pages, mêmes noms (en/index.html, en/dossiers/…)
v1/                       L'ancienne version (son design de novembre 2026, avec les textes de la nouvelle), pour comparer
css/
  fonts.css               Les polices
  base.css                Commun : couleurs, en-tête, menu Projets, boutons, fenêtre de navigateur, pied de page
  vitrine.css             Accueil
  dossier.css             Pages projet, dont la maquette 3D et le dépliant
  experiences.css         Page Expériences professionnelles : frise, feuilles des stages
  rapport.css             Formula Student : photos et bloc du rapport
  startpage.css           Page Startpage : captures, schéma, chiffres
  ce-site.css             Page « Ce portfolio » : vue éclatée, charte graphique
js/
  site.js                 Commun : en-tête, menu, apparitions, repère « Aujourd'hui » de la frise, copie de l'adresse
  vitrine.js              Accueil : entrée de la scène, profondeur qui suit la souris
  maquette.js             La maquette 3D, en WebGL, sans bibliothèque
  ce-site.js              La vue éclatée
  versions.js             Le sélecteur « Ancienne | Nouvelle », chargé par les pages des deux versions
fonts/                    Archivo et Newsreader, auto-hébergées (licence OFL)
images/                   theo.jpg, bureau-*, un dossier par projet
  advicems/eigsi.*        La maquette : géométrie (.bin), réglages (.json), ombre (-ombre.png), image fixe (-apercu.jpg)
docs/                     Le rapport Formula Student en PDF
cv/CV-Theo-Faget.pdf
favicon.svg, apple-touch-icon.png
og.jpg, og-en.jpg         Aperçu affiché quand on partage le lien, en français et en anglais
```

## Deux langues

Chaque page existe en français (à la racine) et en anglais (dans `en/`).
**Une modification de contenu se fait dans les deux fichiers** : `dossiers/experiences.html` et `en/dossiers/experiences.html`, etc.
- Les pages anglaises utilisent les mêmes images, CSS et JS, avec un `../` de plus dans les chemins.
- Le bouton FR | EN de l'en-tête (`.lang`) mène à la même page dans l'autre langue ; l'ancre suit (`#g2e`, `#outil`…).
- Chaque `<head>` déclare les deux versions (`hreflang`), pour les moteurs de recherche.
- Le CV n'existe qu'en français : les boutons anglais disent « Download CV (FR) ». Pour un CV anglais,
  ajouter `cv/CV-Theo-Faget-EN.pdf` et changer les liens CV des pages de `en/`.
- Restent en français dans les deux versions : le dépliant AdviCEMS, le schéma Pléiades, la capture de l'outil et celles de Startpage.
  Le rapport Formula Student (PDF) est en anglais.

## Deux versions, le temps de choisir

L'ancienne version du site (le design « planche technique » de novembre 2026, commit `716d80d`) est servie dans `v1/`.
Elle porte les mêmes textes que la nouvelle : seul le design change entre les deux.
Un sélecteur « Ancienne | Nouvelle » (`js/versions.js`) est posé sur chaque page des deux versions : en haut au centre
sur ordinateur, en bas à gauche sur téléphone (au-dessus des barres fixes). Il mène à la page équivalente de l'autre version
(les trois stages de `v1/` ↔ `experiences.html#cea`, `#g2e`, `#enedis` ; les autres pages ↔ la page du même nom).
- Les pages de `v1/` sont en `noindex` : les moteurs de recherche ne référencent que la nouvelle version.
- Les pages de `v1/` reprennent celles de `716d80d` : même habillage (en-tête, cadre, pied, composants),
  avec les textes de la nouvelle version. Les composants
  ajoutés (mosaïque, dépliant, maquette 3D, rapport, schéma de Startpage) sont dans `v1/css/textes.css`.
- Un texte changé dans la nouvelle version doit être reporté dans `v1/` tant que les deux coexistent.
- Retirés de `v1/` en décembre, comme dans la nouvelle version : le tir du laser, le DPE de l'Esterel, les loisirs
  (« Ce qui m'alimente »), le détail du bilan carbone, la section IA et les captures du portfolio. Ils restent dans `716d80d`.
- **Une fois la version choisie** : supprimer `v1/` et `js/versions.js`, et retirer la ligne `versions.js` des pages
  (le gabarit `page()` du générateur, `index.html`, puis reconstruire l'anglais). Si l'ancienne gagne, la remettre à la racine.

## Travailler dans VSCode

1. Fichier → Ouvrir le dossier… → `theofaget.github.io`.
2. Installer l'extension **Live Server**, puis clic droit sur `index.html` → « Open with Live Server ».
   Une vraie adresse plutôt qu'un double-clic : les polices, la maquette 3D et les transitions de page en ont besoin.
3. Couleurs, polices, arrondis et ombres communs : variables en tête de `css/base.css`.

## Modifier le contenu

- **Les fenêtres de l'accueil** : `index.html`. Chaque fenêtre est un `<a class="win">` vers une page,
  avec une mini-page dessinée en HTML. Le portable contient la vraie introduction et le bouton CV.
- **Profil et contact** : sections `id="profil"` et `id="contact"` de `index.html`.
- **L'en-tête** : Profil, le menu Projets (une liste : Expériences professionnelles, AdviCEMS, Formula Student,
  Startpage, Ce portfolio), FR | EN et CV. Il est recopié dans les 12 pages (6 en français, 6 en anglais) :
  une modification, c'est 12 fichiers.
- **La frise des stages** : `<nav class="xp-frise">` de `dossiers/experiences.html`. Chaque ligne porte ses dates
  en `--s` et `--e` (en % de 2025 à 2027) ; `js/site.js` place le repère « Aujourd'hui ».
- **Un stage** : un bloc `<article class="xp" id="…">` de `dossiers/experiences.html` : nom, couverture, période,
  durée et lieu, 4 cartes « Ce que j'ai fait », puis résultat (facultatif) et outils. `is-night` met la feuille sur fond noir.
- **Une page projet** : même plan partout. Titre et chapeau, infos, couverture,
  Contexte / Mon rôle / Résultat, « Ce que nous avons fait » (2 à 4 actions). Pas de lien « projet suivant » : on passe par le menu.
- **La maquette 3D** (AdviCEMS) : `<div class="maquette" data-maquette="…/eigsi">`. Les lettres A, B, C sont
  des `<span data-bat>` : leur position 3D est dans `eigsi.json`, `js/maquette.js` les suit à l'écran.
  Sans WebGL, l'image fixe reste.
- **Le dépliant** : section `id="depliant"` de `dossiers/advicems.html`, images `depliant-recto.jpg` et `depliant-verso.jpg`.
- **L'outil AdviCEMS** : section `id="outil"` de `dossiers/advicems.html`, capture entière dans une fenêtre (`.shot`).
- **Le rapport Formula Student** : section `id="rapport"` de `dossiers/formula-student.html`, lien vers le PDF de `docs/`.
- **Startpage** : `dossiers/startpage.html`. Le schéma « Comment c'est fait » est en HTML (`.archi`), les chiffres en `.sp-nums`.
  Captures dans `images/startpage/`.
- **La vue éclatée** : section `.eclate` de `dossiers/ce-site.html`, une `.eclate-plate` et un bouton `data-layer` par couche.
- **La charte graphique** : section `id="charte"` de `dossiers/ce-site.html`. Elle affiche les valeurs de `css/base.css` :
  une couleur changée là se change aussi dans la charte.
- **Le CV** : remplacer `cv/CV-Theo-Faget.pdf` en gardant le même nom. Tous les boutons CV le téléchargent.

Règle d'écriture : chaque phrase apporte un fait. Pas de phrase de conclusion, pas de chiffre sans contexte.

## Ajouter des photos

Dans une page projet, chaque action a une image, dans un bloc `<figure class="work-fig">` (modèle : `dossiers/advicems.html`).
- Photo : `work-fig`, recadrée en 4:3.
- Plan ou capture : ajouter `work-fig--drawing`, l'image reste entière sur fond blanc.
- Schéma chargé de texte : `work-fig--chart`, affiché en entier sur une colonne plus large.
- Pour changer une image : `src`, `alt`, `width`, `height` et la légende.
- Sur GitHub, respecter exactement les majuscules et minuscules des noms de fichiers.
- Format conseillé : JPG, 2000 px de large au maximum, moins de 500 Ko (compresser sur squoosh.app).

## Ajouter un projet

1. Dupliquer une page de `dossiers/` et changer le contenu. Garder la page courte : 2 à 4 actions.
2. Ajouter le projet au menu Projets des 12 pages, et faire la page anglaise dans `en/dossiers/`.
3. Créer `images/<nom-du-projet>/`.

L'accueil a 5 fenêtres : un projet de plus se trouve par le menu, ou prend la place d'une fenêtre.

## Droits et confidentialité

- **Stage CEA** : le site de Le Barp est un site de défense. Faire valider le bloc `id="cea"` de `dossiers/experiences.html` par le tuteur.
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

## Mettre en ligne

GitHub Pages publie la branche `main`, dossier racine. Commit puis push (dans VSCode : Source Control → Commit → Sync) :
le site est à jour en 1 à 2 minutes.

Si l'adresse change, remplacer `https://theofaget.github.io` dans les balises `canonical`, `alternate` et `og:` de chaque page
(Ctrl+Shift+H dans VSCode pour remplacer partout).

## Qualité

- HTML sémantique, navigation au clavier, lien d'évitement, contour de focus visible.
- Sans JavaScript, tout reste lisible : le menu Projets est un `<details>`, la maquette devient son image fixe,
  la frise garde ses barres (sans le repère du jour).
- `prefers-reduced-motion` : plus d'animation ni de profondeur ; la maquette et la vue éclatée ne bougent plus seules.
- Transitions de page natives (View Transitions) : la fenêtre cliquée sur l'accueil devient la couverture de la page,
  ou celle du stage visé sur la page Expériences professionnelles.
- Une section avec `data-dark` fait passer l'en-tête en noir quand elle passe dessous.
- Polices auto-hébergées, aucune ressource externe.

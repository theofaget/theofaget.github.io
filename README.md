# Portfolio Théo Faget

Site statique en HTML, CSS et JavaScript : sans framework, sans bibliothèque externe, sans étape de compilation.
En ligne sur **https://theofaget.github.io** (GitHub Pages, branche `main`).
Direction artistique : voir `DESIGN.md`.

## Structure

```
index.html                Accueil : le portable entouré des 5 fenêtres de projets, puis Profil et Contact
dossiers/                 Une page par projet, toujours le même plan
  cea-lmj.html            Stage au CEA/CESTA, avec le tir du laser au défilement
  advicems.html           Projet AdviCEMS
  g2e.html                Stage G2E Ingénierie
  enedis.html             Stage Enedis
  formula-student.html    Projet Formula Student
  ce-site.html            Ce portfolio : la vue éclatée et la méthode avec l'IA
css/
  fonts.css               Les polices
  base.css                Commun : couleurs, en-tête, menu Projets, boutons, fenêtre de navigateur, pied de page
  vitrine.css             Accueil
  dossier.css             Pages projet
  laser.css               Page CEA : le tir
  ce-site.css             Page « Ce portfolio » : vue éclatée, section IA
js/
  site.js                 Commun : en-tête, menu, apparitions, copie de l'adresse, session de l'agent
  vitrine.js              Accueil : entrée de la scène, profondeur qui suit la souris
  laser.js                Le tir dessiné au défilement (rythme : tableau T en tête de fichier)
  ce-site.js              La vue éclatée
fonts/                    Archivo et Newsreader, auto-hébergées (licence OFL)
images/                   theo.jpg, bureau-*, un dossier par projet
cv/CV-Theo-Faget.pdf
favicon.svg, apple-touch-icon.png, og.jpg (aperçu affiché quand on partage le lien)
```

## Travailler dans VSCode

1. Fichier → Ouvrir le dossier… → `theofaget.github.io`.
2. Installer l'extension **Live Server**, puis clic droit sur `index.html` → « Open with Live Server ».
   Une vraie adresse plutôt qu'un double-clic : les polices et les transitions de page en ont besoin.
3. Couleurs, polices, arrondis et ombres communs : variables en tête de `css/base.css`.

## Modifier le contenu

- **Les fenêtres de l'accueil** : `index.html`. Chaque fenêtre est un `<a class="win">` vers une page projet,
  avec une mini-page dessinée en HTML. Le portable contient la vraie introduction et le bouton CV.
- **Profil et contact** : sections `id="profil"` et `id="contact"` de `index.html`.
- **Le menu Projets** : il est recopié dans l'en-tête de chacune des 7 pages. Une modification, c'est 7 fichiers.
- **Une page projet** : même plan partout. Titre et chapeau, infos (période, lieu, rôle), couverture,
  Contexte / Mon rôle / Résultat, « Ce que j'ai fait » (2 à 4 actions), projet suivant.
- **La méthode avec l'IA** : section `id="ia"` de `dossiers/ce-site.html`.
- **La vue éclatée** : section `.eclate` de `dossiers/ce-site.html`, une `.eclate-plate` et un bouton `data-layer` par couche.
- **Le tir du laser** : textes dans `dossiers/cea-lmj.html`, dessin et valeurs dans `js/laser.js`.
- **Les phases du stage CEA** : liste `.phases` dans `dossiers/cea-lmj.html`.
- **Le CV** : remplacer `cv/CV-Theo-Faget.pdf` en gardant le même nom. Tous les boutons CV le téléchargent.

Règle d'écriture : chaque phrase apporte un fait. Pas de phrase de conclusion, pas de chiffre sans contexte.

## Ajouter des photos

Dans une page projet, chaque action a une image, dans un bloc `<figure class="work-fig">` (modèle : `dossiers/g2e.html`).
- Photo : `work-fig`, recadrée en 4:3.
- Plan ou capture : ajouter `work-fig--drawing`, l'image reste entière sur fond blanc.
- Plan en hauteur ou coupé sur un bord : ajouter aussi `work-fig--excerpt`, il s'affiche en entier et ses bords s'effacent.
- Pour changer une image : `src`, `alt`, `width`, `height` et la légende.
- Sur GitHub, respecter exactement les majuscules et minuscules des noms de fichiers.
- Format conseillé : JPG, 2000 px de large au maximum, moins de 500 Ko (compresser sur squoosh.app).

## Ajouter un projet

1. Dupliquer une page de `dossiers/` et changer le contenu. Garder la page courte : 2 à 4 actions.
2. Mettre à jour le lien « Projet suivant » en bas de la page précédente.
3. Ajouter le projet au menu Projets des 7 pages.
4. Créer `images/<nom-du-projet>/`.

L'accueil a 5 fenêtres : un projet de plus se trouve par le menu, ou prend la place d'une fenêtre.

## Droits et confidentialité, avant toute mise en ligne

- **Stage CEA** : le site de Le Barp est un site de défense. Faire valider `dossiers/cea-lmj.html` par le tuteur avant publication.
- **Photos du LMJ** : autorisation confirmée par Théo le 1er novembre 2026. Elles viennent de www-lmj.cea.fr et www-dam.cea.fr, créditées © CEA. Garder la trace de cet accord.
- **Photos Formula Student** : elles viennent du site de l'EIGSI Formula Team, dont les mentions légales demandent une autorisation écrite de l'association.
- **Enedis** : ne publier que des photos autorisées (pas de schéma ni de document interne).

## Mettre en ligne

GitHub Pages publie la branche `main`, dossier racine. Commit puis push (dans VSCode : Source Control → Commit → Sync) :
le site est à jour en 1 à 2 minutes.

Si l'adresse change, remplacer `https://theofaget.github.io` dans les balises `canonical` et `og:` de chaque page
(Ctrl+Shift+H dans VSCode pour remplacer partout).

## Qualité

- HTML sémantique, navigation au clavier, lien d'évitement, contour de focus visible, blanc sur les fonds noirs.
- Sans JavaScript, tout reste lisible : le menu Projets est un `<details>`, le tir devient la liste des six étapes illustrées.
- `prefers-reduced-motion` : plus d'animation ni de profondeur, image fixe du tir, la vue éclatée ne bouge plus seule.
- Transitions de page natives (View Transitions) : la fenêtre cliquée sur l'accueil devient la couverture de la page projet.
- Polices auto-hébergées, aucune ressource externe.

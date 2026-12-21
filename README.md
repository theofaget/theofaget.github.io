# Portfolio Théo Faget

Site statique HTML / CSS / JavaScript, sans framework ni étape de compilation.
GSAP, ScrollTrigger, SplitText et Lenis arrivent par CDN ; sans eux, tout reste lisible.
Direction artistique « planche technique » : voir `DESIGN.md`.

## Structure

```
portfolio/
├── index.html              Accueil « vitrine » : portable + fenêtres de projets, projets, IA, profil, contact
│                           (styles : css/vitrine.css, script : js/vitrine.js, indépendants du reste)
├── dossiers/               Une page par projet, toujours le même plan
│   ├── cea-lmj.html        Stage prévu au CEA/CESTA, avec le tir du laser
│   ├── advicems.html       Projet AdviCEMS
│   ├── g2e.html            Stage G2E Ingénierie
│   ├── enedis.html         Stage Enedis
│   ├── formula-student.html Projet Formula Student
│   └── ce-site.html        Ce portfolio (lien discret dans le pied de page)
├── css/
│   ├── tokens.css          LE design system : couleurs, typo, grille, mouvement
│   ├── fonts.css           Déclaration des polices
│   ├── main.css            Composants et mises en page
│   ├── profil.css          Section Profil uniquement
│   ├── laser.css           Page CEA uniquement
│   └── ce-site.css         Page « Ce portfolio » : vue éclatée, partie sur l'IA
├── js/main.js              Interactions, Lenis, faisceaux de l'accueil
├── js/profil.js            Section Profil uniquement
├── js/laser.js             Le tir dessiné au défilement (rythme : tableau T en tête de fichier)
├── js/ce-site.js           La vue éclatée de la page « Ce portfolio »
├── fonts/                  Archivo + Newsreader, auto-hébergées (licence OFL)
├── images/                 theo.jpg + un dossier de photos par projet
├── cv/CV-Theo-Faget.pdf
├── favicon.svg, apple-touch-icon.png, og.jpg (aperçu de partage)
└── DESIGN.md               Analyse, concept, tokens, composants
```

## Travailler dans VSCode

1. Fichier → Ouvrir le dossier… → `portfolio`.
2. Installer l'extension **Live Server**, puis clic droit sur `index.html` → « Open with Live Server ».
   Utilise Live Server plutôt qu'un double-clic sur le fichier : les polices fonctionnent mieux avec une vraie adresse.
3. Pour changer une couleur, une taille ou un espacement partout : `css/tokens.css`.

## Modifier le contenu

- **L'accueil (la vitrine)** : `index.html`. Chaque fenêtre flottante est un `<a class="win">` vers une page projet ;
  le portable contient la vraie introduction. Couleurs et tailles en tête de `css/vitrine.css`.
- **La section IA** : `id="ia"` de `index.html` (la session de l'agent, les 3 étapes, qui fait quoi).

- **Une carte de projet** : section `id="projets"` de `index.html` (type, nom, mon rôle, résultat).
- **Une page projet** : même plan partout. Contexte, mon rôle, résultat, puis « Ce que j'ai fait », puis les photos.
- **La roue des logiciels** : section `id="competences"` de `index.html`, un `<li>` par logiciel. `data-name` et `data-use` remplissent le centre de la roue. Logos dans `images/logos/`.
- **Les captures du portfolio** : `images/ce-site/`, bandeaux `.shots-row` dans `dossiers/ce-site.html`.
- **Le tir du laser** : textes dans `dossiers/cea-lmj.html`, dessin et valeurs dans `js/laser.js`.
- **Les phases du stage** : liste `.phases` dans `dossiers/cea-lmj.html`.
- **La photo du bureau** : section `id="contact"` de `index.html`, fichiers `images/bureau-800` et `bureau-1600`, en WebP et en JPG.
- **La vue éclatée** : section `.eclate` de `dossiers/ce-site.html`, une `.eclate-plate` et un bouton `data-layer` par couche.
- **Le CV** : remplacer `cv/CV-Theo-Faget.pdf` en gardant le même nom. Tous les boutons le téléchargent.

## Ajouter des photos

Dans une page projet, chaque action a une image, dans un bloc `<figure class="action-fig">` (modèle : `dossiers/g2e.html`).
- Pour changer une photo, modifie `src`, `alt`, `width`, `height` et la légende.
- Photo : `action-fig`, recadrée et passée en gris. Plan ou capture : ajoute `action-fig--drawing`, l'image reste entière.
- Sur GitHub, respecte exactement les majuscules et minuscules des noms de fichiers.
- Format conseillé : JPG, 2000 px de large au maximum, moins de 500 Ko (compresser sur squoosh.app).

## Droits et confidentialité, avant toute mise en ligne

- **Stage CEA** : le site de Le Barp est un site de défense. Faire valider `dossiers/cea-lmj.html` par le tuteur avant publication.
- **Photos du LMJ** : autorisation confirmée par Théo le 1er novembre 2026. Elles viennent de www-lmj.cea.fr et www-dam.cea.fr, créditées © CEA. Garder la trace de cet accord.
- **Photos Formula Student** : elles viennent du site de l'EIGSI Formula Team, dont les mentions légales demandent une autorisation écrite de l'association.
- **Enedis** : ne publier que des photos autorisées (pas de schéma ni de document interne).

## Compléter le contenu

Cherche `à compléter` dans les fichiers (Ctrl+Shift+F dans VSCode) :
- AdviCEMS : les résultats chiffrés quand ils existeront.

Règle : pas de chiffre sans contexte. Un chiffre n'a sa place que s'il dit quelque chose au lecteur.

## Ajouter un projet

1. Dupliquer une page de `dossiers/`, changer le contenu. Garder la page courte : 2 à 4 actions.
2. Mettre à jour le lien « Projet suivant » en bas de la page précédente.
3. Ajouter une carte `<a class="pj">` dans la section Projets de `index.html`.
4. Créer `images/<nom-du-projet>/`.

## Mettre en ligne gratuitement : GitHub Pages

Adresse obtenue : **https://theofaget.github.io** (gratuit, HTTPS, sans publicité).

1. Créer un compte github.com avec l'identifiant `theofaget` (l'identifiant devient l'adresse).
2. Créer un dépôt **public** nommé exactement `theofaget.github.io`.
3. « uploading an existing file » → glisser tout le **contenu** du dossier `portfolio`
   (`index.html` doit être à la racine du dépôt) → Commit.
4. Settings → Pages → « Deploy from a branch », branche `main`, dossier `/ (root)` → Save.
5. En ligne en 1 à 2 minutes. Ensuite, utiliser l'onglet Source Control de VSCode : Commit puis Sync.

Si l'identifiant est différent, remplacer `https://theofaget.github.io` dans les balises
`canonical` et `og:` de chaque page (Ctrl+Shift+H dans VSCode pour remplacer partout).

## Qualité

- HTML sémantique, navigation au clavier, lien d'évitement, focus visible jaune et encre.
- `prefers-reduced-motion` : animations, curseur et transitions désactivés, image fixe du laser et texte des six étapes.
- Le téléphone a ses propres compositions : nom vertical, Gantt en pistes, barre fixe CV, e-mail, appel.
- Polices auto-hébergées. Seules GSAP et Lenis passent par un CDN, en version figée.

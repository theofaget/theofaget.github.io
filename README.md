# Portfolio Théo Faget

Site statique HTML / CSS / JavaScript, sans framework ni dépendance.
Direction artistique « planche technique » : voir `DESIGN.md`.

## Structure

```
portfolio/
├── index.html              Page principale, 7 planches : accueil → contact
├── dossiers/               Une page par étude de cas
│   ├── g2e.html            M-01  Mission G2E ING
│   ├── enedis.html         M-02  Mission Enedis
│   ├── advicems.html       D-01  Projet AdviCEMS
│   ├── formula-student.html D-02 Projet Formula Student
│   └── ce-site.html        D-03  Ce portfolio
├── css/
│   ├── tokens.css          LE design system : couleurs, typo, grille, mouvement
│   ├── fonts.css           Déclaration des polices
│   └── main.css            Composants et mises en page (sommaire en tête de fichier)
├── js/main.js              Interactions (commentées, numérotées)
├── fonts/                  Archivo + Newsreader, auto-hébergées (licence OFL)
├── images/                 theo.jpg + un dossier de photos par étude de cas
├── cv/CV-Theo-Faget.pdf
├── favicon.svg, apple-touch-icon.png, og.jpg (aperçu de partage)
└── DESIGN.md               Analyse, concept, tokens, composants
```

## Travailler dans VSCode

1. Fichier → Ouvrir le dossier… → `portfolio`.
2. Installer l'extension **Live Server**, puis clic droit sur `index.html` → « Open with Live Server ».
   Utilise Live Server plutôt qu'un double-clic sur le fichier : les polices et la galerie fonctionnent mieux avec une vraie adresse.
3. Pour changer une couleur, une taille ou un espacement partout : `css/tokens.css`.

## Ajouter des photos

Chaque étude de cas a une galerie qui attend des fichiers précis, par exemple `images/advicems/01.jpg`.
- **En local**, une photo manquante s'affiche comme un cadre hachuré qui indique le nom attendu.
- **En ligne**, une photo manquante est simplement masquée : le site reste propre même incomplet.
- Pour ajouter une photo, copie un bloc `<figure>…</figure>` dans la galerie et change `src`, `alt` et la légende.
  La mise en page asymétrique se répète automatiquement toutes les 4 photos.
- Format conseillé : JPG, 2000 px de large au maximum, moins de 500 Ko (compresser sur squoosh.app).
- **Enedis, CEA** : ne publier que des photos autorisées (pas de schéma ni de document interne).

## Compléter le contenu

Cherche `À COMPLÉTER` et `À PRÉCISER` dans les fichiers (Ctrl+Shift+F dans VSCode) :
- G2E : le contexte précis des chiffres 56 logements, 300 m² et 10+ visites.
- AdviCEMS : les résultats chiffrés quand ils seront livrés.
- Formula Student : périmètre et résultat de l'ACV.
- Une étape « Décisions » peut être ajoutée pour G2E et Formula Student (un modèle est en commentaire).

## Ajouter une étude de cas

1. Dupliquer une page de `dossiers/`, changer le contenu et le numéro (D-04…).
2. Mettre à jour le lien « dossier suivant » en bas de la page précédente.
3. Ajouter une ligne `<li><a class="dossier">…</a></li>` dans la section Projets de `index.html`,
   et mettre à jour le compteur `03 dossiers ouverts`.
4. Créer `images/<nom-du-dossier>/`.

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
- Audit axe-core : 0 erreur sur les 6 pages.
- `prefers-reduced-motion` : animations, bandeau défilant, curseur et transitions désactivés.
- Testé de 360 px à 1920 px ; le mobile a ses propres compositions (nom vertical, Gantt en pistes, figure par mission).
- Polices auto-hébergées : aucune requête vers un service tiers.

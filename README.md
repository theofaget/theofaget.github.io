# Portfolio — Théo Faget

Site statique (HTML, CSS, JavaScript, sans framework), en ligne sur https://theofaget.github.io

## Contenu du dossier

```
index.html            Page principale : nom, profil, mur des projets, savoir-faire, logiciels, contact
dossiers/             Une page par projet (cea-lmj, advicems, g2e, enedis, formula-student, ce-site)
assets/css/style.css  Tout le style. Couleurs, polices et arrondis en haut du fichier (section 1)
assets/js/main.js     Les animations (mur, nom, curseur, logiciels…), commentées bloc par bloc
assets/js/lenis.min.js  Défilement fluide (bibliothèque Lenis, licence MIT)
assets/js/laser.js    Le tir du Laser Mégajoule dessiné au défilement (page cea-lmj), styles en section 15 de style.css
assets/fonts/         Archivo et IBM Plex Mono (licence SIL OFL)
images/               Photos en WebP, rangées par projet
docs/                 Pour ton compte rendu PDF Formula Student
models/               Pour la maquette 3D de l'EIGSI
cv/                   Le CV en PDF
outils/               Script pour préparer de nouvelles photos
```

## Mettre en ligne

1. Dans ton dossier local relié au dépôt `theofaget.github.io`, supprime tout **sauf** le dossier caché `.git`.
   L'ancienne version reste dans l'historique Git.
2. Copie à la place tout le contenu de ce dossier, y compris le fichier caché `.nojekyll`.
3. `git add -A`, puis `git commit -m "Nouvelle version du portfolio"`, puis `git push`.
   Le site se met à jour en une à deux minutes.

Les adresses des pages projet (`dossiers/…html`) sont les mêmes qu'avant.

## Ajouter le compte rendu PDF (Formula Student)

Dépose le fichier sous ce nom exact : `docs/formula-student-compte-rendu.pdf`.
Il s'affiche tout seul sur la page Formula Student, avec un lien « Ouvrir le PDF ».
Tant que le fichier n'existe pas, le bloc reste caché.

## Ajouter la maquette 3D de l'EIGSI (AdviCEMS)

1. Exporte ta maquette au format **glTF binaire (.glb)**. Depuis OpenStudio ou AutoCAD, le plus simple
   est d'exporter en .obj ou .fbx, de l'ouvrir dans Blender (gratuit) puis Fichier → Exporter → glTF 2.0 (.glb).
   Vise moins de 15 Mo.
2. Dépose le fichier sous ce nom exact : `models/eigsi.glb`.

La maquette remplace alors l'image AutoCAD sur la page AdviCEMS : on peut la faire tourner à la souris ou au doigt.
L'affichage utilise model-viewer (Google), chargé seulement si le fichier existe.

## Ajouter une photo

1. `pip install pillow`, puis `python outils/optimiser-images.py ma-photo.jpg images/g2e/ma-photo`
2. Colle la balise affichée dans la galerie de la page voulue (`<div class="gal">`).
3. Choisis la largeur avec la classe de la `<figure>` : `w-12` (toute la largeur), `w-8`, `w-7`, `w-6` (moitié),
   `w-5`, `w-4` (tiers). Ajoute `white` pour un plan ou une capture sur fond blanc.

Des emplacements sont déjà prévus (cherche `EMPLACEMENT PHOTO` dans les pages) : captures de l'outil AdviCEMS,
modélisation, photos du stage au CEA. Ils sont invisibles ; pour les voir pendant que tu travailles,
mets `--slots: block` dans `style.css` (section 11).

## Modifier un texte

Les textes sont directement dans les fichiers HTML. Par exemple, pour changer la liste
« Ce que j'ai fait » d'un projet, ouvre `dossiers/le-projet.html` et cherche `class="rows"`.

## Accessibilité et performances

- Contrastes AA vérifiés, navigation au clavier, lien d'évitement, textes alternatifs.
- Les animations sont coupées si le système demande moins de mouvement.
- Images WebP chargées à la demande, polices et scripts hébergés sur le site.

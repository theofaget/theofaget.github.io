# Lab « Z = 90 » : notes de livraison

Page : `lab.html`. Code : `lab/` (js, shaders, css, fonts). Captures : `lab/screenshots/`.

## À faire en premier : la branche Git n'existe pas

Tu m'avais demandé une branche `lab-thorium` et des commits au fil de l'eau. **Je n'ai pas pu les faire** :
Git n'est pas installé sur le PC, et l'installation d'un Git portable téléchargé a été refusée par une règle de
sécurité de mon environnement. Je n'ai pas contourné ce refus. Rien n'a été poussé sur GitHub.

À la place :
- le site d'avant le Lab est copié dans `../portfolio-sauvegarde-avant-lab` ;
- le Lab tient dans `lab.html`, `lab/` et ce fichier ; le reste du site n'a reçu que 3 petites retouches (liste ci-dessous).

Une fois Git installé, depuis le dossier du **site d'avant** relié à ton dépôt, ou ici :

```
git init -b main
git add -A -- . ":!lab" ":!lab.html" ":!LAB-NOTES.md"
git commit -m "Etat du site avant le Lab"
git checkout -b lab-thorium
git add -A
git commit -m "Lab Z = 90 : reaction en chaine interactive, revelation du thorium"
```

Ce dossier n'est toujours pas relié au dépôt GitHub : vérifie qu'il correspond bien au site en ligne avant de pousser.

### Fichiers modifiés hors du Lab
- `index.html` et les 6 pages de `dossiers/` : lien « Lab » dans la navigation.
- `css/main.css` : sous 420 px, le nom « Théo Faget » de l'en-tête laisse la place aux 3 liens.

## Concept retenu

Ton concept, sans changement de fond : on assemble le noyau, on le transforme, on le casse, et la matière écrit son nom.
Une idée ajoutée, parce qu'elle sert la crédibilité : **le noyau est fait de 232 vrais nucléons**, chacun un objet 3D.
Les 90 premiers sont des protons, les 142 suivants des neutrons, et ils arrivent un par un au rythme du compteur.
À chaque bêta, un neutron précis change de couleur. C'est ce qui fera dire à un ingénieur « il a vraiment compris ».

## Décisions prises seul

| Décision | Pourquoi |
|---|---|
| Le symbole reste `??` tant que Z = 90, y compris dans les équations | Ta consigne demandait à la fois « élément mystère » et « Th-233 » à l'écran. J'ai gardé le mystère : ²³²₉₀?? + n → ²³³₉₀??. Pa et U sont nommés, puisque ce ne sont pas le mystère |
| Accélération × 10³ pour les 22 min, × 10⁶ pour les 27 j | Tu demandais × 10⁶ partout. À × 10⁶, 22 min durent 1,3 milliseconde : invisible. Les facteurs affichés sont justes (1,32 s et 2,33 s à l'écran) |
| Noyau composé ²³⁴U* affiché à l'impact | Plus exact que de passer directement aux fragments |
| Fragments de 95 et 136 nucléons, plus 3 neutrons libres | Asymétrie réaliste, et le compte de 234 tombe juste |
| Mention « k > 1 » et précision dans le panneau | La chaîne est divergente pour le spectacle ; un réacteur la maintient à k = 1. Un ingénieur nucléaire le relèverait sinon |
| « Fertile, pas fissile : un neutron lent le transforme sans le casser » | Le Th-232 peut fissionner sous neutrons rapides : dire seulement « ne fissionne pas » serait faux |
| Décompte de l'énergie sur ν ≈ 2,5 par génération | Valeur réaliste pour U-233 ; l'écran n'affiche qu'une partie des fissions comptées |
| Tolérance de visée de 11° et zone de capture un peu large | Le plaisir avant la difficulté. Elle n'apparaît pas à l'écran |
| Couleurs : noir, jaune signal du site, bleu Tcherenkov pour l'uranium | Identité propre, mais même famille que le portfolio |
| JetBrains Mono ajoutée, seulement dans le Lab | `DESIGN.md` exclut le monospace du site ; tu le demandais pour le HUD |
| Tests pilotés directement dans ton Chrome | Playwright et Node ne sont pas installés, contrairement à ce que dit ta consigne. Mêmes vérifications, par le protocole DevTools |
| Un fichier JS par shader au lieu de `.glsl` | Pas de `fetch` à gérer, le préchargement reste simple |
| Le SVG net reste à 62 % par-dessus les particules (80 % sur téléphone) | Il rend les petits textes lisibles sans effacer la matière |

## La phrase finale, à regarder

« Théo — combustible des réacteurs du futur » est ta phrase, je l'ai gardée telle quelle. Strictement, le thorium est une
matière fertile : c'est l'U-233 qu'il engendre qui sert de combustible. C'est défendable, car on parle couramment de
« combustible au thorium », et le parcours explique juste avant qu'il est fertile. Un jury très pointilleux pourrait quand même le relever.

## Valeurs scientifiques et sources

| Valeur | Utilisée | Source |
|---|---|---|
| Masse atomique Th | 232,04 (abrégée, 232,0377 exacte) | Wikipedia, d'après l'IUPAC |
| Demi-vie Th-232 | 14 milliards d'années | Wikipedia (1,40 × 10¹⁰ ans) |
| Demi-vie Th-233 | 21,8 min | NNDC (21,83 min), Britannica |
| Demi-vie Pa-233 | 27,0 j | Britannica (26,967 j) |
| Chaîne de désintégration | β⁻ puis β⁻ vers U-233 | Britannica, nuclear-power.com |
| Origine du nom | Thor, nommé par Berzelius | Wikipedia, LANL |
| ≈ 200 MeV par fission | Ta consigne | Ordre de grandeur standard, **non recoupé** par mes recherches pour U-233 |
| ν ≈ 2,5 pour U-233 | Mes connaissances | **Non recoupé** par mes recherches : à confirmer dans une table (JEFF, ENDF) |

Sources : [Britannica, uranium 233](https://www.britannica.com/science/uranium-233), [NNDC, Pa-233](https://www.nndc.bnl.gov/ensnds/233/Pa/beta_decay_21.83_m.pdf), [Wikipedia, Thorium](https://en.wikipedia.org/wiki/Thorium), [LANL, Thorium](https://periodic.lanl.gov/90.shtml), [nuclear-power.com, cycle du thorium](https://www.nuclear-power.com/nuclear-power-plant/nuclear-fuel/nuclear-fuel-cycle/thorium-fuel-cycle)

## Stack

- Statique, sans compilation : ES modules, import map, CDN jsDelivr aux versions figées (Three.js 0.160, GSAP 3.13, lil-gui 0.19).
- GPGPU : `GPUComputationRenderer`, positions et vitesses en textures, 200 704 particules sur ordinateur, 25 600 sur téléphone.
- Shaders GLSL écrits à la main : `lab/shaders/`.
- Morphing : `lab/js/target.js` dessine la case dans un canvas 2D et l'échantillonne.
- Post-traitement : bloom, aberration chromatique, grain, onde de choc réfractée, blanc en iris.
- GSAP pour les tweens de chaque acte, SplitText pour les textes. **Pas de timeline maîtresse unique** : les actes attendent les gestes du visiteur, donc un enchaînement de promesses est plus robuste, et Passer ou Rejouer l'annulent net.
- Son : `lab/js/audio.js`, Web Audio pur, sans fichier.

## Lancer en local

Dans le terminal de VS Code, depuis le dossier `portfolio` : `py -m http.server 5500`, puis ouvrir http://localhost:5500/lab.html.
L'extension Live Server n'est pas installée sur ce PC. Un double-clic ne marche pas : les modules ES exigent une vraie adresse, et la page l'indique à l'écran.

Debug :
- `lab.html?debug` : panneau de réglages lil-gui.
- `?act=1`, `2`, `3`, `4` : saute à un acte (4 = révélation).
- `?q=0` à `3` : fixe la qualité (200 k, 130 k, 65 k, 25 k particules).
- `?calm` : simule « moins de mouvement ». `?nowebgl` : version de secours.

## Modifier

- **Textes, couleurs des étapes, durées, valeurs** : `lab/js/config.js`, tout y est.
- **Couleurs d'interface** : variables en tête de `lab/css/lab.css`.
- **Case finale** : `TEXTS` dans `lab/js/target.js` **et** le SVG de `lab.html`, à garder identiques.
- **Textes de fin, intro et panneau** : `lab.html`.
- **Son** : `lab/js/audio.js`, une méthode par événement.

## Ce qui a été vérifié

Sur ton Chrome, avec ta carte Intel Iris Xe, en 1440×900 et 390×844 :
- parcours complet avec vrais événements clavier et souris : zéro exception ;
- durée du parcours 42 s avec des gestes immédiats, donc 60 à 90 s pour un humain ;
- 60 images/s avec 200 704 particules (fenêtre sans interface, à densité de pixels 1) ;
- 3 rejeux de suite : mémoire stable (8 géométries, 21 textures) ;
- tir manqué, tir à la souris, tir au clavier, Passer dès l'intro, mode debug, `?act=N`, moins de mouvement, sans WebGL ;
- 256 liens internes corrects.

## Limites connues

- **Je n'ai pas entendu le son.** Il tourne sans erreur, mais son équilibre (niveaux, timbre du tonnerre) reste à juger à l'oreille. C'est le premier point à contrôler à ton réveil.
- **Pas testé sur un vrai téléphone ni sur iPhone.** L'émulation ne vaut pas le tactile réel, ni un GPU mobile.
- **Pas testé à densité de pixels 2** : sur un écran Retina, les 60 images/s ne sont pas garanties, la qualité adaptative prendra alors le relais. Sur un PC faible, elle réduit les particules.
- Les 200 704 restent calculées même quand la qualité adaptative en affiche moins : seul l'affichage baisse.
- Firefox et Safari n'ont pas été essayés.
- `lab/og.jpg` révèle le thorium sur les réseaux sociaux, comme tu le demandais. Si tu veux préserver la surprise, remplace-la par une image du noyau.

## Pistes d'amélioration

1. Régler le son à l'oreille, puis ajouter une légère spatialisation stéréo.
2. Une courte vibration sur téléphone à la capture et à la fission.
3. Enregistrer une vidéo du parcours pour LinkedIn : c'est la meilleure façon de le faire voir à un recruteur.
4. Un mode « réacteur » caché : après la révélation, maintenir k = 1 avec des barres de contrôle.
5. Une vraie courbe de population neutronique dans le HUD pendant la chaîne.

#!/usr/bin/env python3
"""
Prépare une nouvelle photo pour le site.

Usage (dans un terminal, depuis la racine du site) :
    pip install pillow
    python outils/optimiser-images.py chemin/vers/photo.jpg images/g2e/nouvelle-photo

Résultat :
    images/g2e/nouvelle-photo.webp      (1600 px de large au maximum)
    images/g2e/nouvelle-photo-800.webp  (version légère pour téléphone, si l'image est large)
Le script affiche ensuite la balise <img> à copier dans la page.
"""
import sys
from pathlib import Path
from PIL import Image, ImageOps

if len(sys.argv) != 3:
    sys.exit(__doc__)

src, dest = Path(sys.argv[1]), sys.argv[2]
Path(dest).parent.mkdir(parents=True, exist_ok=True)

im = ImageOps.exif_transpose(Image.open(src)).convert("RGB")   # redresse les photos de téléphone
w, h = im.size
W = min(w, 1600)
big = im.resize((W, round(h * W / w)), Image.LANCZOS) if W < w else im
big.save(f"{dest}.webp", "WEBP", quality=80, method=4)

srcset = ""
if big.width > 900:
    im.resize((800, round(h * 800 / w)), Image.LANCZOS).save(f"{dest}-800.webp", "WEBP", quality=78, method=4)
    srcset = (f' srcset="../{dest}-800.webp 800w, ../{dest}.webp {big.width}w"'
              ' sizes="(max-width: 760px) 100vw, 50vw"')

print("\nÀ coller dans la galerie d'une page de dossiers/ (change la classe, le texte alternatif et la légende) :\n")
print(f'<figure class="w-6 rv"><div class="im"><img src="../{dest}.webp"{srcset} width="{big.width}" height="{big.height}" '
      f'alt="Décris la photo ici" loading="lazy" decoding="async" class="c"></div>'
      f'<figcaption class="mono">Légende</figcaption></figure>\n')

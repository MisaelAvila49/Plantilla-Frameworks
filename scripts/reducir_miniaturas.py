# scripts/reducir_miniaturas.py
# Prepara las miniaturas de la página «Catálogo de formas» para la tarjeta:
#   1. recorta el fondo liso que rodea la gráfica (el color de las esquinas),
#      con un margen corto, para que la gráfica completa ocupe la caja;
#   2. la encaja en 760 x 475 px (8:5, el doble de la caja más ancha de la
#      tarjeta, unos 330 x 206 px a 1920), sin agrandarla;
#   3. la baja a 256 colores, sin tramado, igual que
#      catalogo/herramientas/reducir_miniaturas.py: las figuras son tintas
#      planas, así que no se nota y el peso baja cerca de 60 %.
# Solo toca las PNG recién capturadas (en color directo); las ya reducidas
# (paleta) se dejan como están, así que correrlo dos veces no las degrada.
# Lo llama scripts/miniaturas_galeria.mjs al terminar; también se corre solo.
# Uso (desde la carpeta Plantilla):
#   python scripts/reducir_miniaturas.py [id ...]
import sys
from collections import Counter
from pathlib import Path

from PIL import Image, ImageChops

CARPETA = Path(__file__).resolve().parent.parent / "src" / "catalogo" / "miniaturas"
CAJA = (760, 475)
UMBRAL = 10   # diferencia por canal que ya cuenta como tinta
MARGEN = 16   # px de fondo que se dejan alrededor de la gráfica


def recortar_fondo(im):
    ancho, alto = im.size
    fondo = Counter(im.getpixel(p) for p in [(0, 0), (ancho - 1, 0), (0, alto - 1), (ancho - 1, alto - 1)]).most_common(1)[0][0]
    r, g, b = ImageChops.difference(im, Image.new("RGB", im.size, fondo)).split()
    caja = ImageChops.lighter(ImageChops.lighter(r, g), b).point(lambda v: 255 if v > UMBRAL else 0).getbbox()
    if not caja:
        return im
    x0, y0, x1, y1 = caja
    return im.crop((max(0, x0 - MARGEN), max(0, y0 - MARGEN), min(ancho, x1 + MARGEN), min(alto, y1 + MARGEN)))


ids = set(sys.argv[1:])
antes = despues = 0
for f in sorted(CARPETA.glob("*.png")):
    if ids and f.stem.removesuffix("-oscuro") not in ids:
        continue
    antes += f.stat().st_size
    im = Image.open(f)
    if im.mode != "P":
        im = recortar_fondo(im.convert("RGB"))
        im.thumbnail(CAJA, Image.Resampling.LANCZOS)
        im.quantize(colors=256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).save(f, optimize=True)
    despues += f.stat().st_size
print(f"reducir_miniaturas: {antes / 1e6:.1f} MB -> {despues / 1e6:.1f} MB")

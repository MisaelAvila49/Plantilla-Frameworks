"""scripts/inspiracion_miniaturas.py

Miniaturas publicables de la página «Inspiración» (/inspiracion).

Lo llama scripts/inspiracion.mjs: recibe por la entrada estándar una lista
JSON de {"id", "origen", "destino"} (rutas absolutas) y, para cada captura
cuyo archivo completo existe, escribe una miniatura JPG de 320 px de ancho
como máximo (y 480 de alto, para que las capturas muy largas no pesen de más),
calidad 72, progresiva. Las capturas completas viven en catalogo/referencias/,
que git ignora: el repositorio es público y solo se publica la miniatura con
su crédito y el enlace a la pieza original.

Devuelve por la salida estándar un JSON {id: [ancho, alto]} con TODAS las
miniaturas que existen al terminar, también las que no se rehicieron porque
falta su captura completa (quien clona el repositorio no la tiene).

    --rehacer   vuelve a generar las que ya existen
"""
import json
import os
import sys

from PIL import Image

ANCHO, ALTO, CALIDAD = 320, 480, 72


def miniatura(origen, destino):
    im = Image.open(origen)
    if im.mode in ("RGBA", "LA", "P"):
        im = im.convert("RGBA")
        fondo = Image.new("RGB", im.size, (255, 255, 255))
        fondo.paste(im, mask=im.split()[-1])
        im = fondo
    else:
        im = im.convert("RGB")
    im.thumbnail((ANCHO, ALTO), Image.LANCZOS)
    os.makedirs(os.path.dirname(destino), exist_ok=True)
    im.save(destino, "JPEG", quality=CALIDAD, optimize=True, progressive=True)


def main():
    rehacer = "--rehacer" in sys.argv
    lista = json.load(sys.stdin)
    medidas, hechas = {}, 0
    for c in lista:
        o, d = c.get("origen"), c["destino"]
        if o and os.path.exists(o) and (rehacer or not os.path.exists(d) or os.path.getmtime(o) > os.path.getmtime(d)):
            miniatura(o, d)
            hechas += 1
        if os.path.exists(d):
            with Image.open(d) as im:
                medidas[c["id"]] = list(im.size)
    sys.stderr.write(f"inspiracion_miniaturas: {hechas} miniaturas nuevas, {len(medidas)} en total\n")
    json.dump(medidas, sys.stdout)


if __name__ == "__main__":
    main()

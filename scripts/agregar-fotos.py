#!/usr/bin/env python3
"""Agrega a src/cartilla.json las fotos de las actividades.

Las fotos vienen de la versión del Word con fotos
(Cartilla_Familias_Extraordinarias_ilustrada_10estaciones_fotos2.docx). Ese
archivo es una conversión en la que los títulos quedaron como imágenes y las
fotos flotan sueltas, así que no se puede leer su orden automáticamente: el
reparto de fotos por estación está escrito abajo, tal como aparece en el Word
bajo cada «Así vivimos…».

Se ejecuta después de extraer-docx.py (que regenera cartilla.json desde el Word
original). Necesita Pillow para recortar el marco punteado que el Word dejó en
las fotos principales.

Uso: python3 scripts/agregar-fotos.py ruta-al-docx-con-fotos
"""
import io
import json
import re
import sys
import zipfile
from pathlib import Path

from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
DOCX = Path(sys.argv[1] if len(sys.argv) > 1 else
            Path.home() / 'Downloads/Cartilla_Familias_Extraordinarias_ilustrada_10estaciones_fotos2.docx')

# Estación → pie de foto, foto principal (con el recorte que quita el marco
# punteado: izquierda, arriba, derecha, abajo) y fotos de la galería, en el
# orden en que aparecen en el Word.
FOTOS = {
    1: {'titulo': 'Así vivimos la maleta viajera',
        'principal': ('image11.jpg', (28, 0, 462, 570)),
        'galeria': [10, 12, 13, 14, 19, 20, 22, 24, 27, 28, 31]},
    3: {'titulo': 'Así vivimos la maleta que no se ve',
        'principal': ('image23.jpg', (24, 6, 461, 586)),
        'galeria': [26, 29, 30]},
    10: {'titulo': 'Así vivimos el espejo de la diversidad',
         'principal': ('image59.jpg', (0, 20, 436, 617)),
         'galeria': [61, 62, 63, 64, 65, 66, 67, 68]},
}


def sin_bordes(im, maximo=30):
    """Quita las franjas casi blancas (o punteadas) que el Word dejó en los
    bordes de algunas fotos. Solo mira los primeros `maximo` píxeles."""
    gris = im.convert('L')
    w, h = gris.size
    claro = lambda caja: (sum(1 for v in gris.crop(caja).getdata() if v > 225)
                          / ((caja[2] - caja[0]) * (caja[3] - caja[1]))) > 0.6
    izq = next((x for x in range(maximo) if not claro((x, 0, x + 1, h))), maximo)
    der = next((x for x in range(maximo) if not claro((w - x - 1, 0, w - x, h))), maximo)
    arr = next((y for y in range(maximo) if not claro((0, y, w, y + 1))), maximo)
    aba = next((y for y in range(maximo) if not claro((0, h - y - 1, w, h - y))), maximo)
    return im.crop((izq, arr, w - der, h - aba))


def guardar(datos, recorte, destino):
    im = Image.open(io.BytesIO(datos)).convert('RGB')
    if recorte:
        im = im.crop(recorte)
    im = sin_bordes(im)
    im.save(destino, quality=85, optimize=True)
    return im.size


def main():
    z = zipfile.ZipFile(DOCX)
    media = {Path(n).name: n for n in z.namelist() if '/media/' in '/' + n}
    cartilla = json.loads((RAIZ / 'src/cartilla.json').read_text())

    # La portada del Word con fotos corrige el nombre de una de las autoras.
    doc = z.read('word/document.xml').decode()
    autoras = next((re.sub(r'\s+', ' ', t).strip() for t in
                    (''.join(re.findall(r'<w:t[^>]*>([^<]*)</w:t>', p))
                     for p in re.findall(r'<w:p[ >].*?</w:p>', doc, re.S))
                    if '&amp; Yenny' in t or '& Yenny' in t), None)
    if autoras:
        autoras = autoras.replace('&amp;', '&')
        cartilla['portada']['autoras'] = autoras
        for dato in cartilla['creditos']['datos']:
            if dato[0] == 'Elaborado por':
                dato[1] = autoras

    destino = RAIZ / 'public/img/fotos'
    destino.mkdir(parents=True, exist_ok=True)
    for viejo in destino.glob('*'):
        viejo.unlink()

    for e in cartilla['estaciones']:
        e.pop('fotos', None)
        conf = FOTOS.get(e['n'])
        if not conf:
            continue
        nombre, recorte = conf['principal']
        ruta = f'est{e["n"]:02d}-principal.jpg'
        w, h = guardar(z.read(media[nombre]), recorte, destino / ruta)
        fotos = {'titulo': conf['titulo'], 'principal': {'src': f'img/fotos/{ruta}', 'w': w, 'h': h},
                 'galeria': []}
        for k, num in enumerate(conf['galeria'], start=1):
            ruta = f'est{e["n"]:02d}-{k:02d}.jpg'
            w, h = guardar(z.read(media[f'image{num}.jpg']), None, destino / ruta)
            fotos['galeria'].append({'src': f'img/fotos/{ruta}', 'w': w, 'h': h})
        e['fotos'] = fotos

    (RAIZ / 'src/cartilla.json').write_text(json.dumps(cartilla, ensure_ascii=False, indent=1) + '\n')
    total = sum(1 + len(c['galeria']) for c in FOTOS.values())
    print(f'{total} fotos en {len(FOTOS)} estaciones → public/img/fotos/')


if __name__ == '__main__':
    main()

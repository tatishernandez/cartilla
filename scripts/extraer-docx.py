#!/usr/bin/env python3
"""Convierte la cartilla en Word (.docx) en src/cartilla.json y public/img/.

El texto se copia tal cual del documento; solo se reparte en las partes de la
bitácora (portada, «Antes de zarpar», la ruta, las 10 estaciones, la llegada y
los créditos) para que la web pueda maquetarlas.

Uso: python3 scripts/extraer-docx.py [ruta-al-docx]
"""
import html
import json
import re
import sys
import zipfile
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
DOCX = Path(sys.argv[1] if len(sys.argv) > 1 else
            Path.home() / 'Downloads/Cartilla_Familias_Extraordinarias_ilustrada_10estaciones.docx')
TOTAL_ESTACIONES = 10


def leer(z):
    """Párrafos del documento (también los de las tablas), en orden.

    Cada párrafo es (texto, imágenes); en las etiquetas en negrita
    («Propósito:  texto») se separa la etiqueta del valor con «|».
    """
    doc = z.read('word/document.xml').decode()
    rels = dict(re.findall(r'Id="(rId\d+)"[^>]*Target="([^"]+)"',
                           z.read('word/_rels/document.xml.rels').decode()))
    salida = []
    for p in re.findall(r'<w:p[ >].*?</w:p>', doc[doc.find('<w:body>'):], re.S):
        trozos = []
        for r in re.findall(r'<w:r[ >].*?</w:r>', p, re.S):
            t = html.unescape(''.join(re.findall(r'<w:t[^>]*>([^<]*)</w:t>', r)))
            if t:
                trozos.append((t, '<w:b/>' in r))
        # «Etiqueta:  » en negrita seguida del valor normal.
        if len(trozos) >= 2 and trozos[0][1] and trozos[0][0].rstrip().endswith(':'):
            texto = trozos[0][0].strip() + '|' + ''.join(t for t, _ in trozos[1:]).strip()
        else:
            texto = ''.join(t for t, _ in trozos).strip()
        imgs = [rels[r] for r in re.findall(r'r:embed="(rId\d+)"', p)]
        # Un párrafo con imagen y texto se separa en dos: primero la imagen.
        if imgs:
            salida.append(('', imgs))
        if texto:
            salida.append((texto, []))
    return salida


class Lector:
    def __init__(self, parrafos):
        self.p, self.i = parrafos, 0

    def texto(self):
        """Siguiente párrafo con texto (las imágenes sueltas se guardan aparte)."""
        while not self.p[self.i][0]:
            self.i += 1
        self.i += 1
        return self.p[self.i - 1][0]

    def imagen(self):
        while not self.p[self.i][1]:
            self.i += 1
        self.i += 1
        return self.p[self.i - 1][1][0]

    def esperar(self, texto):
        t = self.texto()
        if t != texto:
            sys.exit(f'Se esperaba «{texto}» y apareció «{t}»')

    def campo(self, etiqueta):
        k, _, v = self.texto().partition('|')
        if k != etiqueta:
            sys.exit(f'Se esperaba el campo «{etiqueta}» y apareció «{k}»')
        return v

    def hasta(self, fin):
        """Párrafos hasta (sin incluir) el que empieza por «fin». Las
        imágenes que haya por el camino quedan en self.vistas."""
        salida, self.vistas = [], []
        while not self.p[self.i][0].startswith(fin):
            if self.p[self.i][0]:
                salida.append(self.p[self.i][0])
            self.vistas += self.p[self.i][1]
            self.i += 1
        return salida


def extraer(parrafos):
    L = Lector(parrafos)
    portada = {'sobretitulo': L.texto(), 'img': L.imagen(), 'titulo': L.texto(),
               'subtitulo': L.texto(), 'lema': [L.texto().strip("'"), L.texto().strip("'")],
               'proyecto': L.texto(), 'enfasis': L.texto(), 'autoras': L.texto(),
               'programa': L.texto(), 'institucion': L.texto()}

    zarpar = {'titulo': L.texto().lstrip('✈ '), 'subtitulo': L.texto()}
    zarpar['ficha'] = {'titulo': f'{L.texto()} {L.texto()}'.capitalize(), 'anio': L.texto(),
                       'datos': [L.texto().rstrip().split('|') for _ in range(5)]}
    zarpar['ficha']['datos'] = [[k.rstrip(':'), v] for k, v in zarpar['ficha']['datos']]
    titulo_mision = L.texto().rstrip(':').strip()
    zarpar['mision'] = {'titulo': titulo_mision, 'parrafos': L.hasta('¿Cómo recorrer')}
    zarpar['recorrer'] = {'titulo': L.texto(), 'texto': L.texto()}

    ruta = {'titulo': L.texto(), 'subtitulo': L.texto(), 'img': L.imagen(), 'texto': L.texto()}

    estaciones, icono_materiales, icono_foto = [], None, None
    for n in range(1, TOTAL_ESTACIONES + 1):
        L.esperar(str(n))
        L.esperar(f'ESTACIÓN {n}')
        e = {'n': n, 'titulo': L.texto(), 'icono': L.imagen(), 'tema': L.texto(),
             'proposito': L.campo('Propósito:'), 'aventura': L.campo('La aventura:'),
             'etiquetas': [t.strip() for t in L.texto().split('·')]}
        icono_materiales = L.imagen()
        L.esperar('MATERIALES')
        e['materiales'] = [m.lstrip('• ') for m in L.hasta('ESPACIO PARA TU FOTO')]
        icono_foto = L.vistas[0]
        e['foto'] = {'titulo': L.texto().capitalize(), 'texto': L.texto()}
        estaciones.append(e)

    llegada = {'titulo': L.texto(), 'subtitulo': L.texto()}
    cuerpo = L.hasta('CRÉDITOS')
    llegada['parrafos'], llegada['cita'] = cuerpo[:-1], cuerpo[-1].strip("'")
    L.esperar('CRÉDITOS')
    creditos = {'titulo': 'Créditos', 'datos': []}
    while L.i < len(L.p):
        t = L.texto()
        k, _, v = t.replace(': ', '|', 1).partition('|') if re.match(r'^[^:]{1,20}: ', t) else ('', '', t)
        creditos['datos'].append([k.rstrip(':'), v.strip()])

    return {'portada': portada, 'zarpar': zarpar, 'ruta': ruta, 'estaciones': estaciones,
            'iconos': {'materiales': icono_materiales, 'foto': icono_foto},
            'llegada': llegada, 'creditos': creditos}


def main():
    z = zipfile.ZipFile(DOCX)
    datos = extraer(leer(z))

    destino = RAIZ / 'public/img'
    destino.mkdir(parents=True, exist_ok=True)
    for viejo in destino.glob('*'):
        viejo.unlink()

    def copiar(src, nombre):
        ext = Path(src).suffix
        (destino / (nombre + ext)).write_bytes(z.read('word/' + src))
        return f'img/{nombre}{ext}'

    datos['portada']['img'] = copiar(datos['portada']['img'], 'portada')
    datos['ruta']['img'] = copiar(datos['ruta']['img'], 'ruta')
    for e in datos['estaciones']:
        e['icono'] = copiar(e['icono'], f'estacion-{e["n"]:02d}')
    for k, src in datos['iconos'].items():
        datos['iconos'][k] = copiar(src, k)

    (RAIZ / 'src/cartilla.json').write_text(json.dumps(datos, ensure_ascii=False, indent=1) + '\n')
    print(f'{len(datos["estaciones"])} estaciones → src/cartilla.json')


if __name__ == '__main__':
    main()

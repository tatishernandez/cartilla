#!/usr/bin/env python3
"""Convierte «Cartilla completa lista para montar» (.docx) en src/cartilla.json.

El texto se copia tal cual del documento; solo se clasifica cada párrafo
(título, campo, paso, viñeta, imagen…) para que la web pueda maquetarlo.
Las páginas se separan por los saltos de página del Word.

Uso: python3 scripts/extraer-docx.py [ruta-al-docx]
"""
import json
import re
import shutil
import sys
import zipfile
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
DOCX = Path(sys.argv[1] if len(sys.argv) > 1 else
            Path.home() / 'Downloads/Cartilla-completa-lista-para-montar-898d34a3.docx')

# Etiquetas de campo que el documento escribe como «Etiqueta. valor».
CAMPOS = [
    'Definición', 'Importancia pedagógica', 'Ejemplo en el aula', 'Esquema original',
    'Sustento', 'Edad de referencia', 'Papel del docente', 'Base pedagógica',
    'Etapa', 'Edad aproximada', 'Dimensión principal', 'Objetivo pedagógico',
    'Materiales', 'Adaptaciones inclusivas', 'Evidencia para observar', 'Seguridad',
]
RE_CAMPO = re.compile(r'^(%s)[.:] (.*)$' % '|'.join(map(re.escape, CAMPOS)), re.S)


def texto(xml):
    return ''.join(re.findall(r'<w:t[^>]*>([^<]*)</w:t>', xml))


def limpiar_portada(bloques):
    """Une los datos de la portada y quita los corchetes de la plantilla.

    En el Word, «Docente» e «Institución» quedaron partidos en varios
    párrafos (y una tabla). Aquí se reúnen como pares etiqueta/valor sin
    cambiar su contenido; los nombres de integrantes se escriben con
    mayúscula inicial.
    """
    plano = ' '.join(b.get('x', '') for b in bloques if b['t'] in ('p', 'tabla'))
    datos = []
    for etiqueta in ('Integrantes', 'Asignatura', 'Docente', 'Institución'):
        m = re.search(etiqueta + r':\s*(.*?)(?=(Integrantes|Asignatura|Docente|Institución):|$)', plano)
        valor = re.sub(r'[\[\]]', '', m.group(1)).strip(' ,') if m else ''
        if etiqueta == 'Integrantes':
            valor = [n.strip().title() for n in valor.split(',') if n.strip()]
        datos.append({'t': 'dato', 'k': etiqueta, 'x': valor})
    fijos = [b for b in bloques if b['t'] in ('titulo', 'h2', 'img', 'campo')]
    textos = [b for b in bloques if b['t'] == 'p' and ':' not in b['x'] and b['x'].strip() != ']']
    # Orden: título, subtítulo, lema, descripción, datos, esquema.
    return [fijos[0], textos[0], fijos[1], textos[1], *datos, *fijos[2:]]


def main():
    z = zipfile.ZipFile(DOCX)
    doc = z.read('word/document.xml').decode()
    rels = dict(re.findall(r'Id="(rId\d+)"[^>]*Target="([^"]+)"',
                           z.read('word/_rels/document.xml.rels').decode()))
    cuerpo = doc[doc.find('<w:body>'):]

    paginas, actual = [], []
    for m in re.finditer(r'<w:tbl>.*?</w:tbl>|<w:p[ >].*?</w:p>', cuerpo, re.S):
        blk = m.group(0)
        if blk.startswith('<w:tbl>'):
            actual.append({'t': 'tabla', 'x': texto(blk).strip()})
            continue
        if 'w:type="page"' in blk and actual:
            paginas.append(actual)
            actual = []
        estilo = (re.findall(r'<w:pStyle w:val="([^"]+)"', blk) or [''])[0]
        t = texto(blk)
        for rid in re.findall(r'r:embed="(rId\d+)"', blk):
            actual.append({'t': 'img', 'src': rels[rid]})
        if not t.strip():
            continue
        if estilo == 'Ttulo':
            actual.append({'t': 'titulo', 'x': t})
        elif estilo == 'Ttulo1':
            actual.append({'t': 'h1', 'x': t})
        elif estilo == 'Ttulo2':
            actual.append({'t': 'h2', 'x': t})
        elif estilo == 'Listaconvietas':
            actual.append({'t': 'li', 'x': t})
        elif re.match(r'^\d\. ', t):
            actual.append({'t': 'paso', 'n': t[0], 'x': t[3:]})
        elif re.match(r'^https?://', t):
            actual.append({'t': 'url', 'x': t})
        elif t.endswith('__________'):
            actual.append({'t': 'linea', 'x': t.rstrip('_').rstrip()})
        elif RE_CAMPO.match(t):
            k, v = RE_CAMPO.match(t).groups()
            actual.append({'t': 'campo', 'k': k, 'x': v})
        else:
            actual.append({'t': 'p', 'x': t})
    if actual:
        paginas.append(actual)

    salida = []
    for bloques in paginas:
        # Primera línea de cada página: «NN / SECCIÓN».
        cab = bloques[0]['x']
        num, seccion = [s.strip() for s in cab.split('/', 1)]
        salida.append({'num': num, 'seccion': seccion, 'bloques': bloques[1:]})

    salida[0]['bloques'] = limpiar_portada(salida[0]['bloques'])

    # Copia los esquemas PNG con nombres estables.
    destino = RAIZ / 'public/img'
    destino.mkdir(parents=True, exist_ok=True)
    for pag in salida:
        for b in pag['bloques']:
            if b['t'] == 'img':
                nombre = Path(b['src']).name
                (destino / nombre).write_bytes(z.read('word/' + b['src']))
                b['src'] = 'img/' + nombre

    (RAIZ / 'src/cartilla.json').write_text(
        json.dumps(salida, ensure_ascii=False, indent=1) + '\n')
    print(f'{len(salida)} páginas → src/cartilla.json')


if __name__ == '__main__':
    main()

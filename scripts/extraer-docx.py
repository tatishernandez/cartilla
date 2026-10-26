#!/usr/bin/env python3
"""Convierte la cartilla en Word (.docx) en src/cartilla.json y public/img/.

El texto se copia tal cual del documento; solo se clasifica cada párrafo
(título, campo, paso, viñeta, imagen…) para que la web pueda maquetarlo.

La v3 del Word no separa todas las páginas con saltos (por ejemplo, los 12
conceptos van seguidos), así que una página nueva empieza en cada salto de
página y también en los títulos que el índice cuenta como página propia.
El resultado debe tener las 74 páginas del índice.

Uso: python3 scripts/extraer-docx.py [ruta-al-docx]
"""
import json
import re
import sys
import zipfile
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
DOCX = Path(sys.argv[1] if len(sys.argv) > 1 else
            Path.home() / 'Downloads/Cartilla_Jugar_explorar_y_crecer_v3-0a7629a1.docx')
TOTAL_PAGINAS = 74

# Etiquetas de campo que el documento escribe como «Etiqueta. valor».
CAMPOS = [
    'Definición', 'Importancia pedagógica', 'Ejemplo en el aula', 'Ilustración original',
    'Sustento', 'Edad de referencia', 'Papel del docente', 'Base pedagógica',
    'Etapa', 'Edad aproximada', 'Dimensión principal', 'Objetivo pedagógico',
    'Materiales', 'Recurso en video', 'Adaptaciones inclusivas', 'Evidencia para observar',
    'Seguridad',
]
RE_CAMPO = re.compile(r'^(%s)[.:] (.*)$' % '|'.join(map(re.escape, CAMPOS)), re.S)
DATOS_PORTADA = ['Integrantes', 'Asignatura', 'Docente', 'Institución', 'Año · Curso']
RE_DATO = re.compile(r'^(%s)\. (.*)$' % '|'.join(map(re.escape, DATOS_PORTADA)))

# Subtítulos dentro de una página.
SUBTITULOS = {
    'Cuatro etapas · Cuatro dimensiones · 48 experiencias', 'Recurso visual',
    'Rasgos clave de la etapa', 'Doce experiencias para participar',
    'Desarrollo paso a paso', 'Ejemplo ficticio, no resultado real',
}
# Títulos que empiezan página aunque el Word no tenga salto antes.
INICIOS_EXTRA = {'Cómo usar la cartilla', 'Retos para quien lee', 'Bibliografía y fuentes (continuación)'}


def seccion(num, titulo):
    """Rótulo de la cabecera de cada página (las secciones del índice)."""
    if num == 1:
        return 'PORTADA'
    if num == 2:
        return 'NAVEGACIÓN'
    if num in (3, 4):
        return 'INICIO'
    if 5 <= num <= 16:
        return 'CONCEPTOS FUNDAMENTALES'
    if titulo.startswith('Capítulo'):
        return 'ETAPAS DE PIAGET'
    if re.match(r'^\d\d\. ', titulo):
        return 'FICHA PEDAGÓGICA'
    return {69: 'INTERACCIÓN', 70: 'ACOMPAÑAMIENTO', 71: 'HERRAMIENTA PARA EL DOCENTE',
            72: 'REFLEXIÓN'}.get(num, 'REFERENCIAS')


def leer_parrafos(z):
    """Lista de párrafos: (texto, estilo, imágenes, hay_salto_antes)."""
    doc = z.read('word/document.xml').decode()
    rels = dict(re.findall(r'Id="(rId\d+)"[^>]*Target="([^"]+)"',
                           z.read('word/_rels/document.xml.rels').decode()))
    cuerpo = doc[doc.find('<w:body>'):]
    salida, salto = [], False
    for blk in re.findall(r'<w:p[ >].*?</w:p>', cuerpo, re.S):
        if 'w:type="page"' in blk or 'pageBreakBefore' in blk:
            salto = True
        t = ''.join(re.findall(r'<w:t[^>]*>([^<]*)</w:t>', blk)).strip()
        estilo = (re.findall(r'<w:pStyle w:val="([^"]+)"', blk) or [''])[0]
        imgs = [rels[r] for r in re.findall(r'r:embed="(rId\d+)"', blk)]
        if t or imgs:
            salida.append((t, estilo, imgs, salto))
            salto = False
    return salida


def es_inicio(i, parrafos):
    t, _, _, salto = parrafos[i]
    siguiente = next((p[0] for p in parrafos[i + 1:] if p[0]), '')
    return bool(t) and (salto or t in INICIOS_EXTRA or siguiente.startswith('Definición. '))


def paginar(parrafos):
    """Agrupa los párrafos en páginas. En las portadas de capítulo el salto
    va antes de la ilustración, así que esa imagen abre la página."""
    paginas, actual = [], []
    for i, p in enumerate(parrafos):
        imagen_con_salto = p[3] and not p[0]
        if actual and (imagen_con_salto or es_inicio(i, parrafos)):
            paginas.append(actual)
            actual = []
        actual.append(p)
    paginas.append(actual)
    return paginas


def clasificar(num, parrafos):
    bloques, titulo = [], None
    for t, estilo, imgs, _ in parrafos:
        for src in imgs:
            bloques.append({'t': 'img', 'src': src})
        if not t:
            continue
        if titulo is None:
            titulo = t
            bloques.append({'t': 'titulo' if num == 1 else 'h1', 'x': t})
        elif t in SUBTITULOS or (num == 69 and re.match(r'^\d\. ', t)):
            bloques.append({'t': 'h2', 'x': t})
        elif estilo.startswith('List'):
            bloques.append({'t': 'li', 'x': t})
        elif num == 1 and RE_DATO.match(t):
            k, v = RE_DATO.match(t).groups()
            bloques.append({'t': 'dato', 'k': k, 'x': v.split(' · ') if k == 'Integrantes' else v})
        elif re.match(r'^\d\. ', t):
            bloques.append({'t': 'paso', 'n': t[0], 'x': t[3:]})
        elif re.match(r'^https?://', t):
            bloques.append({'t': 'url', 'x': t})
        elif t.endswith('__________'):
            bloques.append({'t': 'linea', 'x': t.rstrip('_').rstrip()})
        elif RE_CAMPO.match(t):
            k, v = RE_CAMPO.match(t).groups()
            bloques.append({'t': 'campo', 'k': k, 'x': v})
        else:
            bloques.append({'t': 'p', 'x': t})
    return titulo, bloques


def medir(datos):
    """Ancho y alto de un JPEG o PNG, leídos de su cabecera."""
    if datos[:8] == b'\x89PNG\r\n\x1a\n':
        return int.from_bytes(datos[16:20], 'big'), int.from_bytes(datos[20:24], 'big')
    i = 2
    while i < len(datos):
        marca, largo = datos[i + 1], int.from_bytes(datos[i + 2:i + 4], 'big')
        if 0xC0 <= marca <= 0xCF and marca not in (0xC4, 0xC8, 0xCC):
            return int.from_bytes(datos[i + 7:i + 9], 'big'), int.from_bytes(datos[i + 5:i + 7], 'big')
        i += 2 + largo
    raise ValueError('imagen sin tamaño')


def main():
    z = zipfile.ZipFile(DOCX)
    paginas = paginar(leer_parrafos(z))
    if len(paginas) != TOTAL_PAGINAS:
        sys.exit(f'Se esperaban {TOTAL_PAGINAS} páginas y salieron {len(paginas)}')

    destino = RAIZ / 'public/img'
    for viejo in destino.glob('image*'):
        viejo.unlink()
    destino.mkdir(parents=True, exist_ok=True)

    salida, tamanos = [], {}
    for n, parrafos in enumerate(paginas, start=1):
        titulo, bloques = clasificar(n, parrafos)
        for b in bloques:
            if b['t'] == 'img':
                nombre = Path(b['src']).name
                ruta = destino / nombre
                if nombre not in tamanos:
                    datos = z.read('word/' + b['src'])
                    ruta.write_bytes(datos)
                    tamanos[nombre] = medir(datos)
                b['src'] = 'img/' + nombre
                b['w'], b['h'] = tamanos[nombre]
        salida.append({'num': f'{n:02d}', 'seccion': seccion(n, titulo), 'bloques': bloques})

    (RAIZ / 'src/cartilla.json').write_text(json.dumps(salida, ensure_ascii=False, indent=1) + '\n')
    print(f'{len(salida)} páginas → src/cartilla.json')


if __name__ == '__main__':
    main()

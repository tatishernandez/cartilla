#!/usr/bin/env python3
"""Convierte la cartilla en Word (.docx) en src/cartilla.json.

El texto se copia tal cual del documento. Se dejan fuera:
  - lo que va antes de «Página 1. Portada» (instrucciones del borrador);
  - los párrafos en cursiva, que según el propio documento son notas de
    diseño («Diseño sugerido…», «Nota…», «[VERIFICAR]…»). Las sugerencias de
    diseño marcadas en rojo se aplican en la maqueta (src/main.js).

Cada «Página N. …» del Word es una página de la cartilla. Dentro de cada una
el texto se reparte en bloques:
  - parrafo: texto corrido;
  - lista: viñetas «Rótulo: texto», con el párrafo «…:» que las presenta;
  - bloque: párrafo «Rótulo: texto» (Reflexión crítica, Mirada crítica…);
  - propuesta: «Propuesta N. Título. Texto»;
  - referencia: una entrada de la bibliografía.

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
            Path.home() / 'Downloads/Cartilla_Infancias_y_tecnologias_digitales_Colombia.docx')

# Pendientes del borrador que se resuelven aquí.
ARREGLOS = {
    # La referencia pedía el enlace oficial de UNICEF o ACNUDH.
    '[VERIFICAR: añadir enlace oficial de UNICEF o ACNUDH].':
        'https://www.unicef.org/es/convencion-derechos-nino/texto-convencion',
    # La reflexión del grupo trae una base y dos indicaciones para las autoras:
    # se publica la base, sin las indicaciones.
    '[Escribir con voz propia, 5 a 8 líneas]. Sugerencia de base: c': 'C',
    ' [Añadir una experiencia personal o de práctica].': '',
    # Nombre completo de una de las integrantes.
    'Integrantes: Tatiana Hernández González': 'Integrantes: Ghensy Tatiana Hernández González',
    'Docente: [nombre de la profe]': 'Docente: Karen Valentina López Linares',
}


def leer(z):
    """Párrafos del documento: (estilo, texto, en_cursiva)."""
    doc = z.read('word/document.xml').decode()
    salida = []
    for p in re.findall(r'<w:p[ >].*?</w:p>', doc[doc.find('<w:body>'):], re.S):
        estilo = re.search(r'<w:pStyle w:val="([^"]+)"', p)
        trozos = []
        for r in re.findall(r'<w:r[ >].*?</w:r>', p, re.S):
            t = html.unescape(''.join(re.findall(r'<w:t[^>]*>([^<]*)</w:t>', r)))
            if t:
                trozos.append((t, bool(re.search(r'<w:i/>|<w:i w:val="(1|true)"', r))))
        texto = re.sub(r'\s+', ' ', ''.join(t for t, _ in trozos)).strip()
        if texto:
            salida.append((estilo.group(1) if estilo else '', texto,
                           all(i for t, i in trozos if t.strip())))
    return salida


def rotulo(texto):
    """«Rótulo: texto» → (rótulo, texto). El rótulo es corto y sin punto
    (salvo entre paréntesis: «Objeto (art. 1)»)."""
    m = re.match(r'^((?:[^:.(]|\([^)]*\)){2,90}?): (.+)$', texto)
    return (m.group(1), m.group(2)) if m else (None, texto)


def extraer(parrafos):
    inicio = next(i for i, (e, t, _) in enumerate(parrafos) if t.startswith('Página 1.'))
    paginas = []
    for estilo, texto, cursiva in parrafos[inicio:]:
        m = re.match(r'^Página (\d+)\. (.+)$', texto)
        if m and estilo.startswith('Ttulo'):
            paginas.append({'n': int(m.group(1)), 'seccion': m.group(2), 'bloques': []})
            continue
        if cursiva:
            continue
        for viejo, nuevo in ARREGLOS.items():
            texto = texto.replace(viejo, nuevo)
        pag, bloques = paginas[-1], paginas[-1]['bloques']

        if texto.startswith('Título: '):
            pag['titulo'] = texto.removeprefix('Título: ')
        elif estilo.startswith('Lista'):
            k, v = rotulo(texto)
            if not (bloques and bloques[-1]['tipo'] == 'lista' and not bloques[-1].get('cerrada')):
                # El párrafo «…:» de justo antes presenta la lista.
                titulo = bloques.pop()['texto'] if bloques and bloques[-1].get('presenta') else None
                bloques.append({'tipo': 'lista', 'titulo': titulo, 'items': []})
            bloques[-1]['items'].append({'rotulo': k, 'texto': v})
        else:
            if bloques and bloques[-1]['tipo'] == 'lista':
                bloques[-1]['cerrada'] = True
            m = re.match(r'^Propuesta (\d+)\. ([^.]+)\. (.+)$', texto)
            if m:
                bloques.append({'tipo': 'propuesta', 'n': int(m.group(1)),
                                'titulo': m.group(2), 'texto': m.group(3)})
            elif pag['n'] == len(paginas) and pag['seccion'].startswith('Referencias'):
                bloques.append({'tipo': 'referencia', 'texto': texto})
            elif texto.endswith(':'):
                bloques.append({'tipo': 'parrafo', 'texto': texto, 'presenta': True})
            else:
                k, v = rotulo(texto)
                bloques.append({'tipo': 'bloque', 'rotulo': k, 'texto': v} if k
                               else {'tipo': 'parrafo', 'texto': texto})

    for pag in paginas:
        for b in pag['bloques']:
            b.pop('cerrada', None)
            b.pop('presenta', None)

    # La portada es texto suelto: título, pregunta, programa e integrantes.
    portada = [b['texto'] if b['tipo'] == 'parrafo' else f"{b['rotulo']}: {b['texto']}"
               for b in paginas.pop(0)['bloques']]
    titulo, subtitulo, programa, personas = portada
    integrantes, _, docente = personas.removeprefix('Integrantes: ').partition('. Docente: ')
    docente = docente.rstrip('.')
    return {
        'portada': {
            'titulo': titulo, 'subtitulo': subtitulo,
            'programa': [s.strip() + '.' for s in programa.rstrip('.').split('. ')],
            'integrantes': [s.strip() for s in integrantes.split(',')],
            # «[nombre de la profe]» queda vacío hasta que el Word lo tenga.
            'docente': None if docente.startswith('[') else docente,
        },
        'paginas': paginas,
    }


def main():
    datos = extraer(leer(zipfile.ZipFile(DOCX)))
    # Indicaciones del borrador que hayan quedado en el texto («[VERIFICAR…]»).
    pendientes = re.findall(r'\[[^\]"]*\s[^\]"]*\]', json.dumps(datos, ensure_ascii=False))
    (RAIZ / 'src/cartilla.json').write_text(json.dumps(datos, ensure_ascii=False, indent=1) + '\n')
    print(f'{len(datos["paginas"]) + 1} páginas → src/cartilla.json')
    if pendientes:
        print('Quedan textos entre corchetes:', *pendientes, sep='\n  ')


if __name__ == '__main__':
    main()

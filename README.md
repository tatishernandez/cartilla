# Infancias, transformaciones y desafíos del futuro

Cartilla digital sobre infancia y tecnologías digitales en Colombia, en seis
láminas que se pasan de lado: https://tatishernandez.github.io/cartilla/

- Desliza de lado, usa las flechas (también las del teclado) o toca los números
  de arriba para ir a cada página. Cada lámina se desplaza hacia abajo si su
  texto no cabe en la pantalla.
- La dirección lleva el número de página (`#3`) para compartir una lámina.

## Contenido

El texto viene de *Cartilla_Infancias_y_tecnologias_digitales_Colombia* (.docx),
copiado tal cual. Para regenerarlo:

```bash
npm run extraer -- ruta/al/Cartilla_Infancias_y_tecnologias_digitales_Colombia.docx
```

`scripts/extraer-docx.py` toma cada «Página N.» del Word y escribe
`src/cartilla.json`. Deja fuera las instrucciones del borrador y los párrafos en
cursiva (notas de diseño), y avisa si queda algún «[VERIFICAR…]» en el texto.

Las sugerencias de diseño marcadas en rojo en el Word se aplican en
`src/main.js`: ilustración en la portada (`src/ilustracion.js`, una niña con
bloques y la tableta apagada), línea del tiempo con cinco hitos e iconos,
una tarjeta con icono y frase corta por derecho, y referencias en lista con
sangría francesa y orden alfabético. Los iconos son de
[Lucide](https://lucide.dev) (`lucide-static`).

## Desarrollo

```bash
npm install
npm run dev
```

## Despliegue

`.github/workflows/deploy.yml` construye con Vite y publica `dist/` en GitHub
Pages en cada push a `main` (Settings → Pages → Source: GitHub Actions).

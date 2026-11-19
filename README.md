# Familias Extraordinarias

Bitácora de un viaje hacia la inclusión: cartilla pedagógica publicada como un
libro digital en el que se pasan las páginas: https://tatishernandez.github.io/cartilla/

- Desliza o toca el borde de la hoja (o usa las flechas) para pasar la página.
- «La ruta» (página 03) lleva a cada una de las 10 estaciones; los números del
  mapa también se pueden tocar. Cada página tiene «↩ La ruta» para volver.
- En pantallas verticales se ve una página a la vez; en horizontales, el libro abierto.

## Contenido

Todo el texto y las ilustraciones vienen de
*Cartilla_Familias_Extraordinarias_ilustrada_10estaciones* (.docx), sin cambios.
Para regenerarlo:

```bash
npm run extraer -- ruta/al/Cartilla_Familias_Extraordinarias_ilustrada_10estaciones.docx
```

`scripts/extraer-docx.py` reparte el Word en portada, «Antes de zarpar», la
ruta, las 10 estaciones, la llegada y los créditos, y escribe `src/cartilla.json`
y las ilustraciones en `public/img/`.

Las fotos de las actividades (estaciones 1, 3 y 10) vienen de la versión del
Word con fotos (*…_10estaciones_fotos2.docx*). Se agregan después, con:

```bash
python3 scripts/agregar-fotos.py ruta/al/Cartilla_..._fotos2.docx
```

El script (necesita Pillow) recorta los marcos que dejó el Word, guarda las
fotos en `public/img/fotos/` y toma de ese Word el nombre corregido de las
autoras. La foto principal ocupa el «Espacio para tu foto» de la estación y las
demás van en una página de galería justo después.

## Desarrollo

```bash
npm install
npm run dev
```

## Despliegue

`.github/workflows/deploy.yml` construye con Vite y publica `dist/` en GitHub
Pages en cada push a `main` (Settings → Pages → Source: GitHub Actions).

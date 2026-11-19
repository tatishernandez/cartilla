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

## Desarrollo

```bash
npm install
npm run dev
```

## Despliegue

`.github/workflows/deploy.yml` construye con Vite y publica `dist/` en GitHub
Pages en cada push a `main` (Settings → Pages → Source: GitHub Actions).

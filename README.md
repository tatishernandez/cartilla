# Jugar, explorar y crecer

Cartilla pedagógica sobre didáctica, desarrollo y juego, publicada como un
libro digital en el que se pasan las páginas: https://tatishernandez.github.io/cartilla/

- Desliza o toca el borde de la hoja (o usa las flechas) para pasar la página.
- El índice lleva a cada sección y cada página tiene «↩ Índice» para volver.
- En pantallas verticales se ve una página a la vez; en horizontales, el libro abierto.

## Contenido

Todo el texto y las ilustraciones vienen de *Cartilla_Jugar_explorar_y_crecer_v3*
(.docx), sin cambios. Para regenerarlo:

```bash
npm run extraer -- ruta/al/Cartilla_Jugar_explorar_y_crecer_v3.docx
```

`scripts/extraer-docx.py` separa el Word en las 74 páginas del índice y escribe
`src/cartilla.json` y las 65 ilustraciones en `public/img/`.

## Desarrollo

```bash
npm install
npm run dev
```

## Despliegue

`.github/workflows/deploy.yml` construye con Vite y publica `dist/` en GitHub
Pages en cada push a `main` (Settings → Pages → Source: GitHub Actions).

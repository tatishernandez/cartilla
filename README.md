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

## Juego: ¿Cuándo llega el carrito?

https://tatishernandez.github.io/cartilla/juego/ (`juego/index.html`, `src/juego/`)

Un carrito avanza a velocidad constante y se esconde detrás de un obstáculo que
tapa el camino hasta el final, así que ya no se vuelve a ver. Hay que presionar
¡YA! (o la barra espaciadora, o tocar la escena) justo cuando su nariz llega a
la meta, una franja a cuadros que sí se ve. Practica la anticipación de
velocidad, la misma habilidad de la prueba psicotécnica para conducir.

- 5 rondas, cada una a una velocidad distinta: la nariz tarda entre 1 y 2,6
  segundos (en desorden) desde la entrada del obstáculo hasta la meta.
- 4 escenarios (`escenarios.js`: campo, ciudad, bosque nevado, playa) y 4
  carritos (`carros.js`: sedán, bus escolar, camioneta, deportivo), repartidos
  sin repetirse seguidos.
- Un solo intento por ronda: la primera presión cuenta, aunque sea muy pronto.
- Al presionar, el carrito se congela y el obstáculo se vuelve transparente para
  ver cuánto le faltaba o cuánto se pasó. Estrellas según el error: 3 (≤ 0,10 s),
  2 (≤ 0,25 s), 1 (≤ 0,5 s). Una barra muestra si fue pronto o tarde.
- El récord y el sonido se guardan en el navegador.

## Desarrollo

```bash
npm install
npm run dev
```

## Despliegue

`.github/workflows/deploy.yml` construye con Vite y publica `dist/` en GitHub
Pages en cada push a `main` (Settings → Pages → Source: GitHub Actions).

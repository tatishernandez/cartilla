// Escenarios del juego. Cada uno tiene:
//  - fondo: lo que se ve detrás de la carretera (cielo, sol, colinas…);
//  - obstaculo: lo que tapa al carrito. Se dibuja en 700 × 310 y empieza en el
//    borde izquierdo; la escena corta lo que sobra a la derecha, así que el
//    carrito ya no vuelve a verse.

const T = '#1d2a4d';
const trazo = `stroke="${T}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;

const nubes = (n = 3) => Array.from({ length: n }, (_, i) => `<div class="nube n${i + 1}"></div>`).join('');

// Ventanas de un edificio, en filas y columnas.
const ventanas = (x, y, w, h, cols, filas, color = '#fff3b0') => {
  const salida = [];
  const gx = w / cols;
  const gy = h / filas;
  for (let f = 0; f < filas; f++) {
    for (let c = 0; c < cols; c++) {
      salida.push(`<rect x="${x + c * gx + gx * 0.22}" y="${y + f * gy + gy * 0.2}" width="${gx * 0.56}"
        height="${gy * 0.55}" rx="2" fill="${(f + c) % 3 ? color : '#ffd166'}" stroke-width="2" />`);
    }
  }
  return salida.join('');
};

// Pino con nieve.
const pino = (x, base, alto) => {
  const w = alto * 0.6;
  return `
    <rect x="${x - 6}" y="${base - alto * 0.18}" width="12" height="${alto * 0.18}" fill="#8d5a3b" />
    <path d="M${x} ${base - alto} L${x + w / 2} ${base - alto * 0.18} L${x - w / 2} ${base - alto * 0.18} Z" fill="#2d8a5f" />
    <path d="M${x} ${base - alto} L${x + w * 0.17} ${base - alto * 0.72} L${x + w * 0.05} ${base - alto * 0.76}
      L${x - w * 0.06} ${base - alto * 0.7} L${x - w * 0.17} ${base - alto * 0.72} Z" fill="#fff" />`;
};

// Palmera.
const palmera = (x, base, alto, inclina = 1) => {
  const tx = x + 26 * inclina;
  const ty = base - alto;
  return `
    <path d="M${x} ${base} C${x + 4 * inclina} ${base - alto * 0.5} ${tx - 10 * inclina} ${ty + 30} ${tx} ${ty}"
      fill="none" stroke="${T}" stroke-width="16" />
    <path d="M${x} ${base} C${x + 4 * inclina} ${base - alto * 0.5} ${tx - 10 * inclina} ${ty + 30} ${tx} ${ty}"
      fill="none" stroke="#b07a4a" stroke-width="10" stroke-dasharray="9 3" />
    ${[-150, -100, -40, 10, 50].map((g) => `
      <ellipse cx="${tx + Math.cos((g * Math.PI) / 180) * 34}" cy="${ty + Math.sin((g * Math.PI) / 180) * 22 + 6}"
        rx="40" ry="11" transform="rotate(${g} ${tx + Math.cos((g * Math.PI) / 180) * 34}
        ${ty + Math.sin((g * Math.PI) / 180) * 22 + 6})" fill="#3fae5a" />`).join('')}
    <circle cx="${tx - 6}" cy="${ty + 8}" r="6" fill="#7a4b2a" /><circle cx="${tx + 6}" cy="${ty + 10}" r="6" fill="#7a4b2a" />`;
};

export const ESCENARIOS = [
  {
    id: 'campo',
    nombre: 'el campo',
    fondo: `
      <div class="sol"></div>${nubes()}
      <svg class="lejos" viewBox="0 0 800 200" preserveAspectRatio="none">
        <path d="M0 110 C120 40 220 60 320 100 C420 140 500 50 600 60 C700 70 760 100 800 95 L800 200 L0 200 Z" fill="#9ee09e" />
        <path d="M0 150 C100 120 240 130 360 145 C480 160 600 125 800 140 L800 200 L0 200 Z" fill="#7ccf83" />
      </svg>`,
    obstaculo: `
      <g ${trazo}>
        <path d="M0 310 L0 150 C20 120 45 95 75 78 C115 45 150 25 195 32 C235 40 255 72 290 72 C330 72 355 14 415 14
          C475 14 505 62 545 72 C585 82 625 52 665 60 L700 66 L700 310 Z" fill="#8a6e5a" />
        <path d="M160 38 C175 30 185 29 195 32 C210 35 220 42 230 52 L214 58 L202 46 L188 58 L176 46 Z" fill="#fff" />
        <path d="M372 30 C390 18 402 14 415 14 C430 14 444 20 456 32 L440 40 L428 28 L414 42 L400 30 L388 40 Z" fill="#fff" />
        <path d="M0 310 L0 205 C60 188 120 200 180 192 C260 182 330 200 420 190 C520 180 600 196 700 188 L700 310 Z" fill="#5fbf6a" />
        <path d="M0 310 L0 168 L34 168 L34 310 Z" fill="#cbb89d" />
        <path d="M0 196 L34 196 M0 226 L34 226 M0 256 L34 256 M0 286 L34 286 M17 168 L17 196 M17 226 L17 256 M17 286 L17 310" stroke-width="2" />
      </g>
      <g ${trazo}>
        <circle cx="120" cy="236" r="16" fill="#4fae5b" /><circle cx="140" cy="240" r="13" fill="#5fc26b" />
        <circle cx="470" cy="232" r="18" fill="#4fae5b" /><circle cx="494" cy="238" r="14" fill="#5fc26b" />
      </g>
      <circle cx="250" cy="250" r="5" fill="#ff7aa8" /><circle cx="300" cy="266" r="5" fill="#ffd23f" />
      <circle cx="380" cy="246" r="5" fill="#ff7aa8" /><circle cx="560" cy="256" r="5" fill="#ffd23f" />
      <circle cx="120" cy="120" r="5" fill="#6e5544" /><circle cx="330" cy="110" r="6" fill="#6e5544" /><circle cx="520" cy="120" r="4" fill="#6e5544" />`,
  },
  {
    id: 'ciudad',
    nombre: 'la ciudad',
    fondo: `
      <div class="sol atardecer"></div>${nubes(2)}
      <svg class="lejos" viewBox="0 0 800 200" preserveAspectRatio="none">
        <path d="M0 200 L0 120 L40 120 L40 80 L90 80 L90 110 L130 110 L130 60 L170 60 L170 100 L220 100 L220 70
          L250 70 L250 40 L280 40 L280 90 L340 90 L340 110 L390 110 L390 55 L440 55 L440 95 L500 95 L500 75 L540 75
          L540 115 L600 115 L600 65 L650 65 L650 100 L700 100 L700 85 L760 85 L760 120 L800 120 L800 200 Z"
          fill="#c98bb9" opacity=".7" />
      </svg>`,
    obstaculo: `
      <g ${trazo}>
        <rect x="0" y="120" width="112" height="190" fill="#ff8fab" />${ventanas(0, 132, 112, 120, 3, 4)}
        <rect x="112" y="58" width="118" height="252" fill="#7b9acc" />${ventanas(112, 72, 118, 180, 3, 6)}
        <rect x="230" y="150" width="100" height="160" fill="#ffd166" />${ventanas(230, 160, 100, 70, 2, 2, '#fff')}
        <path d="M226 236 L334 236 L326 254 L234 254 Z" fill="#ef476f" />
        <path d="M244 236 L252 254 M262 236 L268 254 M280 236 L284 254 M298 236 L300 254 M316 236 L316 254" stroke="#fff" stroke-width="3" />
        <rect x="330" y="36" width="140" height="274" fill="#9b8cf2" />${ventanas(330, 52, 140, 200, 4, 7)}
        <rect x="470" y="108" width="110" height="202" fill="#06d6a0" />${ventanas(470, 122, 110, 130, 3, 4)}
        <rect x="580" y="78" width="120" height="232" fill="#ef476f" />${ventanas(580, 92, 120, 160, 3, 5)}
        <rect x="0" y="286" width="700" height="24" fill="#b8bfd6" />
      </g>`,
  },
  {
    id: 'nieve',
    nombre: 'el bosque nevado',
    fondo: `
      <div class="nieve"></div>
      <svg class="lejos" viewBox="0 0 800 200" preserveAspectRatio="none">
        <path d="M0 140 L110 50 L190 110 L300 20 L420 120 L520 60 L640 130 L720 70 L800 110 L800 200 L0 200 Z" fill="#d7e8fb" />
        <path d="M110 50 L135 70 L120 72 L100 66 Z M300 20 L330 46 L305 44 L285 40 Z M520 60 L545 80 L525 78 L505 74 Z" fill="#fff" />
        <path d="M0 160 C150 130 300 150 420 155 C560 160 680 140 800 150 L800 200 L0 200 Z" fill="#f4f9ff" />
      </svg>`,
    obstaculo: `
      <g ${trazo}>
        <path d="M0 310 L0 170 C80 124 160 112 240 130 C320 148 380 92 470 82 C560 72 640 108 700 116 L700 310 Z" fill="#f4f9ff" />
        ${pino(70, 230, 120)}${pino(150, 210, 150)}${pino(300, 200, 170)}${pino(430, 180, 160)}${pino(560, 196, 150)}${pino(650, 220, 120)}
        <path d="M0 310 L0 236 C120 222 240 240 360 232 C480 224 600 238 700 230 L700 310 Z" fill="#fff" />
        <circle cx="225" cy="250" r="26" fill="#fff" /><circle cx="225" cy="212" r="18" fill="#fff" />
        <path d="M225 212 L246 216 L225 220 Z" fill="#ff8c42" stroke-width="2" />
        <circle cx="219" cy="206" r="2.5" fill="${T}" stroke="none" /><circle cx="231" cy="206" r="2.5" fill="${T}" stroke="none" />
        <path d="M207 196 L243 196 L238 186 L212 186 Z" fill="#ff5a5f" />
        ${pino(500, 300, 110)}${pino(110, 300, 90)}
      </g>`,
  },
  {
    id: 'playa',
    nombre: 'la playa',
    fondo: `
      <div class="sol"></div>${nubes(2)}
      <svg class="lejos" viewBox="0 0 800 200" preserveAspectRatio="none">
        <path d="M560 112 C590 80 640 80 680 112 Z" fill="#7ccf83" />
        <rect x="0" y="110" width="800" height="90" fill="#3fb6e8" />
        <path d="M0 130 C40 122 80 138 120 130 C160 122 200 138 240 130 C280 122 320 138 360 130 C400 122 440 138 480 130
          C520 122 560 138 600 130 C640 122 680 138 720 130 C760 122 800 138 800 130" fill="none" stroke="#fff" stroke-width="3" opacity=".8" />
        <path d="M0 160 C200 150 400 170 800 158 L800 200 L0 200 Z" fill="#f6d78b" />
        <path d="M200 40 l8 6 l8 -6 M240 30 l6 5 l6 -5" fill="none" stroke="${T}" stroke-width="2.5" />
      </svg>`,
    obstaculo: `
      <g ${trazo}>
        <path d="M0 310 L0 168 C70 118 150 108 230 132 C310 156 360 106 450 100 C540 94 620 134 700 124 L700 310 Z" fill="#f6d78b" />
        <path d="M60 200 C90 192 120 196 150 190 M300 210 C340 202 380 206 420 198 M500 180 C540 174 580 178 620 172"
          fill="none" stroke="#d9b25f" stroke-width="3" />
        ${palmera(150, 250, 190, 1)}${palmera(520, 240, 200, -1)}
        <path d="M330 150 L330 260" stroke-width="4" />
        <path d="M268 160 C280 118 380 118 392 160 Z" fill="#ff5a5f" />
        <path d="M300 160 C304 132 318 124 330 122 C342 124 356 132 360 160 Z" fill="#fff" />
        <path d="M0 310 L0 250 C140 240 280 256 420 248 C560 240 640 252 700 246 L700 310 Z" fill="#f2c96d" />
        <rect x="390" y="228" width="44" height="26" fill="#e9b85a" /><rect x="400" y="212" width="24" height="16" fill="#e9b85a" />
        <path d="M390 228 l0 -6 l8 0 l0 6 M426 228 l0 -6 l8 0 l0 6 M406 212 l0 -6 l4 0 l0 6 M414 212 l0 -6 l4 0 l0 6" fill="#e9b85a" stroke-width="2" />
        <circle cx="610" cy="270" r="12" fill="#ff8c42" />
        <path d="M600 268 L620 268" stroke="#fff" stroke-width="3" />
      </g>`,
  },
];

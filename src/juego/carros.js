// Los carritos del juego, de lado y mirando a la derecha (hacia donde
// avanzan): el capó largo va adelante y el faro amarillo en la punta.
// largo: fracción del ancho de la escena. rueda: radio de la rueda en
// unidades del dibujo, para que giren al ritmo del carrito.

const T = '#1d2a4d';

const rueda = (cx, cy, r) => `
  <g class="rueda">
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="${T}" />
    <circle cx="${cx}" cy="${cy}" r="${r * 0.45}" fill="#e6e6e6" stroke-width="2" />
    <path d="M${cx} ${cy - r + 1} L${cx} ${cy - r * 0.55} M${cx} ${cy + r * 0.55} L${cx} ${cy + r - 1}"
      stroke="#e6e6e6" stroke-width="2" />
  </g>`;

const svg = (ancho, alto, cuerpo, sombraY) => `
<svg viewBox="0 0 ${ancho} ${alto}">
  <ellipse cx="${ancho / 2}" cy="${sombraY}" rx="${ancho * 0.43}" ry="3.5" fill="${T}" opacity=".18" />
  <g stroke="${T}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${cuerpo}</g>
</svg>`;

export const CARROS = [
  {
    nombre: 'el carrito rojo',
    largo: 0.13,
    ancho: 120,
    rueda: 10,
    dibujo: svg(120, 64, `
      <path d="M6 42 C6 34 10 30 18 29 L26 28 L36 12 C38 9 41 8 45 8 L68 8 C72 8 75 10 78 13 L90 27 L106 30
        C112 31 116 35 116 41 L116 46 C116 48 114 50 112 50 L10 50 C8 50 6 48 6 46 Z" fill="#ff5a5f" />
      <path d="M40 14 L52 14 L52 26 L32 26 Z" fill="#c7ecff" stroke-width="2.5" />
      <path d="M57 14 L72 14 C74 14 75 15 76 16 L85 26 L57 26 Z" fill="#c7ecff" stroke-width="2.5" />
      <path d="M54.5 29 L54.5 47" stroke-width="2" />
      <rect x="60" y="33" width="7" height="2.5" rx="1" fill="${T}" stroke="none" />
      <path d="M110 33 C114 33 116 36 116 38 L110 38 Z" fill="#ffe066" stroke-width="2" />
      <rect x="6" y="33" width="5" height="5" rx="1" fill="#ffb238" stroke-width="2" />
      ${rueda(28, 50, 10)}${rueda(94, 50, 10)}`, 60),
  },
  {
    nombre: 'el bus escolar',
    largo: 0.18,
    ancho: 170,
    rueda: 11,
    dibujo: svg(170, 72, `
      <path d="M4 52 L4 12 C4 8 7 6 11 6 L132 6 C136 6 138 8 139 11 L143 28 L160 31 C164 32 166 35 166 39
        L166 54 C166 56 164 58 162 58 L8 58 C6 58 4 56 4 54 Z" fill="#ffc93c" />
      ${[12, 36, 60, 84, 108].map((x) => `<rect x="${x}" y="13" width="19" height="15" rx="3" fill="#c7ecff" stroke-width="2.5" />`).join('')}
      <path d="M131 13 L134 13 L138 28 L131 28 Z" fill="#c7ecff" stroke-width="2.5" />
      <path d="M4 36 L166 36" stroke-width="3" />
      <path d="M4 42 L143 42" stroke="#1d2a4d" stroke-width="2" />
      <rect x="118" y="32" width="11" height="22" rx="2" fill="#ffdf7e" stroke-width="2" />
      <path d="M160 38 C164 38 166 40 166 42 L160 42 Z" fill="#fff6c2" stroke-width="2" />
      <rect x="4" y="44" width="5" height="6" rx="1" fill="#ff5a5f" stroke-width="2" />
      ${rueda(34, 58, 11)}${rueda(140, 58, 11)}`, 68),
  },
  {
    nombre: 'la camioneta',
    largo: 0.14,
    ancho: 130,
    rueda: 11,
    dibujo: svg(130, 66, `
      <rect x="18" y="19" width="18" height="12" rx="2" fill="#ff9f1c" stroke-width="2.5" />
      <circle cx="46" cy="25" r="6" fill="#ff5a5f" stroke-width="2.5" />
      <path d="M6 30 L60 30 L60 14 C60 11 62 10 65 10 L86 10 C89 10 91 11 93 14 L102 28 L118 31 C122 32 124 35
        124 40 L124 48 C124 50 122 52 120 52 L10 52 C8 52 6 50 6 48 Z" fill="#3a86ff" />
      <path d="M66 15 L84 15 C86 15 87 16 88 17 L96 28 L66 28 Z" fill="#c7ecff" stroke-width="2.5" />
      <path d="M6 36 L124 36" stroke="#cfe0ff" stroke-width="3" />
      <path d="M60 30 L60 50" stroke-width="2" />
      <path d="M118 33 C122 33 124 35 124 37 L118 37 Z" fill="#ffe066" stroke-width="2" />
      <rect x="6" y="38" width="5" height="6" rx="1" fill="#ff5a5f" stroke-width="2" />
      ${rueda(30, 52, 11)}${rueda(102, 52, 11)}`, 62),
  },
  {
    nombre: 'el deportivo',
    largo: 0.14,
    ancho: 132,
    rueda: 10,
    dibujo: svg(132, 54, `
      <path d="M8 29 L8 19 L24 19 L24 27" fill="#8338ec" />
      <path d="M6 38 C6 32 10 30 16 29 L38 26 L54 15 C57 13 60 12 64 12 L80 12 C84 12 87 14 90 17 L100 26
        L118 30 C123 31 126 34 126 38 L126 40 C126 42 124 44 122 44 L10 44 C8 44 6 42 6 40 Z" fill="#ff8c42" />
      <path d="M59 17 L78 17 C81 17 83 18 85 20 L92 26 L52 26 Z" fill="#c7ecff" stroke-width="2.5" />
      <path d="M14 35 L122 35" stroke="#fff" stroke-width="4" />
      <path d="M119 31 C123 31 125 33 125 35 L119 35 Z" fill="#ffe066" stroke-width="2" />
      ${rueda(30, 44, 10)}${rueda(104, 44, 10)}`, 50),
  },
];

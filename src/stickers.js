// Adornos decorativos en SVG para los bordes de las páginas (estilo
// scrapbook). No llevan contenido académico: son solo ilustración.

const flor = (c) => `<svg viewBox="0 0 64 64"><g fill="${c}">${[0, 72, 144, 216, 288]
  .map((a) => `<ellipse cx="32" cy="16" rx="10" ry="14" transform="rotate(${a} 32 32)"/>`)
  .join('')}</g><circle cx="32" cy="32" r="9" fill="#ffd166"/></svg>`;

const estrella = (c) => `<svg viewBox="0 0 64 64"><path fill="${c}" stroke="#fff" stroke-width="3" stroke-linejoin="round"
  d="M32 5l8 17 19 2-14 13 4 19-17-10-17 10 4-19L5 24l19-2z"/></svg>`;

const crayon = (c) => `<svg viewBox="0 0 64 64"><g transform="rotate(-35 32 32)">
  <rect x="12" y="25" width="34" height="14" rx="3" fill="${c}"/>
  <rect x="18" y="25" width="5" height="14" fill="#fff" opacity=".55"/>
  <path d="M46 25l12 7-12 7z" fill="#f6e3c5"/><path d="M53 29l5 3-5 3z" fill="${c}"/></g></svg>`;

const bloque = (c, letra) => `<svg viewBox="0 0 64 64"><rect x="8" y="8" width="48" height="48" rx="8" fill="${c}"/>
  <rect x="8" y="8" width="48" height="48" rx="8" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="6 5"/>
  <text x="32" y="44" text-anchor="middle" font-family="Baloo 2, sans-serif" font-weight="800" font-size="32" fill="#fff">${letra}</text></svg>`;

const sol = () => `<svg viewBox="0 0 64 64"><g stroke="#ffb703" stroke-width="5" stroke-linecap="round">${[0, 45, 90, 135, 180, 225, 270, 315]
  .map((a) => `<line x1="32" y1="5" x2="32" y2="13" transform="rotate(${a} 32 32)"/>`)
  .join('')}</g><circle cx="32" cy="32" r="15" fill="#ffd166"/>
  <circle cx="27" cy="30" r="2" fill="#7a4e2d"/><circle cx="37" cy="30" r="2" fill="#7a4e2d"/>
  <path d="M26 36q6 5 12 0" fill="none" stroke="#7a4e2d" stroke-width="2.5" stroke-linecap="round"/></svg>`;

const avion = () => `<svg viewBox="0 0 64 64"><path d="M6 30l52-20-16 46-10-18z" fill="#fff" stroke="#5aa9e6" stroke-width="3" stroke-linejoin="round"/>
  <path d="M32 38l26-28" stroke="#5aa9e6" stroke-width="3"/></svg>`;

const pelota = () => `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="24" fill="#ff8fab"/>
  <path d="M8 32h48M32 8c10 8 10 40 0 48M32 8c-10 8-10 40 0 48" fill="none" stroke="#fff" stroke-width="4"/></svg>`;

const corazon = (c) => `<svg viewBox="0 0 64 64"><path fill="${c}" stroke="#fff" stroke-width="3"
  d="M32 54S8 40 8 23a12 12 0 0124-5 12 12 0 0124 5c0 17-24 31-24 31z"/></svg>`;

export const STICKERS = [
  flor('#ff8fab'), estrella('#ffb703'), crayon('#5aa9e6'), bloque('#ef476f', 'A'),
  sol(), flor('#b8a1ff'), avion(), pelota(), bloque('#06d6a0', 'B'), corazon('#ff6b81'),
  crayon('#ef476f'), estrella('#8ecae6'), bloque('#5aa9e6', 'C'), flor('#ffd166'),
];

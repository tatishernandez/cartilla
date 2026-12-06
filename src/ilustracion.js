// Ilustración de la portada: una niña construye una torre de bloques y, a un
// lado, la tableta apagada. Se dibuja en SVG para que sea nítida a cualquier
// tamaño y comparta los colores de la cartilla.
const T = '#2a1d4f'; // tinta
const PIEL = '#b8794f';
const PIEL_SOMBRA = '#9c623d';

export const portada = `
<svg class="ilustracion" viewBox="0 0 500 440" role="img"
  aria-label="Ilustración: una niña pequeña juega con bloques; a su lado hay una tableta apagada">
  <g stroke="${T}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
    <!-- fondo: sol y tapete -->
    <circle cx="250" cy="215" r="190" fill="#ffd95a" stroke="none" />
    <circle cx="420" cy="70" r="16" fill="#ff9ec4" />
    <circle cx="70" cy="110" r="10" fill="#b8a6ff" />
    <path d="M60 52 l6 14 l14 6 l-14 6 l-6 14 l-6 -14 l-14 -6 l14 -6 z" fill="#fff6ea" />
    <ellipse cx="250" cy="388" rx="225" ry="36" fill="#ff6f59" />
    <ellipse cx="250" cy="383" rx="180" ry="22" fill="none" stroke="#fff6ea" stroke-dasharray="2 14" />

    <!-- tableta apagada, recostada en el suelo -->
    <g transform="rotate(-10 432 312)">
      <rect x="392" y="246" width="82" height="118" rx="12" fill="${T}" />
      <rect x="401" y="256" width="64" height="94" rx="5" fill="#3d3170" stroke="none" />
      <path d="M412 268 l20 0 M412 278 l10 0" stroke="#5a4b94" stroke-width="5" />
      <circle cx="433" cy="357" r="2.5" fill="#5a4b94" stroke="none" />
    </g>
    <text x="440" y="226" font-family="Bricolage Grotesque, sans-serif" font-weight="800" font-size="26"
      fill="${T}" stroke="none">z</text>
    <text x="458" y="202" font-family="Bricolage Grotesque, sans-serif" font-weight="800" font-size="18"
      fill="${T}" stroke="none">z</text>

    <!-- torre de bloques -->
    <rect x="262" y="306" width="72" height="72" rx="8" fill="#b8a6ff" />
    <text x="298" y="356" text-anchor="middle" font-family="Bricolage Grotesque, sans-serif" font-weight="800"
      font-size="40" fill="${T}" stroke="none">A</text>
    <rect x="342" y="326" width="52" height="52" rx="7" fill="#ff9ec4" />
    <circle cx="368" cy="352" r="9" fill="#fff6ea" />
    <rect x="270" y="234" width="64" height="72" rx="8" fill="#fff6ea" />
    <text x="302" y="285" text-anchor="middle" font-family="Bricolage Grotesque, sans-serif" font-weight="800"
      font-size="38" fill="#ff6f59" stroke="none">B</text>
    <!-- bloque en la mano -->
    <g transform="rotate(8 312 196)">
      <rect x="282" y="168" width="60" height="58" rx="8" fill="#ff6f59" />
      <text x="312" y="212" text-anchor="middle" font-family="Bricolage Grotesque, sans-serif" font-weight="800"
        font-size="36" fill="#fff6ea" stroke="none">C</text>
    </g>

    <!-- niña -->
    <!-- piernas cruzadas -->
    <path d="M92 372 C92 330 150 318 200 330 C238 338 262 352 262 372 Z" fill="${T}" />
    <ellipse cx="94" cy="370" rx="22" ry="12" fill="#ff9ec4" />
    <ellipse cx="250" cy="374" rx="22" ry="12" fill="#ff9ec4" />
    <!-- cuerpo -->
    <path d="M118 340 C112 280 128 236 172 228 C214 222 238 252 236 340 Z" fill="#ffb547" />
    <path d="M140 272 l60 0" stroke="#fff6ea" stroke-width="7" />
    <path d="M136 296 l70 0" stroke="#fff6ea" stroke-width="7" />
    <!-- brazo que sostiene el bloque -->
    <path d="M214 250 C246 244 266 226 282 206" fill="none" stroke="${T}" stroke-width="26" />
    <path d="M214 250 C246 244 266 226 282 206" fill="none" stroke="#ffb547" stroke-width="18" />
    <circle cx="286" cy="203" r="13" fill="${PIEL}" />
    <!-- brazo de apoyo -->
    <path d="M134 262 C116 290 116 316 136 336" fill="none" stroke="${T}" stroke-width="26" />
    <path d="M134 262 C116 290 116 316 136 336" fill="none" stroke="#ffb547" stroke-width="18" />
    <circle cx="142" cy="338" r="12" fill="${PIEL}" />
    <!-- cuello y cabeza -->
    <rect x="164" y="208" width="22" height="26" rx="6" fill="${PIEL_SOMBRA}" />
    <!-- pelo de atrás y moños -->
    <circle cx="116" cy="140" r="22" fill="${T}" />
    <circle cx="232" cy="140" r="22" fill="${T}" />
    <circle cx="174" cy="160" r="60" fill="${T}" />
    <circle cx="174" cy="166" r="50" fill="${PIEL}" />
    <!-- flequillo -->
    <path d="M122 154 C126 118 156 102 184 106 C210 110 226 126 228 150 C206 146 186 132 176 120 C166 136 146 150 122 154 Z"
      fill="${T}" />
    <!-- cara -->
    <circle cx="156" cy="170" r="5" fill="${T}" stroke="none" />
    <circle cx="194" cy="170" r="5" fill="${T}" stroke="none" />
    <circle cx="144" cy="188" r="8" fill="#ff6f59" stroke="none" opacity=".45" />
    <circle cx="206" cy="188" r="8" fill="#ff6f59" stroke="none" opacity=".45" />
    <path d="M162 192 C168 200 182 200 188 192" fill="none" stroke-width="4" />
    <circle cx="116" cy="140" r="8" fill="#ff9ec4" />
    <circle cx="232" cy="140" r="8" fill="#ff9ec4" />
  </g>
</svg>`;

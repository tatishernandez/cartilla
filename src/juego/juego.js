// ¿Cuándo sale el carrito?
// Un carrito avanza a velocidad constante y se esconde detrás de un túnel o de
// unos arbustos. Hay que presionar justo cuando la nariz del carrito llega al
// otro lado. Es una prueba de anticipación de velocidad, como la del
// psicotécnico de conducir, en versión para niños.
//
// Todas las posiciones van en fracciones del ancho de la escena, así que el
// juego funciona igual en cualquier pantalla. El tiempo se calcula con el
// reloj del navegador, no con los cuadros dibujados.

const RONDAS = 5;
const LARGO = 0.13; // largo del carrito (fracción del ancho)
// Tiempo escondido de cada ronda (segundos): uno de cada, en desorden, para
// que cada ronda vaya a una velocidad distinta.
const ESCONDIDO = [1.0, 1.4, 1.8, 2.2, 2.6];
// Estrellas según el error (segundos).
const NIVELES = [
  { max: 0.1, estrellas: 3, mensaje: '¡PERFECTO!' },
  { max: 0.25, estrellas: 2, mensaje: '¡Muy cerca!' },
  { max: 0.5, estrellas: 1, mensaje: '¡Cerca!' },
  { max: Infinity, estrellas: 0, mensaje: 'Uy, lejos' },
];
const ESCALA = 0.75; // segundos que caben en cada mitad del medidor

const $ = (s) => document.querySelector(s);
const escena = $('#escena');
const carro = $('#carro');
const obstaculo = $('#obstaculo');
const meta = $('#meta');
const flecha = $('#flecha');
const aviso = $('#aviso');
const ya = $('#ya');
const resultado = $('#resultado');

const azar = (a, b) => a + Math.random() * (b - a);
const desordenar = (l) => l.map((v) => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(([, v]) => v);
const segundos = (s) => s.toFixed(2).replace('.', ',');

// Dibujos

carro.innerHTML = `
<svg viewBox="0 0 120 64">
  <ellipse cx="60" cy="60" rx="52" ry="3.5" fill="#1d2a4d" opacity=".18" />
  <g stroke="#1d2a4d" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
    <path d="M6 44 C6 34 12 30 22 29 L36 28 L47 13 C49 10 52 9 56 9 L82 9 C86 9 89 11 91 14 L101 28 L108 30
      C114 32 116 36 116 42 L116 46 C116 48 114 50 112 50 L10 50 C8 50 6 48 6 46 Z" fill="#ff5a5f" />
    <path d="M50 15 L65 15 L65 27 L41 27 Z" fill="#c7ecff" stroke-width="2.5" />
    <path d="M70 15 L85 15 C87 15 88 16 89 17 L96 27 L70 27 Z" fill="#c7ecff" stroke-width="2.5" />
    <path d="M67 30 L67 47" stroke-width="2" />
    <rect x="56" y="33" width="7" height="2.5" rx="1" fill="#1d2a4d" stroke="none" />
    <path d="M109 34 C113 34 115 36 115 39 L109 39 Z" fill="#ffe066" stroke-width="2" />
    <rect x="6" y="34" width="5" height="5" rx="1" fill="#ffb238" stroke-width="2" />
    <g class="rueda"><circle cx="30" cy="50" r="10" fill="#1d2a4d" /><circle cx="30" cy="50" r="4.5" fill="#e6e6e6" stroke-width="2" /><path d="M30 41 L30 45 M30 55 L30 59" stroke="#e6e6e6" stroke-width="2" /></g>
    <g class="rueda"><circle cx="92" cy="50" r="10" fill="#1d2a4d" /><circle cx="92" cy="50" r="4.5" fill="#e6e6e6" stroke-width="2" /><path d="M92 41 L92 45 M92 55 L92 59" stroke="#e6e6e6" stroke-width="2" /></g>
  </g>
</svg>`;

const DIBUJOS = {
  tunel: `
<svg viewBox="0 0 100 100" preserveAspectRatio="none">
  <g stroke="#1d2a4d" stroke-width="3" vector-effect="non-scaling-stroke" stroke-linejoin="round">
    <path d="M0 100 L0 52 C8 26 26 6 50 6 C74 6 92 26 100 52 L100 100 Z" fill="#8a6e5a" vector-effect="non-scaling-stroke" />
    <path d="M30 14 C38 8 44 6 50 6 C58 6 64 8 70 13 L62 20 L55 15 L48 22 L40 15 Z" fill="#fff" vector-effect="non-scaling-stroke" />
    <path d="M0 100 L0 70 C20 60 40 66 55 62 C70 58 85 64 100 66 L100 100 Z" fill="#5fbf6a" vector-effect="non-scaling-stroke" />
    <rect x="0" y="66" width="9" height="34" fill="#cbb89d" vector-effect="non-scaling-stroke" />
    <rect x="91" y="66" width="9" height="34" fill="#cbb89d" vector-effect="non-scaling-stroke" />
  </g>
  <circle cx="30" cy="45" r="2.5" fill="#6e5544" /><circle cx="68" cy="38" r="3" fill="#6e5544" /><circle cx="55" cy="50" r="2" fill="#6e5544" />
</svg>`,
  arbustos: `
<svg viewBox="0 0 100 100" preserveAspectRatio="none">
  <g stroke="#1d2a4d" stroke-width="3" vector-effect="non-scaling-stroke">
    <rect x="18" y="20" width="6" height="60" fill="#9b6a43" vector-effect="non-scaling-stroke" />
    <rect x="72" y="14" width="6" height="66" fill="#9b6a43" vector-effect="non-scaling-stroke" />
    <ellipse cx="21" cy="26" rx="18" ry="22" fill="#4fae5b" vector-effect="non-scaling-stroke" />
    <ellipse cx="75" cy="20" rx="20" ry="24" fill="#3f9a4d" vector-effect="non-scaling-stroke" />
    <ellipse cx="14" cy="78" rx="20" ry="26" fill="#5fc26b" vector-effect="non-scaling-stroke" />
    <ellipse cx="48" cy="74" rx="24" ry="30" fill="#4fae5b" vector-effect="non-scaling-stroke" />
    <ellipse cx="84" cy="78" rx="20" ry="26" fill="#5fc26b" vector-effect="non-scaling-stroke" />
    <path d="M0 100 L0 82 C30 74 70 74 100 82 L100 100 Z" fill="#4fae5b" vector-effect="non-scaling-stroke" />
  </g>
  <circle cx="40" cy="62" r="3" fill="#ff7aa8" /><circle cx="58" cy="78" r="3" fill="#ffd23f" />
  <circle cx="16" cy="70" r="3" fill="#ffd23f" /><circle cx="86" cy="68" r="3" fill="#ff7aa8" />
</svg>`,
};

// Sonidos cortos hechos con el navegador (sin archivos).

let audio;
let conSonido = localStorage.getItem('carrito-sonido') !== 'no';
function tono(freq, dur = 0.12, cuando = 0, tipo = 'triangle', vol = 0.18) {
  if (!conSonido) return;
  audio ??= new AudioContext();
  const t = audio.currentTime + cuando;
  const osc = audio.createOscillator();
  const g = audio.createGain();
  osc.type = tipo;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(g).connect(audio.destination);
  osc.start(t);
  osc.stop(t + dur);
}
const sonidoEstrellas = (n) => {
  if (n === 0) { tono(220, 0.25, 0, 'sine'); tono(165, 0.35, 0.18, 'sine'); return; }
  [523, 659, 784, 1047].slice(0, n + 1).forEach((f, i) => tono(f, 0.18, i * 0.11));
};
const botonSonido = $('#sonido');
function pintarSonido() {
  botonSonido.textContent = conSonido ? '🔊' : '🔇';
  botonSonido.setAttribute('aria-pressed', conSonido);
}
botonSonido.addEventListener('click', () => {
  conSonido = !conSonido;
  localStorage.setItem('carrito-sonido', conSonido ? 'si' : 'no');
  pintarSonido();
});
pintarSonido();

// Estado del juego

let estado = 'inicio'; // inicio · listo · andando · resultado · final
let ronda; // número de ronda (0…4)
let tiempos; // tiempo escondido de cada ronda
let resultados; // { error, estrellas, velocidad } por ronda
let r; // datos de la ronda actual
let inicioReloj;

const marcadores = $('#rondas');
function pintarRondas() {
  marcadores.innerHTML = Array.from({ length: RONDAS }, (_, i) => {
    const res = resultados?.[i];
    const clase = res ? 'hecha' : i === ronda && estado !== 'final' ? 'actual' : '';
    const txt = res ? '★'.repeat(res.estrellas) + '☆'.repeat(3 - res.estrellas) : i + 1;
    return `<li class="${clase}">${txt}</li>`;
  }).join('');
}

function velocidadDe(v) {
  if (v < 0.16) return { icono: '🐢', nombre: 'despacito' };
  if (v < 0.26) return { icono: '🚗', nombre: 'normal' };
  return { icono: '🚀', nombre: 'rapidísimo' };
}

function nuevaPartida() {
  ronda = 0;
  resultados = [];
  tiempos = desordenar(ESCONDIDO).map((t) => t + azar(-0.15, 0.15));
  prepararRonda();
}

function prepararRonda() {
  const ancho = azar(0.28, 0.36);
  const desde = azar(0.36, 0.46);
  r = {
    desde, // donde empieza el obstáculo
    hasta: desde + ancho, // donde sale el carrito
    v: ancho / tiempos[ronda], // anchos de escena por segundo
    tipo: ronda % 2 ? 'arbustos' : 'tunel',
    inicio: -0.02, // la nariz del carrito al empezar (aún fuera de la escena)
  };
  r.salida = (r.hasta - r.inicio) / r.v; // segundos hasta que asoma la nariz

  obstaculo.innerHTML = DIBUJOS[r.tipo];
  obstaculo.style.left = `${r.desde * 100}%`;
  obstaculo.style.width = `${(r.hasta - r.desde) * 100}%`;
  obstaculo.classList.remove('rayos-x');
  escena.classList.remove('revelado');
  meta.style.left = `${r.hasta * 100}%`;
  meta.classList.remove('visible');
  flecha.classList.remove('visible');
  // Las ruedas giran al ritmo del carrito (una vuelta ≈ 0,62 largos).
  carro.style.setProperty('--giro', `${(0.62 * LARGO) / r.v}s`);
  carro.classList.remove('andando');
  ponerCarro(r.inicio);

  resultado.hidden = true;
  ya.hidden = false;
  ya.disabled = true;
  estado = 'listo';
  pintarRondas();
  decir(`Ronda ${ronda + 1} de ${RONDAS}<br />¡Prepárate!`);
  tono(440, 0.1);
  setTimeout(() => {
    if (estado !== 'listo') return;
    decir('');
    ya.disabled = false;
    estado = 'andando';
    carro.classList.add('andando');
    inicioReloj = performance.now();
    requestAnimationFrame(cuadro);
  }, 1300);
}

// La nariz del carrito en la posición x (fracción del ancho).
function ponerCarro(x) {
  carro.style.transform = `translateX(${((x - LARGO) / LARGO) * 100}%)`;
}

function cuadro(ahora) {
  if (estado !== 'andando') return;
  const t = (ahora - inicioReloj) / 1000;
  const x = r.inicio + r.v * t;
  ponerCarro(x);
  // Si nadie presiona, el carrito se va de la escena.
  if (x > 1 + LARGO) return terminar(null);
  requestAnimationFrame(cuadro);
}

let avisoTemporal;
function decir(html, ms) {
  aviso.innerHTML = html;
  aviso.classList.toggle('visible', !!html);
  clearTimeout(avisoTemporal);
  if (ms) avisoTemporal = setTimeout(() => decir(''), ms);
}

function presionar(cuando) {
  if (estado !== 'andando') return;
  const t = (cuando - inicioReloj) / 1000;
  const x = r.inicio + r.v * t;
  // Mientras el carrito no esté escondido del todo, no cuenta.
  if (x < r.desde + LARGO) {
    decir('¡Espera a que se esconda!', 900);
    tono(200, 0.08, 0, 'square', 0.06);
    return;
  }
  terminar(t - r.salida, x);
}

function terminar(error, x) {
  estado = 'resultado';
  carro.classList.remove('andando');
  ya.hidden = true;
  decir('');

  const vel = velocidadDe(r.v);
  const nivel = error === null ? NIVELES.at(-1) : NIVELES.find((n) => Math.abs(error) <= n.max);
  resultados.push({ error, estrellas: nivel.estrellas, vel });
  pintarRondas();

  // Se congela el carrito donde estaba al presionar y el obstáculo se vuelve
  // transparente para ver cuánto le faltaba (o cuánto se pasó).
  if (error !== null) {
    ponerCarro(x);
    obstaculo.classList.add('rayos-x');
    escena.classList.add('revelado');
    const a = Math.min(x, r.hasta);
    const b = Math.max(x, r.hasta);
    flecha.style.left = `${a * 100}%`;
    flecha.style.width = `${(b - a) * 100}%`;
    flecha.querySelector('span').textContent = Math.abs(error) <= 0.1 ? '¡Justo!' : error < 0 ? 'Le faltaba' : 'Se pasó';
    flecha.classList.toggle('pasado', error > 0);
    flecha.classList.add('visible');
  }
  meta.classList.add('visible');

  $('#estrellas').innerHTML = [0, 1, 2].map((i) =>
    `<span class="${i < nivel.estrellas ? 'llena' : ''}" style="--i:${i}">★</span>`).join('');
  let mensaje = nivel.mensaje;
  let detalle;
  if (error === null) {
    mensaje = '¡Se escapó!';
    detalle = 'No alcanzaste a presionar. ¡La próxima vez!';
  } else if (Math.abs(error) <= 0.1) {
    detalle = `Solo ${segundos(Math.abs(error))} s de diferencia.`;
  } else {
    if (nivel.estrellas === 0) mensaje = error < 0 ? '¡Uy, muy pronto!' : '¡Uy, muy tarde!';
    detalle = `Presionaste ${segundos(Math.abs(error))} s ${error < 0 ? 'antes' : 'después'} de que saliera.`;
  }
  $('#mensaje').textContent = mensaje;
  $('#detalle').textContent = `${detalle} Iba ${vel.icono} ${vel.nombre}.`;

  const pos = error === null ? 0.95 : Math.max(-0.95, Math.min(0.95, error / ESCALA));
  const marcador = $('#marcador');
  marcador.style.left = '50%';
  requestAnimationFrame(() => requestAnimationFrame(() => { marcador.style.left = `${50 + pos * 50}%`; }));

  $('#siguiente').textContent = ronda === RONDAS - 1 ? 'Ver resultado ▶' : 'Siguiente ▶';
  resultado.hidden = false;
  sonidoEstrellas(nivel.estrellas);
}

function siguiente() {
  if (estado !== 'resultado') return;
  ronda += 1;
  if (ronda < RONDAS) prepararRonda();
  else mostrarFinal();
}

function mostrarFinal() {
  estado = 'final';
  pintarRondas();
  const total = resultados.reduce((s, x) => s + x.estrellas, 0);
  const maximo = RONDAS * 3;
  const record = Math.max(total, +localStorage.getItem('carrito-record') || 0);
  localStorage.setItem('carrito-record', record);
  $('#final-titulo').textContent = total >= 13 ? '¡Eres un as del volante!'
    : total >= 9 ? '¡Muy bien!' : total >= 5 ? '¡Vas mejorando!' : '¡Sigue practicando!';
  $('#final-total').innerHTML = `<b>${total}</b> de ${maximo} ★`;
  $('#final-lista').innerHTML = resultados.map((x, i) => `
    <li>
      <span>Ronda ${i + 1} ${x.vel.icono}</span>
      <span class="mini">${'★'.repeat(x.estrellas)}${'☆'.repeat(3 - x.estrellas)}</span>
      <span>${x.error === null ? 'se escapó' : Math.abs(x.error) <= 0.1 ? '¡justo!'
        : `${segundos(Math.abs(x.error))} s ${x.error < 0 ? 'antes' : 'tarde'}`}</span>
    </li>`).join('');
  $('#final-record').textContent = `Tu récord: ${record} ★`;
  [523, 659, 784, 1047, 1319].forEach((f, i) => tono(f, 0.2, i * 0.12));
  $('#final').showModal();
}

// Controles: la barra espaciadora (o Enter) sirve para todo; en pantallas
// táctiles, el botón ¡YA! o tocar la escena.

ya.addEventListener('pointerdown', (e) => { e.preventDefault(); presionar(e.timeStamp); });
escena.addEventListener('pointerdown', (e) => presionar(e.timeStamp));
$('#siguiente').addEventListener('click', siguiente);
$('#jugar').addEventListener('click', () => { $('#inicio').close(); nuevaPartida(); });
$('#otra').addEventListener('click', () => { $('#final').close(); nuevaPartida(); });
// Cerrar un cuadro con Escape no debe dejar el juego sin empezar.
$('#inicio').addEventListener('cancel', (e) => e.preventDefault());
$('#final').addEventListener('cancel', (e) => e.preventDefault());

window.addEventListener('keydown', (e) => {
  if (e.key !== ' ' && e.key !== 'Enter') return;
  if (e.repeat) { e.preventDefault(); return; }
  if (estado === 'andando') { e.preventDefault(); presionar(e.timeStamp); }
  else if (estado === 'resultado') { e.preventDefault(); siguiente(); }
  // En los cuadros de inicio y final, Espacio/Enter activan el botón enfocado.
});

pintarRondas();
ponerCarro(-0.02);
obstaculo.innerHTML = DIBUJOS.tunel;
obstaculo.style.left = '40%';
obstaculo.style.width = '32%';
$('#inicio').showModal();

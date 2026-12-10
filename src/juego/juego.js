// ¿Cuándo llega el carrito?
// Un carrito avanza a velocidad constante y se esconde detrás de un obstáculo
// que tapa el camino hasta el final; ya no se vuelve a ver. Hay que presionar
// justo cuando su nariz llega a la meta, una franja a cuadros que sí se ve.
// Es una prueba de anticipación de velocidad, como la del psicotécnico de
// conducir, en versión para niños.
//
// Todas las posiciones van en fracciones del ancho de la escena, así que el
// juego funciona igual en cualquier pantalla. El tiempo se calcula con el
// reloj del navegador, no con los cuadros dibujados.

import { CARROS } from './carros.js';
import { ESCENARIOS } from './escenarios.js';

const RONDAS = 5;
const OBSTACULO = 0.72; // ancho del obstáculo: siempre llega más allá del borde
// Tiempo que tarda la nariz del carrito desde la entrada hasta la meta
// (segundos): uno de cada, en desorden, para que cada ronda vaya a una
// velocidad distinta.
const ESCONDIDO = [1.0, 1.4, 1.8, 2.2, 2.6];
// Estrellas según el error (segundos).
const NIVELES = [
  { max: 0.1, estrellas: 3, mensaje: '¡PERFECTO!' },
  { max: 0.25, estrellas: 2, mensaje: '¡Muy cerca!' },
  { max: 0.5, estrellas: 1, mensaje: '¡Cerca!' },
  { max: Infinity, estrellas: 0, mensaje: 'Uy, lejos' },
];
const ESCALA = 0.75; // segundos que caben en cada mitad del medidor
const ESPERA_MAXIMA = 1.2; // segundos después de la meta sin presionar
const PAUSA_RESULTADO = 700; // ms antes de poder pasar a la siguiente ronda

const $ = (s) => document.querySelector(s);
const escena = $('#escena');
const fondo = $('#fondo');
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
let plan; // escenario, carrito y tiempo escondido de cada ronda
let resultados; // { error, estrellas, vel } por ronda
let r; // datos de la ronda actual
let inicioReloj;
let seguirDesde = 0;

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

// Reparte escenarios y carritos para que no se repitan seguidos.
function repartir(lista) {
  let salida = [];
  while (salida.length < RONDAS) {
    let tanda = desordenar(lista);
    if (salida.length && tanda[0] === salida.at(-1)) tanda = [...tanda.slice(1), tanda[0]];
    salida = salida.concat(tanda);
  }
  return salida.slice(0, RONDAS);
}

function ponerEscenario(esc) {
  escena.dataset.escena = esc.id;
  fondo.innerHTML = esc.fondo;
  obstaculo.innerHTML = esc.obstaculo;
}

function nuevaPartida() {
  ronda = 0;
  resultados = [];
  const escenarios = repartir(ESCENARIOS);
  const carros = repartir(CARROS);
  const tiempos = desordenar(ESCONDIDO).map((t) => t + azar(-0.15, 0.15));
  plan = tiempos.map((t, i) => ({ t, escenario: escenarios[i], carro: carros[i] }));
  prepararRonda();
}

function prepararRonda() {
  const { t, escenario, carro: c } = plan[ronda];
  const desde = azar(0.3, 0.36);
  const hasta = Math.min(desde + azar(0.3, 0.46), 0.86);
  r = {
    desde, // donde empieza el obstáculo
    hasta, // la meta
    largo: c.largo,
    v: (hasta - desde) / t, // anchos de escena por segundo
    inicio: -0.02, // la nariz del carrito al empezar (aún fuera de la escena)
    carro: c,
  };
  r.llegada = (r.hasta - r.inicio) / r.v; // segundos hasta que la nariz llega a la meta

  ponerEscenario(escenario);
  obstaculo.style.left = `${r.desde * 100}%`;
  obstaculo.classList.remove('rayos-x');
  escena.classList.remove('revelado');
  meta.style.left = `${r.hasta * 100}%`;
  flecha.classList.remove('visible');

  carro.innerHTML = c.dibujo;
  carro.style.width = `${c.largo * 100}%`;
  // Las ruedas giran al ritmo del carrito.
  carro.style.setProperty('--giro', `${((2 * Math.PI * c.rueda) / c.ancho) * c.largo / r.v}s`);
  carro.classList.remove('andando');
  ponerCarro(r.inicio);

  resultado.hidden = true;
  ya.hidden = false;
  ya.disabled = true;
  estado = 'listo';
  pintarRondas();
  decir(`Ronda ${ronda + 1} de ${RONDAS}<br /><small>${escenario.nombre} · ${c.nombre}</small>`);
  tono(440, 0.1);
  setTimeout(() => {
    if (estado !== 'listo') return;
    decir('');
    ya.disabled = false;
    estado = 'andando';
    carro.classList.add('andando');
    inicioReloj = performance.now();
    requestAnimationFrame(cuadro);
  }, 1500);
}

// La nariz del carrito en la posición x (fracción del ancho).
function ponerCarro(x) {
  carro.style.transform = `translateX(${((x - r.largo) / r.largo) * 100}%)`;
}

function cuadro(ahora) {
  if (estado !== 'andando') return;
  const t = (ahora - inicioReloj) / 1000;
  ponerCarro(r.inicio + r.v * t);
  // Si nadie presiona, la ronda termina un rato después de la meta.
  if (t > r.llegada + ESPERA_MAXIMA) return terminar(null);
  requestAnimationFrame(cuadro);
}

let avisoTemporal;
function decir(html, ms) {
  aviso.innerHTML = html;
  aviso.classList.toggle('visible', !!html);
  clearTimeout(avisoTemporal);
  if (ms) avisoTemporal = setTimeout(() => decir(''), ms);
}

// Un solo intento por ronda: la primera presión siempre cuenta.
function presionar(cuando) {
  if (estado !== 'andando') return;
  const t = (cuando - inicioReloj) / 1000;
  terminar(t - r.llegada, r.inicio + r.v * t);
}

function terminar(error, x) {
  estado = 'resultado';
  seguirDesde = performance.now() + PAUSA_RESULTADO;
  carro.classList.remove('andando');
  ya.hidden = true;
  decir('');

  const vel = velocidadDe(r.v);
  const nivel = error === null ? NIVELES.at(-1) : NIVELES.find((n) => Math.abs(error) <= n.max);
  resultados.push({ error, estrellas: nivel.estrellas, vel });
  pintarRondas();

  // El carrito se queda donde estaba al presionar (o en la meta pasada, si no
  // se presionó) y el obstáculo se vuelve transparente para verlo.
  x ??= r.inicio + r.v * (r.llegada + ESPERA_MAXIMA);
  ponerCarro(x);
  obstaculo.classList.add('rayos-x');
  escena.classList.add('revelado');
  const a = Math.min(x, r.hasta);
  const b = Math.max(x, r.hasta);
  flecha.style.left = `${a * 100}%`;
  flecha.style.width = `${(b - a) * 100}%`;
  flecha.querySelector('span').textContent = error !== null && Math.abs(error) <= 0.1 ? '¡Justo!'
    : error !== null && error < 0 ? 'Le faltaba' : 'Se pasó';
  flecha.classList.toggle('pasado', error === null || error > 0);
  flecha.classList.add('visible');

  $('#estrellas').innerHTML = [0, 1, 2].map((i) =>
    `<span class="${i < nivel.estrellas ? 'llena' : ''}" style="--i:${i}">★</span>`).join('');
  let mensaje = nivel.mensaje;
  let detalle;
  if (error === null) {
    mensaje = '¡Se pasó de la meta!';
    detalle = 'No alcanzaste a presionar.';
  } else if (Math.abs(error) <= 0.1) {
    detalle = `Solo ${segundos(Math.abs(error))} s de diferencia.`;
  } else {
    if (nivel.estrellas === 0) mensaje = error < 0 ? '¡Uy, muy pronto!' : '¡Uy, muy tarde!';
    detalle = `Presionaste ${segundos(Math.abs(error))} s ${error < 0 ? 'antes' : 'después'} de que llegara.`;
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
  // Una pausa corta evita saltarse el resultado por presionar varias veces.
  if (estado !== 'resultado' || performance.now() < seguirDesde) return;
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
      <span>${x.error === null ? 'no presionó' : Math.abs(x.error) <= 0.1 ? '¡justo!'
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
  // En los cuadros de inicio y final, Espacio/Enter activan el botón enfocado.
  if (estado === 'inicio' || estado === 'final') return;
  e.preventDefault();
  if (e.repeat) return;
  if (estado === 'andando') presionar(e.timeStamp);
  else if (estado === 'resultado') siguiente();
});

// Vista de fondo mientras se lee el cuadro de inicio.
r = { largo: CARROS[0].largo };
ponerEscenario(ESCENARIOS[0]);
obstaculo.style.left = '34%';
meta.style.left = '70%';
carro.innerHTML = CARROS[0].dibujo;
carro.style.width = `${CARROS[0].largo * 100}%`;
ponerCarro(0.24);
pintarRondas();
$('#inicio').showModal();

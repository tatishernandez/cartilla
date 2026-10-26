import { PageFlip } from 'page-flip';
import paginas from './cartilla.json';
import { STICKERS } from './stickers.js';

const asset = (path) => import.meta.env.BASE_URL + path;
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// Enlaces dentro del texto (p. ej., el video de la ficha 03).
const enlazar = (t) => esc(t).replace(/https?:\/\/[^\s<]+/g, (u) => `<a href="${u}" target="_blank" rel="noopener">${u}</a>`);
const imagen = (b, clase = '') =>
  `<img class="ilustracion ${clase}" src="${asset(b.src)}" width="${b.w}" height="${b.h}" alt="" />`;
const slug = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');

const INDICE = 1; // posición de la página «Contenido» (02)

// Etapa de Piaget de cada página, para darle su color.
const ETAPAS = ['Sensoriomotora', 'Preoperacional', 'Operaciones concretas', 'Operaciones formales'];
function etapaDe(pag) {
  const texto = pag.bloques.map((b) => (b.k === 'Etapa' ? b.x : b.t === 'h1' ? b.x : '')).join(' ');
  const i = ETAPAS.findIndex((e) => texto.includes(e));
  return i < 0 ? '' : `etapa-${i + 1}`;
}

// En el índice, los números de página («· 17», «· 18-29») llevan a esa página.
const conEnlaces = (t) =>
  esc(t).replace(/· (\d+)(-\d+)?/g, (_, a, b = '') => `· <button class="ir" data-ir="${+a}">${a}${b}</button>`);

function bloque(b, pag) {
  switch (b.t) {
    case 'titulo': return `<h1 class="titulo">${esc(b.x)}</h1>`;
    case 'h1': return `<h2 class="h1">${esc(b.x)}</h2>`;
    case 'h2': return `<h3 class="h2">${esc(b.x)}</h3>`;
    case 'li': return `<li>${esc(b.x)}</li>`;
    case 'paso': return `<li class="paso"><span class="n">${b.n}</span><span>${esc(b.x)}</span></li>`;
    case 'url': return `<p class="url"><a href="${esc(b.x)}" target="_blank" rel="noopener">${esc(b.x)}</a></p>`;
    case 'linea': return `<p class="linea"><span>${esc(b.x)}</span><span class="raya"></span></p>`;
    case 'img': return imagen(b);
    case 'campo': return `<div class="campo campo-${slug(b.k)}"><b>${esc(b.k)}.</b> ${enlazar(b.x)}</div>`;
    case 'dato': return `<div class="dato"><b>${esc(b.k)}</b><span>${
      Array.isArray(b.x) ? b.x.map(esc).join('<br />') : esc(b.x)}</span></div>`;
    default: return pag.seccion === 'NAVEGACIÓN' && /· \d/.test(b.x)
      ? `<p class="entrada">${conEnlaces(b.x)}</p>`
      : `<p>${enlazar(b.x)}</p>`;
  }
}

// Agrupa elementos de lista consecutivos en <ul>/<ol>.
function cuerpo(pag) {
  let html = '';
  let lista = null;
  for (const b of pag.bloques) {
    const tipo = b.t === 'li' ? 'ul' : b.t === 'paso' ? 'ol' : null;
    if (tipo !== lista) {
      if (lista) html += `</${lista}>`;
      if (tipo) html += `<${tipo} class="${tipo === 'ol' ? 'pasos' : 'vinetas'}">`;
      lista = tipo;
    }
    html += bloque(b, pag);
  }
  if (lista) html += `</${lista}>`;
  return html;
}

// Ficha: el número y título van en la insignia; etapa, edad y dimensión como
// etiquetas; la ilustración, como foto pegada junto a ellas.
function ficha(pag) {
  const [h1, ...todo] = pag.bloques;
  const foto = todo.find((b) => b.t === 'img');
  const resto = todo.filter((b) => b !== foto);
  const [, num, titulo] = h1.x.match(/^(\d+)\. (.*)$/);
  const chips = resto.filter((b) => ['Etapa', 'Edad aproximada', 'Dimensión principal'].includes(b.k));
  const dim = chips.find((b) => b.k === 'Dimensión principal');
  return `
    <header class="ficha-cab">
      <span class="insignia">${num}</span>
      <h2 class="h1">${esc(titulo)}</h2>
    </header>
    ${foto ? `<figure class="foto">${imagen(foto)}</figure>` : ''}
    <div class="chips">${chips.map((b) => `<span class="chip chip-${slug(b.k)}${
      b === dim ? ` dim-${slug(b.x)}` : ''}"><b>${esc(b.k)}:</b> ${esc(b.x)}</span>`).join('')}</div>
    ${cuerpo({ ...pag, bloques: resto.filter((b) => !chips.includes(b)) })}`;
}

const libro = document.querySelector('#libro');
libro.innerHTML = paginas.map((pag, i) => {
  const tipo = slug(pag.seccion);
  const s1 = STICKERS[(i * 2) % STICKERS.length];
  const s2 = STICKERS[(i * 2 + 5) % STICKERS.length];
  const contenido = tipo === 'ficha-pedagogica' ? ficha(pag) : cuerpo(pag);
  return `
    <section class="pagina ${tipo} ${etapaDe(pag)} ${i % 2 ? 'impar' : 'par'}" ${i === 0 ? 'data-density="hard"' : ''}>
      <div class="marco" aria-hidden="true"></div>
      <div class="pegatina p1" aria-hidden="true">${s1}</div>
      <div class="pegatina p2" aria-hidden="true">${s2}</div>
      <div class="papel">
        ${i ? `<p class="cabecera"><span>${esc(pag.seccion)}</span></p>` : ''}
        <div class="contenido">${contenido}</div>
        ${i ? `<footer class="pie">
          ${i !== INDICE ? `<button class="ir volver" data-ir="${INDICE + 1}">↩ Índice</button>` : '<span></span>'}
          <span class="num">${pag.num}</span>
        </footer>` : ''}
      </div>
    </section>`;
}).join('');

// Ajusta la letra de cada página para que su contenido quepa sin cortarse.
// Todo se mide en unidades relativas al ancho de la página, así que basta
// medir una vez a tamaño de referencia.
async function ajustarLetra() {
  // Las fuentes web se descargan solo cuando se usan: se piden antes de medir.
  await Promise.all(['800 1em "Baloo 2"', '400 1em Nunito', '700 1em Nunito', '800 1em Nunito', 'italic 400 1em Nunito']
    .map((f) => document.fonts.load(f).catch(() => {})));
  await document.fonts.ready;
  // Las imágenes llevan width/height, así que su espacio se conoce sin descargarlas.
  libro.classList.add('midiendo');
  for (const pag of libro.querySelectorAll('.pagina')) {
    // La escala va en .papel: StPageFlip reescribe el style de .pagina.
    const papel = pag.querySelector('.papel');
    const caja = pag.querySelector('.contenido');
    let escala = 1;
    // Alto real del contenido (la caja ocupa todo el espacio disponible, así
    // que scrollHeight no sirve para medir holgura). Se deja un 3 % libre:
    // en pantallas pequeñas el redondeo de la letra suma unos píxeles.
    const alto = () => Math.max(...[...caja.children].map((c) => c.getBoundingClientRect().bottom))
      - caja.getBoundingClientRect().top;
    while (alto() > caja.clientHeight * 0.97 && escala > 0.6) {
      escala -= 0.02;
      papel.style.setProperty('--escala', escala);
    }
  }
  libro.classList.remove('midiendo');
}

ajustarLetra().then(iniciar);

function iniciar() {
  // StPageFlip muestra una sola página si el ancho es menor que 2 × minWidth.
  // En pantallas verticales se fuerza una página; en horizontales, dos.
  const ancho = document.querySelector('.caja-libro').clientWidth;
  const vertical = matchMedia('(orientation: portrait)').matches;
  const minWidth = Math.floor(vertical ? ancho * 0.9 : (ancho / 2) * 0.8);
  matchMedia('(orientation: portrait)').addEventListener('change', () => location.reload());

  const flip = new PageFlip(libro, {
    width: 500,
    height: 707,
    size: 'stretch',
    minWidth,
    maxWidth: 620,
    minHeight: 340,
    maxHeight: 877,
    showCover: true,
    usePortrait: true,
    mobileScrollSupport: false,
    maxShadowOpacity: 0.35,
    flippingTime: 750,
  });
  flip.loadFromHTML(libro.querySelectorAll('.pagina'));

  const contador = document.querySelector('#contador');
  function actualizar() {
    const i = flip.getCurrentPageIndex();
    // Con el libro abierto se ven dos páginas (salvo la portada y la última).
    const doble = flip.getOrientation() === 'landscape' && i > 0 && i < paginas.length - 1;
    contador.textContent = doble
      ? `Páginas ${paginas[i].num}–${paginas[i + 1].num} de ${paginas.length}`
      : `Página ${paginas[i].num} de ${paginas.length}`;
    history.replaceState(null, '', `#${paginas[i].num}`);
  }
  flip.on('flip', actualizar);
  flip.on('changeOrientation', actualizar);

  // Abre en la página indicada en la URL (#18), si la hay.
  const inicial = paginas.findIndex((p) => p.num === location.hash.slice(1));
  if (inicial > 0) flip.turnToPage(inicial);
  actualizar();

  const ir = (num) => flip.flip(Math.max(0, num - 1));
  document.querySelector('#anterior').addEventListener('click', () => flip.flipPrev());
  document.querySelector('#siguiente').addEventListener('click', () => flip.flipNext());
  document.querySelector('#indice').addEventListener('click', () => ir(INDICE + 1));
  libro.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ir]');
    if (b) { e.stopPropagation(); ir(+b.dataset.ir); }
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') flip.flipNext();
    if (e.key === 'ArrowLeft') flip.flipPrev();
  });
}

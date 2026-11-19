import { PageFlip } from 'page-flip';
import cartilla from './cartilla.json';

const { portada, zarpar, ruta, estaciones, iconos, llegada, creditos } = cartilla;

const asset = (path) => import.meta.env.BASE_URL + path;
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// Comillas tipográficas para los títulos citados ('El gran viaje…' → «…»).
const comillas = (t) => esc(t).replace(/'([^']+)'/g, '“$1”');
const img = (src, clase = '', alt = '') => `<img class="${clase}" src="${asset(src)}" alt="${esc(alt)}" />`;
const dos = (n) => String(n).padStart(2, '0');

// Cada estación toma el color de su número en el mapa de la ruta.
const COLORES = ['terracota', 'petroleo', 'mostaza', 'salvia'];
const color = (n) => COLORES[(n - 1) % 4];

// Posición de cada número sobre la ilustración del mapa (en % de su tamaño).
const PARADAS = [
  [10.3, 14.4], [50, 14.4], [89.7, 14.4], [89.7, 38.1], [50, 38.1],
  [10.3, 38.1], [10.3, 61.9], [50, 61.9], [89.7, 61.9], [50.2, 84.7],
];

const RUTA = 3; // número de página de «La ruta del viaje»
// Las estaciones van después de la ruta; las que tienen fotos llevan además
// una página de galería, que corre las siguientes.
const paginaDe = (n) => RUTA + n + estaciones.filter((e) => e.n < n && e.fotos?.galeria.length).length;

const paginas = [];
const agregar = (tipo, html, opciones = {}) => paginas.push({ tipo, html, ...opciones });

agregar('portada', `
  ${img(portada.img, 'portada-img')}
  <div class="portada-texto">
    <p class="volanta">${esc(portada.sobretitulo)}</p>
    <h1 class="portada-titulo">${esc(portada.titulo)}</h1>
    <p class="portada-sub">${esc(portada.subtitulo)}</p>
    <blockquote class="lema">${portada.lema.map(esc).join('<br />')}</blockquote>
    <p class="proyecto">${esc(portada.proyecto)}</p>
    <p class="enfasis">${esc(portada.enfasis)}</p>
  </div>
  <footer class="portada-pie">
    <p class="autoras">${esc(portada.autoras)}</p>
    <p>${esc(portada.programa)}</p>
    <p>${esc(portada.institucion)}</p>
  </footer>`, { dura: true, seccion: '' });

agregar('zarpar', `
  <h2 class="titulo">${esc(zarpar.titulo)}</h2>
  <p class="bajada">${esc(zarpar.subtitulo)}</p>
  <div class="pase">
    <div class="pase-talon">
      <span>${esc(zarpar.ficha.titulo)}</span>
      <b>${esc(zarpar.ficha.anio)}</b>
    </div>
    <dl class="pase-datos">
      ${zarpar.ficha.datos.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}
    </dl>
  </div>
  <h3 class="subtitulo">${esc(zarpar.mision.titulo)}</h3>
  ${zarpar.mision.parrafos.map((p, i) => `<p class="${i ? '' : 'capitular'}">${esc(p)}</p>`).join('')}
  <h3 class="subtitulo">${esc(zarpar.recorrer.titulo)}</h3>
  <p>${esc(zarpar.recorrer.texto)}</p>`, { seccion: 'Antes de zarpar' });

agregar('ruta', `
  <h2 class="titulo">${esc(ruta.titulo)}</h2>
  <p class="bajada">${esc(ruta.subtitulo)}</p>
  <div class="mapa">
    ${img(ruta.img, '', 'Mapa con las diez estaciones del viaje')}
    ${PARADAS.map(([x, y], i) => `<button class="parada" style="left:${x}%;top:${y}%"
      data-ir="${paginaDe(i + 1)}" aria-label="Ir a la estación ${i + 1}: ${esc(estaciones[i].titulo)}"></button>`).join('')}
  </div>
  <ol class="paradas">
    ${estaciones.map((e) => `<li><button class="ir" data-ir="${paginaDe(e.n)}">
      <span class="pn c-${color(e.n)}">${e.n}</span>${esc(e.titulo)}</button></li>`).join('')}
  </ol>
  <p class="nota">${esc(ruta.texto)}</p>`, { seccion: 'La ruta' });

for (const e of estaciones) {
  agregar('estacion', `
    <header class="est-cab">
      ${img(e.icono, 'est-icono')}
      <div>
        <p class="est-num">Estación ${dos(e.n)}</p>
        <h2 class="titulo">${esc(e.titulo)}</h2>
        <p class="bajada">${esc(e.tema)}</p>
      </div>
    </header>
    <section class="bloque">
      <h3 class="rotulo">Propósito</h3>
      <p>${comillas(e.proposito)}</p>
    </section>
    <section class="bloque">
      <h3 class="rotulo">La aventura</h3>
      <p>${comillas(e.aventura)}</p>
    </section>
    <p class="etiquetas">${e.etiquetas.map((t) => `<span>${esc(t)}</span>`).join('')}</p>
    <div class="est-pie">
      <section class="materiales">
        <h3 class="rotulo">${img(iconos.materiales, 'mini')}Materiales</h3>
        <ul>${e.materiales.map((m) => `<li>${comillas(m)}</li>`).join('')}</ul>
      </section>
      ${e.fotos ? `
      <figure class="foto con-foto">
        ${img(e.fotos.principal.src, '', `Foto de la estación ${e.n}: ${e.titulo}`)}
        <figcaption>${esc(e.fotos.titulo)}</figcaption>
      </figure>` : `
      <figure class="foto">
        ${img(iconos.foto, 'mini')}
        <figcaption><b>${esc(e.foto.titulo)}</b>${esc(e.foto.texto)}</figcaption>
      </figure>`}
    </div>`, { seccion: `Estación ${e.n} de ${estaciones.length}`, clase: `c-${color(e.n)}` });

  // Galería con las demás fotos de la actividad, en la página siguiente.
  if (e.fotos?.galeria.length) {
    const fotos = e.fotos.galeria;
    const cols = fotos.length <= 4 ? 2 : 3;
    // La primera foto se agranda para que la cuadrícula quede completa.
    const sobra = fotos.length % cols;
    const span = sobra ? cols - sobra + 1 : 1;
    agregar('galeria', `
      <p class="est-num">Estación ${dos(e.n)} · Galería</p>
      <h2 class="titulo">${esc(e.fotos.titulo)}</h2>
      <div class="cuadricula" style="--cols:${cols};--filas:${Math.ceil((fotos.length + span - 1) / cols)}">
        ${fotos.map((f, k) => `<figure ${k === 0 && span > 1 ? `style="grid-column: span ${span}"` : ''}>
          ${img(f.src, '', `Foto ${k + 2} de la estación ${e.n}: ${e.titulo}`)}</figure>`).join('')}
      </div>`, { seccion: `Estación ${e.n} · Galería`, clase: `c-${color(e.n)}` });
  }
}

agregar('llegada', `
  <h2 class="titulo">${esc(llegada.titulo)}</h2>
  <p class="bajada">${esc(llegada.subtitulo)}</p>
  ${llegada.parrafos.map((p, i) => `<p class="${i ? '' : 'capitular'}">${esc(p)}</p>`).join('')}
  <blockquote class="cita">${esc(llegada.cita)}</blockquote>`, { seccion: 'Llegada' });

agregar('creditos', `
  <p class="volanta">${esc(creditos.titulo)}</p>
  <h2 class="portada-titulo">${esc(portada.titulo)}</h2>
  <dl class="creditos-datos">
    ${creditos.datos.map(([k, v]) => `<div>${k ? `<dt>${esc(k)}</dt>` : ''}<dd>${esc(v)}</dd></div>`).join('')}
  </dl>`, { dura: true, seccion: '' });

const libro = document.querySelector('#libro');
libro.innerHTML = paginas.map((p, i) => `
  <section class="pagina ${p.tipo} ${p.clase ?? ''} ${i % 2 ? 'impar' : 'par'}" ${p.dura ? 'data-density="hard"' : ''}>
    <div class="papel">
      ${p.seccion ? `<p class="cabecera"><span>${esc(portada.titulo)}</span><span>${esc(p.seccion)}</span></p>` : ''}
      <div class="contenido">${p.html}</div>
      ${p.seccion ? `<footer class="pie">
        ${i + 1 !== RUTA ? `<button class="ir volver" data-ir="${RUTA}">↩ La ruta</button>` : '<span></span>'}
        <span class="num">${dos(i + 1)}</span>
      </footer>` : ''}
    </div>
  </section>`).join('');

// Ajusta la letra de cada página para que su contenido quepa sin cortarse.
// Todo se mide en unidades relativas al ancho de la página, así que basta
// medir una vez a tamaño de referencia.
async function ajustarLetra() {
  // Las fuentes web se descargan solo cuando se usan: se piden antes de medir.
  await Promise.all(['400 1em Fraunces', '600 1em Fraunces', 'italic 400 1em Fraunces',
    '400 1em "DM Sans"', '500 1em "DM Sans"', '700 1em "DM Sans"']
    .map((f) => document.fonts.load(f).catch(() => {})));
  await document.fonts.ready;
  // Las imágenes deben estar cargadas para conocer su alto.
  await Promise.all([...libro.querySelectorAll('img')].map((im) => im.decode().catch(() => {})));
  libro.classList.add('midiendo');
  // Las galerías no se miden: su cuadrícula ocupa justo el espacio libre.
  for (const pag of libro.querySelectorAll('.pagina:not(.galeria)')) {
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
    maxShadowOpacity: 0.25,
    flippingTime: 750,
  });
  flip.loadFromHTML(libro.querySelectorAll('.pagina'));

  const total = paginas.length;
  const contador = document.querySelector('#contador');
  function actualizar() {
    const i = flip.getCurrentPageIndex();
    // Con el libro abierto se ven dos páginas (salvo la portada y la última).
    const doble = flip.getOrientation() === 'landscape' && i > 0 && i < total - 1;
    contador.textContent = doble ? `${dos(i + 1)}–${dos(i + 2)} / ${dos(total)}` : `${dos(i + 1)} / ${dos(total)}`;
    history.replaceState(null, '', `#${dos(i + 1)}`);
  }
  flip.on('flip', actualizar);
  flip.on('changeOrientation', actualizar);

  // Abre en la página indicada en la URL (#05), si la hay.
  const inicial = +location.hash.slice(1) - 1;
  if (inicial > 0 && inicial < total) flip.turnToPage(inicial);
  actualizar();

  const ir = (num) => flip.flip(Math.max(0, num - 1));
  document.querySelector('#anterior').addEventListener('click', () => flip.flipPrev());
  document.querySelector('#siguiente').addEventListener('click', () => flip.flipNext());
  document.querySelector('#indice').addEventListener('click', () => ir(RUTA));
  libro.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ir]');
    if (b) { e.stopPropagation(); ir(+b.dataset.ir); }
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') flip.flipNext();
    if (e.key === 'ArrowLeft') flip.flipPrev();
  });
}

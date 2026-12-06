import {
  Tv, ScrollText, LockKeyhole, Globe, Scale,
  HeartHandshake, EyeOff, MessageCircle, ShieldCheck, Blocks,
} from 'lucide-static';
import cartilla from './cartilla.json';
import { portada as ilustracion } from './ilustracion.js';

const { portada, paginas } = cartilla;

const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// Comillas tipográficas y enlaces en las referencias.
const texto = (t) => esc(t).replace(/"([^"]+)"/g, '“$1”');
const enlaces = (t) => texto(t).replace(/(https?:\/\/\S+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>');
const dos = (n) => String(n).padStart(2, '0');
const pagina = (n) => paginas.find((p) => p.n === n);
const de = (pag, tipo) => pag.bloques.filter((b) => b.tipo === tipo);

// Nombre corto de cada página en la barra de navegación.
const NOMBRES = ['Portada', 'Historia', 'Ley 2489', 'Derechos', 'Propuestas', 'Referencias'];
// Color de cada página (ver style.css).
const COLORES = ['mandarina', 'coral', 'lila', 'sol', 'rosa', 'crema'];

// «Rótulo (art. 3)» → nombre y artículos por separado.
const articulos = (rotulo) => ({
  nombre: rotulo.replace(/\s*\([^)]*\)/g, '').trim(),
  arts: [...rotulo.matchAll(/\(([^)]*)\)/g)].map((m) => m[1]),
});
// Primera oración y resto, para destacar la frase corta de cada derecho.
const frase = (t) => {
  const m = t.match(/^(.+?\.)\s+(.+)$/);
  return m ? [m[1], m[2]] : [t, ''];
};
const mayuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1);

const cabeza = (pag) => `
  <p class="volanta"><span class="num">${dos(pag.n)}</span>${esc(pag.seccion)}</p>
  ${pag.titulo ? `<h2 class="titulo">${esc(pag.titulo)}</h2>` : ''}`;

const recuadro = (b, clase = '') => `
  <aside class="recuadro ${clase}">
    <h3>${esc(b.rotulo)}</h3>
    <p>${texto(mayuscula(b.texto))}</p>
  </aside>`;

const html = [];

// 1. Portada
html.push(`
  <div class="portada">
    <div class="portada-texto">
      <p class="sello">Cartilla digital</p>
      <h1>${esc(portada.titulo)}</h1>
      <p class="pregunta">${esc(portada.subtitulo)}</p>
      <div class="autoras">
        <p class="rotulo">Integrantes</p>
        ${portada.integrantes.map((n) => `<p class="nombre">${esc(n)}</p>`).join('')}
        ${portada.docente ? `<p class="rotulo">Docente</p><p class="nombre">${esc(portada.docente)}</p>` : ''}
      </div>
      <p class="programa">${portada.programa.map(esc).join(' ')}</p>
    </div>
    <div class="portada-arte">${ilustracion}</div>
  </div>`);

// 2. La problemática en la historia: línea del tiempo con cinco hitos.
{
  const pag = pagina(2);
  const [lista] = de(pag, 'lista');
  const iconos = [Tv, ScrollText, LockKeyhole, Globe, Scale];
  html.push(`
    ${cabeza(pag)}
    ${de(pag, 'parrafo').map((b) => `<p class="entrada">${texto(b.texto)}</p>`).join('')}
    <h3 class="subtitulo">${esc(lista.titulo.replace(/:$/, ''))}</h3>
    <ol class="linea">
      ${lista.items.map((h, i) => `
        <li>
          <span class="hito-icono">${iconos[i]}</span>
          <b class="anio">${esc(h.rotulo)}</b>
          <p>${texto(mayuscula(h.texto))}</p>
        </li>`).join('')}
    </ol>
    ${de(pag, 'bloque').map((b) => recuadro(b, 'ancho')).join('')}`);
}

// 3. Un caso actual: la Ley 2489 de 2025.
{
  const pag = pagina(3);
  const [lista] = de(pag, 'lista');
  html.push(`
    ${cabeza(pag)}
    ${de(pag, 'parrafo').map((b) => `<p class="entrada">${texto(b.texto)}</p>`).join('')}
    <div class="dos-columnas">
      <section>
        <h3 class="subtitulo">${esc(lista.titulo.replace(/:$/, ''))}</h3>
        <ol class="puntos">
          ${lista.items.map((it) => `<li><b>${esc(it.rotulo)}</b><p>${texto(mayuscula(it.texto))}</p></li>`).join('')}
        </ol>
      </section>
      <div class="pila">${de(pag, 'bloque').map((b) => recuadro(b)).join('')}</div>
    </div>`);
}

// 4. Derechos de la infancia: una tarjeta con icono y frase corta por derecho.
{
  const pag = pagina(4);
  const [lista] = de(pag, 'lista');
  const iconos = [HeartHandshake, EyeOff, MessageCircle, ShieldCheck, Blocks];
  html.push(`
    ${cabeza(pag)}
    ${de(pag, 'parrafo').map((b) => `<p class="entrada">${texto(b.texto)}</p>`).join('')}
    <ul class="derechos">
      ${lista.items.map((d, i) => {
        const { nombre, arts } = articulos(d.rotulo);
        const [corta, resto] = frase(mayuscula(d.texto));
        return `
        <li>
          <span class="derecho-icono">${iconos[i]}</span>
          <h3>${esc(nombre)}</h3>
          <p class="arts">${arts.map(esc).join(' · ')}</p>
          <p class="corta">${texto(corta)}</p>
          ${resto ? `<p class="resto">${texto(resto)}</p>` : ''}
        </li>`;
      }).join('')}
    </ul>
    ${de(pag, 'bloque').map((b) => `
      <p class="idea"><b>${esc(b.rotulo)}:</b> ${texto(mayuscula(b.texto))}</p>`).join('')}`);
}

// 5. Propuestas pedagógicas y reflexión del grupo.
{
  const pag = pagina(5);
  // «Objetivo:» y «Cómo:» se destacan dentro de cada propuesta.
  const partes = (t) => texto(t).replace(/(Objetivo|Cómo):/g, '<b>$1:</b>');
  html.push(`
    ${cabeza(pag)}
    <ol class="propuestas">
      ${de(pag, 'propuesta').map((p) => `
        <li>
          <span class="propuesta-num">${p.n}</span>
          <h3>${esc(p.titulo)}</h3>
          <p>${partes(p.texto)}</p>
        </li>`).join('')}
    </ol>
    ${de(pag, 'bloque').map((b) => recuadro(b, 'ancho reflexion')).join('')}`);
}

// 6. Referencias: lista sencilla, sangría francesa, orden alfabético.
{
  const pag = pagina(6);
  const refs = de(pag, 'referencia').map((b) => b.texto)
    .sort((a, b) => a.localeCompare(b, 'es', { sensitivity: 'base' }));
  html.push(`
    ${cabeza(pag)}
    <ul class="referencias">${refs.map((r) => `<li>${enlaces(r)}</li>`).join('')}</ul>
    <p class="cierre">${portada.integrantes.map(esc).join(' · ')}<br />${portada.programa.map(esc).join(' ')}</p>`);
}

// Montaje
const pista = document.querySelector('#pista');
pista.innerHTML = html.map((h, i) => `
  <section class="pagina p-${COLORES[i]} ${i ? '' : 'es-portada'}" id="p${i + 1}"
    aria-label="Página ${i + 1} de ${html.length}: ${NOMBRES[i]}">
    <div class="hoja">${h}</div>
  </section>`).join('');

const pasos = document.querySelector('#pasos');
pasos.innerHTML = NOMBRES.map((n, i) => `
  <button data-ir="${i}" aria-label="Ir a la página ${i + 1}: ${n}"><span>${i + 1}</span><em>${n}</em></button>`).join('');

const secciones = [...pista.children];
const contador = document.querySelector('#contador');
let actual = 0;

function marcar(i) {
  actual = i;
  contador.textContent = `${dos(i + 1)} / ${dos(secciones.length)}`;
  pasos.querySelectorAll('button').forEach((b, k) => {
    b.classList.toggle('activo', k === i);
    b.classList.toggle('visto', k < i);
    if (k === i) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  });
  document.querySelector('#anterior').disabled = i === 0;
  document.querySelector('#siguiente').disabled = i === secciones.length - 1;
  history.replaceState(null, '', `#${i + 1}`);
}

function ir(i, suave = true) {
  i = Math.max(0, Math.min(secciones.length - 1, i));
  pista.scrollTo({ left: secciones[i].offsetLeft, behavior: suave ? 'smooth' : 'instant' });
  secciones[i].scrollTo({ top: 0 });
  marcar(i);
}

// La página visible se detecta al deslizar con el dedo o el trackpad.
const observador = new IntersectionObserver((entradas) => {
  for (const e of entradas) {
    if (e.isIntersecting) marcar(secciones.indexOf(e.target));
  }
}, { root: pista, threshold: 0.6 });
secciones.forEach((s) => observador.observe(s));

document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-ir]');
  if (b) ir(+b.dataset.ir);
});
document.querySelector('#anterior').addEventListener('click', () => ir(actual - 1));
document.querySelector('#siguiente').addEventListener('click', () => ir(actual + 1));
window.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight') ir(actual + 1);
  if (e.key === 'ArrowLeft') ir(actual - 1);
});
// Al cambiar el tamaño de la ventana se vuelve a encuadrar la página actual.
window.addEventListener('resize', () => ir(actual, false));

// Abre en la página de la URL (#3), si la hay.
ir((parseInt(location.hash.slice(1), 10) || 1) - 1, false);

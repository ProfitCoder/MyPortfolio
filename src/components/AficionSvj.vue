<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { cargarEscena } from './svj/cargarEscena.js'

// `activa` es falsa mientras la entrada lunar sigue tapando la página.
const props = defineProps({
  activa: { type: Boolean, default: true },
})

const base = import.meta.env.BASE_URL
const movimientoReducido = window.matchMedia('(prefers-reduced-motion: reduce)')

// Foto del habitáculo (800 × 800) y esquinas de su pantalla central:
// arriba-izquierda, arriba-derecha, abajo-derecha y abajo-izquierda.
const FOTO = { ancho: 800, alto: 800, foco: [430, 382] }
const PANTALLA_FOTO = [[394, 327], [498, 352], [428, 437], [360, 404]]

// 'recorrido': la cámara viaja hacia la pantalla. 'final': interfaz lista para usar.
const fase = ref(movimientoReducido.matches ? 'final' : 'recorrido')
const escenaLista = ref(false)
const progreso = ref(null)

const raiz = ref(null)
const lienzo = ref(null)
const capaFoto = ref(null)
const foto = ref(null)
const marco = ref(null)
const panel = ref(null)
const botonSaltar = ref(null)

let escena = null
let desmontado = false
let observador = null
let pantallaEnVista = null
const cancelador = new AbortController()

const suavizar = (x, a, b) => {
  const k = Math.min(Math.max((x - a) / (b - a), 0), 1)
  return k * k * (3 - 2 * k)
}

// ── Homografías (cuadrilátero ↔ cuadrilátero) para pegar el HTML a la foto ──
function cuadradoACuadrilatero([[x0, y0], [x1, y1], [x2, y2], [x3, y3]]) {
  const dx1 = x1 - x2
  const dx2 = x3 - x2
  const dx3 = x0 - x1 + x2 - x3
  const dy1 = y1 - y2
  const dy2 = y3 - y2
  const dy3 = y0 - y1 + y2 - y3
  const divisor = dx1 * dy2 - dx2 * dy1 || 1e-9
  const g = (dx3 * dy2 - dx2 * dy3) / divisor
  const h = (dx1 * dy3 - dx3 * dy1) / divisor
  return [
    x1 - x0 + g * x1, x3 - x0 + h * x3, x0,
    y1 - y0 + g * y1, y3 - y0 + h * y3, y0,
    g, h, 1,
  ]
}

function multiplicar(a, b) {
  const r = []
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) r.push(a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j])
  }
  return r
}

function invertir([a, b, c, d, e, f, g, h, i]) {
  const A = e * i - f * h
  const B = -(d * i - f * g)
  const C = d * h - e * g
  const det = a * A + b * B + c * C || 1e-9
  return [
    A / det, -(b * i - c * h) / det, (b * f - c * e) / det,
    B / det, (a * i - c * g) / det, -(a * f - c * d) / det,
    C / det, -(a * h - b * g) / det, (a * e - b * d) / det,
  ]
}

function css([a, b, c, d, e, f, g, h, i]) {
  return `matrix3d(${a},${d},0,${g},${b},${e},0,${h},0,0,1,0,${c},${f},0,${i})`
}

const rectangulo = (w, h) => [[0, 0], [w, 0], [w, h], [0, h]]
const rectACuadrilatero = (w, h, q) => multiplicar(cuadradoACuadrilatero(q), [1 / w, 0, 0, 0, 1 / h, 0, 0, 0, 1])
const cuadrilateroACuadrilatero = (origen, destino) =>
  multiplicar(cuadradoACuadrilatero(destino), invertir(cuadradoACuadrilatero(origen)))

// Coloca la foto «cover» con la pantalla lo más centrada posible y devuelve
// las esquinas de esa pantalla en coordenadas de la vista.
function colocarFoto() {
  const caja = raiz.value.getBoundingClientRect()
  const escala = Math.max(caja.width / FOTO.ancho, caja.height / FOTO.alto)
  const w = FOTO.ancho * escala
  const h = FOTO.alto * escala
  const left = Math.min(0, Math.max(caja.width - w, caja.width / 2 - FOTO.foco[0] * escala))
  const top = Math.min(0, Math.max(caja.height - h, caja.height / 2 - FOTO.foco[1] * escala))
  Object.assign(foto.value.style, { width: `${w}px`, height: `${h}px`, left: `${left}px`, top: `${top}px` })
  pantallaEnVista = PANTALLA_FOTO.map(([x, y]) => [left + x * escala, top + y * escala])
}

const mezclarPuntos = (a, b, k) => a.map(([x, y], i) => [x + (b[i][0] - x) * k, y + (b[i][1] - y) * k])

function escalarPuntos(puntos, k) {
  const cx = puntos.reduce((s, p) => s + p[0], 0) / 4
  const cy = puntos.reduce((s, p) => s + p[1], 0) / 4
  return puntos.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k])
}

// Final del recorrido: la escena 3D se funde con la foto, el portfolio se
// enciende dentro de su pantalla y la cámara «entra» en ella.
function pintarFinal({ t }) {
  if (fase.value === 'final' || !pantallaEnVista) return
  const caja = raiz.value.getBoundingClientRect()
  const m = marco.value.getBoundingClientRect()
  const destino = rectangulo(m.width, m.height).map(([x, y]) => [x + m.left - caja.left, y + m.top - caja.top])

  lienzo.value.style.filter = `blur(${(8 * suavizar(t, 8.3, 9)).toFixed(2)}px)`
  const opacidadFoto = suavizar(t, 8.35, 8.95) * (1 - suavizar(t, 9.7, 10))
  const entrada = suavizar(t, 9.25, 10)
  const cuadro = t < 9.25
    ? escalarPuntos(pantallaEnVista, 1.12 - 0.12 * suavizar(t, 8.35, 9.05))
    : mezclarPuntos(pantallaEnVista, destino, entrada * entrada * (3 - 2 * entrada))

  const capa = capaFoto.value
  capa.style.opacity = opacidadFoto
  capa.style.transform = css(cuadrilateroACuadrilatero(pantallaEnVista, cuadro))

  const local = cuadro.map(([x, y]) => [x - (m.left - caja.left), y - (m.top - caja.top)])
  const elemento = panel.value
  const opacidadPanel = suavizar(t, 9.0, 9.4)
  elemento.style.visibility = opacidadPanel > 0 ? 'visible' : 'hidden'
  elemento.style.opacity = opacidadPanel
  elemento.style.transform = css(rectACuadrilatero(m.width, m.height, local))
}

async function terminar() {
  if (fase.value === 'final') return
  fase.value = 'final'
  escena?.irAlFinal()
  for (const elemento of [panel.value, capaFoto.value]) {
    if (!elemento) continue
    elemento.style.visibility = ''
    elemento.style.opacity = ''
    elemento.style.transform = ''
  }
  await nextTick()
  // El foco va al panel: el siguiente Tab llega a «Volver a la portada».
  if (!desmontado) panel.value?.focus({ preventScroll: true })
}

function liberarEscena() {
  escena?.destruir()
  escena = null
  escenaLista.value = false
}

// Sin WebGL o sin el módulo 3D: misma interfaz sobre el fondo estático.
function usarFondoEstatico() {
  liberarEscena()
  terminar()
}

async function prepararEscena() {
  try {
    const { crearEscena, cargarModelo } = await cargarEscena()
    if (desmontado) return
    const modelo = await cargarModelo(`${base}modelos/aventador-svj.glb`, {
      senal: cancelador.signal,
      alProgreso: (p) => (progreso.value = Math.round(p * 100)),
    })
    if (desmontado || fase.value === 'final') return
    escena = crearEscena({
      lienzo: lienzo.value,
      modelo,
      alFotograma: pintarFinal,
      alTerminar: terminar,
      alFallo: usarFondoEstatico,
    })
    escenaLista.value = true
    if (import.meta.env.DEV) window.__svj = escena
    if (props.activa) escena.reproducir()
  } catch (error) {
    if (desmontado) return
    console.warn('No se pudo preparar la escena del Aventador SVJ:', error)
    usarFondoEstatico()
  }
}

function alCambiarMovimiento(evento) {
  if (evento.matches) terminar()
}

function alRedimensionar() {
  if (fase.value === 'final') return
  colocarFoto()
  escena?.redimensionar()
}

watch(() => props.activa, async (activa) => {
  if (!activa || fase.value === 'final') return
  escena?.reproducir()
  await nextTick()
  botonSaltar.value?.focus({ preventScroll: true })
})

onMounted(() => {
  movimientoReducido.addEventListener('change', alCambiarMovimiento)
  if (fase.value === 'final') return
  colocarFoto()
  observador = new ResizeObserver(alRedimensionar)
  observador.observe(raiz.value)
  prepararEscena()
  if (props.activa) botonSaltar.value?.focus({ preventScroll: true })
})

onBeforeUnmount(() => {
  desmontado = true
  cancelador.abort()
  movimientoReducido.removeEventListener('change', alCambiarMovimiento)
  observador?.disconnect()
  liberarEscena()
  if (import.meta.env.DEV) delete window.__svj
})
</script>

<template>
  <section
    id="aficion"
    ref="raiz"
    class="aficion-svj"
    :class="{ 'en-recorrido': fase === 'recorrido', 'con-escena': escenaLista }"
    aria-labelledby="titulo-aficion"
  >
    <div class="fondo-estatico" aria-hidden="true" :style="{ backgroundImage: `url(${base}svj-interior.webp)` }"></div>
    <canvas ref="lienzo" class="lienzo" aria-hidden="true"></canvas>
    <div ref="capaFoto" class="capa-foto" aria-hidden="true">
      <img ref="foto" :src="base + 'svj-interior.webp'" alt="" decoding="async">
    </div>

    <div ref="marco" class="marco-consola">
      <article
        ref="panel"
        class="pantalla-consola"
        tabindex="-1"
        data-foco-inicial
        aria-labelledby="titulo-aficion"
        :inert="fase !== 'final'"
      >
        <header class="barra-pantalla">
          <a class="volver" href="#"><span aria-hidden="true">←</span> Volver a la portada</a>
          <span class="modelo">Aventador SVJ</span>
        </header>
        <svg class="pulso" viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true">
          <polyline points="0,24 70,24 82,8 94,34 106,24 250,24 262,4 276,38 288,24 400,24" />
        </svg>

        <div class="contenido-pantalla">
          <div class="presentacion-pantalla">
            <p class="etiqueta">Desarrollo web</p>
            <h2 id="titulo-aficion">Pablo <span aria-hidden="true">·</span> ProfitCoder</h2>
            <p class="descripcion">Desarrollo interfaces web con Vue y JavaScript. Aquí reúno mi código, mis proyectos y mi afición por los coches.</p>
          </div>

          <section class="tarjeta" aria-labelledby="pantalla-github">
            <h3 id="pantalla-github">GitHub</h3>
            <p class="descripcion">Mi código y mis repositorios.</p>
            <a class="boton boton-principal" href="https://github.com/ProfitCoder">github.com/ProfitCoder <span aria-hidden="true">↗</span></a>
          </section>

          <section class="tarjeta" aria-labelledby="pantalla-habilidades">
            <h3 id="pantalla-habilidades">Habilidades</h3>
            <ul class="tecnologias" aria-label="Tecnologías">
              <li>Vue 3</li>
              <li>JavaScript</li>
              <li>HTML</li>
              <li>CSS</li>
              <li>Git</li>
              <li>Vite</li>
            </ul>
          </section>

          <section class="tarjeta" aria-labelledby="pantalla-proyectos">
            <h3 id="pantalla-proyectos">Proyectos</h3>
            <p class="descripcion"><strong>My Portfolio.</strong> Portfolio personal con una entrada lunar animada y una interfaz adaptable a móvil.</p>
            <div class="acciones-tarjeta">
              <a class="boton boton-secundario" href="#proyectos">Ver proyectos <span aria-hidden="true">→</span></a>
              <a class="boton boton-secundario" href="https://github.com/ProfitCoder/MyPortfolio">Ver repositorio <span aria-hidden="true">↗</span></a>
            </div>
          </section>

          <section class="tarjeta tarjeta-aficion" aria-labelledby="pantalla-aficion">
            <h3 id="pantalla-aficion">Afición · Lamborghini Aventador SVJ</h3>
            <p class="descripcion">Me apasionan los coches, y el Aventador SVJ es uno de mis favoritos. Me llaman la atención su silueta, el alerón y el sonido de su V12.</p>
          </section>
        </div>
      </article>
    </div>

    <p v-if="fase === 'recorrido' && !escenaLista" class="estado-carga" role="status">
      Preparando el Aventador SVJ<template v-if="progreso !== null"> · {{ progreso }} %</template>…
    </p>
    <button v-if="fase === 'recorrido'" ref="botonSaltar" class="saltar-recorrido" type="button" @click="terminar">
      Saltar animación
    </button>
  </section>
</template>

<style scoped>
.aficion-svj {
  --ambar: #ffb547;
  --ambar-claro: #ffd49a;
  position: fixed;
  inset: 0;
  overflow: hidden;
  background: #050505;
}

/* La entrada solo funde: un transform aquí descolocaría los hijos fijos. */
.aficion-svj.viaje-zona-enter-from {
  transform: none;
}

.fondo-estatico,
.lienzo,
.capa-foto {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.fondo-estatico {
  background: #050505 42% 45% / cover no-repeat;
  filter: blur(10px) brightness(0.32) saturate(0.85);
  scale: 1.08;
}

.lienzo {
  display: block;
  opacity: 0;
  transition: opacity 420ms ease;
}

.con-escena .lienzo {
  opacity: 1;
}

/* Durante el recorrido manda el lienzo; al terminar, la foto difuminada hace de fondo. */
.en-recorrido.con-escena .fondo-estatico {
  visibility: hidden;
}

.aficion-svj:not(.en-recorrido) .lienzo {
  opacity: 0;
}

.capa-foto {
  overflow: visible;
  opacity: 0;
  transform-origin: 0 0;
  pointer-events: none;
}

.en-recorrido .capa-foto {
  will-change: transform, opacity;
}

.capa-foto img {
  position: absolute;
  max-width: none;
}

.marco-consola {
  position: absolute;
  inset: clamp(10px, 4vmin, 40px);
  max-width: 1040px;
  max-height: 660px;
  margin: auto;
}

/* PC: la pantalla aprovecha más el monitor y la letra crece un poco. */
@media (min-width: 1200px) and (min-height: 700px) {
  .marco-consola {
    inset: clamp(32px, 6vmin, 72px);
    max-width: 1320px;
    max-height: 820px;
  }

  .pantalla-consola {
    font-size: 1.06rem;
  }

  .contenido-pantalla {
    gap: 22px;
    padding: 28px 40px 36px;
  }
}

/* Pantalla con bisel de carbono, como la de la consola del SVJ */
.pantalla-consola {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  overflow: hidden;
  border: 9px solid transparent;
  border-radius: 16px;
  background:
    radial-gradient(ellipse at 50% -10%, #ffb5471f, transparent 55%) padding-box,
    linear-gradient(#060606, #060606) padding-box,
    repeating-conic-gradient(#18181b 0 25%, #2b2b30 0 50%) 0 0 / 6px 6px border-box;
  box-shadow: 0 0 0 1px #000, 0 24px 80px #000000c0;
  color: #f4f1ea;
  transform-origin: 0 0;
}

.en-recorrido .pantalla-consola {
  visibility: hidden;
  pointer-events: none;
  will-change: transform, opacity;
}

.pantalla-consola:focus {
  outline: none;
}

.pantalla-consola:focus-visible {
  outline: 2px solid var(--ambar);
  outline-offset: 3px;
}

.barra-pantalla {
  display: flex;
  flex: none;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 4px 16px;
  padding: 4px clamp(12px, 2.4vw, 22px) 0;
}

.volver {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  padding-inline: 4px;
  border-radius: 8px;
  color: var(--ambar-claro);
  font-weight: 650;
  text-decoration: none;
}

.volver:hover {
  text-decoration: underline;
  text-underline-offset: 4px;
}

.volver:focus-visible,
.pantalla-consola a:focus-visible {
  outline: 2px solid var(--ambar);
  outline-offset: 3px;
}

.modelo {
  color: #b9a88f;
  font-size: 0.78rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}

.pulso {
  display: block;
  flex: none;
  width: 100%;
  height: 26px;
  overflow: visible;
}

.pulso polyline {
  fill: none;
  stroke: var(--ambar);
  stroke-width: 2;
  stroke-linejoin: round;
  vector-effect: non-scaling-stroke;
  filter: drop-shadow(0 0 4px #ff9d1f);
}

@media (prefers-reduced-motion: no-preference) {
  .pulso polyline {
    stroke-dasharray: 520;
    animation: latido 2.4s linear infinite;
  }
}

@keyframes latido {
  from { stroke-dashoffset: 520; }
  to { stroke-dashoffset: -520; }
}

.contenido-pantalla {
  display: grid;
  flex: 1;
  grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
  align-content: start;
  gap: clamp(12px, 1.8vw, 18px);
  min-height: 0;
  padding: clamp(14px, 2.6vw, 26px) clamp(16px, 3vw, 30px) clamp(16px, 3vw, 30px);
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-color: #ffb54766 transparent;
}

.presentacion-pantalla {
  grid-row: span 2;
  align-self: center;
}

.pantalla-consola .etiqueta {
  color: var(--ambar);
}

.presentacion-pantalla h2 {
  margin-block: 8px 14px;
  font-size: clamp(2.1rem, 5.2vw, 3.7rem);
  line-height: 1.02;
  letter-spacing: -0.06em;
}

.presentacion-pantalla h2 span {
  color: var(--ambar);
}

.pantalla-consola .descripcion {
  color: #cfc8bc;
}

.tarjeta {
  padding: clamp(14px, 2vw, 20px);
  border: 1px solid #ffb54730;
  border-radius: 12px;
  background: #0d0c0bd9;
}

.tarjeta h3 {
  margin-bottom: 8px;
  font-size: 1.12rem;
  letter-spacing: -0.02em;
}

.tarjeta .descripcion {
  max-width: 62ch;
  line-height: 1.6;
}

.tarjeta .descripcion strong {
  color: #fff;
}

.tarjeta .boton,
.acciones-tarjeta {
  margin-top: 12px;
}

.tarjeta .boton {
  min-height: 44px;
  box-sizing: border-box;
}

.pantalla-consola .boton-principal {
  background: var(--ambar);
  color: #1a1105;
}

.pantalla-consola .boton-principal:hover {
  background: var(--ambar-claro);
}

.pantalla-consola .boton-secundario {
  border-color: #ffb54759;
}

.pantalla-consola .boton-secundario:hover {
  border-color: var(--ambar);
}

.acciones-tarjeta {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.acciones-tarjeta .boton {
  margin-top: 0;
}

.tarjeta .tecnologias li {
  padding: 6px 12px;
  border-color: #ffb54747;
  color: #f1e4cf;
  font-size: 0.86rem;
}

.tarjeta-aficion {
  grid-column: 1 / -1;
}

.estado-carga {
  position: absolute;
  inset: auto auto 24px 50%;
  translate: -50% 0;
  width: max-content;
  max-width: calc(100% - 32px);
  padding: 8px 14px;
  border: 1px solid #ffffff35;
  border-radius: 8px;
  background: #101014;
  color: #fff;
}

.saltar-recorrido {
  position: absolute;
  inset: 1rem 1rem auto auto;
  z-index: 1;
  min-height: 44px;
  padding: 0.6rem 0.95rem;
  border: 1px solid #ffffff55;
  border-radius: 0.45rem;
  background: #101014e8;
  color: #f3f3f6;
  font: inherit;
  cursor: pointer;
}

.saltar-recorrido:hover {
  border-color: #fff;
}

.saltar-recorrido:focus-visible {
  border-color: #fff;
  outline: 2px solid var(--ambar);
  outline-offset: 3px;
}

@media (max-width: 700px) {
  .marco-consola {
    inset: 10px;
    max-height: none;
  }

  .contenido-pantalla {
    grid-template-columns: minmax(0, 1fr);
  }

  .presentacion-pantalla {
    grid-row: auto;
  }
}
</style>

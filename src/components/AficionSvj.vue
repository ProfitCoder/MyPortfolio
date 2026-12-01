<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { cargarEscena } from './svj/cargarEscena.js'

// `activa` es falsa mientras la entrada lunar sigue tapando la página.
const props = defineProps({
  activa: { type: Boolean, default: true },
})

const base = import.meta.env.BASE_URL

const destacados = [
  {
    id: 'L6bHkovm8cY',
    titulo: 'Lamborghini Huracán EVO en circuito',
    canal: 'Mamifer',
    descripcion: 'Una experiencia al volante del Huracán EVO en circuito. El sonido de su motor es uno de los protagonistas del vídeo.',
  },
  {
    id: 'qsdKBssf6xs',
    titulo: 'Ferrari 488 Spyder en circuito',
    canal: 'Mamifer',
    descripcion: 'El creador prueba un Ferrari 488 en circuito y cuenta cómo vive la experiencia desde el asiento del conductor.',
  },
  {
    id: 'Kow1Gs3BZKA',
    titulo: 'Puerto Banús en agosto',
    canal: 'Mamiferspt',
    descripcion: 'Una recopilación de superdeportivos en Puerto Banús, entre ellos un Bugatti Hermès, un McLaren Senna y dos Aventador SVJ.',
  },
  {
    id: '65bXxqUs17E',
    titulo: 'Mónaco, 8 de junio de 2025',
    canal: 'Mamiferspt',
    descripcion: 'Una jornada de avistamientos en Mónaco con coches como el Bugatti Pur Sport, el Ferrari LaFerrari y el Aston Martin Valkyrie.',
  },
]

const canales = [
  {
    nombre: '@Mamiferillo',
    avatar: 'canales/mamiferillo.jpg',
  },
  {
    nombre: '@Mamiferspt',
    avatar: 'canales/mamiferspt.jpg',
  },
]

const reproduciendo = shallowRef(null)


async function reproducir(elemento, evento) {
  const parametros = new URLSearchParams({ autoplay: '1', playsinline: '1' })

  const tarjeta = evento.currentTarget.parentElement
  reproduciendo.value = {
    elemento,
    url: 'https://www.youtube-nocookie.com/embed/' + elemento.id + '?' + parametros,
  }

  await nextTick()
  tarjeta.querySelector('iframe')?.focus({ preventScroll: true })
}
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
    <svg class="filtro-cabina" width="0" height="0" aria-hidden="true">
      <filter id="cabina-detalles-blancos" color-interpolation-filters="sRGB">
        <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  6 -7 -0.5 0 -0.22" result="mascaraRoja" />
        <feColorMatrix in="SourceGraphic" type="matrix" values="0.68 0 0 0 0.32  0.68 0 0 0 0.32  0.68 0 0 0 0.32  0 0 0 1 0" result="detalleBlanco" />
        <feComposite in="detalleBlanco" in2="mascaraRoja" operator="in" result="acabado" />
        <feMerge>
          <feMergeNode in="SourceGraphic" />
          <feMergeNode in="acabado" />
        </feMerge>
      </filter>
    </svg>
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
          <span class="modelo">Hobbies</span>
        </header>
        <svg class="pulso" viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true">
          <polyline points="0,24 70,24 82,8 94,34 106,24 250,24 262,4 276,38 288,24 400,24" />
        </svg>

        <div class="contenido-pantalla">
          <div class="presentacion-pantalla">
            <h2 id="titulo-aficion">El mundo del motor<span>.</span></h2>
            <p class="descripcion">Me gustan los coches por su diseño, su mecánica y el sonido de sus motores. El Lamborghini Aventador SVJ es uno de mis favoritos por su silueta, su alerón y su V12. En mis canales de YouTube subo vídeos de coches, desde experiencias en circuito hasta avistamientos de superdeportivos.</p>
          </div>

          <section aria-labelledby="youtube-canales">
            <h3 id="youtube-canales" class="grupo-titulo">Mis canales de YouTube</h3>
            <ul class="perfiles-youtube">
              <li v-for="canal in canales" :key="canal.nombre">
                <a class="perfil-youtube" :href="'https://www.youtube.com/' + canal.nombre" target="_blank" rel="noopener noreferrer">
                  <img :src="base + canal.avatar" alt="" width="80" height="80" decoding="async">
                  <span>{{ canal.nombre }}</span>
                  <span class="salir-canal" aria-hidden="true">↗</span>
                </a>
              </li>
            </ul>
          </section>

          <section aria-labelledby="youtube-videos">
            <h3 id="youtube-videos" class="grupo-titulo">Vídeos destacados</h3>
            <div class="previas-youtube">
              <article v-for="elemento in destacados" :key="elemento.id" class="tarjeta">
                <h4>{{ elemento.titulo }}</h4>
                <p class="autor-video">{{ elemento.canal }}</p>
                <div class="marco-video">
                  <iframe
                    v-if="reproduciendo?.elemento === elemento"
                    :src="reproduciendo.url"
                    :title="'Reproductor de YouTube: ' + elemento.titulo"
                    allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                    referrerpolicy="strict-origin-when-cross-origin"
                    allowfullscreen
                  ></iframe>
                  <button
                    v-else
                    type="button"
                    class="previa-video"
                    :aria-label="'Reproducir ' + elemento.titulo"
                    @click="reproducir(elemento, $event)"
                  >
                    <img :src="'https://i.ytimg.com/vi/' + elemento.id + '/hqdefault.jpg'" alt="" loading="lazy" decoding="async">
                    <span class="reproducir-video" aria-hidden="true">▶</span>
                  </button>
                </div>
                <p class="descripcion-video">{{ elemento.descripcion }}</p>
              </article>
            </div>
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

.filtro-cabina {
  position: absolute;
  pointer-events: none;
}

.capa-foto img {
  filter: url(#cabina-detalles-blancos);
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
  filter: url(#cabina-detalles-blancos) blur(10px) brightness(0.32) saturate(0.85);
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
  grid-template-columns: minmax(0, 1fr);
  align-content: start;
  gap: clamp(12px, 1.8vw, 18px);
  min-height: 0;
  padding: clamp(14px, 2.6vw, 26px) clamp(16px, 3vw, 30px) clamp(16px, 3vw, 30px);
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-color: #ffb54766 transparent;
}

.presentacion-pantalla h2 {
  margin-bottom: 8px;
  font-size: clamp(1.9rem, 5vw, 3.4rem);
  line-height: 1.05;
  letter-spacing: -0.06em;
}

.presentacion-pantalla h2 span {
  color: var(--ambar);
}

.pantalla-consola .descripcion {
  color: #cfc8bc;
}

.grupo-titulo {
  margin-bottom: 8px;
  font-size: 1.05rem;
}

.previas-youtube {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: clamp(10px, 2vw, 18px);
}

.tarjeta {
  min-width: 0;
  padding: clamp(8px, 1.4vw, 14px);
  border: 1px solid #ffb54730;
  border-radius: 12px;
  background: #0d0c0bd9;
}

.tarjeta h4 {
  margin-bottom: 8px;
  font-size: clamp(0.88rem, 2vw, 1.05rem);
}

.presentacion-pantalla .descripcion {
  max-width: 70ch;
  line-height: 1.65;
}

.descripcion-video {
  margin-top: 10px;
  color: #cfc8bc;
  font-size: 0.875rem;
  line-height: 1.55;
}

.autor-video {
  margin: -5px 0 8px;
  color: #cfc8bc;
  font-size: 0.8rem;
}

.perfiles-youtube {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  list-style: none;
}

.perfil-youtube {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px 10px 10px;
  border: 1px solid #ffb54730;
  border-radius: 12px;
  background: #0d0c0bd9;
  color: inherit;
  text-decoration: none;
}

.perfil-youtube:hover,
.perfil-youtube:focus-visible {
  border-color: var(--ambar);
}

.salir-canal {
  margin-inline-start: auto;
  color: var(--ambar);
}

.perfil-youtube img {
  display: block;
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: #25201b;
  object-fit: cover;
}

.marco-video {
  position: relative;
  overflow: hidden;
  aspect-ratio: 16 / 9;
  border-radius: 8px;
  background: #171411;
}

.marco-video iframe,
.previa-video {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  border: 0;
}

.previa-video {
  display: grid;
  place-items: center;
  padding: 0;
  background: transparent;
  color: #fff;
  cursor: pointer;
}

.previa-video img {
  position: absolute;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.reproducir-video {
  z-index: 1;
  display: grid;
  width: 46px;
  height: 46px;
  place-items: center;
  border: 1px solid #ffffff77;
  border-radius: 50%;
  background: #100e0de8;
}

.previa-video:hover .reproducir-video,
.previa-video:focus-visible .reproducir-video {
  background: var(--ambar);
  color: #17110a;
}

.previa-video:focus-visible {
  outline: 2px solid var(--ambar);
  outline-offset: -3px;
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

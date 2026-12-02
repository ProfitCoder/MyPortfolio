<script setup>
import './assets/portfolio.css'
import { nextTick, onMounted, onUnmounted, ref } from 'vue'
import AficionSvj from './components/AficionSvj.vue'
import { cargarEscena } from './components/svj/cargarEscena.js'

const base = import.meta.env.BASE_URL
const apartados = ['perfil', 'proyectos', 'aficion']
const apartado = ref('')
const sectoresListos = ref(false)
const fondosSector = ['perfil-github.webp', 'luna-crater.webp', 'svj-portada-panoramica.webp']
const cargaSectores = Promise.allSettled(fondosSector.map((fondo) => {
  const imagen = new Image()
  imagen.src = base + fondo
  return imagen.decode()
})).then(() => {
  sectoresListos.value = true
})
const preferenciaMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)')
const reproduciendoEntrada = ref(!preferenciaMovimiento.matches)

async function terminarEntrada() {
  const saltoConFoco = document.activeElement?.classList.contains('saltar-entrada')
  reproduciendoEntrada.value = false
  if (saltoConFoco) {
    if (!apartado.value) await cargaSectores
    await nextTick()
    document.querySelector('main [data-foco-inicial], main .zona, main h2')?.focus({ preventScroll: true })
  }
}

function actualizarMovimiento(evento) {
  if (evento.matches) terminarEntrada()
}

function repetirEntrada(evento) {
  if (evento.persisted) reproduciendoEntrada.value = !preferenciaMovimiento.matches
}

let apartadoAnterior = ''

function sincronizarApartado() {
  const destino = window.location.hash.slice(1)
  apartadoAnterior = apartado.value
  apartado.value = apartados.includes(destino) ? destino : ''
  // La escena 3D se descarga solo al entrar en Afición, mientras dura el zoom.
  if (apartado.value === 'aficion' && !preferenciaMovimiento.matches) cargarEscena().catch(() => {})
}

function prepararSalida(elemento) {
  if (elemento.classList.contains('mapa-portfolio')) {
    elemento.dataset.destino = apartado.value
  }
}

function enfocarVista(elemento) {
  window.scrollTo({ top: 0, behavior: 'instant' })
  const origen = apartadoAnterior === 'aficion' ? elemento.querySelector('.zona-aficion') : null
  const destino = origen ?? elemento.querySelector('[data-foco-inicial], h2, .zona')
  destino?.focus({ preventScroll: true })
}

const navegacion = performance.getEntriesByType('navigation')[0]
if (navegacion?.type === 'reload' && apartados.includes(window.location.hash.slice(1))) {
  const { pathname, search } = window.location
  window.history.replaceState(window.history.state, '', pathname + search)
}

sincronizarApartado()


onMounted(() => {
  window.addEventListener('hashchange', sincronizarApartado)
  window.addEventListener('pageshow', repetirEntrada)
  preferenciaMovimiento.addEventListener('change', actualizarMovimiento)
})

onUnmounted(() => {
  window.removeEventListener('hashchange', sincronizarApartado)
  window.removeEventListener('pageshow', repetirEntrada)
  preferenciaMovimiento.removeEventListener('change', actualizarMovimiento)
})
</script>

<template>
  <main class="portfolio" :inert="reproduciendoEntrada || (!apartado && !sectoresListos)">
    <Transition name="viaje-zona" mode="out-in" @before-leave="prepararSalida" @after-enter="enfocarVista">
      <nav v-if="!apartado" key="portada" class="mapa-portfolio" aria-label="Explore the portfolio">
        <a class="zona zona-perfil" href="#perfil">
          <span class="zona-texto">
            <strong>Profile</strong>
            <span>GitHub and skills <span aria-hidden="true">↗</span></span>
          </span>
        </a>
        <a class="zona zona-proyectos" href="#proyectos">
          <span class="zona-texto">
            <strong>Projects</strong>
            <span>What I'm building <span aria-hidden="true">↗</span></span>
          </span>
        </a>
        <a class="zona zona-aficion" href="#aficion">
          <span class="zona-texto">
            <strong>Hobbies</strong>
            <span>The world of cars <span aria-hidden="true">↗</span></span>
          </span>
        </a>
      </nav>
      <AficionSvj v-else-if="apartado === 'aficion'" key="aficion" :activa="!reproduciendoEntrada" />
      <div v-else :key="apartado" class="vista-apartado">
        <header class="cabecera">
          <h1>
            <span class="titulo-portfolio">My Portfolio</span>
          </h1>
          <nav aria-label="Portfolio sections">
            <a href="#perfil">Profile</a>
            <a href="#proyectos">Projects</a>
            <a href="#aficion">Hobbies</a>
          </nav>
        </header>
        <a class="volver-portada" href="#"><span aria-hidden="true">←</span> Back to home</a>


        <section v-if="apartado === 'perfil'" id="perfil" class="perfil perfil-completo" aria-labelledby="titulo-perfil">
          <div class="presentacion perfil-identidad">
            <p class="etiqueta">Web application development · Granada</p>
            <h2 tabindex="-1" id="titulo-perfil">Pablo Manuel Fernández Velázquez<span>.</span></h2>
            <p class="descripcion">I'm studying Web Application Development in a bilingual programme. I'm interested in computing, economics and building web applications. I like planning my work carefully, learning new tools and collaborating with other people.</p>
            <div class="acciones">
              <a class="boton boton-principal" href="https://github.com/ProfitCoder">GitHub <span aria-hidden="true">↗</span></a>
              <a class="boton boton-secundario" href="https://www.linkedin.com/in/pablo-manuel-fern%C3%A1ndez-velazquez-715169385/">LinkedIn <span aria-hidden="true">↗</span></a>
              <a class="boton boton-secundario" href="#proyectos">View projects <span aria-hidden="true">→</span></a>
            </div>
          </div>

          <article class="panel ficha-perfil ficha-curriculo">
            <h3>Résumé</h3>
            <p class="descripcion">Download my CV in English or Spanish.</p>
            <div class="acciones">
              <a class="boton boton-principal" :href="base + 'cv/pablo-fernandez-cv-en.pdf'" download="Pablo-Fernandez-CV-EN.pdf">Download CV in English <span aria-hidden="true">↓</span></a>
              <a class="boton boton-secundario" :href="base + 'cv/pablo-fernandez-cv-es.pdf'" download="Pablo-Fernandez-CV-ES.pdf">Download CV in Spanish <span aria-hidden="true">↓</span></a>
            </div>
          </article>

          <article class="panel ficha-perfil">
            <h3>Work experience</h3>
            <p class="etiqueta">2025 – present</p>
            <h4>Administrative assistant · Grupo Compulsa S.L.</h4>
            <p class="descripcion">I handle phone enquiries, support accounting tasks and work with databases. I also carry out maintenance and cleaning of computer equipment.</p>
          </article>

          <article class="panel ficha-perfil">
            <h3>Education</h3>
            <ul class="lista-perfil">
              <li><strong>Web Application Development (bilingual)</strong> · 2025–2027</li>
              <li><strong>Bachillerato in Science and Technology</strong> · IES Aricel, 2023–2025</li>
              <li><strong>Artificial intelligence applied to Microsoft 365</strong> · 10-hour course funded by Compulsa Asesores S.L.</li>
            </ul>
          </article>

          <article class="panel ficha-perfil">
            <h3>Technical skills</h3>
            <ul class="tecnologias" aria-label="Technologies">
              <li>HTML</li><li>CSS</li><li>JavaScript</li><li>Java</li><li>PHP</li>
              <li>Vue 3</li><li>React</li><li>Node.js</li><li>Vite</li>
              <li>MySQL</li><li>NoSQL</li><li>Firebase</li><li>API REST</li>
              <li>Git</li><li>GitHub</li><li>XAMPP</li>
            </ul>
          </article>

          <article class="panel ficha-perfil">
            <h3>Languages and soft skills</h3>
            <ul class="lista-perfil">
              <li><strong>English B2</strong> · Cambridge certificate, 2025</li>
              <li><strong>Basic French</strong> · Learned in secondary school (ESO)</li>
              <li>Teamwork, communication, organisation and time management, responsibility, punctuality and initiative.</li>
            </ul>
          </article>
        </section>

        <section v-if="apartado === 'proyectos'" id="proyectos" class="seccion" aria-labelledby="titulo-proyectos">
          <h2 tabindex="-1" id="titulo-proyectos">Projects</h2>
          <article class="panel proyecto">
            <div class="proyecto-imagen" aria-hidden="true"></div>
            <div class="proyecto-detalle">
              <ul class="tecnologias" aria-label="Project technologies">
                <li>Vue 3</li>
                <li>CSS</li>
                <li>Vite</li>
              </ul>
              <h3>My Portfolio</h3>
              <p class="descripcion">Personal portfolio with an animated moon intro and a mobile-friendly interface.</p>
              <a class="enlace" href="https://github.com/ProfitCoder/MyPortfolio">View repository <span aria-hidden="true">↗</span></a>
            </div>
          </article>
        </section>
      </div>
    </Transition>
  </main>
  <p v-if="!reproduciendoEntrada && !apartado && !sectoresListos" class="cargando-sectores" role="status">
    Loading the three sections…
  </p>

  <div class="fondo-espacial" aria-hidden="true">
    <div class="escena-espacial">
      <div class="estrellas"></div>
      <div class="estrellas-cercanas"></div>
    </div>
  </div>
  <template v-if="reproduciendoEntrada">
    <div class="entrada-lunar" aria-hidden="true" @animationend.self="terminarEntrada">
      <div class="estrellas"></div>
      <div class="estrellas-cercanas"></div>
      <div class="luna"></div>
      <div class="interior-crater"></div>
    </div>
    <button class="saltar-entrada" type="button" @click="terminarEntrada">Skip animation</button>
  </template>
</template>

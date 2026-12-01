<script setup>
import './assets/portfolio.css'
import { nextTick, onMounted, onUnmounted, ref } from 'vue'
import AficionSvj from './components/AficionSvj.vue'
import { cargarEscena } from './components/svj/cargarEscena.js'

const base = import.meta.env.BASE_URL
const apartados = ['perfil', 'proyectos', 'aficion']
const apartado = ref('')
const sectoresListos = ref(false)
const fondosSector = ['perfil-github.png', 'luna-crater.png', 'svj-portada-panoramica.png']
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
      <nav v-if="!apartado" key="portada" class="mapa-portfolio" aria-label="Explora el portfolio">
        <a class="zona zona-perfil" href="#perfil">
          <span class="zona-texto">
            <strong>Perfil</strong>
            <span>GitHub y habilidades <span aria-hidden="true">↗</span></span>
          </span>
        </a>
        <a class="zona zona-proyectos" href="#proyectos">
          <span class="zona-texto">
            <strong>Proyectos</strong>
            <span>Lo que estoy construyendo <span aria-hidden="true">↗</span></span>
          </span>
        </a>
        <a class="zona zona-aficion" href="#aficion">
          <span class="zona-texto">
            <strong>Hobbies</strong>
            <span>El mundo del motor <span aria-hidden="true">↗</span></span>
          </span>
        </a>
      </nav>
      <AficionSvj v-else-if="apartado === 'aficion'" key="aficion" :activa="!reproduciendoEntrada" />
      <div v-else :key="apartado" class="vista-apartado">
        <header class="cabecera">
          <h1>
            <span class="titulo-portfolio">My Portfolio</span>
          </h1>
          <nav aria-label="Secciones del portfolio">
            <a href="#perfil">Perfil</a>
            <a href="#proyectos">Proyectos</a>
            <a href="#aficion">Hobbies</a>
          </nav>
        </header>
        <a class="volver-portada" href="#"><span aria-hidden="true">←</span> Volver a la portada</a>


        <section v-if="apartado === 'perfil'" id="perfil" class="perfil perfil-completo" aria-labelledby="titulo-perfil">
          <div class="presentacion perfil-identidad">
            <p class="etiqueta">Desarrollo de aplicaciones web · Granada</p>
            <h2 tabindex="-1" id="titulo-perfil">Pablo Manuel Fernández Velázquez<span>.</span></h2>
            <p class="descripcion">Estoy cursando Desarrollo de Aplicaciones Web en modalidad bilingüe. Me interesan la informática, la economía y la creación de aplicaciones web. Me gusta planificar bien el trabajo, aprender nuevas herramientas y colaborar con otras personas.</p>
            <div class="acciones">
              <a class="boton boton-principal" href="https://github.com/ProfitCoder">GitHub <span aria-hidden="true">↗</span></a>
              <a class="boton boton-secundario" href="https://www.linkedin.com/in/pablo-manuel-fern%C3%A1ndez-velazquez-715169385/">LinkedIn <span aria-hidden="true">↗</span></a>
              <a class="boton boton-secundario" href="#proyectos">Ver proyectos <span aria-hidden="true">→</span></a>
            </div>
          </div>

          <article class="panel ficha-perfil ficha-curriculo">
            <h3>Currículum</h3>
            <p class="descripcion">Descarga mi CV en español o en inglés.</p>
            <div class="acciones">
              <a class="boton boton-principal" :href="base + 'cv/pablo-fernandez-cv-es.pdf'" download="Pablo-Fernandez-CV-ES.pdf">Descargar CV en español <span aria-hidden="true">↓</span></a>
              <a class="boton boton-secundario" :href="base + 'cv/pablo-fernandez-cv-en.pdf'" download="Pablo-Fernandez-CV-EN.pdf">Descargar CV en inglés <span aria-hidden="true">↓</span></a>
            </div>
          </article>

          <article class="panel ficha-perfil">
            <h3>Experiencia profesional</h3>
            <p class="etiqueta">2025 – actualidad</p>
            <h4>Auxiliar administrativo · Grupo Compulsa S.L.</h4>
            <p class="descripcion">Atiendo consultas por teléfono, apoyo las tareas de contabilidad y trabajo con bases de datos. También realizo tareas de mantenimiento y limpieza de equipos informáticos.</p>
          </article>

          <article class="panel ficha-perfil">
            <h3>Formación</h3>
            <ul class="lista-perfil">
              <li><strong>Desarrollo de Aplicaciones Web bilingüe</strong> · 2025–2027</li>
              <li><strong>Bachillerato de Ciencias y Tecnología</strong> · IES Aricel, 2023–2025</li>
              <li><strong>Inteligencia artificial aplicada a Microsoft 365</strong> · Curso de 10 horas financiado por Compulsa Asesores S.L.</li>
            </ul>
          </article>

          <article class="panel ficha-perfil">
            <h3>Habilidades técnicas</h3>
            <ul class="tecnologias" aria-label="Tecnologías">
              <li>HTML</li><li>CSS</li><li>JavaScript</li><li>Java</li><li>PHP</li>
              <li>Vue 3</li><li>React</li><li>Node.js</li><li>Vite</li>
              <li>MySQL</li><li>NoSQL</li><li>Firebase</li><li>API REST</li>
              <li>Git</li><li>GitHub</li><li>XAMPP</li>
            </ul>
          </article>

          <article class="panel ficha-perfil">
            <h3>Idiomas y competencias</h3>
            <ul class="lista-perfil">
              <li><strong>Inglés B2</strong> · Certificado por Cambridge en 2025</li>
              <li><strong>Francés básico</strong> · Formación de ESO</li>
              <li>Trabajo en equipo, comunicación, organización y gestión del tiempo, responsabilidad, puntualidad e iniciativa.</li>
            </ul>
          </article>
        </section>

        <section v-if="apartado === 'proyectos'" id="proyectos" class="seccion" aria-labelledby="titulo-proyectos">
          <h2 tabindex="-1" id="titulo-proyectos">Proyectos</h2>
          <article class="panel proyecto">
            <div class="proyecto-imagen" aria-hidden="true"></div>
            <div class="proyecto-detalle">
              <ul class="tecnologias" aria-label="Tecnologías del proyecto">
                <li>Vue 3</li>
                <li>CSS</li>
                <li>Vite</li>
              </ul>
              <h3>My Portfolio</h3>
              <p class="descripcion">Portfolio personal con una entrada lunar animada y una interfaz adaptable a móvil.</p>
              <a class="enlace" href="https://github.com/ProfitCoder/MyPortfolio">Ver repositorio <span aria-hidden="true">↗</span></a>
            </div>
          </article>
        </section>
      </div>
    </Transition>
  </main>
  <p v-if="!reproduciendoEntrada && !apartado && !sectoresListos" class="cargando-sectores" role="status">
    Cargando las tres zonas…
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
    <button class="saltar-entrada" type="button" @click="terminarEntrada">Saltar animación</button>
  </template>
</template>

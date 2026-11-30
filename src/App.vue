<script setup>
import './assets/portfolio.css'
import { nextTick, onMounted, onUnmounted, ref } from 'vue'

const entrada = ref(0)
const reproduciendoEntrada = ref(true)
const titulo = ref(null)

const base = import.meta.env.BASE_URL
const apartados = ['perfil', 'proyectos', 'aficion']
const apartado = ref('')

function sincronizarApartado() {
  const destino = window.location.hash.slice(1)
  apartado.value = apartados.includes(destino) ? destino : ''
}

function prepararSalida(elemento) {
  if (elemento.classList.contains('mapa-portfolio')) {
    elemento.dataset.destino = apartado.value
  }
}

function enfocarVista(elemento) {
  window.scrollTo({ top: 0, behavior: 'instant' })
  elemento.querySelector('h2, .zona')?.focus({ preventScroll: true })
}

sincronizarApartado()

function repetirEntrada(evento) {
  if (evento.persisted) {
    entrada.value++
    reproduciendoEntrada.value = true
  }
}

async function terminarEntrada() {
  const botonTeniaFoco = document.activeElement?.classList.contains('saltar-entrada')
  reproduciendoEntrada.value = false

  if (botonTeniaFoco) {
    await nextTick()
    titulo.value?.focus({ preventScroll: true })
  }
}

onMounted(() => {
  window.addEventListener('pageshow', repetirEntrada)
  window.addEventListener('hashchange', sincronizarApartado)
})

onUnmounted(() => {
  window.removeEventListener('pageshow', repetirEntrada)
  window.removeEventListener('hashchange', sincronizarApartado)
})
</script>

<template>
  <header class="cabecera">
    <h1 :key="entrada" ref="titulo" :class="{ 'titulo-entrada': reproduciendoEntrada }" tabindex="-1">
      <span class="titulo-portfolio">My Portfolio</span>
    </h1>
    <nav :key="'nav-' + entrada" :class="{ 'contenido-entrada': reproduciendoEntrada }" aria-label="Secciones del portfolio">
      <a href="#perfil">Perfil</a>
      <a href="#proyectos">Proyectos</a>
      <a href="#aficion">Afición</a>
    </nav>
  </header>

  <main :key="'main-' + entrada" class="portfolio" :class="{ 'contenido-entrada': reproduciendoEntrada }">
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
            <strong>Afición</strong>
            <span>Lamborghini Aventador SVJ <span aria-hidden="true">↗</span></span>
          </span>
        </a>
      </nav>
      <div v-else :key="apartado" class="vista-apartado">
        <a class="volver-portada" href="#"><span aria-hidden="true">←</span> Volver a la portada</a>


        <section v-if="apartado === 'perfil'" id="perfil" class="perfil" aria-labelledby="titulo-perfil">
          <div class="presentacion">
            <p class="etiqueta">Desarrollo web</p>
            <h2 tabindex="-1" id="titulo-perfil">Hola, soy Pablo<span>.</span></h2>
            <p class="descripcion">Desarrollo interfaces web con Vue y JavaScript. Aquí reúno mi código, mis proyectos y mi afición por los coches.</p>
            <div class="acciones">
              <a class="boton boton-principal" href="https://github.com/ProfitCoder">Ver GitHub <span aria-hidden="true">↗</span></a>
              <a class="boton boton-secundario" href="#proyectos">Ver proyectos <span aria-hidden="true">↓</span></a>
            </div>
          </div>

          <article class="panel habilidades">
            <img :src="base + 'ProfitCoder-Orbita.png'" alt="" width="64" height="64">
            <h3>Habilidades</h3>
            <ul class="tecnologias" aria-label="Tecnologías">
              <li>Vue 3</li>
              <li>JavaScript</li>
              <li>HTML</li>
              <li>CSS</li>
              <li>Git</li>
              <li>Vite</li>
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

        <section v-if="apartado === 'aficion'" id="aficion" class="seccion" aria-labelledby="titulo-aficion">
          <h2 tabindex="-1" id="titulo-aficion">Afición</h2>
          <article class="panel aficion">
            <div class="aficion-detalle">
              <h3>Lamborghini Aventador SVJ</h3>
              <p class="descripcion">Me apasionan los coches, y el Aventador SVJ es uno de mis favoritos. Me llaman la atención su silueta, el alerón y el sonido de su V12.</p>
            </div>
            <figure class="aficion-imagen">
              <img :src="base + 'aventador-svj.jpeg'" alt="Dos superdeportivos vistos desde atrás, con llamaradas azules saliendo de los escapes" loading="lazy">
            </figure>
          </article>
        </section>
      </div>
    </Transition>
  </main>

  <div class="fondo-espacial" aria-hidden="true">
    <div :key="entrada" class="escena-espacial">
      <div class="estrellas"></div>
      <div class="estrellas-cercanas"></div>
      <div v-if="reproduciendoEntrada" class="entrada-lunar" @animationend.self="terminarEntrada">
        <div class="luna"></div>
        <div class="interior-crater"></div>
      </div>
    </div>
  </div>
  <button v-if="reproduciendoEntrada" class="saltar-entrada" type="button" @click="terminarEntrada">
    Saltar animación
  </button>
</template>

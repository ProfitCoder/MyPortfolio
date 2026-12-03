<script setup>

  import './assets/portfolio.css'
  import './assets/inicio.css'
  import { nextTick, onMounted, onUnmounted, ref } from 'vue'
  import CatalogoProyectos from './components/CatalogoProyectos.vue'
  import SeccionAficion from './components/SeccionAficion.vue'
  import TerminalEntrada from './components/TerminalEntrada.vue'
  import FondoParticulas from './components/FondoParticulas.vue'
  import TituloLetras from './components/TituloLetras.vue'

  const base = import.meta.env.BASE_URL
  const apartados = ['perfil', 'proyectos', 'aficion']
  const apartado = ref('')
  const modo = ref('')
  const iniciando = ref(false)
  const entradas = [
    { id: 'terminal', titulo: 'Command console', texto: 'Navigate with terminal commands.', signo: '>_' },
    { id: 'menu', titulo: 'Portfolio menu', texto: 'Browse Profile, Projects and Hobbies.', signo: '▦' },
  ]
  const modulos = [
    { id: 'perfil', titulo: 'Profile', texto: 'Experience, skills and CVs', signo: '◎' },
    { id: 'proyectos', titulo: 'Projects', texto: 'Selected work and source code', signo: '◇' },
    { id: 'aficion', titulo: 'Hobbies', texto: 'The world of cars', signo: '◉' },
  ]

  // Arranque: líneas de registro que aparecen escalonadas antes del barrido.
  const registroArranque = [
    'Loading profile, projects and hobbies',
    'Mounting interface',
    'Starting particle engine',
    'Ready',
  ]
  // Mientras dura el arranque, los paneles esperan a que pase el barrido.
  const conArranque = ref(false)

  // Geometría de cada panel: bandas cortadas en diagonal, de arriba a la
  // derecha hacia abajo a la izquierda. Los extremos se alargan fuera de la
  // pantalla para que el primer y el último panel cubran los bordes.
  function geometriaPanel(indice, total) {
    const inicio = (indice / total) * 100
    const fin = ((indice + 1) / total) * 100
    return {
      '--a': indice === 0 ? -40 : inicio,
      '--b': indice === total - 1 ? 140 : fin,
      '--c': (inicio + fin) / 2,
      '--orden': indice,
      '--total': total,
    }
  }

  // Chispas que flotan alrededor del título (solo transform y opacity).
  const COLORES_CHISPA = ['#b4aaff', '#7cf2a6', '#ffb547', '#92cdff']
  const chispas = Array.from({ length: 24 }, (_, id) => ({
    id,
    estilo: {
      '--x': `${4 + ((id * 37) % 92)}%`,
      '--y': `${10 + ((id * 53) % 80)}%`,
      '--color': COLORES_CHISPA[id % COLORES_CHISPA.length],
      '--tam': `${3 + (id % 3)}px`,
      '--dur': `${3.2 + ((id * 7) % 10) / 4}s`,
      '--retraso': `${-((id * 0.61) % 4)}s`,
      '--deriva': `${(id % 2 ? 1 : -1) * (6 + (id % 5) * 3)}px`,
    },
  }))

  function cortes(total) {
    return Array.from({ length: total - 1 }, (_, i) => ((i + 1) / total) * 100)
  }

  function saltarArranque() {
    conArranque.value = false
    terminarArranque()
  }

  async function terminarArranque() {
    iniciando.value = false
    await nextTick()
    document.querySelector('.modo-entrada')?.focus({ preventScroll: true })
  }
  function abrirDesdeTerminal(destino) {
    window.location.hash = destino
  }

  function sincronizarApartado() {
    const destino = window.location.hash.slice(1)
    apartado.value = apartados.includes(destino) ? destino : ''
    modo.value = ['menu', 'terminal'].includes(destino) ? destino : ''
    if (apartado.value || modo.value) iniciando.value = false
    conArranque.value = false
  }

  function enfocarVista(elemento) {
    window.scrollTo({ top: 0, behavior: 'instant' })
    elemento.querySelector('[tabindex="-1"]')?.focus({ preventScroll: true })
  }

  const navegacion = performance.getEntriesByType('navigation')[0]
  if (navegacion?.type === 'reload' && apartados.includes(window.location.hash.slice(1))) {
    const { pathname, search } = window.location
    window.history.replaceState(window.history.state, '', pathname + search)
  }

  sincronizarApartado()
  iniciando.value = !apartado.value && !modo.value && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  conArranque.value = iniciando.value


  onMounted(() => {
    window.addEventListener('hashchange', sincronizarApartado)
  })

  onUnmounted(() => {
    window.removeEventListener('hashchange', sincronizarApartado)
  })
</script>

<template>
  <main class="portfolio" :inert="iniciando || modo === 'terminal'">
    <Transition name="viaje-zona" mode="out-in" @after-enter="enfocarVista">
      <div v-if="apartado" :key="apartado" class="vista-apartado">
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
        <a class="volver-portada" href="#menu"><span aria-hidden="true">←</span> Back to menu</a>


        <section v-if="apartado === 'perfil'" id="perfil" class="perfil perfil-completo" aria-labelledby="titulo-perfil">
          <div class="presentacion perfil-identidad">
            <p class="etiqueta">Web application development · Granada</p>
            <h2 tabindex="-1" id="titulo-perfil" class="titulo-hover"><TituloLetras texto="Pablo Manuel Fernández Velázquez" punto chispas /></h2>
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
          <section aria-labelledby="perfil-proyectos" style="grid-column: 1 / -1">
            <h3 id="perfil-proyectos">Selected projects</h3>
            <CatalogoProyectos />
          </section>
        </section>

        <section v-if="apartado === 'proyectos'" id="proyectos" class="seccion" aria-labelledby="titulo-proyectos">
          <h2 tabindex="-1" id="titulo-proyectos" class="titulo-hover"><TituloLetras texto="Projects" punto chispas /></h2>
          <CatalogoProyectos />
        </section>

        <SeccionAficion v-if="apartado === 'aficion'" />
      </div>
      <div v-else-if="modo !== 'terminal'" :key="(modo || 'inicio') + (conArranque ? '-arranque' : '')" class="entrada-portfolio" :class="{ 'tras-arranque': conArranque }">
        <header class="entrada-cabecera">
          <a v-if="modo === 'menu'" href="#">← Back to start</a>
          <p v-else class="entrada-marca"><span aria-hidden="true">●</span> ProfitCoder · Portfolio</p>
          <span class="chispas" aria-hidden="true">
            <i v-for="chispa in chispas" :key="chispa.id" :style="chispa.estilo"></i>
          </span>
          <h1 v-if="modo === 'menu'" tabindex="-1">Explore the portfolio</h1>
          <h1 v-else tabindex="-1" class="titulo-letras" aria-label="ProfitCoder.">
            <span v-for="(letra, indice) in 'ProfitCoder.'" :key="indice" :class="{ punto: letra === '.' }" :style="{ '--i': indice }" aria-hidden="true">{{ letra }}</span>
          </h1>
          <span class="entrada-linea" aria-hidden="true"></span>
          <p v-if="modo !== 'menu'">Choose how to explore my portfolio.</p>
        </header>
        <nav class="rejilla-entrada" :aria-label="modo === 'menu' ? 'Portfolio sections' : 'Portfolio navigation'">
          <a
            v-for="(tarjeta, indice) in modo === 'menu' ? modulos : entradas"
            :key="tarjeta.id"
            class="modo-entrada"
            :class="'tarjeta-' + tarjeta.id"
            :style="geometriaPanel(indice, modo === 'menu' ? modulos.length : entradas.length)"
            :href="'#' + tarjeta.id"
          >
            <span class="modo-contenido">
              <span class="modo-indice" aria-hidden="true">0{{ indice + 1 }}</span>
              <span class="modo-signo" aria-hidden="true">{{ tarjeta.signo }}</span>
              <strong><TituloLetras :texto="tarjeta.titulo" /></strong>
              <span class="modo-texto">{{ tarjeta.texto }}</span>
              <span class="modo-flecha" aria-hidden="true">Enter <span>→</span></span>
            </span>
          </a>
          <svg class="cortes cortes-horizontal" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <line v-for="x in cortes(modo === 'menu' ? modulos.length : entradas.length)" :key="x" :x1="x + 5" y1="0" :x2="x - 5" y2="100" />
          </svg>
          <svg class="cortes cortes-vertical" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <line v-for="y in cortes(modo === 'menu' ? modulos.length : entradas.length)" :key="y" x1="0" :y1="y + 4" x2="100" :y2="y - 4" />
          </svg>
        </nav>
      </div>
    </Transition>
  </main>
  <div class="fondo-espacial" aria-hidden="true">
    <div class="escena-espacial">
      <div class="estrellas"></div>
      <div class="estrellas-cercanas"></div>
    </div>
  </div>
  <FondoParticulas v-if="!apartado && modo !== 'terminal'" />
  <Transition name="terminal">
    <TerminalEntrada v-if="modo === 'terminal'" @abrir="abrirDesdeTerminal" />
  </Transition>
  <div v-if="iniciando" class="arranque-pc" @animationend.self="terminarArranque">
    <div class="arranque-pantalla" aria-hidden="true">
      <div class="arranque-logo">
        <span class="arranque-luz"></span>
        <strong>ProfitCoder<span>.</span></strong>
      </div>
      <ol class="arranque-registro">
        <li v-for="(linea, indice) in registroArranque" :key="linea" :style="{ '--orden': indice }">
          <span>{{ indice === registroArranque.length - 1 ? '✓' : '›' }}</span> {{ linea }}
        </li>
      </ol>
      <div class="arranque-barra"><span></span></div>
    </div>
    <button type="button" class="arranque-saltar" @click="saltarArranque">Skip startup</button>
  </div>
</template>

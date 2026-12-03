<script setup>
import { nextTick, ref, shallowRef } from 'vue'

const base = import.meta.env.BASE_URL
const vistaPrevia = new URLSearchParams(location.search).has('preview')
const repositorio = 'https://github.com/ProfitCoder/'
const sitio = 'https://profitcoder.github.io/'
const proyectos = [
  {
    nombre: 'MyPortfolio', repo: 'MyPortfolio', tipo: 'Interactive portfolio',
    texto: 'My personal site, built with Vue and Vite. Explore my work through a graphical menu or a command console.',
    demo: base + '?preview=1#menu',
  },
  {
    nombre: 'MovieFlix', repo: 'MovieFlix', tipo: 'Film and TV discovery', imagen: 'movieflix',
    texto: 'Search for films and TV series using the OMDb API. Results appear in a responsive poster gallery with fallback artwork.',
  },
  {
    nombre: 'Web for Notes', repo: 'WebbApp_for_Notes', tipo: 'Productivity app', imagen: 'web-for-notes',
    texto: 'Create and arrange notes on a drag-and-drop board backed by Firebase. The public demo uses a shared database.',
  },
  {
    nombre: 'Code Runner', repo: 'HackatonGameJS', tipo: 'Browser arcade game', imagen: 'code-runner',
    texto: 'Dodge bugs, collect code fragments and beat your local high score. Play with keyboard or touch controls.',
  },
  {
    nombre: 'Lemon Squeezer', repo: 'LemonSqueezer', tipo: 'Incremental browser game', imagen: 'lemon-squeezer',
    texto: 'A pixel-art clicker built with ZaneDevv and Vimobo. Squeeze lemons, buy upgrades and automate production.',
  },
]

const dialogo = ref(null)
const proyectoActivo = shallowRef(null)
let botonOrigen

async function abrir(proyecto, evento) {
  botonOrigen = evento.currentTarget
  proyectoActivo.value = proyecto
  await nextTick()
  if (proyectoActivo.value === proyecto) dialogo.value?.showModal()
}

function cerrar() {
  proyectoActivo.value = null
  botonOrigen?.focus({ preventScroll: true })
}
</script>

<template>
  <div class="catalogo-proyectos">
    <article v-for="proyecto in proyectos" :key="proyecto.repo" class="panel ficha-proyecto">
      <img v-if="proyecto.imagen" class="captura" :src="base + 'proyectos/' + proyecto.imagen + '.webp'" alt="" loading="lazy" decoding="async">
      <div v-else class="captura captura-portfolio" aria-hidden="true">&gt;_ ProfitCoder</div>
      <div class="ficha-contenido">
        <p class="etiqueta">{{ proyecto.tipo }}</p>
        <h3>{{ proyecto.nombre }}</h3>
        <p class="descripcion">{{ proyecto.texto }}</p>
        <div class="acciones">
          <button v-if="!vistaPrevia" class="boton boton-principal" type="button" aria-haspopup="dialog" :aria-label="'Try the ' + proyecto.nombre + ' demo'" @click="abrir(proyecto, $event)">Try demo <span aria-hidden="true">↗</span></button>
          <a class="boton boton-secundario" :href="repositorio + proyecto.repo" target="_blank" rel="noopener noreferrer" :aria-label="'View the ' + proyecto.nombre + ' source code on GitHub'">Source code</a>
        </div>
      </div>
    </article>

    <dialog ref="dialogo" class="dialogo-demo" aria-label="Project demo" @close="cerrar">
      <template v-if="proyectoActivo">
        <header class="barra-demo">
          <h3>{{ proyectoActivo.nombre }} <span>· Live demo</span></h3>
          <form method="dialog">
            <button type="submit" class="boton boton-secundario" autofocus>Close demo</button>
          </form>
        </header>
        <iframe
          :src="proyectoActivo.demo ?? sitio + proyectoActivo.repo + '/'"
          :title="proyectoActivo.nombre + ' interactive demo'"
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
          allow="fullscreen"
        ></iframe>
      </template>
    </dialog>
  </div>
</template>

<style scoped>
.catalogo-proyectos {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 290px), 1fr));
  gap: clamp(14px, 2.5vw, 24px);
}
.ficha-proyecto { display: flex; flex-direction: column; min-width: 0; }
.captura { display: block; width: 100%; aspect-ratio: 16 / 9; object-fit: cover; object-position: top; }
.captura-portfolio {
  display: grid;
  place-items: center;
  background: radial-gradient(ellipse at 10% 10%, #1b4439, #10131d 75%);
  color: #a7ffd1;
  font: 600 clamp(1.1rem, 3vw, 2rem) ui-monospace, monospace;
}
.ficha-contenido { display: flex; flex: 1; flex-direction: column; gap: 8px; padding: 18px; }
.ficha-contenido h3 { margin: 0; font-size: clamp(1.35rem, 3vw, 1.8rem); }
.ficha-contenido .acciones { margin-top: auto; padding-top: 10px; }
.ficha-contenido button { font-family: inherit; cursor: pointer; }
.dialogo-demo {
  position: fixed;
  inset: 0;
  box-sizing: border-box;
  width: min(96vw, 1420px);
  height: 92dvh;
  max-width: none;
  max-height: none;
  margin: auto;
  padding: 0;
  overflow: hidden;
  border: 1px solid #ffffff40;
  border-radius: 14px;
  background: #10121a;
  color: #fff;
}
.dialogo-demo[open] { display: grid; grid-template-rows: auto minmax(0, 1fr); }
.dialogo-demo::backdrop { background: #03050bd9; }
.barra-demo { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 14px; }
.barra-demo h3 { font-size: 1rem; }
.barra-demo h3 span { color: #b6bed4; font-weight: 400; }
.barra-demo button { font: inherit; color: inherit; background: transparent; cursor: pointer; }
.dialogo-demo iframe { width: 100%; height: 100%; border: 0; background: #fff; }
@media (max-width: 600px) {
  .dialogo-demo { width: 100vw; height: 100dvh; border-radius: 0; }
}
</style>

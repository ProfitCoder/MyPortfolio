<script>
// Historial común a todas las aperturas de la terminal durante la visita.
const historial = []
</script>

<script setup>
import { nextTick, onMounted, ref } from 'vue'

const emit = defineEmits(['abrir'])

const PROMPT = 'pablo@profitcoder:~$'

const MODULOS = {
  profile: { hash: 'perfil', nombre: 'Profile', resumen: 'experience, education, skills and CVs' },
  projects: { hash: 'proyectos', nombre: 'Projects', resumen: 'selected work and source code' },
  hobbies: { hash: 'aficion', nombre: 'Hobbies', resumen: 'cars and my YouTube videos' },
}
const ALIAS = { perfil: 'profile', proyectos: 'projects', aficion: 'hobbies', hobby: 'hobbies', cars: 'hobbies' }
const COMANDOS = ['help', 'ls', 'cd profile', 'cd projects', 'cd hobbies', 'whoami', 'github', 'clear']

const lineas = ref([])
const entrada = ref('')
const ocupada = ref(true)
const campo = ref(null)
const registro = ref(null)

let posicionHistorial = historial.length
let cerrada = false
async function desplazarAlFinal() {
  await nextTick()
  const el = registro.value
  if (el) el.scrollTop = el.scrollHeight
}

async function escribir(texto, tipo = 'salida') {
  lineas.value.push({ id: lineas.value.length + Math.random(), texto, tipo })
  await desplazarAlFinal()
}

function normalizar(texto) {
  return texto.trim().replace(/\s+/g, ' ').toLowerCase()
}

function resolverModulo(nombre) {
  const limpio = nombre.replace(/^~?\/?|\/$/g, '')
  const clave = ALIAS[limpio] ?? limpio
  return MODULOS[clave] ? clave : null
}

async function ayuda() {
  await escribir('Available commands:', 'titulo')
  await escribir('  ls                 list the modules')
  await escribir('  cd <module>        open profile, projects or hobbies directly')
  await escribir('  whoami             who is behind this portfolio')
  await escribir('  github             link to my GitHub profile')
  await escribir('  clear              clear the screen')
}

async function abrirModulo(clave) {
  const modulo = MODULOS[clave]
  await escribir(`Opening ${modulo.nombre}…`, 'ok')
  cerrada = true
  emit('abrir', modulo.hash)
}

async function ejecutar(textoOriginal) {
  const texto = normalizar(textoOriginal)
  await escribir(`${PROMPT} ${textoOriginal.trim()}`, 'orden')
  if (!texto) return
  historial.push(textoOriginal.trim())
  posicionHistorial = historial.length

  const [orden, ...resto] = texto.split(' ')
  const argumento = resto.join(' ')

  if (orden === 'cd' || orden === 'open') {
    const clave = resolverModulo(argumento)
    if (clave) return abrirModulo(clave)
    return escribir(`${orden}: no such module: ${argumento}. Try: ls`, 'error')
  }
  const directo = resolverModulo(texto)
  if (directo) return abrirModulo(directo)

  switch (orden) {
    case 'help':
    case '?':
      return ayuda()
    case 'start':
    case 'menu':
    case 'ls':
    case 'dir':
      for (const [clave, modulo] of Object.entries(MODULOS)) {
        await escribir(`  ${(clave + '/').padEnd(12)} ${modulo.resumen}`)
      }
      return escribir('Type "cd <module>" to open a section.', 'pista')
    case 'whoami':
      await escribir('Pablo Manuel Fernández Velázquez — ProfitCoder')
      return escribir('Web application development student · Granada, Spain')
    case 'github':
      return escribir('github.com/ProfitCoder', 'enlace')
    case 'clear':
    case 'cls':
      lineas.value = []
      return
    case 'sudo':
      return escribir('Permission denied: nice try.', 'error')
    default:
      return escribir(`command not found: ${orden}. Type "help" to see the commands.`, 'error')
  }
}

async function enviar() {
  if (ocupada.value) return
  const texto = entrada.value
  entrada.value = ''
  ocupada.value = true
  await ejecutar(texto)
  ocupada.value = false
  await nextTick()
  if (!cerrada) campo.value?.focus({ preventScroll: true })
}

// Los botones ejecutan el comando con la misma lógica que el prompt.
async function usar(comando) {
  if (ocupada.value) return
  ocupada.value = true
  entrada.value = comando
  ocupada.value = false
  await enviar()
}

function alTeclear(evento) {
  if (evento.key === 'ArrowUp' && historial.length) {
    evento.preventDefault()
    posicionHistorial = Math.max(0, posicionHistorial - 1)
    entrada.value = historial[posicionHistorial]
  } else if (evento.key === 'ArrowDown' && historial.length) {
    evento.preventDefault()
    posicionHistorial = Math.min(historial.length, posicionHistorial + 1)
    entrada.value = historial[posicionHistorial] ?? ''
  } else if (evento.key === 'Tab') {
    const texto = normalizar(entrada.value)
    if (!texto) return
    const coincidencias = COMANDOS.filter((c) => c.startsWith(texto))
    if (coincidencias.length) {
      evento.preventDefault()
      entrada.value = coincidencias.length === 1 ? coincidencias[0] : texto
      if (coincidencias.length > 1) escribir(coincidencias.join('    '), 'pista')
    }
  }
}

function enfocarCampo(evento) {
  // Un clic en la ventana devuelve el foco al prompt, salvo si se selecciona texto.
  if (evento.target.closest('a, button') || window.getSelection()?.toString()) return
  campo.value?.focus({ preventScroll: true })
}

onMounted(async () => {
  await escribir('ProfitCoder OS 26.12 — portfolio shell', 'titulo')
  await escribir('Last login: today on the web', 'tenue')
  await escribir('Type "help" for commands or "ls" to list the sections.', 'pista')
  ocupada.value = false
  await nextTick()
  campo.value?.focus({ preventScroll: true })
})
</script>

<template>
  <div class="terminal-entrada" role="dialog" aria-modal="true" aria-labelledby="terminal-titulo">
    <section class="ventana-terminal" @click="enfocarCampo">
      <header class="barra-terminal">
        <span class="puntos" aria-hidden="true"><i></i><i></i><i></i></span>
        <h1 id="terminal-titulo">pablo@profitcoder: ~</h1>
        <a class="saltar-terminal" href="#">Back to start</a>
      </header>

      <div ref="registro" class="registro">
        <div role="log" aria-live="polite" aria-label="Terminal output">
          <p v-for="linea in lineas" :key="linea.id" :class="'linea-' + linea.tipo">
            <a v-if="linea.tipo === 'enlace'" href="https://github.com/ProfitCoder" target="_blank" rel="noopener noreferrer">{{ linea.texto }} <span aria-hidden="true">↗</span></a>
            <template v-else>{{ linea.texto }}</template>
          </p>
        </div>

      <form class="linea-entrada" @submit.prevent="enviar">
        <label for="terminal-orden" class="prompt">{{ PROMPT }}</label>
        <input
          id="terminal-orden"
          ref="campo"
          v-model="entrada"
          type="text"
          autocomplete="off"
          autocapitalize="off"
          spellcheck="false"
          enterkeyhint="go"
          :readonly="ocupada"
          aria-describedby="terminal-ayuda"
          @keydown="alTeclear"
        >
      </form>
      </div>
    </section>

    <div class="atajos" role="group" aria-label="Quick commands">
      <p id="terminal-ayuda" class="atajos-texto">Type a command and press Enter, or choose one:</p>
      <button v-for="comando in ['help', 'cd profile', 'cd projects', 'cd hobbies']" :key="comando" type="button" @click="usar(comando)">
        {{ comando }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.terminal-entrada {
  --verde: #7cf2a6;
  --ambar: #ffb547;
  position: fixed;
  inset: 0;
  z-index: 3;
  display: grid;
  place-content: center;
  gap: 18px;
  padding: clamp(12px, 4vw, 40px);
  background: radial-gradient(ellipse at 50% 35%, #0d1220e6, #050505f2 70%);
  color: #d9e1ea;
  font-family: ui-monospace, 'Cascadia Code', 'SFMono-Regular', Consolas, 'Liberation Mono', monospace;
}

.ventana-terminal {
  display: flex;
  flex-direction: column;
  width: min(820px, calc(100vw - 24px));
  height: min(520px, calc(100dvh - 170px));
  overflow: hidden;
  border: 1px solid #ffffff26;
  border-radius: 12px;
  background: #0a0d12f2;
  box-shadow: 0 30px 90px #000000b3, 0 0 0 1px #00000080;
  cursor: text;
}

.barra-terminal {
  display: flex;
  flex: none;
  align-items: center;
  gap: 12px;
  padding: 8px 10px 8px 14px;
  border-bottom: 1px solid #ffffff1a;
  background: #141821;
}

.puntos {
  display: flex;
  gap: 6px;
}

.puntos i {
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background: #ff5f57;
}

.puntos i:nth-child(2) { background: #febc2e; }
.puntos i:nth-child(3) { background: #28c840; }

.barra-terminal h1 {
  flex: 1;
  overflow: hidden;
  color: #a9b4c2;
  font-size: 0.82rem;
  font-weight: 500;
  text-align: center;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.saltar-terminal {
  min-height: 32px;
  padding: 4px 10px;
  border: 1px solid #ffffff38;
  border-radius: 6px;
  background: transparent;
  color: #e7edf5;
  font: inherit;
  font-size: 0.78rem;
  cursor: pointer;
}

.saltar-terminal:hover,
.saltar-terminal:focus-visible {
  border-color: #fff;
}

.registro {
  flex: 1;
  min-height: 0;
  padding: 16px 18px;
  overflow-y: auto;
  font-size: clamp(0.82rem, 1.6vw, 0.95rem);
  line-height: 1.6;
  white-space: pre-wrap;
  word-break: break-word;
}

.registro p {
  margin: 0;
}

.linea-titulo { color: #fff; font-weight: 700; }
.linea-tenue { color: #7d8896; }
.linea-pista { color: var(--ambar); }
.linea-ok { color: var(--verde); }
.linea-error { color: #ff8a80; }
.linea-orden { color: #fff; }

.registro a {
  color: #8ab4ff;
}

/* El prompt va justo después de la última línea, como en una terminal real. */
.linea-entrada {
  display: flex;
  align-items: center;
  gap: 8px;
  white-space: normal;
}

.prompt {
  flex: none;
  color: var(--verde);
}

.linea-entrada input {
  flex: 1;
  min-width: 0;
  min-height: 28px;
  padding: 0;
  border: 0;
  outline: none;
  background: transparent;
  color: #fff;
  font: inherit;
  caret-color: var(--verde);
}

.linea-entrada:focus-within .prompt {
  text-decoration: underline 2px #7cf2a680;
  text-underline-offset: 5px;
}

.atajos {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: min(820px, calc(100vw - 24px));
}

.atajos-texto {
  flex-basis: 100%;
  margin: 0 0 2px;
  color: #a9b4c2;
  font-size: 0.8rem;
  text-align: center;
}

.atajos button {
  min-height: 40px;
  padding: 6px 14px;
  border: 1px solid #7cf2a640;
  border-radius: 8px;
  background: #0e141c;
  color: var(--verde);
  font: inherit;
  font-size: 0.85rem;
  cursor: pointer;
}

.atajos button:hover,
.atajos button:focus-visible {
  border-color: var(--verde);
  background: #122019;
}

.saltar-terminal:focus-visible,
.atajos button:focus-visible,
.registro a:focus-visible {
  outline: 2px solid var(--verde);
  outline-offset: 3px;
}

@media (max-width: 560px) {
  .prompt {
    font-size: 0.78rem;
  }
}
</style>

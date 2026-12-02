<script setup>
import { onMounted, onUnmounted, ref } from 'vue'

// Partículas ligeras en un único canvas: puntos que derivan en diagonal
// (de arriba a la derecha hacia abajo a la izquierda) y se unen con líneas
// tenues cuando están cerca. Se apartan un poco del puntero.
const lienzo = ref(null)
const COLORES = ['180,170,255', '124,242,166', '255,181,71', '146,205,255']

let contexto = null
let particulas = []
let ancho = 0
let alto = 0
let escala = 1
let marco = 0
let puntero = { x: -9999, y: -9999 }
let movimientoReducido = false

function crearParticulas() {
  const cantidad = Math.round(Math.min(90, Math.max(28, (ancho * alto) / 17000)))
  particulas = Array.from({ length: cantidad }, () => ({
    x: Math.random() * ancho,
    y: Math.random() * alto,
    vx: -(0.08 + Math.random() * 0.22),
    vy: 0.06 + Math.random() * 0.2,
    radio: 0.6 + Math.random() * 1.3,
    color: COLORES[Math.floor(Math.random() * COLORES.length)],
    brillo: 0.35 + Math.random() * 0.55,
  }))
}

function ajustarTamano() {
  const canvas = lienzo.value
  if (!canvas) return
  escala = Math.min(window.devicePixelRatio || 1, 1.5)
  ancho = window.innerWidth
  alto = window.innerHeight
  canvas.width = Math.round(ancho * escala)
  canvas.height = Math.round(alto * escala)
  contexto.setTransform(escala, 0, 0, escala, 0, 0)
  crearParticulas()
  if (movimientoReducido) dibujar()
}

function dibujar() {
  contexto.clearRect(0, 0, ancho, alto)
  const distanciaMax = 118
  const distanciaMax2 = distanciaMax * distanciaMax

  for (let i = 0; i < particulas.length; i++) {
    const a = particulas[i]
    for (let j = i + 1; j < particulas.length; j++) {
      const b = particulas[j]
      const dx = a.x - b.x
      const dy = a.y - b.y
      const d2 = dx * dx + dy * dy
      if (d2 < distanciaMax2) {
        contexto.strokeStyle = `rgba(${a.color},${(1 - d2 / distanciaMax2) * 0.16})`
        contexto.beginPath()
        contexto.moveTo(a.x, a.y)
        contexto.lineTo(b.x, b.y)
        contexto.stroke()
      }
    }
  }

  for (const p of particulas) {
    contexto.fillStyle = `rgba(${p.color},${p.brillo})`
    contexto.beginPath()
    contexto.arc(p.x, p.y, p.radio, 0, Math.PI * 2)
    contexto.fill()
  }
}

function mover() {
  for (const p of particulas) {
    const dx = p.x - puntero.x
    const dy = p.y - puntero.y
    const d2 = dx * dx + dy * dy
    if (d2 < 14400) {
      const fuerza = (1 - d2 / 14400) * 0.9
      const d = Math.sqrt(d2) || 1
      p.x += (dx / d) * fuerza
      p.y += (dy / d) * fuerza
    }
    p.x += p.vx
    p.y += p.vy
    if (p.x < -10) p.x = ancho + 10
    if (p.y > alto + 10) p.y = -10
    if (p.x > ancho + 10) p.x = -10
    if (p.y < -10) p.y = alto + 10
  }
}

function bucle() {
  mover()
  dibujar()
  marco = requestAnimationFrame(bucle)
}

function seguirPuntero(evento) {
  puntero = { x: evento.clientX, y: evento.clientY }
}

function soltarPuntero() {
  puntero = { x: -9999, y: -9999 }
}

onMounted(() => {
  contexto = lienzo.value.getContext('2d')
  contexto.lineWidth = 1
  movimientoReducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ajustarTamano()
  window.addEventListener('resize', ajustarTamano)
  if (!movimientoReducido) {
    window.addEventListener('pointermove', seguirPuntero, { passive: true })
    document.documentElement.addEventListener('pointerleave', soltarPuntero)
    marco = requestAnimationFrame(bucle)
  }
})

onUnmounted(() => {
  cancelAnimationFrame(marco)
  window.removeEventListener('resize', ajustarTamano)
  window.removeEventListener('pointermove', seguirPuntero)
  document.documentElement.removeEventListener('pointerleave', soltarPuntero)
})
</script>

<template>
  <canvas ref="lienzo" class="fondo-particulas" aria-hidden="true"></canvas>
</template>

<style scoped>
.fondo-particulas {
  position: fixed;
  inset: 0;
  z-index: 3;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
</style>

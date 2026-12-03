<script setup>
import { computed } from 'vue'
import '../assets/letras.css'

// Título que entra letra a letra y reacciona al ratón (ola, salto de la
// letra señalada y brillo). Opcionalmente añade chispas alrededor.
// Los lectores de pantalla leen el texto completo; las letras sueltas
// quedan ocultas para ellos.
const props = defineProps({
  texto: { type: String, required: true },
  punto: { type: Boolean, default: false },
  chispas: { type: Boolean, default: false },
})

const palabras = computed(() => {
  let indice = 0
  const lista = props.texto.split(' ').map((palabra) =>
    [...palabra].map((letra) => ({ letra, indice: indice++, punto: false })),
  )
  // El punto va pegado a la última palabra para que nunca quede solo.
  if (props.punto && lista.length) lista[lista.length - 1].push({ letra: '.', indice: indice++, punto: true })
  return lista
})

const COLORES = ['#b4aaff', '#7cf2a6', '#ffb547', '#92cdff']
const listaChispas = Array.from({ length: 14 }, (_, id) => ({
  id,
  estilo: {
    '--x': `${3 + ((id * 41) % 94)}%`,
    '--y': `${8 + ((id * 57) % 84)}%`,
    '--color': COLORES[id % COLORES.length],
    '--tam': `${3 + (id % 3)}px`,
    '--dur': `${3.2 + ((id * 7) % 10) / 4}s`,
    '--retraso': `${-((id * 0.67) % 4)}s`,
    '--deriva': `${(id % 2 ? 1 : -1) * (6 + (id % 5) * 3)}px`,
  },
}))
</script>

<template>
  <span class="letras">
    <span class="letras-oculto">{{ texto }}{{ punto ? '.' : '' }}</span>
    <span aria-hidden="true">
      <template v-for="(palabra, p) in palabras" :key="p">
        <span class="letras-palabra"><span
          v-for="item in palabra"
          :key="item.indice"
          class="letras-letra"
          :class="{ punto: item.punto }"
          :style="{ '--i': item.indice }"
        >{{ item.letra }}</span></span>{{ p < palabras.length - 1 ? ' ' : '' }}
      </template>
    </span>
    <span v-if="chispas" class="letras-chispas" aria-hidden="true">
      <i v-for="chispa in listaChispas" :key="chispa.id" :style="chispa.estilo"></i>
    </span>
  </span>
</template>

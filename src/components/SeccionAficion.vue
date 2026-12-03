<script setup>
import { nextTick, shallowRef } from 'vue'
import TituloLetras from './TituloLetras.vue'

// Apartado de Hobbies: presentación, canales de YouTube y vídeos destacados.
// Los vídeos solo cargan el reproductor de YouTube al pulsar su miniatura.
const base = import.meta.env.BASE_URL

const destacados = [
  {
    id: 'L6bHkovm8cY',
    titulo: 'Lamborghini Huracán EVO on track',
    canal: 'Mamifer',
    descripcion: 'Behind the wheel of the Huracán EVO on a race track. The sound of its engine is one of the stars of the video.',
  },
  {
    id: 'qsdKBssf6xs',
    titulo: 'Ferrari 488 Spyder on track',
    canal: 'Mamifer',
    descripcion: 'The creator drives a Ferrari 488 on track and shares the experience from the driver’s seat.',
  },
  {
    id: 'Kow1Gs3BZKA',
    titulo: 'Puerto Banús in August',
    canal: 'Mamiferspt',
    descripcion: 'A compilation of supercars in Puerto Banús, including a Bugatti Hermès, a McLaren Senna and two Aventador SVJs.',
  },
  {
    id: '65bXxqUs17E',
    titulo: 'Monaco, 8 June 2025',
    canal: 'Mamiferspt',
    descripcion: 'A day of car spotting in Monaco, with cars such as the Bugatti Pur Sport, the Ferrari LaFerrari and the Aston Martin Valkyrie.',
  },
]

const canales = [
  { nombre: '@Mamiferillo', avatar: 'canales/mamiferillo.webp' },
  { nombre: '@Mamiferspt', avatar: 'canales/mamiferspt.webp' },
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
</script>

<template>
  <section id="aficion" class="seccion aficion" aria-labelledby="titulo-aficion">
    <h2 tabindex="-1" id="titulo-aficion" class="titulo-hover"><TituloLetras texto="The world of cars" punto chispas /></h2>
    <p class="descripcion aficion-intro">I love cars for their design, their engineering and the sound of their engines. The Lamborghini Aventador SVJ is one of my favourites for its silhouette, its rear wing and its V12. On my YouTube channels I post car videos, from track experiences to supercar spotting.</p>

    <section aria-labelledby="youtube-canales">
      <h3 id="youtube-canales" class="grupo-titulo">My YouTube channels</h3>
      <ul class="perfiles-youtube">
        <li v-for="canal in canales" :key="canal.nombre">
          <a class="panel perfil-youtube" :href="'https://www.youtube.com/' + canal.nombre" target="_blank" rel="noopener noreferrer">
            <img :src="base + canal.avatar" alt="" width="64" height="64" decoding="async">
            <span>{{ canal.nombre }}</span>
            <span class="salir-canal" aria-hidden="true">↗</span>
          </a>
        </li>
      </ul>
    </section>

    <section aria-labelledby="youtube-videos">
      <h3 id="youtube-videos" class="grupo-titulo">Featured videos</h3>
      <div class="previas-youtube">
        <article v-for="elemento in destacados" :key="elemento.id" class="panel tarjeta-video">
          <div class="marco-video">
            <iframe
              v-if="reproduciendo?.elemento === elemento"
              :src="reproduciendo.url"
              :title="'YouTube player: ' + elemento.titulo"
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              referrerpolicy="strict-origin-when-cross-origin"
              allowfullscreen
            ></iframe>
            <button
              v-else
              type="button"
              class="previa-video"
              :aria-label="'Play ' + elemento.titulo"
              @click="reproducir(elemento, $event)"
            >
              <img :src="'https://i.ytimg.com/vi/' + elemento.id + '/hqdefault.jpg'" alt="" loading="lazy" decoding="async">
              <span class="reproducir-video" aria-hidden="true">▶</span>
            </button>
          </div>
          <div class="detalle-video">
            <h4>{{ elemento.titulo }}</h4>
            <p class="autor-video">{{ elemento.canal }}</p>
            <p class="descripcion">{{ elemento.descripcion }}</p>
          </div>
        </article>
      </div>
    </section>
  </section>
</template>

<style scoped>
.aficion-intro {
  max-width: 70ch;
  margin-bottom: clamp(24px, 4vw, 40px);
}

.grupo-titulo {
  margin-bottom: 12px;
  font-size: 1.15rem;
  letter-spacing: -0.02em;
}

.perfiles-youtube {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: clamp(24px, 4vw, 40px);
  list-style: none;
}

.perfil-youtube {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 44px;
  padding: 10px 16px 10px 10px;
  color: inherit;
  font-weight: 600;
  text-decoration: none;
}

.perfil-youtube img {
  display: block;
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: #241f33;
  object-fit: cover;
}

.salir-canal {
  margin-inline-start: 6px;
  color: #d8d0ff;
}

.previas-youtube {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: clamp(12px, 2vw, 20px);
}

.tarjeta-video {
  min-width: 0;
}

.marco-video {
  position: relative;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  background: #0b0913;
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
  width: 52px;
  height: 52px;
  place-items: center;
  border: 1px solid #ffffff80;
  border-radius: 50%;
  background: #14121de8;
}

.previa-video:hover .reproducir-video,
.previa-video:focus-visible .reproducir-video {
  background: #d8d0ff;
  color: #161124;
}

.previa-video:focus-visible,
.perfil-youtube:focus-visible {
  outline: 2px solid #d8d0ff;
  outline-offset: -3px;
}

.detalle-video {
  padding: clamp(14px, 2vw, 20px);
}

.detalle-video h4 {
  font-size: clamp(0.98rem, 2vw, 1.12rem);
  letter-spacing: -0.02em;
}

.autor-video {
  margin: 2px 0 8px;
  color: #c7baff;
  font-size: 0.82rem;
}

.detalle-video .descripcion {
  font-size: 0.92rem;
  line-height: 1.6;
}

@media (max-width: 700px) {
  .previas-youtube {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>

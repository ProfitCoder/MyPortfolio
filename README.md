# MyPortfolioVue

This template should help get you started developing with Vue 3 in Vite.

## Entrada cinematográfica de «Afición»

Al abrir `#aficion` desde el selector, `src/components/AficionSvj.vue` reproduce un recorrido de unos 10 s (zoom del triángulo → órbita exterior → ventanilla del conductor → pantalla central) y termina en un panel HTML con el contenido del portfolio.

- **Técnica:** escena WebGL con [Three.js](https://threejs.org/) (`src/components/svj/escenaSvj.js`). La cámara sigue puntos de paso interpolados con una spline de Hermite; la pantalla de la consola se proyecta en cada fotograma para colocar encima el panel HTML.
- **Carga:** Three.js y la escena van en un fragmento aparte que solo se descarga al entrar en Afición (`src/components/svj/cargarEscena.js`).
- **Alternativas:** con `prefers-reduced-motion`, sin WebGL o si el fragmento no carga, se muestra el mismo panel sobre un fondo estático. «Saltar animación» abre el panel en cualquier momento.

### Recursos y licencias

| Recurso | Procedencia | Licencia |
| --- | --- | --- |
| Three.js (`three`, npm) | https://github.com/mrdoob/three.js | MIT |
| Garaje (panal de LED, paredes, suelo) y coche de reserva | Geometría procedural escrita en `escenaSvj.js` | Propia del repositorio |
| `public/modelos/aventador-svj.glb` | «Lamborghini Aventador with Interior» de BlackCube (https://sketchfab.com/blackcube4) en Sketchfab: https://sketchfab.com/3d-models/lamborghini-aventador-with-interior-36eb1fa54a0d4be695d4cd90c30f4ff1. Optimizado con `npm run modelo -- <original.glb>` (de 51 MB a 5 MB) | CC‑BY 4.0: hay que citar al autor (esta línea). Si el archivo falta, se usa el coche procedural |
| `public/svj-interior.webp` | Foto del habitáculo aportada por el autor del portfolio; se usa en el último plano | Comprobar los derechos antes de publicar |
| `public/aventador-svj.jpeg` | Ya estaba en el repositorio; fondo del triángulo de Afición | Sin cambios |

El último plano funde la escena 3D con `svj-interior.webp`; las esquinas de su pantalla están en `PANTALLA_FOTO` (`AficionSvj.vue`). Si el GLB tiene el morro o el conductor al revés, se corrige con `AJUSTE_MODELO.giroY` en `escenaSvj.js`.

## Recommended IDE Setup

[VS Code](https://code.visualstudio.com/) + [Vue (Official)](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur).

## Recommended Browser Setup

- Chromium-based browsers (Chrome, Edge, Brave, etc.):
  - [Vue.js devtools](https://chromewebstore.google.com/detail/vuejs-devtools/nhdogjmejiglipccpnnnanhbledajbpd)
  - [Turn on Custom Object Formatter in Chrome DevTools](http://bit.ly/object-formatters)
- Firefox:
  - [Vue.js devtools](https://addons.mozilla.org/en-US/firefox/addon/vue-js-devtools/)
  - [Turn on Custom Object Formatter in Firefox DevTools](https://fxdx.dev/firefox-devtools-custom-object-formatters/)

## Customize configuration

See [Vite Configuration Reference](https://vite.dev/config/).

## Project Setup

```sh
npm install
```

### Compile and Hot-Reload for Development

```sh
npm run dev
```

### Compile and Minify for Production

```sh
npm run build
```

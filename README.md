# MyPortfolio · ProfitCoder

Portfolio personal de Pablo Manuel Fernández Velázquez. Presenta mi perfil de desarrollo web, mis habilidades y mis proyectos, y reúne mi afición por los coches en una experiencia interactiva inspirada en el Lamborghini Aventador SVJ.

[Ver el portfolio](https://profitcoder.github.io/MyPortfolio/) · [Mi perfil en GitHub](https://github.com/ProfitCoder)

## Experiencia web

- **Entrada lunar.** Una secuencia animada da paso al selector de apartados. Se puede saltar en cualquier momento.
- **Perfil y proyectos.** El portfolio reúne mis habilidades, mi perfil de GitHub y el código de mis proyectos.
- **Afición.** Una cámara recorre una escena 3D del Aventador y termina en un panel HTML interactivo inspirado en su consola. La escena se carga al abrir el apartado. El panel también está disponible al saltar la secuencia, con movimiento reducido o si WebGL no está disponible.

## Uso de inteligencia artificial

Utilizo asistentes de IA como apoyo para adaptarme a la forma en que está evolucionando el desarrollo web. Los uso para explorar ideas, prototipar interacciones, revisar código y diagnosticar errores. Las decisiones de diseño, la integración y la revisión del resultado forman parte de mi trabajo en el proyecto. Este portfolio recoge tanto lo que construyo como la forma en que aprendo a trabajar con herramientas actuales.

## Desarrollo

El proyecto usa Vue 3, Vite, Three.js, JavaScript y CSS. Para reproducir el entorno de GitHub Actions, usa Node.js 24.12 o posterior de la rama 24.

```bash
npm ci
npm run dev
```

Para compilar y previsualizar la versión de producción:

```bash
npm run build
npm run preview
```

GitHub Actions instala las dependencias, ejecuta la compilación y publica `dist` en GitHub Pages cuando se actualiza `main`. La base de publicación de Vite es `/MyPortfolio/`.

## Créditos y recursos externos

- [Lamborghini Aventador with Interior](https://sketchfab.com/3d-models/lamborghini-aventador-with-interior-36eb1fa54a0d4be695d4cd90c30f4ff1), de [BlackCube](https://sketchfab.com/blackcube4), bajo [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). La ficha atribuye el interior a UltraMirage y el exterior a SDC PERFORMANCE. El GLB del repositorio se ha optimizado para la web. Si necesitas regenerarlo, ejecuta `npm run modelo -- <original.glb>`.
- [Parking garage [FREE DOWNLOAD]](https://sketchfab.com/3d-models/parking-garage-free-download-5310b7d77b70427d936ec4253fff679c), de [Idmenthal](https://sketchfab.com/idmental.id), bajo [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Se usa como garaje de la escena (`public/modelos/garaje.glb`), con las texturas pasadas a WebP. Para regenerarlo: `npm run modelo -- <original.glb> public/modelos/garaje.glb --sin-simplificar --textura=2048`.
- [Three.js](https://github.com/mrdoob/three.js), bajo licencia MIT.
- Las fotografías y marcas de terceros conservan los derechos de sus titulares. Las fotografías del selector se incluyen como recursos visuales. Su procedencia y derechos de reutilización deben confirmarse antes de volver a publicarlas en otro proyecto.

## Aviso de derechos y reutilización

© 2026 Pablo Manuel Fernández Velázquez (ProfitCoder). Todos los derechos reservados sobre las aportaciones originales del autor al portfolio. El código y los contenidos propios se muestran para consulta. Para reutilizarlos, publicarlos o distribuirlos fuera de los usos permitidos por la ley y por los términos de GitHub, solicita autorización previa por escrito.

Los usos que infrinjan estos derechos podrán denunciarse ante la plataforma correspondiente y, cuando proceda, dar lugar a una reclamación. Los recursos de terceros se rigen por sus propias licencias. Este aviso no modifica los permisos que esas licencias conceden.

// Convierte a WebP las imágenes que carga el portfolio y genera un fondo
// pequeño ya difuminado para el panel de Hobbies (evita el filtro blur en CSS).
// Uso: node scripts/optimizar-imagenes.mjs
import sharp from 'sharp'

const imagenes = ['luna-crater', 'interior-crater', 'svj-portada-panoramica', 'perfil-github']
for (const nombre of imagenes) {
  const info = await sharp(`public/${nombre}.png`).webp({ quality: 82, effort: 6 }).toFile(`public/${nombre}.webp`)
  console.log(`${nombre}.webp`, info.size, 'bytes')
}

const fondo = await sharp('public/svj-portada-panoramica.png')
  .resize({ width: 480 })
  .blur(6)
  .modulate({ brightness: 0.34, saturation: 0.85 })
  .webp({ quality: 70 })
  .toFile('public/svj-portada-fondo.webp')
console.log('svj-portada-fondo.webp', fondo.size, 'bytes')

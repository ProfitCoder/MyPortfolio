// Reduce el GLB del Aventador para la web: simplifica la malla, pasa las
// texturas a WebP y comprime la geometría con meshopt.
// Uso: node scripts/optimizar-modelo.mjs <entrada.glb> [salida.glb] [--sin-simplificar] [--textura=2048] [--ratio=0.3] [--error=0.0008]
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS, EXTMeshoptCompression } from '@gltf-transform/extensions'
import { dedup, prune, weld, simplify, textureCompress, meshopt, resample } from '@gltf-transform/functions'
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer'
import sharp from 'sharp'

const argumentos = process.argv.slice(2)
const opciones = argumentos.filter((a) => a.startsWith('--'))
const [entrada, salida = 'public/modelos/aventador-svj.glb'] = argumentos.filter((a) => !a.startsWith('--'))
const simplificar = !opciones.includes('--sin-simplificar')
const textura = Number(opciones.find((o) => o.startsWith('--textura='))?.split('=')[1]) || 1024
const proporcion = Number(opciones.find((o) => o.startsWith('--ratio='))?.split('=')[1]) || 0.3
const errorMaximo = Number(opciones.find((o) => o.startsWith('--error='))?.split('=')[1]) || 0.0008
if (!entrada) {
  console.error('Uso: node scripts/optimizar-modelo.mjs <entrada.glb> [salida.glb]')
  process.exit(1)
}

await MeshoptEncoder.ready
await MeshoptSimplifier.ready
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder })
const doc = await io.read(entrada)

await doc.transform(
  dedup(),
  prune(),
  weld(),
  ...(simplificar ? [simplify({ simplifier: MeshoptSimplifier, ratio: proporcion, error: errorMaximo })] : []),
  resample(),
  textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [textura, textura], quality: 82 }),
  prune(),
  meshopt({ encoder: MeshoptEncoder, level: 'medium' }),
)
doc.createExtension(EXTMeshoptCompression).setRequired(true)

await io.write(salida, doc)
console.log(`Modelo optimizado en ${salida}`)

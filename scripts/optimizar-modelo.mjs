// Reduce el GLB del Aventador para la web: simplifica la malla, pasa las
// texturas a WebP y comprime la geometría con meshopt.
// Uso: node scripts/optimizar-modelo.mjs <entrada.glb> [salida.glb]
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS, EXTMeshoptCompression } from '@gltf-transform/extensions'
import { dedup, prune, weld, simplify, textureCompress, meshopt, resample } from '@gltf-transform/functions'
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer'
import sharp from 'sharp'

const [entrada, salida = 'public/modelos/aventador-svj.glb'] = process.argv.slice(2)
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
  simplify({ simplifier: MeshoptSimplifier, ratio: 0.3, error: 0.0008 }),
  resample(),
  textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [1024, 1024], quality: 82 }),
  prune(),
  meshopt({ encoder: MeshoptEncoder, level: 'medium' }),
)
doc.createExtension(EXTMeshoptCompression).setRequired(true)

await io.write(salida, doc)
console.log(`Modelo optimizado en ${salida}`)

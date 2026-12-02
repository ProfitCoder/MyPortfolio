// Escena 3D de la entrada de «Afición».
// Todo el coche es geometría procedural (sin modelos ni texturas externas):
// una interpretación estilizada del Lamborghini Aventador SVJ.
// Ejes: +X morro, +Y arriba, +Z lado del acompañante. El conductor va en -Z.
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'

// Descarga el GLB del SVJ. Si no existe o no se puede leer, devuelve null
// y la escena usa el coche procedural.
export async function cargarModelo(url, { alProgreso, senal } = {}) {
  try {
    const cargador = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
    const respuesta = await fetch(url, { signal: senal })
    const tipo = respuesta.headers.get('content-type') ?? ''
    if (!respuesta.ok || tipo.includes('text/html')) return null
    const total = Number(respuesta.headers.get('content-length')) || 0
    const lector = respuesta.body.getReader()
    const trozos = []
    let recibido = 0
    for (;;) {
      const { done, value } = await lector.read()
      if (done) break
      trozos.push(value)
      recibido += value.length
      if (total) alProgreso?.(recibido / total)
    }
    const datos = await new Blob(trozos).arrayBuffer()
    const gltf = await cargador.parseAsync(datos, url.slice(0, url.lastIndexOf('/') + 1))
    return gltf.scene
  } catch (error) {
    if (error?.name === 'AbortError') throw error
    console.warn('Sin modelo GLB del SVJ; se usa el coche procedural.', error)
    return null
  }
}

export const DURACION = 10
// El zoom del triángulo ocupa los primeros 0,64 s; la escena empieza ahí.
const INICIO = 0.64
const MORADO_CARROCERIA = 0x7929bd
const PLATA_LLANTAS = 0xc5cbd4
const RAFAGAS_ESCAPE = [0.94, 1.52, 2.06, 5.38]
// Ángulo de visión del plano final, frente a la pantalla central.
const FOV_FINAL = 45
// Ojos del conductor sentado (medido sobre el GLB: respaldo en x≈-0,24, z≈-0,4).
const ASIENTO = new THREE.Vector3(-0.08, 0.95, -0.38)
// Puerta de tijera: sube girando sobre su bisagra delantera entre `inicio` y `fin`.
const PUERTA = { inicio: 3.45, fin: 4.9, angulo: 68 }

const rad = THREE.MathUtils.degToRad
const mezclar = THREE.MathUtils.lerp
const suave = (x, a, b) => THREE.MathUtils.smoothstep(x, a, b)

// Consola central: losa inclinada entre el túnel y el salpicadero.
const EJE_R = new THREE.Vector3(0, 0, 1)
const EJE_U = new THREE.Vector3(0.35, 0.3, 0).normalize()
const EJE_N = new THREE.Vector3().crossVectors(EJE_R, EJE_U)
const CENTRO_LOSA = new THREE.Vector3(0.425, 0.65, 0)
const PANTALLA_U = 0.05
const PANTALLA_N = 0.027
const CENTRO_PANTALLA = CENTRO_LOSA.clone()
  .addScaledVector(EJE_U, PANTALLA_U)
  .addScaledVector(EJE_N, PANTALLA_N)

// Secciones de la carrocería: x, semiancho, bajo, cintura lateral,
// semiancho del hombro, altura del hombro, semiancho y altura de la cubierta, centro.
const ESTACIONES = [
  [2.47, 0.62, 0.17, 0.27, 0.58, 0.33, 0.46, 0.36, 0.37],
  [2.15, 0.95, 0.12, 0.36, 0.92, 0.47, 0.68, 0.5, 0.5],
  [1.45, 1.015, 0.12, 0.6, 0.995, 0.74, 0.7, 0.7, 0.66],
  [0.95, 1.0, 0.12, 0.52, 0.96, 0.8, 0.88, 0.8, 0.78],
  [0.2, 1.0, 0.12, 0.52, 0.955, 0.82, 0.88, 0.82, 0.82],
  [-0.55, 1.01, 0.12, 0.54, 0.96, 0.86, 0.63, 1.1, 1.105],
  [-1.25, 1.05, 0.13, 0.62, 1.03, 0.88, 0.62, 0.985, 1.0],
  [-2.1, 1.03, 0.2, 0.56, 1.0, 0.86, 0.72, 0.885, 0.89],
  [-2.47, 0.97, 0.32, 0.56, 0.94, 0.82, 0.74, 0.84, 0.845],
]

function perfil(x) {
  for (let i = 0; i < ESTACIONES.length - 1; i++) {
    const a = ESTACIONES[i]
    const b = ESTACIONES[i + 1]
    if (x <= a[0] && x >= b[0]) {
      const k = (a[0] - x) / (a[0] - b[0])
      return a.map((valor, j) => mezclar(valor, b[j], k))
    }
  }
  return x > 0 ? ESTACIONES[0] : ESTACIONES[ESTACIONES.length - 1]
}

function medioAnillo([x, w, yb, ym, ws, yh, wt, yt, yc], l) {
  return [
    [x, yb, 0],
    [x, yb, 0.8 * w * l],
    [x, yb + 0.1, w * l],
    [x, ym, w * l],
    [x, yh, ws * l],
    [x, yt, wt * l],
    [x, yc, 0],
  ]
}

const anilloCerrado = (e) => [...medioAnillo(e, 1), ...medioAnillo(e, -1).slice(1, -1).reverse()]
const anilloCabina = (e) => [...medioAnillo(e, -1).slice(0, 5).reverse(), ...medioAnillo(e, 1).slice(1, 5)]

function anilloForro([x, w, , ym, ws, yh]) {
  const suelo = 0.15
  return [
    [x, yh, -ws],
    [x, yh, -(ws - 0.06)],
    [x, ym, -(w - 0.07)],
    [x, suelo, -(w - 0.07)],
    [x, suelo, w - 0.07],
    [x, ym, w - 0.07],
    [x, yh, ws - 0.06],
    [x, yh, ws],
  ]
}

function geometria(posiciones) {
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(posiciones, 3))
  g.computeVertexNormals()
  return g
}

function superficie(anillos, cerrado = false) {
  const p = []
  const n = anillos[0].length
  const tramos = cerrado ? n : n - 1
  for (let i = 0; i < anillos.length - 1; i++) {
    const a = anillos[i]
    const b = anillos[i + 1]
    for (let j = 0; j < tramos; j++) {
      const k = (j + 1) % n
      p.push(...a[j], ...a[k], ...b[k], ...a[j], ...b[k], ...b[j])
    }
  }
  return geometria(p)
}

function tapa(anillo) {
  const c = [0, 0, 0]
  for (const v of anillo) for (let i = 0; i < 3; i++) c[i] += v[i] / anillo.length
  const p = []
  for (let j = 0; j < anillo.length; j++) p.push(...c, ...anillo[j], ...anillo[(j + 1) % anillo.length])
  return geometria(p)
}

function lienzo2d(ancho, alto, dibujar) {
  const c = document.createElement('canvas')
  c.width = ancho
  c.height = alto
  dibujar(c.getContext('2d'), ancho, alto)
  return c
}

function texturaHalo() {
  const c = lienzo2d(128, 128, (ctx) => {
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, 'rgba(255,255,255,1)')
    g.addColorStop(0.25, 'rgba(255,255,255,0.55)')
    g.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 128, 128)
  })
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

function texturaSombra() {
  const c = lienzo2d(256, 128, (ctx) => {
    ctx.translate(128, 64)
    ctx.scale(2, 1)
    const g = ctx.createRadialGradient(0, 0, 8, 0, 0, 62)
    g.addColorStop(0, 'rgba(0,0,0,0.95)')
    g.addColorStop(0.6, 'rgba(0,0,0,0.75)')
    g.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = g
    ctx.fillRect(-64, -64, 128, 128)
  })
  return new THREE.CanvasTexture(c)
}

// Pantalla de arranque de la consola (como en la foto): negro con línea de pulso ámbar.
function dibujarPantalla(ctx, W, H) {
  ctx.fillStyle = '#050505'
  ctx.fillRect(0, 0, W, H)
  ctx.strokeStyle = '#ffae3a'
  ctx.lineWidth = H * 0.012
  ctx.shadowColor = '#ff9d1f'
  ctx.shadowBlur = H * 0.03
  ctx.beginPath()
  const pulso = [[0, 0.55], [0.18, 0.55], [0.22, 0.35], [0.26, 0.7], [0.3, 0.55], [0.62, 0.55], [0.66, 0.3], [0.7, 0.78], [0.74, 0.55], [1, 0.55]]
  pulso.forEach(([x, y], i) => (i ? ctx.lineTo(x * W, y * H) : ctx.moveTo(x * W, y * H)))
  ctx.stroke()
  ctx.shadowBlur = 0
  ctx.fillStyle = '#ffcf8a'
  ctx.font = `600 ${H * 0.07}px system-ui, sans-serif`
  ctx.textAlign = 'center'
  ctx.fillText('AVENTADOR SVJ', W * 0.46, H * 0.66)
}

// Garaje de detallado: sala de hormigón con un techo de tubos LED en panal.
// Devuelve el grupo y los tubos (se reutilizan para el mapa de reflejos).
const GARAJE = { ancho: 30, fondo: 26, alto: 4.6 }

function tubosHexagonales(material) {
  const r = 0.95
  const lado = r
  const centros = []
  for (let fila = -3; fila <= 3; fila++) {
    for (let col = -4; col <= 4; col++) {
      const x = col * 1.5 * r
      const z = fila * Math.sqrt(3) * r + (col % 2 ? (Math.sqrt(3) / 2) * r : 0)
      if (Math.abs(x) < 5.6 && Math.abs(z) < 3.6) centros.push([x, z])
    }
  }
  const aristas = new Map()
  for (const [cx, cz] of centros) {
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3
      const b = ((i + 1) * Math.PI) / 3
      const p = [cx + Math.cos(a) * r, cz + Math.sin(a) * r]
      const q = [cx + Math.cos(b) * r, cz + Math.sin(b) * r]
      const clave = [p, q].map(([x, z]) => `${x.toFixed(2)},${z.toFixed(2)}`).sort().join('|')
      aristas.set(clave, [p, q])
    }
  }
  const tubos = new THREE.InstancedMesh(new THREE.BoxGeometry(lado * 0.9, 0.045, 0.06), material, aristas.size)
  const m = new THREE.Matrix4()
  const q = new THREE.Quaternion()
  const s = new THREE.Vector3(1, 1, 1)
  const v = new THREE.Vector3()
  let i = 0
  for (const [[x1, z1], [x2, z2]] of aristas.values()) {
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), -Math.atan2(z2 - z1, x2 - x1))
    v.set((x1 + x2) / 2, GARAJE.alto - 0.05, (z1 + z2) / 2)
    tubos.setMatrixAt(i++, m.compose(v, q, s))
  }
  return tubos
}

function rotulo() {
  const c = lienzo2d(1024, 256, (ctx, W, H) => {
    ctx.clearRect(0, 0, W, H)
    ctx.font = '800 150px system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.shadowColor = '#ffb547'
    ctx.shadowBlur = 28
    ctx.fillStyle = '#ffd9a0'
    ctx.fillText('ProfitCoder', W / 2, H / 2)
  })
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

function crearGaraje() {
  const { ancho, fondo, alto } = GARAJE
  const grupo = new THREE.Group()
  const pared = new THREE.MeshBasicMaterial({ color: 0x373943 })
  const zocalo = new THREE.MeshBasicMaterial({ color: 0x171820 })
  const luz = new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 4, 4.2), toneMapped: false })
  const techo = new THREE.Mesh(new THREE.PlaneGeometry(ancho, fondo), new THREE.MeshBasicMaterial({ color: 0x202129 }))
  techo.rotation.x = Math.PI / 2
  techo.position.y = alto
  grupo.add(techo)
  for (const [w, x, z, ry] of [[ancho, 0, -fondo / 2, 0], [ancho, 0, fondo / 2, Math.PI], [fondo, -ancho / 2, 0, Math.PI / 2], [fondo, ancho / 2, 0, -Math.PI / 2]]) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, alto), pared)
    p.position.set(x, alto / 2, z)
    p.rotation.y = ry
    grupo.add(p)
    const b = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.5), zocalo)
    b.position.set(x, 0.25, z)
    b.rotation.y = ry
    b.translateZ(0.01)
    grupo.add(b)
    // Tiras verticales de luz en las paredes
    for (let k = -2; k <= 2; k++) {
      const tira = new THREE.Mesh(new THREE.PlaneGeometry(0.08, alto - 1.2), luz)
      tira.position.set(x, alto / 2 + 0.2, z)
      tira.rotation.y = ry
      tira.translateX((k * w) / 5.5)
      tira.translateZ(0.02)
      grupo.add(tira)
    }
  }
  const panal = tubosHexagonales(luz)
  grupo.add(panal)
  const cartel = new THREE.Mesh(
    new THREE.PlaneGeometry(4, 1),
    new THREE.MeshBasicMaterial({ map: rotulo(), transparent: true, toneMapped: false, depthWrite: false }),
  )
  cartel.position.set(0, 2.6, fondo / 2 - 0.03)
  cartel.rotation.y = Math.PI
  grupo.add(cartel)
  return grupo
}

// Ajusta un modelo GLB al tamaño real del SVJ (4,943 × 2,098 × 1,136 m),
// apoyado en el suelo, con el morro hacia +X y el conductor en -Z.
export const AJUSTE_MODELO = { giroY: 0, largo: 4.943 }

function prepararModelo(raiz, envMap) {
  raiz.rotation.y = AJUSTE_MODELO.giroY
  raiz.updateMatrixWorld(true)
  let caja = new THREE.Box3().setFromObject(raiz)
  const tam = caja.getSize(new THREE.Vector3())
  if (tam.z > tam.x) {
    raiz.rotation.y += Math.PI / 2
    raiz.updateMatrixWorld(true)
    caja = new THREE.Box3().setFromObject(raiz)
    caja.getSize(tam)
  }
  const escala = AJUSTE_MODELO.largo / tam.x
  raiz.scale.multiplyScalar(escala)
  raiz.updateMatrixWorld(true)
  caja = new THREE.Box3().setFromObject(raiz)
  const centro = caja.getCenter(new THREE.Vector3())
  raiz.position.x -= centro.x
  raiz.position.z -= centro.z
  raiz.position.y -= caja.min.y
  raiz.updateMatrixWorld(true)

  const mitad = (caja.max.z - caja.min.z) / 2
  raiz.traverse((o) => {
    if (!o.isMesh) return
    const materiales = Array.isArray(o.material) ? o.material : [o.material]
    for (const m of materiales) {
      const nombre = `${m.name} ${o.name}`.toLowerCase()
      m.envMap ??= envMap
      if (/^(Hubcap|Wheel_Screw)$/i.test(m.name)) {
        m.color.setHex(PLATA_LLANTAS)
        m.metalness = 0.85
        m.roughness = 0.28
      }
      if (/^(Interior|Logo_on_Seats|Sticker)$/i.test(m.name) && m.map) {
        m.onBeforeCompile = (shader) => {
          shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', `
            #include <map_fragment>
            vec3 colorCabina = diffuseColor.rgb;
            float excesoRojo = colorCabina.r - max(colorCabina.g, colorCabina.b) * 1.45;
            float detalleRojo = smoothstep(0.04, 0.20, excesoRojo);
            float blancoCabina = clamp(0.38 + colorCabina.r * 0.65, 0.0, 0.93);
            diffuseColor.rgb = mix(colorCabina, vec3(blancoCabina), detalleRojo);
          `)
        }
      }
      // La transmisión real obliga a un pase de render extra: basta con transparencia.
      if ('transmission' in m) m.transmission = 0
      if ('clearcoat' in m) m.clearcoat = 0
      if (/glass|window|cristal|vidrio|windshield/.test(nombre) || (m.transparent && m.opacity < 0.9)) {
        m.transparent = true
        m.opacity = Math.min(m.opacity ?? 1, 0.28)
        m.depthWrite = false
        // Ventanillas de las puertas bajadas: la cámara entra por la del conductor.
        const c = new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3())
        const lateral = c.z < -mitad * 0.55 && c.y > 0.7 && c.y < 1.15 && Math.abs(c.x) < 1.1
        if (lateral || /door.?window/.test(o.name.toLowerCase()) || /door.?window/.test((o.parent?.name ?? '').toLowerCase())) o.visible = false
      }
      if (/^(body|body_\d+|carpaint|paint)$/i.test(m.name)) m.color?.setHex(MORADO_CARROCERIA)
    }
  })
  return raiz
}

// En el GLB las dos puertas exteriores comparten malla. Se separan los
// triángulos del lado del conductor (z < 0) y, junto con el panel interior
// izquierdo, se cuelgan de una bisagra delantera para poder levantarlos.
function separarPuertaConductor(raiz) {
  raiz.updateMatrixWorld(true)
  const exteriores = []
  const interiores = []
  raiz.traverse((o) => {
    if (!o.isMesh || !o.visible) return
    const padre = (o.parent?.name ?? '').toLowerCase()
    if (/^door$/.test(padre)) exteriores.push(o)
    else if (/inner.?door.?left/.test(padre)) interiores.push(o)
  })
  if (!exteriores.length) return null

  const piezas = [...interiores]
  const v = new THREE.Vector3()
  for (const malla of exteriores) {
    const geo = malla.geometry
    const posiciones = geo.attributes.position
    const indices = geo.index ? Array.from(geo.index.array) : Array.from({ length: posiciones.count }, (_, i) => i)
    const z = new Float32Array(posiciones.count)
    for (let i = 0; i < posiciones.count; i++) z[i] = v.fromBufferAttribute(posiciones, i).applyMatrix4(malla.matrixWorld).z
    const izquierda = []
    const derecha = []
    for (let i = 0; i < indices.length; i += 3) {
      const destino = z[indices[i]] + z[indices[i + 1]] + z[indices[i + 2]] < 0 ? izquierda : derecha
      destino.push(indices[i], indices[i + 1], indices[i + 2])
    }
    if (!izquierda.length) continue
    const resto = geo.clone()
    resto.setIndex(derecha)
    const parte = geo.clone()
    parte.setIndex(izquierda)
    malla.geometry = resto
    geo.dispose()
    const copia = new THREE.Mesh(parte, malla.material)
    copia.name = `${malla.name}_conductor`
    malla.parent.add(copia)
    copia.matrix.copy(malla.matrix)
    copia.matrix.decompose(copia.position, copia.quaternion, copia.scale)
    copia.updateMatrixWorld(true)
    piezas.push(copia)
  }

  const caja = new THREE.Box3()
  for (const p of piezas) caja.expandByObject(p)
  const pivote = new THREE.Group()
  pivote.name = 'Bisagra_puerta_conductor'
  // Bisagra en el borde delantero de la puerta, a media altura baja.
  // Cuelga de la escena (coordenadas del mundo): así gira sobre el eje Z real del coche.
  pivote.position.set(caja.max.x - 0.04, caja.min.y + (caja.max.y - caja.min.y) * 0.42, (caja.min.z + caja.max.z) / 2)
  ;(raiz.parent ?? raiz).add(pivote)
  pivote.updateMatrixWorld(true)
  for (const p of piezas) pivote.attach(p)
  return pivote
}

// Localiza la pantalla central del GLB (material «Display», cerca del eje del
// coche) y ajusta un rectángulo a sus vértices: centro, ejes y tamaño.
function medirPantallaModelo(raiz) {
  raiz.updateMatrixWorld(true)
  const puntos = []
  const v = new THREE.Vector3()
  raiz.traverse((o) => {
    if (!o.isMesh) return
    const materiales = Array.isArray(o.material) ? o.material : [o.material]
    if (!materiales.some((m) => /display/i.test(m.name)) && !/display/i.test(o.name)) return
    const pos = o.geometry.attributes.position
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld)
      // El material incluye también el cuadro de instrumentos: solo la parte central.
      if (Math.abs(v.z) < 0.16) puntos.push(v.clone())
    }
  })
  if (puntos.length < 4) return null

  const media = puntos.reduce((s, p) => s.add(p), new THREE.Vector3()).divideScalar(puntos.length)
  let sxx = 0
  let sxy = 0
  let syy = 0
  for (const p of puntos) {
    const dx = p.x - media.x
    const dy = p.y - media.y
    sxx += dx * dx
    sxy += dx * dy
    syy += dy * dy
  }
  const angulo = 0.5 * Math.atan2(2 * sxy, sxx - syy)
  const U = new THREE.Vector3(Math.cos(angulo), Math.sin(angulo), 0)
  if (U.y < 0) U.negate()
  const N = new THREE.Vector3(-U.y, U.x, 0)
  if (N.x > 0) N.negate()
  const R = new THREE.Vector3().crossVectors(N.clone().negate(), U)

  let u0 = Infinity
  let u1 = -Infinity
  let z0 = Infinity
  let z1 = -Infinity
  let n1 = -Infinity
  for (const p of puntos) {
    const d = p.clone().sub(media)
    u0 = Math.min(u0, d.dot(U))
    u1 = Math.max(u1, d.dot(U))
    z0 = Math.min(z0, p.z)
    z1 = Math.max(z1, p.z)
    n1 = Math.max(n1, d.dot(N))
  }
  const centro = media.clone()
    .addScaledVector(U, (u0 + u1) / 2)
    .setZ((z0 + z1) / 2)
    .addScaledVector(N, n1 + 0.002)
  return { centro, R, U, N, ancho: z1 - z0, alto: u1 - u0 }
}

export function crearEscena({ lienzo, modelo = null, medirPanel, alFotograma, alTerminar, alFallo }) {
  const renderer = new THREE.WebGLRenderer({ canvas: lienzo, alpha: false, antialias: false, powerPreference: 'high-performance' })
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.15
  renderer.setClearColor(0x111114)

  const escena = new THREE.Scene()
  const camara = new THREE.PerspectiveCamera(40, 1, 0.2, 80)

  // Escenario ligero sin pilares en la trayectoria de cámara.
  const garaje = crearGaraje()

  // Mapa de reflejos con el mismo garaje, para que la pintura refleje sus luces.
  const sala = new THREE.Scene()
  sala.background = new THREE.Color(0x0c0c10)
  sala.add(garaje)
  const pmrem = new THREE.PMREMGenerator(renderer)
  const entorno = pmrem.fromScene(sala, 0, 0.1, 60, { size: 32 })
  pmrem.dispose()

  escena.add(garaje)
  escena.environment = entorno.texture
  escena.environmentIntensity = 0.9

  escena.add(new THREE.HemisphereLight(0xeef1ff, 0x4a4a52, 1.7))
  const principal = new THREE.DirectionalLight(0xffffff, 1.8)
  principal.position.set(-3, 8, -4)
  escena.add(principal)
  // Materiales
  const doble = THREE.DoubleSide
  const pintura = new THREE.MeshPhysicalMaterial({
    color: MORADO_CARROCERIA, metalness: 0.65, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.2, side: doble,
  })
  const negro = new THREE.MeshStandardMaterial({ color: 0x09090c, metalness: 0.45, roughness: 0.42, side: doble })
  const mate = new THREE.MeshBasicMaterial({ color: 0x020203, side: doble })
  const goma = new THREE.MeshStandardMaterial({ color: 0x060607, roughness: 0.92 })
  const llanta = new THREE.MeshStandardMaterial({ color: PLATA_LLANTAS, metalness: 0.9, roughness: 0.32 })
  const interior = new THREE.MeshStandardMaterial({ color: 0x1c1b24, roughness: 0.82, metalness: 0.05, side: doble })
  const interiorClaro = new THREE.MeshStandardMaterial({ color: 0x2a2836, roughness: 0.7, metalness: 0.1 })
  const acento = new THREE.MeshBasicMaterial({ color: 0xb4aaff })
  const rojo = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 0.1, 0.06), toneMapped: false })
  const blancoBoton = new THREE.MeshStandardMaterial({ color: 0xf1f1f1, roughness: 0.4 })
  const faro = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.6, 2), toneMapped: false })
  const cristal = new THREE.MeshStandardMaterial({
    color: 0x0a0c16, metalness: 0.9, roughness: 0.06, transparent: true, opacity: 0.5, depthWrite: false, side: doble,
  })

  const coche = new THREE.Group()
  escena.add(coche)
  const malla = (geo, mat, padre = coche) => {
    const m = new THREE.Mesh(geo, mat)
    padre.add(m)
    return m
  }
  const caja = (sx, sy, sz, x, y, z, mat, padre = coche) => {
    const m = malla(new THREE.BoxGeometry(sx, sy, sz), mat, padre)
    m.position.set(x, y, z)
    return m
  }
  const ejeX = new THREE.Vector3(1, 0, 0)
  const viga = (a, b, grosor, mat, padre = coche, fondo = grosor) => {
    const p = new THREE.Vector3(...a)
    const q = new THREE.Vector3(...b)
    const m = malla(new THREE.BoxGeometry(p.distanceTo(q), grosor, fondo), mat, padre)
    m.position.copy(p).add(q).multiplyScalar(0.5)
    m.quaternion.setFromUnitVectors(ejeX, q.sub(p).normalize())
    return m
  }

  // Carrocería
  const morro = ESTACIONES.slice(0, 4)
  const habitaculo = ESTACIONES.slice(3, 6)
  const zaga = ESTACIONES.slice(5)
  malla(superficie(morro.map(anilloCerrado), true), pintura)
  malla(superficie(habitaculo.map(anilloCabina)), pintura)
  malla(superficie(zaga.map(anilloCerrado), true), pintura)
  malla(tapa(anilloCerrado(ESTACIONES[0])), negro)
  malla(tapa(anilloCerrado(ESTACIONES[8])), mate)
  malla(tapa(anilloCerrado(ESTACIONES[3])), interior)
  malla(tapa(anilloCerrado(ESTACIONES[5])), interior)
  malla(superficie(habitaculo.map(anilloForro)), interior)

  // Techo, montantes y cristales
  const A = (l) => [0.95, 0.8, 0.93 * l]
  const B = (l) => [0.15, 1.115, 0.61 * l]
  const C = (l) => [-0.55, 1.1, 0.63 * l]
  const D = (l) => [-0.55, 0.86, 0.96 * l]
  const techo = (dy) => [
    [[0.15, 1.115 + dy, -0.61], [0.15, 1.125 + dy, 0], [0.15, 1.115 + dy, 0.61]],
    [[-0.2, 1.13 + dy, -0.63], [-0.2, 1.14 + dy, 0], [-0.2, 1.13 + dy, 0.63]],
    [[-0.55, 1.1 + dy, -0.63], [-0.55, 1.105 + dy, 0], [-0.55, 1.1 + dy, 0.63]],
  ]
  malla(superficie(techo(0)), pintura)
  malla(superficie(techo(-0.014)), interior)
  malla(superficie([[[0.95, 0.8, -0.88], [0.95, 0.8, 0.88]], [[0.15, 1.115, -0.6], [0.15, 1.115, 0.6]]]), cristal)
  malla(superficie([[A(1), D(1)], [B(1), C(1)]]), cristal)
  for (const l of [-1, 1]) {
    viga(A(l), B(l), 0.05, negro)
    viga(B(l), C(l), 0.045, negro)
    viga(C(l), D(l), 0.06, negro)
    // Retrovisor
    caja(0.13, 0.07, 0.2, 0.74, 0.9, 1.08 * l, pintura)
    viga([0.78, 0.84, 0.95 * l], [0.74, 0.89, 1.02 * l], 0.03, negro)
    // Faldón lateral y toma de aire tras la puerta
    caja(2.1, 0.07, 0.05, 0.1, 0.16, 1.0 * l, negro)
    const p1 = perfil(-0.62)
    const p2 = perfil(-1.15)
    const s = 0.005
    malla(geometria([
      -0.62, p1[3] + 0.03, (p1[1] + s) * l, -0.62, p1[5] - 0.03, (p1[4] + s) * l, -1.15, p2[3] + 0.12, (p2[1] + s) * l,
    ]), mate)
    // Faros delanteros
    viga([2.24, 0.44, 0.56 * l], [2.02, 0.53, 0.86 * l], 0.028, faro, coche, 0.05)
    viga([2.14, 0.5, 0.7 * l], [1.98, 0.585, 0.78 * l], 0.02, faro, coche, 0.04)
    // Pilotos traseros en «Y»
    viga([-2.485, 0.73, 0.4 * l], [-2.485, 0.73, 0.76 * l], 0.028, rojo)
    viga([-2.485, 0.73, 0.76 * l], [-2.485, 0.79, 0.9 * l], 0.028, rojo)
    viga([-2.485, 0.73, 0.76 * l], [-2.485, 0.67, 0.9 * l], 0.028, rojo)
    // Soportes y derivas del alerón
    viga([-2.02, 0.875, 0.34 * l], [-2.27, 1.085, 0.5 * l], 0.05, negro, coche, 0.09)
    caja(0.4, 0.12, 0.02, -2.29, 1.1, 0.91 * l, negro)
    // Escapes altos centrales
    const escape = malla(new THREE.CylinderGeometry(0.062, 0.062, 0.14, 20, 1, true), llanta)
    escape.rotation.z = Math.PI / 2
    escape.position.set(-2.5, 0.6, 0.115 * l)
    const fondoEscape = malla(new THREE.CircleGeometry(0.06, 20), mate)
    fondoEscape.rotation.y = -Math.PI / 2
    fondoEscape.position.set(-2.46, 0.6, 0.115 * l)
  }
  // Alerón, splitter, difusor y lamas del motor
  const ala = caja(0.36, 0.028, 1.82, -2.29, 1.105, 0, negro)
  ala.rotation.z = rad(-7)
  caja(0.3, 0.02, 1.7, 2.36, 0.13, 0, negro)
  for (let i = -3; i <= 3; i++) caja(0.34, 0.2, 0.014, -2.36, 0.24, i * 0.17, negro)
  for (let x = -0.78; x > -1.95; x -= 0.19) caja(0.11, 0.016, 0.86, x, perfil(x)[8] + 0.012, 0, negro)

  // Ruedas
  const rueda = (x, r, ancho, l) => {
    const g = new THREE.Group()
    g.position.set(x, r, (perfil(x)[1] + 0.025 - ancho / 2) * l)
    if (l < 0) g.rotation.y = Math.PI
    const neumatico = malla(new THREE.CylinderGeometry(r, r, ancho, 30), goma, g)
    neumatico.rotation.x = Math.PI / 2
    const paso = malla(new THREE.CircleGeometry(r + 0.045, 30), mate, g)
    paso.position.z = ancho / 2 - 0.021
    const disco = malla(new THREE.CylinderGeometry(r * 0.7, r * 0.7, 0.012, 24), negro, g)
    disco.rotation.x = Math.PI / 2
    disco.position.z = ancho / 2
    for (let i = 0; i < 5; i++) {
      const radio = new THREE.Group()
      radio.rotation.z = (i / 5) * Math.PI * 2
      radio.position.z = ancho / 2 + 0.012
      caja(r * 0.66, 0.05, 0.018, r * 0.35, 0, 0, llanta, radio)
      g.add(radio)
    }
    const buje = malla(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 12), llanta, g)
    buje.rotation.x = Math.PI / 2
    buje.position.z = ancho / 2 + 0.02
    coche.add(g)
  }
  for (const l of [-1, 1]) {
    rueda(1.45, 0.34, 0.26, l)
    rueda(-1.25, 0.36, 0.34, l)
  }

  // Habitáculo
  caja(0.4, 0.38, 1.84, 0.75, 0.61, 0, interior)
  caja(1.1, 0.36, 0.3, 0, 0.32, 0, interior)
  caja(0.012, 0.012, 0.66, 0.546, 0.74, -0.56, acento)
  caja(0.012, 0.012, 0.66, 0.546, 0.74, 0.56, acento)
  const anchoLosa = 0.4
  const cuna = (z) => [[0.25, 0.5, z], [0.6, 0.8, z], [0.6, 0.5, z]]
  malla(superficie([cuna(-anchoLosa / 2), cuna(anchoLosa / 2)], true), interior)
  malla(tapa(cuna(-anchoLosa / 2)), interior)
  malla(tapa(cuna(anchoLosa / 2)), interior)
  // Visera de instrumentos y volante
  caja(0.14, 0.13, 0.36, 0.56, 0.8, -0.4, interior)
  const cuadro = malla(new THREE.PlaneGeometry(0.24, 0.075), new THREE.MeshBasicMaterial({ color: 0x5a4fb0 }))
  cuadro.rotation.y = -Math.PI / 2
  cuadro.position.set(0.488, 0.8, -0.4)
  const volante = new THREE.Group()
  volante.position.set(0.39, 0.7, -0.4)
  volante.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(-Math.cos(rad(22)), Math.sin(rad(22)), 0))
  malla(new THREE.TorusGeometry(0.165, 0.019, 10, 36), interiorClaro, volante)
  caja(0.31, 0.035, 0.016, 0, 0, 0, interiorClaro, volante)
  caja(0.035, 0.15, 0.016, 0, -0.08, 0, interiorClaro, volante)
  const centroVolante = malla(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 16), negro, volante)
  centroVolante.rotation.x = Math.PI / 2
  coche.add(volante)
  viga([0.39, 0.7, -0.4], [0.6, 0.615, -0.4], 0.05, interior)
  for (const l of [-1, 1]) {
    // Asientos
    caja(0.5, 0.12, 0.46, -0.2, 0.28, 0.42 * l, interior)
    const respaldo = caja(0.12, 0.74, 0.44, -0.44, 0.66, 0.42 * l, interior)
    respaldo.rotation.z = 0.2
    const franja = caja(0.124, 0.6, 0.05, -0.44, 0.66, 0.42 * l, interiorClaro)
    franja.rotation.z = 0.2
    // Luz ambiente de las puertas
    caja(1.15, 0.008, 0.006, 0.2, 0.62, 0.925 * l, acento)
  }

  // Consola: losa, bisel, pantalla y mandos
  const consola = new THREE.Group()
  consola.matrixAutoUpdate = false
  consola.matrix.makeBasis(EJE_R, EJE_U, EJE_N).setPosition(CENTRO_LOSA)
  coche.add(consola)
  caja(anchoLosa, 0.46, 0.03, 0, 0, 0, negro, consola)
  const bisel = caja(1, 1, 0.012, 0, PANTALLA_U, 0.02, mate, consola)
  const lienzoPantalla = lienzo2d(800, 500, dibujarPantalla)
  const texturaPantalla = new THREE.CanvasTexture(lienzoPantalla)
  texturaPantalla.colorSpace = THREE.SRGBColorSpace
  texturaPantalla.anisotropy = 4
  const pantalla = malla(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: texturaPantalla, toneMapped: false }), consola)
  pantalla.position.set(0, PANTALLA_U, PANTALLA_N)
  pantalla.scale.set(0.3, 0.19, 1)
  bisel.scale.set(0.33, 0.22, 1)
  caja(0.04, 0.036, 0.022, 0, -0.13, 0.024, blancoBoton, consola)
  for (let i = -2; i <= 2; i++) caja(0.022, 0.03, 0.014, i * 0.05, -0.19, 0.02, llanta, consola)

  // Suelo de resina pulida
  const suelo = malla(
    new THREE.PlaneGeometry(GARAJE.ancho, GARAJE.fondo),
    new THREE.MeshBasicMaterial({ color: 0x30313a }),
    escena,
  )
  suelo.rotation.x = -Math.PI / 2
  const sombra = malla(
    new THREE.PlaneGeometry(6.6, 3.4),
    new THREE.MeshBasicMaterial({ map: texturaSombra(), transparent: true, depthWrite: false }),
    escena,
  )
  sombra.rotation.x = -Math.PI / 2
  sombra.position.y = 0.004
  // Halos: pilotos, faros y llamarada del escape
  const halo = texturaHalo()
  const destello = (color, escala, x, y, z, opacidad = 1) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({
      map: halo, color, transparent: true, opacity: opacidad, blending: THREE.AdditiveBlending, depthWrite: false,
    }))
    s.scale.setScalar(escala)
    s.position.set(x, y, z)
    escena.add(s)
    return s
  }
  const halosCoche = []
  for (const l of [-1, 1]) {
    halosCoche.push(destello(0xff2a1a, 0.7, -2.52, 0.73, 0.66 * l, 0.35))
    halosCoche.push(destello(0xdfe8ff, 0.6, 2.2, 0.5, 0.72 * l, 0.3))
  }
  if (modelo) {
    coche.visible = false
    halosCoche.forEach((s) => (s.visible = false))
    escena.add(prepararModelo(modelo, entorno.texture))
  }
  const bisagra = modelo ? separarPuertaConductor(modelo) : null

  // Bocas del escape medidas sobre el GLB, tras orientarlo y centrarlo.
  const boca = modelo ? { x: -2.35, y: 0.62, z: 0.287 } : { x: -2.57, y: 0.6, z: 0.115 }
  const llamas = [-1, 1].flatMap((lado) => [
    destello(0xaac8ff, 0.2, boca.x, boca.y, boca.z * lado, 0),
    destello(0x8860ff, 0.3, boca.x, boca.y, boca.z * lado, 0),
    destello(0xff922d, 0.3, boca.x, boca.y, boca.z * lado, 0),
  ])
  // Pantalla central donde se enciende el portfolio (la del GLB o la procedural).
  const pantallaCoche = (modelo && medirPantallaModelo(modelo)) ?? {
    centro: CENTRO_PANTALLA.clone().addScaledVector(EJE_N, 0.002),
    R: EJE_R.clone(),
    U: EJE_U.clone(),
    N: EJE_N.clone(),
    ancho: 0.3,
    alto: 0.19,
  }
  // Zona de la pantalla que ocupa el panel: mismas proporciones que el panel
  // HTML (encajada dentro de la pantalla), para que nunca se deforme.
  const esquinas3d = [0, 1, 2, 3].map(() => new THREE.Vector3())
  let anchoPanel3d = pantallaCoche.ancho
  let altoPanel3d = pantallaCoche.alto
  let objetivoFinal = pantallaCoche.centro.clone()
  let posicionFinal = pantallaCoche.centro.clone()

  // ── Cámara ──────────────────────────────────────────────────────────────
  let ruta = []
  let anchoVista = 1
  let altoVista = 1

  function construirRuta() {
    const aspecto = anchoVista / altoVista
    const fovExterior = aspecto < 1 ? 56 : 40
    // En vertical se permite que el coche se salga un poco del encuadre para que no quede diminuto.
    // En PC (pantalla ancha) la cámara se acerca más para que el coche llene el plano.
    const minimo = aspecto > 1.3 ? 5.6 : 6.4
    const R = Math.min(aspecto < 1 ? 8 : 10.5, Math.max(minimo, 2.9 / (Math.tan(rad(fovExterior / 2)) * aspecto)))
    const enOrbita = (grados, radio, altura) => new THREE.Vector3(Math.cos(rad(grados)) * radio, altura, Math.sin(rad(grados)) * radio)
    const S = pantallaCoche.centro
    const frente = (d, du = 0) => S.clone().addScaledVector(pantallaCoche.N, d).addScaledVector(pantallaCoche.U, du)
    const v = (x, y, z) => new THREE.Vector3(x, y, z)
    const fovPuerta = aspecto < 1 ? 62 : 48
    const claves = [
      // 1. Detrás del SVJ, con el alerón y los escapes en primer plano.
      // En vertical el coche se ve de frente por detrás: basta con menos distancia.
      { t: INICIO, p: enOrbita(182, R * (aspecto < 1 ? 0.72 : 1), 1.0), o: v(0, 0.62, 0), fov: fovExterior },
      // 2. La cámara se desplaza hacia la izquierda, al lado del conductor.
      { t: 1.9, p: enOrbita(208, R * (aspecto < 1 ? 0.7 : 0.92), 1.02), o: v(-0.25, 0.66, -0.25), fov: fovExterior },
      { t: 3.0, p: enOrbita(242, R * 0.62, 1.08), o: v(0.05, 0.72, -0.6), fov: mezclar(fovExterior, fovPuerta, 0.6) },
      // 3. Frente a la puerta mientras se levanta (ver PUERTA).
      { t: 3.9, p: v(0.1, 1.3, aspecto < 1 ? -4.2 : -3.7), o: v(0.25, 0.95, -0.8), fov: fovPuerta },
      { t: 5.0, p: v(-0.05, 1.18, aspecto < 1 ? -3.1 : -2.8), o: v(0.15, 0.95, -0.55), fov: fovPuerta },
      // 4. Entra por el hueco de la puerta y se sienta al volante.
      { t: 5.9, p: v(-0.08, 0.98, -1.2), o: v(0.35, 0.86, -0.4), fov: 56 },
      { t: 6.8, p: ASIENTO.clone(), o: v(1.3, 0.84, -0.38), fov: 58 },
      // 5. Gira la vista hacia la pantalla central, ya encendida con el portfolio…
      { t: 7.7, p: ASIENTO.clone().add(v(0.03, 0, 0.03)), o: S.clone(), fov: 54 },
      // …y hace zoom hasta casi llenar el encuadre.
      { t: 8.6, p: frente(0.42, 0.02), o: S.clone(), fov: 50 },
      // Termina justo donde la pantalla proyectada coincide con el panel HTML.
      { t: DURACION, p: posicionFinal.clone(), o: objetivoFinal.clone(), fov: FOV_FINAL },
    ]
    // Tangentes por diferencias finitas: velocidad continua, reposo en los extremos.
    claves.forEach((k, i) => {
      const a = claves[i - 1]
      const b = claves[i + 1]
      if (!a || !b) {
        k.mp = new THREE.Vector3()
        k.mo = new THREE.Vector3()
        k.mf = 0
        return
      }
      const dt = b.t - a.t
      k.mp = b.p.clone().sub(a.p).divideScalar(dt)
      k.mo = b.o.clone().sub(a.o).divideScalar(dt)
      k.mf = (b.fov - a.fov) / dt
    })
    ruta = claves
  }

  const pos = new THREE.Vector3()
  const obj = new THREE.Vector3()
  function posar(t) {
    let i = 0
    while (i < ruta.length - 2 && t > ruta[i + 1].t) i++
    const a = ruta[i]
    const b = ruta[i + 1]
    const h = b.t - a.t
    const s = THREE.MathUtils.clamp((t - a.t) / h, 0, 1)
    const s2 = s * s
    const s3 = s2 * s
    const h00 = 2 * s3 - 3 * s2 + 1
    const h10 = (s3 - 2 * s2 + s) * h
    const h01 = -2 * s3 + 3 * s2
    const h11 = (s3 - s2) * h
    pos.set(0, 0, 0).addScaledVector(a.p, h00).addScaledVector(a.mp, h10).addScaledVector(b.p, h01).addScaledVector(b.mp, h11)
    obj.set(0, 0, 0).addScaledVector(a.o, h00).addScaledVector(a.mo, h10).addScaledVector(b.o, h01).addScaledVector(b.mo, h11)
    camara.fov = a.fov * h00 + a.mf * h10 + b.fov * h01 + b.mf * h11
    camara.near = t < 6.5 ? 0.2 : 0.02
    camara.position.copy(pos)
    camara.lookAt(obj)
    camara.updateProjectionMatrix()
  }

  let escalaRender = 1

  function ajustarResolucion() {
    // Solo cambia el búfer 3D. El panel HTML y la proyección usan píxeles CSS.
    const limitePixeles = 720_000
    const densidad = Math.min(window.devicePixelRatio || 1, 1, Math.sqrt(limitePixeles / (anchoVista * altoVista)))
    renderer.setDrawingBufferSize(anchoVista, altoVista, densidad * escalaRender)
  }

  function recalcular() {
    anchoVista = lienzo.clientWidth || 1
    altoVista = lienzo.clientHeight || 1
    ajustarResolucion()
    camara.aspect = anchoVista / altoVista

    const { centro, R, U, N, ancho, alto } = pantallaCoche
    const marco = medirPanel?.()
    const vista = lienzo.getBoundingClientRect()
    if (marco?.width && marco?.height) {
      const proporcion = marco.width / marco.height
      if (proporcion > ancho / alto) {
        anchoPanel3d = ancho
        altoPanel3d = ancho / proporcion
      } else {
        altoPanel3d = alto
        anchoPanel3d = alto * proporcion
      }
      // Distancia a la que el panel 3D mide en pantalla lo mismo que el HTML,
      // y desplazamiento para que también coincidan sus centros.
      const tangente = Math.tan(rad(FOV_FINAL / 2))
      const distancia = (altoPanel3d / 2 / tangente) * (altoVista / marco.height)
      const metrosPorPixel = (2 * distancia * tangente) / altoVista
      const dx = (marco.left + marco.width / 2 - (vista.left + vista.width / 2)) * metrosPorPixel
      const dy = (marco.top + marco.height / 2 - (vista.top + vista.height / 2)) * metrosPorPixel
      objetivoFinal = centro.clone().addScaledVector(R, -dx).addScaledVector(U, dy)
      posicionFinal = objetivoFinal.clone().addScaledVector(N, distancia)
    }
    ;[[-1, 1], [1, 1], [1, -1], [-1, -1]].forEach(([x, y], i) => {
      esquinas3d[i].copy(centro)
        .addScaledVector(R, (x * anchoPanel3d) / 2)
        .addScaledVector(U, (y * altoPanel3d) / 2)
    })
    construirRuta()
  }

  let t = INICIO
  let cuadroPendiente = 0
  let ultimo = 0
  let muestras = 0
  let mediaIntervalo = 16.7
  let ultimoAjuste = 0
  // Intervalo más corto observado ≈ frecuencia de la pantalla (60, 120, 144 Hz…).
  let intervaloPantalla = Infinity
  let reproduciendo = false
  let destruida = false
  const proyectada = new THREE.Vector3()

  function pintar() {
    const instanteRafaga = RAFAGAS_ESCAPE.findLast((instante) => instante <= t)
    const edad = t - (instanteRafaga ?? -1)
    posar(t)
    // La puerta de tijera sube: el borde trasero se eleva girando sobre la bisagra.
    if (bisagra) bisagra.rotation.z = -rad(PUERTA.angulo) * suave(t, PUERTA.inicio, PUERTA.fin)
    const fuerza = suave(edad, 0, 0.035) * (1 - suave(edad, 0.08, 0.24))
    llamas.forEach((s, i) => {
      s.visible = fuerza > 0
      if (!s.visible) return

      const capa = i % 3
      const pulso = 0.86 + 0.14 * Math.sin(t * 71 + i * 2.1)
      const avance = edad * (0.7 + capa * 1.4)
      s.position.x = boca.x - 0.04 - capa * 0.095 - avance
      s.position.y = boca.y + capa * edad * 0.12
      s.material.opacity = fuerza * pulso * (1 - capa * 0.22)
      const ancho = (0.11 + capa * 0.065 + avance * 0.34) * pulso
      s.scale.set(ancho * 1.35, ancho, 1)
    })
    renderer.render(escena, camara)

    // El panel permanece oculto hasta que la cámara se acerca a la ventanilla.
    if (!alFotograma || t < (anchoVista >= altoVista ? 7.15 : 8.05)) {
      alFotograma?.({ t, esquinas: null })
      return
    }

    // Esquinas de la pantalla central en píxeles, para pegar encima el panel HTML.
    let visibles = true
    const esquinas = esquinas3d.map((punto) => {
      proyectada.copy(punto).project(camara)
      if (proyectada.z > 1 || proyectada.z < -1) visibles = false
      return [(proyectada.x * 0.5 + 0.5) * anchoVista, (1 - (proyectada.y * 0.5 + 0.5)) * altoVista]
    })
    alFotograma?.({ t, esquinas: visibles ? esquinas : null })
  }

  function detener() {
    reproduciendo = false
    cancelAnimationFrame(cuadroPendiente)
  }

  function fotograma(ahora) {
    if (destruida) return
    cuadroPendiente = requestAnimationFrame(fotograma)
    const intervalo = Math.max(ahora - ultimo, 0)
    ultimo = ahora
    if (!document.hidden && ++muestras >= 4) {
      // Reacciona a caídas sostenidas y evita redimensionar en cada fotograma.
      if (intervalo > 4) intervaloPantalla = Math.min(intervaloPantalla, Math.max(intervalo, 6.9))
      mediaIntervalo += (Math.min(intervalo, 100) - mediaIntervalo) * 0.22
      // Solo baja la resolución si el recorrido va claramente por debajo de la
      // frecuencia de la pantalla y de ~50 fps (antes bajaba siempre a 60 Hz).
      const umbral = Math.max(intervaloPantalla * 1.3, 20)
      if (mediaIntervalo > umbral && escalaRender > 0.5 && ahora - ultimoAjuste > 400) {
        escalaRender = Math.max(0.5, escalaRender - (mediaIntervalo > umbral * 1.6 ? 0.2 : 0.1))
        ultimoAjuste = ahora
        mediaIntervalo = intervaloPantalla
        ajustarResolucion()
      }
    }
    // Al volver de una pestaña oculta, evita saltos largos en la trayectoria.
    t = Math.min(t + Math.min(intervalo / 1000, 0.1), DURACION)
    pintar()
    if (t >= DURACION) {
      detener()
      alTerminar?.()
    }
  }

  function alPerderContexto(evento) {
    evento.preventDefault()
    detener()
    alFallo?.()
  }
  lienzo.addEventListener('webglcontextlost', alPerderContexto)

  recalcular()
  posar(t)
  renderer.compile(escena, camara)

  return {
    reproducir() {
      if (destruida || reproduciendo || t >= DURACION) return
      reproduciendo = true
      ultimo = performance.now()
      cuadroPendiente = requestAnimationFrame(fotograma)
    },
    irAlFinal() {
      if (destruida) return
      detener()
      t = DURACION
      pintar()
    },
    // Coloca la cámara en un instante concreto (útil para revisar el recorrido).
    ir(instante) {
      if (destruida) return
      detener()
      t = THREE.MathUtils.clamp(instante, INICIO, DURACION)
      pintar()
    },
    redimensionar() {
      if (destruida) return
      recalcular()
      pintar()
    },
    destruir() {
      if (destruida) return
      destruida = true
      detener()
      lienzo.removeEventListener('webglcontextlost', alPerderContexto)
      escena.traverse((o) => {
        o.geometry?.dispose()
        const materiales = Array.isArray(o.material) ? o.material : o.material ? [o.material] : []
        for (const m of materiales) {
          m.map?.dispose()
          m.dispose()
        }
      })
      modelo?.traverse((o) => {
        const materiales = Array.isArray(o.material) ? o.material : o.material ? [o.material] : []
        for (const m of materiales) for (const v of Object.values(m)) if (v?.isTexture) v.dispose()
      })
      halo.dispose()
      texturaPantalla.dispose()
      entorno.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}

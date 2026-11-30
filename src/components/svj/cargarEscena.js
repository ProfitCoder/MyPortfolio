// Carga diferida de la escena 3D (Three.js queda fuera del paquete inicial).
// Si la descarga falla, se olvida la promesa para poder reintentar más tarde.
let promesa

export function cargarEscena() {
  promesa ??= import('./escenaSvj.js').catch((error) => {
    promesa = undefined
    throw error
  })
  return promesa
}

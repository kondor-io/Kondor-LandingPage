// Respeta la preferencia del sistema de reducir animaciones.
// ?movimiento la ignora, para poder revisar el sitio en una máquina que las tiene apagadas.
export const quieto =
  typeof window !== 'undefined' &&
  !new URLSearchParams(window.location.search).has('movimiento') &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

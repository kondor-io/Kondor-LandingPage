import { useSyncExternalStore } from 'react'

// Respeta la preferencia del sistema de reducir animaciones.
// La decide el script de index.html, que deja o saca la clase "quieta" antes de pintar.
export const quieto =
  typeof document !== 'undefined' && document.documentElement.classList.contains('quieta')

const nunca = () => () => {}

/**
 * Lo mismo, para usar en el marcado. El HTML del build es el de la versión con movimiento:
 * al hidratar tiene que coincidir, y recién después React cambia a la versión quieta.
 */
export const useQuieto = () => useSyncExternalStore(nunca, () => quieto, () => false)

/** false en el HTML del build y al hidratar; true cuando la página ya responde. */
export const useHidratado = () => useSyncExternalStore(nunca, () => true, () => false)

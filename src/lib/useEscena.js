import { useEffect, useRef, useSyncExternalStore } from 'react'
import { quieto } from './movimiento'

export const clamp01 = (x) => Math.min(1, Math.max(0, x))
export const rampa = (x, a, b) => {
  const v = clamp01((x - a) / (b - a))
  return v * v * (3 - 2 * v)
}

// Solo acostado: parado, la barra del navegador cruza ese alto al esconderse y rearmaría todo en pleno scroll
const BAJA = '(max-height: 560px) and (orientation: landscape)'
const escuchar = (avisar) => {
  const m = window.matchMedia(BAJA)
  m.addEventListener('change', avisar)
  return () => m.removeEventListener('change', avisar)
}

/** Sin escenas fijas: animaciones apagadas, o pantalla tan baja que el contenido no entraría. */
export function useSinEscenas() {
  return useSyncExternalStore(escuchar, () => quieto || window.matchMedia(BAJA).matches, () => false)
}

/**
 * Llama a dibujar(p, e) mientras la sección está en pantalla.
 * p: avance dentro de la sección fija (0 a 1). e: cuánto entró desde abajo (0 a 1).
 * El valor persigue al scroll con suavidad, así la rueda del mouse no se siente a saltos.
 */
export function useEscena(seccion, dibujar, activa = true) {
  const ultimo = useRef(dibujar)
  ultimo.current = dibujar

  useEffect(() => {
    if (quieto || !activa) return
    let p = -1
    let e = -1
    let cuadro = 0
    let previo = 0

    // El alto de la parte fija no cambia cuando la barra del celular se esconde; innerHeight sí
    const fija = seccion.current.querySelector('.fija')

    const paso = (ahora) => {
      cuadro = 0
      const r = seccion.current.getBoundingClientRect()
      const alto = fija?.offsetHeight || window.innerHeight
      const metaP = clamp01(-r.top / Math.max(1, r.height - alto))
      const metaE = clamp01(1 - r.top / alto)
      const k = p < 0 ? 1 : 1 - Math.exp(-Math.min(50, ahora - previo) / 90)
      previo = ahora
      p += (metaP - p) * k
      e += (metaE - e) * k
      const falta = Math.abs(metaP - p) > 0.0004 || Math.abs(metaE - e) > 0.0004
      if (!falta) { p = metaP; e = metaE }
      ultimo.current(p, e)
      if (falta) cuadro = requestAnimationFrame(paso)
    }
    const pedir = () => {
      if (cuadro) return
      previo = performance.now()
      cuadro = requestAnimationFrame(paso)
    }
    pedir()
    window.addEventListener('scroll', pedir, { passive: true })
    window.addEventListener('resize', pedir)
    return () => {
      cancelAnimationFrame(cuadro)
      window.removeEventListener('scroll', pedir)
      window.removeEventListener('resize', pedir)
    }
  }, [seccion, activa])
}

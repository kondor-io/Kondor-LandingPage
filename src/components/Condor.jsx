import { useEffect, useRef } from 'react'

/** Lienzo de la K y el cóndor. El motor 3D se descarga aparte y solo cuando la sección está cerca. */
export default function Condor({ modo, seccion, alCambiar, alFallar }) {
  const lienzo = useRef(null)
  const avisos = useRef({})
  avisos.current = { alCambiar, alFallar }

  useEffect(() => {
    let cancelado = false
    let desmontar

    const cerca = new IntersectionObserver(async (entradas) => {
      if (!entradas.at(-1).isIntersecting) return
      cerca.disconnect()
      try {
        const { montarCondor } = await import('../condor/escena.js')
        if (cancelado) return
        desmontar = montarCondor({
          canvas: lienzo.current,
          seccion: seccion.current,
          modo,
          alCambiar: (estado) => avisos.current.alCambiar(estado),
        })
        lienzo.current.classList.add('listo')
      } catch (error) {
        console.warn('No se pudo mostrar el cóndor en 3D', error)
        if (!cancelado) avisos.current.alFallar?.()
      }
    }, { rootMargin: '100% 0px' })
    cerca.observe(seccion.current)

    return () => {
      cancelado = true
      cerca.disconnect()
      desmontar?.()
    }
  }, [modo, seccion])

  return <canvas ref={lienzo} className="condor" aria-hidden="true" />
}

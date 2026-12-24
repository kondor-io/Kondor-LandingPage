import { useEffect, useRef } from 'react'
import { useQuieto } from '../../lib/movimiento'

/** Se reproduce una vez cada vez que entra en pantalla y queda en el último cuadro. */
export default function Video({ nombre, alt, activo = true }) {
  const quieto = useQuieto()
  const video = useRef(null)

  useEffect(() => {
    if (quieto || !activo) return
    const el = video.current
    const vigia = new IntersectionObserver((entradas) => {
      if (!entradas.at(-1).isIntersecting) { el.pause(); return }
      el.currentTime = 0
      el.play().catch((error) => {
        if (error.name !== 'NotAllowedError') return
        // El navegador no deja reproducir (ahorro de batería): se muestra la imagen final
        el.poster = `/proyectos/${nombre}.webp`
        el.load()
      })
    }, { threshold: 0.35 })
    vigia.observe(el)
    return () => vigia.disconnect()
  }, [activo, nombre, quieto])

  return (
    <video
      ref={video}
      src={quieto ? undefined : `/proyectos/${nombre}.mp4`}
      poster={`/proyectos/${nombre}${quieto ? '' : '-inicio'}.webp`}
      width="1600"
      height="900"
      muted
      playsInline
      preload="metadata"
      aria-label={alt}
    />
  )
}

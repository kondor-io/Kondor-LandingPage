import { useEffect, useRef, useState } from 'react'
import Condor from './Condor'
import FormularioContacto from './FormularioContacto'
import { useHidratado } from '../lib/movimiento'
import { trackContactClick, trackLeadFormView } from '../lib/analytics'

/** El cóndor llega de día, vuelve a ser la K y cae la noche. */
export default function Contacto({ origen, alVerPrivacidad }) {
  const hidratado = useHidratado()
  const seccion = useRef(null)
  const cielo = useRef(null)
  const [sin3d, setSin3d] = useState(false)
  const origenActual = useRef(origen)
  origenActual.current = origen

  useEffect(() => {
    const vigia = new IntersectionObserver((entradas) => {
      if (!entradas.at(-1).isIntersecting) return
      vigia.disconnect()
      trackLeadFormView({ form_id: 'contact_modal', cta_id: origenActual.current })
    }, { threshold: 0.3 })
    vigia.observe(seccion.current.querySelector('form'))
    return () => vigia.disconnect()
  }, [])

  const alCambiar = ({ dia }) => {
    cielo.current.style.opacity = dia
    seccion.current.classList.toggle('de-dia', dia > 0.5)
  }

  return (
    <section id="contacto" ref={seccion} className={sin3d ? 'contacto sin-3d' : 'contacto'}>
      <div ref={cielo} className="cielo" />
      <Condor modo="contacto" seccion={seccion} alCambiar={alCambiar} alFallar={() => setSin3d(true)} />
      <div className="contacto-texto">
        <h2 className="titulo">Contanos qué necesitás</h2>
        <p className="bajada">
          Te respondemos por correo y coordinamos una charla corta. También podés escribirnos a{' '}
          <a
            href="mailto:kondorcorporate@gmail.com"
            onClick={() => trackContactClick({ contact_type: 'email', link_text: 'correo', location: 'contacto' })}
          >
            kondorcorporate@gmail.com
          </a>.
        </p>
        {/* Hasta que React toma el control, el formulario no se puede usar: enviarlo así pondría los datos en la URL */}
        <div inert={hidratado ? undefined : ''}>
          <FormularioContacto ctaOrigin={origen} alVerPrivacidad={alVerPrivacidad} />
        </div>
      </div>
    </section>
  )
}

import { useRef, useState } from 'react'
import Condor from './Condor'
import { trackCtaClick } from '../lib/analytics'

const rampa = (x, a, b) => {
  const v = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return v * v * (3 - 2 * v)
}

export default function Inicio({ alCambiarDia }) {
  const seccion = useRef(null)
  const cielo = useRef(null)
  const inicio = useRef(null)
  const vuelo = useRef(null)
  const [sin3d, setSin3d] = useState(false)

  const alCambiar = ({ m, dia, p, movil }) => {
    const fuera = rampa(m, 0, 0.22)
    cielo.current.style.opacity = dia
    inicio.current.style.opacity = 1 - fuera
    inicio.current.style.visibility = fuera === 1 ? 'hidden' : 'visible'
    vuelo.current.style.opacity = rampa(m, 0.75, 1) * (1 - (movil ? rampa(p, 1.1, 1.35) : rampa(p, 0.7, 0.9)))
    alCambiarDia(dia > 0.5)
  }

  return (
    <section id="inicio" ref={seccion} className={sin3d ? 'vuelo sin-3d' : 'vuelo'}>
      <div className="parada" />
      <div className="escena">
        <div ref={cielo} className="cielo" />
        <Condor modo="inicio" seccion={seccion} alCambiar={alCambiar} alFallar={() => setSin3d(true)} />
        <div ref={inicio} className="texto-inicio">
          <h1>Hacemos el software con el que trabaja tu empresa.</h1>
          <p>Somos una desarrolladora argentina. Diseñamos y construimos sistemas a medida.</p>
          <a
            className="boton"
            href="#proyectos"
            onClick={() => trackCtaClick({
              cta_id: 'hero_projects',
              cta_label: 'Ver proyectos',
              cta_destination: '#proyectos',
              location: 'hero',
            })}
          >
            Ver proyectos
          </a>
        </div>
        <p ref={vuelo} className="texto-vuelo">Empezamos por piezas simples y las hacemos trabajar juntas.</p>
      </div>
    </section>
  )
}

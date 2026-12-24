import { useRef } from 'react'
import { rampa, useEscena } from '../../lib/useEscena'
import Video from './Video'

// Desorden fijo: siempre el mismo, para que no cambie entre visitas
const azar = (n) => { const x = Math.sin(n * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x) }
const PLANILLAS = Array.from({ length: 26 }, (_, i) => ({
  x: ((i % 7) + 0.15 + azar(i) * 0.7) / 7,
  y: (Math.floor(i / 7) + 0.1 + azar(i + 40) * 0.8) / 4,
  giro: azar(i + 80) * 90 - 45,
  demora: azar(i + 120) * 0.42,
  reporte: i % 2,
}))
const REPORTES = ['Reporte del mes', 'Horas trabajadas']

function Planillas({ sinEscenas }) {
  const seccion = useRef(null)
  const mesa = useRef(null)
  const hojas = useRef([])
  const reportes = useRef([])

  useEscena(seccion, (p, e) => {
    const ancho = mesa.current.clientWidth
    const alto = mesa.current.clientHeight
    const llegaron = [0, 0]
    // Se mide todo antes de mover nada, para no recalcular la página hoja por hoja
    const destinos = reportes.current.map((li) => {
      const papel = li.firstElementChild
      return {
        x: li.offsetLeft + papel.offsetLeft + papel.offsetWidth / 2,
        y: li.offsetTop + papel.offsetTop + papel.offsetHeight / 2,
      }
    })
    hojas.current.forEach((h, i) => {
      const d = PLANILLAS[i]
      const v = rampa(p, 0.08 + d.demora, 0.42 + d.demora)
      const destino = destinos[d.reporte]
      const x = d.x * ancho
      const y = d.y * alto + (1 - e) * 260 * (0.4 + azar(i + 9))
      const arco = Math.sin(v * Math.PI) * -90
      h.style.transform =
        `translate(-50%, -50%) translate3d(${x + (destino.x - x) * v}px, ${y + (destino.y - y) * v + arco}px, 0) rotate(${d.giro * (1 - v)}deg) scale(${1 - v * 0.35})`
      h.style.opacity = 1 - rampa(v, 0.88, 1)
      llegaron[d.reporte] += rampa(v, 0.85, 1)
    })
    reportes.current.forEach((r, i) => r.style.setProperty('--lleno', llegaron[i] / 13))
  }, !sinEscenas)

  return (
    <div ref={seccion} className="planillas">
      <div className="fija">
        <div className="maxwell-texto">
          <h3>Maxwell S.A.</h3>
          <p>
            Es una empresa de ingeniería y obra. Cada mes, las planillas de horas de todo su personal
            se consolidan solas en dos reportes.
          </p>
        </div>
        <div ref={mesa} className="mesa">
          <ul>
            {REPORTES.map((n, i) => (
              <li key={n} ref={(el) => { reportes.current[i] = el }} className="reporte">
                <div className="papel" />
                <span>{n}</span>
              </li>
            ))}
          </ul>
          {PLANILLAS.map((_, i) => (
            <div key={i} ref={(el) => { hojas.current[i] = el }} className="hoja" aria-hidden="true" />
          ))}
        </div>
      </div>
    </div>
  )
}

function Sitio({ sinEscenas }) {
  const seccion = useRef(null)
  const marco = useRef(null)
  useEscena(seccion, (p, e) => {
    const v = rampa(e, 0.25, 1)
    marco.current.style.transform = `scale(${0.5 + v * 0.5}) rotate(${(1 - v) * -5}deg)`
    marco.current.style.borderRadius = `${(1 - v) * 2}rem`
  }, !sinEscenas)
  return (
    <figure ref={seccion} className="maxwell-sitio">
      <div ref={marco}>
        <Video nombre="maxwell-sitio" alt="Portada del sitio de Maxwell: una planta industrial se dibuja en línea" />
      </div>
      <figcaption>También diseñamos y desarrollamos su sitio web.</figcaption>
    </figure>
  )
}

export default function Maxwell({ sinEscenas }) {
  return (
    <article className="maxwell">
      <Planillas sinEscenas={sinEscenas} />
      <Sitio sinEscenas={sinEscenas} />
    </article>
  )
}

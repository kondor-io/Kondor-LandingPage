import { useRef, useState } from 'react'
import { rampa, useEscena } from '../../lib/useEscena'

const ROLES = [
  { para: 'Estudiantes', que: 'La próxima clase, los parciales y los avisos que les tocan.', img: 'fcm-estudiante', alto: 2498, pie: 117, recorre: 0.9, alt: 'Inicio de estudiante con la próxima clase, fechas y avisos' },
  { para: 'Administración', que: 'Un aviso llega solo a quien corresponde.', img: 'fcm-administracion', alto: 3246, pie: 246, recorre: 0.42, alt: 'Pantalla para publicar un aviso y elegir a quién le llega' },
  { para: 'Personal', que: 'Pedidos, traslados y licencias en un solo lugar.', img: 'fcm-personal', alto: 1603, pie: 117, recorre: 1, alt: 'Inicio del personal con un pedido para responder' },
]

export default function Medicina({ sinEscenas }) {
  const seccion = useRef(null)
  const telefonos = useRef([])
  const [activo, setActivo] = useState(0)

  useEscena(seccion, (p, e) => {
    // Cada rol tiene un tercio: primero se recorre su pantalla y después gira al siguiente
    const tramo = Math.min(2, Math.floor(p * 3))
    const local = p * 3 - tramo
    const pos = tramo + (tramo < 2 ? rampa(local, 0.62, 1) : 0)
    const llegada = 1 - rampa(e, 0.2, 1)
    setActivo(Math.round(pos))

    // Los de la izquierda se abren solo hasta donde empieza el texto
    const [primero] = telefonos.current
    const lugar = (primero.parentElement.clientWidth / 2 / primero.offsetWidth - 0.4) * 100
    const apertura = window.innerWidth <= 760 ? 78 : Math.min(78, Math.max(15, lugar))

    telefonos.current.forEach((t, i) => {
      const d = i - pos
      const lejos = Math.abs(d)
      t.style.transform =
        `translate3d(${d > 0 ? d * 78 : Math.max(-1.2, d) * apertura}%, ${llegada * 40 + lejos * 5}%, ${-lejos * 300}px) rotateY(${d * -38 - llegada * 30}deg) rotateZ(${d * 3 + llegada * 8}deg)`
      t.style.zIndex = 10 - Math.round(lejos * 2)
      t.style.setProperty('--sombra', Math.min(0.6, lejos * 0.55))

      const pantalla = t.querySelector('.pantalla')
      const contenido = pantalla.firstElementChild
      const avance = i < tramo ? 1 : i > tramo ? 0 : rampa(local, i === 0 ? 0.12 : 0.05, 0.6)
      const sobra = Math.max(0, contenido.offsetHeight + pantalla.lastElementChild.offsetHeight - pantalla.clientHeight)
      contenido.style.transform = `translate3d(0, ${-sobra * ROLES[i].recorre * avance}px, 0)`
    })
  }, !sinEscenas)

  const irA = (i) => {
    const el = seccion.current
    const arriba = el.getBoundingClientRect().top + window.scrollY
    window.scrollTo({ top: arriba + (el.offsetHeight - window.innerHeight) * (i / 3 + 0.02) })
  }

  return (
    <article ref={seccion} className="medicina">
      <div className="fija">
        <div className="medicina-texto">
          <img src="/proyectos/fcm-identificador.svg" alt="Logo de la Facultad de Ciencias Médicas" width="156" height="202" className="medicina-logo" />
          <h3>Facultad de Ciencias Médicas, UNLP</h3>
          <p>
            Estamos construyendo la app que une a la facultad: un canal directo con los estudiantes
            y una herramienta para organizar el trabajo de su personal.
          </p>
          <ul className="roles">
            {ROLES.map((r, i) => (
              <li key={r.para} className={sinEscenas || i === activo ? 'activo' : undefined}>
                {sinEscenas
                  ? <strong>{r.para}</strong>
                  : <button type="button" aria-pressed={i === activo} onClick={() => irA(i)}>{r.para}</button>}
                <span>{r.que}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="telefonos">
          {ROLES.map((r, i) => (
            <div key={r.img} ref={(el) => { telefonos.current[i] = el }} className="telefono">
              <div className="pantalla">
                <img src={`/proyectos/${r.img}.webp`} alt={r.alt} width="640" height={r.alto} loading="lazy" />
                <img src={`/proyectos/${r.img}-pie.webp`} alt="" width="640" height={r.pie} loading="lazy" />
              </div>
            </div>
          ))}
        </div>
        <p className="aclaracion">Pantallas con datos de ejemplo.</p>
      </div>
    </article>
  )
}

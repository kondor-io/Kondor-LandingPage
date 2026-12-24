import { useRef, useState } from 'react'
import { rampa, useEscena } from '../../lib/useEscena'
import Video from './Video'

const PARTES = [
  { titulo: 'El sitio público', texto: 'Quien busca un asesor de seguros escribe su ciudad y ve en el mapa a los más cercanos.', img: 'maps-sitio', alt: 'Búsqueda por ciudad: el mapa se acerca y abre la ficha de una asesora' },
  { titulo: 'La intranet de productores', texto: 'Cada productor entra con su usuario, encuentra el material de cada ramo y mantiene su perfil al día.', img: 'maps-intranet', alt: 'Biblioteca digital de la intranet, ordenada por ramo' },
  { titulo: 'La administración', texto: 'El equipo de MAPS aprueba altas y publica noticias eligiendo quién las ve.', img: 'maps-administracion', alt: 'Listado de noticias en el panel de administración' },
]

export default function Maps({ sinEscenas }) {
  const seccion = useRef(null)
  const ventanas = useRef([])
  const [activo, setActivo] = useState(0)

  useEscena(seccion, (p, e) => {
    const pos = rampa(p, 0.22, 0.44) + rampa(p, 0.62, 0.84)
    const llegada = 1 - rampa(e, 0.15, 1)
    setActivo(Math.round(pos))

    ventanas.current.forEach((v, i) => {
      const d = i - pos
      // Las que faltan esperan afuera, de costado; las que pasaron quedan apiladas atrás
      const falta = Math.max(0, d)
      const paso = Math.max(0, -d)
      v.style.transform = falta
        ? `translate3d(${falta * 95}%, ${falta * 34}%, ${falta * 160}px) rotateY(${falta * -48}deg) rotateZ(${falta * 7}deg)`
        : `translate3d(${paso * -5}%, ${paso * -13}%, ${paso * -190}px) rotateX(${llegada * 48}deg) rotateZ(${llegada * -6}deg)`
      v.style.visibility = falta >= 1 ? 'hidden' : 'visible'
      v.style.setProperty('--sombra', Math.min(0.55, paso * 0.3))
    })
  }, !sinEscenas)

  return (
    <article ref={seccion} className="maps">
      <div className="fija">
        <div className="maps-texto">
          <h3>MAPS Asesores</h3>
          <p>Un sitio público y una intranet que funcionan como un mismo sistema.</p>
          <ol>
            {PARTES.map((x, i) => (
              <li key={x.img} className={sinEscenas || i === activo ? 'activo' : undefined}>
                <h4>{x.titulo}</h4>
                <p>{x.texto}</p>
              </li>
            ))}
          </ol>
          <p className="credito">Mapa: © OpenStreetMap, © CARTO</p>
        </div>
        <div className="ventanas">
          {PARTES.map((x, i) => (
            <div key={x.img} ref={(el) => { ventanas.current[i] = el }} className="ventana">
              {i === 0
                ? <Video nombre={x.img} alt={x.alt} activo={activo === 0} />
                : <img src={`/proyectos/${x.img}.webp`} alt={x.alt} width="1600" height="900" loading="lazy" />}
            </div>
          ))}
        </div>
      </div>
    </article>
  )
}

import Medicina from './proyectos/Medicina'
import Maps from './proyectos/Maps'
import Maxwell from './proyectos/Maxwell'
import { quieto } from '../lib/movimiento'

const CLUBES = [
  { logo: 'forever-logo', nombre: 'Club For Ever', texto: 'Un sistema para manejar socios, grupos familiares, cuotas y pagos. Cada socio ve su deuda y su historial.' },
  { logo: 'la-federala-logo', nombre: 'Club de campo La Federala', texto: 'Un sistema de comercialización y control.' },
]

export default function Proyectos() {
  return (
    <section id="proyectos" className={quieto ? 'proyectos quieta' : 'proyectos'}>
      <h2 className="titulo">Lo que construimos</h2>
      <Medicina />
      <Maps />
      <Maxwell />
      <div className="clubes">
        {CLUBES.map((c) => (
          <article key={c.nombre}>
            <img src={`/proyectos/${c.logo}.webp`} alt="" loading="lazy" />
            <h3>{c.nombre}</h3>
            <p>{c.texto}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

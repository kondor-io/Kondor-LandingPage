import Medicina from './proyectos/Medicina'
import Maps from './proyectos/Maps'
import Maxwell from './proyectos/Maxwell'
import { useSinEscenas } from '../lib/useEscena'

const CLUBES = [
  { logo: 'forever-logo', nombre: 'Club For Ever', texto: 'Un sistema para manejar socios, grupos familiares, cuotas y pagos. Cada socio ve su deuda y su historial.' },
  { logo: 'la-federala-logo', nombre: 'Club de campo La Federala', texto: 'Un sistema de comercialización y control.' },
]

export default function Proyectos() {
  const sinEscenas = useSinEscenas()
  // Al cambiar de modo se arman de nuevo, sin restos de las transformaciones
  const modo = sinEscenas ? 'quieta' : 'escena'
  return (
    <section id="proyectos" className={sinEscenas ? 'proyectos quieta' : 'proyectos'}>
      <h2 className="titulo">Lo que construimos</h2>
      <Medicina key={'Medicina-' + modo} sinEscenas={sinEscenas} />
      <Maps key={'Maps-' + modo} sinEscenas={sinEscenas} />
      <Maxwell key={'Maxwell-' + modo} sinEscenas={sinEscenas} />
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

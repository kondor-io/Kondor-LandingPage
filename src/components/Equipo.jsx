import { trackOutboundClick } from '../lib/analytics'

const EQUIPO = [
  { nombre: 'Lucas Legorburu', rol: 'CEO y cofundador', img: '/equipo-lucas.webp', linkedin: 'https://linkedin.com/in/legorburulucas/' },
  { nombre: 'Joaquín E. Rodríguez', rol: 'COO y cofundador', img: '/equipo-joaco.webp', linkedin: 'https://linkedin.com/in/joaquin-e-rodriguez/' },
  { nombre: 'Nicolás Pérez', rol: 'CTO y cofundador', img: '/equipo-nicolas.webp', linkedin: 'https://linkedin.com/in/nicolas-agustin-perez-441335272/' },
  { nombre: 'Santiago Talavera', rol: 'CMO y cofundador', img: '/equipo-santi.webp', linkedin: 'https://linkedin.com/in/santiago-talavera/' },
]

export default function Equipo() {
  return (
    <section id="equipo" className="equipo">
      <h2 className="titulo">Vas a hablar con nosotros</h2>
      <p className="bajada">Somos los cuatro socios de Kondor y trabajamos directamente con cada cliente.</p>
      <ul>
        {EQUIPO.map((p) => (
          <li key={p.nombre}>
            <img src={p.img} alt={`Retrato de ${p.nombre}`} width="640" height="800" loading="lazy" />
            <h3>{p.nombre}</h3>
            <p>{p.rol}</p>
            <a
              href={p.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`LinkedIn de ${p.nombre}`}
              onClick={() => trackOutboundClick({ outbound_url: 'https://linkedin.com', link_text: 'LinkedIn', location: 'team_card' })}
            >
              LinkedIn
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}

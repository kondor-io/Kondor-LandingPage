import { trackOutboundClick } from '../lib/analytics'

const REDES = [
  { nombre: 'LinkedIn', href: 'https://www.linkedin.com/company/kondorcorporate/' },
  { nombre: 'Instagram', href: 'https://www.instagram.com/kondor.io/' },
  { nombre: 'TikTok', href: 'https://www.tiktok.com/@kondor.io' },
]

export default function Pie({ alAbrirLegal }) {
  return (
    <footer className="pie">
      <p>© 2026 Kondor</p>
      <ul>
        {REDES.map((r) => (
          <li key={r.nombre}>
            <a
              href={r.href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackOutboundClick({ outbound_url: r.href, link_text: r.nombre, location: 'footer_social' })}
            >
              {r.nombre}
            </a>
          </li>
        ))}
        <li><button type="button" onClick={() => alAbrirLegal('privacidad')}>Privacidad</button></li>
        <li><button type="button" onClick={() => alAbrirLegal('terminos')}>Términos de uso</button></li>
      </ul>
    </footer>
  )
}

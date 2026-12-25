import { useEffect, useRef, useState } from 'react'

const ENLACES = [
  { texto: 'Proyectos', href: '#proyectos' },
  { texto: 'Cómo trabajamos', href: '#como-trabajamos' },
  { texto: 'Equipo', href: '#equipo' },
]

/** Transparente sobre el inicio. Después se esconde al bajar y vuelve al subir. */
export default function Barra({ deDia, alContactar }) {
  const [pasoInicio, setPasoInicio] = useState(false)
  const [escondida, setEscondida] = useState(false)
  const [abierto, setAbierto] = useState(false)
  const boton = useRef(null)

  useEffect(() => {
    let previo = window.scrollY
    const alMover = () => {
      const y = window.scrollY
      const inicio = document.getElementById('inicio')
      setPasoInicio(y > inicio.offsetHeight - 72)
      if (Math.abs(y - previo) < 6) return
      setEscondida(y > previo && y > window.innerHeight * 0.5)
      previo = y
    }
    alMover()
    window.addEventListener('scroll', alMover, { passive: true })
    return () => window.removeEventListener('scroll', alMover)
  }, [])

  useEffect(() => {
    if (!abierto) return
    const alTeclear = (e) => {
      if (e.key !== 'Escape') return
      setAbierto(false)
      boton.current.focus()
    }
    window.addEventListener('keydown', alTeclear)
    return () => window.removeEventListener('keydown', alTeclear)
  }, [abierto])

  const clases = ['barra']
  if (pasoInicio || abierto) clases.push('solida')
  if (deDia || pasoInicio || abierto) clases.push('de-dia')
  if (escondida && !abierto) clases.push('escondida')

  return (
    <header className={clases.join(' ')}>
      <a href="#inicio" className="marca"><img src="/kondor.webp" alt="Kondor, ir al inicio" width="1071" height="196" /></a>
      <button
        ref={boton}
        type="button"
        className="abrir-menu"
        aria-expanded={abierto}
        aria-controls="menu"
        onClick={() => setAbierto(!abierto)}
      >
        {abierto ? 'Cerrar' : 'Menú'}
      </button>
      <nav id="menu" className={abierto ? 'menu abierto' : 'menu'} aria-label="Principal">
        {ENLACES.map((e) => (
          <a key={e.href} href={e.href} onClick={() => setAbierto(false)}>{e.texto}</a>
        ))}
        <a
          href="#contacto"
          className="hablemos"
          onClick={() => {
            alContactar(abierto ? 'navbar_mobile_contact' : 'navbar_desktop_contact', 'Hablemos', 'navbar')
            setAbierto(false)
          }}
        >
          Hablemos
        </a>
      </nav>
    </header>
  )
}

import { useEffect, useState } from 'react'
import Barra from './components/Barra'
import Inicio from './components/Inicio'
import Proyectos from './components/Proyectos'
import ComoTrabajamos from './components/ComoTrabajamos'
import Equipo from './components/Equipo'
import Contacto from './components/Contacto'
import Pie from './components/Pie'
import LegalModal from './components/LegalModal'
import { initAnalytics, initializeAttribution, trackContactClick, trackCtaClick, trackPageView } from './lib/analytics'

export default function App() {
  const [deDia, setDeDia] = useState(false)
  const [origenContacto, setOrigenContacto] = useState(null)
  const [legal, setLegal] = useState(null)

  useEffect(() => {
    initializeAttribution()
    initAnalytics()
    if (!window.__kondorInitialPageViewTracked) {
      window.__kondorInitialPageViewTracked = true
      trackPageView()
    }
  }, [])

  // El navegador busca el ancla antes de que React arme la página: se la buscamos de nuevo
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1))
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' })
  }, [])

  const alContactar = (id, texto, lugar) => {
    setOrigenContacto(id)
    trackCtaClick({ cta_id: id, cta_label: texto, cta_destination: '#contacto', location: lugar })
    trackContactClick({ contact_type: 'section_anchor', link_text: texto, location: lugar })
  }

  return (
    <>
      <Barra deDia={deDia} alContactar={alContactar} />
      <main>
        <Inicio alCambiarDia={setDeDia} />
        <Proyectos />
        <ComoTrabajamos />
        <Equipo />
        <Contacto origen={origenContacto} alVerPrivacidad={() => setLegal('privacidad')} />
      </main>
      <Pie alAbrirLegal={setLegal} />
      <LegalModal type={legal} onClose={() => setLegal(null)} />
    </>
  )
}

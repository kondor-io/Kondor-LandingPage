import { useEffect, useRef } from 'react'

const LEGAL_CONTENT = {
  privacidad: {
    title: 'Política de privacidad',
    updated: 'diciembre de 2026',
    sections: [
      {
        heading: '1. Quiénes somos',
        body: 'Este sitio es de Kondor, una desarrolladora de software argentina. Somos responsables de los datos que nos dejás acá. Para cualquier tema relacionado, escribinos a kondorcorporate@gmail.com.',
      },
      {
        heading: '2. Qué datos recibimos',
        body: 'Los que escribís en el formulario: nombre, correo, empresa (si la completás) y mensaje.\n\nJunto con el mensaje guardamos cómo llegaste al sitio: por ejemplo, desde qué red, campaña o página, y qué botón usaste para contactarnos.',
      },
      {
        heading: '3. Para qué los usamos',
        body: 'Para responderte, dar seguimiento a la conversación y saber qué canales nos traen consultas. No vendemos tus datos ni los usamos para mandarte publicidad de terceros.',
      },
      {
        heading: '4. Qué queda guardado en tu navegador',
        body: 'Guardamos en tu navegador el origen de tu visita, que tomamos en cuenta durante 90 días, y la página por la que entraste, hasta que cerrás la pestaña. Podés borrarlos cuando quieras desde la configuración del navegador.\n\nEl sitio también carga Google Tag Manager, que nos permite medir el uso con herramientas como Google Analytics. Esas herramientas pueden usar cookies y recibir datos como tu dirección IP, el tipo de dispositivo y las páginas que ves. No les enviamos lo que escribís en el formulario. Podés bloquearlas desde tu navegador y el sitio va a seguir funcionando.',
      },
      {
        heading: '5. Con quién los compartimos',
        body: 'Solo con los servicios que hacen funcionar el sitio: Vercel (alojamiento), Supabase (base de datos de consultas), Formspree (aviso por correo de cada consulta) y Google (tipografías y medición). Algunos de ellos pueden procesar los datos fuera de la Argentina.\n\nTambién podríamos entregarlos si una autoridad competente lo exige por ley.',
      },
      {
        heading: '6. Cuánto tiempo los guardamos',
        body: 'Mientras sirvan para responderte y dar seguimiento a tu consulta, o hasta que nos pidas borrarlos.',
      },
      {
        heading: '7. Tus derechos',
        body: 'Podés pedirnos ver, corregir, actualizar o borrar tus datos, gratis, escribiendo a kondorcorporate@gmail.com. La Ley 25.326 de Protección de los Datos Personales protege estos derechos.\n\nSi creés que no los respetamos, podés reclamar ante la Agencia de Acceso a la Información Pública, que es el organismo que controla el cumplimiento de esa ley.',
      },
      {
        heading: '8. Cambios',
        body: 'Si cambiamos esta política, vamos a publicar la nueva versión acá con su fecha.',
      },
    ],
  },
  terminos: {
    title: 'Términos de uso',
    updated: 'abril de 2026',
    sections: [
      {
        heading: '1. Aceptación de los términos',
        body: 'Al acceder y utilizar el sitio web de Kondor (kondorcorporate.com), usted acepta estos Términos de Uso. Si no está de acuerdo, le pedimos que no utilice el sitio.',
      },
      {
        heading: '2. Uso del sitio',
        body: 'Este sitio web tiene carácter informativo. El contenido publicado es propiedad de Kondor y está protegido por derechos de autor. Queda prohibida su reproducción total o parcial sin autorización expresa.',
      },
      {
        heading: '3. Precisión de la información',
        body: 'Kondor procura mantener la información del sitio actualizada y precisa. Sin embargo, no garantizamos la exactitud, integridad o vigencia de todo el contenido publicado. La información puede modificarse sin previo aviso.',
      },
      {
        heading: '4. Servicios y propuestas',
        body: 'La información sobre servicios publicada en este sitio es orientativa. Las condiciones, precios y alcances definitivos se establecen en propuestas formales acordadas entre Kondor y el cliente.',
      },
      {
        heading: '5. Limitación de responsabilidad',
        body: 'Kondor no será responsable por daños directos, indirectos, incidentales o consecuentes derivados del uso o imposibilidad de uso de este sitio o de la información contenida en él.',
      },
      {
        heading: '6. Modificaciones',
        body: 'Kondor se reserva el derecho de modificar estos términos en cualquier momento. Los cambios entran en vigencia al momento de su publicación en el sitio.',
      },
      {
        heading: '7. Ley aplicable',
        body: 'Estos términos se rigen por las leyes de la República Argentina. Cualquier disputa será sometida a la jurisdicción de los tribunales competentes de la Ciudad de Buenos Aires.',
      },
      {
        heading: '8. Contacto',
        body: 'Para consultas sobre estos términos: kondorcorporate@gmail.com',
      },
    ],
  },
}

/** <dialog> nativo: encierra el foco, cierra con Escape y devuelve el foco a quien lo abrió. */
export default function LegalModal({ type, onClose }) {
  const cuadro = useRef(null)
  const content = LEGAL_CONTENT[type]

  useEffect(() => {
    if (!content) return
    const el = cuadro.current
    el.showModal()
    el.scrollTop = 0
    const previo = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.documentElement.style.overflow = previo
      el.close()
    }
  }, [content])

  return (
    <dialog
      ref={cuadro}
      className="legal"
      aria-labelledby="legal-titulo"
      onCancel={(e) => { e.preventDefault(); onClose() }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      {content && (
        <div>
          <header>
            <h2 id="legal-titulo">{content.title}</h2>
            <button type="button" onClick={onClose}>Cerrar</button>
          </header>
          <p>Última actualización: {content.updated}</p>
          {content.sections.map((s) => (
            <section key={s.heading}>
              <h3>{s.heading}</h3>
              <p>{s.body}</p>
            </section>
          ))}
        </div>
      )}
    </dialog>
  )
}

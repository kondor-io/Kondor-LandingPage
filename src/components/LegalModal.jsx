import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'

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

export default function LegalModal({ type, onClose }) {
  const content = LEGAL_CONTENT[type]

  useEffect(() => {
    if (!content) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = prev }
  }, [content])

  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  return (
    <AnimatePresence>
      {content && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[200] bg-black/70 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Panel */}
          <motion.div
            key="panel"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="fixed inset-x-4 bottom-0 top-16 z-[201] mx-auto max-w-2xl overflow-hidden rounded-t-2xl border border-white/10 bg-[#1E1E24] shadow-2xl sm:inset-x-6 md:inset-x-auto md:left-1/2 md:top-12 md:-translate-x-1/2 md:rounded-2xl"
            role="dialog"
            aria-modal="true"
            aria-label={content.title}
          >
            {/* Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-[#1E1E24]/90 px-6 py-4 backdrop-blur-md">
              <h2 className="text-base font-bold text-white">{content.title}</h2>
              <button
                onClick={onClose}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-white/60 transition-colors hover:border-white/25 hover:text-white"
                aria-label="Cerrar"
              >
                <X size={15} />
              </button>
            </div>

            {/* Body */}
            <div className="overflow-y-auto px-6 py-6" style={{ maxHeight: 'calc(100% - 61px)' }}>
              <p className="mb-6 text-xs text-white/40">Última actualización: {content.updated}</p>
              <div className="space-y-6">
                {content.sections.map((section) => (
                  <div key={section.heading}>
                    <h3 className="mb-2 text-sm font-semibold text-white">{section.heading}</h3>
                    <p className="whitespace-pre-line text-base leading-relaxed text-white/75">{section.body}</p>
                  </div>
                ))}
              </div>
              <div className="mt-8 border-t border-white/10 pt-6">
                <p className="text-xs text-white/30">© 2026 Kondor. Todos los derechos reservados.</p>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

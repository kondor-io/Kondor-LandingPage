const PASOS = [
  { titulo: 'Miramos cómo trabajan', texto: 'Antes de proponer nada, entendemos el proceso de hoy: quién hace qué, con qué planillas y dónde se traba.' },
  { titulo: 'Lo mostramos antes de programarlo', texto: 'Armamos pantallas que se pueden recorrer. Corregir en esta etapa cuesta poco.' },
  { titulo: 'Construimos por partes', texto: 'Primero sale lo que más tiempo ahorra. Tu equipo lo usa y con eso definimos lo que sigue.' },
  { titulo: 'Seguimos después de publicar', texto: 'El sistema cambia junto con la empresa, y lo acompañamos nosotros.' },
]

export default function ComoTrabajamos() {
  return (
    <section id="como-trabajamos" className="trabajo">
      <h2 className="titulo">Cómo trabajamos</h2>
      <ol>
        {PASOS.map((p) => (
          <li key={p.titulo}>
            <h3>{p.titulo}</h3>
            <p>{p.texto}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

/**
 * Último paso de `npm run build`: escribe en dist/index.html el HTML de la página ya armado,
 * para que buscadores y vistas previas lean el contenido sin ejecutar JavaScript.
 * No usa navegador. Si algo falla corta el build, así nunca se publica la página vacía.
 */
import { readFile, rm, writeFile } from 'node:fs/promises'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { build } from 'vite'

process.env.NODE_ENV = 'production'

const raiz = fileURLToPath(new URL('..', import.meta.url))
const temporal = `${raiz}dist-ssr`
const pagina = `${raiz}dist/index.html`
const HUECO = '<div id="root"></div>'

try {
  await build({
    root: raiz,
    logLevel: 'warn',
    build: { ssr: 'src/entrada-servidor.jsx', outDir: temporal, emptyOutDir: true, copyPublicDir: false },
  })
  const { dibujar } = await import(pathToFileURL(`${temporal}/entrada-servidor.js`))
  const contenido = dibujar()
  if (!contenido.includes('<h1')) throw new Error('El HTML generado no tiene el contenido de la página')

  const html = await readFile(pagina, 'utf8')
  if (html.split(HUECO).length !== 2) throw new Error(`dist/index.html tiene que tener ${HUECO} una sola vez`)
  // Con función: el contenido puede traer "$" y replace lo interpretaría
  await writeFile(pagina, html.replace(HUECO, () => `<div id="root">${contenido}</div>`))
  console.log(`✓ contenido escrito en dist/index.html (${Math.round(contenido.length / 1024)} kB)`)
} finally {
  await rm(temporal, { recursive: true, force: true })
}

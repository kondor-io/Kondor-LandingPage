import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

const rootEl = document.getElementById('root')

if (rootEl.hasChildNodes()) {
  // HTML escrito por el build. El navegador puede haber repuesto lo que se había escrito antes de
  // recargar: se limpia para que el formulario coincida con el estado de React.
  rootEl.querySelectorAll('form').forEach((f) => f.reset())
  hydrateRoot(
    rootEl,
    <StrictMode>
      <App />
    </StrictMode>,
  )
} else {
  createRoot(rootEl).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}

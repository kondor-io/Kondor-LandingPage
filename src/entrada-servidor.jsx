import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import App from './App.jsx'

/** Lo usa scripts/prerenderizar.mjs al final del build. */
export const dibujar = () => renderToString(
  <StrictMode>
    <App />
  </StrictMode>,
)

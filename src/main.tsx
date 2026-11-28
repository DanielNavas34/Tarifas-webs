import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/manrope/latin-400.css'
import '@fontsource/manrope/latin-500.css'
import '@fontsource/manrope/latin-600.css'
import '@fontsource/space-grotesk/latin-500.css'
import '@fontsource/space-grotesk/latin-600.css'
import './styles/tokens.css'
import './styles/global.css'
import './styles/motion.css'
import App from './App.tsx'

const root = document.getElementById('root')
if (!root) throw new Error('No se ha encontrado el nodo raíz')

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

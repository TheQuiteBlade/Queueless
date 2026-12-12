import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import { App } from './App'
import './styles.css'

try {
  const prefs = JSON.parse(localStorage.getItem('queueless_ui_prefs_v1') || '{}')
  const root = document.documentElement
  root.lang = prefs.lang === 'hi' ? 'hi' : 'en'
  root.classList.toggle('ocean', prefs.theme === 'blue')
  root.classList.toggle('high-contrast', Boolean(prefs.highContrast))
  root.classList.toggle('reduce-motion', Boolean(prefs.reduceMotion))
  root.classList.toggle('wide', Boolean(prefs.wideLayout))
  root.classList.toggle('compact', Boolean(prefs.compactUi))
  if (typeof prefs.fontScale === 'number') {
    root.style.fontSize = Math.max(88, Math.min(125, prefs.fontScale * 100)) + '%'
  }
} catch {
  // Use the standard display settings if storage is unavailable.
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import ModalProvider from './components/ModalProvider'
import { LanguageProvider } from './i18n/LanguageProvider'

document.documentElement.classList.toggle(
  'dark',
  localStorage.getItem('theme') === 'dark'
)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ModalProvider>
      <LanguageProvider>
        <App />
      </LanguageProvider>
    </ModalProvider>
  </StrictMode>,
)

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/noto-sans-arabic'
import App from './App'
import { applyDocumentLang, loadLang } from './i18n/lang'
import './styles.css'

applyDocumentLang(loadLang())

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)

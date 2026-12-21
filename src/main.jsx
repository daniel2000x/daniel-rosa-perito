import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './navigation.js'
import './contact.js'
import AssistenteForense from './components/AssistenteForense.jsx'
import './coverage-map.js'
import './experience-v3.js'
import './experience-motion.js'
import './home.css'
createRoot(document.getElementById('root')).render(
  <StrictMode><AssistenteForense /></StrictMode>,
)

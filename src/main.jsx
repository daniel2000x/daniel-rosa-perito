import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Analytics } from '@vercel/analytics/react'
import './experience-v3.css'
import AssistenteForense from './components/AssistenteForense.jsx'
import './coverage-map.js'
import './experience-v3.js'
import './experience-motion.js'
createRoot(document.getElementById('root')).render(
  <StrictMode><AssistenteForense /><Analytics /></StrictMode>,
)

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App'
import './styles.css'

const root = document.getElementById('root')
if (!root) throw new Error('Could not find the application container.')
createRoot(root).render(<StrictMode><HashRouter><App /></HashRouter></StrictMode>)

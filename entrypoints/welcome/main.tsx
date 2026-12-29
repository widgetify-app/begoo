import '@/styles/index.css'
import { createRoot } from 'react-dom/client'
import { WelcomePage } from '@/pages/welcome/welcome.page'

const root = document.getElementById('root')
if (root) createRoot(root).render(<WelcomePage />)

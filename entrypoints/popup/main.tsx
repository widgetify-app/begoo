import '@/styles/index.css'
import { createRoot } from 'react-dom/client'
import { PopupPage } from '@/pages/popup/popup.page'

const root = document.getElementById('root')
if (root) createRoot(root).render(<PopupPage />)

import '@/styles/index.css'
import { createRoot } from 'react-dom/client'
import { followSavedLocale, loadLocale } from '@/common/saved-locale'
import { PopupPage } from '@/pages/popup/popup.page'

const root = document.getElementById('root')

loadLocale().then(() => {
	followSavedLocale()
	if (root) createRoot(root).render(<PopupPage />)
})

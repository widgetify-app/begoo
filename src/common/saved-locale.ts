import { type Locale, setLocale } from './i18n'
import { DEFAULT_LOCALE } from './i18n/locale'
import { onLocalChange, readLocal, writeLocal } from './storage'

export async function loadLocale(): Promise<void> {
	setLocale((await readLocal('ui')) ?? DEFAULT_LOCALE)
}

export function followSavedLocale(): () => void {
	return onLocalChange(['ui'], loadLocale)
}

export function saveLocale(locale: Locale): Promise<void> {
	return writeLocal({ ui: locale })
}

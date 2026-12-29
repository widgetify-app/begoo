export type Locale = 'en' | 'fa'

interface LocaleInfo {
	name: string
	direction: 'ltr' | 'rtl'
}

export const DEFAULT_LOCALE: Locale = 'en'

export const LOCALES: Record<Locale, LocaleInfo> = {
	en: { name: 'English', direction: 'ltr' },
	fa: { name: 'فارسی', direction: 'rtl' },
}

const listeners = new Set<() => void>()
let current: Locale = DEFAULT_LOCALE

export function getLocale(): Locale {
	return current
}

export function setLocale(locale: Locale): void {
	if (locale === current) return

	current = locale
	for (const listener of listeners) listener()
}

export function subscribeLocale(listener: () => void): () => void {
	listeners.add(listener)
	return () => listeners.delete(listener)
}

export function localeDirection(): 'ltr' | 'rtl' {
	return LOCALES[current].direction
}

export function formatNumber(value: number): string {
	return value.toLocaleString(current)
}

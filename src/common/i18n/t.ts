import { en } from './en'
import { fa } from './fa'
import { getLocale, type Locale } from './locale'

export type MessageKey = keyof typeof en

const CATALOGS: Record<Locale, Record<MessageKey, string>> = { en, fa }

export function t(key: MessageKey, values: Record<string, string> = {}): string {
	return CATALOGS[getLocale()][key].replace(
		/\{(\w+)\}/g,
		(whole, name) => values[name] ?? whole
	)
}

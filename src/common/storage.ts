import type { Locale } from './i18n'
import type { LanguageId } from './languages'

interface LocalValues {
	mine: LanguageId[]
	main: LanguageId | null
	off: string[]
	ui: Locale
}

interface SessionValues {
	asked: LanguageId[]
}

type LocalKey = keyof LocalValues

export async function readLocal<K extends LocalKey>(
	key: K
): Promise<LocalValues[K] | undefined> {
	const values = await browser.storage.local.get(key)
	return values[key] as LocalValues[K] | undefined
}

export function writeLocal(values: Partial<LocalValues>): Promise<void> {
	return browser.storage.local.set(values)
}

export function onLocalChange(keys: LocalKey[], handler: () => void): () => void {
	const listener = (changes: Record<string, unknown>) => {
		if (keys.some((key) => key in changes)) handler()
	}

	browser.storage.local.onChanged.addListener(listener)
	return () => browser.storage.local.onChanged.removeListener(listener)
}

export async function readSiteLanguage(host: string): Promise<LanguageId | undefined> {
	const key = `lang:${host}`
	return (await browser.storage.local.get(key))[key] as LanguageId | undefined
}

export function writeSiteLanguage(host: string, language: LanguageId): Promise<void> {
	return browser.storage.local.set({ [`lang:${host}`]: language })
}

export async function readAsked(): Promise<LanguageId[]> {
	const values = await browser.storage.session.get('asked')
	return (values as Partial<SessionValues>).asked ?? []
}

export function writeAsked(asked: LanguageId[]): Promise<void> {
	return browser.storage.session.set({ asked })
}

export async function readFocusedFrame(tabId: number): Promise<number> {
	const key = `frame:${tabId}`
	return ((await browser.storage.session.get(key))[key] as number | undefined) ?? 0
}

export function writeFocusedFrame(tabId: number, frameId: number): Promise<void> {
	return browser.storage.session.set({ [`frame:${tabId}`]: frameId })
}

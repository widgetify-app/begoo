import {
	LANGUAGE_IDS,
	type LanguageId,
	PACKS,
	type PackId,
	packOf,
} from '@/common/languages'
import type { SiteLanguages } from '@/common/messages'
import { readLocal, readSiteLanguage, writeLocal } from '@/common/storage'
import { deletePack, isPackCached } from '@/engine/model-download'

export interface Library {
	ready: LanguageId[]
	main: LanguageId | undefined
	packs: PackId[]
}

export async function readLibrary(): Promise<Library> {
	const allPacks = Object.keys(PACKS) as PackId[]

	const [mine, main, cached] = await Promise.all([
		readLocal('mine'),
		readLocal('main'),
		Promise.all(allPacks.map(isPackCached)),
	])

	const packs = allPacks.filter((_, index) => cached[index])

	const ready = (mine ?? []).filter(
		(id) => LANGUAGE_IDS.includes(id) && packs.includes(packOf(id))
	)

	return { ready, main: main && ready.includes(main) ? main : ready[0], packs }
}

export async function readLanguagesFor(host: string): Promise<SiteLanguages> {
	const [{ ready, main }, saved] = await Promise.all([
		readLibrary(),
		readSiteLanguage(host),
	])

	return { current: saved && ready.includes(saved) ? saved : main, ready }
}

export async function addLanguage(language: LanguageId): Promise<void> {
	const [mine, main] = await Promise.all([readLocal('mine'), readLocal('main')])

	await writeLocal({
		mine: [...new Set([...(mine ?? []), language])],
		main: main ?? language,
	})
}

export async function removeLanguage(language: LanguageId): Promise<void> {
	const [mine, main] = await Promise.all([readLocal('mine'), readLocal('main')])
	const left = (mine ?? []).filter((id) => id !== language)

	await writeLocal({
		mine: left,
		main: main === language ? (left[0] ?? null) : (main ?? null),
	})

	const pack = packOf(language)
	if (!left.some((id) => packOf(id) === pack)) await deletePack(pack)
}

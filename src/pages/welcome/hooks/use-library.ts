import { useCallback, useEffect, useState } from 'react'
import { type LanguageId, type PackId, packOf } from '@/common/languages'
import { type Downloads, listen, post } from '@/common/messages'
import { onLocalChange, readAsked, writeAsked, writeLocal } from '@/common/storage'
import { type Library, readLibrary } from '@/services/language-library'

const EMPTY: Library = { ready: [], main: undefined, packs: [] }

function sharesPack(pack: PackId) {
	return (language: LanguageId) => packOf(language) === pack
}

export function useLibrary() {
	const [library, setLibrary] = useState(EMPTY)
	const [asked, setAsked] = useState<LanguageId[]>([])
	const [failed, setFailed] = useState<LanguageId[]>([])
	const [progress, setProgress] = useState<Downloads>({})

	const refresh = useCallback(async () => {
		const next = await readLibrary()
		setLibrary(next)
		setAsked((ids) => ids.filter((id) => !next.ready.includes(id)))
		setFailed((ids) => ids.filter((id) => !next.ready.includes(id)))
	}, [])

	const forget = useCallback((pack: PackId, isFailure: boolean) => {
		const isGone = sharesPack(pack)

		setAsked((ids) => {
			if (isFailure)
				setFailed((old) => [...new Set([...old, ...ids.filter(isGone)])])

			return ids.filter((id) => !isGone(id))
		})

		setProgress((old) => ({ ...old, [pack]: undefined }))
	}, [])

	useEffect(() => {
		const restore = async () => {
			const [running, kept] = await Promise.all([
				post('background', { type: 'downloads' }) as Promise<Downloads | null>,
				readAsked(),
			])

			setProgress(running ?? {})
			setAsked(kept.filter((id) => running?.[packOf(id)]))
			await refresh()
		}

		restore()

		const cleanups = [
			onLocalChange(['mine', 'main'], refresh),
			listen('pages', (notice) => {
				if (notice.type === 'failed') forget(notice.pack, !notice.cancelled)
				else setProgress((old) => ({ ...old, [notice.pack]: notice }))
			}),
		]

		return () => {
			for (const cleanup of cleanups) cleanup()
		}
	}, [refresh, forget])

	const download = async (language: LanguageId) => {
		if (asked.includes(language)) return

		setFailed((ids) => ids.filter((id) => id !== language))
		setAsked([...asked, language])
		await writeAsked([...asked, language])
		await post('background', { type: 'download', language })
	}

	const cancel = async (language: LanguageId) => {
		const pack = packOf(language)
		forget(pack, false)
		await writeAsked(asked.filter((id) => packOf(id) !== pack))
		await post('background', { type: 'cancel-download', language })
	}

	const remove = async (language: LanguageId) => {
		await post('background', { type: 'remove', language })
		await refresh()
	}

	const makeMain = (language: LanguageId) => writeLocal({ main: language })

	return { ...library, asked, failed, progress, download, cancel, remove, makeMain }
}

export type LibraryControls = ReturnType<typeof useLibrary>

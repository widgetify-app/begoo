import { useCallback, useEffect, useState } from 'react'
import type { LanguageId } from '@/common/languages'
import { post, type SiteLanguages } from '@/common/messages'
import { onLocalChange } from '@/common/storage'
import { readLibrary } from '@/services/language-library'
import { connectPage } from '../utils/connect-page'
import type { PageConnection } from '../utils/page-connection'

export interface PageState {
	tabId: number
	page: PageConnection
	ready: LanguageId[]
	language: LanguageId | undefined
}

async function readPage(): Promise<PageState> {
	const [tab] = await browser.tabs.query({ active: true, currentWindow: true })
	const tabId = tab?.id ?? browser.tabs.TAB_ID_NONE
	const [page, library] = await Promise.all([connectPage(tabId), readLibrary()])

	if (!page.isConnected) {
		return { tabId, page, ready: library.ready, language: library.main }
	}

	const languages = (await post('background', {
		type: 'site-languages',
		host: page.status.host,
	})) as SiteLanguages | null

	return {
		tabId,
		page,
		ready: library.ready,
		language: languages?.current ?? library.main,
	}
}

export function usePage() {
	const [state, setState] = useState<PageState | null>(null)
	const refresh = useCallback(async () => setState(await readPage()), [])

	useEffect(() => {
		refresh()
		return onLocalChange(['mine', 'main', 'off'], refresh)
	}, [refresh])

	return { state, refresh }
}

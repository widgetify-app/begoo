import {
	type BarRequest,
	type DictationEvent,
	envelope,
	notify,
	type Target,
} from '@/common/messages'

const WELCOME = 'welcome.html'

export function connectTab(tabId: number): Promise<boolean> {
	return browser.scripting
		.executeScript({
			target: { tabId, allFrames: true },
			files: ['/content-scripts/content.js'],
		})
		.then(
			() => true,
			() => false
		)
}

export async function connectOpenTabs(): Promise<void> {
	const tabs = await browser.tabs.query({ url: ['http://*/*', 'https://*/*'] })
	for (const tab of tabs) if (tab.id) connectTab(tab.id)
}

export async function openWelcome(): Promise<void> {
	const pages = await browser.runtime.getContexts({ contextTypes: ['TAB'] })
	const page = pages.find((context) => context.documentUrl?.endsWith(`/${WELCOME}`))

	if (!page) {
		await browser.tabs.create({ url: WELCOME })
		return
	}

	await browser.tabs.update(page.tabId, { active: true })
	await browser.windows.update(page.windowId, { focused: true })
}

export function deliver(target: Target, event: DictationEvent): void {
	if (target.kind === 'popup') {
		notify('popup', event)
		return
	}

	const request: BarRequest = { type: 'event', event }

	browser.tabs
		.sendMessage(target.tabId, envelope('bar', request), { frameId: target.frameId })
		.catch(() => {})
}

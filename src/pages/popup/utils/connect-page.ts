import { type BarRequest, type BarStatus, envelope, post } from '@/common/messages'
import { readFocusedFrame } from '@/common/storage'
import { explainRefusal, type PageConnection } from './page-connection'

const ALL_SITES = { origins: ['<all_urls>'] }
const ANSWER_WITHIN = 1500

function within<T>(work: Promise<T>, fallback: T): Promise<T> {
	const late = new Promise<T>((resolve) =>
		setTimeout(() => resolve(fallback), ANSWER_WITHIN)
	)

	return Promise.race([work, late])
}

export function askBar(
	tabId: number,
	frameId: number,
	request: BarRequest
): Promise<BarStatus | null> {
	return browser.tabs
		.sendMessage(tabId, envelope('bar', request), { frameId })
		.catch(() => null)
}

async function reachPage(tabId: number, hasAccess: boolean): Promise<BarStatus | null> {
	const status = await askBar(tabId, 0, { type: 'hello' })
	if (status || !hasAccess) return status

	const connecting = post('background', { type: 'connect-tab', tabId })
	if (!(await within(connecting, false))) return null

	return askBar(tabId, 0, { type: 'hello' })
}

function browserRefusal(tabId: number): Promise<string> {
	const probe = browser.scripting
		.executeScript({ target: { tabId }, func: () => true })
		.then(
			() => '',
			(error: Error) => error.message
		)

	return within(probe, '')
}

export function requestAccess(): Promise<boolean> {
	return browser.permissions.request(ALL_SITES).catch(() => false)
}

export async function connectPage(tabId: number): Promise<PageConnection> {
	const hasAccess = await browser.permissions.contains(ALL_SITES)
	const page = await reachPage(tabId, hasAccess)

	if (!page) {
		const error = hasAccess ? await browserRefusal(tabId) : ''
		return { isConnected: false, refusal: explainRefusal(hasAccess, error) }
	}

	const frameId = await readFocusedFrame(tabId)
	const frame = frameId ? await askBar(tabId, frameId, { type: 'hello' }) : null

	if (frame?.hasField) return { isConnected: true, status: frame, frameId }
	return { isConnected: true, status: page, frameId: 0 }
}

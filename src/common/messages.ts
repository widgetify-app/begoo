import type { LanguageId, PackId } from './languages'

export type Target = { kind: 'tab'; tabId: number; frameId: number } | { kind: 'popup' }

export type DictationEvent =
	| { type: 'download'; got: number; total: number }
	| { type: 'listening' }
	| { type: 'level'; level: number }
	| { type: 'partial'; text: string }
	| { type: 'countdown'; ms: number }
	| { type: 'commit'; text: string }
	| { type: 'stopped' }
	| { type: 'needs-microphone' }
	| { type: 'error'; reason: string }

export type BackgroundRequest =
	| { type: 'site-languages'; host: string }
	| { type: 'field-focused' }
	| { type: 'open-welcome' }
	| { type: 'connect-tab'; tabId: number }
	| { type: 'start'; language: LanguageId; fromPopup?: boolean }
	| { type: 'stop'; fromPopup?: boolean }
	| { type: 'cancel' }
	| { type: 'download'; language: LanguageId }
	| { type: 'cancel-download'; language: LanguageId }
	| { type: 'downloads' }
	| { type: 'downloaded'; language: LanguageId }
	| { type: 'remove'; language: LanguageId }
	| { type: 'relay'; target: Target; event: DictationEvent }

export type OffscreenRequest =
	| { type: 'start'; language: LanguageId; target: Target }
	| { type: 'stop' }
	| { type: 'cancel'; target: Target }
	| { type: 'download'; language: LanguageId }
	| { type: 'cancel-download'; language: LanguageId }
	| { type: 'downloads' }
	| { type: 'busy' }

export type BarRequest =
	| { type: 'hello' }
	| { type: 'toggle' }
	| { type: 'event'; event: DictationEvent }

export type DownloadNotice =
	| { type: 'progress'; pack: PackId; got: number; total: number }
	| { type: 'failed'; pack: PackId; cancelled: boolean }

export interface Progress {
	got: number
	total: number
}

export type Downloads = Partial<Record<PackId, Progress>>

export interface SiteLanguages {
	current: LanguageId | undefined
	ready: LanguageId[]
}

export type Phase =
	| 'idle'
	| 'preparing'
	| 'listening'
	| 'finishing'
	| 'done'
	| 'failed'
	| 'copy'

export interface BarStatus {
	host: string
	off: boolean
	phase: Phase
	hasField: boolean
}

interface Envelopes {
	background: BackgroundRequest
	offscreen: OffscreenRequest
	bar: BarRequest
	popup: DictationEvent
	pages: DownloadNotice
}

type Address = keyof Envelopes

type Handler<A extends Address> = (
	body: Envelopes[A],
	sender: Browser.runtime.MessageSender
) => unknown

export function envelope<A extends Address>(to: A, body: Envelopes[A]) {
	return { to, body }
}

export function post<A extends Address>(to: A, body: Envelopes[A]): Promise<unknown> {
	return browser.runtime.sendMessage(envelope(to, body))
}

export function notify<A extends Address>(to: A, body: Envelopes[A]): void {
	post(to, body).catch(() => {})
}

export function listen<A extends Address>(address: A, handler: Handler<A>): () => void {
	const listener = (
		message: { to?: Address; body: Envelopes[A] },
		sender: Browser.runtime.MessageSender,
		reply: (value: unknown) => void
	) => {
		if (message?.to !== address) return

		const answer = handler(message.body, sender)

		if (!(answer instanceof Promise)) {
			reply(answer ?? null)
			return
		}

		answer.then(
			(value) => reply(value ?? null),
			() => reply(null)
		)

		return true
	}

	browser.runtime.onMessage.addListener(listener)
	return () => browser.runtime.onMessage.removeListener(listener)
}

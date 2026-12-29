import type { BackgroundRequest, Target } from '@/common/messages'
import { writeFocusedFrame } from '@/common/storage'
import {
	addLanguage,
	readLanguagesFor,
	removeLanguage,
} from '@/services/language-library'
import { askOffscreen, closeOffscreenIfFree, hasOffscreen } from './offscreen-document'
import { connectTab, deliver, openWelcome } from './tabs'

function senderOf(sender: Browser.runtime.MessageSender, fromPopup?: boolean): Target {
	if (fromPopup || !sender.tab?.id) return { kind: 'popup' }
	return { kind: 'tab', tabId: sender.tab.id, frameId: sender.frameId ?? 0 }
}

async function start(
	request: Extract<BackgroundRequest, { type: 'start' }>,
	target: Target
): Promise<void> {
	try {
		await askOffscreen({ type: 'start', language: request.language, target })
	} catch (error) {
		deliver(target, { type: 'error', reason: String(error) })
	}
}

export async function handleRequest(
	request: BackgroundRequest,
	sender: Browser.runtime.MessageSender
): Promise<unknown> {
	switch (request.type) {
		case 'site-languages':
			return readLanguagesFor(request.host)

		case 'field-focused':
			if (!sender.tab?.id) return
			return writeFocusedFrame(sender.tab.id, sender.frameId ?? 0)

		case 'open-welcome':
			return openWelcome()

		case 'connect-tab':
			return connectTab(request.tabId)

		case 'start':
			return start(request, senderOf(sender, request.fromPopup))

		case 'stop':
			return askOffscreen({ type: 'stop' })

		case 'cancel':
			return askOffscreen({ type: 'cancel', target: senderOf(sender) })

		case 'download':
			return askOffscreen({ type: 'download', language: request.language })

		case 'cancel-download':
			return askOffscreen({ type: 'cancel-download', language: request.language })

		case 'downloads':
			return (await hasOffscreen()) ? askOffscreen({ type: 'downloads' }) : {}

		case 'downloaded':
			return addLanguage(request.language)

		case 'remove':
			await removeLanguage(request.language)
			return closeOffscreenIfFree()

		case 'relay':
			if (request.event.type === 'needs-microphone') openWelcome()
			return deliver(request.target, request.event)
	}
}

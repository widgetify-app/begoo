import { type LanguageId, packOf } from '@/common/languages'
import { listen, notify, type OffscreenRequest } from '@/common/messages'
import { DictationSession } from '@/engine/dictation-session'
import { cancelPack, loadPack, runningDownloads } from '@/engine/model-download'

const PROGRESS_EVERY = 120

const session = new DictationSession((target, event) =>
	notify('background', { type: 'relay', target, event })
)

async function download(language: LanguageId): Promise<void> {
	const pack = packOf(language)
	let last = 0

	try {
		await loadPack(pack, (got, total) => {
			if (performance.now() - last < PROGRESS_EVERY) return
			last = performance.now()
			notify('pages', { type: 'progress', pack, got, total })
		})

		notify('background', { type: 'downloaded', language })
	} catch (error) {
		const cancelled = error instanceof DOMException && error.name === 'AbortError'
		notify('pages', { type: 'failed', pack, cancelled })
	}
}

function handle(request: OffscreenRequest): unknown {
	switch (request.type) {
		case 'start':
			return session.start(request.target, request.language)

		case 'stop':
			return session.stop()

		case 'cancel':
			return session.cancel(request.target)

		case 'download':
			download(request.language)
			return

		case 'cancel-download':
			return cancelPack(packOf(request.language))

		case 'downloads':
			return runningDownloads()

		case 'busy':
			return session.isBusy || Object.keys(runningDownloads()).length > 0
	}
}

listen('offscreen', handle)

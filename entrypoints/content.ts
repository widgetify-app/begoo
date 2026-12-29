import { DictationBar } from '@/features/dictation-bar/dictation-bar'

declare global {
	var begooBar: DictationBar | undefined
}

export default defineContentScript({
	matches: ['<all_urls>'],
	allFrames: true,
	matchAboutBlank: true,
	runAt: 'document_idle',

	main() {
		if (globalThis.begooBar) return

		globalThis.begooBar = new DictationBar()
		globalThis.begooBar.start()
	},
})

import { askOffscreen, hasOffscreen } from '@/background/offscreen-document'
import { handleRequest } from '@/background/requests'
import { connectOpenTabs, openWelcome } from '@/background/tabs'
import { POPUP_PORT } from '@/common/constants/ports'
import { listen } from '@/common/messages'

export default defineBackground({
	type: 'module',

	main() {
		listen('background', handleRequest)

		browser.runtime.onConnect.addListener((port) => {
			if (port.name !== POPUP_PORT) return

			port.onDisconnect.addListener(async () => {
				if (!(await hasOffscreen())) return
				askOffscreen({ type: 'cancel', target: { kind: 'popup' } })
			})
		})

		browser.runtime.onInstalled.addListener(({ reason }) => {
			if (reason === 'install') openWelcome()
			connectOpenTabs()
		})
	},
})

import { type OffscreenRequest, post } from '@/common/messages'

let creating: Promise<void> | null = null

export async function hasOffscreen(): Promise<boolean> {
	const contexts = await browser.runtime.getContexts({
		contextTypes: ['OFFSCREEN_DOCUMENT'],
	})

	return contexts.length > 0
}

export async function askOffscreen(request: OffscreenRequest): Promise<unknown> {
	if (!(await hasOffscreen())) {
		creating ??= browser.offscreen
			.createDocument({
				url: 'offscreen.html',
				reasons: ['USER_MEDIA'],
				justification:
					'Listens to the microphone and turns speech into text on this device',
			})
			.finally(() => {
				creating = null
			})

		await creating
	}

	return post('offscreen', request)
}

export async function closeOffscreenIfFree(): Promise<void> {
	if (!(await hasOffscreen())) return
	if (await askOffscreen({ type: 'busy' })) return

	await browser.offscreen.closeDocument()
}

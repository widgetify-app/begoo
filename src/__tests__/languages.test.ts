import { expect, test } from 'bun:test'
import { MODELS_URL, PACKS, VOICE_DETECTOR } from '@/common/languages'

test('every model file has a size and a full checksum', () => {
	for (const model of [...Object.values(PACKS), VOICE_DETECTOR]) {
		expect(model.size).toBeGreaterThan(1_000_000)
		expect(model.sha256).toMatch(/^[0-9a-f]{64}$/)
	}
})

test('models come from the Widgetify CDN over https', () => {
	expect(MODELS_URL).toStartWith('https://cdn.widgetapp.ir/')
})

import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { LANGUAGE_IDS, MODELS_URL, PACKS, VOICE_DETECTOR } from '@/common/languages'

test('every model file has a size and a full checksum', () => {
	for (const model of [...Object.values(PACKS), VOICE_DETECTOR]) {
		expect(model.size).toBeGreaterThan(1_000_000)
		expect(model.sha256).toMatch(/^[0-9a-f]{64}$/)
	}
})

test('models come from the Widgetify CDN over https', () => {
	expect(MODELS_URL).toStartWith('https://cdn.widgetapp.ir/')
})

test('the store text counts the languages right', () => {
	const mixed = 1
	const others = LANGUAGE_IDS.length - mixed - 1

	const text = readFileSync(
		join(import.meta.dir, '../../public/_locales/en/messages.json'),
		'utf8'
	)

	expect(text).toContain(`Persian and ${others} more languages`)
})

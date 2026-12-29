import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const ROOT = join(import.meta.dir, '..', '..')
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8')
const config = read('wxt.config.ts')

test('asks only for the permissions it uses', () => {
	const [, list] = config.match(/\spermissions: \[([^\]]+)\]/) ?? []

	expect(list?.match(/\w+/g)).toEqual([
		'offscreen',
		'storage',
		'unlimitedStorage',
		'scripting',
		'clipboardWrite',
	])
})

test('has no keyboard shortcut', () => {
	expect(config).not.toContain('commands')
})

test('store texts fit the Chrome Web Store limits', () => {
	for (const locale of ['fa', 'en']) {
		const messages = JSON.parse(read(`public/_locales/${locale}/messages.json`))
		expect(messages.name.message.length).toBeLessThanOrEqual(75)
		expect(messages.shortName.message.length).toBeLessThanOrEqual(12)
		expect(messages.description.message.length).toBeLessThanOrEqual(132)
	}
})

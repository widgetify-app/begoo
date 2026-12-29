import { expect, test } from 'bun:test'
import { explainRefusal } from '../utils/page-connection'

test('tells why the page cannot be reached', () => {
	expect(explainRefusal(false, '')).toBe('no-access')
	expect(explainRefusal(true, 'Blocked')).toBe('paused')
	expect(explainRefusal(true, 'Cannot access a chrome:// URL')).toBe('closed')
	expect(explainRefusal(true, '')).toBe('unreachable')

	expect(
		explainRefusal(
			true,
			'Cannot access a chrome-extension:// URL of different extension'
		)
	).toBe('closed')
})

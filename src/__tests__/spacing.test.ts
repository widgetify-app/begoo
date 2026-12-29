import { expect, test } from 'bun:test'
import { join } from 'node:path'
import { findGaps, spacingViolations } from '../../scripts/style/lib'

const ROOT = join(import.meta.dir, '..', '..')

test('multi-line statements and class members have room', () => {
	const folders = ['src', 'background', 'entrypoints', 'scripts']
	expect(spacingViolations(ROOT, folders)).toEqual([])
})

test('the checker finds packed code', () => {
	expect(findGaps('const a = {\n\tb: 1,\n}\nconst c = 2\n')).toHaveLength(1)
})

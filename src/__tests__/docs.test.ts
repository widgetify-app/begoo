import { expect, test } from 'bun:test'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

const ROOT = join(import.meta.dir, '..', '..')

const DOCS = [
	'AGENTS.md',
	'README.md',
	'PRIVACY.md',
	'THIRD-PARTY.md',
	'src/README.md',
	'entrypoints/README.md',
	'store/LISTING.md',
]

const read = (path: string) => readFileSync(join(ROOT, path), 'utf8')

test('links in the documents point to real files', () => {
	const broken = DOCS.flatMap((doc) =>
		[...read(doc).matchAll(/\]\((?!https?:|#)([^)#]+)/g)]
			.map(([, link]) => link)
			.filter((link) => !existsSync(join(ROOT, dirname(doc), link)))
			.map((link) => `${doc}: ${link}`)
	)

	expect(broken).toEqual([])
})

test('AGENTS.md lists every document', () => {
	const guide = read('AGENTS.md')
	const others = DOCS.filter((doc) => doc !== 'AGENTS.md')
	expect(others.filter((doc) => !guide.includes(`(${doc})`))).toEqual([])
})

test('the commands in the documents exist', () => {
	const { scripts } = JSON.parse(read('package.json'))

	const missing = DOCS.flatMap((doc) =>
		[...read(doc).matchAll(/npm run ([\w:]+)/g)].map(([, name]) => name)
	).filter((name) => !(name in scripts))

	expect(missing).toEqual([])
})

test('the source guide names every layer', () => {
	const guide = read('src/README.md')

	const folders = readdirSync(join(ROOT, 'src'), { withFileTypes: true })
		.filter((entry) => entry.isDirectory() && entry.name !== '__tests__')
		.map((entry) => entry.name)

	expect(folders.filter((name) => !guide.includes(`${name}/`))).toEqual([])
})

test('every permission has its reason written down', () => {
	const [, list = ''] = read('wxt.config.ts').match(/\spermissions: \[([^\]]+)\]/) ?? []

	for (const permission of list.match(/\w+/g) ?? []) {
		expect(read('entrypoints/README.md')).toContain(`\`${permission}\``)
		expect(read('store/LISTING.md')).toContain(`\`${permission}\``)
	}
})

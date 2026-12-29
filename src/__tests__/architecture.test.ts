import { describe, expect, test } from 'bun:test'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const ROOT = join(import.meta.dir, '..', '..')

const LAYERS = [
	['common'],
	['icons', 'styles'],
	['engine'],
	['services'],
	['hooks'],
	['components'],
	['features'],
	['pages'],
]

function filesIn(folder: string): string[] {
	return readdirSync(join(ROOT, folder)).flatMap((name) => {
		const path = `${folder}/${name}`
		return statSync(join(ROOT, path)).isDirectory() ? filesIn(path) : [path]
	})
}

const sources = ['src', 'background', 'entrypoints']
	.flatMap(filesIn)
	.filter((path) => /\.tsx?$/.test(path))

const read = (path: string) => readFileSync(join(ROOT, path), 'utf8')
const levelOf = (layer: string) => LAYERS.findIndex((names) => names.includes(layer))
const isTest = (path: string) => path.includes('__tests__')

describe('layers', () => {
	test('imports only point to a lower layer', () => {
		const wrong = sources
			.filter((path) => path.startsWith('src/') && !isTest(path))
			.flatMap((path) => {
				const own = levelOf(path.split('/')[1])

				return [...read(path).matchAll(/from '@\/([a-z]+)/g)]
					.filter(
						([, layer]) => layer === 'background' || levelOf(layer) >= own
					)
					.map(([, layer]) => `${path} imports ${layer}`)
			})

		expect(wrong).toEqual([])
	})

	test('the script on every page loads no React', () => {
		const wrong = sources
			.filter((path) => path.startsWith('src/features/dictation-bar'))
			.filter((path) => path.endsWith('.tsx') || /from 'react/.test(read(path)))

		expect(wrong).toEqual([])
	})

	test('only the storage file touches browser.storage', () => {
		const wrong = sources
			.filter((path) => read(path).includes('browser.storage'))
			.filter((path) => path !== 'src/common/storage.ts' && !isTest(path))

		expect(wrong).toEqual([])
	})
})

describe('text and names', () => {
	test('Persian text lives in the catalog', () => {
		const allowed = ['src/common/i18n/', 'src/common/languages.ts']

		const wrong = sources
			.filter((path) => !allowed.some((start) => path.startsWith(start)))
			.filter((path) => !isTest(path) && /[آ-ی]{2}/.test(read(path)))

		expect(wrong).toEqual([])
	})

	test('files are kebab-case', () => {
		const wrong = sources.filter(
			(path) =>
				!/^[a-z0-9-]+(\.page|\.test)?\.tsx?$/.test(path.split('/').at(-1) ?? '')
		)

		expect(wrong).toEqual([])
	})

	test('there are no comments', () => {
		const wrong = sources.filter((path) => /^\s*(\/\/|\/\*)/m.test(read(path)))
		expect(wrong).toEqual([])
	})
})

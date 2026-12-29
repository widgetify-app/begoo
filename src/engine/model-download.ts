import { type ModelFile, MODELS_URL, PACKS, type PackId } from '@/common/languages'
import type { Downloads } from '@/common/messages'

const CACHE = 'models-v1'
const STALLED_AFTER = 15000
const MAX_FAILURES = 5

type OnProgress = (got: number, total: number) => void

interface Download {
	got: number
	abort: AbortController
	listeners: Set<OnProgress>
	file: Promise<ArrayBuffer>
}

const running = new Map<PackId, Download>()

async function sha256(buffer: ArrayBuffer): Promise<string> {
	const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', buffer))
	return [...hash].map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

async function readFrom(
	url: string,
	from: number,
	signal: AbortSignal,
	onBytes: (bytes: Uint8Array<ArrayBuffer>, resumed: boolean) => void
): Promise<void> {
	const stalled = new AbortController()
	const wait = () => setTimeout(() => stalled.abort(), STALLED_AFTER)
	let timer = wait()

	try {
		const response = await fetch(url, {
			credentials: 'omit',
			cache: 'no-store',
			signal: AbortSignal.any([signal, stalled.signal]),
			headers: from ? { Range: `bytes=${from}-` } : {},
		})

		if (!response.ok || !response.body) throw new Error(`download ${response.status}`)

		const resumed = response.status === 206
		const reader = response.body.getReader()

		for (;;) {
			const { done, value } = await reader.read()
			if (done) return

			clearTimeout(timer)
			timer = wait()
			onBytes(value, resumed)
		}
	} finally {
		clearTimeout(timer)
	}
}

async function downloadWithResume(
	model: ModelFile,
	signal: AbortSignal,
	onProgress?: OnProgress
): Promise<ArrayBuffer> {
	let parts: Uint8Array<ArrayBuffer>[] = []
	let got = 0
	let failures = 0

	while (got < model.size) {
		const from = got
		let first = true

		try {
			await readFrom(MODELS_URL + model.file, from, signal, (bytes, resumed) => {
				if (first && from && !resumed) {
					parts = []
					got = 0
				}

				first = false
				parts.push(bytes)
				got += bytes.length
				onProgress?.(got, model.size)
			})

			if (got < model.size) throw new Error('download ended early')
		} catch (error) {
			signal.throwIfAborted()
			failures = got > from ? 0 : failures + 1
			if (failures >= MAX_FAILURES) throw error

			await new Promise((resolve) => setTimeout(resolve, 500 * 2 ** failures))
		}
	}

	return new Blob(parts).arrayBuffer()
}

export async function loadModel(
	model: ModelFile,
	signal: AbortSignal = new AbortController().signal,
	onProgress?: OnProgress
): Promise<ArrayBuffer> {
	const cache = await caches.open(CACHE)
	const url = MODELS_URL + model.file
	const cached = await cache.match(url)
	if (cached) return cached.arrayBuffer()

	const buffer = await downloadWithResume(model, signal, onProgress)
	if ((await sha256(buffer)) !== model.sha256) throw new Error('model file is damaged')

	await cache.put(url, new Response(buffer.slice(0)))
	return buffer
}

export function loadPack(pack: PackId, onProgress?: OnProgress): Promise<ArrayBuffer> {
	const existing = running.get(pack)

	if (existing) {
		if (onProgress) existing.listeners.add(onProgress)
		return existing.file
	}

	const abort = new AbortController()
	const listeners = new Set<OnProgress>(onProgress ? [onProgress] : [])

	const file = loadModel(PACKS[pack], abort.signal, (got, total) => {
		const download = running.get(pack)
		if (download) download.got = got
		for (const listener of listeners) listener(got, total)
	}).finally(() => running.delete(pack))

	running.set(pack, { got: 0, abort, listeners, file })
	return file
}

export function cancelPack(pack: PackId): void {
	running.get(pack)?.abort.abort()
}

export function runningDownloads(): Downloads {
	return Object.fromEntries(
		[...running].map(([pack, download]) => [
			pack,
			{ got: download.got, total: PACKS[pack].size },
		])
	)
}

export async function isPackCached(pack: PackId): Promise<boolean> {
	const cache = await caches.open(CACHE)
	return Boolean(await cache.match(MODELS_URL + PACKS[pack].file))
}

export async function deletePack(pack: PackId): Promise<void> {
	const cache = await caches.open(CACHE)
	await cache.delete(MODELS_URL + PACKS[pack].file)
}

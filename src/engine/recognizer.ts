import type { PublicPath } from 'wxt/browser'
import {
	LANGUAGES,
	type LanguageId,
	PACKS,
	type PackId,
	packOf,
	VOICE_DETECTOR,
} from '@/common/languages'
import { loadModel, loadPack } from './model-download'
import type { Word } from './transcript'

const MAX_THREADS = 4

export type RecognizerEvent =
	| { type: 'commit'; words: Word[] }
	| { type: 'partial'; open: Word[]; tail: Word[] }
	| { type: 'eou' }

type WorkerMessage =
	| { type: 'ready' }
	| { type: 'loaded'; file: string }
	| { type: 'events'; gen: number; ev: RecognizerEvent[] }
	| { type: 'peeked'; id: number; words: Word[] }
	| { type: 'stopped' }
	| { type: 'error'; text: string }

export interface RecognizerHandlers {
	onEvents: (events: RecognizerEvent[]) => void
	onPreview: (ticket: number, words: Word[]) => void
	onStopped: () => void
	onError: (error: Error) => void
}

interface Waiting {
	resolve: () => void
	reject: (error: Error) => void
}

type EngineFile = 'tinyasr' | 'tinyasr-mt'

function engineUrl(path: PublicPath): string {
	return browser.runtime.getURL(path)
}

async function pickEngine(name: EngineFile): Promise<ArrayBuffer> {
	const relaxed = await fetch(engineUrl(`/engine/${name}-relaxed.wasm`))
	const bytes = await relaxed.arrayBuffer()
	if (WebAssembly.validate(bytes)) return bytes

	return (await fetch(engineUrl(`/engine/${name}.wasm`))).arrayBuffer()
}

async function unzip(buffer: ArrayBuffer): Promise<ArrayBuffer> {
	const [first, second] = new Uint8Array(buffer, 0, 2)
	if (first !== 0x1f || second !== 0x8b) return buffer

	const stream = new Blob([buffer])
		.stream()
		.pipeThrough(new DecompressionStream('gzip'))

	return new Response(stream).arrayBuffer()
}

function threadCount(): number {
	if (!self.crossOriginIsolated) return 1
	return Math.max(1, Math.min(MAX_THREADS, navigator.hardwareConcurrency >> 1))
}

export class Recognizer {
	#handlers: RecognizerHandlers
	#worker: Worker | undefined
	#ready: Promise<void> | undefined
	#loaded = new Map<PackId, Promise<void>>()
	#waiting = new Map<string, Waiting>()
	#session = 0

	constructor(handlers: RecognizerHandlers) {
		this.#handlers = handlers
	}

	load(
		language: LanguageId,
		onProgress?: (got: number, total: number) => void
	): Promise<void> {
		const pack = packOf(language)
		const existing = this.#loaded.get(pack)
		if (existing) return existing

		const loading = this.#load(pack, onProgress).catch((error) => {
			this.#loaded.delete(pack)
			throw error
		})

		this.#loaded.set(pack, loading)
		return loading
	}

	start(language: LanguageId): void {
		this.#session++
		this.#send({ type: 'start', gen: this.#session, ...this.#model(language) })
	}

	push(samples: Float32Array<ArrayBuffer>): void {
		this.#send({ type: 'audio', x: samples }, [samples.buffer])
	}

	preview(
		language: LanguageId,
		ticket: number,
		samples: Float32Array<ArrayBuffer>
	): void {
		this.#send({ type: 'peek', id: ticket, x: samples, ...this.#model(language) }, [
			samples.buffer,
		])
	}

	restart(language: LanguageId, lead: Float32Array<ArrayBuffer>): void {
		this.#session++

		this.#send(
			{ type: 'restart', gen: this.#session, x: lead, ...this.#model(language) },
			[lead.buffer]
		)
	}

	stop(): void {
		this.#send({ type: 'stop' })
	}

	#model(language: LanguageId) {
		return { file: PACKS[packOf(language)].file, lang: LANGUAGES[language].code }
	}

	#send(message: object, transfer: Transferable[] = []): void {
		this.#worker?.postMessage(message, transfer)
	}

	async #load(
		pack: PackId,
		onProgress?: (got: number, total: number) => void
	): Promise<void> {
		const [zipped] = await Promise.all([loadPack(pack, onProgress), this.#boot()])
		const { file } = PACKS[pack]
		const buf = await unzip(zipped)

		await new Promise<void>((resolve, reject) => {
			this.#waiting.set(file, { resolve, reject })
			this.#send({ type: 'model', file, buf }, [buf])
		})

		this.#waiting.delete(file)
	}

	#boot(): Promise<void> {
		this.#ready ??= this.#startWorker().catch((error) => {
			this.#ready = undefined
			throw error
		})

		return this.#ready
	}

	async #startWorker(): Promise<void> {
		const threads = threadCount()

		const [wasm, mt, vad] = await Promise.all([
			pickEngine('tinyasr'),
			threads > 1 ? pickEngine('tinyasr-mt') : null,
			loadModel(VOICE_DETECTOR).then(unzip),
		])

		const worker = new Worker(engineUrl('/engine/engine.js'))
		this.#worker = worker

		await new Promise<void>((resolve, reject) => {
			worker.onerror = (event) =>
				reject(new Error(event.message || 'engine failed'))

			worker.onmessage = ({ data }: MessageEvent<WorkerMessage>) =>
				this.#receive(data, resolve, reject)

			worker.postMessage(
				{ type: 'init', wasm, vad, para: null, mt, threads },
				mt ? [wasm, vad, mt] : [wasm, vad]
			)
		})
	}

	#receive(
		message: WorkerMessage,
		ready: () => void,
		failed: (error: Error) => void
	): void {
		if (message.type === 'ready') ready()
		else if (message.type === 'loaded') this.#waiting.get(message.file)?.resolve()
		else if (message.type === 'stopped') this.#handlers.onStopped()
		else if (message.type === 'peeked') {
			this.#handlers.onPreview(message.id, message.words)
		} else if (message.type === 'events') {
			if (message.gen === this.#session) this.#handlers.onEvents(message.ev)
		} else {
			const error = new Error(message.text)
			for (const waiting of this.#waiting.values()) waiting.reject(error)
			failed(error)
			this.#handlers.onError(error)
		}
	}
}

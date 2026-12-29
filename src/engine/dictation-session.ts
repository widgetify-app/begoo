import type { LanguageId } from '@/common/languages'
import type { DictationEvent, Target } from '@/common/messages'
import { AudioBuffer } from './audio-buffer'
import { isMicrophoneAllowed, openMicrophone, volumeOf } from './microphone'
import { Recognizer, type RecognizerEvent } from './recognizer'
import { SilenceWatch } from './silence-watch'
import { toFinalText, toText, type Word } from './transcript'

const CHUNKS_KEPT_FOR_NEXT_SENTENCE = 10
const CHUNKS_PER_LEVEL = 2
const LEVEL_GAIN = 7
const PROGRESS_EVERY = 150

interface Job {
	target: Target
	language: LanguageId
	started: boolean
	muted: boolean
	counting: boolean
	audio: AudioBuffer
	silence: SilenceWatch
	preview: { ticket: number; text: string | null } | null
	chunks: number
	loudest: number
	closeMicrophone?: () => void
	onStopped?: () => void
}

type Send = (target: Target, event: DictationEvent) => void

export class DictationSession {
	#send: Send
	#job: Job | null = null
	#tickets = 0
	#queue: Promise<void> = Promise.resolve()

	#recognizer = new Recognizer({
		onEvents: (events) => this.#receive(events),
		onPreview: (ticket, words) => this.#keepPreview(ticket, words),
		onStopped: () => this.#end({ type: 'stopped' }),
		onError: (error) => this.#end({ type: 'error', reason: error.message }),
	})

	constructor(send: Send) {
		this.#send = send
	}

	get isBusy(): boolean {
		return this.#job !== null
	}

	start(target: Target, language: LanguageId): void {
		this.#queue = this.#queue.then(() => {
			this.#begin(target, language)
		})
	}

	stop(): void {
		this.#queue = this.#queue.then(() => this.#finish(false))
	}

	cancel(target: Target): void {
		if (target.kind === 'popup' && this.#job?.target.kind !== 'popup') return
		this.#queue = this.#queue.then(() => this.#finish(true))
	}

	#tell(job: Job, event: DictationEvent): void {
		if (!job.muted) this.#send(job.target, event)
	}

	async #begin(target: Target, language: LanguageId): Promise<void> {
		await this.#finish(false)

		const job: Job = {
			target,
			language,
			started: false,
			muted: false,
			counting: false,
			audio: new AudioBuffer(),
			silence: new SilenceWatch(),
			preview: null,
			chunks: 0,
			loudest: 0,
		}

		this.#job = job

		try {
			if (!(await isMicrophoneAllowed())) {
				this.#job = null
				this.#tell(job, { type: 'needs-microphone' })
				return
			}

			await this.#recognizer.load(language, this.#progressFor(job))
			if (this.#job !== job) return

			this.#recognizer.start(language)
			job.started = true
			const close = await openMicrophone((samples) => this.#hear(job, samples))

			if (this.#job !== job) {
				close()
				return
			}

			job.closeMicrophone = close
			this.#tell(job, { type: 'listening' })
		} catch (error) {
			if (this.#job === job) this.#job = null
			this.#tell(job, { type: 'error', reason: String(error) })
		}
	}

	#progressFor(job: Job): (got: number, total: number) => void {
		let last = 0

		return (got, total) => {
			if (this.#job !== job || performance.now() - last < PROGRESS_EVERY) return
			last = performance.now()
			this.#tell(job, { type: 'download', got, total })
		}
	}

	async #finish(cancelled: boolean): Promise<void> {
		const job = this.#job
		if (!job) return

		job.closeMicrophone?.()
		job.closeMicrophone = undefined
		job.muted ||= cancelled

		if (!job.started) {
			this.#job = null
			return
		}

		await new Promise<void>((resolve) => {
			job.onStopped = resolve
			this.#recognizer.stop()
		})
	}

	#end(event: DictationEvent): void {
		const job = this.#job
		if (!job) return

		this.#job = null
		job.closeMicrophone?.()
		this.#tell(job, event)
		job.onStopped?.()
	}

	#receive(events: RecognizerEvent[]): void {
		const job = this.#job
		if (!job) return

		for (const event of events) {
			if (event.type === 'commit') {
				const last = event.words.at(-1)
				if (!last) continue

				job.audio.dropUntil(last.end)
				job.preview = null
				this.#tell(job, { type: 'commit', text: toFinalText(event.words) })
			} else if (event.type === 'partial') {
				const words = [...event.open, ...event.tail]
				job.silence.sawWords(words.length, performance.now())
				if (words.length === 0) this.#countdown(job, 0)
				this.#tell(job, { type: 'partial', text: toText(words) })
			}
		}
	}

	#hear(job: Job, samples: Float32Array<ArrayBuffer>): void {
		if (this.#job !== job || !job.closeMicrophone) return

		const volume = volumeOf(samples)
		job.audio.add(samples)
		this.#recognizer.push(samples.slice())
		this.#watchSilence(job, volume)
		this.#showLevel(job, volume)
	}

	#showLevel(job: Job, volume: number): void {
		job.loudest = Math.max(job.loudest, volume)
		job.chunks++
		if (job.chunks % CHUNKS_PER_LEVEL) return

		this.#tell(job, { type: 'level', level: Math.min(1, job.loudest * LEVEL_GAIN) })
		job.loudest = 0
	}

	#countdown(job: Job, ms: number): void {
		const counting = ms > 0
		if (job.counting === counting) return

		job.counting = counting
		this.#tell(job, { type: 'countdown', ms: Math.round(ms) })
	}

	#watchSilence(job: Job, volume: number): void {
		const silence = job.silence.hear(volume, performance.now())

		if (silence.state === 'talking') {
			job.preview = null
			this.#countdown(job, 0)
			return
		}

		if (!job.preview) {
			this.#tickets++
			job.preview = { ticket: this.#tickets, text: null }
			this.#recognizer.preview(job.language, this.#tickets, job.audio.all())
		}

		if (silence.left > 0) this.#countdown(job, silence.left)
		else if (job.preview.text !== null) this.#insert(job, job.preview.text)
	}

	#keepPreview(ticket: number, words: Word[]): void {
		const preview = this.#job?.preview
		if (preview?.ticket === ticket) preview.text = toFinalText(words)
	}

	#insert(job: Job, text: string): void {
		if (text) this.#tell(job, { type: 'commit', text })
		this.#tell(job, { type: 'partial', text: '' })

		job.preview = null
		job.counting = false
		job.silence.restart()

		this.#recognizer.restart(
			job.language,
			job.audio.restart(CHUNKS_KEPT_FOR_NEXT_SENTENCE)
		)
	}
}

export const QUIET_BEFORE_COUNTDOWN = 350
export const COUNTDOWN = 850

const NO_NEW_WORDS = 1800
const VOICE_TOO_QUIET = 600
const WORD_DELAY = 200
const PAUSE_BETWEEN_WORDS = 700
const LOWEST_VOICE = 0.006
const VOICE_OVER_NOISE = 3

export type Silence = { state: 'talking' } | { state: 'countdown'; left: number }

export class SilenceWatch {
	#noise = 0.01
	#loudAt = 0
	#wordAt = 0
	#quietAt = 0
	#words = 0

	get hasWords(): boolean {
		return this.#words > 0
	}

	sawWords(count: number, now: number): void {
		if (count > this.#words) this.#wordAt = Math.max(this.#wordAt, now - WORD_DELAY)
		this.#words = count
	}

	restart(): void {
		this.#words = 0
		this.#quietAt = 0
	}

	hear(volume: number, now: number): Silence {
		this.#noise = Math.min(volume, this.#noise * 1.004 + 0.00001)

		if (volume > Math.max(LOWEST_VOICE, this.#noise * VOICE_OVER_NOISE)) {
			this.#loudAt = now
		}

		if (!this.hasWords || this.#isTalking(now)) {
			this.#quietAt = 0
			return { state: 'talking' }
		}

		this.#quietAt ||= now
		return { state: 'countdown', left: COUNTDOWN - (now - this.#quietAt) }
	}

	#isTalking(now: number): boolean {
		const sinceWord = now - this.#wordAt
		const volumeMissesVoice = this.#wordAt - this.#loudAt > VOICE_TOO_QUIET
		if (volumeMissesVoice) return sinceWord < PAUSE_BETWEEN_WORDS

		return now - this.#loudAt < QUIET_BEFORE_COUNTDOWN && sinceWord < NO_NEW_WORDS
	}
}

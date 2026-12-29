import { describe, expect, test } from 'bun:test'
import { COUNTDOWN, QUIET_BEFORE_COUNTDOWN, SilenceWatch } from '../silence-watch'

const VOICE = 0.1
const SILENCE = 0.0005
const STEP = 40

function run(watch: SilenceWatch, volume: number, from: number, ms: number) {
	let last = watch.hear(volume, from)
	for (let now = from; now <= from + ms; now += STEP) last = watch.hear(volume, now)
	return last
}

function talkingWatch(): SilenceWatch {
	const watch = new SilenceWatch()
	run(watch, VOICE, 1000, 1000)
	watch.sawWords(3, 2000)
	return watch
}

describe('silence', () => {
	test('does nothing before the first word', () => {
		expect(run(new SilenceWatch(), SILENCE, 0, 5000)).toEqual({ state: 'talking' })
	})

	test('keeps going through a short pause', () => {
		const watch = talkingWatch()
		run(watch, SILENCE, 2040, 600)
		expect(run(watch, VOICE, 2680, 80)).toEqual({ state: 'talking' })
	})

	test('counts down to zero after the last word', () => {
		const watch = talkingWatch()
		const start = run(watch, SILENCE, 2040, QUIET_BEFORE_COUNTDOWN)
		expect(start).toEqual({ state: 'countdown', left: COUNTDOWN })

		const end = run(watch, SILENCE, 2440, COUNTDOWN + STEP)
		expect(end.state === 'countdown' && end.left <= 0).toBe(true)
	})

	test('trusts new words when the voice is too quiet to hear', () => {
		const watch = new SilenceWatch()

		for (let now = 1000; now < 4000; now += STEP) {
			watch.sawWords(Math.floor(now / 200), now)
			expect(watch.hear(0.002, now)).toEqual({ state: 'talking' })
		}
	})
})

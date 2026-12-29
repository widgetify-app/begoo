import { useEffect, useState } from 'react'
import { t } from '@/common/i18n'

const WORD_EVERY = 320
const REST_WORDS = 7

const LINES = [
	t('welcome.sampleMeeting'),
	t('welcome.sampleHome'),
	t('welcome.sampleFigma'),
]

export function prefersCalm(): boolean {
	return matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function useDemoLine(isRunning: boolean) {
	const [place, setPlace] = useState({ line: 0, words: 0 })
	const words = LINES[place.line].split(' ')

	useEffect(() => {
		if (!isRunning || prefersCalm()) return

		const timer = setInterval(() => {
			setPlace(({ line, words: shown }) => {
				const length = LINES[line].split(' ').length + REST_WORDS
				if (shown < length) return { line, words: shown + 1 }

				return { line: (line + 1) % LINES.length, words: 0 }
			})
		}, WORD_EVERY)

		return () => clearInterval(timer)
	}, [isRunning])

	if (prefersCalm()) return { text: LINES[0], isTalking: true }

	return {
		text: words.slice(0, place.words).join(' '),
		isTalking: place.words <= words.length,
	}
}

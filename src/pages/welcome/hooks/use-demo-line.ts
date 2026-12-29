import { useEffect, useState } from 'react'
import { type MessageKey, t } from '@/common/i18n'

const WORD_EVERY = 320
const REST_WORDS = 7

const LINES: MessageKey[] = [
	'welcome.sampleMeeting',
	'welcome.sampleHome',
	'welcome.sampleFigma',
]

function wordsOf(line: number): string[] {
	return t(LINES[line]).split(' ')
}

export function prefersCalm(): boolean {
	return matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function useDemoLine(isRunning: boolean) {
	const [place, setPlace] = useState({ line: 0, words: 0 })
	const words = wordsOf(place.line)

	useEffect(() => {
		if (!isRunning || prefersCalm()) return

		const timer = setInterval(() => {
			setPlace(({ line, words: shown }) => {
				const length = wordsOf(line).length + REST_WORDS
				if (shown < length) return { line, words: shown + 1 }

				return { line: (line + 1) % LINES.length, words: 0 }
			})
		}, WORD_EVERY)

		return () => clearInterval(timer)
	}, [isRunning])

	if (prefersCalm()) return { text: t(LINES[0]), isTalking: true }

	return {
		text: words.slice(0, place.words).join(' '),
		isTalking: place.words <= words.length,
	}
}

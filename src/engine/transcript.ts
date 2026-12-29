export interface Word {
	text: string
	start: number
	end: number
}

export function toText(words: Word[]): string {
	return words
		.map((word) => word.text)
		.join(' ')
		.trim()
}

export function toFinalText(words: Word[]): string {
	return toText(words).replace(/\s*(\.{3}|…)$/, '')
}

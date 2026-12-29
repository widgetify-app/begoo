import { expect, test } from 'bun:test'
import { AudioBuffer } from '../audio-buffer'
import { toFinalText } from '../transcript'

const chunk = (value: number) => new Float32Array(8000).fill(value)

function filled(): AudioBuffer {
	const buffer = new AudioBuffer()
	for (const value of [1, 2, 3, 4]) buffer.add(chunk(value))
	return buffer
}

test('drops the sound that is already written', () => {
	const buffer = filled()
	buffer.dropUntil(1)
	expect(buffer.all()).toHaveLength(16000)
	expect(buffer.all()[0]).toBe(3)
})

test('keeps the last moments for the next sentence', () => {
	const buffer = filled()
	expect(buffer.restart(1)[0]).toBe(4)
	expect(buffer.all()).toHaveLength(8000)
})

test('removes the dots of an unfinished sentence', () => {
	const words = ['یه', 'ساعت...'].map((text) => ({ text, start: 0, end: 1 }))
	expect(toFinalText(words)).toBe('یه ساعت')
})

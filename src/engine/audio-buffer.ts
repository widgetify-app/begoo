const SAMPLES_PER_SECOND = 16000

interface Chunk {
	at: number
	samples: Float32Array<ArrayBuffer>
}

function join(chunks: Chunk[]): Float32Array<ArrayBuffer> {
	const joined = new Float32Array(chunks.reduce((n, c) => n + c.samples.length, 0))
	let offset = 0

	for (const chunk of chunks) {
		joined.set(chunk.samples, offset)
		offset += chunk.samples.length
	}

	return joined
}

export class AudioBuffer {
	#chunks: Chunk[] = []
	#heard = 0

	add(samples: Float32Array<ArrayBuffer>): void {
		this.#chunks.push({ at: this.#heard, samples: samples.slice() })
		this.#heard += samples.length
	}

	all(): Float32Array<ArrayBuffer> {
		return join(this.#chunks)
	}

	dropUntil(seconds: number): void {
		const sample = seconds * SAMPLES_PER_SECOND
		this.#chunks = this.#chunks.filter((c) => c.at + c.samples.length > sample)
	}

	restart(keepChunks: number): Float32Array<ArrayBuffer> {
		const lead = join(this.#chunks.slice(-keepChunks))
		this.#chunks = [{ at: 0, samples: lead.slice() }]
		this.#heard = lead.length

		return lead
	}
}

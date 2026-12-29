export async function isMicrophoneAllowed(): Promise<boolean> {
	return (await navigator.permissions.query({ name: 'microphone' })).state === 'granted'
}

export async function openMicrophone(
	onSamples: (samples: Float32Array<ArrayBuffer>) => void
): Promise<() => void> {
	const stream = await navigator.mediaDevices.getUserMedia({
		audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: true },
	})

	const context = new AudioContext()
	await context.audioWorklet.addModule(browser.runtime.getURL('/engine/mic.js'))

	const node = new AudioWorkletNode(context, 'mic16k')
	node.port.onmessage = (event) => onSamples(event.data)
	context.createMediaStreamSource(stream).connect(node)
	if (context.state === 'suspended') await context.resume()

	return () => {
		for (const track of stream.getTracks()) track.stop()
		context.close()
	}
}

export function volumeOf(samples: Float32Array): number {
	return Math.sqrt(samples.reduce((sum, v) => sum + v * v, 0) / samples.length)
}

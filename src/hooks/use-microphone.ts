import { useEffect, useState } from 'react'

export function useMicrophone(): PermissionState {
	const [state, setState] = useState<PermissionState>('prompt')

	useEffect(() => {
		let permission: PermissionStatus | undefined
		let isGone = false

		navigator.permissions.query({ name: 'microphone' }).then((found) => {
			if (isGone) return

			permission = found
			setState(found.state)
			found.onchange = () => setState(found.state)
		})

		return () => {
			isGone = true
			if (permission) permission.onchange = null
		}
	}, [])

	return state
}

export async function requestMicrophone(): Promise<void> {
	try {
		const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
		for (const track of stream.getTracks()) track.stop()
	} catch {}
}

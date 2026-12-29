import { useEffect, useRef, useState } from 'react'
import { POPUP_PORT } from '@/common/constants/ports'
import type { MessageKey } from '@/common/i18n'
import type { LanguageId } from '@/common/languages'
import { type DictationEvent, listen, notify } from '@/common/messages'

export function useDictation(language: LanguageId) {
	const [text, setText] = useState('')
	const [partial, setPartial] = useState('')
	const [countdown, setCountdown] = useState(0)
	const [isTalking, setIsTalking] = useState(true)
	const [status, setStatus] = useState<MessageKey>('bar.preparing')
	const latest = useRef('')

	const change = (next: string) => {
		latest.current = next
		setText(next)
	}

	const copy = async () => {
		try {
			await navigator.clipboard.writeText(latest.current)
			setStatus('popup.copied')
		} catch {
			setStatus('popup.copyByHand')
		}
	}

	const begin = () => {
		setIsTalking(true)
		setStatus('bar.preparing')
		notify('background', { type: 'start', language, fromPopup: true })
	}

	const end = (nextStatus?: MessageKey) => {
		setIsTalking(false)
		setPartial('')
		setCountdown(0)
		if (nextStatus) setStatus(nextStatus)
	}

	const receive = (event: DictationEvent) => {
		switch (event.type) {
			case 'listening':
				return setStatus('popup.autoCopy')

			case 'partial':
				if (!event.text) setCountdown(0)
				return setPartial(event.text)

			case 'countdown':
				return setCountdown(event.ms)

			case 'commit': {
				const old = latest.current
				change(old + (old && !/\s$/.test(old) ? ' ' : '') + event.text)
				copy()
				return
			}

			case 'stopped':
				return end()

			case 'needs-microphone':
			case 'error':
				return end('bar.failed')
		}
	}

	useEffect(() => {
		const port = browser.runtime.connect({ name: POPUP_PORT })
		const stopListening = listen('popup', receive)
		begin()

		return () => {
			stopListening()
			port.disconnect()
		}
	}, [])

	const stop = () => notify('background', { type: 'stop', fromPopup: true })

	return { text, partial, countdown, isTalking, status, change, copy, begin, stop }
}

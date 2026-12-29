import { getLocale, localeDirection, subscribeLocale, t } from '@/common/i18n'
import { LANGUAGES, type LanguageId, toMegabytes } from '@/common/languages'
import {
	type BackgroundRequest,
	type BarRequest,
	type BarStatus,
	type DictationEvent,
	listen,
	type Phase,
	post,
	type SiteLanguages,
} from '@/common/messages'
import { followSavedLocale, loadLocale } from '@/common/saved-locale'
import { onLocalChange, readLocal, writeSiteLanguage } from '@/common/storage'
import styles from './dictation-bar.css?inline'
import { barMarkup, liveText } from './utils/bar-markup'
import { placeBar } from './utils/bar-position'
import { type Field, focusedField, textBeforeCaret } from './utils/editable-field'
import { insertText } from './utils/insert-text'

export interface BarObserver {
	onPhase?: (phase: Phase) => void
	onLevel?: (level: number) => void
	onWrite?: () => void
}

const HOST_MARK = 'data-begoo'

const FONTS = {
	BegooArad: '/fonts/arad.woff2',
	BegooBaloo: '/fonts/baloo2.woff2',
} as const

const DONE_FOR = 2500
const FAILED_FOR = 7000
const BLUR_DELAY = 150
const MENU_HEIGHT = 230
const LEVEL_EASING = 0.6

export class DictationBar {
	#observer: BarObserver
	#cleanups: (() => void)[] = []
	#host = document.createElement('div')
	#root = this.#host.attachShadow({ mode: 'closed' })
	#box = document.createElement('div')
	#field: Field | null = null
	#language: LanguageId | undefined
	#languages: LanguageId[] = []
	#phase: Phase = 'idle'
	#isOff = false
	#hasFonts = false
	#isMenuOpen = false
	#partial = ''
	#status = ''
	#unwritten = ''
	#level = 0
	#timer: ReturnType<typeof setTimeout> | undefined

	constructor(observer: BarObserver = {}) {
		this.#observer = observer

		for (const old of document.querySelectorAll(`[${HOST_MARK}]`)) old.remove()

		this.#host.setAttribute(HOST_MARK, '')

		this.#host.style.cssText =
			'all:initial;position:fixed;z-index:2147483647;left:0;top:0;display:none'

		const sheet = new CSSStyleSheet()
		sheet.replaceSync(styles)
		this.#root.adoptedStyleSheets = [sheet]
		this.#root.append(this.#box)
	}

	start(): void {
		this.#root.addEventListener('mousedown', (event) => {
			if (!(event.target instanceof HTMLTextAreaElement)) event.preventDefault()
		})

		this.#root.addEventListener('click', (event) => this.#onClick(event))
		this.#on(document, 'focusin', () => this.#onFocus())
		this.#on(document, 'focusout', () => setTimeout(() => this.#onBlur(), BLUR_DELAY))
		this.#on(window, 'scroll', () => this.#place(), { passive: true, capture: true })
		this.#on(window, 'resize', () => this.#place())

		this.#cleanups.push(
			followSavedLocale(),
			subscribeLocale(() => this.#draw()),
			listen('bar', (request) => this.#onRequest(request)),
			onLocalChange(['off'], () => this.#readOff()),
			onLocalChange(['mine', 'main'], () => this.#onLibraryChange())
		)

		loadLocale().then(() => this.#readOff())
	}

	destroy(): void {
		for (const cleanup of this.#cleanups) cleanup()
		clearTimeout(this.#timer)
		this.#field = null
		this.#isOff = true
		this.#host.remove()
	}

	#on(
		target: EventTarget,
		type: string,
		handler: () => void,
		options?: AddEventListenerOptions
	): void {
		target.addEventListener(type, handler, options)
		this.#cleanups.push(() => target.removeEventListener(type, handler, options))
	}

	async #ask(request: BackgroundRequest): Promise<unknown> {
		if (!browser.runtime?.id) {
			this.destroy()
			return null
		}

		return post('background', request).catch(() => null)
	}

	#onRequest(request: BarRequest): BarStatus | undefined {
		if (request.type === 'event') this.#onDictation(request.event)
		else if (request.type === 'toggle') this.#toggle()
		else {
			return {
				host: location.hostname,
				off: this.#isOff,
				phase: this.#phase,
				hasField: focusedField() !== null,
			}
		}
	}

	async #toggle(): Promise<void> {
		if (this.#phase === 'listening') {
			this.#stop()
			return
		}

		const field = focusedField()
		if (this.#phase !== 'idle' || this.#isOff || !field) return

		this.#field = field
		await this.#readLanguages()
		this.#begin(this.#language)
	}

	async #readOff(): Promise<void> {
		this.#isOff = ((await readLocal('off')) ?? []).includes(location.hostname)

		if (this.#isOff) this.#hide()
		else this.#onFocus()
	}

	async #onLibraryChange(): Promise<void> {
		await this.#readLanguages()
		if (this.#field && this.#phase === 'idle') this.#draw()
	}

	async #readLanguages(): Promise<void> {
		const request: BackgroundRequest = {
			type: 'site-languages',
			host: location.hostname,
		}

		const answer = (await this.#ask(request)) as SiteLanguages | null
		if (!answer) return

		this.#languages = answer.ready
		if (this.#phase === 'idle' || !this.#language) this.#language = answer.current
	}

	async #onFocus(): Promise<void> {
		const field = focusedField()
		if (!field || this.#isOff || this.#phase !== 'idle') return

		this.#ask({ type: 'field-focused' })
		if (field === this.#field) return

		this.#field = field
		await this.#readLanguages()

		if (this.#field === field && this.#phase === 'idle' && !this.#isOff) this.#draw()
	}

	#onBlur(): void {
		if (this.#phase !== 'idle' || focusedField() === this.#field) return
		this.#field = null
		this.#host.style.display = 'none'
	}

	#onClick(event: Event): void {
		const button = (event.target as Element).closest('button')
		if (!button || !event.isTrusted) return

		const { action, language } = button.dataset

		if (language) this.#begin(language as LanguageId)
		else if (action === 'start') this.#begin(this.#language)
		else if (action === 'stop') this.#stop()
		else if (action === 'copy') this.#copy()
		else if (action === 'cancel') {
			this.#ask({ type: 'cancel' })
			this.#show('idle')
		} else {
			this.#isMenuOpen = action === 'menu' && !this.#isMenuOpen
			this.#draw()
			if (action === 'more') this.#ask({ type: 'open-welcome' })
		}
	}

	#begin(language: LanguageId | undefined): void {
		if (!this.#field) return

		if (!language) {
			this.#ask({ type: 'open-welcome' })
			return
		}

		this.#language = language
		this.#isMenuOpen = false
		this.#partial = ''
		this.#unwritten = ''
		writeSiteLanguage(location.hostname, language)
		this.#show('preparing')
		this.#ask({ type: 'start', language })
	}

	#stop(): void {
		this.#show('finishing')
		this.#ask({ type: 'stop' })
	}

	async #copy(): Promise<void> {
		try {
			await navigator.clipboard.writeText(this.#unwritten)
		} catch {
			this.#root.querySelector('textarea')?.select()
			document.execCommand('copy')
		}

		this.#show('done')
	}

	#onDictation(event: DictationEvent): void {
		if (!this.#field) return

		switch (event.type) {
			case 'download':
				this.#showDownload(event.got, event.total)
				break

			case 'listening':
				this.#show('listening')
				break

			case 'level':
				this.#showLevel(event.level)
				break

			case 'partial':
				this.#showPartial(event.text)
				break

			case 'countdown':
				this.#showCountdown(event.ms)
				break

			case 'commit':
				this.#write(event.text)
				break

			case 'stopped':
				if (this.#phase === 'finishing') {
					this.#show(this.#unwritten ? 'copy' : 'done')
				}

				break

			case 'needs-microphone':
				this.#show('failed', t('bar.needsMicrophone'))
				break

			case 'error':
				this.#show('failed', t('bar.failed'))
				break
		}
	}

	#showDownload(got: number, total: number): void {
		if (!this.#language) return

		this.#show(
			'preparing',
			t('bar.downloading', {
				language: t(LANGUAGES[this.#language].name),
				got: toMegabytes(got),
				total: toMegabytes(total),
			})
		)
	}

	#showLevel(level: number): void {
		this.#level += (level - this.#level) * LEVEL_EASING
		this.#box.style.setProperty('--level', this.#level.toFixed(2))
		this.#observer.onLevel?.(this.#level)
	}

	#showPartial(text: string): void {
		if (this.#phase !== 'listening') return

		this.#partial = text
		const live = this.#box.querySelector('.live')
		const label = live?.querySelector('span')
		if (label) label.textContent = liveText(text)
		if (!text) live?.classList.remove('counting')
	}

	#showCountdown(ms: number): void {
		const live = this.#box.querySelector<HTMLElement>('.live')
		if (!live) return

		live.classList.remove('counting')
		if (!ms) return

		live.getBoundingClientRect()
		live.style.setProperty('--countdown', `${ms}ms`)
		live.classList.add('counting')
	}

	#write(text: string): void {
		if (!this.#followField() || !this.#field) {
			this.#keepUnwritten(text)
			return
		}

		if (focusedField() !== this.#field) this.#field.focus({ preventScroll: true })

		const before = textBeforeCaret(this.#field)
		const space = before && !/\s$/.test(before) ? ' ' : ''

		if (insertText(this.#field, space + text)) this.#observer.onWrite?.()
		else this.#keepUnwritten(text)
	}

	#keepUnwritten(text: string): void {
		this.#unwritten += (this.#unwritten ? ' ' : '') + text
	}

	#followField(): boolean {
		if (this.#field?.isConnected) return true

		const replacement = focusedField()
		if (replacement) this.#field = replacement
		return replacement !== null
	}

	#hide(): void {
		if (this.#phase !== 'idle') this.#ask({ type: 'cancel' })
		this.#field = null
		this.#phase = 'idle'
		this.#host.style.display = 'none'
	}

	#show(phase: Phase, status = ''): void {
		this.#phase = phase
		this.#status = status
		this.#observer.onPhase?.(phase)
		this.#draw()
		clearTimeout(this.#timer)

		if (phase !== 'done' && phase !== 'failed') return

		this.#timer = setTimeout(
			() => this.#show('idle'),
			phase === 'done' ? DONE_FOR : FAILED_FOR
		)
	}

	#draw(): void {
		if (!this.#field) return
		if (!this.#host.isConnected) document.documentElement.append(this.#host)
		this.#loadFonts()

		const direction =
			this.#phase === 'listening' && this.#language
				? LANGUAGES[this.#language].direction
				: localeDirection()

		this.#host.style.display = 'block'
		this.#box.className = direction === 'ltr' ? 'root ltr' : 'root'
		this.#box.lang = getLocale()

		this.#box.innerHTML = barMarkup({
			phase: this.#phase,
			language: this.#language,
			languages: this.#languages,
			isMenuOpen: this.#isMenuOpen,
			partial: this.#partial,
			status: this.#status,
			unwritten: this.#unwritten,
		})

		this.#place()
	}

	#loadFonts(): void {
		if (this.#hasFonts) return
		this.#hasFonts = true

		for (const [name, path] of Object.entries(FONTS)) {
			const url = browser.runtime.getURL(path as (typeof FONTS)[keyof typeof FONTS])
			const face = new FontFace(name, `url(${url})`, { weight: '400 800' })

			face.load().then(
				() => document.fonts.add(face),
				() => {}
			)
		}
	}

	#place(): void {
		if (!this.#field) return

		if (!this.#followField()) {
			if (this.#phase === 'idle') this.#hide()
			return
		}

		const { left, top, visible } = placeBar(
			this.#field.getBoundingClientRect(),
			this.#box.getBoundingClientRect(),
			{ width: innerWidth, height: innerHeight },
			{
				isButton: this.#phase === 'idle',
				isLeftToRight: getComputedStyle(this.#field).direction === 'ltr',
			}
		)

		this.#host.style.transform = `translate(${left}px,${top}px)`
		this.#host.style.visibility = visible ? 'visible' : 'hidden'
		this.#box.querySelector('.menu')?.classList.toggle('below', top < MENU_HEIGHT)
	}
}

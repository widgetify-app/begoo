import { localeDirection, t } from '@/common/i18n'
import { LANGUAGES, type LanguageId } from '@/common/languages'
import type { Phase } from '@/common/messages'
import { escapeHtml } from '@/common/utils/escape-html'
import { iconMarkup } from '@/icons'

export interface BarView {
	phase: Phase
	language: LanguageId | undefined
	languages: LanguageId[]
	isMenuOpen: boolean
	partial: string
	status: string
	unwritten: string
}

const WAVE = `<span class="wave" aria-hidden="true">${'<i></i>'.repeat(5)}</span>`

function status(text: string): string {
	return `<span class="status" role="status">${escapeHtml(text)}</span>`
}

function pill(content: string): string {
	return `<div class="bar">${content}</div>`
}

function iconButton(action: string, label: string, icon: string, style = 'round') {
	return `<button class="${style}" data-action="${action}" aria-label="${label}">${icon}</button>`
}

function menu(view: BarView): string {
	const items = view.languages.map((id) => {
		const style = id === view.language ? 'current' : ''
		return `<button data-language="${id}" class="${style}">${t(LANGUAGES[id].name)}</button>`
	})

	return `<div class="menu" dir="${localeDirection()}">${items.join('')}<hr><button data-action="more">${t('bar.newLanguage')}</button></div>`
}

function listening(view: BarView): string {
	const name = view.language ? t(LANGUAGES[view.language].name) : ''
	const stop = iconButton('stop', t('bar.stop'), iconMarkup('stop'), 'round primary')
	const live = `<span class="live"><span>${escapeHtml(liveText(view.partial))}</span><u></u></span>`
	const chip = `<button class="chip" data-action="menu" aria-label="${t('bar.changeLanguage')}">${name}${iconMarkup('chevronDown', 14)}</button>`

	return pill(stop + WAVE + live + chip + cancelButton())
}

function cancelButton(): string {
	return iconButton('cancel', t('bar.cancel'), iconMarkup('close'))
}

function copyPanel(text: string): string {
	return `<div class="panel"><b>${t('bar.textReady')}</b><textarea readonly aria-label="${t('bar.text')}">${escapeHtml(text)}</textarea><button class="copy" data-action="copy">${t('bar.copy')}</button></div>`
}

export function liveText(partial: string): string {
	return partial || t('bar.listening')
}

export function barMarkup(view: BarView): string {
	switch (view.phase) {
		case 'idle':
			return iconButton('start', t('bar.start'), iconMarkup('microphone'), 'mic')

		case 'preparing':
			return pill(status(view.status || t('bar.preparing')) + cancelButton())

		case 'listening':
			return listening(view) + (view.isMenuOpen ? menu(view) : '')

		case 'finishing':
			return pill(status(t('bar.finishing')))

		case 'done':
			return pill(status(t('bar.done')))

		case 'failed':
			return pill(status(view.status))

		case 'copy':
			return copyPanel(view.unwritten)
	}
}

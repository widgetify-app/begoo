import { expect, test } from 'bun:test'
import { type BarView, barMarkup } from '../utils/bar-markup'
import { placeBar } from '../utils/bar-position'

const VIEW: BarView = {
	phase: 'listening',
	language: 'fa',
	languages: ['fa', 'en'],
	isMenuOpen: false,
	partial: '',
	status: '',
	unwritten: '',
}

const SCREEN = { width: 1000, height: 700 }
const BAR = { width: 400, height: 48 }

test('never turns speech into markup', () => {
	const live = barMarkup({ ...VIEW, partial: '<img src=x onerror=alert(1)>' })
	const panel = barMarkup({ ...VIEW, phase: 'copy', unwritten: '</textarea><script>' })
	expect(live).not.toContain('<img')
	expect(panel).not.toContain('<script>')
})

test('offers only the languages that are ready', () => {
	const menu = barMarkup({ ...VIEW, isMenuOpen: true })
	expect(menu.match(/data-language="\w+"/g)).toHaveLength(2)
})

test('opens above the field when there is no room below', () => {
	const field = { top: 640, bottom: 688, left: 100, right: 800 }
	const place = placeBar(field, BAR, SCREEN, { isButton: false, isLeftToRight: false })
	expect(place).toEqual({ left: 112, top: 584, visible: true })
})

test('moves to the other side for left to right text and stays on screen', () => {
	const field = { top: 100, bottom: 150, left: 0, right: 300 }
	const place = placeBar(field, BAR, SCREEN, { isButton: false, isLeftToRight: true })
	expect(place.left).toBe(4)
})

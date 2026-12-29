import { afterEach, expect, test } from 'bun:test'
import { getLocale, localeDirection, setLocale, t } from '@/common/i18n'
import { en } from '@/common/i18n/en'
import { fa } from '@/common/i18n/fa'
import { DEFAULT_LOCALE } from '@/common/i18n/locale'
import { firstLanguages, LANGUAGE_IDS, toMegabytes } from '@/common/languages'

const VALUES = { language: 'X', got: '3', total: '34' }
const placeholders = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort()

afterEach(() => setLocale(DEFAULT_LOCALE))

test('starts in English', () => {
	expect(getLocale()).toBe('en')
	expect(localeDirection()).toBe('ltr')
	expect(t('bar.downloading', VALUES)).toBe('Getting X, 3 of 34 MB')
})

test('switches the text, the direction and the digits to Persian', () => {
	setLocale('fa')
	expect(localeDirection()).toBe('rtl')
	expect(t('bar.stop')).toBe('تمومش کن')
	expect(toMegabytes(34 * 1024 * 1024)).toBe('۳۴')
})

test('both languages have the same messages with the same blanks', () => {
	expect(Object.keys(fa).sort()).toEqual(Object.keys(en).sort())

	for (const key of Object.keys(en) as (keyof typeof en)[]) {
		expect(placeholders(fa[key])).toEqual(placeholders(en[key]))
	}
})

test('no English message has Persian in it', () => {
	for (const text of Object.values(en)) expect(text).not.toMatch(/[آ-ی]/)
})

test('Persian follows the writing rules', () => {
	for (const text of Object.values(fa)) {
		expect(text).not.toMatch(/\u064b/)
		expect(text).not.toMatch(/[.!]$/)
	}
})

test('every language offered first exists', () => {
	for (const locale of ['en', 'fa'] as const) {
		setLocale(locale)
		expect(new Set(firstLanguages()).size).toBe(6)
		for (const id of firstLanguages()) expect(LANGUAGE_IDS).toContain(id)
	}
})

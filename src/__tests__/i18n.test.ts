import { expect, test } from 'bun:test'
import { t } from '@/common/i18n'
import { fa } from '@/common/i18n/fa'

test('fills in the values', () => {
	const text = t('bar.downloading', { language: 'فارسی', got: '۳', total: '۳۴' })
	expect(text).toBe('فارسی آماده میشه، ۳ از ۳۴ مگابایت')
})

test('follows the Persian writing rules', () => {
	for (const text of Object.values(fa)) {
		expect(text).not.toMatch(/\u064b/)
		expect(text).not.toMatch(/[.!]$/)
	}
})

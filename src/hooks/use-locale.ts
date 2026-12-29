import { useLayoutEffect, useSyncExternalStore } from 'react'
import { getLocale, LOCALES, type Locale, subscribeLocale, t } from '@/common/i18n'

export function useLocale(): Locale {
	const locale = useSyncExternalStore(subscribeLocale, getLocale)

	useLayoutEffect(() => {
		document.documentElement.lang = locale
		document.documentElement.dir = LOCALES[locale].direction
		document.title = t('popup.name')
	}, [locale])

	return locale
}

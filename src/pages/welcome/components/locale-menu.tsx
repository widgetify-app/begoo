import { type FocusEvent, type KeyboardEvent, useRef, useState } from 'react'
import { LOCALES, type Locale, t } from '@/common/i18n'
import { saveLocale } from '@/common/saved-locale'
import { cn } from '@/common/utils/cn'
import { useLocale } from '@/hooks/use-locale'
import { Icon } from '@/icons'

const CHOICES = Object.keys(LOCALES) as Locale[]

export function LocaleMenu() {
	const locale = useLocale()
	const [isOpen, setIsOpen] = useState(false)
	const button = useRef<HTMLButtonElement>(null)

	const choose = (picked: Locale) => {
		saveLocale(picked)
		setIsOpen(false)
		button.current?.focus()
	}

	const closeOnEscape = (event: KeyboardEvent) => {
		if (event.key !== 'Escape') return
		setIsOpen(false)
		button.current?.focus()
	}

	const closeOutside = (event: FocusEvent) => {
		if (!event.currentTarget.contains(event.relatedTarget)) setIsOpen(false)
	}

	return (
		<nav
			aria-label={t('welcome.interfaceLanguage')}
			onKeyDown={closeOnEscape}
			onBlur={closeOutside}
			className="relative"
		>
			<button
				ref={button}
				type="button"
				aria-label={`${t('welcome.interfaceLanguage')}: ${LOCALES[locale].name}`}
				aria-expanded={isOpen}
				onClick={() => setIsOpen(!isOpen)}
				className="focus-ring flex h-10 items-center gap-2 rounded-full bg-surface px-4 font-medium hover:bg-fill-2"
			>
				<Icon name="globe" />
				<span lang={locale}>{LOCALES[locale].name}</span>
				<Icon name="chevronDown" size={14} />
			</button>
			{isOpen && (
				<ul className="absolute end-0 top-12 z-10 grid min-w-40 gap-0.5 rounded-2xl border border-line bg-surface p-2 shadow-xl">
					{CHOICES.map((choice) => (
						<li key={choice}>
							<button
								type="button"
								lang={choice}
								aria-current={choice === locale}
								onClick={() => choose(choice)}
								className={cn(
									'focus-ring flex h-10 w-full items-center gap-2 rounded-xl px-3 text-start font-medium hover:bg-fill',
									choice === locale && 'bg-brand-fill text-brand'
								)}
							>
								<span className="flex-1">{LOCALES[choice].name}</span>
								{choice === locale && <Icon name="check" size={16} />}
							</button>
						</li>
					))}
				</ul>
			)}
		</nav>
	)
}

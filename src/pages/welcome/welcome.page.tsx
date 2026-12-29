import { t } from '@/common/i18n'
import { LANGUAGES } from '@/common/languages'
import { useLocale } from '@/hooks/use-locale'
import { useMicrophone } from '@/hooks/use-microphone'
import { LocaleMenu } from './components/locale-menu'
import { LanguagePicker } from './components/language-picker'
import { MicrophoneCard } from './components/microphone-card'
import { TryStage } from './components/try-stage'
import { useLibrary } from './hooks/use-library'

export function WelcomePage() {
	useLocale()
	const library = useLibrary()
	const microphone = useMicrophone()
	const hasLanguage = library.ready.length > 0
	const [coming] = library.asked

	return (
		<main className="mx-auto min-h-screen max-w-400 bg-surface-3 md:grid md:grid-cols-2">
			<div className="flex w-full max-w-180 flex-col gap-8 justify-self-end px-4 py-8 md:px-8 md:py-10 xl:px-14 xl:py-12">
				<header className="flex items-center gap-3 font-bold text-sm">
					<img src="/icons/icon128.png" alt="" className="size-9" />
					<span className="flex-1">{t('welcome.brand')}</span>
					<LocaleMenu />
				</header>
				<div>
					<h1 className="font-bold text-[32px] leading-snug xl:text-[40px]">
						{t('welcome.title')}
					</h1>
					<p className="text-base text-fg-muted leading-relaxed">
						{t('welcome.lead')}
					</p>
				</div>
				<LanguagePicker library={library} />
				<MicrophoneCard state={microphone} isNext={hasLanguage} />
			</div>
			<TryStage
				isReady={hasLanguage && microphone === 'granted'}
				hasLanguage={hasLanguage}
				comingLanguage={coming && t(LANGUAGES[coming].name)}
			/>
		</main>
	)
}

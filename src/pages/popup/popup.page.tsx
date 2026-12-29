import { useState } from 'react'
import { t } from '@/common/i18n'
import { notify } from '@/common/messages'
import { Button } from '@/components/ui'
import { useLocale } from '@/hooks/use-locale'
import { useMicrophone } from '@/hooks/use-microphone'
import { DictationPanel } from './components/dictation-panel'
import { SitePanel } from './components/site-panel'
import { usePage } from './hooks/use-page'

function SetupPanel({ hasLanguage }: { hasLanguage: boolean }) {
	const openWelcome = () => {
		notify('background', { type: 'open-welcome' })
		window.close()
	}

	return (
		<>
			<p className="rounded-xl bg-fill px-4 py-3 text-center">
				{t(hasLanguage ? 'popup.microphoneHint' : 'popup.pickLanguageHint')}
			</p>
			<Button onClick={openWelcome} className="h-12 w-full text-[15px]">
				{t(hasLanguage ? 'popup.microphone' : 'popup.pickLanguage')}
			</Button>
		</>
	)
}

export function PopupPage() {
	useLocale()
	const { state, refresh } = usePage()
	const microphone = useMicrophone()
	const [isDictating, setIsDictating] = useState(false)
	const hasLanguage = state !== null && state.ready.length > 0
	const isSetUp = hasLanguage && microphone === 'granted'

	return (
		<main className="grid w-85 gap-3 bg-surface p-4 text-sm leading-relaxed">
			<header className="flex items-center gap-2 font-bold text-base">
				<img src="/icons/icon128.png" alt="" className="size-7" />
				{t('popup.name')}
			</header>
			{state && !isSetUp && <SetupPanel hasLanguage={hasLanguage} />}
			{state && isSetUp && !isDictating && (
				<SitePanel
					state={state}
					onRefresh={refresh}
					onDictate={() => setIsDictating(true)}
				/>
			)}
			{isDictating && state?.language && (
				<DictationPanel language={state.language} />
			)}
		</main>
	)
}

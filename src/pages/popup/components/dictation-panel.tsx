import type { CSSProperties } from 'react'
import { t } from '@/common/i18n'
import { LANGUAGES, type LanguageId } from '@/common/languages'
import { cn } from '@/common/utils/cn'
import { Button } from '@/components/ui'
import { Icon } from '@/icons'
import { useDictation } from '../hooks/use-dictation'

export function DictationPanel({ language }: { language: LanguageId }) {
	const dictation = useDictation(language)
	const { direction } = LANGUAGES[language]

	return (
		<>
			<div className="grid gap-1 rounded-2xl border border-line p-3">
				<textarea
					id="said"
					aria-label={t('bar.text')}
					placeholder={t('bar.listening')}
					dir={dictation.text ? direction : undefined}
					value={dictation.text}
					onChange={(event) => dictation.change(event.target.value)}
					className="h-28 w-full resize-none leading-[1.8] outline-none placeholder:text-fg-muted"
				/>
				<p
					dir={direction}
					className="relative flex h-7 justify-end overflow-hidden text-fg-muted after:flex-1"
				>
					<span className="shrink-0 whitespace-nowrap">
						{dictation.partial}
					</span>
					<u
						key={dictation.countdown}
						style={
							{ '--countdown': `${dictation.countdown}ms` } as CSSProperties
						}
						className={cn(
							'absolute inset-x-0 bottom-0 h-0.75 [transform:scaleX(0)] rounded-full bg-brand',
							direction === 'rtl' ? 'origin-right' : 'origin-left',
							dictation.countdown > 0 &&
								'animate-[drain_var(--countdown)_linear_forwards,wait_.5s_ease-in-out_calc(var(--countdown)+.15s)_infinite_alternate]'
						)}
					/>
				</p>
			</div>
			<p role="status" className="min-h-5 text-center text-fg-muted text-xs">
				{t(dictation.status)}
			</p>
			<div className="grid grid-cols-2 gap-2">
				<Button
					onClick={dictation.isTalking ? dictation.stop : dictation.begin}
					className="h-12 px-2"
				>
					<Icon name={dictation.isTalking ? 'stop' : 'microphone'} />
					{t(dictation.isTalking ? 'bar.stop' : 'popup.continue')}
				</Button>
				<Button
					variant="soft"
					disabled={!dictation.text}
					onClick={dictation.copy}
					className="h-12 px-2"
				>
					{t('bar.copy')}
				</Button>
			</div>
		</>
	)
}

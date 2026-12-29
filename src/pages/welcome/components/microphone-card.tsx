import { t } from '@/common/i18n'
import { cn } from '@/common/utils/cn'
import { Button } from '@/components/ui'
import { requestMicrophone } from '@/hooks/use-microphone'
import { Icon } from '@/icons'

interface MicrophoneCardProps {
	state: PermissionState
	isNext: boolean
}

export function MicrophoneCard({ state, isNext }: MicrophoneCardProps) {
	const isOn = state === 'granted'

	return (
		<section
			aria-labelledby="microphone"
			className={cn(
				'flex flex-wrap items-center gap-4 rounded-2xl bg-surface px-6 py-5',
				isNext && !isOn && 'ring-2 ring-brand'
			)}
		>
			<div className="min-w-0 flex-1">
				<h2 id="microphone" className="font-bold text-lg leading-relaxed">
					{t(isOn ? 'welcome.microphone' : 'welcome.turnOnMicrophone')}
				</h2>
				<p className="text-fg-muted text-sm leading-relaxed">
					{t(
						state === 'denied'
							? 'welcome.microphoneDenied'
							: 'welcome.private'
					)}
				</p>
			</div>
			{isOn ? (
				<span className="flex items-center gap-2 font-bold text-brand text-sm">
					<Icon name="check" />
					{t('welcome.isOn')}
				</span>
			) : (
				<Button onClick={requestMicrophone} className="text-sm">
					{t('welcome.turnOn')}
				</Button>
			)}
		</section>
	)
}

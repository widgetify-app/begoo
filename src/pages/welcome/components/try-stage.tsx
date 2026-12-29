import { useEffect, useRef, useState } from 'react'
import { t } from '@/common/i18n'
import type { Phase } from '@/common/messages'
import { DictationBar } from '@/features/dictation-bar/dictation-bar'
import { prefersCalm, useDemoLine } from '../hooks/use-demo-line'
import { SoundWave, type SoundWaveHandle } from './sound-wave'

interface TryStageProps {
	isReady: boolean
	hasLanguage: boolean
	comingLanguage: string | undefined
}

const WAVE_EVERY = 110
const QUIET_AFTER = 300
const DEMO_LEVEL = 0.85

const PAPER =
	'mb-14 block h-32 w-full max-w-130 rounded-[20px] bg-surface px-5 py-4.5 text-fg-strong text-lg leading-[1.8]'

function messageFor(stage: TryStageProps, phase: Phase, hasWritten: boolean) {
	if (stage.isReady && phase === 'listening') {
		return [t('welcome.stageTalking'), t('welcome.stageTalkingHint')]
	}

	if (stage.isReady && hasWritten) {
		return [t('welcome.stageDone'), t('welcome.stageDoneHint')]
	}

	if (stage.isReady) return [t('welcome.stageTry'), t('welcome.stageTryHint')]
	if (stage.hasLanguage) return [t('welcome.stageIdle'), t('welcome.stageMicrophone')]

	return [
		t('welcome.stageIdle'),
		stage.comingLanguage
			? t('welcome.stageComing', { language: stage.comingLanguage })
			: t('welcome.stagePick'),
	]
}

export function TryStage(props: TryStageProps) {
	const { isReady } = props
	const wave = useRef<SoundWaveHandle>(null)
	const field = useRef<HTMLTextAreaElement>(null)
	const heardAt = useRef(0)
	const [phase, setPhase] = useState<Phase>('idle')
	const [hasWritten, setHasWritten] = useState(false)
	const [isEmpty, setIsEmpty] = useState(true)
	const demo = useDemoLine(!isReady)
	const [title, hint] = messageFor(props, phase, hasWritten)

	useEffect(() => {
		const bar = new DictationBar({
			onPhase: setPhase,
			onWrite: () => setHasWritten(true),
			onLevel: (level) => {
				heardAt.current = performance.now()
				wave.current?.show(level, heardAt.current / 1000)
			},
		})

		bar.start()
		return () => bar.destroy()
	}, [])

	useEffect(() => {
		if (isReady) field.current?.focus({ preventScroll: true })
	}, [isReady])

	useEffect(() => {
		if (prefersCalm() && !isReady) {
			wave.current?.show(DEMO_LEVEL, 1)
			return
		}

		const timer = setInterval(() => {
			const now = performance.now()

			if (!isReady) wave.current?.show(demo.isTalking ? DEMO_LEVEL : 0, now / 1000)
			else if (now - heardAt.current > QUIET_AFTER) wave.current?.show(0, 0)
		}, WAVE_EVERY)

		return () => clearInterval(timer)
	}, [isReady, demo.isTalking])

	return (
		<aside
			aria-label={t('welcome.try')}
			className="h-140 px-4 pb-4 md:sticky md:top-0 md:h-screen md:py-6 md:ps-0 md:pe-6"
		>
			<div className="flex h-full flex-col items-center justify-center gap-6 overflow-hidden rounded-[32px] bg-brand px-4 py-8 text-on-brand md:gap-10 md:p-10">
				<SoundWave ref={wave} />
				<div role="status" className="grid gap-1 text-center font-bold">
					<h2 className="text-[26px] leading-normal">{title}</h2>
					<p className="text-lg leading-relaxed">{hint}</p>
				</div>
				{isReady ? (
					<textarea
						ref={field}
						dir={isEmpty ? undefined : 'auto'}
						onInput={(event) => setIsEmpty(!event.currentTarget.value)}
						aria-label={t('welcome.try')}
						placeholder={t('welcome.tryPlaceholder')}
						className={`${PAPER} resize-none placeholder:text-fg-muted focus:outline-4 focus:outline-on-brand-ring`}
					/>
				) : (
					<div aria-hidden="true" className={PAPER}>
						{demo.text}
						<span className="ms-0.5 inline-block h-[1.1em] w-0.5 animate-[blink_1s_steps(2)_infinite] bg-brand align-[-0.15em] motion-reduce:animate-none" />
					</div>
				)}
			</div>
		</aside>
	)
}

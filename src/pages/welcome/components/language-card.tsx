import type { CSSProperties } from 'react'
import { t } from '@/common/i18n'
import {
	LANGUAGES,
	type LanguageId,
	PACKS,
	packOf,
	toMegabytes,
} from '@/common/languages'
import { cn } from '@/common/utils/cn'
import { Icon } from '@/icons'
import type { LibraryControls } from '../hooks/use-library'

interface LanguageCardProps {
	id: LanguageId
	library: LibraryControls
}

type CardState = 'ready' | 'busy' | 'failed' | 'available'

function stateOf(id: LanguageId, library: LibraryControls): CardState {
	if (library.ready.includes(id)) return 'ready'
	if (library.asked.includes(id)) return 'busy'
	return library.failed.includes(id) ? 'failed' : 'available'
}

function noteOf(id: LanguageId, state: CardState, library: LibraryControls): string {
	const pack = packOf(id)
	const total = toMegabytes(PACKS[pack].size)

	switch (state) {
		case 'ready':
			return library.main === id && library.ready.length > 1
				? t('welcome.main')
				: t('welcome.ready')

		case 'busy':
			return t('welcome.progress', {
				got: toMegabytes(library.progress[pack]?.got ?? 0),
				total,
			})

		case 'failed':
			return t('welcome.interrupted')

		case 'available':
			return library.packs.includes(pack)
				? t('welcome.noDownload')
				: t('welcome.size', { size: total })
	}
}

function labelOf(name: string, note: string, state: CardState): string {
	if (state === 'ready')
		return t('welcome.languageState', { language: name, state: note })

	if (state === 'busy') return t('welcome.downloadingLanguage', { language: name })
	return t('welcome.downloadLanguage', { language: name })
}

export function LanguageCard({ id, library }: LanguageCardProps) {
	const { greeting, direction, name: nameKey } = LANGUAGES[id]
	const name = t(nameKey)
	const state = stateOf(id, library)
	const note = noteOf(id, state, library)
	const pack = packOf(id)
	const got = library.progress[pack]?.got ?? 0
	const share = state === 'busy' ? got / PACKS[pack].size : 0

	const pick = () => (state === 'ready' ? library.makeMain(id) : library.download(id))

	return (
		<li
			data-language={id}
			data-state={state}
			className="group relative min-w-0 overflow-hidden rounded-2xl bg-surface"
		>
			<span
				className="absolute inset-0 scale-x-(--share) ltr:origin-left rtl:origin-right bg-brand-fill transition-transform duration-200 ease-linear"
				style={{ '--share': share } as CSSProperties}
			/>
			<button
				type="button"
				onClick={pick}
				aria-label={labelOf(name, note, state)}
				aria-pressed={state === 'ready' ? library.main === id : undefined}
				className={cn(
					'focus-ring relative flex h-30 w-full flex-col justify-between rounded-2xl border-2 border-transparent px-4 py-3 text-start transition-colors focus-visible:-outline-offset-2',
					state === 'ready' && 'border-brand',
					state === 'busy' && 'cursor-default border-brand-fill',
					(state === 'available' || state === 'failed') && 'hover:border-fill-2'
				)}
			>
				<span
					className={cn(
						'w-full overflow-hidden whitespace-nowrap text-start font-bold text-[26px] leading-normal',
						state === 'ready' && 'text-brand'
					)}
				>
					<bdi dir={direction}>{greeting}</bdi>
				</span>
				<span className="flex w-full items-end justify-between gap-2">
					<span>
						<b className="block text-[13px] leading-relaxed">{name}</b>
						<small
							className={cn(
								'block text-fg-muted text-xs leading-relaxed',
								state === 'failed' && 'text-danger'
							)}
						>
							{note}
						</small>
					</span>
					{state === 'ready' && <Icon name="check" className="text-brand" />}
					{(state === 'available' || state === 'failed') && (
						<Icon name="download" />
					)}
				</span>
			</button>
			{state === 'busy' && (
				<CornerButton
					icon="close"
					label={t('welcome.stopDownload', { language: name })}
					onClick={() => library.cancel(id)}
				/>
			)}
			{state === 'ready' && (
				<CornerButton
					icon="trash"
					label={t('welcome.removeLanguage', { language: name })}
					onClick={() => library.remove(id)}
					className="opacity-0 focus-visible:opacity-100 group-hover:opacity-100 pointer-coarse:opacity-100"
				/>
			)}
		</li>
	)
}

interface CornerButtonProps {
	icon: 'close' | 'trash'
	label: string
	onClick: () => void
	className?: string
}

function CornerButton({ icon, label, onClick, className }: CornerButtonProps) {
	return (
		<button
			type="button"
			aria-label={label}
			onClick={onClick}
			className={cn(
				'focus-ring absolute end-2 top-2 grid size-8 place-items-center rounded-full text-fg-muted hover:bg-fill-2',
				className
			)}
		>
			<Icon name={icon} />
		</button>
	)
}

import { t } from '@/common/i18n'
import { LANGUAGES, type LanguageId } from '@/common/languages'
import { cn } from '@/common/utils/cn'
import { Icon } from '@/icons'

interface LanguageListProps {
	languages: LanguageId[]
	current: LanguageId | undefined
	onPick: (language: LanguageId) => void
	onAdd: () => void
}

const ROW =
	'focus-ring flex min-h-10 w-full items-center gap-2 rounded-xl px-3 text-start hover:bg-fill focus-visible:-outline-offset-2'

export function LanguageList({ languages, current, onPick, onAdd }: LanguageListProps) {
	return (
		<div>
			<p id="language" className="px-3 text-fg-muted text-xs leading-relaxed">
				{t('popup.language')}
			</p>
			<fieldset
				aria-labelledby="language"
				className="grid max-h-52 gap-0.5 overflow-auto"
			>
				{languages.map((id) => (
					<label
						key={id}
						data-language={id}
						className={cn(
							ROW,
							'cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-brand',
							id === current &&
								'bg-brand-fill font-bold text-brand hover:bg-brand-fill'
						)}
					>
						<input
							type="radio"
							name="language"
							checked={id === current}
							onChange={() => onPick(id)}
							className="sr-only"
						/>
						<span className="min-w-0 flex-1 truncate">
							{t(LANGUAGES[id].name)}
						</span>
						{id === current && <Icon name="check" size={16} />}
					</label>
				))}
			</fieldset>
			<button
				type="button"
				onClick={onAdd}
				className={cn(ROW, 'font-bold text-brand')}
			>
				<Icon name="plus" size={16} />
				{t('bar.newLanguage')}
			</button>
		</div>
	)
}

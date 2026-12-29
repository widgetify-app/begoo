import { useState } from 'react'
import { t } from '@/common/i18n'
import { LANGUAGE_IDS, type LanguageId } from '@/common/languages'
import type { LibraryControls } from '../hooks/use-library'
import { LanguageCard } from './language-card'

const FIRST: LanguageId[] = ['fa', 'enfa', 'en', 'ar', 'ckb', 'tr']

export function LanguagePicker({ library }: { library: LibraryControls }) {
	const [showsAll, setShowsAll] = useState(false)

	const shown = LANGUAGE_IDS.filter(
		(id) =>
			showsAll ||
			FIRST.includes(id) ||
			library.ready.includes(id) ||
			library.asked.includes(id)
	)

	return (
		<section aria-labelledby="languages" className="grid gap-4">
			<div>
				<h2 id="languages" className="font-bold text-lg leading-relaxed">
					{t('welcome.languages')}
				</h2>
				<p className="text-fg-muted text-sm leading-relaxed">
					{t('welcome.languagesHint')}
				</p>
			</div>
			<ul className="grid grid-cols-2 gap-3 xl:grid-cols-3">
				{shown.map((id) => (
					<LanguageCard key={id} id={id} library={library} />
				))}
			</ul>
			{!showsAll && (
				<button
					type="button"
					onClick={() => setShowsAll(true)}
					className="focus-ring justify-self-start rounded-lg px-2 py-1 font-bold text-brand text-sm"
				>
					{t('welcome.moreLanguages')}
				</button>
			)}
		</section>
	)
}

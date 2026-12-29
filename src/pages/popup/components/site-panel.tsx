import { t } from '@/common/i18n'
import type { LanguageId } from '@/common/languages'
import { notify, type Phase } from '@/common/messages'
import { readLocal, writeLocal, writeSiteLanguage } from '@/common/storage'
import { Button, Toggle } from '@/components/ui'
import { Icon } from '@/icons'
import type { PageState } from '../hooks/use-page'
import { askBar, requestAccess } from '../utils/connect-page'
import { type PageConnection, REFUSAL_HINTS } from '../utils/page-connection'
import { LanguageList } from './language-list'

const ACTIVE: Phase[] = ['preparing', 'listening', 'finishing']

interface SitePanelProps {
	state: PageState
	onRefresh: () => void
	onDictate: () => void
}

function hintFor(page: PageConnection): string {
	if (!page.isConnected) return t(REFUSAL_HINTS[page.refusal])
	return t(page.status.off ? 'popup.hintOff' : 'popup.hintField')
}

export function SitePanel({ state, onRefresh, onDictate }: SitePanelProps) {
	const { tabId, page, ready, language } = state
	const site = page.isConnected ? page.status : null
	const isBusy = site !== null && ACTIVE.includes(site.phase)
	const canWriteOnPage = isBusy || (site?.hasField && !site.off)
	const needsAccess = !page.isConnected && page.refusal === 'no-access'

	const toggleOnPage = async () => {
		if (!page.isConnected) return
		await askBar(tabId, page.frameId, { type: 'toggle' })
		window.close()
	}

	const allow = async () => {
		if (await requestAccess()) onRefresh()
	}

	const pick = async (picked: LanguageId) => {
		if (site) await writeSiteLanguage(site.host, picked)
		await writeLocal({ main: picked })
		onRefresh()
	}

	const openWelcome = () => {
		notify('background', { type: 'open-welcome' })
		window.close()
	}

	const switchSite = async (host: string, isOff: boolean) => {
		const off = (await readLocal('off')) ?? []
		await writeLocal({ off: isOff ? off.filter((h) => h !== host) : [...off, host] })
	}

	return (
		<>
			{canWriteOnPage ? (
				<Button onClick={toggleOnPage} className="h-12 w-full text-[15px]">
					<Icon name={isBusy ? 'stop' : 'microphone'} />
					{t(isBusy ? 'bar.stop' : 'popup.start')}
				</Button>
			) : (
				<>
					{needsAccess && (
						<Button onClick={allow} className="h-12 w-full text-[15px]">
							{t('popup.allow')}
						</Button>
					)}
					<Button
						variant={needsAccess ? 'soft' : 'primary'}
						onClick={onDictate}
						className="h-12 w-full text-[15px]"
					>
						<Icon name="microphone" />
						{t('popup.talkHere')}
					</Button>
					<p className="min-h-5 text-center text-fg-muted text-xs leading-relaxed">
						{hintFor(page)}
					</p>
				</>
			)}
			<LanguageList
				languages={ready}
				current={language}
				onPick={pick}
				onAdd={openWelcome}
			/>
			{site && site.host !== browser.runtime.id && (
				<>
					<hr className="mx-3 border-line" />
					<Toggle
						isOn={!site.off}
						onToggle={() => switchSite(site.host, site.off)}
					>
						{t('popup.onThisSite')}
						<small className="block truncate text-fg-muted text-xs">
							<bdi dir="ltr">{site.host}</bdi>
						</small>
					</Toggle>
				</>
			)}
		</>
	)
}

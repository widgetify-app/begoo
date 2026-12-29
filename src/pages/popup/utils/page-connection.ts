import type { MessageKey } from '@/common/i18n'
import type { BarStatus } from '@/common/messages'

export type Refusal = 'no-access' | 'paused' | 'closed' | 'unreachable'

export type PageConnection =
	| { isConnected: true; status: BarStatus; frameId: number }
	| { isConnected: false; refusal: Refusal }

const CLOSED_PAGE =
	/chrome(-extension)?:|chrome-untrusted|edge:|about:|gallery|webstore|different extension/i

export const REFUSAL_HINTS: Record<Refusal, MessageKey> = {
	'no-access': 'popup.hintNoAccess',
	paused: 'popup.hintPaused',
	closed: 'popup.hintClosed',
	unreachable: 'popup.hintUnreachable',
}

export function explainRefusal(hasAccess: boolean, browserError: string): Refusal {
	if (!hasAccess) return 'no-access'
	if (browserError === 'Blocked') return 'paused'
	return CLOSED_PAGE.test(browserError) ? 'closed' : 'unreachable'
}

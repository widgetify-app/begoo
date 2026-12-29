import type { ReactNode } from 'react'
import { cn } from '@/common/utils/cn'

interface ToggleProps {
	isOn: boolean
	onToggle: () => void
	children: ReactNode
}

export function Toggle({ isOn, onToggle, children }: ToggleProps) {
	return (
		<button
			type="button"
			role="switch"
			aria-checked={isOn}
			onClick={onToggle}
			className="focus-ring flex min-h-10 w-full items-center gap-2 rounded-xl px-3 py-1.5 text-start hover:bg-fill"
		>
			<span className="min-w-0 flex-1">{children}</span>
			<span
				className={cn(
					'h-6 w-10 rounded-full p-0.75 transition-colors',
					isOn ? 'bg-brand' : 'bg-fill-2'
				)}
			>
				<span
					className={cn(
						'block size-4.5 rounded-full bg-surface transition-transform',
						isOn && 'ltr:translate-x-4 rtl:-translate-x-4'
					)}
				/>
			</span>
		</button>
	)
}

import type { ButtonHTMLAttributes } from 'react'
import { cn } from '@/common/utils/cn'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
	variant?: 'primary' | 'soft'
}

const VARIANTS = {
	primary: 'bg-brand text-on-brand active:scale-[0.98]',
	soft: 'bg-fill text-fg-strong disabled:cursor-default disabled:opacity-50',
}

export function Button({ variant = 'primary', className, ...props }: ButtonProps) {
	return (
		<button
			type="button"
			className={cn(
				'focus-ring inline-flex h-11 items-center justify-center gap-2 rounded-xl px-6 font-bold',
				VARIANTS[variant],
				className
			)}
			{...props}
		/>
	)
}

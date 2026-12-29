import { type CSSProperties, type RefObject, useImperativeHandle, useRef } from 'react'

const BARS = 21

const SHAPE = Array.from(
	{ length: BARS },
	(_, index) => 0.35 + 0.65 * Math.sin(((index + 1) / (BARS + 1)) * Math.PI)
)

export interface SoundWaveHandle {
	show: (level: number, seconds: number) => void
}

export function SoundWave({ ref }: { ref: RefObject<SoundWaveHandle | null> }) {
	const box = useRef<HTMLDivElement>(null)

	useImperativeHandle(ref, () => ({
		show(level, seconds) {
			SHAPE.forEach((share, index) => {
				const wobble = 0.45 + 0.55 * Math.abs(Math.sin(seconds * 5 + index * 1.7))
				const bar = box.current?.children[index] as HTMLElement | undefined
				bar?.style.setProperty('--size', (level * share * wobble).toFixed(3))
			})
		},
	}))

	return (
		<div
			ref={box}
			aria-hidden="true"
			className="flex h-35 w-full items-center justify-center gap-1.5 md:h-50 md:gap-2.5"
		>
			{SHAPE.map((_, index) => (
				<i
					key={index}
					style={{ '--size': 0 } as CSSProperties}
					className="h-[calc(7px+130px*var(--size))] w-1.75 shrink-0 rounded-full bg-on-brand transition-[height] duration-120 ease-linear md:h-[calc(10px+190px*var(--size))] md:w-2.5"
				/>
			))}
		</div>
	)
}

import { type IconName, type IconSize, shapesOf } from './shapes'

interface IconProps {
	name: IconName
	size?: IconSize
	className?: string
}

export function Icon({ name, size = 18, className }: IconProps) {
	return (
		<svg
			viewBox="0 0 24 24"
			width={size}
			height={size}
			fill="none"
			stroke="currentColor"
			strokeWidth={2}
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
			className={className}
		>
			{shapesOf(name).map((shape, index) => {
				if ('d' in shape) return <path key={index} d={shape.d} />

				const [x, y, width, height, rx] = shape.rect

				return (
					<rect
						key={index}
						x={x}
						y={y}
						width={width}
						height={height}
						rx={rx}
						fill={shape.solid ? 'currentColor' : 'none'}
					/>
				)
			})}
		</svg>
	)
}

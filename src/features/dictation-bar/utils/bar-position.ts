interface Box {
	top: number
	bottom: number
	left: number
	right: number
}

interface Size {
	width: number
	height: number
}

export interface Position {
	left: number
	top: number
	visible: boolean
}

const EDGE = 4
const INSET = 12
const BUTTON_OVERLAP = 10
const BAR_GAP = 8

export function placeBar(
	field: Box,
	bar: Size,
	screen: Size,
	options: { isButton: boolean; isLeftToRight: boolean }
): Position {
	const below = options.isButton
		? field.bottom - BUTTON_OVERLAP
		: field.bottom + BAR_GAP

	const fitsBelow = below + bar.height <= screen.height - EDGE

	const above = options.isButton
		? field.bottom - bar.height - EDGE
		: Math.min(field.top, screen.height) - bar.height - BAR_GAP

	const start = options.isLeftToRight
		? field.right - bar.width - INSET
		: field.left + INSET

	return {
		left: Math.round(
			Math.max(EDGE, Math.min(start, screen.width - bar.width - EDGE))
		),
		top: Math.round(Math.max(EDGE, fitsBelow ? below : above)),
		visible: field.bottom >= 0 && field.top <= screen.height,
	}
}

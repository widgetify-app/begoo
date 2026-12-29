type Shape =
	| { d: string }
	| { rect: [number, number, number, number, number]; solid?: true }

export const SHAPES = {
	microphone: [{ rect: [9, 3, 6, 11, 3] }, { d: 'M5 11a7 7 0 0 0 14 0M12 18v3' }],
	stop: [{ rect: [7, 7, 10, 10, 2], solid: true }],
	close: [{ d: 'M6 6l12 12M18 6 6 18' }],
	chevronDown: [{ d: 'm6 9 6 6 6-6' }],
	check: [{ d: 'm5 12 5 5 9-10' }],
	download: [{ d: 'M12 4v11M7 11l5 5 5-5M5 20h14' }],
	trash: [{ d: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13' }],
	plus: [{ d: 'M12 5v14M5 12h14' }],
	globe: [
		{ d: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18' },
		{ d: 'M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18' },
	],
} as const satisfies Record<string, Shape[]>

export type IconName = keyof typeof SHAPES

export type IconSize = 14 | 16 | 18

export function shapesOf(name: IconName): readonly Shape[] {
	return SHAPES[name]
}

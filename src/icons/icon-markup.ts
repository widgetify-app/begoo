import { type IconName, type IconSize, shapesOf } from './shapes'

export function iconMarkup(name: IconName, size: IconSize = 18): string {
	const shapes = shapesOf(name).map((shape) => {
		if ('d' in shape) return `<path d="${shape.d}"></path>`

		const [x, y, width, height, rx] = shape.rect
		const fill = shape.solid ? 'currentColor' : 'none'
		return `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${rx}" fill="${fill}"></rect>`
	})

	return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shapes.join('')}</svg>`
}

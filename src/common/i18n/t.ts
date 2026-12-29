import { fa } from './fa'

export type MessageKey = keyof typeof fa

export function t(key: MessageKey, values: Record<string, string> = {}): string {
	return fa[key].replace(/\{(\w+)\}/g, (whole, name) => values[name] ?? whole)
}

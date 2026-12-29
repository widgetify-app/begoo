export type Field = HTMLElement

const TEXT_TYPES = new Set(['text', 'search', 'url', 'tel', 'email', ''])
const SENSITIVE = /cc-|password|one-time-code/

function isWritableInput(element: HTMLInputElement): boolean {
	const type = element.getAttribute('type')?.toLowerCase() ?? ''

	return (
		TEXT_TYPES.has(type) &&
		!element.readOnly &&
		!element.disabled &&
		!SENSITIVE.test(element.autocomplete)
	)
}

function asField(element: Element | null | undefined): Field | null {
	if (element instanceof HTMLTextAreaElement) {
		return element.readOnly || element.disabled ? null : element
	}

	if (element instanceof HTMLInputElement) {
		return isWritableInput(element) ? element : null
	}

	return element instanceof HTMLElement && element.isContentEditable ? element : null
}

export function focusedField(): Field | null {
	let element = document.activeElement

	while (element?.shadowRoot?.activeElement) {
		element = element.shadowRoot.activeElement
	}

	return asField(element)
}

export function isTextControl(
	field: Field
): field is HTMLInputElement | HTMLTextAreaElement {
	return field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement
}

export function textBeforeCaret(field: Field): string {
	if (isTextControl(field)) {
		return field.value.slice(0, field.selectionStart ?? field.value.length)
	}

	const selection = getSelection()
	if (!selection?.rangeCount) return ''

	const range = selection.getRangeAt(0).cloneRange()
	range.setStart(field, 0)
	return range.toString()
}

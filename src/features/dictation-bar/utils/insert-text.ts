import { type Field, isTextControl } from './editable-field'

function readText(field: Field): string {
	return isTextControl(field) ? field.value : (field.textContent ?? '')
}

function paste(field: Field, text: string): boolean {
	const clipboardData = new DataTransfer()
	clipboardData.setData('text/plain', text)

	const event = new ClipboardEvent('paste', {
		clipboardData,
		bubbles: true,
		cancelable: true,
		composed: true,
	})

	field.dispatchEvent(event)
	return event.defaultPrevented
}

function replaceSelection(
	field: HTMLInputElement | HTMLTextAreaElement,
	text: string
): void {
	const { selectionStart, selectionEnd } = field
	if (selectionStart === null || selectionEnd === null) return

	field.setRangeText(text, selectionStart, selectionEnd, 'end')

	field.dispatchEvent(
		new InputEvent('input', {
			bubbles: true,
			composed: true,
			inputType: 'insertText',
			data: text,
		})
	)
}

export function insertText(field: Field, text: string): boolean {
	if (!isTextControl(field) && paste(field, text)) return true

	const before = readText(field)
	field.ownerDocument.execCommand('insertText', false, text)
	if (readText(field) !== before) return true
	if (!isTextControl(field)) return false

	replaceSelection(field, text)
	return readText(field) !== before
}

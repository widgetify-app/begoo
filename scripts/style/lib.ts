import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, sep } from 'node:path'
import ts from 'typescript'

export interface SpacingViolation {
	file: string
	line: number
	rule: string
}

interface Gap {
	line: number
	insertAt: number
	rule: string
}

export function sourceFiles(root: string, folders: string[]): string[] {
	const files: string[] = []

	const walk = (dir: string) => {
		for (const name of readdirSync(dir)) {
			if (name === 'node_modules' || name === 'dist' || name === 'coverage')
				continue

			const path = join(dir, name)

			if (statSync(path).isDirectory()) walk(path)
			else if (/\.tsx?$/.test(path) && !path.endsWith('.d.ts')) files.push(path)
		}
	}

	for (const folder of folders) walk(join(root, folder))
	return files
}

export function parse(text: string, file = 'file.ts'): ts.SourceFile {
	return ts.createSourceFile(
		file,
		text,
		ts.ScriptTarget.Latest,
		true,
		file.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS
	)
}

function lineOf(sf: ts.SourceFile, pos: number): number {
	return sf.getLineAndCharacterOfPosition(pos).line
}

function isMultiLine(sf: ts.SourceFile, node: ts.Node): boolean {
	return lineOf(sf, node.getStart(sf)) !== lineOf(sf, node.getEnd())
}

function topOf(sf: ts.SourceFile, node: ts.Node): number {
	const comments = ts.getLeadingCommentRanges(sf.text, node.getFullStart())
	return comments && comments.length > 0 ? comments[0].pos : node.getStart(sf)
}

function bottomOf(sf: ts.SourceFile, node: ts.Node): number {
	const end = node.getEnd()
	const lineStart = end - sf.getLineAndCharacterOfPosition(end).character

	if (
		sf.text[end - 1] === ';' &&
		sf.text.slice(lineStart, end - 1).trim() === '' &&
		lineStart > 0
	) {
		let pos = lineStart

		while (pos > 0 && /\s/.test(sf.text[pos - 1])) pos--

		return pos
	}

	const comments = ts.getTrailingCommentRanges(sf.text, node.getEnd())

	return comments && comments.length > 0
		? comments[comments.length - 1].end
		: node.getEnd()
}

function needsGap(sf: ts.SourceFile, prev: ts.Node, next: ts.Node): boolean {
	if (ts.isImportDeclaration(prev) && ts.isImportDeclaration(next)) return false
	if (ts.isImportDeclaration(prev) || ts.isImportDeclaration(next)) return true

	return isMultiLine(sf, prev) || isMultiLine(sf, next)
}

function hasGap(sf: ts.SourceFile, prev: ts.Node, next: ts.Node): boolean {
	return lineOf(sf, topOf(sf, next)) - lineOf(sf, bottomOf(sf, prev)) >= 2
}

function sequences(sf: ts.SourceFile): ts.Node[][] {
	const found: ts.Node[][] = []

	const visit = (node: ts.Node) => {
		if (
			ts.isSourceFile(node) ||
			ts.isBlock(node) ||
			ts.isModuleBlock(node) ||
			ts.isCaseClause(node) ||
			ts.isDefaultClause(node)
		) {
			found.push(node.statements.filter((s) => !ts.isEmptyStatement(s)))
		} else if (ts.isClassDeclaration(node) || ts.isClassExpression(node)) {
			found.push([...node.members])
		}

		ts.forEachChild(node, visit)
	}

	visit(sf)

	return found
}

export function findGaps(text: string, file = 'file.ts'): Gap[] {
	const sf = parse(text, file)
	const gaps: Gap[] = []

	for (const list of sequences(sf)) {
		for (let i = 1; i < list.length; i++) {
			const prev = list[i - 1]
			const next = list[i]
			if (!needsGap(sf, prev, next) || hasGap(sf, prev, next)) continue

			const top = topOf(sf, next)
			const lineStart = top - sf.getLineAndCharacterOfPosition(top).character

			gaps.push({
				line: lineOf(sf, top) + 1,
				insertAt: lineStart,
				rule: ts.isClassLike(next.parent)
					? 'blank line between class members'
					: 'blank line around multi-line statements',
			})
		}
	}

	return gaps.sort((a, b) => a.insertAt - b.insertAt)
}

export function fixGaps(text: string, file = 'file.ts'): string {
	const newline = text.includes('\r\n') ? '\r\n' : '\n'
	let out = text

	for (const gap of [...findGaps(text, file)].reverse()) {
		out = out.slice(0, gap.insertAt) + newline + out.slice(gap.insertAt)
	}

	return out
}

export function spacingViolations(root: string, folders: string[]): SpacingViolation[] {
	const found: SpacingViolation[] = []

	for (const path of sourceFiles(root, folders)) {
		for (const gap of findGaps(readFileSync(path, 'utf8'), path)) {
			found.push({
				file: path
					.slice(root.length + 1)
					.split(sep)
					.join('/'),
				line: gap.line,
				rule: gap.rule,
			})
		}
	}

	return found
}

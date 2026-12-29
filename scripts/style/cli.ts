import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fixGaps, sourceFiles, spacingViolations } from './lib'

const ROOT = join(import.meta.dir, '..', '..')
const FOLDERS = ['src', 'background', 'entrypoints', 'scripts']

function fix(): void {
	for (const path of sourceFiles(ROOT, FOLDERS)) {
		const text = readFileSync(path, 'utf8')
		const fixed = fixGaps(text, path)
		if (fixed !== text) writeFileSync(path, fixed)
	}
}

function check(): void {
	const problems = spacingViolations(ROOT, FOLDERS)
	for (const { file, line, rule } of problems) console.error(`${file}:${line} ${rule}`)
	if (problems.length > 0) process.exit(1)
	console.log('Spacing is clean')
}

if (process.argv[2] === 'fix') fix()
else check()

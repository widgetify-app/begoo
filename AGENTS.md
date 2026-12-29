# AGENTS.md

How to work on Begoo, for people and AI agents. Begoo is a browser extension that turns speech into text on the device and writes it into any text field.

Stack: TypeScript, React 19, WXT, Tailwind 4, Biome, bun for tests. Chrome and Edge 116 or newer. The interface is in English (the default) and Persian, so it runs in both directions.

## Read first

| Before you touch | Read |
|---|---|
| Anything | This file and [README.md](README.md) |
| `src/` | [src/README.md](src/README.md): the layers, the rules and how a sentence gets written |
| `entrypoints/`, `background/`, the manifest | [entrypoints/README.md](entrypoints/README.md): the entry points, every permission and why, models on the CDN |
| `public/engine`, `public/fonts` | [THIRD-PARTY.md](THIRD-PARTY.md): sources, versions and licences |
| Anything that saves, sends or reads data | [PRIVACY.md](PRIVACY.md): what we promise people |
| `docs/` | The site on GitHub Pages: plain HTML, CSS and JS with no build. `story.js` moves the five bars between the `data-slot` places as the page scrolls. Every text is there in English and Persian. A push to `main` publishes it. |
| A release or the store page | [store/LISTING.md](store/LISTING.md): texts, images and permission reasons |

When a document and the code disagree, fix the document in the same change.

## Hard rules

| Rule | Detail |
|---|---|
| **Voice and text stay on the device** | No request may carry audio, recognised text, page content or the address of a page. No analytics. A change that breaks a sentence in `PRIVACY.md` needs the owner first. |
| **No secrets** | This repo is public. No key, token, `.env` value or storage credential, not even in a test or an example. |
| **No remote code** | Scripts and WebAssembly ship in the package. Only model files come from the CDN, checked with SHA-256. The store rejects anything else. |
| **No new permission** | A new required permission turns the extension off for everyone until they accept it. Ask the owner. `manifest.test.ts` pins the list. |
| **No keyboard shortcut** | Decided by the owner: shortcuts differ between operating systems. |
| **Design before UI** | A change people can see starts with a design the owner approves. |
| **Never rename a storage key** | The strings in `src/common/storage.ts` are saved on people's devices. |
| **No comments in code** | Name things well instead. |
| **No attribution** | No assistant or tool name in code, docs, commits or pull requests. |
| **Commit and push only when asked** | The owner says when. |

## Workflow

1. Find the cause before you change anything. Reproduce a bug first.
2. Make the smallest change that fixes it. Mention other problems you see; do not fix them unasked.
3. Add or update a test when there is logic to test.
4. Run `npm run check`. It formats, checks the spacing, types and lint, runs the tests and builds. It must be green.
5. Load `.output/chrome-mv3` in a real browser and try what you changed. The tests do not cover the microphone, inserting text or the browser's own limits.
6. Update the documents your change made wrong.
7. Report what you tested, and say plainly what you did not.

## Code

- Imports point down the layers in `src/README.md`. `architecture.test.ts` names the file that breaks this.
- The bar in `features/dictation-bar` runs in every frame of every page: no React, no new dependency, and nothing loaded before the bar is shown.
- Parts of the extension talk through `common/messages.ts` only.
- Colours come from `src/styles/tokens.css`. The bar cannot see that file, so `dictation-bar.css` repeats the few it needs. Change both.
- Leave a blank line around multi-line statements and between class members. `npm run style:fix` does it.

## Text

- Every message exists in `common/i18n/en` and `common/i18n/fa`. Check both languages and both directions.
- Call `t()` while drawing, never while a file loads.
- Write for people who are not technical. Say what happened and what to do next.
- English: short and plain, no exclamation marks.
- Persian: friendly and spoken, `رو` instead of `را`, no tanween, no full stop at the end, `میشه` written as one word.

## Writing into pages

This is the part that breaks most often.

- `insert-text.ts` sends rich editors a paste event first. Slate loses text inserted with `execCommand`.
- A site can replace its text box at any moment. Never write into a field that has left the page; Draft.js crashes. Follow the focus instead.
- Password fields, and fields marked as one-time codes or bank cards, never get the button.
- When the text cannot be written, offer it to copy. Never lose what someone said.
- After a change here, try a plain input, a textarea, a React field, Draft.js, Slate, Lexical, ProseMirror and a field inside an iframe.

## Commits

`type(scope): what changed`, with one of `feat`, `fix`, `refactor`, `perf`, `docs`, `style`, `test`, `chore`. Add a line or two only when the reason is not obvious.

## Release

1. Raise the version in `package.json`.
2. Run `npm run check`, then `npm run zip`.
3. If the screens changed, take the store images again from the real build.
4. Compare `store/LISTING.md` and `PRIVACY.md` with what the build does.
5. The owner uploads the package and presses submit.

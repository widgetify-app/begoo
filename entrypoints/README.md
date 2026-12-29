# entrypoints, background, manifest

| Entry | Is |
|---|---|
| `background.ts` | Starts the code in `background/`: requests, tabs and the offscreen page |
| `content.ts` | The dictation bar, on every page and frame |
| `offscreen/` | Microphone and recognition, with no visible page |
| `welcome/` | The page after install: languages, microphone, a place to try |
| `popup/` | The toolbar popup |

## Permissions

| Permission | Why |
|---|---|
| `<all_urls>` | To show the button next to a text field and write there, on any site |
| `scripting` | To reach tabs that were already open when the extension was installed |
| `offscreen` | The microphone and the recogniser run in an offscreen page |
| `storage`, `unlimitedStorage` | Settings, and language files of about 30 MB each |
| `clipboardWrite` | To copy the text dictated in the popup |

`src/__tests__/manifest.test.ts` pins the list. After release, a new required permission turns the extension off for everyone until they accept it.

There is no keyboard shortcut on purpose: shortcuts differ between operating systems.

## Code and models

The Chrome Web Store allows no remote code, so the engine and its `.wasm` files ship in `public/engine`. Only the models, which are data, come from the CDN. Each one is checked against the SHA-256 in `src/common/languages.ts`, and a broken download continues where it stopped.

To change a model, upload it under a new folder on the CDN and update `languages.ts`. Never replace a file in place, or older versions reject it.

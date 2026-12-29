# Third-party work

The licence in `LICENSE` covers Begoo's own code. These parts keep their own.

| Part | Where | Licence |
|---|---|---|
| [tinyasr](https://github.com/dkaraush/tinyasr), commit `c2e03f2` | `public/engine/` | Apache 2.0, in `public/engine/LICENSE.txt` |
| [TinyASR models](https://huggingface.co/TelegramMessenger/TinyASR), revision `0b8ad96c` | Downloaded from the Widgetify CDN, unchanged | Apache 2.0 |
| [Silero VAD](https://github.com/snakers4/silero-vad) | Downloaded with the models | MIT |
| [Vazirmatn](https://github.com/rastikerdar/vazirmatn) | `public/fonts/` | SIL Open Font License 1.1, in `public/fonts/OFL.txt` |

## Changes to tinyasr

`engine.js`, `helper.js` and `mic.js` come from its web demo. `engine.js` loads the helper threads from a packaged file, answers two extra messages (`peek` and `restart`) and puts a session number on its events. The `.wasm` files are unchanged.

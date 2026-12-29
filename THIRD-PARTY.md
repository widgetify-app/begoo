# Third-party work

The licence in `LICENSE` covers Begoo's own code. These parts keep their own.

| Part | Where | Licence |
|---|---|---|
| [tinyasr](https://github.com/dkaraush/tinyasr), commit `c2e03f2` | `public/engine/` | Apache 2.0, in `public/engine/LICENSE.txt` |
| [TinyASR models](https://huggingface.co/TelegramMessenger/TinyASR), revision `0b8ad96c` | Downloaded from the Widgetify CDN, unchanged | Apache 2.0 |
| [Silero VAD](https://github.com/snakers4/silero-vad) | Downloaded with the models | MIT |
| [Arad](https://github.com/MDarvishi5124/Arad), commit `434eb19` | `public/fonts/arad.woff2` | SIL Open Font License 1.1, in `public/fonts/arad-OFL.txt` |
| [Baloo 2](https://github.com/EkType/Baloo2), Latin letters only | `public/fonts/baloo2.woff2` | SIL Open Font License 1.1, in `public/fonts/baloo2-OFL.txt` |

## Changes to tinyasr

`engine.js`, `helper.js` and `mic.js` come from its web demo. `engine.js` loads the helper threads from a packaged file, answers two extra messages (`peek` and `restart`) and puts a session number on its events. The `.wasm` files are unchanged.

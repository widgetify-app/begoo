<img src="public/icons/icon128.png" alt="" width="72" />

# بگو (Begoo)

Voice typing for any website, by [Widgetify](https://widgetify.ir). See it in motion at [widgetify-app.github.io/begoo](https://widgetify-app.github.io/begoo/). Click a text field, press the microphone button next to it and talk. The text appears in the field.

- **Private.** Speech is recognised on your device. No audio is sent anywhere.
- **14 languages,** Persian first. You download only the ones you want, about 30 MB each, once. After that it works offline.
- **In English and Persian.** Change the interface language from the globe on the welcome page.
- **You see it before it is written.** The bar shows your words live. When you pause, a line runs out and the text goes into the field. Talk again and the line starts over.
- **Closed pages too.** Where the browser lets no extension in, such as another extension's new tab, you can talk in the popup and paste.

## Install

Get it from the [Chrome Web Store](https://chromewebstore.google.com/detail/idolgalocceedennmgabnngcbipdhjfj).

## Build it yourself

You need Chrome or Edge 116 or newer, Node and [Bun](https://bun.sh).

```bash
bun install
npm run build
```

Open `chrome://extensions`, turn on Developer mode, choose **Load unpacked** and pick `.output/chrome-mv3`.

## Work on it

| Command | Does |
|---|---|
| `npm run check` | Format, spacing, types, lint, tests and build |
| `npm run dev` | Runs it in a browser with reload |
| `npm run zip` | The store package |

Start with [src/README.md](src/README.md) for the layers and [entrypoints/README.md](entrypoints/README.md) for the manifest and the permissions.

## Credits and licence

Speech recognition is [tinyasr](https://github.com/dkaraush/tinyasr) with the [TinyASR models](https://huggingface.co/TelegramMessenger/TinyASR). Their licences, and the font's, are in [THIRD-PARTY.md](THIRD-PARTY.md). Begoo's own code is under the Widgetify licence in [LICENSE](LICENSE): personal, educational and research use only.

What happens to your data is in [PRIVACY.md](PRIVACY.md).

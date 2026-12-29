# src

`src/__tests__/architecture.test.ts` holds these rules, so a misplaced file fails `npm test`.

## Layers

```
pages/        the welcome page and the popup
features/     dictation-bar, the button and bar next to a field
components/   ui primitives
hooks/        React hooks shared by the pages
services/     the languages on this device
engine/       microphone, recognition, silence, model downloads
icons/ styles/
common/       messages, storage, text, the language list
```

Imports point down this list, never up. `background/` is outside `src` and only entry points import it.

## Rules

- `features/dictation-bar` runs in every frame of every page. It is plain TypeScript with no React, and it must stay small.
- The interface is in English and Persian, and starts in English. Text lives in `common/i18n/en` and `common/i18n/fa` and is read with `t()`. A test fails when one of them lacks a message.
- `t()` reads the language at that moment, so never call it while a file loads. A page calls `useLocale()` once, and that sets the direction of the document too.
- Use `start` and `end`, not `left` and `right`. The layout follows the interface language, and text someone dictates follows the language they speak.
- Persian is set in Arad, English in Baloo 2.
- Parts talk through `common/messages.ts`: `post`, `notify` and `listen`, with one type per address.
- Only `common/storage.ts` touches `browser.storage`. The keys in it are saved on people's devices, so never rename one.
- No comments. Name things well instead.
- Logic worth a test goes in a module without the browser API: `silence-watch.ts`, `bar-position.ts`, `page-connection.ts`.

## How a sentence gets written

1. The bar asks the background to start. The background opens the offscreen page, the only place an extension can hold the microphone.
2. `engine/dictation-session.ts` sends sound to the recogniser and the live words back to the bar.
3. `engine/silence-watch.ts` notices a pause and starts the countdown. The final text is worked out during it, so it is ready at zero. Talking again throws it away.
4. `features/dictation-bar/utils/insert-text.ts` writes it. Rich editors get a paste event first, because some (Slate) lose text typed any other way. If nothing works, the bar offers the text to copy.

A site can replace its text box while you talk. The bar then moves to the new focused field and never writes into the old one, which crashes some editors.

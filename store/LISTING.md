# Chrome Web Store listing

The package is `.output/begoo-<version>-chrome.zip`, from `npm run zip`. The name and the short description come from `public/_locales`.

## Fields

| Field | Value |
|---|---|
| Address | https://chromewebstore.google.com/detail/idolgalocceedennmgabnngcbipdhjfj |
| Category | Tools |
| Language | English, with a Persian translation |
| Privacy policy | https://github.com/widgetify-app/begoo/blob/main/PRIVACY.md |
| Support | https://github.com/widgetify-app/begoo/issues |
| Homepage | https://widgetify-app.github.io/begoo/ |
| Icon | `public/icons/icon128.png` |
| Screenshots | `images/1` to `images/5`, 1280 by 800, English text in Baloo 2 |
| Small promo tile | `images/promo-440x280.png` |

## Description, Persian

بگو، خودش مینویسه

توی هر سایتی روی یه فیلد متن کلیک کن، دکمه‌ی میکروفون رو بزن و حرف بزن. یه لحظه که ساکت شی، متنت همونجا نوشته میشه

• صدات از دستگاهت بیرون نمیره. حرفت همونجا به متن تبدیل میشه
• فارسی و ۱۳ زبان دیگه، از جمله انگلیسی، عربی، کردی و ترکی
• هر زبان یه بار دانلود میشه و بعدش بدون اینترنت کار میکنه
• حرفت رو قبل از نوشته شدن میبینی و وسط کار میتونی زبان رو عوض کنی
• جایی که مرورگر اجازه‌ی نوشتن نمیده، توی پنجره‌ی افزونه حرف بزن تا متنت کپی بشه
• محیطش فارسی و انگلیسیه
• برای هر سایت میتونی دکمه رو خاموش کنی

بدون حساب کاربری و رایگان، از تیم ویجتیفای

## Description, English

Talk, and it types.

Click a text field on any site, press the microphone button and speak. Pause for a moment and your text is written there.

• Your voice never leaves your device. Speech is turned into text right there.
• Persian and 13 more languages, including English, Arabic, Kurdish and Turkish.
• Each language downloads once and then works offline.
• See your words before they are written, and change the language while you talk.
• Where the browser does not let extensions write, talk in the popup and paste the text.
• Turn the button off on any site you like.

The interface is in English and Persian. Free, with no account. Made by the Widgetify team.

## Privacy tab

**Single purpose.** Turns the user's speech into text and writes it into the text field they chose.

| Permission | Justification |
|---|---|
| Host permission, all sites | People type on every site. The extension shows a microphone button next to the focused text field and writes the dictated text into it. It does not collect or send page content. |
| `scripting` | Adds the same button to tabs that were already open when the extension was installed, and reconnects a tab from the popup. |
| `offscreen` | Holds the microphone and runs speech recognition on the device while the user dictates. |
| `storage` | Saves the chosen languages and the sites where the button is off. |
| `unlimitedStorage` | Keeps the speech model files on the device, about 30 MB for each language. |
| `clipboardWrite` | Copies the text dictated in the popup, so it can be pasted where extensions cannot write. |

**Remote code.** No. All JavaScript and WebAssembly are in the package. The extension downloads only speech model data files, checked with SHA-256.

**Data use.** No user data is collected. Audio is processed in memory on the device and is not saved or sent.

## Notes for the reviewer

1. Install. The welcome page opens.
2. Choose English to download it, about 32 MB, then press "Turn on" to allow the microphone.
3. Press the microphone button under the text box on that page and speak, or do the same on any site with a text field.

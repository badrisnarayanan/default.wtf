# Default Account+ for Google

Stop Google opening the wrong account. Choose which account opens Gmail, Meet, Drive, Calendar and more, with a different one per service if you like.

**[Add to Chrome](https://chromewebstore.google.com/detail/igodiikdkigokadhojnklolcffhffdgf)** · [Website](https://badrisnarayanan.github.io/default-account-plus-for-google/) · [Set a default Google account](https://badrisnarayanan.github.io/default-account-plus-for-google/set-default-google-account.html) · [Google Meet opens the wrong account](https://badrisnarayanan.github.io/default-account-plus-for-google/google-meet-wrong-account.html)

A maintained fork of [default.wtf](https://github.com/uptechteam/default.wtf) updated for **Manifest V3** and modern Chrome versions.

## Features

- Set a default Google account for all Google services
- Create per-service rules (e.g., use Account #2 for Gmail, Account #1 for Drive)
- Quick account switching with keyboard shortcuts (Alt+1 to Alt+4, more can be assigned)
- Supports 50+ Google services

## Installation

### Chrome
[Install from the Chrome Web Store](https://chromewebstore.google.com/detail/igodiikdkigokadhojnklolcffhffdgf), or load it from source:

1. Download or clone this repository
2. Open `chrome://extensions/`
3. Enable "Developer mode"
4. Click "Load unpacked" and select the extension folder

### Firefox
1. Rename `manifest_firefox.json` to `manifest.json` (backup the Chrome one first)
2. Open `about:debugging#/runtime/this-firefox`
3. Click "Load Temporary Add-on"
4. Select `manifest.json`

## Supported Google Services

Gmail (including gmail.com), Calendar, Drive, Docs, Sheets, Slides, Forms, Meet, Chat, Photos, Keep, Contacts, Maps, Translate, News, Gemini, NotebookLM, AI Studio, Cloud Console, Firebase, Analytics, Trends, Pay, Takeout, Jules and more. The full list is in [services.js](services.js).

Good to know:
- Links you click inside Google keep the account you are using there, so Google's own account switcher works for one-off visits.
- Google Play, Google Store and the Chrome Web Store can't be redirected. They are switched for links opened in a new tab from outside Google, from the popup and with shortcuts, but not when you type its address or use a bookmark.
- Sites that serve pages from their own cache, such as developers.google.com, may open with Google's first account on repeat visits.
- YouTube is not supported.

## Development

Run `npm install` once, then `npm test`.

## License

BSD-3-Clause License - see [LICENSE](LICENSE)

## Credits

Original extension by [UpTech Team](https://github.com/uptechteam)

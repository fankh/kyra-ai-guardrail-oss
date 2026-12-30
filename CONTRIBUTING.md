# Contributing

Thank you for helping. Questions and ideas go to
[Discussions](https://github.com/fankh/kyra-ai-guardrail-oss/discussions), bugs to
[Issues](https://github.com/fankh/kyra-ai-guardrail-oss/issues), and security problems follow
[SECURITY.md](SECURITY.md), never a public issue. Use made-up numbers and keys in examples.

## Change the code

1. For anything larger than a small fix, open an issue first so that we can agree on it.
2. Load the `extension/` folder with **Load unpacked** at `chrome://extensions`. There is no build step.
3. Run `npm test` (Node 20 or later). For changes on a page, also run `python test/e2e_playwright.py`.
4. Send a pull request that does one thing, and say how you tried it.

The project stays small: no dependencies, no build step, and nothing that sends what people type.

| Folder | What is in it |
|---|---|
| `extension/lib/` | Rules, settings, the list of AI services |
| `extension/content/` | The script on AI sites that holds a message until it is checked |
| `extension/ui/` | Settings page, popup, warning and blocked pages |
| `server/` | The management server and its admin page |
| `docs/` | The guide website |

## Improve or add a translation

Corrections from native speakers are especially welcome. For a new language, for example Japanese (`ja`):

1. Copy `extension/_locales/en/messages.json` to `extension/_locales/ja/` and translate each `message`.
   Keep `$1` and `$NAME$` as they are.
2. Add `ja` to `LANGUAGES` in `extension/lib/settings.js`, to the language list in `extension/options.html`,
   and to the `names` of each rule in `extension/lib/rules.js`.
3. Add a `ja` block to `server/admin-text.js`, and the name of the language to `LANGUAGE_NAMES`.
4. Run `npm test`. It lists every text that is missing.

The guide is optional: add the language to `docs/_data/languages.yml`, then pages such as `docs/guide.ja.md`.

Contributions are accepted under the Apache License 2.0.

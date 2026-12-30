# KYRA AI Guardrail Free

**An open-source AI guardrail for the browser. It checks what you send to ChatGPT, Claude, Gemini and more
than 60 other AI services, and warns or blocks before card numbers, personal numbers and API keys go out.**

[![Chrome Web Store](https://img.shields.io/badge/Chrome%20Web%20Store-install-4285F4?logo=googlechrome&logoColor=white)](https://chromewebstore.google.com/detail/kyra-ai-guardrail-free/kidphjodkengcdmmpfdagohlnimmfmhb)
[![Licence: Apache-2.0](https://img.shields.io/badge/licence-Apache--2.0-blue)](LICENSE)

![A message with a phone number gets a warning; a message with a card number is not sent](docs/images/demo.gif)

*Recorded on a stand-in chat page; the numbers are made up.*

**Guide:** [English](https://fankh.github.io/kyra-ai-guardrail-oss/) · [한국어](https://fankh.github.io/kyra-ai-guardrail-oss/index.ko.html) · [简体中文](https://fankh.github.io/kyra-ai-guardrail-oss/index.zh.html) · [Português (Brasil)](https://fankh.github.io/kyra-ai-guardrail-oss/index.pt.html) · [Español](https://fankh.github.io/kyra-ai-guardrail-oss/index.es.html)

## What it does

- **AI services**: allow, warn about or block each of 66 known services, or add your own.
- **Messages and files**: checked before they are sent, including text, Word, Excel and PowerPoint files.
- **Rules**: 16 built in for card numbers, keys, passwords and Korean personal numbers, plus your own
  keywords and regular expressions.
- **Masking**: send a message with the finding replaced.
- **Same settings for a team**: by file, by browser policy, or from a small
  [server you run yourself](docs/server.md).

## Why you can trust it

- **Nothing you type leaves the browser** through the extension. Without a management server it makes no
  network request at all.
- **You can read every line.** No build step, no minified code, no dependencies.
- **No account, no telemetry.** A connected browser tells your own server its name, versions and daily
  counts, never a site, a rule, a file name or anything typed.

## Install

Install from the [Chrome Web Store](https://chromewebstore.google.com/detail/kyra-ai-guardrail-free/kidphjodkengcdmmpfdagohlnimmfmhb).
Microsoft Edge can use the same page.

From the source: open `chrome://extensions`, turn on **Developer mode**, choose **Load unpacked** and pick
the `extension/` folder.

## Good to know

Images and PDF files are not read, only the browser is covered, and a person can remove the extension
unless browser policy installs it. See
[what to check before relying on it](docs/guide.md#what-to-check-before-relying-on-it) and the
[questions and answers](docs/faq.md).

New to the topic? [What is an AI guardrail?](docs/ai-guardrail.md) explains the two kinds, shadow AI and
security for AI transformation.

Need rules per user or group, central records, or text recognition in images and PDF files? See
[Free or commercial?](docs/compare.md)

## Development

```
npm test                              # unit tests (Node 20 or later, no dependencies)
npm run server                        # the management server on http://127.0.0.1:8787/
python test/e2e_playwright.py [dir]   # a real browser; needs Python and Playwright's Chromium
```

Ideas, bug reports, translations and pull requests are welcome: see [CONTRIBUTING.md](CONTRIBUTING.md) and
the [changelog](CHANGELOG.md). Report security problems as described in [SECURITY.md](SECURITY.md).

## Licence

Apache License 2.0. See `LICENSE` and `NOTICE`.

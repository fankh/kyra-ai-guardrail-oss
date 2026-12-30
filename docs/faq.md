# Questions and answers

[한국어](faq.ko.md) · [简体中文](faq.zh.md) · [Português (Brasil)](faq.pt.md) · [Español](faq.es.md)

## Does anything I type leave my browser?

Not through the extension. The check runs in the browser and the text is then dropped. Without a
management server the extension makes no network request.

## Do I need the management server?

No. It is for teams that want the same settings in many browsers.

## Which browsers does it work in?

Google Chrome and Microsoft Edge on a computer. Firefox, Safari and phones are not supported.

## Does it know the ID numbers of my country?

The built-in ID and phone rules are for Korea. Card numbers, keys, tokens and passwords work
everywhere. For other numbers add your own rule, for example this one for a US social security number:

```
\b\d{3}-\d{2}-\d{4}\b
```

## Why was my message not stopped?

Check that the rule is not off, and paste the text under **Try the rules**. If it is found there but not
on the site, please [report the site](https://github.com/fankh/kyra-ai-guardrail-oss/issues).

## Does it read images and PDF files?

No. You choose whether such files are allowed, warned about or blocked.

## Why was the extension turned off after an update?

A new version may cover more AI services, and the browser asks you to accept that. Open
`chrome://extensions` and turn it on again.

## Why does my own service say "Needs site access"?

The browser needs your permission for each site you add. Press **Grant access** in the settings.

## Why can I not change the settings?

Your organization manages them, by browser policy or a management server.

## Can people turn it off?

Yes, unless your organization installs it by [browser policy](guide.md#share-settings-with-a-team).

## May a company use it for free?

Yes. The licence is Apache 2.0, with no limit on users.

## How do I remove it?

Choose **Remove** at `chrome://extensions`. The settings and the log are deleted with it.

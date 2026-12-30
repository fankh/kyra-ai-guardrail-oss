# User guide

[한국어](guide.ko.md) · [简体中文](guide.zh.md) · [Português (Brasil)](guide.pt.md) · [Español](guide.es.md)

## Allow, warn or block AI services

Open the settings from the extension icon. **AI services** lists 66 known services. A service covers
its domains and every sub-domain.

| Action | Effect |
|---|---|
| Allow | The site opens, and what you send is checked |
| Warn | The site asks for a reason, then opens for one hour |
| Block | The site cannot be opened |

![The AI services list and the form to add a service](images/en/08-services.png)

To add your own, enter a name and its domains under **Add a service**. The browser asks for access
to that site once; until you allow it, the service is not checked.

## Choose what is checked

Messages and attached text, Word, Excel and PowerPoint files are checked before they are sent. Each
rule can be off, warn or block.

| Found | Default |
|---|---|
| Payment card numbers, private keys, AWS keys, API keys and tokens | Block |
| Korean resident and foreigner registration numbers | Block |
| JSON Web Tokens, written-out passwords | Warn |
| Korean mobile, passport and driver licence numbers, Korean security markings | Warn |
| E-mail addresses, Korean landline, business and corporate numbers | Off |

![Data rules, own rules and the try box](images/en/11-data-rules.png)

For anything else, **add your own rule**: keywords separated by commas, or a regular expression.
Check it under **Try the rules**; nothing typed there is saved.

## What people see

**A warning** holds the message. Edit it, send it with the finding masked, or send it anyway.

![A warning on an AI site](images/en/02-warning.png)

**A blocked message** cannot be sent until the finding is removed. Files work the same way.

![A blocked message](images/en/03-blocked-message.png)

**A service with a warning** asks for a reason first.

![The page shown for a warned service](images/en/06-warn-service.png)

## Activity log

The last 500 events stay in this browser: time, service, and the rule or file name, never the text.
You can save the log as CSV, clear it or turn it off.

![The activity log](images/en/12-activity-log.png)

## Share settings with a team

| Way | How | Can a person change it? |
|---|---|---|
| File | **Save settings to a file**, then load it in each browser | Yes |
| Browser policy | Push the settings with Group Policy, Intune or Google Admin | No |
| [Management server](server.md) | Browsers download the settings from your server | No, while connected |

For browser policy on Windows with Chrome:

```
HKLM\Software\Policies\Google\Chrome\ExtensionInstallForcelist
  1 (REG_SZ) = kidphjodkengcdmmpfdagohlnimmfmhb;https://clients2.google.com/service/update2/crx

HKLM\Software\Policies\Google\Chrome\3rdparty\extensions\kidphjodkengcdmmpfdagohlnimmfmhb\policy
  settingsJson (REG_SZ) = {"organisation":"Acme","services":{"deepseek":"block"}}
```

The first entry installs the extension and stops people removing it. `settingsJson` is the content of
a saved settings file. For Microsoft Edge use `HKLM\Software\Policies\Microsoft\Edge\...`, on PCs that
are joined to a domain or managed by an MDM such as Intune.

## What to check before relying on it

- **Images and PDF files are not read.** Choose whether they are allowed, warned about or blocked.
- **Only the browser is covered**, not desktop apps or command-line tools.
- **A person can remove the extension** unless browser policy installs it.
- **Sites differ and change.** Try it on the AI sites you use.
- **Disguised text can pass.** Simple tricks are recognised, others are not.
- **Settings are not secret.** Keep passwords and secrets out of your own rules.

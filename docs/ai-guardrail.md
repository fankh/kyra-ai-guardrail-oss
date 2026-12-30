# What is an AI guardrail?

[한국어](ai-guardrail.ko.md) · [简体中文](ai-guardrail.zh.md) · [Português (Brasil)](ai-guardrail.pt.md) · [Español](ai-guardrail.es.md)

An AI guardrail is a control between people and AI that checks what goes in or comes out, and warns about or
stops what should not pass. There are two kinds.

| Kind | Protects | Open-source example |
|---|---|---|
| For people who use AI services | What staff type or attach in ChatGPT, Claude, Gemini and others | KYRA AI Guardrail Free |
| For developers making their own AI app | What users ask your chatbot or app, and what it answers | NeMo Guardrails, Guardrails AI |

They solve different problems, and a company may need both.

## What the open-source guardrail in the browser does

- **Prevents data leaks to generative AI**: finds card numbers, personal numbers, passwords and API keys
  before a message or file is sent.
- **Limits shadow AI**: allows, warns about or blocks each AI service people open in the browser.
- **Keeps the text private**: the check runs in the browser, and the code is open for anyone to read.

## Security for AI transformation

When a company brings AI into daily work (AI transformation, or AX), staff start using many AI services at
once. A simple order of steps:

1. Decide which AI services are allowed.
2. Warn first, and block only what must never leave, such as card numbers and keys.
3. Give every browser the same settings, by [browser policy or a server](guide.md#share-settings-with-a-team).
4. Review the rules as people report false alarms.

## What it does not do

It does not check the answers of an AI, stop prompt injection or protect an application you built. It covers
the browser only. See [what to check before relying on it](guide.md#what-to-check-before-relying-on-it).

[Start in three steps](index.md#start-in-three-steps)

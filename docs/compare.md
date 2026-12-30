# Free or commercial?

[한국어](compare.ko.md) · [简体中文](compare.zh.md) · [Português (Brasil)](compare.pt.md) · [Español](compare.es.md)

The free edition protects what people type and attach in the browser. The commercial KYRA AI Guardrail
also covers AI agents, desktop AI apps and MCP servers, with central records.

| | Free | Commercial |
|---|---|---|
| Allow, warn or block AI services | Yes | Yes |
| Check messages and Office files | Yes | Yes |
| Your own rules | Yes | Yes |
| Read text in images and PDF files | No | Yes |
| [Control what AI agents do](#control-ai-agents-without-changing-their-logic) | No | Yes, on-premises |
| [Block AI apps and remote MCP servers](#stop-ai-tools-from-connecting-out) | No | Yes, Windows |
| Exceptions by department and role | No | Yes |
| Activity log | In each browser | Central, with reports |
| Source code | Open, Apache 2.0 | Closed |

The two are separate programs.

## Control AI agents without changing their logic

An agent that can send email, move money or delete data needs limits on each action. Point the agent at
KYRA instead of the MCP server or REST API, and give it a KYRA key. That is a settings change; the
agent's logic stays the same.

- **Add your systems without code:** connect an MCP server, or load an API's OpenAPI file, and choose the actions each agent may use.
- **Decide per action:** allow, mask personal data, hold for a person's approval, or block.
- **Set conditions:** for example a recipient outside the company, personal data, an attachment, an amount or the number of calls per hour.
- **Try it first:** watch-only mode records what the rules would do before you turn them on.

## Stop AI tools from connecting out

AI apps and MCP servers can send company data to servers you have never reviewed. The KYRA endpoint agent
for Windows shows which ones are in use and blocks the ones you do not allow.

- **AI apps:** end a blocked desktop app or command-line tool, or cut its outgoing connections with Windows Firewall.
- **AI services:** block their addresses for programs outside the browser too.
- **MCP servers:** list the servers set up in Claude, Cursor, VS Code and other tools, and block the address of a remote server you deny.
- **Tampering:** put removed blocking rules back and alert an administrator.

## More in the commercial edition

- **Files:** text recognition in screenshots, photos and scanned PDFs, and blocking of files that cannot be checked.
- **Masking:** require personal data to be masked before a message is sent.
- **Data grades:** a highest grade of data for each AI service.
- **Access requests:** people ask for a blocked AI service; an administrator approves it for a limited time.
- **Company documents:** AI answers use only the documents each person may read.
- **Records:** tamper-evident audit log, reports, unusual activity alerts and SIEM export.
- **Accounts:** SAML and OIDC sign-in, SCIM, Slack and Teams.

## Good to know

- Agent control covers the calls an agent makes through KYRA. Remove the agent's direct logins to those systems.
- A denied MCP server that runs on the PC itself is listed, not stopped.
- The endpoint agent controls AI apps, AI services and MCP servers. It does not replace a network firewall.

**[Request a demo](https://seekerslab.com/en/demo)** · [Product page](https://seekerslab.com/en/ai/guardrail) · contact@seekerslab.com

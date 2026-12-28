# Run the management server

[한국어](server.ko.md) · [User guide](guide.md)

The management server hands one settings document to every connected browser and lists those
browsers. It is optional, your organization runs it, and it is never told a site, a rule, a file
name or what anyone typed.

1. [Before you start](#1-before-you-start)
2. [Start it with Docker](#2-start-it-with-docker)
3. [Or start it without Docker](#3-or-start-it-without-docker)
4. [Set the settings](#4-set-the-settings)
5. [Connect the browsers](#5-connect-the-browsers)
6. [Keep it running](#6-keep-it-running)
7. [When something does not work](#7-when-something-does-not-work)

## 1. Before you start

| You need | Notes |
|---|---|
| A Linux machine | Docker with Compose 2, or Node 20 or later |
| A name for it | For example `guardrail.example.com`, which every PC can resolve. An internal name is enough; without internal DNS, use a [fixed IP address](#using-an-ip-address) |
| A certificate | The extension refuses plain HTTP to another machine |

Where the certificate comes from decides one setting, `KYRA_TLS`:

| Your case | `KYRA_TLS` | Also needed |
|---|---|---|
| The name is public, and ports 80 and 443 are reachable from the internet | leave empty | Nothing: a Let's Encrypt certificate is fetched and renewed |
| The server is internal and you have a certificate | `/certs/cert.pem /certs/key.pem` | Put both files in `server/certs/` |
| The server is internal and you have no certificate | `internal` | Every PC must trust the certificate made here (step 5 of the next chapter) |

### Using an IP address

A name is better for a whole organization: when the server moves, one DNS record changes. Every
browser stores the address, so with an IP address every PC has to be updated instead. For a small
office without internal DNS an IP address works:

- Give the server a fixed address, for example `192.168.0.10`, and set `KYRA_HOST=192.168.0.10`.
- Set `KYRA_TLS=internal`, or use your own certificate that lists the IP address itself (a
  `subjectAltName` of type IP). A certificate for a name is refused.
- Browsers use `https://192.168.0.10/`. Plain `http://` to another machine is refused here too.

## 2. Start it with Docker

1. Get the files.

   ```
   git clone https://github.com/fankh/kyra-ai-guardrail-oss
   cd kyra-ai-guardrail-oss/server
   cp env.example .env
   ```

2. In `.env` set `KYRA_HOST` to the name or IP address, and `KYRA_TLS` from the table above.
3. Make the **admin key**. It is shown once: keep it in a password manager.

   ```
   docker compose run --build --rm --no-deps server --reset-admin-key
   ```

4. Start the server, then open `https://guardrail.example.com/healthz`. It answers `{"ok":true}`.

   ```
   docker compose up -d
   ```

5. Only with `KYRA_TLS=internal`: save the root certificate, and have every PC trust it. On
   Windows, Group Policy does this under **Computer Configuration > Policies > Windows Settings >
   Security Settings > Public Key Policies > Trusted Root Certification Authorities**.

   ```
   docker compose cp proxy:/data/caddy/pki/authorities/local/root.crt .
   ```

## 3. Or start it without Docker

The server needs Node 20 or later and nothing else. Keep the whole repository together: the
server shares files with the extension.

```
sudo git clone https://github.com/fankh/kyra-ai-guardrail-oss /opt/kyra-guardrail
sudo useradd --system --shell /usr/sbin/nologin kyra-guardrail
sudo install -d -o kyra-guardrail -m 700 /var/lib/kyra-guardrail
sudo -u kyra-guardrail env KYRA_DATA_DIR=/var/lib/kyra-guardrail node /opt/kyra-guardrail/server/server.js --reset-admin-key
```

The last command shows the **admin key** once. Then save this as
`/etc/systemd/system/kyra-guardrail.service` (`which node` gives the path of Node):

```
[Unit]
Description=KYRA AI Guardrail Free management server
After=network.target

[Service]
User=kyra-guardrail
Environment=KYRA_DATA_DIR=/var/lib/kyra-guardrail
ExecStart=/usr/bin/node /opt/kyra-guardrail/server/server.js
Restart=always

[Install]
WantedBy=multi-user.target
```

Start it with `sudo systemctl enable --now kyra-guardrail`. It listens on `127.0.0.1:8787` only,
so put a reverse proxy with your certificate in front, for example nginx:

```
server {
  listen 443 ssl;
  server_name guardrail.example.com;
  ssl_certificate     /etc/ssl/guardrail.crt;
  ssl_certificate_key /etc/ssl/guardrail.key;
  client_max_body_size 2m;
  location / { proxy_pass http://127.0.0.1:8787; }
}
```

## 4. Set the settings

1. Open `https://guardrail.example.com/` and sign in with the admin key.
2. Choose what to allow, warn about or block under **AI services** and **Data rules**.
3. Press **Save and hand out**.
4. Under **Settings**, copy the **enrollment key**. Browsers need it.

To start from the settings of a browser, choose **Save settings to a file** in its extension and
**Load a settings file** under **Settings** here.

## 5. Connect the browsers

**A few PCs:** in the extension settings, under **Management server**, enter the address and the
enrollment key and press **Connect**. A person can disconnect again.

**A whole organization:** push the extension and these values with Group Policy or Intune. A
person then cannot remove the extension or disconnect it. For Chrome on Windows:

```
HKLM\Software\Policies\Google\Chrome\ExtensionInstallForcelist
  1 (REG_SZ) = kidphjodkengcdmmpfdagohlnimmfmhb;https://clients2.google.com/service/update2/crx

HKLM\Software\Policies\Google\Chrome\3rdparty\extensions\kidphjodkengcdmmpfdagohlnimmfmhb\policy
  serverUrl   (REG_SZ) = https://guardrail.example.com/
  serverKey   (REG_SZ) = <enrollment key>
  deviceLabel (REG_SZ) = PC-0123
```

- For Microsoft Edge use `HKLM\Software\Policies\Microsoft\Edge\...` with the same values.
  Edge installs from the Chrome Web Store by policy only on a PC that is joined to a domain or
  enrolled in Intune (or another MDM); on any other PC `edge://policy` marks the entry `[BLOCKED]`.
- `deviceLabel` is optional: the name shown in the list of browsers.
- Do not push `settingsJson` as well: it wins over the server.

Try one PC first. It appears under **Browsers** on the admin page.

## 6. Keep it running

With Docker, run these in the `server/` folder.

| Task | With Docker | Without Docker |
|---|---|---|
| Back up | `docker compose cp server:/data/state.json .` | Copy `/var/lib/kyra-guardrail/state.json` |
| Restore | See below | Stop, put the file back with the same owner, start |
| Update | `git pull`, then `docker compose up -d --build` | `git pull`, then restart the service |
| New admin key | See below | Stop, run the `--reset-admin-key` command again, start |
| See messages | `docker compose logs server` | `journalctl -u kyra-guardrail` |

`state.json` is the only file to keep. It holds the enrollment key, so store the copy safely.

**New admin key.** Stop the server first: a running server keeps the old key and can write it back.

```
docker compose stop server
docker compose run --rm --no-deps server --reset-admin-key
docker compose up -d
```

**Restore**, from a `state.json` in the current folder:

```
docker compose stop server
docker compose run --rm --no-deps -T --entrypoint sh server -c 'cat > /data/state.json' < state.json
docker compose up -d
```

**New enrollment key.** Press **Make a new enrollment key** on the admin page, then give the new
key to every browser. Until then they keep the settings they have.

**When the server is down**, browsers keep the settings downloaded last.

## 7. When something does not work

| What you see | What to check |
|---|---|
| The extension does not accept the address | It must start with `https://`, also for an IP address |
| It works by name but not by IP address, or the other way round | The certificate is only for what `KYRA_HOST` says; use that same address in the browsers |
| The server cannot be reached | Open `/healthz` on that PC. A certificate warning there means the PC does not trust the certificate |
| The key was not accepted | A new enrollment key was made, or the admin key was entered instead |
| A browser is not in the list | `chrome://policy` on that PC shows the values that arrived; press **Reload policies** |
| An own service is not enforced | It needs **Grant access** once in each browser |
| `docker compose up` says a port is in use | Set `HTTP_PORT` and `HTTPS_PORT` in `.env`; the port is then part of the address |

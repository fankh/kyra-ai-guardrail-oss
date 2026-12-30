# Management server

[한국어](server.ko.md) · [简体中文](server.zh.md) · [Português (Brasil)](server.pt.md) · [Español](server.es.md)

An optional small server that your organization runs. It gives every connected browser the same
settings and lists those browsers. One person does not need it.

![Browsers on the admin page](images/en/17-server-admin.png)

| Each browser reports | It never reports |
|---|---|
| Its name, versions and whether the checks are on | Sites, rules or file names |
| Daily counts of blocks and warnings | Anything typed or attached |

## Try it on one PC

With Node 20 or later, in a copy of the [repository](https://github.com/fankh/kyra-ai-guardrail-oss):

```
node server/server.js
```

Open `http://127.0.0.1:8787/` and sign in with the **admin key**, which is shown once at the first start.

## Install it with Docker

You need a Linux machine with Docker Compose 2, and a name or fixed IP address that every PC can reach.

1. Get the files.

   ```
   git clone https://github.com/fankh/kyra-ai-guardrail-oss
   cd kyra-ai-guardrail-oss/server
   cp env.example .env
   ```

2. In `.env`, set `KYRA_HOST` to the name or IP address, and `KYRA_TLS` to match your certificate:

   | Certificate | `KYRA_TLS` |
   |---|---|
   | Public name, ports 80 and 443 open to the internet | empty: one is fetched for you |
   | Your own, placed in `server/certs/` | `/certs/cert.pem /certs/key.pem` |
   | None | `internal`: every PC must trust the certificate from step 4 |

3. Make the admin key, keep it in a password manager, and start the server.

   ```
   docker compose run --build --rm --no-deps server --reset-admin-key
   docker compose up -d
   ```

4. Only for `internal`: save this certificate and add it to the trusted root certificates of every PC.

   ```
   docker compose cp proxy:/data/caddy/pki/authorities/local/root.crt .
   ```

Browsers accept only an `https://` address, unless the server is on the same PC.

## Set and hand out the settings

1. Open the server address and sign in.
2. Choose allow, warn or block under **AI services** and **Data rules**.
3. Press **Save and hand out**. Browsers pick it up at their next check, every 30 minutes by default.

![AI services on the admin page](images/en/20-server-services.png)

## Connect the browsers

**A few PCs:** in the extension settings, under **Management server**, enter the server address and the
**enrollment key** from the **Settings** page of the server, then press **Connect**.

![The Management server section before connecting](images/en/13-server-not-connected.png)

**Many PCs:** push both by browser policy, together with the installation shown in the
[user guide](guide.md#share-settings-with-a-team). People then cannot disconnect.

```
HKLM\Software\Policies\Google\Chrome\3rdparty\extensions\kidphjodkengcdmmpfdagohlnimmfmhb\policy
  serverUrl   (REG_SZ) = https://guardrail.example.com/
  serverKey   (REG_SZ) = <enrollment key>
  deviceLabel (REG_SZ) = PC-0123
```

`deviceLabel` is optional: the name shown in the list. Do not push `settingsJson` as well, because it
wins over the server.

## Keep it running

Run these in the `server/` folder.

| Task | Command |
|---|---|
| Back up | `docker compose cp server:/data/state.json .` |
| Update | `git pull`, then `docker compose up -d --build` |
| See messages | `docker compose logs server` |

The backup holds the enrollment key, so store it safely. To make a new admin key:

```
docker compose stop server
docker compose run --rm --no-deps server --reset-admin-key
docker compose up -d
```

To restore a backup:

```
docker compose stop server
docker compose run --rm --no-deps -T --entrypoint sh server -c 'cat > /data/state.json' < state.json
docker compose up -d
```

While the server is down, browsers keep the settings they have.

## Without Docker

The server needs only Node 20 or later and the whole repository. Run it as a service of its own user,
set `KYRA_DATA_DIR` to a folder only that user can read, and put an HTTPS reverse proxy such as nginx in
front of `127.0.0.1:8787`.

```
KYRA_DATA_DIR=/var/lib/kyra-guardrail node server/server.js --reset-admin-key
KYRA_DATA_DIR=/var/lib/kyra-guardrail node server/server.js
```

## When something does not work

| What you see | What to check |
|---|---|
| The address is not accepted | It must start with `https://` |
| The server cannot be reached | Open `/healthz` on that PC. A certificate warning means the PC does not trust the certificate |
| The key is not accepted | Use the enrollment key, not the admin key |
| A browser is not in the list | Look at `chrome://policy` on that PC and press **Reload policies** |
| Your own service is not checked | Press **Grant access** once in that browser |
| A port is already in use | Set `HTTP_PORT` and `HTTPS_PORT` in `.env`; the port is then part of the address |

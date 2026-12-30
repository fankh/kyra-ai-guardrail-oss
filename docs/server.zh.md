# 管理服务器

[English](server.md) · [한국어](server.ko.md) · [Português (Brasil)](server.pt.md) · [Español](server.es.md)

由您的组织自行运行的可选小型服务器。它为所有已连接的浏览器提供相同设置，并列出这些浏览器。个人使用时不需要。

![管理页面上的浏览器列表](images/zh/17-server-admin.png)

| 浏览器会报告 | 绝不报告 |
|---|---|
| 名称、版本以及检查是否开启 | 网站、规则或文件名 |
| 每日阻止和警告次数 | 输入或添加的任何内容 |

## 在一台电脑上试用

需要 Node 20 或更高版本。在[代码仓库](https://github.com/fankh/kyra-ai-guardrail-oss)的副本中运行：

```
node server/server.js
```

打开 `http://127.0.0.1:8787/`，使用首次启动时仅显示一次的**管理员密钥**登录。

## 使用 Docker 安装

您需要一台装有 Docker Compose 2 的 Linux 计算机，以及所有电脑都能访问的名称或固定 IP 地址。

1. 获取文件。

   ```
   git clone https://github.com/fankh/kyra-ai-guardrail-oss
   cd kyra-ai-guardrail-oss/server
   cp env.example .env
   ```

2. 在 `.env` 中将 `KYRA_HOST` 设为名称或 IP 地址，并根据证书设置 `KYRA_TLS`：

   | 证书 | `KYRA_TLS` |
   |---|---|
   | 公开域名，且互联网可访问 80 和 443 端口 | 留空：自动获取证书 |
   | 自有证书，放在 `server/certs/` 中 | `/certs/cert.pem /certs/key.pem` |
   | 没有证书 | `internal`：所有电脑都必须信任第 4 步的证书 |

3. 生成管理员密钥，保存到密码管理器，然后启动服务器。

   ```
   docker compose run --build --rm --no-deps server --reset-admin-key
   docker compose up -d
   ```

4. 仅适用于 `internal`：保存此证书，并添加到每台电脑的受信任的根证书中。

   ```
   docker compose cp proxy:/data/caddy/pki/authorities/local/root.crt .
   ```

除非服务器就在同一台电脑上，否则浏览器只接受 `https://` 地址。

## 设置并下发

1. 打开服务器地址并登录。
2. 在 **AI 服务**和**数据规则**中选择允许、警告或阻止。
3. 点击**保存并下发**。浏览器会在下次检查时获取，默认每 30 分钟检查一次。

![管理页面上的 AI 服务](images/zh/20-server-services.png)

## 连接浏览器

**少量电脑：** 在扩展程序设置的**管理服务器**中，输入服务器地址以及服务器**设置**页面上的**注册密钥**，然后点击**连接**。

![连接前的管理服务器部分](images/zh/13-server-not-connected.png)

**大量电脑：** 与[用户指南](guide.zh.md#与团队共享设置)中的安装策略一起，通过浏览器策略下发以下内容。用户将无法断开连接。

```
HKLM\Software\Policies\Google\Chrome\3rdparty\extensions\kidphjodkengcdmmpfdagohlnimmfmhb\policy
  serverUrl   (REG_SZ) = https://guardrail.example.com/
  serverKey   (REG_SZ) = <注册密钥>
  deviceLabel (REG_SZ) = PC-0123
```

`deviceLabel` 为可选项，是列表中显示的名称。请勿同时下发 `settingsJson`，因为它优先于服务器设置。

## 日常运行

在 `server/` 文件夹中运行。

| 任务 | 命令 |
|---|---|
| 备份 | `docker compose cp server:/data/state.json .` |
| 更新 | `git pull`，然后 `docker compose up -d --build` |
| 查看消息 | `docker compose logs server` |

备份中包含注册密钥，请妥善保管。生成新的管理员密钥：

```
docker compose stop server
docker compose run --rm --no-deps server --reset-admin-key
docker compose up -d
```

恢复备份：

```
docker compose stop server
docker compose run --rm --no-deps -T --entrypoint sh server -c 'cat > /data/state.json' < state.json
docker compose up -d
```

服务器停止期间，浏览器会继续使用现有设置。

## 不使用 Docker

服务器只需要 Node 20 或更高版本以及完整的代码仓库。请以专用用户的服务方式运行，将 `KYRA_DATA_DIR` 设为只有该用户可读取的文件夹，并在 `127.0.0.1:8787` 前部署 nginx 等 HTTPS 反向代理。

```
KYRA_DATA_DIR=/var/lib/kyra-guardrail node server/server.js --reset-admin-key
KYRA_DATA_DIR=/var/lib/kyra-guardrail node server/server.js
```

## 出现问题时

| 现象 | 检查内容 |
|---|---|
| 不接受该地址 | 地址必须以 `https://` 开头 |
| 无法连接到服务器 | 在该电脑上打开 `/healthz`。如果出现证书警告，说明该电脑不信任此证书 |
| 不接受该密钥 | 请使用注册密钥，而不是管理员密钥 |
| 列表中没有某个浏览器 | 在该电脑上查看 `chrome://policy`，并点击**重新加载政策** |
| 未检查您添加的服务 | 在该浏览器中点击一次**授予访问权限** |
| 端口已被占用 | 在 `.env` 中设置 `HTTP_PORT` 和 `HTTPS_PORT`；此时地址中需包含端口 |

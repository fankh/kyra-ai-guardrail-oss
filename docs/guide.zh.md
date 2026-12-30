# 用户指南

[English](guide.md) · [한국어](guide.ko.md) · [Português (Brasil)](guide.pt.md) · [Español](guide.es.md)

## 允许、警告或阻止 AI 服务

点击扩展程序图标打开设置。**AI 服务**列出 66 项已知服务，每项服务涵盖其域名及所有子域名。

| 操作 | 效果 |
|---|---|
| 允许 | 可以打开网站，并检查您发送的内容 |
| 警告 | 先要求填写理由，然后可使用一小时 |
| 阻止 | 无法打开网站 |

![AI 服务列表和添加服务的表单](images/zh/08-services.png)

如需添加其他服务，请在**添加服务**中输入名称和域名。浏览器会请求一次该网站的访问权限；在您允许之前，不会检查该服务。

## 选择检查内容

消息以及所添加的文本、Word、Excel 和 PowerPoint 文件会在发送前接受检查。每条规则可设为关闭、警告或阻止。

| 检查内容 | 默认值 |
|---|---|
| 支付卡号、私钥、AWS 密钥、API 密钥和令牌 | 阻止 |
| 韩国居民登记号码和外国人登记号码 | 阻止 |
| JSON Web Token、明文密码 | 警告 |
| 韩国手机号码、护照号码、驾驶证号码和韩国保密标识 | 警告 |
| 电子邮件地址、韩国固定电话号码、营业登记号码和法人登记号码 | 关闭 |

![数据规则、自定义规则和测试框](images/zh/11-data-rules.png)

其他内容可以**添加自定义规则**：用逗号分隔的关键词，或正则表达式。请在**测试规则**中确认效果，输入的内容不会保存。

## 用户看到的内容

**警告**会暂停发送。可以修改消息、遮盖后发送，或仍然发送。

![AI 网站上的警告](images/zh/02-warning.png)

**被阻止的消息**在删除相关内容之前无法发送。文件的处理方式相同。

![被阻止的消息](images/zh/03-blocked-message.png)

**设为警告的服务**会先要求填写理由。

![设为警告的服务所显示的页面](images/zh/06-warn-service.png)

## 活动日志

最近 500 条事件保存在此浏览器中：时间、服务以及规则或文件名，绝不包含文字内容。您可以将日志保存为 CSV、清空或关闭。

![活动日志](images/zh/12-activity-log.png)

## 与团队共享设置

| 方式 | 方法 | 用户能否更改 |
|---|---|---|
| 文件 | **将设置保存到文件**，然后在每个浏览器中加载 | 能 |
| 浏览器策略 | 通过组策略、Intune 或 Google 管理控制台下发 | 不能 |
| [管理服务器](server.zh.md) | 浏览器从您的服务器下载设置 | 连接期间不能 |

Windows 上 Chrome 的浏览器策略：

```
HKLM\Software\Policies\Google\Chrome\ExtensionInstallForcelist
  1 (REG_SZ) = kidphjodkengcdmmpfdagohlnimmfmhb;https://clients2.google.com/service/update2/crx

HKLM\Software\Policies\Google\Chrome\3rdparty\extensions\kidphjodkengcdmmpfdagohlnimmfmhb\policy
  settingsJson (REG_SZ) = {"organisation":"Acme","services":{"deepseek":"block"}}
```

第一项会安装扩展程序并防止用户将其移除。`settingsJson` 是已保存设置文件的内容。Microsoft Edge 使用 `HKLM\Software\Policies\Microsoft\Edge\...`，仅适用于已加入域或由 Intune 等 MDM 管理的电脑。

## 正式使用前的检查事项

- **不读取图片和 PDF 文件。** 请选择允许、警告或阻止此类文件。
- **仅涵盖浏览器**，不包括桌面应用和命令行工具。
- **用户可以移除扩展程序**，除非通过浏览器策略安装。
- **各网站有所不同，也会变化。** 请在您使用的 AI 网站上进行测试。
- **经过伪装的文字可能不会被发现。** 只能识别简单的变形。
- **设置并非机密。** 请勿在自定义规则中写入密码或机密信息。

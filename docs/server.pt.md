# Servidor de gerenciamento

[English](server.md) · [한국어](server.ko.md) · [简体中文](server.zh.md) · [Español](server.es.md)

Um pequeno servidor opcional que a sua organização executa. Ele entrega as mesmas configurações a todos os
navegadores conectados e mostra a lista deles. Quem usa sozinho não precisa dele.

![Navegadores na página de administração](images/pt/17-server-admin.png)

| O navegador informa | Nunca informa |
|---|---|
| Nome, versões e se as verificações estão ativadas | Sites, regras ou nomes de arquivos |
| Totais diários de bloqueios e avisos | O que foi digitado ou anexado |

## Testar em um PC

Com o Node 20 ou mais recente, em uma cópia do [repositório](https://github.com/fankh/kyra-ai-guardrail-oss):

```
node server/server.js
```

Abra `http://127.0.0.1:8787/` e entre com a **chave de administrador**, exibida uma única vez no primeiro
início.

## Instalar com Docker

Você precisa de uma máquina Linux com Docker Compose 2 e de um nome ou IP fixo acessível a todos os PCs.

1. Obtenha os arquivos.

   ```
   git clone https://github.com/fankh/kyra-ai-guardrail-oss
   cd kyra-ai-guardrail-oss/server
   cp env.example .env
   ```

2. No `.env`, defina `KYRA_HOST` com o nome ou IP e `KYRA_TLS` de acordo com o certificado:

   | Certificado | `KYRA_TLS` |
   |---|---|
   | Nome público, portas 80 e 443 abertas à internet | vazio: o certificado é obtido automaticamente |
   | Seu próprio, colocado em `server/certs/` | `/certs/cert.pem /certs/key.pem` |
   | Nenhum | `internal`: todos os PCs precisam confiar no certificado do passo 4 |

3. Crie a chave de administrador, guarde-a em um gerenciador de senhas e inicie o servidor.

   ```
   docker compose run --build --rm --no-deps server --reset-admin-key
   docker compose up -d
   ```

4. Somente para `internal`: salve este certificado e adicione-o aos certificados raiz confiáveis de cada PC.

   ```
   docker compose cp proxy:/data/caddy/pki/authorities/local/root.crt .
   ```

Os navegadores só aceitam um endereço `https://`, a menos que o servidor esteja no mesmo PC.

## Definir e distribuir as configurações

1. Abra o endereço do servidor e entre.
2. Escolha permitir, avisar ou bloquear em **Serviços de IA** e **Regras de dados**.
3. Clique em **Salvar e distribuir**. Os navegadores recebem na próxima verificação, por padrão a cada 30 minutos.

![Serviços de IA na página de administração](images/pt/20-server-services.png)

## Conectar os navegadores

**Poucos PCs:** nas configurações da extensão, em **Servidor de gerenciamento**, informe o endereço do
servidor e a **chave de registro**, que está na página **Configurações** do servidor, e clique em **Conectar**.

![A seção Servidor de gerenciamento antes da conexão](images/pt/13-server-not-connected.png)

**Muitos PCs:** distribua os dois pela política do navegador, junto com a instalação mostrada no
[guia do usuário](guide.pt.md#compartilhar-configurações-com-uma-equipe). Assim, ninguém consegue desconectar.

```
HKLM\Software\Policies\Google\Chrome\3rdparty\extensions\kidphjodkengcdmmpfdagohlnimmfmhb\policy
  serverUrl   (REG_SZ) = https://guardrail.example.com/
  serverKey   (REG_SZ) = <chave de registro>
  deviceLabel (REG_SZ) = PC-0123
```

`deviceLabel` é opcional: o nome exibido na lista. Não distribua também `settingsJson`, porque ele
prevalece sobre o servidor.

## Manter em funcionamento

Execute na pasta `server/`.

| Tarefa | Comando |
|---|---|
| Fazer backup | `docker compose cp server:/data/state.json .` |
| Atualizar | `git pull` e depois `docker compose up -d --build` |
| Ver mensagens | `docker compose logs server` |

O backup contém a chave de registro; guarde-o em local seguro. Para criar outra chave de administrador:

```
docker compose stop server
docker compose run --rm --no-deps server --reset-admin-key
docker compose up -d
```

Para restaurar um backup:

```
docker compose stop server
docker compose run --rm --no-deps -T --entrypoint sh server -c 'cat > /data/state.json' < state.json
docker compose up -d
```

Enquanto o servidor está fora do ar, os navegadores mantêm as configurações que têm.

## Sem Docker

O servidor precisa apenas do Node 20 ou mais recente e do repositório completo. Execute-o como serviço de um
usuário próprio, defina `KYRA_DATA_DIR` com uma pasta que só esse usuário possa ler e coloque um proxy
reverso HTTPS, como o nginx, à frente de `127.0.0.1:8787`.

```
KYRA_DATA_DIR=/var/lib/kyra-guardrail node server/server.js --reset-admin-key
KYRA_DATA_DIR=/var/lib/kyra-guardrail node server/server.js
```

## Quando algo não funciona

| O que aparece | O que conferir |
|---|---|
| O endereço não é aceito | Ele precisa começar com `https://` |
| Não é possível acessar o servidor | Abra `/healthz` nesse PC. Um aviso de certificado indica que o PC não confia nele |
| A chave não é aceita | Use a chave de registro, não a de administrador |
| Um navegador não aparece na lista | Veja `chrome://policy` nesse PC e clique em **Atualizar políticas** |
| O serviço que você adicionou não é verificado | Clique uma vez em **Conceder acesso** nesse navegador |
| Uma porta já está em uso | Defina `HTTP_PORT` e `HTTPS_PORT` no `.env`; a porta passa a fazer parte do endereço |

# Guia do usuário

[English](guide.md) · [한국어](guide.ko.md) · [简体中文](guide.zh.md) · [Español](guide.es.md)

## Permitir, avisar ou bloquear serviços de IA

Abra as configurações pelo ícone da extensão. **Serviços de IA** lista 66 serviços conhecidos. Um serviço
abrange seus domínios e todos os subdomínios.

| Ação | Efeito |
|---|---|
| Permitir | O site abre e o que você envia é verificado |
| Avisar | O site pede um motivo e fica liberado por uma hora |
| Bloquear | O site não pode ser aberto |

![A lista de serviços de IA e o formulário para adicionar um serviço](images/pt/08-services.png)

Para incluir outro, informe um nome e os domínios em **Adicionar um serviço**. O navegador pede acesso ao
site uma vez; até você permitir, o serviço não é verificado.

## Escolher o que é verificado

As mensagens e os arquivos de texto, Word, Excel e PowerPoint anexados são verificados antes do envio.
Cada regra pode ficar desativada, avisar ou bloquear.

| Encontrado | Padrão |
|---|---|
| Números de cartão, chaves privadas, chaves da AWS, chaves de API e tokens | Bloquear |
| Números coreanos de registro de residente e de estrangeiro | Bloquear |
| JSON Web Tokens, senhas escritas por extenso | Avisar |
| Celular, passaporte e carteira de motorista coreanos, marcações coreanas de sigilo | Avisar |
| Endereços de e-mail, telefone fixo e registros de empresa coreanos | Desativada |

![Regras de dados, regras próprias e a caixa de teste](images/pt/11-data-rules.png)

Para qualquer outra coisa, use **Adicionar uma regra própria**: palavras-chave separadas por vírgulas ou
uma expressão regular. Confira em **Testar as regras**; nada do que é digitado ali é salvo.

## O que as pessoas veem

**Um aviso** retém a mensagem. É possível editá-la, mascarar e enviar, ou enviar mesmo assim.

![Um aviso em um site de IA](images/pt/02-warning.png)

**Uma mensagem bloqueada** só pode ser enviada depois que a informação é removida. Com arquivos funciona
da mesma forma.

![Uma mensagem bloqueada](images/pt/03-blocked-message.png)

**Um serviço com aviso** pede um motivo antes de abrir.

![A página exibida para um serviço com aviso](images/pt/06-warn-service.png)

## Registro de atividades

Os últimos 500 eventos ficam neste navegador: horário, serviço e o nome da regra ou do arquivo, nunca o
texto. Você pode salvar o registro como CSV, limpá-lo ou desativá-lo.

![O registro de atividades](images/pt/12-activity-log.png)

## Compartilhar configurações com uma equipe

| Forma | Como | A pessoa pode alterar? |
|---|---|---|
| Arquivo | **Salvar configurações em um arquivo** e carregá-lo em cada navegador | Sim |
| Política do navegador | Distribuir as configurações por Política de Grupo, Intune ou Google Admin | Não |
| [Servidor de gerenciamento](server.pt.md) | Os navegadores baixam as configurações do seu servidor | Não, enquanto conectado |

Política do navegador no Windows com o Chrome:

```
HKLM\Software\Policies\Google\Chrome\ExtensionInstallForcelist
  1 (REG_SZ) = kidphjodkengcdmmpfdagohlnimmfmhb;https://clients2.google.com/service/update2/crx

HKLM\Software\Policies\Google\Chrome\3rdparty\extensions\kidphjodkengcdmmpfdagohlnimmfmhb\policy
  settingsJson (REG_SZ) = {"organisation":"Acme","services":{"deepseek":"block"}}
```

A primeira entrada instala a extensão e impede que seja removida. `settingsJson` é o conteúdo de um arquivo
de configurações salvo. No Microsoft Edge, use `HKLM\Software\Policies\Microsoft\Edge\...`, em PCs que
pertencem a um domínio ou são gerenciados por um MDM como o Intune.

## O que conferir antes de depender dela

- **Imagens e arquivos PDF não são lidos.** Escolha se são permitidos, geram aviso ou são bloqueados.
- **Só o navegador é coberto**, não aplicativos de desktop nem ferramentas de linha de comando.
- **A pessoa pode remover a extensão**, a menos que ela seja instalada pela política do navegador.
- **Os sites são diferentes e mudam.** Teste nos sites de IA que você usa.
- **Texto disfarçado pode passar.** Truques simples são reconhecidos, outros não.
- **As configurações não são secretas.** Não coloque senhas nem segredos nas suas regras.

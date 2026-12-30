# Gratuita ou comercial?

[English](compare.md) · [한국어](compare.ko.md) · [简体中文](compare.zh.md) · [Español](compare.es.md)

A edição gratuita protege o que as pessoas digitam e anexam no navegador. O KYRA AI Guardrail comercial
também cobre agentes de IA, aplicativos de IA no computador e servidores MCP, com registros centralizados.

| | Gratuita | Comercial |
|---|---|---|
| Permitir, avisar ou bloquear serviços de IA | Sim | Sim |
| Verificar mensagens e arquivos do Office | Sim | Sim |
| Regras próprias | Sim | Sim |
| Ler texto em imagens e arquivos PDF | Não | Sim |
| [Controlar o que os agentes de IA fazem](#controlar-agentes-de-ia-sem-mudar-a-lógica) | Não | Sim, instalação local |
| [Bloquear aplicativos de IA e servidores MCP remotos](#impedir-conexões-externas-de-ferramentas-de-ia) | Não | Sim, Windows |
| Exceções por departamento e função | Não | Sim |
| Registro de atividades | Em cada navegador | Centralizado, com relatórios |
| Código-fonte | Aberto, Apache 2.0 | Fechado |

São dois programas separados.

## Controlar agentes de IA sem mudar a lógica

Um agente que pode enviar e-mails, movimentar dinheiro ou excluir dados precisa de limites em cada ação.
Aponte o agente para o KYRA em vez do servidor MCP ou da API REST e dê a ele uma chave do KYRA. É uma
mudança de configuração; a lógica do agente continua a mesma.

- **Conecte seus sistemas sem código:** conecte um servidor MCP ou carregue o arquivo OpenAPI de uma API e escolha as ações que cada agente pode usar.
- **Decida por ação:** permitir, mascarar dados pessoais, aguardar a aprovação de uma pessoa ou bloquear.
- **Defina condições:** por exemplo, destinatário de fora da empresa, dados pessoais, anexo, valor ou número de chamadas por hora.
- **Teste antes:** o modo somente observação registra o que as regras fariam antes de ativá-las.

## Impedir conexões externas de ferramentas de IA

Aplicativos de IA e servidores MCP podem enviar dados da empresa a servidores que você nunca avaliou. O
agente de endpoint do KYRA para Windows mostra quais estão em uso e bloqueia os que você não permite.

- **Aplicativos de IA:** encerrar um aplicativo ou ferramenta de linha de comando bloqueados, ou cortar suas conexões de saída com o Firewall do Windows.
- **Serviços de IA:** bloquear os endereços também para programas fora do navegador.
- **Servidores MCP:** listar os servidores configurados no Claude, Cursor, VS Code e outras ferramentas, e bloquear o endereço de um servidor remoto que você negar.
- **Adulteração:** restaurar regras de bloqueio removidas e alertar um administrador.

## Mais na edição comercial

- **Arquivos:** reconhecimento de texto em capturas de tela, fotos e PDFs digitalizados, e bloqueio de arquivos que não podem ser verificados.
- **Mascaramento:** exigir que dados pessoais sejam mascarados antes do envio.
- **Classificação de dados:** um nível máximo de dados para cada serviço de IA.
- **Pedidos de acesso:** as pessoas pedem um serviço de IA bloqueado e um administrador aprova por tempo limitado.
- **Documentos da empresa:** as respostas da IA usam somente os documentos que cada pessoa pode ler.
- **Registros:** log de auditoria com detecção de adulteração, relatórios, alertas de atividade incomum e exportação para SIEM.
- **Contas:** login SAML e OIDC, SCIM, Slack e Teams.

## Bom saber

- O controle de agentes cobre as chamadas feitas por meio do KYRA. Remova os acessos diretos do agente a esses sistemas.
- Um servidor MCP negado que roda no próprio PC é listado, mas não encerrado.
- O agente de endpoint controla aplicativos de IA, serviços de IA e servidores MCP. Ele não substitui um firewall de rede.

**[Solicitar uma demonstração](https://seekerslab.com/en/demo)** · [Página do produto](https://seekerslab.com/en/ai/guardrail) (em inglês) · contact@seekerslab.com

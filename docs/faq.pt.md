# Perguntas e respostas

[English](faq.md) · [한국어](faq.ko.md) · [简体中文](faq.zh.md) · [Español](faq.es.md)

## Algo que eu digito sai do navegador?

Não pela extensão. A verificação é feita no navegador e o texto é descartado em seguida. Sem um servidor de
gerenciamento, a extensão não faz nenhuma requisição de rede.

## Preciso do servidor de gerenciamento?

Não. Ele é para equipes que querem as mesmas configurações em vários navegadores.

## Em quais navegadores funciona?

Google Chrome e Microsoft Edge no computador. Firefox, Safari e celulares não são compatíveis.

## Ela reconhece CPF?

As regras incluídas de documentos e telefones são da Coreia. Números de cartão, chaves, tokens e senhas
funcionam em qualquer país. Para outros números, adicione uma regra própria, como esta para CPF:

```
\b\d{3}\.\d{3}\.\d{3}-\d{2}\b
```

## Por que minha mensagem não foi barrada?

Confira se a regra não está desativada e cole o texto em **Testar as regras**. Se ele for encontrado ali, mas
não no site, [informe qual é o site](https://github.com/fankh/kyra-ai-guardrail-oss/issues).

## Ela lê imagens e arquivos PDF?

Não. Você escolhe se esses arquivos são permitidos, geram aviso ou são bloqueados.

## Por que a extensão foi desativada depois de uma atualização?

Uma nova versão pode abranger mais serviços de IA, e o navegador pede que você aceite. Abra
`chrome://extensions` e ative-a novamente.

## Por que meu serviço mostra "Precisa de acesso ao site"?

O navegador precisa da sua permissão para cada site adicionado. Clique em **Conceder acesso** nas configurações.

## Por que não consigo alterar as configurações?

Sua organização as gerencia pela política do navegador ou por um servidor de gerenciamento.

## As pessoas podem desativá-la?

Sim, a menos que a organização a instale pela
[política do navegador](guide.pt.md#compartilhar-configurações-com-uma-equipe).

## Uma empresa pode usá-la de graça?

Sim. A licença é Apache 2.0, sem limite de usuários.

## Como faço para removê-la?

Escolha **Remover** em `chrome://extensions`. As configurações e o registro são excluídos junto.

# O que é um guardrail de IA?

[English](ai-guardrail.md) · [한국어](ai-guardrail.ko.md) · [简体中文](ai-guardrail.zh.md) · [Español](ai-guardrail.es.md)

Um guardrail de IA é um controle entre as pessoas e a IA que verifica o que entra ou sai, e avisa ou bloqueia o
que não deve passar. Há dois tipos.

| Tipo | Protege | Exemplo de código aberto |
|---|---|---|
| Para quem usa serviços de IA | O que a equipe digita ou anexa no ChatGPT, Claude, Gemini e outros | KYRA AI Guardrail Free |
| Para quem desenvolve o próprio aplicativo de IA | O que os usuários perguntam ao seu chatbot ou aplicativo e o que ele responde | NeMo Guardrails, Guardrails AI |

Eles resolvem problemas diferentes, e uma empresa pode precisar dos dois.

## O que faz o guardrail de código aberto no navegador

- **Evita o vazamento de dados para a IA generativa**: encontra números de cartão, documentos, senhas e chaves
  de API antes que uma mensagem ou um arquivo seja enviado.
- **Limita a shadow AI**: permite, avisa ou bloqueia cada serviço de IA aberto no navegador.
- **Mantém o texto privado**: a verificação é feita no navegador, e qualquer pessoa pode ler o código.

## Segurança na transformação com IA

Quando uma empresa leva a IA para o trabalho diário (transformação com IA, ou AX), a equipe passa a usar muitos
serviços de IA ao mesmo tempo. Uma ordem simples:

1. Decida quais serviços de IA são permitidos.
2. Comece com avisos e bloqueie só o que nunca pode sair, como números de cartão e chaves.
3. Use as mesmas configurações em todos os navegadores, por
   [política do navegador ou servidor](guide.pt.md#compartilhar-configurações-com-uma-equipe).
4. Revise as regras conforme as pessoas relatarem alarmes falsos.

## O que ele não faz

Ele não verifica as respostas da IA, não impede injeção de prompt e não protege uma aplicação que você
desenvolveu. Cobre somente o navegador. Veja
[o que conferir antes de depender dela](guide.pt.md#o-que-conferir-antes-de-depender-dela).

[Comece em três passos](index.pt.md#comece-em-três-passos)

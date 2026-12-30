# ¿Qué es un guardrail de IA?

[English](ai-guardrail.md) · [한국어](ai-guardrail.ko.md) · [简体中文](ai-guardrail.zh.md) · [Português (Brasil)](ai-guardrail.pt.md)

Un guardrail de IA es un control entre las personas y la IA que comprueba lo que entra o sale, y avisa o bloquea
lo que no debe pasar. Hay dos tipos.

| Tipo | Protege | Ejemplo de código abierto |
|---|---|---|
| Para quienes usan servicios de IA | Lo que el personal escribe o adjunta en ChatGPT, Claude, Gemini y otros | KYRA AI Guardrail Free |
| Para quienes desarrollan su propia aplicación de IA | Lo que los usuarios preguntan a tu chatbot o aplicación y lo que responde | NeMo Guardrails, Guardrails AI |

Resuelven problemas distintos, y una empresa puede necesitar ambos.

## Qué hace el guardrail de código abierto en el navegador

- **Evita fugas de datos hacia la IA generativa**: encuentra números de tarjeta, documentos, contraseñas y claves
  de API antes de enviar un mensaje o un archivo.
- **Limita la shadow AI**: permite, avisa o bloquea cada servicio de IA que se abre en el navegador.
- **Mantiene el texto privado**: la comprobación se hace en el navegador y cualquiera puede leer el código.

## Seguridad en la transformación con IA

Cuando una empresa lleva la IA al trabajo diario (transformación con IA, o AX), el personal empieza a usar muchos
servicios de IA a la vez. Un orden sencillo:

1. Decide qué servicios de IA se permiten.
2. Empieza con avisos y bloquea solo lo que nunca debe salir, como números de tarjeta y claves.
3. Usa la misma configuración en todos los navegadores, mediante
   [la política del navegador o un servidor](guide.es.md#compartir-la-configuración-con-un-equipo).
4. Revisa las reglas a medida que se informe de falsas alarmas.

## Qué no hace

No comprueba las respuestas de la IA, no impide la inyección de prompts ni protege una aplicación que hayas
desarrollado. Solo cubre el navegador. Consulta
[qué comprobar antes de confiar en ella](guide.es.md#qué-comprobar-antes-de-confiar-en-ella).

[Empieza en tres pasos](index.es.md#empieza-en-tres-pasos)

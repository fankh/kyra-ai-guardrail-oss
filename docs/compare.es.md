# ¿Gratuita o comercial?

[English](compare.md) · [한국어](compare.ko.md) · [简体中文](compare.zh.md) · [Português (Brasil)](compare.pt.md)

La edición gratuita protege lo que las personas escriben y adjuntan en el navegador. KYRA AI Guardrail
comercial también cubre agentes de IA, aplicaciones de IA de escritorio y servidores MCP, con registros
centralizados.

| | Gratuita | Comercial |
|---|---|---|
| Permitir, avisar o bloquear servicios de IA | Sí | Sí |
| Comprobar mensajes y archivos de Office | Sí | Sí |
| Reglas propias | Sí | Sí |
| Leer texto en imágenes y archivos PDF | No | Sí |
| [Controlar lo que hacen los agentes de IA](#controlar-agentes-de-ia-sin-cambiar-su-lógica) | No | Sí, instalación local |
| [Bloquear aplicaciones de IA y servidores MCP remotos](#impedir-conexiones-externas-de-herramientas-de-ia) | No | Sí, Windows |
| Excepciones por departamento y rol | No | Sí |
| Registro de actividad | En cada navegador | Centralizado, con informes |
| Código fuente | Abierto, Apache 2.0 | Cerrado |

Son dos programas distintos.

## Controlar agentes de IA sin cambiar su lógica

Un agente que puede enviar correos, mover dinero o eliminar datos necesita límites en cada acción. Dirija
el agente a KYRA en lugar del servidor MCP o la API REST y dele una clave de KYRA. Es un cambio de
configuración; la lógica del agente sigue igual.

- **Conecte sus sistemas sin código:** conecte un servidor MCP o cargue el archivo OpenAPI de una API y elija las acciones que puede usar cada agente.
- **Decida por acción:** permitir, enmascarar datos personales, esperar la aprobación de una persona o bloquear.
- **Defina condiciones:** por ejemplo, un destinatario ajeno a la empresa, datos personales, un adjunto, un importe o el número de llamadas por hora.
- **Pruebe antes:** el modo de solo observación registra lo que harían las reglas antes de activarlas.

## Impedir conexiones externas de herramientas de IA

Las aplicaciones de IA y los servidores MCP pueden enviar datos de la empresa a servidores que usted nunca
ha revisado. El agente de endpoint de KYRA para Windows muestra cuáles se usan y bloquea los que no permite.

- **Aplicaciones de IA:** cerrar una aplicación o herramienta de línea de comandos bloqueada, o cortar sus conexiones salientes con el Firewall de Windows.
- **Servicios de IA:** bloquear sus direcciones también para programas fuera del navegador.
- **Servidores MCP:** listar los servidores configurados en Claude, Cursor, VS Code y otras herramientas, y bloquear la dirección de un servidor remoto que usted deniegue.
- **Manipulación:** restaurar las reglas de bloqueo eliminadas y avisar a un administrador.

## Más en la edición comercial

- **Archivos:** reconocimiento de texto en capturas de pantalla, fotos y PDF escaneados, y bloqueo de archivos que no se pueden comprobar.
- **Enmascaramiento:** exigir que los datos personales se enmascaren antes del envío.
- **Clasificación de datos:** un nivel máximo de datos para cada servicio de IA.
- **Solicitudes de acceso:** las personas solicitan un servicio de IA bloqueado y un administrador lo aprueba por tiempo limitado.
- **Documentos de la empresa:** las respuestas de la IA usan solo los documentos que cada persona puede leer.
- **Registros:** registro de auditoría con detección de manipulaciones, informes, alertas de actividad inusual y exportación a SIEM.
- **Cuentas:** inicio de sesión SAML y OIDC, SCIM, Slack y Teams.

## Conviene saber

- El control de agentes cubre las llamadas que pasan por KYRA. Elimine los accesos directos del agente a esos sistemas.
- Un servidor MCP denegado que se ejecuta en el propio PC aparece en la lista, pero no se detiene.
- El agente de endpoint controla aplicaciones de IA, servicios de IA y servidores MCP. No sustituye a un firewall de red.

**[Solicitar una demostración](https://seekerslab.com/en/demo)** · [Página del producto](https://seekerslab.com/en/ai/guardrail) (en inglés) · contact@seekerslab.com

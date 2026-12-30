# Preguntas y respuestas

[English](faq.md) · [한국어](faq.ko.md) · [简体中文](faq.zh.md) · [Português (Brasil)](faq.pt.md)

## ¿Sale del navegador algo de lo que escribo?

No a través de la extensión. La comprobación se hace en el navegador y después el texto se descarta. Sin un
servidor de administración, la extensión no hace ninguna solicitud de red.

## ¿Necesito el servidor de administración?

No. Es para equipos que quieren la misma configuración en varios navegadores.

## ¿En qué navegadores funciona?

Google Chrome y Microsoft Edge en un ordenador. Firefox, Safari y los teléfonos no son compatibles.

## ¿Reconoce los documentos de identidad de mi país?

Las reglas incluidas de documentos y teléfonos son de Corea. Los números de tarjeta, las claves, los tokens y
las contraseñas funcionan en cualquier país. Para otros números añade una regla propia, como esta para el DNI
español:

```
\b\d{8}[A-Z]\b
```

## ¿Por qué no se detuvo mi mensaje?

Comprueba que la regla no esté desactivada y pega el texto en **Probar las reglas**. Si ahí se encuentra, pero
en el sitio no, [indícanos qué sitio es](https://github.com/fankh/kyra-ai-guardrail-oss/issues).

## ¿Lee imágenes y archivos PDF?

No. Tú eliges si esos archivos se permiten, generan un aviso o se bloquean.

## ¿Por qué se desactivó la extensión después de una actualización?

Una versión nueva puede incluir más servicios de IA y el navegador pide que lo aceptes. Abre
`chrome://extensions` y vuelve a activarla.

## ¿Por qué mi servicio muestra "Necesita acceso al sitio"?

El navegador necesita tu permiso para cada sitio que añades. Pulsa **Conceder acceso** en la configuración.

## ¿Por qué no puedo cambiar la configuración?

Tu organización la gestiona con la política del navegador o con un servidor de administración.

## ¿Se puede desactivar?

Sí, salvo que la organización la instale con la
[política del navegador](guide.es.md#compartir-la-configuración-con-un-equipo).

## ¿Puede usarla gratis una empresa?

Sí. La licencia es Apache 2.0, sin límite de usuarios.

## ¿Cómo la quito?

Elige **Eliminar** en `chrome://extensions`. La configuración y el registro se borran con ella.

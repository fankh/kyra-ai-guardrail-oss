# Guía de usuario

[English](guide.md) · [한국어](guide.ko.md) · [简体中文](guide.zh.md) · [Português (Brasil)](guide.pt.md)

## Permitir, avisar o bloquear servicios de IA

Abre la configuración desde el icono de la extensión. **Servicios de IA** muestra 66 servicios conocidos.
Un servicio incluye sus dominios y todos los subdominios.

| Acción | Efecto |
|---|---|
| Permitir | El sitio se abre y se comprueba lo que envías |
| Avisar | El sitio pide un motivo y queda permitido durante una hora |
| Bloquear | El sitio no se puede abrir |

![La lista de servicios de IA y el formulario para añadir un servicio](images/es/08-services.png)

Para añadir otro, escribe un nombre y sus dominios en **Añadir un servicio**. El navegador pide acceso al
sitio una vez; hasta que lo permitas, el servicio no se comprueba.

## Elegir qué se comprueba

Los mensajes y los archivos de texto, Word, Excel y PowerPoint adjuntos se comprueban antes de enviarse.
Cada regla puede estar desactivada, avisar o bloquear.

| Se encuentra | Predeterminado |
|---|---|
| Números de tarjeta, claves privadas, claves de AWS, claves de API y tokens | Bloquear |
| Números coreanos de registro de residente y de extranjero | Bloquear |
| JSON Web Tokens, contraseñas escritas | Avisar |
| Móvil, pasaporte y permiso de conducir coreanos, marcas coreanas de confidencialidad | Avisar |
| Direcciones de correo, teléfono fijo y registros de empresa coreanos | Desactivada |

![Reglas de datos, reglas propias y el cuadro de prueba](images/es/11-data-rules.png)

Para todo lo demás, usa **Añadir una regla propia**: palabras clave separadas por comas o una expresión
regular. Compruébala en **Probar las reglas**; lo que escribas ahí no se guarda.

## Qué se ve al usarla

**Un aviso** retiene el mensaje. Se puede editar, ocultar los datos y enviar, o enviar de todos modos.

![Un aviso en un sitio de IA](images/es/02-warning.png)

**Un mensaje bloqueado** no se puede enviar hasta quitar la información. Con los archivos funciona igual.

![Un mensaje bloqueado](images/es/03-blocked-message.png)

**Un servicio con aviso** pide primero un motivo.

![La página que se muestra para un servicio con aviso](images/es/06-warn-service.png)

## Registro de actividad

Los últimos 500 eventos se quedan en este navegador: hora, servicio y el nombre de la regla o del archivo,
nunca el texto. Puedes guardar el registro como CSV, borrarlo o desactivarlo.

![El registro de actividad](images/es/12-activity-log.png)

## Compartir la configuración con un equipo

| Forma | Cómo | ¿Se puede cambiar? |
|---|---|---|
| Archivo | **Guardar la configuración en un archivo** y cargarlo en cada navegador | Sí |
| Política del navegador | Distribuir la configuración con directivas de grupo, Intune o Google Admin | No |
| [Servidor de administración](server.es.md) | Los navegadores descargan la configuración de tu servidor | No, mientras esté conectado |

Política del navegador en Windows con Chrome:

```
HKLM\Software\Policies\Google\Chrome\ExtensionInstallForcelist
  1 (REG_SZ) = kidphjodkengcdmmpfdagohlnimmfmhb;https://clients2.google.com/service/update2/crx

HKLM\Software\Policies\Google\Chrome\3rdparty\extensions\kidphjodkengcdmmpfdagohlnimmfmhb\policy
  settingsJson (REG_SZ) = {"organisation":"Acme","services":{"deepseek":"block"}}
```

La primera entrada instala la extensión e impide quitarla. `settingsJson` es el contenido de un archivo de
configuración guardado. En Microsoft Edge usa `HKLM\Software\Policies\Microsoft\Edge\...`, en equipos unidos
a un dominio o gestionados con un MDM como Intune.

## Qué comprobar antes de confiar en ella

- **Las imágenes y los archivos PDF no se leen.** Elige si se permiten, generan un aviso o se bloquean.
- **Solo cubre el navegador**, no las aplicaciones de escritorio ni las herramientas de línea de comandos.
- **Se puede quitar la extensión**, salvo que se instale mediante la política del navegador.
- **Los sitios son distintos y cambian.** Pruébala en los sitios de IA que uses.
- **El texto disfrazado puede pasar.** Se reconocen trucos sencillos, otros no.
- **La configuración no es secreta.** No pongas contraseñas ni secretos en tus reglas.

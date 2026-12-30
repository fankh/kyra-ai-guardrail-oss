# Servidor de administración

[English](server.md) · [한국어](server.ko.md) · [简体中文](server.zh.md) · [Português (Brasil)](server.pt.md)

Un pequeño servidor opcional que tu organización pone en marcha. Da la misma configuración a todos los
navegadores conectados y muestra la lista de ellos. Para uso personal no hace falta.

![Navegadores en la página de administración](images/es/17-server-admin.png)

| El navegador informa de | Nunca informa de |
|---|---|
| Su nombre, sus versiones y si las comprobaciones están activadas | Sitios, reglas o nombres de archivo |
| Totales diarios de bloqueos y avisos | Lo que se escribe o se adjunta |

## Probarlo en un PC

Con Node 20 o posterior, en una copia del [repositorio](https://github.com/fankh/kyra-ai-guardrail-oss):

```
node server/server.js
```

Abre `http://127.0.0.1:8787/` e inicia sesión con la **clave de administrador**, que se muestra una sola vez
en el primer inicio.

## Instalarlo con Docker

Necesitas un equipo Linux con Docker Compose 2 y un nombre o una IP fija a la que lleguen todos los PC.

1. Obtén los archivos.

   ```
   git clone https://github.com/fankh/kyra-ai-guardrail-oss
   cd kyra-ai-guardrail-oss/server
   cp env.example .env
   ```

2. En `.env`, define `KYRA_HOST` con el nombre o la IP y `KYRA_TLS` según el certificado:

   | Certificado | `KYRA_TLS` |
   |---|---|
   | Nombre público, puertos 80 y 443 abiertos a internet | vacío: se obtiene uno automáticamente |
   | Uno propio, en `server/certs/` | `/certs/cert.pem /certs/key.pem` |
   | Ninguno | `internal`: todos los PC deben confiar en el certificado del paso 4 |

3. Crea la clave de administrador, guárdala en un gestor de contraseñas e inicia el servidor.

   ```
   docker compose run --build --rm --no-deps server --reset-admin-key
   docker compose up -d
   ```

4. Solo para `internal`: guarda este certificado y añádelo a los certificados raíz de confianza de cada PC.

   ```
   docker compose cp proxy:/data/caddy/pki/authorities/local/root.crt .
   ```

Los navegadores solo aceptan una dirección `https://`, salvo que el servidor esté en el mismo PC.

## Definir y distribuir la configuración

1. Abre la dirección del servidor e inicia sesión.
2. Elige permitir, avisar o bloquear en **Servicios de IA** y **Reglas de datos**.
3. Pulsa **Guardar y distribuir**. Los navegadores lo reciben en su próxima consulta, cada 30 minutos de forma predeterminada.

![Servicios de IA en la página de administración](images/es/20-server-services.png)

## Conectar los navegadores

**Pocos PC:** en la configuración de la extensión, en **Servidor de administración**, escribe la dirección del
servidor y la **clave de registro**, que está en la página **Configuración** del servidor, y pulsa **Conectar**.

![La sección Servidor de administración antes de conectar](images/es/13-server-not-connected.png)

**Muchos PC:** distribuye ambos datos mediante la política del navegador, junto con la instalación que se
muestra en la [guía de usuario](guide.es.md#compartir-la-configuración-con-un-equipo). Así nadie puede desconectarse.

```
HKLM\Software\Policies\Google\Chrome\3rdparty\extensions\kidphjodkengcdmmpfdagohlnimmfmhb\policy
  serverUrl   (REG_SZ) = https://guardrail.example.com/
  serverKey   (REG_SZ) = <clave de registro>
  deviceLabel (REG_SZ) = PC-0123
```

`deviceLabel` es opcional: el nombre que aparece en la lista. No distribuyas también `settingsJson`, porque
tiene prioridad sobre el servidor.

## Mantenerlo en marcha

Ejecuta estos comandos en la carpeta `server/`.

| Tarea | Comando |
|---|---|
| Copia de seguridad | `docker compose cp server:/data/state.json .` |
| Actualizar | `git pull` y después `docker compose up -d --build` |
| Ver mensajes | `docker compose logs server` |

La copia contiene la clave de registro, así que guárdala en un lugar seguro. Para crear otra clave de
administrador:

```
docker compose stop server
docker compose run --rm --no-deps server --reset-admin-key
docker compose up -d
```

Para restaurar una copia:

```
docker compose stop server
docker compose run --rm --no-deps -T --entrypoint sh server -c 'cat > /data/state.json' < state.json
docker compose up -d
```

Mientras el servidor está parado, los navegadores conservan la configuración que tienen.

## Sin Docker

El servidor solo necesita Node 20 o posterior y el repositorio completo. Ejecútalo como servicio de un usuario
propio, define `KYRA_DATA_DIR` con una carpeta que solo ese usuario pueda leer y pon un proxy inverso HTTPS,
como nginx, delante de `127.0.0.1:8787`.

```
KYRA_DATA_DIR=/var/lib/kyra-guardrail node server/server.js --reset-admin-key
KYRA_DATA_DIR=/var/lib/kyra-guardrail node server/server.js
```

## Cuando algo no funciona

| Qué ves | Qué comprobar |
|---|---|
| No se acepta la dirección | Debe empezar por `https://` |
| No se puede contactar con el servidor | Abre `/healthz` en ese PC. Un aviso de certificado indica que el PC no confía en él |
| No se acepta la clave | Usa la clave de registro, no la de administrador |
| Un navegador no está en la lista | Mira `chrome://policy` en ese PC y pulsa **Volver a cargar políticas** |
| No se comprueba el servicio que añadiste | Pulsa **Conceder acceso** una vez en ese navegador |
| Un puerto ya está en uso | Define `HTTP_PORT` y `HTTPS_PORT` en `.env`; el puerto pasa a formar parte de la dirección |

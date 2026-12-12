# Subir My Love Pages a Google Play (Fase 95)

La app ya está lista para Play: se construye como **AAB** (el paquete que pide Play), para **Android 16**
(`targetSdk 36`), con notificaciones nativas, permisos nativos y la firma **sólo** con tus secretos de GitHub.
Ni la app ni el repositorio llevan llaves o contraseñas.

## 1. Tu llave de firma (una sola vez, y no la pierdas)

Hazla en tu compu (o en Termux: `pkg install openjdk-17`). Inventa una contraseña larga y **guárdala bien**:

```sh
keytool -genkeypair -keystore mylovepages.jks -alias librito -keyalg RSA -keysize 4096 -validity 10000 -dname "CN=My Love Pages"
base64 -w0 mylovepages.jks > mylovepages.b64      # (en Mac: base64 -i mylovepages.jks -o mylovepages.b64)
```

- Guarda `mylovepages.jks` y su contraseña en un lugar seguro (por ejemplo, tu gestor de contraseñas). **Nunca**
  la subas al repositorio (ya está en `.gitignore`).
- En GitHub → tu repositorio → **Settings → Secrets and variables → Actions → New repository secret**:
  - `ANDROID_KEYSTORE_B64`: todo el texto de `mylovepages.b64`
  - `ANDROID_KEYSTORE_PASS`: la contraseña
  - (sólo si usaste otro alias) `ANDROID_KEY_ALIAS`; (sólo si la del alias es distinta) `ANDROID_KEY_PASS`
- Luego: **Actions → «APK de Android» → Run workflow**. Al terminar, en esa ejecución → **Artifacts →
  MyLovePages-PlayStore** viene el `.aab` (para Play) y el `.apk` (para instalar directo). El APK también queda
  en Releases → «apk».

> Antes, sin secretos, la firma era una llave guardada en la caché de Actions con una contraseña escrita en el
> código. Ya no: sin tus secretos se construye **sin firmar** y no se publica. Como la llave cambia, el APK que
> tengas instalado de antes hay que **desinstalarlo una vez** antes de instalar el nuevo (tus cosas viven en tu
> cuenta y en el servidor; las de sólo ese teléfono, como borradores sin guardar, se pierden).

## 2. Play Console

1. Crea tu cuenta de desarrollador en Play Console (pago único) y verifica tu identidad.
2. **Crear app** → nombre «My Love Pages», idioma español, app gratuita.
3. **Firma de apps de Google Play**: déjala activada (la de siempre). Tu llave del paso 1 queda como «llave de
   subida»: si un día la pierdes, Google te deja cambiarla.
4. **Pruebas → Prueba interna** → crea una versión → sube el `.aab` → agrega tu correo y el de tu amorcito como
   testers. Instálala desde el enlace de prueba y revisa todo.
5. Cuando todo esté bien: **Producción** → nueva versión con el mismo `.aab` (o uno más nuevo).

Cada vez que corre el flujo, el número de versión sube solo (`versionCode` = número de la ejecución), como pide Play.

## 3. Lo que Play te va a preguntar (y qué contestar)

| Formulario | Qué poner |
|---|---|
| **Política de privacidad** | Una URL pública que diga qué guardas (cuenta, mensajes, fotos, ubicación compartida con tu pareja), para qué y cómo borrarlo. |
| **Seguridad de los datos** | Recolecta: nombre de usuario, mensajes, fotos/videos, audio (mensajes de voz), **ubicación precisa** (sólo si la compartes con tu pareja). Todo cifrado en tránsito (https). No se vende ni se comparte con terceros. Se puede borrar la cuenta. |
| **Clasificación de contenido** | Cuestionario: app social/de comunicación entre dos personas. |
| **Público objetivo** | Mayores de 13 (mejor 16+ o 18+: es una app de pareja). |
| **Ubicación en segundo plano** | Declaración obligatoria: «Compartir la ubicación con tu pareja en el mapa de Nuestros días y avisar cuando llega o sale de un lugar guardado, aunque la app esté cerrada. Se prende sólo desde Configuración, con una notificación fija visible.» Play pide un **video corto** mostrando dónde se prende (Configuración → Permisos del teléfono → «Compartir mi ubicación con la app cerrada») y la notificación fija. |
| **Servicios en primer plano** | `location`: lo mismo de arriba. `remoteMessaging`: «Avisos al instante: recibir los mensajes de tu pareja en cuanto llegan». |
| **Optimización de batería** (`REQUEST_IGNORE_BATTERY_OPTIMIZATIONS`) | Play sólo la acepta si es necesaria para lo principal de la app. Justificación: la ubicación compartida y los avisos al instante dejan de funcionar con la optimización. **Si Play la rechaza**, quita esa línea de `AndroidManifest.xml`: el botón «Sin límite de batería» seguirá funcionando abriendo la pantalla de batería de Android. |

## 4. Lo que la app hace (para que sepas qué revisar)

- **Notificaciones nativas sin Firebase**: el servidor guarda los avisos de tu amorcito en tu buzón
  (`GET /api/avisos`) y la app los recoge: cada ~15 minutos con Android, o **al instante** si prendes «Avisos al
  instante» (se queda escuchando con una notificación fija). Cada tipo tiene su canal (Mensajitos, Toques y
  «te amo», Lugares y camino, Casita y Mesecitos, Otros): en Ajustes de Android puedes darle a cada uno su sonido.
- **Permisos del teléfono** (Configuración de la app, sólo dentro de la app): notificaciones, ubicación,
  ubicación todo el tiempo, sin límite de batería, cámara y micrófono, cada uno con su botón; y «Ajustes del
  teléfono» para lo que Android sólo deja cambiar ahí.
- **Ubicación con la app cerrada**: un servicio en primer plano manda tu ubicación (como mucho cada 45 s, o antes
  si te moviste) a `PUT /api/ubicacion`; sigue al reiniciar el teléfono.
- **Atrás** con la animación de Android 16 (predictive back).

Lo que todavía no: sonidos propios por cada mensajito dentro de la app (hoy se eligen por canal en Android),
pantallas nativas y la app de iPhone. Ver `NATIVA.md`.

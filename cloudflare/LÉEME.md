# M.YNTHN en Cloudflare

El servidor del librito como **Worker de Cloudflare** + **un Durable Object con SQLite** (plan gratuito).
Se despliega solo: Cloudflare Workers Builds corre `npx wrangler deploy` con `wrangler.jsonc` (en la raíz).

```
navegador / app ──► https://marissamiamor.yonathanpartida8.workers.dev
                     ├─ páginas (index.html, EditorDev/, assets/…)  → archivos del repositorio, directo
                     ├─ /panel/                                     → servidor/panel (administrar, traer de Termux)
                     └─ /api/… · /m/… · /d/… · /p/… · /servidor.json → worker.js → Durable Object «librito» (base.js)
```

| Archivo | Qué hace |
|---|---|
| `worker.js` | La entrada: manda la API al Durable Object, sirve el panel y lo demás sale del repositorio. |
| `base.js` | El Durable Object: tablas (las de `servidor.py` + índices), sesiones, CORS, esperas en tiempo real, avisos. |
| `rutas/*.js` | Las rutas de `servidor.py`, una por una (cuentas, nube, detallitos, chat, juntos, casita, admin). |
| `fs.js` | Los archivos (fotos, audios, nube, detallitos, publicaciones) dentro de la base, en pedazos de 2 MB. |
| `zip.js` | Leer los .zip del editor sin cargarlos enteros y agregarles archivos. |
| `cripto.js` | Contraseñas (PBKDF2; scrypt para las que llegan de Termux), la caja de secretos de Termux y Web Push (VAPID). |
| `importar.js` | La mudanza: pide `/api/dueno/traspaso` a Termux (un .tar con su SQLite y archivos) y lo acomoda aquí. |

**Probar en tu compu**: `npx wrangler dev` en la raíz del repositorio (abre `http://127.0.0.1:8787`).

**Límites del plan gratuito** (sobran para una pareja): 100 000 pedidos al día, 5 GB en total, 100 000 filas
escritas y 5 millones leídas al día, 100 MB por subida. Por eso el tope de subida es 95 MB y las consultas que se
repiten mucho (latido, chat, casita) usan índices para leer sólo lo nuevo.

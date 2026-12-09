/**
 * La mudanza: traer TODO lo que tenía el servidor de Termux (cuentas, sesiones, chats, casita, nube, fotos,
 * stickers, audios, detallitos y la llave de las notificaciones) sin tocar nada allá: se le pide lo mismo
 * que pedía un teléfono nuevo al «traer el servidor» (/api/dueno/traspaso, con la contraseña del dueño), que
 * es un .tar con su base SQLite y sus archivos. Al terminar, el de Termux se da por relevado y se apaga solo.
 */
import { Falla, DUENO, ahora, iso, nombreDueno, rutaSegura, deb64, sha256, tokenUrl } from "./util.js";
import { abrirCaja, jwkDeEscalar, verificar, hashear } from "./cripto.js";
import { TABLAS } from "./base.js";
import { codigoLibre } from "./rutas/cuentas.js";

// ── Lector de archivos SQLite (sólo lo necesario para recorrer cada tabla) ──
function varint(b, o) {
  let v = 0;
  for (let i = 0; i < 8; i++) {
    const x = b[o + i];
    v = v * 128 + (x & 0x7f);
    if (!(x & 0x80)) return [v, i + 1];
  }
  return [v * 256 + b[o + 8], 9];
}

export function leerSqlite(buf) {
  const td = new TextDecoder();
  if (td.decode(buf.subarray(0, 15)) !== "SQLite format 3") throw new Falla("La base que mandó Termux no es SQLite.");
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  let tp = dv.getUint16(16);
  if (tp === 1) tp = 65536;
  const util = tp - buf[20];
  if (dv.getUint32(56) > 1) throw new Falla("La base de Termux usa un texto que no es UTF-8.");
  const pagina = (n) => (n - 1) * tp;

  function contenido(cel, p, local) {
    // p: tamaño total; local: lo que cabe en la página; el resto, en páginas de desborde.
    const out = new Uint8Array(p);
    out.set(buf.subarray(cel, cel + local));
    let llevo = local, sig = dv.getUint32(cel + local);
    while (llevo < p && sig) {
      const o = pagina(sig), n = Math.min(util - 4, p - llevo);
      out.set(buf.subarray(o + 4, o + 4 + n), llevo);
      llevo += n;
      sig = dv.getUint32(o);
    }
    return out;
  }

  function* filas(raiz) {
    const pila = [raiz], vistas = new Set();
    while (pila.length) {
      const n = pila.pop();
      if (vistas.has(n) || n < 1 || pagina(n) >= buf.length) continue;
      vistas.add(n);
      const base = pagina(n), h = n === 1 ? base + 100 : base, tipo = buf[h], celdas = dv.getUint16(h + 3);
      if (tipo === 0x05) {
        const hijos = [];
        for (let i = 0; i < celdas; i++) hijos.push(dv.getUint32(base + dv.getUint16(h + 12 + i * 2)));
        hijos.push(dv.getUint32(h + 8));
        for (let i = hijos.length - 1; i >= 0; i--) pila.push(hijos[i]);
      } else if (tipo === 0x0d) {
        for (let i = 0; i < celdas; i++) {
          let o = base + dv.getUint16(h + 8 + i * 2);
          const [p, a] = varint(buf, o); o += a;
          const [rowid, b] = varint(buf, o); o += b;
          const X = util - 35;
          let local = p;
          if (p > X) {
            const M = Math.floor(((util - 12) * 32) / 255) - 23, K = M + ((p - M) % (util - 4));
            local = K <= X ? K : M;
          }
          yield [rowid, local < p ? contenido(o, p, local) : buf.subarray(o, o + p)];
        }
      }
    }
  }

  function registro(b) {
    const [hl, a] = varint(b, 0);
    const tipos = [];
    for (let o = a; o < hl;) { const [t, k] = varint(b, o); tipos.push(t); o += k; }
    const vals = [], v = new DataView(b.buffer, b.byteOffset, b.byteLength);
    let o = hl;
    for (const t of tipos) {
      if (t === 0) vals.push(null);
      else if (t >= 1 && t <= 6) {
        const n = [0, 1, 2, 3, 4, 6, 8][t];
        let x = 0n;
        for (let i = 0; i < n; i++) x = (x << 8n) | BigInt(b[o + i]);
        if (b[o] & 0x80) x -= 1n << BigInt(n * 8);
        vals.push(Number(x));
        o += n;
      } else if (t === 7) { vals.push(v.getFloat64(o)); o += 8; }
      else if (t === 8) vals.push(0);
      else if (t === 9) vals.push(1);
      else if (t >= 12 && t % 2 === 0) { const n = (t - 12) / 2; vals.push(b.slice(o, o + n).buffer); o += n; }
      else if (t >= 13) { const n = (t - 13) / 2; vals.push(td.decode(b.subarray(o, o + n))); o += n; }
      else vals.push(null);
    }
    return vals;
  }

  const tablas = {};
  for (const [, p] of filas(1)) {
    const [tipo, nombre, , raiz, sql] = registro(p);
    if (tipo === "table" && sql) tablas[nombre] = { raiz, sql };
  }
  return { tablas, filas: (raiz) => (function* () { for (const [rowid, p] of filas(raiz)) yield [rowid, registro(p)]; })() };
}

/** Las columnas de un CREATE TABLE (con lo que trae ALTER TABLE ADD COLUMN), su DEFAULT y cuál es el rowid. */
export function columnas(sql) {
  const ini = sql.indexOf("("), fin = sql.lastIndexOf(")");
  const cuerpo = sql.slice(ini + 1, fin), partes = [];
  let nivel = 0, cur = "", comilla = "";
  for (const c of cuerpo) {
    if (comilla) { cur += c; if (c === comilla) comilla = ""; continue; }
    if (c === "'" || c === '"') { comilla = c; cur += c; continue; }
    if (c === "(") nivel++;
    if (c === ")") nivel--;
    if (c === "," && !nivel) { partes.push(cur.trim()); cur = ""; } else cur += c;
  }
  if (cur.trim()) partes.push(cur.trim());
  const cols = [];
  for (const def of partes) {
    if (/^(PRIMARY|UNIQUE|CHECK|FOREIGN|CONSTRAINT)\b/i.test(def)) continue;
    const nombre = def.split(/\s+/)[0].replace(/^["`[]|["`\]]$/g, "");
    const m = /DEFAULT\s+('((?:[^']|'')*)'|-?\d+(?:\.\d+)?)/i.exec(def);
    const defecto = m ? (m[2] !== undefined ? m[2].replace(/''/g, "'") : Number(m[1])) : null;
    cols.push({ nombre, defecto, rowid: /^\S+\s+INTEGER\s+PRIMARY\s+KEY/i.test(def) });
  }
  return cols;
}

// ── Lector de .tar en flujo (como lo arma tarfile de Python, con cabeceras PAX) ──
class Lector {
  constructor(flujo) { this.r = flujo.getReader(); this.cola = []; this.hay = 0; this.fin = false; this.total = 0; }
  async llenar(n) {
    while (this.hay < n && !this.fin) {
      const { done, value } = await this.r.read();
      if (done) { this.fin = true; break; }
      const v = value instanceof Uint8Array ? value : new Uint8Array(value);
      this.cola.push(v); this.hay += v.length; this.total += v.length;
    }
  }
  tomar(n) {
    n = Math.min(n, this.hay);
    const out = new Uint8Array(n);
    let o = 0;
    while (o < n) {
      const c = this.cola[0], k = Math.min(c.length, n - o);
      out.set(c.subarray(0, k), o);
      o += k;
      if (k === c.length) this.cola.shift(); else this.cola[0] = c.subarray(k);
    }
    this.hay -= n;
    return out;
  }
  async leer(n) { await this.llenar(n); return this.tomar(n); }
  /** Pasa n bytes a «alTrozo» a medida que llegan (sin juntarlos). */
  async pasar(n, alTrozo) {
    while (n > 0) {
      if (!this.hay) await this.llenar(1);
      if (!this.hay) throw new Falla("La copia de Termux llegó cortada.", 502);
      const c = this.cola[0], k = Math.min(c.length, n);
      alTrozo(c.subarray(0, k));
      if (k === c.length) this.cola.shift(); else this.cola[0] = c.subarray(k);
      this.hay -= k; n -= k;
    }
  }
}

const texto0 = (b) => { const i = b.indexOf(0); return new TextDecoder().decode(i < 0 ? b : b.subarray(0, i)); };
const octal = (b) => parseInt(texto0(b).trim() || "0", 8) || 0;
function pax(b) {
  const out = {}, td = new TextDecoder();
  for (let o = 0; o < b.length;) {
    let sp = o;
    while (sp < b.length && b[sp] !== 0x20) sp++;
    const largo = parseInt(td.decode(b.subarray(o, sp)), 10);
    if (!(largo > 0)) break;
    const rec = td.decode(b.subarray(sp + 1, o + largo - 1));
    const eq = rec.indexOf("=");
    if (eq > 0) out[rec.slice(0, eq)] = rec.slice(eq + 1);
    o += largo;
  }
  return out;
}

/** Las rutas de la copia más nueva de cada proyecto (según la base, que llega primero en el .tar). */
function proyectosNuevos(b) {
  try {
    const db = leerSqlite(b), t = db.tablas.proyectos;
    if (!t) return new Set();
    const cols = columnas(t.sql).map((c) => c.nombre), mejor = new Map();
    for (const [, v] of db.filas(t.raiz)) {
      const o = Object.fromEntries(cols.map((c, i) => [c, v[i] ?? null]));
      const k = o.usuario_id + "|" + (o.clave || o.nombre);
      if (!mejor.has(k) || (o.creado || 0) > (mejor.get(k).creado || 0)) mejor.set(k, o);
    }
    return new Set([...mejor.values()].map((o) => (o.ruta ? `proyectos/${o.ruta}` : `proyectos/${o.usuario_id}/${o.id}.zip`)));
  } catch (e) { return null; }
}

const CARPETAS = ["nube/", "fotos/", "mensajitos-media/", "detallitos/", "proyectos/", "publicaciones/"];
const SIN_TRAER = new Set(["actividad"]);   // (el registro de actividad no hace falta)

/** Borra lo de aquí (se quedan la llave y los ajustes de este servidor) para recibir lo de Termux. */
export function vaciar(B) {
  for (const t of TABLAS) B.sql.exec(`DELETE FROM ${t}`);
  B._instalado = false;
  B.sql.exec("DELETE FROM fs_partes");
  B.sql.exec("DELETE FROM fs");
  B.sql.exec("DELETE FROM trabajos");
}

/** Pone las tablas de la base de Termux, sus ajustes, la llave de los avisos y deja al dueño como administrador. */
export async function acomodarBase(B, { base, config, llave, secretos, usuario, contrasena }) {
  const db = leerSqlite(base), cuenta = {};
  for (const t of TABLAS) {
    const src = db.tablas[t];
    if (!src || SIN_TRAER.has(t)) continue;
    const cols = columnas(src.sql), destino = new Set(B.sql.exec(`SELECT * FROM ${t} LIMIT 0`).columnNames);
    const usar = cols.map((c, i) => [c, i]).filter(([c]) => destino.has(c.nombre));
    const ins = `INSERT OR REPLACE INTO ${t}(${usar.map(([c]) => c.nombre).join(",")}) VALUES(${usar.map(() => "?").join(",")})`;
    let n = 0;
    for (const [rowid, vals] of db.filas(src.raiz)) {
      const fila = usar.map(([c, i]) => (c.rowid ? rowid : i < vals.length ? vals[i] : c.defecto));
      const o = Object.fromEntries(usar.map(([c], k) => [c.nombre, fila[k]]));
      if (t === "sesiones" && !(o.expira > ahora())) continue;
      if ((t === "trazos" || t === "dibujos") && o.borrado) continue;
      B.sql.exec(ins, ...fila);
      n++;
    }
    cuenta[t] = n;
  }
  // Los ajustes que sí aplican aquí (lo del teléfono, el túnel y GitHub, no).
  if (config && typeof config === "object") {
    const aj = {};
    for (const k of ["nombre", "registro", "origenes", "permitir_local", "max_usuarios", "cuota_mb", "max_publicaciones", "copias_por_proyecto"]) if (k in config) aj[k] = config[k];
    B.ajPoner(aj);
  }
  // La llave de las notificaciones: así los aparatos siguen recibiendo avisos sin volver a prenderlos.
  let avisos = false;
  const caja = await abrirCaja(llave, secretos);
  if (caja && /^[0-9a-f]{1,64}$/.test(caja.vapid || "")) { B.ajPoner({ vapid_jwk: jwkDeEscalar(caja.vapid) }); avisos = true; }
  // La contraseña del dueño queda rehecha aquí (entrar será más rápido) y su cuenta, de administrador.
  const du = B.uno("SELECT * FROM usuarios WHERE usuario=?", usuario);
  if (du) {
    const [ok] = await verificar(contrasena, du.hash);
    if (ok) B.x("UPDATE usuarios SET hash=?, rol='admin', estado='activo' WHERE id=?", await hashear(contrasena), du.id);
  }
  for (const u of B.q("SELECT id FROM usuarios WHERE codigo_amor IS NULL")) B.x("UPDATE usuarios SET codigo_amor=? WHERE id=?", codigoLibre(B), u.id);
  B._instalado = false;
  return { cuenta, avisos };
}

/** Cuando ya llegaron los archivos: lo publicado queda en /p/, las copias de proyectos sin archivo se quitan. */
export function cerrarMudanza(B, h, cuenta = {}) {
  for (const p of B.q("SELECT id, usuario_id, ruta FROM proyectos")) {
    if (!B.fs.existe(p.ruta ? `proyectos/${p.ruta}` : `proyectos/${p.usuario_id}/${p.id}.zip`)) { B.x("DELETE FROM proyectos WHERE id=?", p.id); if (cuenta.proyectos) cuenta.proyectos--; }
  }
  for (const p of B.q("SELECT slug FROM publicaciones WHERE estado<>'publicada'")) {
    if (B.fs.existe(`publicaciones/${p.slug}/index.html`)) B.x("UPDATE publicaciones SET estado='publicada', enlace=?, error='' WHERE slug=?", `${B.urlPublica() || h.miOrigen()}/p/${p.slug}/`, p.slug);
  }
  B.casaV.clear();
  B.chatCambio();
  B.dibujoCambio();
}

/** POST /api/dueno/traer { url, contrasena } → avance en líneas JSON mientras se trae todo. */
export async function servirMudanza(B, h) {
  if (B.mudanza) throw new Falla("Ya se está trayendo todo de Termux: espera a que termine.", 409);
  if (B.instalado()) {
    const s = await B.sesion(h);
    if (!s || s.rol !== "admin") throw new Falla("Este servidor ya tiene cuentas: entra primero como administrador (la cuenta del dueño) en esta misma página.", 403);
  }
  const d = await h.cuerpoJson();
  let url = String(d.url || "").trim().replace(/\/+$/, "");
  if (!/^https:\/\/[A-Za-z0-9.-]+(:\d+)?$/.test(url) && !(B.aj("permitir_local") && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(url))) {
    throw new Falla("Escribe la dirección de tu servidor de Termux (empieza con https://).");
  }
  if (url === h.miOrigen()) throw new Falla("Esa es la dirección de este mismo servidor: escribe la de Termux.");
  const usuario = nombreDueno(d.usuario || DUENO), contrasena = String(d.contrasena || "");
  if (!contrasena) throw new Falla("Escribe la contraseña de la cuenta del dueño.");
  const apagar = d.apagar !== false;

  const { readable, writable } = new TransformStream();
  const w = writable.getWriter(), te = new TextEncoder();
  const decir = (o) => w.write(te.encode(JSON.stringify(o) + "\n")).catch(() => {});
  B.mudanza = { inicio: ahora() };
  const trabajo = mudar(B, h, url, usuario, contrasena, apagar, decir)
    .then((r) => decir({ listo: true, ...r }))
    .catch((e) => { console.log("Mudanza:", e && (e.stack || e.message)); return decir({ error: e instanceof Falla ? e.message : "Algo salió mal al traer los datos: " + String(e && e.message || e).slice(0, 200) }); })
    .finally(() => { B.mudanza = null; w.close().catch(() => {}); });
  B.ctx.waitUntil(trabajo);
  return new Response(readable, { headers: h.comunes({ "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store" }) });
}

async function mudar(B, h, url, usuario, contrasena, apagar, decir) {
  await decir({ paso: "Buscando tu servidor de Termux…" });
  let sal;
  try {
    const r = await fetch(url + "/api/salud", { headers: { "User-Agent": "librito-cloudflare" } });
    sal = await r.json();
  } catch (e) { throw new Falla("No contesta el servidor de Termux en esa dirección. Préndelo («librito iniciar») y revisa la dirección («librito estado»)."); }
  if (!sal || !sal.ok) throw new Falla("Esa dirección no es un servidor M.YNTHN.");
  if (sal.cloudflare) throw new Falla("Esa dirección ya es un servidor en Cloudflare: escribe la de Termux.");
  if (sal.relevado) throw new Falla("Ese servidor de Termux ya se había pasado a otro lado.");

  await decir({ paso: "Pidiéndole todo a Termux (con la contraseña del dueño)…" });
  const r = await fetch(url + "/api/dueno/traspaso", {
    method: "POST", headers: { "Content-Type": "application/json", "User-Agent": "librito-cloudflare" },
    body: JSON.stringify({ usuario, contrasena }),
  });
  if (!r.ok) {
    let m = "";
    try { m = (await r.json()).error || ""; } catch (e) { /* nada */ }
    throw new Falla(m || `Termux contestó ${r.status}.`, r.status === 403 ? 403 : 502);
  }
  const relevo = r.headers.get("X-Relevo") || "";
  const cancelar = async () => {
    if (!relevo) return;
    try { await fetch(url + "/api/dueno/cancelar", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: relevo }) }); } catch (e) { /* nada */ }
  };

  try {
    // Lo de aquí se borra (se queda la llave de este servidor y sus ajustes) y se pone lo de Termux.
    await decir({ paso: "Preparando este servidor…" });
    vaciar(B);

    const L = new Lector(r.body);
    let proyectosQueVan = null, base = null, config = null, llave = null, secretos = null, nArch = 0, bytes = 0, largo = null, ultimoAviso = 0;
    for (;;) {
      const cab = await L.leer(512);
      if (cab.length < 512 || cab.every((x) => x === 0)) break;
      let nombre = texto0(cab.subarray(0, 100));
      const prefijo = texto0(cab.subarray(345, 500));
      if (prefijo && new TextDecoder().decode(cab.subarray(257, 262)) === "ustar") nombre = prefijo + "/" + nombre;
      const tam = octal(cab.subarray(124, 136)), tipo = String.fromCharCode(cab[156] || 48), relleno = (512 - (tam % 512)) % 512;
      if (tipo === "x" || tipo === "g" || tipo === "L") {
        const meta = await L.leer(tam);
        await L.leer(relleno);
        if (tipo === "x") largo = pax(meta).path || null;
        if (tipo === "L") largo = texto0(meta);
        continue;
      }
      if (largo) { nombre = largo; largo = null; }
      nombre = nombre.replace(/^\.\//, "");
      if (tipo !== "0" && tipo !== "\0" && tipo !== "7") { await L.pasar(tam, () => {}); await L.leer(relleno); continue; }
      if (nombre === "librito.db" || nombre === "config.json" || nombre === "llave.bin" || nombre === "secretos.bin") {
        const b = await L.leer(tam);
        if (nombre === "librito.db") { base = b; proyectosQueVan = proyectosNuevos(b); }
        else if (nombre === "config.json") { try { config = JSON.parse(new TextDecoder().decode(b)); } catch (e) { config = null; } }
        else if (nombre === "llave.bin") llave = b;
        else secretos = b;
      } else if (rutaSegura(nombre) && CARPETAS.some((c) => nombre.startsWith(c)) && !nombre.startsWith("nube/tmp") &&
        !(nombre.startsWith("proyectos/") && proyectosQueVan && !proyectosQueVan.has(nombre))) {
        const e = B.fs.escritor(nombre);
        await L.pasar(tam, (t) => e.escribir(t));
        e.cerrar();
        nArch++;
        bytes += tam;
        if (Date.now() - ultimoAviso > 1500) { ultimoAviso = Date.now(); await decir({ paso: `Trayendo archivos: ${nArch} (${(bytes / 1048576).toFixed(1)} MB)…` }); }
      } else await L.pasar(tam, () => {});
      await L.leer(relleno);
    }
    if (!base) throw new Falla("La copia de Termux no trajo su base de datos.", 502);

    await decir({ paso: `Acomodando las cuentas, chats y la casita (${(base.length / 1048576).toFixed(1)} MB)…` });
    const { cuenta, avisos } = await acomodarBase(B, { base, config, llave, secretos, usuario, contrasena });
    cerrarMudanza(B, h, cuenta);

    let apagado = false;
    if (apagar && relevo) {
      await decir({ paso: "Diciéndole a Termux que ya puede descansar…" });
      try {
        const rr = await fetch(url + "/api/dueno/relevo", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: relevo, url: B.urlPublica() || h.miOrigen() }) });
        apagado = rr.ok;
      } catch (e) { apagado = false; }
    } else await cancelar();
    const resumen = { de: url, en: iso(), usuarios: cuenta.usuarios || 0, mensajes: cuenta.mensajes || 0, archivos: nArch, mb: +(bytes / 1048576).toFixed(1), avisos, apagado, filas: cuenta };
    B.ajPoner({ mudanza: resumen });
    B.actividad(usuario, "mudanza", `desde ${url}: ${resumen.usuarios} cuentas, ${nArch} archivos`, h.ip());
    return resumen;
  } catch (e) {
    await cancelar();
    throw e;
  }
}

// ── La mudanza «empujada» desde el teléfono (servidor/mudar.py): sin túnel y sin abrir nada ──
//   1. POST /api/dueno/recibir            un .tar chiquito con la base, config.json, llave.bin y secretos.bin
//                                          (con la contraseña del dueño, que se comprueba con la base que llega)
//   2. PUT  /api/dueno/recibir/archivo     cada archivo, a pedazos (?ruta=…&desde=…&tam=…)
//   3. POST /api/dueno/recibir/fin         listo: lo publicado queda en /p/ y el resumen se guarda
function tarChico(b) {
  const out = {};
  let o = 0, largo = null;
  while (o + 512 <= b.length) {
    const cab = b.subarray(o, o + 512);
    if (cab.every((x) => x === 0)) break;
    let nombre = texto0(cab.subarray(0, 100));
    const tam = octal(cab.subarray(124, 136)), tipo = String.fromCharCode(cab[156] || 48);
    const datos = b.subarray(o + 512, o + 512 + tam);
    o += 512 + tam + ((512 - (tam % 512)) % 512);
    if (tipo === "x") { largo = pax(datos).path || null; continue; }
    if (largo) { nombre = largo; largo = null; }
    if (tipo === "0" || tipo === "\0") out[nombre.replace(/^\.\//, "")] = datos;
  }
  return out;
}

function hashDe(base, usuario) {
  const db = leerSqlite(base), t = db.tablas.usuarios;
  if (!t) return null;
  const cols = columnas(t.sql).map((c) => c.nombre), iu = cols.indexOf("usuario"), ih = cols.indexOf("hash");
  for (const [, v] of db.filas(t.raiz)) if (v[iu] === usuario) return v[ih];
  return null;
}

async function permisoMudanza(h) {
  const m = h.B.aj("mudanza_recibir"), t = h.headers.get("X-Mudanza") || "";
  if (!m || !t || !(m.expira > ahora()) || (await sha256(t)) !== m.hash) throw new Falla("Ese permiso para la mudanza ya no sirve: vuelve a correr la mudanza en el teléfono.", 403);
  return m;
}

const rutaOk = (r) => rutaSegura(r) && CARPETAS.some((c) => r.startsWith(c)) && !r.startsWith("nube/tmp");

export const RUTAS_RECIBIR = [
  ["POST", "/api/dueno/recibir", "todos", async (h) => {
    const B = h.B, ip = h.ip();
    if (B.frenado("mudar:" + ip)) throw new Falla("Demasiados intentos. Espera unos minutos.", 429);
    if (B.mudanza) throw new Falla("Ya hay una mudanza en camino: espera a que termine.", 409);
    const usuario = nombreDueno(h.headers.get("X-Mudanza-Usuario") || DUENO);
    let contrasena = "";
    try { contrasena = new TextDecoder().decode(deb64(h.headers.get("X-Mudanza-Clave") || "")); } catch (e) { contrasena = ""; }
    if (!contrasena) throw new Falla("Falta la contraseña de la cuenta del dueño.");
    const e = tarChico(await h.cuerpoBytes(95 * 1024 * 1024, "La base de Termux pesa demasiado para un solo envío."));
    const base = e["librito.db"];
    if (!base) throw new Falla("No llegó la base de Termux (librito.db).");
    // ¿Es de verdad el dueño? Se comprueba con la base que llega… y, si aquí ya hay cuentas, también con la de aquí.
    const [ok] = await verificar(contrasena, hashDe(base, usuario) || "");
    let okAqui = true;
    if (ok && B.instalado()) {
      const aqui = B.uno("SELECT hash FROM usuarios WHERE usuario=?", usuario);
      [okAqui] = aqui ? await verificar(contrasena, aqui.hash) : [false];
    }
    if (!ok || !okAqui) {
      B.fallo("mudar:" + ip, 5);
      throw new Falla(ok ? "Este servidor ya tiene cuentas: la contraseña tiene que ser la del dueño de aquí." : "Esa no es la contraseña de la cuenta del dueño.", 403);
    }
    B.acierto("mudar:" + ip);
    B.mudanza = { inicio: ahora() };
    try {
      vaciar(B);
      let config = null;
      try { config = e["config.json"] ? JSON.parse(new TextDecoder().decode(e["config.json"])) : null; } catch (x) { config = null; }
      const { cuenta, avisos } = await acomodarBase(B, { base, config, llave: e["llave.bin"], secretos: e["secretos.bin"], usuario, contrasena });
      const token = tokenUrl(24);
      B.ajPoner({ mudanza_recibir: { hash: await sha256(token), expira: ahora() + 12 * 3600, cuenta, avisos, archivos: 0, bytes: 0 } });
      B.actividad(usuario, "mudanza", "llegó la base de Termux", ip);
      return h.responder(200, { token, filas: cuenta, avisos });
    } finally { B.mudanza = null; }
  }],

  ["PUT", "/api/dueno/recibir/archivo", "todos", async (h) => {
    const B = h.B, m = await permisoMudanza(h), q = h.params, ruta = String(q.ruta || "");
    if (!rutaOk(ruta)) throw new Falla("Esa ruta no se acepta.", 400);
    const desde = parseInt(q.desde || "0", 10), tam = parseInt(q.tam || "0", 10);
    if (!(desde >= 0) || !(tam >= 0) || desde > tam) throw new Falla("desde/tam no son válidos.", 400);
    let tengo;
    if (tam === 0) tengo = B.fs.escribir(ruta, new Uint8Array(0));
    else {
      const datos = await h.cuerpoBytes(32 * 1024 * 1024, "Esa parte es demasiado grande.");
      if (desde === 0) tengo = B.fs.escribir(ruta, datos);
      else {
        const ya = B.fs.tam(ruta);
        if (ya !== desde) return h.responder(409, { error: "Esa parte no sigue a la anterior.", tengo: Math.max(0, ya) });
        tengo = B.fs.anexar(ruta, datos);
      }
      if (tengo > tam) { B.fs.borrar(ruta); throw new Falla("Llegó más de lo que dijiste que pesaba."); }
    }
    if (tengo === tam) B.ajPoner({ mudanza_recibir: { ...m, archivos: (m.archivos || 0) + 1, bytes: (m.bytes || 0) + tam } });
    return h.responder(200, { tengo });
  }],

  ["POST", "/api/dueno/recibir/fin", "todos", async (h) => {
    const B = h.B, m = await permisoMudanza(h), cuenta = { ...(m.cuenta || {}) };
    cerrarMudanza(B, h, cuenta);
    const resumen = { de: "Termux (desde el teléfono)", en: iso(), usuarios: cuenta.usuarios || 0, mensajes: cuenta.mensajes || 0,
      archivos: m.archivos || 0, mb: +((m.bytes || 0) / 1048576).toFixed(1), avisos: !!m.avisos, apagado: true, filas: cuenta };
    B.ajPoner({ mudanza: resumen, mudanza_recibir: null });
    B.actividad(DUENO, "mudanza", `${resumen.usuarios} cuentas, ${resumen.archivos} archivos`, h.ip());
    return h.responder(200, resumen);
  }],
];

/**
 * M.YNTHN en Cloudflare: UN Durable Object con SQLite guarda todo (cuentas, sesiones, chats, casita, nube,
 * fotos…). Es servidor.py pasado a JavaScript: las mismas rutas, las mismas respuestas y las mismas tablas
 * (así los datos de Termux se traen tal cual). Lo que en el teléfono eran hilos y candados aquí no hace
 * falta: el Durable Object atiende un pedido a la vez entre cada espera.
 */
import { DurableObject } from "cloudflare:workers";
import { FS, ESQUEMA_FS } from "./fs.js";
import { mandarPush, vapidNueva } from "./cripto.js";
import { Falla, VERSION, ahora, iso, mimeDe, sha256, tokenHex } from "./util.js";
import cuentas from "./rutas/cuentas.js";
import nube from "./rutas/nube.js";
import detallitos from "./rutas/detallitos.js";
import chat from "./rutas/chat.js";
import juntos from "./rutas/juntos.js";
import casita from "./rutas/casita.js";
import admin from "./rutas/admin.js";
import { servirMudanza, RUTAS_RECIBIR } from "./importar.js";

export const ESQUEMA = `
CREATE TABLE IF NOT EXISTS usuarios(id INTEGER PRIMARY KEY, usuario TEXT UNIQUE NOT NULL, hash TEXT NOT NULL,
  rol TEXT NOT NULL DEFAULT 'editor', estado TEXT NOT NULL DEFAULT 'pendiente', creado REAL, ultimo REAL,
  codigo_amor TEXT, pareja_id INTEGER, pareja_desde REAL, visto REAL, nombre TEXT, cumple TEXT, novios TEXT, foto_v REAL,
  genero TEXT, pais TEXT, chat_visto INTEGER DEFAULT 1);
CREATE UNIQUE INDEX IF NOT EXISTS usuarios_codigo_amor ON usuarios(codigo_amor);
CREATE TABLE IF NOT EXISTS sesiones(id TEXT PRIMARY KEY, usuario_id INTEGER NOT NULL, creado REAL, expira REAL, ultimo REAL,
  cliente TEXT, agente TEXT, ip TEXT);
CREATE INDEX IF NOT EXISTS sesiones_usuario ON sesiones(usuario_id);
CREATE TABLE IF NOT EXISTS publicaciones(slug TEXT PRIMARY KEY, titulo TEXT, usuario_id INTEGER, paginas INTEGER, archivos INTEGER,
  bytes INTEGER, creado REAL, actualizado REAL, enlace TEXT, commit_sha TEXT, estado TEXT, error TEXT);
CREATE TABLE IF NOT EXISTS proyectos(id TEXT PRIMARY KEY, usuario_id INTEGER, nombre TEXT, bytes INTEGER, creado REAL, paginas INTEGER,
  clave TEXT, ruta TEXT);
CREATE TABLE IF NOT EXISTS invitaciones(id TEXT PRIMARY KEY, hash TEXT UNIQUE, creado REAL, expira REAL, usado_por INTEGER, nota TEXT);
CREATE TABLE IF NOT EXISTS actividad(id INTEGER PRIMARY KEY, t REAL, usuario TEXT, accion TEXT, detalle TEXT, ip TEXT);
CREATE TABLE IF NOT EXISTS detallitos(id TEXT PRIMARY KEY, de INTEGER, para INTEGER, titulo TEXT, mensaje TEXT, color TEXT,
  creado REAL, visto REAL, bytes INTEGER, borrado_de INTEGER DEFAULT 0, borrado_para INTEGER DEFAULT 0,
  reaccion TEXT, reaccion_t REAL, reaccion_vista INTEGER DEFAULT 1, portadita TEXT, tipo TEXT DEFAULT 'pagina');
CREATE INDEX IF NOT EXISTS detallitos_para ON detallitos(para, borrado_para);
CREATE INDEX IF NOT EXISTS detallitos_de ON detallitos(de, borrado_de);
CREATE TABLE IF NOT EXISTS archivos(sha TEXT PRIMARY KEY, tam INTEGER, mime TEXT, creado REAL);
CREATE TABLE IF NOT EXISTS archivos_de(usuario_id INTEGER, sha TEXT, creado REAL, PRIMARY KEY(usuario_id, sha));
CREATE TABLE IF NOT EXISTS libritos(usuario_id INTEGER, clave TEXT, nombre TEXT, editado REAL, subido REAL, paginas INTEGER,
  tam INTEGER, aparato TEXT, PRIMARY KEY(usuario_id, clave));
CREATE TABLE IF NOT EXISTS copias(id TEXT PRIMARY KEY, usuario_id INTEGER, clave TEXT, nombre TEXT, creado REAL, paginas INTEGER, tam INTEGER);
CREATE TABLE IF NOT EXISTS ajustes_de(usuario_id INTEGER PRIMARY KEY, datos TEXT, editado REAL);
CREATE TABLE IF NOT EXISTS mensajes(id INTEGER PRIMARY KEY AUTOINCREMENT, de INTEGER, para INTEGER, texto TEXT, gif TEXT,
  creado REAL, visto REAL, reaccion TEXT, reaccion_t REAL, stickers TEXT, borrado INTEGER DEFAULT 0, actualizado REAL,
  espacio INTEGER, audio TEXT, editado REAL, respuesta TEXT);
CREATE INDEX IF NOT EXISTS mensajes_par ON mensajes(de, para, id);
CREATE INDEX IF NOT EXISTS mensajes_para_visto ON mensajes(para, visto);
CREATE INDEX IF NOT EXISTS mensajes_act ON mensajes(actualizado);
CREATE INDEX IF NOT EXISTS mensajes_de_creado ON mensajes(de, creado);
CREATE TABLE IF NOT EXISTS trazos(id INTEGER PRIMARY KEY AUTOINCREMENT, de INTEGER, para INTEGER, ancla INTEGER, color TEXT,
  ancho REAL, puntos TEXT, fin INTEGER DEFAULT 0, borrado INTEGER DEFAULT 0, creado REAL, actualizado REAL);
CREATE INDEX IF NOT EXISTS trazos_par ON trazos(de, para, id);
CREATE INDEX IF NOT EXISTS trazos_act ON trazos(actualizado);
CREATE INDEX IF NOT EXISTS trazos_de_creado ON trazos(de, creado);
CREATE TABLE IF NOT EXISTS lienzos(id INTEGER PRIMARY KEY AUTOINCREMENT, a INTEGER, b INTEGER, nombre TEXT, fondo TEXT,
  creado REAL, actualizado REAL, borrado INTEGER DEFAULT 0);
CREATE INDEX IF NOT EXISTS lienzos_par ON lienzos(a, b);
CREATE TABLE IF NOT EXISTS dibujos(id INTEGER PRIMARY KEY AUTOINCREMENT, lienzo INTEGER, de INTEGER, pincel TEXT, color TEXT,
  ancho REAL, puntos TEXT, fin INTEGER DEFAULT 0, borrado INTEGER DEFAULT 0, creado REAL, actualizado REAL);
CREATE INDEX IF NOT EXISTS dibujos_lienzo ON dibujos(lienzo, id);
CREATE INDEX IF NOT EXISTS dibujos_lienzo_act ON dibujos(lienzo, actualizado);
CREATE INDEX IF NOT EXISTS dibujos_de_creado ON dibujos(de, creado);
CREATE TABLE IF NOT EXISTS push(id INTEGER PRIMARY KEY AUTOINCREMENT, usuario_id INTEGER, sesion_id TEXT, endpoint TEXT UNIQUE,
  p256dh TEXT, auth TEXT, origen TEXT, aparato TEXT, creado REAL, ultimo_ok REAL, fallos INTEGER DEFAULT 0);
CREATE INDEX IF NOT EXISTS push_usuario ON push(usuario_id);
CREATE TABLE IF NOT EXISTS coleccion(id INTEGER PRIMARY KEY AUTOINCREMENT, usuario_id INTEGER, tipo TEXT, u TEXT, w INTEGER, h INTEGER,
  favorito INTEGER DEFAULT 0, usos INTEGER DEFAULT 0, ultimo REAL, creado REAL, UNIQUE(usuario_id, tipo, u));
CREATE TABLE IF NOT EXISTS mesecitos(id INTEGER PRIMARY KEY AUTOINCREMENT, a INTEGER, b INTEGER, mes INTEGER, autor INTEGER,
  titulo TEXT, texto TEXT, fotos TEXT, tema TEXT, creado REAL, actualizado REAL, visto REAL, UNIQUE(a, b, mes));
CREATE TABLE IF NOT EXISTS cositas(id INTEGER PRIMARY KEY AUTOINCREMENT, usuario_id INTEGER, tipo TEXT, nota TEXT,
  compartida INTEGER DEFAULT 0, dia TEXT, creado REAL, cuantos INTEGER DEFAULT 1, nivel INTEGER);
CREATE INDEX IF NOT EXISTS cositas_u ON cositas(usuario_id, tipo, dia);
CREATE TABLE IF NOT EXISTS cositas_ajustes(usuario_id INTEGER, tipo TEXT, compartir INTEGER DEFAULT 0, PRIMARY KEY(usuario_id, tipo));
CREATE TABLE IF NOT EXISTS ubicaciones(usuario_id INTEGER PRIMARY KEY, lat REAL, lng REAL, prec REAL, t REAL, desde REAL, clat REAL, clng REAL,
  vel REAL, modo TEXT, modo_t REAL);
CREATE TABLE IF NOT EXISTS lugares(id INTEGER PRIMARY KEY AUTOINCREMENT, a INTEGER, b INTEGER, autor INTEGER, nombre TEXT, lat REAL, lng REAL,
  radio REAL, avisar TEXT, alertas INTEGER DEFAULT 1, creado REAL, zona TEXT, clase TEXT DEFAULT 'lugar', emoji TEXT);
CREATE INDEX IF NOT EXISTS lugares_par ON lugares(a, b);
CREATE TABLE IF NOT EXISTS lugares_estado(lugar_id INTEGER, usuario_id INTEGER, dentro INTEGER, t REAL, PRIMARY KEY(lugar_id, usuario_id));
CREATE TABLE IF NOT EXISTS lugares_eventos(id INTEGER PRIMARY KEY AUTOINCREMENT, lugar_id INTEGER, usuario_id INTEGER, tipo TEXT, t REAL);
CREATE INDEX IF NOT EXISTS lugares_eventos_lugar ON lugares_eventos(lugar_id, id);
CREATE TABLE IF NOT EXISTS casitas(a INTEGER, b INTEGER, datos TEXT, t REAL, PRIMARY KEY(a, b));
CREATE TABLE IF NOT EXISTS monitos(usuario_id INTEGER PRIMARY KEY, datos TEXT, t REAL);
CREATE TABLE IF NOT EXISTS casita_msgs(id INTEGER PRIMARY KEY AUTOINCREMENT, a INTEGER, b INTEGER, de INTEGER, tipo TEXT, texto TEXT, leido INTEGER DEFAULT 0, t REAL);
CREATE INDEX IF NOT EXISTS casita_msgs_par ON casita_msgs(a, b, id);
CREATE TABLE IF NOT EXISTS toques(id INTEGER PRIMARY KEY AUTOINCREMENT, de INTEGER, para INTEGER, tipo TEXT, texto TEXT, t REAL, visto REAL);
CREATE INDEX IF NOT EXISTS toques_para ON toques(para, visto);
CREATE INDEX IF NOT EXISTS toques_par ON toques(de, para, id);
CREATE TABLE IF NOT EXISTS mes_cosas(id INTEGER PRIMARY KEY AUTOINCREMENT, a INTEGER, b INTEGER, mes INTEGER, tipo TEXT, autor INTEGER,
  texto TEXT, foto TEXT, valor INTEGER, hecho INTEGER DEFAULT 0, creado REAL, actualizado REAL);
CREATE INDEX IF NOT EXISTS mes_cosas_par ON mes_cosas(a, b, tipo, mes);
CREATE TABLE IF NOT EXISTS ajustes(clave TEXT PRIMARY KEY, valor TEXT);
CREATE TABLE IF NOT EXISTS trabajos(id TEXT PRIMARY KEY, usuario_id INTEGER, datos TEXT, t REAL);
`;

/** Las tablas que se traen de Termux (en este orden). */
export const TABLAS = ["usuarios", "sesiones", "publicaciones", "proyectos", "invitaciones", "actividad", "detallitos", "archivos", "archivos_de",
  "libritos", "copias", "ajustes_de", "mensajes", "trazos", "lienzos", "dibujos", "push", "coleccion", "mesecitos", "cositas", "cositas_ajustes",
  "ubicaciones", "lugares", "lugares_estado", "lugares_eventos", "casitas", "monitos", "casita_msgs", "toques", "mes_cosas"];

export const AJUSTES_BASE = {
  nombre: "M.YNTHN",
  registro: "abierto",          // abierto · codigo (con invitación) · cerrado
  origenes: [],                 // orígenes extra que pueden usar la API (además de la página de GitHub)
  permitir_local: true,         // http://localhost y 127.0.0.1 (para probar)
  url_publica: "",
  max_subida_mb: 95,            // (Cloudflare acepta hasta 100 MB por pedido en el plan gratuito)
  max_usuarios: 1000,
  cuota_mb: 1024,
  max_publicaciones: 30,
  copias_por_proyecto: 15,
  id_servidor: "",
  relevado: {},
  generacion: 0,
};

const RUTAS = [...cuentas, ...nube, ...detallitos, ...chat, ...juntos, ...casita, ...admin, ...RUTAS_RECIBIR]
  .map(([metodo, patron, quien, f]) => [metodo, new RegExp("^" + patron + "$"), quien, f]);

/** Lo que contesta aunque el servidor todavía no tenga sus datos. */
const LIBRES = new Set(["/api/info", "/api/salud", "/api/instalar", "/api/dueno/traer"]);

const CSP_PUB = "sandbox allow-scripts allow-popups allow-popups-to-escape-sandbox allow-forms allow-modals allow-downloads allow-pointer-lock allow-presentation allow-orientation-lock";

/** Un pedido: lo que llegó y cómo contestar (lo que en servidor.py era el Manejador). */
export class Pedido {
  constructor(B, req) {
    this.B = B;
    this.req = req;
    this.url = new URL(req.url);
    this.headers = req.headers;
    this.metodo = req.method === "HEAD" ? "GET" : req.method;
    this._p = null;
    this.galletas = [];
  }

  ip() {
    return (this.headers.get("CF-Connecting-IP") || (this.headers.get("X-Forwarded-For") || "").split(",")[0].trim() || "").slice(0, 64);
  }
  miOrigen() { return this.url.origin; }
  esHttps() { return this.url.protocol === "https:"; }
  esMio(o) { return o === this.miOrigen() || (!!this.B.urlPublica() && o === this.B.urlPublica()); }
  origenOk(o) {
    if (!o || this.esMio(o)) return true;
    if (this.B.origenes().has(o)) return true;
    return !!(this.B.aj("permitir_local") && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o));
  }

  /** ?a=1&b=2 (como parse_qs de Python: lo vacío no cuenta y vale el primero). */
  get params() {
    if (!this._p) {
      this._p = {};
      for (const [k, v] of this.url.searchParams) if (v !== "" && !(k in this._p)) this._p[k] = v;
    }
    return this._p;
  }

  largo() {
    const n = this.headers.get("Content-Length");
    return n == null ? -1 : /^\d+$/.test(n) ? parseInt(n, 10) : -2;
  }

  async cuerpoJson() {
    if (this._json !== undefined) return this._json;
    const n = this.largo();
    if (n === -2) throw new Falla("Content-Length inválido.");
    if (n > 64 * 1024) throw new Falla("Demasiado grande.", 413);
    const texto = this.req.body ? await this.req.text() : "";
    if (texto.length > 64 * 1024 * 4) throw new Falla("Demasiado grande.", 413);
    if (texto && !(this.headers.get("Content-Type") || "").includes("json")) throw new Falla("Se esperaba JSON.", 415);
    try { this._json = texto ? JSON.parse(texto) : {}; } catch (e) { throw new Falla("JSON inválido."); }
    if (this._json === null || typeof this._json !== "object" || Array.isArray(this._json)) {
      if (texto && (this._json === null || typeof this._json !== "object")) this._json = {};
    }
    return this._json;
  }

  /** El cuerpo entero (fotos chiquitas, stickers, audios), con tope. */
  async cuerpoBytes(max, msj) {
    const n = this.largo();
    if (n === 0 || !this.req.body) throw new Falla("No llegó nada.", 413);
    if (n > max) throw new Falla(msj, 413);
    const b = new Uint8Array(await this.req.arrayBuffer());
    if (!b.length) throw new Falla("No llegó nada.", 413);
    if (b.length > max) throw new Falla(msj, 413);
    return b;
  }

  /** El cuerpo a un archivo de fs (subidas grandes, sin cargarlas en memoria). */
  async cuerpoAArchivo(ruta, max = null) {
    const tope = max ?? this.B.aj("max_subida_mb") * 1024 * 1024;
    const n = this.largo();
    if (n > tope) throw new Falla(`Pesa más de ${this.B.aj("max_subida_mb")} MB (se puede cambiar en el panel → Ajustes).`, 413);
    return this.B.fs.escribirFlujo(ruta, this.req.body, tope);
  }

  comunes(h = {}) {
    const o = this.headers.get("Origin");
    const out = new Headers(h);
    if (o && !this.esMio(o) && this.origenOk(o)) {
      out.set("Access-Control-Allow-Origin", o);
      out.set("Access-Control-Expose-Headers", "Content-Disposition");
    }
    out.set("Vary", "Origin, Accept-Encoding");
    out.set("X-Content-Type-Options", "nosniff");
    out.set("Referrer-Policy", "no-referrer");
    for (const g of this.galletas) out.append("Set-Cookie", g);
    return out;
  }

  responder(codigo, cuerpo = "", tipo = "application/json; charset=utf-8", extra = {}) {
    if (cuerpo !== null && typeof cuerpo === "object" && !(cuerpo instanceof Uint8Array) && !(cuerpo instanceof ReadableStream)) cuerpo = JSON.stringify(cuerpo);
    const h = this.comunes({ "Content-Type": tipo, ...extra });
    if (tipo.startsWith("application/json")) h.set("Cache-Control", "no-store");
    return new Response(this.req.method === "HEAD" || codigo === 204 || codigo === 304 ? null : cuerpo, { status: codigo, headers: h });
  }

  error(codigo, mensaje, datos = null) { return this.responder(codigo, { ...(datos || {}), error: mensaje }); }

  /** Un archivo guardado: con «Range» (audios y videos), ETag y su caché. */
  archivo(ruta, extra = {}, cache = "no-cache", tipo = null) {
    const fs = this.B.fs, i = fs.info(ruta);
    if (!i) return this.error(404, "No existe.");
    tipo = tipo || mimeDe(ruta);
    if (tipo.startsWith("text/") || tipo === "application/json" || tipo === "application/manifest+json") tipo += "; charset=utf-8";
    const tam = i.tam, etag = `W/"${tam.toString(16)}-${Math.round((i.t || 0) * 1000).toString(16)}"`;
    const rango = this.headers.get("Range");
    if (cache !== "no-store") extra = { ...extra, ETag: etag };
    if (cache !== "no-store" && !rango && (this.headers.get("If-None-Match") || "").includes(etag)) {
      return new Response(null, { status: 304, headers: this.comunes({ ETag: etag, "Cache-Control": cache, ...extra }) });
    }
    let ini = 0, fin = tam - 1, codigo = 200;
    const m = /^bytes=(\d*)-(\d*)$/.exec(rango || "");
    if (m && tam) {
      if (m[1]) { ini = +m[1]; fin = Math.min(m[2] ? +m[2] : tam - 1, tam - 1); }
      else if (m[2]) ini = Math.max(0, tam - +m[2]);
      if (ini > fin || ini >= tam) return new Response(null, { status: 416, headers: this.comunes({ "Content-Range": `bytes */${tam}` }) });
      codigo = 206;
    }
    const h = this.comunes({ "Content-Type": tipo, "Content-Length": String(fin - ini + 1), "Accept-Ranges": "bytes", "Cache-Control": cache, ...extra });
    if (codigo === 206) h.set("Content-Range", `bytes ${ini}-${fin}/${tam}`);
    return new Response(this.req.method === "HEAD" ? null : fs.flujo(ruta, ini, fin + 1), { status: codigo, headers: h });
  }
}

export class Base extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.env = env;
    this.sql = ctx.storage.sql;
    this.fs = new FS(this.sql);
    this._aj = null;
    this._ultimo = 0;
    this.v = { chat: 0, dibujo: 0 };
    this.casaV = new Map();
    this._esperas = new Map();
    this.intentos = new Map();
    this.ritmos = new Map();
    this.mirandoChat = new Map();
    this.mirandoCasa = new Map();
    this.casaVoz = new Map();
    this.peticiones = 0;
    this.arranqueId = tokenHex(8);
    this.mudanza = null;
    ctx.blockConcurrencyWhile(async () => this.iniciar());
  }

  iniciar() {
    for (const s of (ESQUEMA + ESQUEMA_FS).split(";").map((x) => x.trim()).filter(Boolean)) this.sql.exec(s);
    if (!this.aj("id_servidor")) this.ajPoner({ id_servidor: tokenHex(8) });
  }

  // — La base —
  _args(a) { return a.map((v) => (v === undefined ? null : typeof v === "boolean" ? (v ? 1 : 0) : v)); }
  q(s, ...a) { return this.sql.exec(s, ...this._args(a)).toArray(); }
  uno(s, ...a) { return this.q(s, ...a)[0] || null; }
  /** Escribe: con INSERT devuelve el id nuevo; si no, cuántas filas cambió. */
  x(s, ...a) {
    this.sql.exec(s, ...this._args(a)).toArray();
    return /^\s*INSERT/i.test(s) ? this.sql.exec("SELECT last_insert_rowid() AS n").one().n : this.sql.exec("SELECT changes() AS n").one().n;
  }
  n(s, ...a) { return this.uno(s, ...a)?.n ?? 0; }

  /** La hora para guardar cambios del chat/dibujos: siempre crece (quien lee después nunca se salta nada). */
  reloj(escribe = true) {
    const t = Math.max(ahora(), this._ultimo + (escribe ? 1e-6 : 0));
    this._ultimo = t;
    return t;
  }

  // — Ajustes (lo que era config.json) —
  aj(k) {
    if (!this._aj) {
      this._aj = { ...AJUSTES_BASE };
      for (const r of this.q("SELECT clave, valor FROM ajustes")) { try { this._aj[r.clave] = JSON.parse(r.valor); } catch (e) { /* nada */ } }
    }
    return this._aj[k] ?? AJUSTES_BASE[k];
  }
  ajPoner(o) {
    this.aj("nombre");
    for (const [k, v] of Object.entries(o)) {
      this._aj[k] = v;
      this.sql.exec("INSERT INTO ajustes(clave, valor) VALUES(?,?) ON CONFLICT(clave) DO UPDATE SET valor=excluded.valor", k, JSON.stringify(v));
    }
  }
  urlPublica() { return String(this.aj("url_publica") || "").replace(/\/+$/, ""); }
  origenes() {
    const o = new Set((this.aj("origenes") || []).filter((x) => typeof x === "string").map((x) => x.replace(/\/+$/, "")));
    const repo = this.env.REPO || "";
    if (repo.includes("/")) o.add(`https://${repo.split("/")[0].toLowerCase()}.github.io`);
    return o;
  }
  instalado() {
    if (this._instalado) return true;
    return (this._instalado = !!this.uno("SELECT id FROM usuarios WHERE rol='admin' AND estado='activo' LIMIT 1"));
  }

  actividad(usuario, accion, detalle = "", ip = "") {
    this.x("INSERT INTO actividad(t,usuario,accion,detalle,ip) VALUES(?,?,?,?,?)", ahora(), usuario || "", accion, String(detalle).slice(0, 300), ip || "");
    if (Math.random() < 0.02) this.x("DELETE FROM actividad WHERE id < (SELECT MAX(id) - 3000 FROM actividad)");
  }

  // — Freno a la fuerza bruta —
  frenado(k) { const f = this.intentos.get(k); return !!(f && f[1] > ahora()); }
  fallo(k, limite = 5, base = 60) {
    const f = this.intentos.get(k) || [0, 0];
    f[0] += 1;
    if (f[0] >= limite) f[1] = ahora() + Math.min(3600, base * 2 ** (f[0] - limite));
    this.intentos.set(k, f);
  }
  acierto(k) { this.intentos.delete(k); }

  /** Freno suavecito: no más de «maximo» veces en «ventana» segundos. */
  ritmo(clave, maximo, ventana, mensaje) {
    const t = ahora(), l = (this.ritmos.get(clave) || []).filter((x) => t - x < ventana);
    if (l.length >= maximo) { this.ritmos.set(clave, l); throw new Falla(mensaje, 429); }
    l.push(t);
    this.ritmos.set(clave, l);
    if (this.ritmos.size > 2000) for (const [k, v] of this.ritmos) if (!v.length || t - v[v.length - 1] > 3600) this.ritmos.delete(k);
  }

  // — Tiempo real: quien espera (…?espera=25) se despierta en cuanto algo cambia —
  cambio(clave) {
    const s = this._esperas.get(clave);
    if (s) { this._esperas.delete(clave); for (const f of s) f(); }
  }
  esperar(clave, ms) {
    if (ms <= 0) return Promise.resolve(false);
    return new Promise((ok) => {
      let s = this._esperas.get(clave);
      if (!s) this._esperas.set(clave, (s = new Set()));
      const t = setTimeout(() => { s.delete(fin); ok(false); }, ms);
      const fin = () => { clearTimeout(t); ok(true); };
      s.add(fin);
    });
  }
  chatCambio() { this.v.chat++; this.cambio("chat"); }
  dibujoCambio() { this.v.dibujo++; this.cambio("dibujo"); }
  casaCambio(a, b) { const k = a + "-" + b; this.casaV.set(k, (this.casaV.get(k) || 0) + 1); this.cambio("casa:" + k); }

  // — Avisos (Web Push) —
  async vapid() {
    let j = this.aj("vapid_jwk");
    if (!j || !j.d) { j = await vapidNueva(); this.ajPoner({ vapid_jwk: j }); }
    return j;
  }
  avisar(uid, carga) {
    const subs = this.q("SELECT * FROM push WHERE usuario_id=?", uid);
    if (subs.length) this.ctx.waitUntil(this.entregar(subs, carga).catch(() => {}));
  }
  async entregar(subs, carga) {
    const jwk = await this.vapid(), codigos = [];
    for (const x of subs) {
      const c = await mandarPush(jwk, x, carga);
      codigos.push(c);
      if (c === 404 || c === 410) this.x("DELETE FROM push WHERE id=?", x.id);
      else if (c >= 200 && c < 300) this.x("UPDATE push SET ultimo_ok=?, fallos=0 WHERE id=?", ahora(), x.id);
      else {
        this.x("UPDATE push SET fallos=fallos+1 WHERE id=?", x.id);
        this.x("DELETE FROM push WHERE id=? AND fallos>=15", x.id);
      }
    }
    return codigos;
  }
  nombreCorto(uid) {
    const u = this.uno("SELECT nombre, usuario FROM usuarios WHERE id=?", uid) || {};
    return String(u.nombre || "").trim() || u.usuario || "Tu amorcito";
  }

  // — La sesión: «Authorization: Bearer …» (editor) o la galleta del panel —
  async sesion(h) {
    let token = "", galleta = false;
    const a = h.headers.get("Authorization") || "";
    if (a.startsWith("Bearer ")) token = a.slice(7).trim();
    else {
      for (const parte of (h.headers.get("Cookie") || "").split(";")) {
        const i = parte.indexOf("=");
        if (i > 0 && parte.slice(0, i).trim() === "librito_sesion") { token = parte.slice(i + 1).trim(); galleta = true; }
      }
    }
    if (!token || token.length > 200) return null;
    if (galleta && h.metodo !== "GET") {
      const o = h.headers.get("Origin");
      if (h.headers.get("X-Librito") !== "panel" || (o && !h.esMio(o))) return null;
    }
    const sid = await sha256(token);
    const s = this.uno("SELECT s.*, u.usuario, u.rol, u.estado FROM sesiones s JOIN usuarios u ON u.id=s.usuario_id WHERE s.id=?", sid);
    if (!s || s.expira < ahora() || s.estado !== "activo") return null;
    if (ahora() - (s.ultimo || 0) > 300) {
      this.x("UPDATE sesiones SET ultimo=?, ip=? WHERE id=?", ahora(), h.ip(), sid);
      this.x("UPDATE usuarios SET ultimo=? WHERE id=?", ahora(), s.usuario_id);
    }
    return s;
  }

  // — Reparto —
  async fetch(req) {
    const h = new Pedido(this, req);
    try {
      return await this.atender(h);
    } catch (e) {
      if (e instanceof Falla) return h.error(e.codigo, e.message, e.datos);
      console.log("Error atendiendo", req.method, h.url.pathname, e && (e.stack || e.message || e));
      return h.error(500, "Algo salió mal en el servidor.");
    }
  }

  async atender(h) {
    const camino = decodeURIComponent(h.url.pathname);
    if (camino === "/servidor.json") return this.anuncio(h);
    if (camino.startsWith("/api/")) {
      const o = h.headers.get("Origin");
      if (h.req.method === "OPTIONS") return this.preflight(h, o);
      if (o && !h.origenOk(o)) return h.error(403, "Este origen no puede usar el servidor (agrégalo en el panel → Ajustes → Orígenes).");
      this.peticiones++;
      if (this.mudanza && h.metodo !== "GET" && !camino.startsWith("/api/dueno/")) {
        return h.error(503, "El servidor está trayendo los datos de Termux: en unos minutitos vuelve (no se pierde nada).");
      }
      if (camino === "/api/dueno/traer" && h.metodo === "POST") return servirMudanza(this, h);
      // Mientras no lleguen los datos de Termux (o el dueño empiece de cero en /panel/), el servidor espera:
      // así nadie pierde su sesión (llega con la mudanza) ni crea una cuenta que luego se borraría.
      if (!this.instalado() && !LIBRES.has(camino) && !camino.startsWith("/api/dueno/recibir")) {
        return h.error(503, "M.YNTHN se está mudando a Cloudflare: en un ratito vuelve con todas tus cosas (no se pierde nada).");
      }
      for (const [metodo, patron, quien, f] of RUTAS) {
        const m = patron.exec(camino);
        if (m && metodo === h.metodo) {
          const s = quien !== "todos" || camino === "/api/yo" || camino === "/api/salir" ? await this.sesion(h) : null;
          if (quien !== "todos" && !s) return h.error(401, "Inicia sesión otra vez.");
          if (quien === "admin" && s.rol !== "admin") return h.error(403, "Sólo un administrador puede hacer esto.");
          return await f(h, s, ...m.slice(1));
        }
      }
      return h.error(404, "No existe esa ruta de la API.");
    }
    if (h.metodo !== "GET") return h.error(405, "Método no permitido.");
    return this.estatico(h, camino);
  }

  preflight(h, o) {
    if (!o || !h.origenOk(o)) return new Response(null, { status: 403 });
    const c = new Headers({
      "Access-Control-Allow-Origin": o, "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE",
      "Access-Control-Allow-Headers": "Authorization, Content-Type, X-Librito", "Access-Control-Max-Age": "600", Vary: "Origin",
    });
    if (h.headers.get("Access-Control-Request-Private-Network") === "true") c.set("Access-Control-Allow-Private-Network", "true");
    return new Response(null, { status: 204, headers: c });
  }

  /** servidor.json: aquí mismo está el servidor (así el librito y el editor lo encuentran solos). */
  anuncio(h) {
    const url = this.urlPublica() || h.miOrigen();
    return new Response(JSON.stringify({
      url, nombre: this.aj("nombre"), id: this.aj("id_servidor"), repo: this.env.REPO || "", rama: this.env.RAMA || "",
      gen: Number(this.aj("generacion") || 0), actualizado: iso(), cloudflare: true,
    }, null, 1) + "\n", { headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "Access-Control-Allow-Origin": "*" } });
  }

  estatico(h, camino) {
    if (/^\/m\/[0-9a-f]{64}\.(webp|png|jpg|gif|wav)$/.test(camino)) {
      return h.archivo("mensajitos-media/" + camino.slice(3), { "X-Robots-Tag": "noindex, nofollow" }, "public, max-age=31536000, immutable");
    }
    const m = /^\/(p|d)\/([A-Za-z0-9_-]{1,40})(\/.*)?$/.exec(camino);
    if (m) {
      const [, tipo, slug, resto] = m;
      if (resto === undefined) return new Response(null, { status: 301, headers: { Location: `/${tipo}/${slug}/` } });
      let base;
      if (tipo === "p") {
        if (!/^[a-z0-9-]{1,40}$/.test(slug)) return h.error(404, "No existe.");
        base = `publicaciones/${slug}/`;
      } else {
        if (slug.length < 20 || !this.uno("SELECT id FROM detallitos WHERE id=?", slug)) return h.error(404, "No existe.");
        base = `detallitos/${slug}/ver/`;
      }
      let rel = resto.replace(/^\/+/, "") || "index.html";
      if (rel.endsWith("/")) rel += "index.html";
      if (rel.split("/").some((p) => p === ".." || p === ".")) return h.error(404, "No existe.");
      // Lo publicado corre AISLADO (origen opaco): aunque traiga JavaScript, no puede usar la API con tu sesión.
      let csp = CSP_PUB;
      const extra = { "X-Robots-Tag": "noindex, nofollow" };
      if (tipo === "d") {
        const marcos = ["'self'", ...[...this.origenes()].sort(), ...(this.urlPublica() ? [this.urlPublica()] : [])];
        if (this.aj("permitir_local")) marcos.push("http://localhost:*", "http://127.0.0.1:*");
        csp += "; frame-ancestors " + marcos.join(" ");
      } else extra["X-Frame-Options"] = "SAMEORIGIN";
      extra["Content-Security-Policy"] = csp;
      return h.archivo(base + rel, extra, "public, max-age=300");
    }
    return h.error(404, "No existe.");
  }
}

export { VERSION };

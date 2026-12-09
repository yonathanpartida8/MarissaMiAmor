/**
 * Lo de todos los días del servidor en Cloudflare (lo mismo que servidor.py, en JavaScript).
 */
export const VERSION = "2.0.0-cf";
export const DUENO = "yonathanpg";
export const DUENOS_ANTES = ["ynthnpg.my"];
export const USUARIO_RE = /^[a-z0-9][a-z0-9._-]{2,31}$/;
export const LETRAS_CODIGO = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const RESERVADOS = new Set(["lista", "index", "servidor", "assets", "scripts", "pages", "styles"]);

/** Un error que se le puede contar a quien usa el servidor. */
export class Falla extends Error {
  constructor(mensaje, codigo = 400, datos = null) {
    super(mensaje);
    this.codigo = codigo;
    this.datos = datos;   // (a veces la respuesta lleva algo más que «error»)
  }
}

export const ahora = () => Date.now() / 1000;
export const iso = (t) => new Date((t ?? ahora()) * 1000).toISOString().replace(/\.\d{3}Z$/, "Z");

export function nombreLimpio(s, defecto = "librito") {
  s = String(s ?? "").normalize("NFD").replace(/[^\x00-\x7f]/g, "").toLowerCase();
  s = s.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40).replace(/^-+|-+$/g, "");
  return s || defecto;
}

export function nombreDueno(u) {
  u = String(u ?? "").trim().toLowerCase().slice(0, 40);
  return DUENOS_ANTES.includes(u) ? DUENO : u;
}

export function validarContrasena(c) {
  if (typeof c !== "string" || c.length < 8) throw new Falla("La contraseña necesita al menos 8 caracteres.");
  if (c.length > 200) throw new Falla("La contraseña es demasiado larga.");
}

export function normalCodigo(c) {
  c = String(c ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  return c.length === 8 ? c.slice(0, 4) + "-" + c.slice(4) : c;
}

/** Un número dentro de [lo, hi] (o «X no es válido»). */
export function num(v, lo, hi, nombre) {
  const x = typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v) : typeof v === "boolean" ? Number(v) : NaN;
  if (!Number.isFinite(x) || x < lo || x > hi) throw new Falla(`${nombre} no es válido.`, 400);
  return x;
}

/** int() de Python: entero o Falla. */
export function entero(v, msj = "Parámetros no válidos.") {
  if (typeof v === "number" && Number.isFinite(v)) return Math.trunc(v);
  const t = String(v ?? "").trim();
  if (!/^[+-]?\d+$/.test(t)) throw new Falla(msj, 400);
  return parseInt(t, 10);
}

/** float() de Python: número o Falla. */
export function real(v, msj = "Parámetros no válidos.") {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  const t = String(v ?? "").trim();
  const x = t === "" ? NaN : Number(t);
  if (!Number.isFinite(x)) throw new Falla(msj, 400);
  return x;
}

export const redondear = (x, d = 0) => { const k = 10 ** d; return Math.round(x * k) / k; };
export const lim = (x, a, b) => Math.max(a, Math.min(b, x));
/** ¿Es «verdad» como en Python? (0, "", null, [], {} son falso) */
export const py = (v) => !!v && !(Array.isArray(v) && !v.length) && !(typeof v === "object" && !Array.isArray(v) && !Object.keys(v).length);

export function azar(n) { const b = new Uint8Array(n); crypto.getRandomValues(b); return b; }
export const hex = (b) => [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
export const tokenHex = (n) => hex(azar(n));
export const b64u = (b) => btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
export const tokenUrl = (n) => b64u(azar(n));
export function deb64u(t) {
  t = String(t ?? "").replace(/-/g, "+").replace(/_/g, "/");
  t += "=".repeat((4 - (t.length % 4)) % 4);
  const s = atob(t), b = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
  return b;
}
export function b64(b) {
  let s = "";
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
  return btoa(s);
}
export function deb64(t) {
  const s = atob(String(t ?? "")), b = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
  return b;
}
export function eleccion(letras, n) {
  const b = azar(n);
  let s = "";
  for (let i = 0; i < n; i++) s += letras[b[i] % letras.length];
  return s;
}
export const enc = new TextEncoder();
export const dec = new TextDecoder();

export async function sha256(datos) {
  return hex(new Uint8Array(await crypto.subtle.digest("SHA-256", typeof datos === "string" ? enc.encode(datos) : datos)));
}

/** json.dumps(…, ensure_ascii=False) de Python (los separadores no importan para quien lee). */
export const js = (v) => JSON.stringify(v);
export function jsonDe(t, defecto = null) {
  if (t == null || t === "") return defecto;
  try { return JSON.parse(t); } catch (e) { return defecto; }
}

/** Fechas como en Python (datetime.date) en texto AAAA-MM-DD. */
export function fechaIso(y, m, d) { return `${String(y).padStart(4, "0")}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`; }
export function hoyUtc() { const d = new Date(); return fechaIso(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()); }
export function leerFecha(t) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(t ?? ""));
  if (!m) return null;
  const y = +m[1], mo = +m[2], d = +m[3];
  const x = new Date(Date.UTC(y, mo - 1, d));
  if (x.getUTCFullYear() !== y || x.getUTCMonth() !== mo - 1 || x.getUTCDate() !== d) return null;
  return { y, m: mo, d };
}
export const diasEntre = (a, b) => Math.round((Date.UTC(b.y, b.m - 1, b.d) - Date.UTC(a.y, a.m - 1, a.d)) / 86400000);
export function masDias(f, n) { const x = new Date(Date.UTC(f.y, f.m - 1, f.d + n)); return { y: x.getUTCFullYear(), m: x.getUTCMonth() + 1, d: x.getUTCDate() }; }
export const textoFecha = (f) => fechaIso(f.y, f.m, f.d);
export const cmpFecha = (a, b) => (a.y - b.y) || (a.m - b.m) || (a.d - b.d);

export const MIME = {
  ".html": "text/html", ".htm": "text/html", ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript",
  ".json": "application/json", ".webmanifest": "application/manifest+json", ".svg": "image/svg+xml", ".png": "image/png",
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif", ".webp": "image/webp", ".avif": "image/avif",
  ".ico": "image/x-icon", ".mp3": "audio/mpeg", ".wav": "audio/wav", ".ogg": "audio/ogg", ".opus": "audio/ogg",
  ".m4a": "audio/mp4", ".aac": "audio/aac", ".mp4": "video/mp4", ".webm": "video/webm", ".mov": "video/quicktime",
  ".woff": "font/woff", ".woff2": "font/woff2", ".ttf": "font/ttf", ".otf": "font/otf", ".txt": "text/plain",
  ".xml": "application/xml", ".pdf": "application/pdf", ".zip": "application/zip",
};
export function mimeDe(ruta) {
  const m = /\.[A-Za-z0-9]+$/.exec(ruta || "");
  return (m && MIME[m[0].toLowerCase()]) || "application/octet-stream";
}

/** ¿Una ruta relativa sin trucos? (sin «..», sin «/» al principio, sin barras raras). */
export function rutaSegura(r) {
  if (!r || r.length > 300 || r.includes("\\") || r.includes("\0") || r.startsWith("/") || /^[a-zA-Z]:/.test(r)) return false;
  return r.split("/").every((p) => p !== "" && p !== "." && p !== "..");
}

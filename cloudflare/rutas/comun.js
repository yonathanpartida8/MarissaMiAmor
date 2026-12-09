/** Lo que usan varias partes de la API (como en servidor.py). */
import { Falla, ahora, iso, sha256, tokenUrl, rutaSegura } from "../util.js";
import { anexarAlZip } from "../zip.js";

export const ruta = (metodo, patron, quien, f) => [metodo, patron, quien, f];

export const REACCIONES = ["te-amo", "me-encanto", "llore", "abrazo", "beso", "risa"];
export const RX_AVISO = {
  "te-amo": "te dijo «te amo» 💗", "me-encanto": "dice que le encantó 😍", llore: "lloró de lo bonito 🥹",
  abrazo: "te mandó un abrazo 🤗", beso: "te mandó un beso 💋", risa: "se rió contigo 😂",
};
export const GIPHY_OK = /^https:\/\/(media[0-9]*|i)\.giphy\.com\/[A-Za-z0-9_./?=&%-]{4,400}$/;
export const COLOR_OK = /^#[0-9a-fA-F]{6}$/;
export const MEDIA_OK = /^\/m\/[0-9a-f]{64}\.(webp|png|jpg|gif|wav)$/;
export const FOTO_TIPOS = [[[0xff, 0xd8, 0xff], ".jpg"], [[0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], ".png"], [[0x52, 0x49, 0x46, 0x46], ".webp"]];

export const empieza = (b, m) => m.every((x, i) => b[i] === x);
const texto4 = (b, i) => String.fromCharCode(b[i], b[i + 1], b[i + 2], b[i + 3]);
/** La extensión según cómo empieza el archivo (jpg, png, webp…). */
export function tipoDe(b, tipos) {
  for (const [m, e] of tipos) {
    if (!empieza(b, m)) continue;
    if (e === ".webp" && texto4(b, 8) !== "WEBP") continue;
    if (e === ".wav" && texto4(b, 8) !== "WAVE") continue;
    return e;
  }
  return null;
}

export function publicoUsuario(u) {
  return { id: u.id, usuario: u.usuario, rol: u.rol, estado: u.estado, creado: u.creado ?? null, ultimo: u.ultimo ?? null,
    nombre: u.nombre || "", foto_v: Math.trunc(u.foto_v || 0) };
}

export async function nuevaSesion(B, h, u, cliente, recordar) {
  const token = tokenUrl(32);
  const dura = recordar ? 30 * 86400 : 12 * 3600;
  B.x("INSERT INTO sesiones(id,usuario_id,creado,expira,ultimo,cliente,agente,ip) VALUES(?,?,?,?,?,?,?,?)",
    await sha256(token), u.id, ahora(), ahora() + dura, ahora(), cliente, (h.headers.get("User-Agent") || "").slice(0, 160), h.ip());
  B.x("DELETE FROM sesiones WHERE expira < ?", ahora());
  return [token, dura];
}

export async function entrarYResponder(B, h, u, d) {
  const cliente = d.cliente === "editor" ? "editor" : "panel";
  const [token, dura] = await nuevaSesion(B, h, u, cliente, d.recordar === undefined ? true : !!d.recordar);
  const cuerpo = { usuario: publicoUsuario(u) };
  if (cliente === "editor") cuerpo.token = token;
  else h.galletas.push(`librito_sesion=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${dura}` + (h.esHttps() ? "; Secure" : ""));
  return h.responder(200, cuerpo);
}

export function parejaDe(B, uid) {
  const u = B.uno("SELECT pareja_id, pareja_desde FROM usuarios WHERE id=?", uid);
  if (!u || !u.pareja_id) return null;
  const p = B.uno("SELECT id, usuario, visto, nombre, cumple, novios, foto_v, genero, pais FROM usuarios WHERE id=? AND estado='activo'", u.pareja_id);
  if (!p) return null;
  return { usuario: p.usuario, desde: u.pareja_desde ? iso(u.pareja_desde) : "", en_linea: !!(p.visto && ahora() - p.visto < 120),
    visto: p.visto ? iso(p.visto) : "", nombre: p.nombre || "", cumple: p.cumple || "", novios: p.novios || "",
    foto_v: Math.trunc(p.foto_v || 0), genero: p.genero || "", pais: p.pais || "" };
}

// — Cuotas: que nadie llene el servidor —
export function usoNube(B, uid) {
  return B.n("SELECT COALESCE(SUM(a.tam),0) n FROM archivos_de d JOIN archivos a ON a.sha=d.sha WHERE d.usuario_id=?", uid)
    + B.n("SELECT COALESCE(SUM(tam),0) n FROM libritos WHERE usuario_id=?", uid)
    + B.n("SELECT COALESCE(SUM(tam),0) n FROM copias WHERE usuario_id=?", uid);
}
export function usoDe(B, uid) {
  return B.n("SELECT COALESCE(SUM(bytes),0) n FROM proyectos WHERE usuario_id=?", uid)
    + B.n("SELECT COALESCE(SUM(bytes),0) n FROM detallitos WHERE de=? AND NOT (borrado_de=1 AND borrado_para=1)", uid)
    + usoNube(B, uid);
}
export function revisarCuota(B, s, extra) {
  if (s.rol === "admin") return;
  if (usoDe(B, s.usuario_id) + extra > B.aj("cuota_mb") * 1024 * 1024) {
    throw new Falla(`Llegaste a tu espacio en M.YNTHN (${B.aj("cuota_mb")} MB). Borra libritos o copias que ya no uses (o detallitos enviados).`, 413);
  }
}

/** El otro de la pareja (sin pareja no hay chat, casita, mesecitos…). */
export function parChat(B, s) {
  const u = B.uno("SELECT pareja_id FROM usuarios WHERE id=?", s.usuario_id);
  if (!u || !u.pareja_id) throw new Falla("Primero vincúlate con tu amorcito.", 409);
  return u.pareja_id;
}
/** [a, b, otro]: la pareja ordenada (a < b) y quién es el otro. */
export function par(B, s) {
  const otro = parChat(B, s), yo = s.usuario_id;
  return [Math.min(yo, otro), Math.max(yo, otro), otro];
}

export function filaToque(t, uid) {
  return { id: t.id, tipo: t.tipo, texto: t.texto || "", mio: t.de === uid, t: iso(t.t), visto: t.visto ? iso(t.visto) : "" };
}

/** Lo que llega con el latido: mensajitos rápidos sin ver y quién llegó o salió de sus lugares. */
export function latidoExtra(B, h, uid) {
  const out = { toques: B.q("SELECT * FROM toques WHERE para=? AND visto IS NULL AND t>? ORDER BY id DESC LIMIT 5", uid, ahora() - 12 * 3600).map((t) => filaToque(t, uid)).reverse() };
  const u = B.uno("SELECT pareja_id FROM usuarios WHERE id=?", uid);
  if (!u || !u.pareja_id) return out;
  const a = Math.min(uid, u.pareja_id), b = Math.max(uid, u.pareja_id);
  const ultimo = B.n("SELECT MAX(e.id) n FROM lugares_eventos e JOIN lugares l ON l.id=e.lugar_id WHERE l.a=? AND l.b=?", a, b) || 0;
  out.ev_ultimo = ultimo;
  let desde = -1;
  if (/^-?\d+$/.test(h.params.ev || "")) desde = parseInt(h.params.ev, 10);
  if (desde >= 0 && ultimo > desde) {
    const evs = B.q("SELECT e.*, l.nombre, l.avisar, l.alertas FROM lugares_eventos e JOIN lugares l ON l.id=e.lugar_id WHERE l.a=? AND l.b=? AND e.id>? AND e.t>? ORDER BY e.id LIMIT 5",
      a, b, desde, ahora() - 6 * 3600);
    out.lugares = evs.filter((e) => e.alertas && ((e.usuario_id === uid) === (e.avisar === "yo") || e.avisar === "ambos"))
      .map((e) => ({ id: e.id, lugar: e.nombre, tipo: e.tipo, mio: e.usuario_id === uid, t: iso(e.t) }));
  }
  return out;
}

/** La nube: cada librito es su project.json; sus archivos van por su huella. */
export const SHA_OK = /^[0-9a-f]{64}$/;
export const rutaArchivo = (sha) => `nube/archivos/${sha.slice(0, 2)}/${sha}`;
export const tieneArchivo = (B, uid, sha) => !!B.uno("SELECT 1 FROM archivos_de WHERE usuario_id=? AND sha=?", uid, sha);
export function shasDe(d) {
  const out = new Set();
  const assets = d && typeof d === "object" ? d.assets : null;
  if (!assets || typeof assets !== "object") return out;
  for (const a of Object.values(assets)) {
    if (!a || typeof a !== "object") continue;
    const org = a.original && typeof a.original === "object" ? a.original : {};
    for (const x of [a.sha, org.sha]) if (typeof x === "string" && SHA_OK.test(x)) out.add(x);
  }
  return out;
}

/** Lo que el editor no mandó en el .zip porque ya estaba en tu nube («nube» en publicar.json): se copia aquí. */
export async function llenarDesdeNube(B, s, ficha, destino, paquete = null) {
  const refs = ficha && typeof ficha === "object" ? ficha.nube : null;
  if (!refs || typeof refs !== "object" || Array.isArray(refs) || !Object.keys(refs).length) return [0, 0];
  let total = 0, n = 0;
  const alZip = [];
  for (const [rel, sha] of Object.entries(refs).slice(0, 5000)) {
    if (!(typeof rel === "string" && rutaSegura(rel) && rel.startsWith("assets/") && typeof sha === "string" && SHA_OK.test(sha))) throw new Falla("Una referencia a la nube no es válida.");
    if (!(tieneArchivo(B, s.usuario_id, sha) || s.rol === "admin") || !B.fs.existe(rutaArchivo(sha))) throw new Falla("Falta un archivo en tu nube (¿se cortó la subida?). Vuelve a intentarlo.", 409);
    B.fs.copiar(rutaArchivo(sha), destino + rel);
    total += B.fs.tam(destino + rel);
    n++;
    alZip.push([rel, rutaArchivo(sha)]);
  }
  if (paquete) {
    await anexarAlZip(B.fs, paquete, alZip);
  }
  return [total, n];
}

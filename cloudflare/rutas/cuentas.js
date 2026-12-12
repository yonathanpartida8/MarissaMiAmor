/** Cuentas, sesiones, perfil, foto, vincular a tu amorcito y el latido. */
import { Falla, VERSION, DUENO, DUENOS_ANTES, USUARIO_RE, LETRAS_CODIGO, ahora, iso, nombreDueno, validarContrasena, sha256, eleccion, leerFecha, hoyUtc, cmpFecha, masDias } from "../util.js";
import { hashear, verificar } from "../cripto.js";
import { ruta, publicoUsuario, entrarYResponder, parejaDe, latidoExtra, FOTO_TIPOS, tipoDe } from "./comun.js";

let HASH_FALSO = null;
const FOTO_MAX = 2 * 1024 * 1024;
const GENEROS = ["", "Hombre", "Mujer", "LGBTQ+", "Otro"];

export function codigoLibre(B) {
  for (;;) {
    const c = "AMOR-" + eleccion(LETRAS_CODIGO, 4) + "-" + eleccion(LETRAS_CODIGO, 4);
    if (!B.uno("SELECT id FROM usuarios WHERE codigo_amor=?", c)) return c;
  }
}

export async function crearUsuario(B, usuario, contrasena, rol, estado) {
  return B.x("INSERT INTO usuarios(usuario,hash,rol,estado,creado,codigo_amor) VALUES(?,?,?,?,?,?)",
    usuario, await hashear(contrasena), rol, estado, ahora(), codigoLibre(B));
}

/** ¿Es su contraseña? (si se guardó con otras vueltas, se rehace al primer acierto) */
export async function comprobar(B, u, contrasena) {
  if (!HASH_FALSO) HASH_FALSO = await hashear("x" + Math.random());
  const [ok, rehacer] = await verificar(String(contrasena ?? "").slice(0, 200), u ? u.hash : HASH_FALSO);
  if (ok && u && rehacer) B.x("UPDATE usuarios SET hash=? WHERE id=?", await hashear(String(contrasena).slice(0, 200)), u.id);
  return !!(ok && u);
}

function fechaValida(v) {
  v = String(v ?? "").trim().slice(0, 10);
  if (!v) return "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) throw new Falla("La fecha va como AAAA-MM-DD.");
  const f = leerFecha(v);
  if (!f) throw new Falla("Esa fecha no existe.");
  const hoy = leerFecha(hoyUtc());
  if (f.y < 1900 || cmpFecha(f, masDias(hoy, 1)) > 0) throw new Falla("Esa fecha no puede ser.");
  return v;
}

const perfilDe = (u) => ({ usuario: u.usuario, nombre: u.nombre || "", cumple: u.cumple || "", novios: u.novios || "", foto_v: Math.trunc(u.foto_v || 0),
  genero: u.genero || "", pais: u.pais || "" });

const rutaFoto = (B, uid) => { for (const [, e] of FOTO_TIPOS) if (B.fs.existe(`fotos/${uid}${e}`)) return `fotos/${uid}${e}`; return null; };
export const borrarFoto = (B, uid) => { for (const [, e] of FOTO_TIPOS) B.fs.borrar(`fotos/${uid}${e}`); };

export default [
  ruta("GET", "/api/info", "todos", (h) => {
    const B = h.B, instalado = B.instalado();
    return h.responder(200, { nombre: B.aj("nombre"), version: VERSION, registro: B.aj("registro"), instalado, en_el_telefono: false,
      github: false, sitio: h.miOrigen() + "/", url_publica: B.urlPublica() || h.miOrigen(), editor: h.miOrigen() + "/EditorDev/",
      max_subida_mb: B.aj("max_subida_mb"), cloudflare: true });
  }),

  ruta("GET", "/api/salud", "todos", (h) => {
    const B = h.B;
    return h.responder(200, { ok: true, id: B.arranqueId, servidor: B.aj("id_servidor"), version: VERSION, nombre: B.aj("nombre"),
      relevado: false, mudando: false, generacion: Number(B.aj("generacion") || 0), cloudflare: true });
  }),

  // En Cloudflare no hay consola donde leer un código: el primer administrador es la cuenta del dueño.
  ruta("POST", "/api/instalar", "todos", async (h) => {
    const B = h.B;
    if (B.instalado()) throw new Falla("El servidor ya tiene administrador: entra con su usuario y contraseña.", 409);
    const d = await h.cuerpoJson();
    const usuario = nombreDueno(d.usuario);
    if (usuario !== DUENO) throw new Falla(`En Cloudflare, el primer administrador es la cuenta del dueño (${DUENO}).`, 403);
    validarContrasena(d.contrasena);
    if (B.uno("SELECT id FROM usuarios WHERE usuario=?", usuario)) throw new Falla("Esa cuenta ya existe.", 409);
    await crearUsuario(B, usuario, d.contrasena, "admin", "activo");
    B.actividad(usuario, "instalar", "Primer administrador (Cloudflare)", h.ip());
    return entrarYResponder(B, h, B.uno("SELECT * FROM usuarios WHERE usuario=?", usuario), d);
  }),

  ruta("POST", "/api/registro", "todos", async (h) => {
    const B = h.B, modo = B.aj("registro");
    if (modo === "cerrado") throw new Falla("El registro está cerrado. Pídele una cuenta a quien administra el servidor.", 403);
    const ip = h.ip();
    if (B.frenado("registro:" + ip)) throw new Falla("Demasiados registros desde aquí. Espera un rato.", 429);
    const d = await h.cuerpoJson();
    const usuario = String(d.usuario ?? "").trim().toLowerCase();
    if (!USUARIO_RE.test(usuario)) throw new Falla("El usuario: de 3 a 32 letras minúsculas, números, punto, guion o guion bajo.");
    validarContrasena(d.contrasena);
    const esDueno = usuario === DUENO || DUENOS_ANTES.includes(usuario);
    // El nombre del dueño sólo se puede tomar mientras el servidor no tiene administrador (servidor nuevo).
    if (esDueno && B.instalado()) throw new Falla("Ese usuario es el del dueño del servidor.", 403);
    let inv = null;
    if (modo === "codigo" && !esDueno) {
      const codigo = String(d.codigo ?? "").trim().toUpperCase();
      inv = B.uno("SELECT * FROM invitaciones WHERE hash=? AND usado_por IS NULL AND expira>?", await sha256(codigo), ahora());
      if (!inv) { B.fallo("registro:" + ip, 8); throw new Falla("Ese código de invitación no sirve (o ya se usó).", 403); }
    }
    if (B.n("SELECT COUNT(*) n FROM usuarios") >= B.aj("max_usuarios")) throw new Falla("M.YNTHN ya está lleno por ahora. Inténtalo más tarde.", 503);
    if (B.uno("SELECT id FROM usuarios WHERE usuario=?", usuario)) throw new Falla("Ese usuario ya existe: elige otro.", 409);
    const uid = await crearUsuario(B, usuario, d.contrasena, esDueno ? "admin" : "editor", "activo");
    if (inv) B.x("UPDATE invitaciones SET usado_por=? WHERE id=?", uid, inv.id);
    B.fallo("registro:" + ip, 6, 600);
    B.actividad(usuario, "registro", inv ? "con invitación" : esDueno ? "el dueño (servidor nuevo)" : "abierto", ip);
    return entrarYResponder(B, h, B.uno("SELECT * FROM usuarios WHERE id=?", uid), d);
  }),

  ruta("POST", "/api/entrar", "todos", async (h) => {
    const B = h.B, d = await h.cuerpoJson();
    const usuario = nombreDueno(d.usuario), ip = h.ip();
    if (B.frenado("ip:" + ip) || B.frenado("u:" + usuario)) throw new Falla("Demasiados intentos. Espera unos minutos y vuelve a probar.", 429);
    const u = B.uno("SELECT * FROM usuarios WHERE usuario=?", usuario);
    if (!(await comprobar(B, u, d.contrasena))) {
      B.fallo("ip:" + ip, 10);
      B.fallo("u:" + usuario, 5);
      B.actividad(usuario, "entrar-fallo", "", ip);
      throw new Falla("Usuario o contraseña incorrectos.", 401);
    }
    if (u.estado === "pendiente") { B.x("UPDATE usuarios SET estado='activo' WHERE id=?", u.id); u.estado = "activo"; }
    if (u.estado !== "activo") throw new Falla("Esta cuenta está desactivada.", 403);
    B.acierto("u:" + usuario);
    B.actividad(usuario, "entrar", d.cliente || "panel", ip);
    if (u.usuario === DUENO && (u.rol !== "admin" || u.estado !== "activo")) {
      B.x("UPDATE usuarios SET rol='admin', estado='activo' WHERE id=?", u.id);
      u.rol = "admin";
    }
    return entrarYResponder(B, h, B.uno("SELECT * FROM usuarios WHERE id=?", u.id), d);
  }),

  ruta("POST", "/api/salir", "todos", (h, s) => {
    if (s) {
      h.B.x("DELETE FROM sesiones WHERE id=?", s.id);
      h.B.x("DELETE FROM push WHERE sesion_id=?", String(s.id));
      if (!h.B.n("SELECT COUNT(*) n FROM sesiones WHERE usuario_id=?", s.usuario_id)) { h.B.x("DELETE FROM app_nativa WHERE usuario_id=?", s.usuario_id); h.B.x("DELETE FROM avisos_app WHERE usuario_id=?", s.usuario_id); }
    }
    h.galletas.push("librito_sesion=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0");
    return h.responder(200, { ok: true });
  }),

  ruta("GET", "/api/yo", "todos", (h, s) => {
    if (!s) return h.responder(200, { usuario: null });
    return h.responder(200, { usuario: publicoUsuario(h.B.uno("SELECT * FROM usuarios WHERE id=?", s.usuario_id)) });
  }),

  ruta("POST", "/api/yo/contrasena", "sesion", async (h, s) => {
    const B = h.B, d = await h.cuerpoJson();
    const u = B.uno("SELECT * FROM usuarios WHERE id=?", s.usuario_id);
    const [ok] = await verificar(String(d.actual ?? ""), u.hash);
    if (!ok) throw new Falla("La contraseña actual no es esa.", 403);
    validarContrasena(d.nueva);
    B.x("UPDATE usuarios SET hash=? WHERE id=?", await hashear(d.nueva), u.id);
    B.x("DELETE FROM sesiones WHERE usuario_id=? AND id<>?", u.id, s.id);
    B.actividad(u.usuario, "contrasena", "cambiada; se cerraron las otras sesiones", h.ip());
    return h.responder(200, { ok: true });
  }),

  ruta("GET", "/api/yo/sesiones", "sesion", (h, s) => {
    const l = h.B.q("SELECT id, creado, ultimo, expira, cliente, agente, ip FROM sesiones WHERE usuario_id=? AND expira>? ORDER BY ultimo DESC", s.usuario_id, ahora());
    for (const x of l) { x.esta = x.id === s.id; x.id = x.id.slice(0, 16); }
    return h.responder(200, { sesiones: l });
  }),

  ruta("DELETE", "/api/yo/sesiones/([a-f0-9]{16})", "sesion", (h, s, corto) => {
    h.B.x("DELETE FROM sesiones WHERE usuario_id=? AND substr(id,1,16)=?", s.usuario_id, corto);
    return h.responder(200, { ok: true });
  }),

  ruta("GET", "/api/yo/ajustes", "sesion", (h, s) => {
    const r = h.B.uno("SELECT * FROM ajustes_de WHERE usuario_id=?", s.usuario_id);
    let aj = null;
    try { aj = r && r.datos ? JSON.parse(r.datos) : null; } catch (e) { aj = null; }
    return h.responder(200, { ajustes: aj, editado: r ? r.editado : 0 });
  }),

  ruta("PUT", "/api/yo/ajustes", "sesion", async (h, s) => {
    const d = await h.cuerpoJson();
    if (!d.ajustes || typeof d.ajustes !== "object" || Array.isArray(d.ajustes)) throw new Falla("Faltan los ajustes.");
    let editado = Number(d.editado || ahora() * 1000);
    if (!Number.isFinite(editado)) editado = ahora() * 1000;
    h.B.x("INSERT INTO ajustes_de(usuario_id,datos,editado) VALUES(?,?,?) ON CONFLICT(usuario_id) DO UPDATE SET datos=excluded.datos, editado=excluded.editado",
      s.usuario_id, JSON.stringify(d.ajustes).slice(0, 60000), editado);
    return h.responder(200, { ok: true, editado });
  }),

  ruta("GET", "/api/yo/perfil", "sesion", (h, s) => {
    const u = h.B.uno("SELECT * FROM usuarios WHERE id=?", s.usuario_id);
    return h.responder(200, { perfil: perfilDe(u), pareja: parejaDe(h.B, u.id) });
  }),

  ruta("PUT", "/api/yo/perfil", "sesion", async (h, s) => {
    const B = h.B, d = await h.cuerpoJson();
    let u = B.uno("SELECT * FROM usuarios WHERE id=?", s.usuario_id);
    const cambios = {};
    if ("nombre" in d) {
      const nombre = String(d.nombre ?? "").replace(/[\x00-\x1f\x7f<>]/g, "").replace(/\s+/g, " ").trim();
      if (nombre.length > 40) throw new Falla("Tu nombre: hasta 40 letras.");
      cambios.nombre = nombre;
    }
    for (const k of ["cumple", "novios"]) if (k in d) cambios[k] = fechaValida(d[k]);
    if ("genero" in d) {
      const g = String(d.genero ?? "");
      if (!GENEROS.includes(g)) throw new Falla("Ese género no es una de las opciones.");
      cambios.genero = g;
    }
    if ("pais" in d) {
      const pais = String(d.pais ?? "").trim().toUpperCase();
      if (pais && !/^[A-Z]{2}$/.test(pais)) throw new Falla("Ese país no es válido.");
      cambios.pais = pais;
    }
    for (const [k, v] of Object.entries(cambios)) B.x(`UPDATE usuarios SET ${k}=? WHERE id=?`, v, u.id);
    if ("novios" in cambios && u.pareja_id) B.x("UPDATE usuarios SET novios=? WHERE id=? AND pareja_id=?", cambios.novios, u.pareja_id, u.id);
    u = B.uno("SELECT * FROM usuarios WHERE id=?", u.id);
    return h.responder(200, { perfil: perfilDe(u), pareja: parejaDe(B, u.id) });
  }),

  ruta("PUT", "/api/yo/foto", "sesion", async (h, s) => {
    const B = h.B;
    const datos = await h.cuerpoBytes(FOTO_MAX, "La foto tiene que pesar menos de 2 MB.");
    const ext = tipoDe(datos, FOTO_TIPOS);
    if (!ext) throw new Falla("Eso no es una foto (jpg, png o webp).", 415);
    borrarFoto(B, s.usuario_id);
    B.fs.escribir(`fotos/${s.usuario_id}${ext}`, datos);
    const v = Math.trunc(ahora() * 1000);
    B.x("UPDATE usuarios SET foto_v=? WHERE id=?", v, s.usuario_id);
    return h.responder(200, { foto_v: v });
  }),

  ruta("DELETE", "/api/yo/foto", "sesion", (h, s) => {
    borrarFoto(h.B, s.usuario_id);
    h.B.x("UPDATE usuarios SET foto_v=0 WHERE id=?", s.usuario_id);
    return h.responder(200, { foto_v: 0 });
  }),

  ruta("GET", "/api/yo/foto", "sesion", (h, s) => {
    const r = rutaFoto(h.B, s.usuario_id);
    if (!r) throw new Falla("Todavía no tienes foto.", 404);
    return h.archivo(r, {}, "private, max-age=31536000, immutable");
  }),

  ruta("GET", "/api/amor/foto", "sesion", (h, s) => {
    const u = h.B.uno("SELECT pareja_id FROM usuarios WHERE id=?", s.usuario_id);
    const r = u && u.pareja_id && parejaDe(h.B, s.usuario_id) && rutaFoto(h.B, u.pareja_id);
    if (!r) throw new Falla("Tu amorcito todavía no tiene foto.", 404);
    return h.archivo(r, {}, "private, max-age=31536000, immutable");
  }),

  ruta("GET", "/api/amor", "sesion", (h, s) => {
    const u = h.B.uno("SELECT codigo_amor FROM usuarios WHERE id=?", s.usuario_id);
    return h.responder(200, { codigo: u.codigo_amor, pareja: parejaDe(h.B, s.usuario_id) });
  }),

  ruta("POST", "/api/amor/vincular", "sesion", async (h, s) => {
    const B = h.B, ip = h.ip();
    if (B.frenado("amor:" + s.usuario_id)) throw new Falla("Demasiados intentos. Espera unos minutos.", 429);
    let codigo = String((await h.cuerpoJson()).codigo ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (codigo.startsWith("AMOR")) codigo = codigo.slice(4);
    codigo = "AMOR-" + codigo.slice(0, 4) + "-" + codigo.slice(4, 8);
    const yo = B.uno("SELECT * FROM usuarios WHERE id=?", s.usuario_id);
    if (yo.pareja_id && parejaDe(B, yo.id)) throw new Falla("Ya estás vinculado con tu amorcito. Para cambiar, primero desvincúlate.", 409);
    const otro = B.uno("SELECT * FROM usuarios WHERE codigo_amor=? AND estado='activo'", codigo);
    if (!otro) {
      B.fallo("amor:" + s.usuario_id, 8);
      throw new Falla("Ese código no es de nadie. Revísalo con tu amorcito (se ve como AMOR-XXXX-XXXX).", 404);
    }
    if (otro.id === yo.id) throw new Falla("Ese es tu propio código: pega el de tu amorcito.");
    if (otro.pareja_id && otro.pareja_id !== yo.id && parejaDe(B, otro.id)) throw new Falla("Esa cuenta ya está vinculada con alguien más.", 409);
    const t = ahora();
    B.x("UPDATE usuarios SET pareja_id=?, pareja_desde=? WHERE id=?", otro.id, t, yo.id);
    B.x("UPDATE usuarios SET pareja_id=?, pareja_desde=? WHERE id=?", yo.id, t, otro.id);
    const a = Math.min(yo.id, otro.id), b = Math.max(yo.id, otro.id);
    if (!B.uno("SELECT 1 FROM casitas WHERE a=? AND b=?", a, b)) {
      const suya = B.uno("SELECT datos FROM casitas WHERE a=? AND b=?", yo.id, yo.id) || B.uno("SELECT datos FROM casitas WHERE a=? AND b=?", otro.id, otro.id);
      if (suya) B.x("INSERT INTO casitas(a, b, datos, t) VALUES(?,?,?,?)", a, b, suya.datos, ahora());
    }
    const novios = yo.novios || otro.novios;
    if (novios) B.x("UPDATE usuarios SET novios=? WHERE id IN (?,?)", novios, yo.id, otro.id);
    B.acierto("amor:" + s.usuario_id);
    B.actividad(s.usuario, "vincular", `con ${otro.usuario}`, ip);
    return h.responder(200, { pareja: parejaDe(B, yo.id) });
  }),

  ruta("DELETE", "/api/amor", "sesion", (h, s) => {
    const B = h.B, yo = B.uno("SELECT * FROM usuarios WHERE id=?", s.usuario_id);
    if (yo.pareja_id) B.x("UPDATE usuarios SET pareja_id=NULL, pareja_desde=NULL WHERE id=? AND pareja_id=?", yo.pareja_id, yo.id);
    B.x("UPDATE usuarios SET pareja_id=NULL, pareja_desde=NULL WHERE id=?", yo.id);
    B.actividad(s.usuario, "desvincular", "", h.ip());
    return h.responder(200, { ok: true });
  }),

  ruta("POST", "/api/amor/codigo", "sesion", (h, s) => {
    if (parejaDe(h.B, s.usuario_id)) throw new Falla("Mientras estés vinculado tu código no cambia.", 409);
    const c = codigoLibre(h.B);
    h.B.x("UPDATE usuarios SET codigo_amor=? WHERE id=?", c, s.usuario_id);
    return h.responder(200, { codigo: c });
  }),

  ruta("GET", "/api/latido", "sesion", (h, s) => {
    const B = h.B, uid = s.usuario_id;
    B.x("UPDATE usuarios SET visto=? WHERE id=?", ahora(), uid);
    return h.responder(200, {
      nuevos: B.n("SELECT COUNT(*) n FROM detallitos WHERE para=? AND borrado_para=0 AND visto IS NULL", uid),
      reacciones: B.n("SELECT COUNT(*) n FROM detallitos WHERE de=? AND borrado_de=0 AND reaccion IS NOT NULL AND reaccion_vista=0", uid),
      chat: B.n("SELECT COUNT(*) n FROM mensajes WHERE para=? AND visto IS NULL AND borrado=0", uid),
      pareja: parejaDe(B, uid), ...latidoExtra(B, h, uid),
    });
  }),
];

export { iso };

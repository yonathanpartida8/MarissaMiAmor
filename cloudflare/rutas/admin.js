/** El panel del administrador (cuentas, invitaciones, ajustes, actividad). Lo del teléfono no aplica en Cloudflare. */
import { Falla, VERSION, ahora, iso, sha256, tokenHex, tokenUrl, eleccion } from "../util.js";
import { hashear } from "../cripto.js";
import { ruta, publicoUsuario, usoDe } from "./comun.js";
import { borrarFoto } from "./cuentas.js";
import { borrarProyecto, limpiarNube } from "./nube.js";

const CAMPOS = { nombre: "str", registro: "str", origenes: "list", permitir_local: "bool", url_publica: "str", max_subida_mb: "int",
  max_usuarios: "int", cuota_mb: "int", max_publicaciones: "int", copias_por_proyecto: "int" };
const TOPES = { max_subida_mb: [10, 95], max_usuarios: [1, 100000], cuota_mb: [10, 100000], max_publicaciones: [1, 1000], copias_por_proyecto: [1, 100] };
const NO_APLICA = "En Cloudflare esto no hace falta: el servidor ya no vive en un teléfono.";

function ajustes(B) {
  const o = Object.fromEntries(Object.keys(CAMPOS).map((k) => [k, B.aj(k)]));
  return { ...o, tunel: "ninguno", anunciar: false, puerto: 443, escuchar: "cloudflare" };
}

function borrarCuenta(B, u, heredero) {
  for (const p of B.q("SELECT id FROM proyectos WHERE usuario_id=?", u.id)) borrarProyecto(B, p.id);
  B.x("UPDATE publicaciones SET usuario_id=? WHERE usuario_id=?", heredero, u.id);
  B.x("UPDATE usuarios SET pareja_id=NULL, pareja_desde=NULL WHERE pareja_id=?", u.id);
  for (const d of B.q("SELECT id FROM detallitos WHERE de=? OR para=?", u.id, u.id)) B.fs.borrarBajo(`detallitos/${d.id}/`);
  B.x("DELETE FROM detallitos WHERE de=? OR para=?", u.id, u.id);
  for (const t of ["libritos", "copias", "archivos_de", "ajustes_de"]) B.x(`DELETE FROM ${t} WHERE usuario_id=?`, u.id);
  B.fs.borrarBajo(`nube/libritos/${u.id}/`);
  B.fs.borrarBajo(`nube/copias/${u.id}/`);
  borrarFoto(B, u.id);
  B.x("DELETE FROM sesiones WHERE usuario_id=?", u.id);
  B.x("DELETE FROM push WHERE usuario_id=?", u.id);
  B.x("DELETE FROM usuarios WHERE id=?", u.id);
}

const espacio = (B) => ({
  total: 5 * 1024 ** 3, libre: Math.max(0, 5 * 1024 ** 3 - B.ctx.storage.sql.databaseSize), telefono_usado: B.ctx.storage.sql.databaseSize,
  publicaciones: B.fs.tamBajo("publicaciones/"), proyectos: B.fs.tamBajo("proyectos/"), detallitos: B.fs.tamBajo("detallitos/"), nube: B.fs.tamBajo("nube/"),
  base: B.ctx.storage.sql.databaseSize,
});

export default [
  ruta("GET", "/api/admin/aparato", "admin", (h) => {
    const B = h.B;
    return h.responder(200, { modelo: "Cloudflare (Durable Object)", ritmo: "normal", peticiones: B.peticiones,
      en_linea: B.n("SELECT COUNT(DISTINCT usuario_id) n FROM sesiones WHERE ultimo>?", ahora() - 600), otro: {}, relevado: {}, id_servidor: B.aj("id_servidor"), mudando: !!B.mudanza });
  }),

  ruta("GET", "/api/admin/resumen", "admin", (h) => {
    const B = h.B, n = (t) => B.n(`SELECT COUNT(*) n FROM ${t}`);
    return h.responder(200, {
      disco: espacio(B), cuentas: { usuarios: n("usuarios"), pendientes: B.n("SELECT COUNT(*) n FROM usuarios WHERE estado='pendiente'") },
      publicaciones: n("publicaciones"), proyectos: n("proyectos"), nube: { libritos: n("libritos"), archivos: n("archivos"), copias: n("copias") },
      detallitos: n("detallitos"), parejas: Math.floor(B.n("SELECT COUNT(*) n FROM usuarios WHERE pareja_id IS NOT NULL") / 2),
      github: { repo: B.env.REPO || "", rama: B.env.RAMA || "", token: false, listo: false },
      url_publica: B.urlPublica() || h.miOrigen(), tunel: "ninguno", cloudflared: false, tunel_probado: "", anunciada: true,
      red_local: "", puerto: 443, version: VERSION, datos: "Cloudflare", aparato: {}, otro: {}, trabajando: [], cloudflare: true,
    });
  }),

  ruta("GET", "/api/admin/ajustes", "admin", (h) => h.responder(200, ajustes(h.B))),

  ruta("PUT", "/api/admin/ajustes", "admin", async (h, s) => {
    const B = h.B, d = await h.cuerpoJson(), cambios = {};
    for (const [k, tipo] of Object.entries(CAMPOS)) {
      if (!(k in d)) continue;
      let v = d[k];
      if (tipo === "int") {
        const [lo, hi] = TOPES[k], x = parseInt(v, 10);
        if (!Number.isFinite(x)) throw new Falla(`«${k}» tiene que ser un número.`);
        v = Math.max(lo, Math.min(hi, x));
      } else if (tipo === "list") v = (Array.isArray(v) ? v : []).map((x) => String(x).trim().replace(/\/+$/, "")).filter((x) => /^https?:\/\/[A-Za-z0-9.-]+(:\d+)?$/.test(x)).slice(0, 20);
      else if (tipo === "bool") v = !!v;
      else v = String(v ?? "").trim().slice(0, 120);
      cambios[k] = v;
    }
    if (!["abierto", "codigo", "cerrado"].includes(cambios.registro ?? "abierto")) throw new Falla("Registro: abierto, codigo o cerrado.");
    if (cambios.url_publica && !/^https:\/\/[A-Za-z0-9.-]+(:\d+)?$/.test(cambios.url_publica.replace(/\/+$/, ""))) throw new Falla("La dirección pública tiene que empezar con https:// (sin carpeta).");
    B.ajPoner(cambios);
    B.actividad(s.usuario, "ajustes", Object.keys(cambios).join(", "), h.ip());
    return h.responder(200, ajustes(B));
  }),

  ruta("GET", "/api/admin/github", "admin", (h) => h.responder(200, { repo: h.B.env.REPO || "", rama: h.B.env.RAMA || "", token: "", listo: false, cloudflare: true })),
  ruta("PUT", "/api/admin/github", "admin", () => { throw new Falla("En Cloudflare las páginas se publican aquí mismo (en /p/…): no hace falta el token de GitHub.", 409); }),
  ruta("DELETE", "/api/admin/github", "admin", (h) => h.responder(200, { ok: true })),
  ruta("GET", "/api/admin/github/estado", "admin", () => { throw new Falla(NO_APLICA, 409); }),
  ruta("POST", "/api/admin/github/pages", "admin", () => { throw new Falla(NO_APLICA, 409); }),
  ruta("POST", "/api/admin/github/reconstruir", "admin", () => { throw new Falla(NO_APLICA, 409); }),
  ruta("POST", "/api/admin/tunel/reiniciar", "admin", () => { throw new Falla(NO_APLICA, 409); }),

  ruta("GET", "/api/admin/usuarios", "admin", (h) => {
    const B = h.B, nombres = Object.fromEntries(B.q("SELECT id, usuario FROM usuarios").map((u) => [u.id, u.usuario]));
    return h.responder(200, { usuarios: B.q("SELECT * FROM usuarios ORDER BY estado='pendiente' DESC, creado DESC").map((u) => ({
      ...publicoUsuario(u), publicaciones: B.n("SELECT COUNT(*) n FROM publicaciones WHERE usuario_id=?", u.id), pareja: nombres[u.pareja_id] || "", uso: usoDe(B, u.id) })) });
  }),

  ruta("PATCH", "/api/admin/usuarios/(\\d+)", "admin", async (h, s, uid) => {
    const B = h.B, d = await h.cuerpoJson(), u = B.uno("SELECT * FROM usuarios WHERE id=?", +uid);
    if (!u) throw new Falla("No existe.", 404);
    const rol = d.rol ?? u.rol, estado = d.estado ?? u.estado;
    if (!["admin", "editor"].includes(rol) || !["activo", "pendiente", "desactivado"].includes(estado)) throw new Falla("Rol o estado no válido.");
    if (u.id === s.usuario_id && (rol !== "admin" || estado !== "activo")) throw new Falla("No puedes quitarte a ti mismo el permiso de administrador.");
    B.x("UPDATE usuarios SET rol=?, estado=? WHERE id=?", rol, estado, u.id);
    if (estado !== "activo") B.x("DELETE FROM sesiones WHERE usuario_id=?", u.id);
    B.actividad(s.usuario, "usuario", `${u.usuario}: ${rol}, ${estado}`, h.ip());
    return h.responder(200, { ok: true });
  }),

  ruta("POST", "/api/admin/usuarios/(\\d+)/contrasena", "admin", async (h, s, uid) => {
    const B = h.B, u = B.uno("SELECT * FROM usuarios WHERE id=?", +uid);
    if (!u) throw new Falla("No existe.", 404);
    const temporal = [tokenUrl(4), tokenUrl(4), tokenUrl(4)].join("-");
    B.x("UPDATE usuarios SET hash=? WHERE id=?", await hashear(temporal), u.id);
    B.x("DELETE FROM sesiones WHERE usuario_id=?", u.id);
    B.actividad(s.usuario, "usuario", `${u.usuario}: contraseña temporal`, h.ip());
    return h.responder(200, { temporal });
  }),

  ruta("DELETE", "/api/admin/usuarios/(\\d+)", "admin", (h, s, uid) => {
    const B = h.B, u = B.uno("SELECT * FROM usuarios WHERE id=?", +uid);
    if (!u) throw new Falla("No existe.", 404);
    if (u.id === s.usuario_id) throw new Falla("No puedes borrar tu propia cuenta desde aquí.");
    borrarCuenta(B, u, s.usuario_id);
    limpiarNube(B);
    B.actividad(s.usuario, "usuario", `${u.usuario}: borrado`, h.ip());
    return h.responder(200, { ok: true });
  }),

  ruta("POST", "/api/admin/usuarios/borrar-todas", "admin", async (h, s) => {
    const B = h.B;
    if (String((await h.cuerpoJson()).confirmar || "").trim().toUpperCase() !== "BORRAR") throw new Falla("Escribe BORRAR para confirmarlo.");
    let n = 0;
    for (const u of B.q("SELECT * FROM usuarios WHERE rol<>'admin'")) { borrarCuenta(B, u, s.usuario_id); n++; }
    limpiarNube(B);
    B.actividad(s.usuario, "usuario", `${n} cuentas borradas (todas menos administradores)`, h.ip());
    return h.responder(200, { borradas: n });
  }),

  ruta("GET", "/api/admin/invitaciones", "admin", (h) => {
    const B = h.B, nombres = Object.fromEntries(B.q("SELECT id, usuario FROM usuarios").map((u) => [u.id, u.usuario]));
    return h.responder(200, { invitaciones: B.q("SELECT * FROM invitaciones ORDER BY creado DESC LIMIT 50").map((i) => ({
      id: i.id, nota: i.nota, creado: iso(i.creado), expira: iso(i.expira), usada: nombres[i.usado_por] || "" })) });
  }),

  ruta("POST", "/api/admin/invitaciones", "admin", async (h, s) => {
    const B = h.B, d = await h.cuerpoJson();
    const L = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", codigo = [eleccion(L, 4), eleccion(L, 4), eleccion(L, 4)].join("-");
    const dias = Math.max(1, Math.min(60, parseInt(d.dias || 7, 10) || 7));
    B.x("INSERT INTO invitaciones(id,hash,creado,expira,nota) VALUES(?,?,?,?,?)", tokenHex(6), await sha256(codigo), ahora(), ahora() + dias * 86400, String(d.nota || "").slice(0, 60));
    B.actividad(s.usuario, "invitacion", d.nota || "", h.ip());
    return h.responder(201, { codigo, dias });
  }),

  ruta("DELETE", "/api/admin/invitaciones/([0-9a-f]{12})", "admin", (h, s, iid) => {
    h.B.x("DELETE FROM invitaciones WHERE id=?", iid);
    return h.responder(200, { ok: true });
  }),

  ruta("GET", "/api/admin/actividad", "admin", (h) => h.responder(200, {
    actividad: h.B.q("SELECT * FROM actividad ORDER BY id DESC LIMIT 300").map((a) => ({ t: iso(a.t), usuario: a.usuario, accion: a.accion, detalle: a.detalle, ip: a.ip })),
  })),

  // Pasar el servidor a otro teléfono: aquí ya no aplica (para traer lo de Termux: POST /api/dueno/traer).
  ruta("POST", "/api/dueno/traspaso", "todos", () => { throw new Falla("Este servidor vive en Cloudflare: no se pasa a un teléfono.", 409); }),
  ruta("POST", "/api/dueno/espejo", "todos", () => { throw new Falla("Este servidor vive en Cloudflare: no necesita espejos.", 409); }),
  ruta("POST", "/api/dueno/espejo/copia", "todos", () => { throw new Falla("Este servidor vive en Cloudflare: no necesita espejos.", 409); }),
  ruta("POST", "/api/dueno/relevo", "todos", () => { throw new Falla(NO_APLICA, 409); }),
  ruta("POST", "/api/dueno/cancelar", "todos", () => { throw new Falla(NO_APLICA, 409); }),
  ruta("GET", "/api/dueno/traer", "todos", (h) => h.responder(200, { instalado: h.B.instalado(), usuarios: h.B.n("SELECT COUNT(*) n FROM usuarios"),
    mudando: !!h.B.mudanza, ultima: h.B.aj("mudanza") || null })),
];

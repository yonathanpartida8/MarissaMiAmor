/** Detallitos: páginas (o dibujitos) que se mandan entre los dos y se van coleccionando. */
import { Falla, ahora, iso, nombreLimpio, tokenHex, tokenUrl } from "../util.js";
import { ruta, parejaDe, revisarCuota, llenarDesdeNube, REACCIONES, RX_AVISO, FOTO_TIPOS, tipoDe } from "./comun.js";
import { revisarZip, abrirZip } from "../zip.js";

const DET = "([A-Za-z0-9_-]{20,40})";
const PORTADITA_MAX = 600 * 1024;

export function filaDetallito(d, nombres, apodos = {}) {
  return {
    id: d.id, titulo: d.titulo, mensaje: d.mensaje, color: d.color, creado: iso(d.creado), visto: d.visto ? iso(d.visto) : "",
    ver: `/d/${d.id}/`, de: nombres[d.de] || "", para: nombres[d.para] || "", de_nombre: apodos[d.de] || "", para_nombre: apodos[d.para] || "",
    bytes: d.bytes, reaccion: d.reaccion || "", reaccion_t: d.reaccion_t ? iso(d.reaccion_t) : "",
    reaccion_nueva: !!(d.reaccion && !d.reaccion_vista), portadita: d.portadita ? `/d/${d.id}/portadita.${d.portadita}` : "", tipo: d.tipo || "pagina",
  };
}

function detallitoDe(B, s, did) {
  const d = B.uno("SELECT * FROM detallitos WHERE id=?", did);
  if (!d || (s.usuario_id !== d.de && s.usuario_id !== d.para)) throw new Falla("Ese detallito no existe.", 404);
  return d;
}

export default [
  ruta("GET", "/api/detallitos", "sesion", (h, s) => {
    const B = h.B, uid = s.usuario_id, filas = B.q("SELECT id, usuario, nombre FROM usuarios");
    const nombres = Object.fromEntries(filas.map((u) => [u.id, u.usuario])), apodos = Object.fromEntries(filas.map((u) => [u.id, u.nombre || u.usuario]));
    return h.responder(200, {
      recibidos: B.q("SELECT * FROM detallitos WHERE para=? AND borrado_para=0 ORDER BY creado DESC LIMIT 300", uid).map((d) => filaDetallito(d, nombres, apodos)),
      enviados: B.q("SELECT * FROM detallitos WHERE de=? AND borrado_de=0 ORDER BY creado DESC LIMIT 300", uid).map((d) => filaDetallito(d, nombres, apodos)),
      pareja: parejaDe(B, uid),
    });
  }),

  ruta("POST", "/api/detallitos", "sesion", async (h, s) => {
    const B = h.B, q = h.params;
    const yo = B.uno("SELECT * FROM usuarios WHERE id=?", s.usuario_id);
    if (!(yo.pareja_id && parejaDe(B, yo.id))) throw new Falla("Primero vincúlate con tu amorcito (Vincular a tu Amorcito).", 409);
    const did = tokenUrl(18), carpeta = `detallitos/${did}/`, tmp = `tmp/${tokenHex(8)}.zip`;
    try {
      await h.cuerpoAArchivo(tmp);
      revisarCuota(B, s, B.fs.tam(tmp));
      const { entradas, ficha } = await revisarZip(B.fs, tmp, B.aj("max_subida_mb") * 1024 * 1024 * 4);
      await abrirZip(B.fs, tmp, entradas, carpeta + "ver/");
      B.fs.mover(tmp, carpeta + "paquete.zip");
      await llenarDesdeNube(B, s, ficha, carpeta + "ver/", carpeta + "paquete.zip");
    } catch (e) {
      B.fs.borrarBajo(carpeta);
      throw e;
    } finally { B.fs.borrar(tmp); }
    const titulo = String(q.titulo || "Un detallito").trim().slice(0, 80);
    const mensaje = String(q.mensaje || "").trim().slice(0, 280);
    const color = /^#[0-9a-fA-F]{3,8}$/.test(q.color || "") ? q.color : "#ffd1e6";
    const tipo = q.tipo === "dibujito" ? "dibujito" : "pagina";
    const tam = B.fs.tamBajo(carpeta);
    B.x("INSERT INTO detallitos(id,de,para,titulo,mensaje,color,creado,bytes,tipo) VALUES(?,?,?,?,?,?,?,?,?)", did, yo.id, yo.pareja_id, titulo, mensaje, color, ahora(), tam, tipo);
    B.actividad(s.usuario, "detallito", titulo, h.ip());
    B.avisar(yo.pareja_id, { t: `${B.nombreCorto(yo.id)} te mandó ` + (tipo === "dibujito" ? "un dibujito 🎨" : "una página 💗"), b: `«${titulo}»` + (mensaje ? ` — ${mensaje.slice(0, 120)}` : ""), tag: "detallito", u: "#detallitos" });
    const nombres = Object.fromEntries(B.q("SELECT id, usuario FROM usuarios WHERE id IN (?,?)", yo.id, yo.pareja_id).map((u) => [u.id, u.usuario]));
    return h.responder(201, { detallito: filaDetallito(B.uno("SELECT * FROM detallitos WHERE id=?", did), nombres) });
  }),

  ruta("POST", `/api/detallitos/${DET}/visto`, "sesion", (h, s, did) => {
    const d = detallitoDe(h.B, s, did);
    if (d.para === s.usuario_id && !d.visto) h.B.x("UPDATE detallitos SET visto=? WHERE id=?", ahora(), did);
    return h.responder(200, { ok: true });
  }),

  ruta("PUT", `/api/detallitos/${DET}/reaccion`, "sesion", async (h, s, did) => {
    const B = h.B, d = detallitoDe(B, s, did);
    if (d.para !== s.usuario_id) throw new Falla("Sólo puedes reaccionar a las páginas que te mandaron.", 403);
    const r = String((await h.cuerpoJson()).reaccion || "").trim();
    if (r && !REACCIONES.includes(r)) throw new Falla("Esa reacción no existe.", 400);
    if (r) {
      B.x("UPDATE detallitos SET reaccion=?, reaccion_t=?, reaccion_vista=0 WHERE id=?", r, ahora(), did);
      B.avisar(d.de, { t: `${B.nombreCorto(s.usuario_id)} ${RX_AVISO[r] || "reaccionó"}`, b: `A tu página «${d.titulo}»`, tag: "detallito", u: "#detallitos" });
    } else B.x("UPDATE detallitos SET reaccion=NULL, reaccion_t=NULL, reaccion_vista=1 WHERE id=?", did);
    return h.responder(200, { reaccion: r });
  }),

  ruta("POST", "/api/detallitos/reacciones/vistas", "sesion", (h, s) => {
    h.B.x("UPDATE detallitos SET reaccion_vista=1 WHERE de=? AND reaccion IS NOT NULL AND reaccion_vista=0", s.usuario_id);
    return h.responder(200, { ok: true });
  }),

  ruta("PUT", `/api/detallitos/${DET}/portadita`, "sesion", async (h, s, did) => {
    const B = h.B, d = detallitoDe(B, s, did);
    if (d.de !== s.usuario_id && d.portadita) throw new Falla("Sólo quien mandó la página le cambia su portadita.", 403);
    const datos = await h.cuerpoBytes(PORTADITA_MAX, "La portadita tiene que pesar menos de 600 KB.");
    const ext = tipoDe(datos, FOTO_TIPOS);
    if (!ext) throw new Falla("Eso no es una imagen (jpg, png o webp).", 415);
    for (const [, e] of FOTO_TIPOS) B.fs.borrar(`detallitos/${did}/ver/portadita${e}`);
    B.fs.escribir(`detallitos/${did}/ver/portadita${ext}`, datos);
    B.x("UPDATE detallitos SET portadita=?, bytes=? WHERE id=?", ext.slice(1), B.fs.tamBajo(`detallitos/${did}/`), did);
    return h.responder(200, { portadita: `/d/${did}/portadita${ext}` });
  }),

  ruta("GET", `/api/detallitos/${DET}/paquete`, "sesion", (h, s, did) => {
    const d = detallitoDe(h.B, s, did);
    return h.archivo(`detallitos/${did}/paquete.zip`, { "Content-Disposition": `attachment; filename="${nombreLimpio(d.titulo, "detallito")}.zip"` }, "no-store", "application/zip");
  }),

  ruta("DELETE", `/api/detallitos/${DET}`, "sesion", (h, s, did) => {
    const B = h.B;
    let d = detallitoDe(B, s, did);
    if (d.de === s.usuario_id) B.x("UPDATE detallitos SET borrado_de=1 WHERE id=?", did);
    if (d.para === s.usuario_id) B.x("UPDATE detallitos SET borrado_para=1 WHERE id=?", did);
    d = B.uno("SELECT * FROM detallitos WHERE id=?", did);
    if (d.borrado_de && d.borrado_para) { B.fs.borrarBajo(`detallitos/${did}/`); B.x("DELETE FROM detallitos WHERE id=?", did); }
    return h.responder(200, { ok: true });
  }),
];

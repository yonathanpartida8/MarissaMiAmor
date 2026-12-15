/** Nuestra casita: la casa de los dos, cada monito, sus mensajitos, el buzón y la voz en vivo (señales). */
import { Falla, ahora, num, redondear, jsonDe } from "../util.js";
import { ruta } from "./comun.js";

/**
 * [a, b, otro]: la casita de la pareja (a < b), o la tuya solita (a = b = tú, otro = null) si todavía no tienes
 * pareja vinculada (Fase 85: el juego se juega igual; al vincularse, su casita empieza con la tuya).
 */
function par(B, s) {
  const yo = s.usuario_id, u = B.uno("SELECT pareja_id FROM usuarios WHERE id=?", yo);
  const otro = u && u.pareja_id && B.uno("SELECT id FROM usuarios WHERE id=? AND estado='activo'", u.pareja_id) ? u.pareja_id : null;
  return otro ? [Math.min(yo, otro), Math.max(yo, otro), otro] : [yo, yo, null];
}

const ACCION_OK = /^[a-z]{0,16}$/, ID_OK = /^[A-Za-z0-9_-]{1,16}$/;
const CASA_OBJETOS_MAX = 300;
const VOZ_TIPOS = ["llamar", "oferta", "respuesta", "ice", "colgar", "ocupado"];

function jsonChico(v, maximo, nombre) {
  let t;
  try { t = JSON.stringify(v); } catch (e) { throw new Falla(`${nombre} no es válido.`, 400); }
  if (t === undefined) throw new Falla(`${nombre} no es válido.`, 400);
  if (t.length > maximo) throw new Falla(`${nombre} es demasiado grande.`, 413);
  return t;
}

function monitoLimpio(d, antes) {
  const m = { ...(antes && typeof antes === "object" ? antes : {}) };
  if ("c" in d) m.c = String(d.c ?? "").slice(0, 16);
  if ("x" in d) m.x = redondear(num(d.x, 0, 20000, "La posición"), 1);
  if ("y" in d) m.y = redondear(num(d.y, 0, 2000, "La posición"), 1);
  if ("mira" in d) m.mira = d.mira === -1 ? -1 : 1;
  if ("accion" in d) { const ac = String(d.accion ?? ""); m.accion = ACCION_OK.test(ac) ? ac : ""; }
  if ("mueble" in d) m.mueble = String(d.mueble ?? "").slice(0, 24);
  if ("lleva" in d) m.lleva = String(d.lleva ?? "").slice(0, 24);
  if ("postura" in d) { const po = String(d.postura ?? ""); m.postura = /^[a-z]{0,12}$/.test(po) ? po : ""; }
  if ("ev" in d) {
    const ev = d.ev && typeof d.ev === "object" && !Array.isArray(d.ev) ? d.ev : {};
    m.ev = { k: String(ev.k || "").slice(0, 16), t: String(ev.t || "").slice(0, 24), at: ahora() };
  }
  if ("ropa" in d && d.ropa && typeof d.ropa === "object" && !Array.isArray(d.ropa)) {
    m.ropa = Object.fromEntries(Object.entries(d.ropa).slice(0, 16).map(([k, v]) => [String(k).slice(0, 16), String(v ?? "").slice(0, 24)]));
  }
  if ("dice" in d) { m.dice = String(d.dice ?? "").slice(0, 60); m.dt = ahora(); }
  m.t = ahora();
  return m;
}

function objLimpio(o) {
  if (!o || typeof o !== "object" || !ID_OK.test(String(o.id ?? ""))) throw new Falla("Ese objeto no es válido.", 400);
  const e = o.e && typeof o.e === "object" && !Array.isArray(o.e) ? o.e : {};
  if (JSON.stringify(e).length > 300) throw new Falla("El estado del objeto es demasiado grande.", 413);
  return { id: String(o.id), t: String(o.t || "").slice(0, 40), c: String(o.c || "").slice(0, 16),
    x: redondear(num(o.x, -200, 20000, "La posición"), 1), y: redondear(num(o.y, -400, 2000, "La posición"), 1), f: !!o.f, e };
}

const esObj = (v) => v && typeof v === "object" && !Array.isArray(v);

/** Los cambios de la casa, uno por uno (así si los dos acomodan a la vez, no se pisan). */
function aplicarOps(casa, ops) {
  if (!Array.isArray(casa.objetos)) casa.objetos = [];
  if (!esObj(casa.cuartos)) casa.cuartos = {};
  for (const op of ops) {
    if (!esObj(op)) continue;
    const k = op.o;
    if (k === "iniciar") {
      const nueva = op.casa;
      if (esObj(nueva) && !casa.objetos.length) {
        for (const key of Object.keys(casa)) delete casa[key];
        Object.assign(casa, { v: 2, cuartos: esObj(nueva.cuartos) ? nueva.cuartos : {},
          objetos: (Array.isArray(nueva.objetos) ? nueva.objetos : []).slice(0, CASA_OBJETOS_MAX).map(objLimpio) });
      }
    } else if (k === "pon") {
      const ob = objLimpio(op.obj), i = casa.objetos.findIndex((x) => x && x.id === ob.id);
      if (i >= 0) casa.objetos[i] = ob;
      else if (casa.objetos.length < CASA_OBJETOS_MAX) casa.objetos.push(ob);
      else throw new Falla("Ya hay demasiadas cosas en la casita: quita alguna.", 413);
    } else if (k === "quita") {
      casa.objetos = casa.objetos.filter((x) => !x || x.id !== op.id);
    } else if (k === "estado") {
      for (const x of casa.objetos) {
        if (x && x.id === op.id && esObj(op.e)) {
          x.e = { ...(esObj(x.e) ? x.e : {}), ...op.e };
          if (JSON.stringify(x.e).length > 300) throw new Falla("El estado del objeto es demasiado grande.", 413);
        }
      }
    } else if (k === "cuarto") {
      const ck = String(op.k || "").slice(0, 16);
      if (ck && esObj(op.v)) {
        const v = Object.entries(op.v).slice(0, 8).filter(([, b]) => ["string", "number", "boolean"].includes(typeof b)).map(([a, b]) => [String(a).slice(0, 12), b]);
        casa.cuartos[ck] = { ...(esObj(casa.cuartos[ck]) ? casa.cuartos[ck] : {}), ...Object.fromEntries(v) };
      }
    }
  }
  casa.v = 2;
  return casa;
}

const guardarCasa = (B, a, b, casa) => B.x("INSERT INTO casitas(a, b, datos, t) VALUES(?,?,?,?) ON CONFLICT(a, b) DO UPDATE SET datos=excluded.datos, t=excluded.t",
  a, b, jsonChico(casa, 150000, "La casita"), ahora());

export default [
  ruta("GET", "/api/casita", "sesion", async (h, s) => {
    const B = h.B, [a, b, otro] = par(B, s), uid = s.usuario_id, q = h.params;
    let v = parseInt(q.v ?? -1, 10), espera = Number(q.espera || 0);
    if (!Number.isFinite(v) || !Number.isFinite(espera)) throw new Falla("Parámetros no válidos.", 400);
    espera = Math.max(0, Math.min(25, espera));
    const k = a + "-" + b, fin = Date.now() + espera * 1000;
    B.mirandoCasa.set(uid, ahora() + espera);
    while ((B.casaV.get(k) || 0) === v && Date.now() < fin) await B.esperar("casa:" + k, fin - Date.now());
    const vv = B.casaV.get(k) || 0;
    const casa = B.uno("SELECT datos FROM casitas WHERE a=? AND b=?", a, b);
    const yo = B.uno("SELECT datos FROM monitos WHERE usuario_id=?", uid), pa = otro ? B.uno("SELECT datos FROM monitos WHERE usuario_id=?", otro) : null;
    const msgs = B.q("SELECT id, de, tipo, texto, leido, t FROM casita_msgs WHERE a=? AND b=? ORDER BY id DESC LIMIT 60", a, b);
    const voz = (B.casaVoz.get(uid) || []).filter((x) => ahora() - x.t < 60);
    B.casaVoz.delete(uid);
    return h.responder(200, { v: vv, voz, casa: casa ? jsonDe(casa.datos) : null, yo: yo ? jsonDe(yo.datos) : null, pareja: pa ? jsonDe(pa.datos) : null,
      pareja_aqui: !!otro && ahora() - (B.mirandoCasa.get(otro) || 0) < 40, solo: !otro,
      msgs: msgs.reverse().map((m) => ({ id: m.id, mio: m.de === uid, tipo: m.tipo || "msg", texto: m.texto || "", leido: !!m.leido, t: m.t })) });
  }),

  // La voz en vivo (WebRTC): aquí sólo pasan las señales para que los dos teléfonos se conecten directo.
  ruta("POST", "/api/casita/voz", "sesion", async (h, s) => {
    const B = h.B, [a, b, otro] = par(B, s), d = await h.cuerpoJson();
    if (!otro) throw new Falla("Para hablar en vivo, primero vincúlate con tu amorcito.", 409);
    const tipo = String(d.tipo || "");
    if (!VOZ_TIPOS.includes(tipo)) throw new Falla("Señal no válida.", 400);
    const datos = jsonChico(d.datos !== undefined && d.datos !== null ? d.datos : "", 16000, "La señal");
    const cola = (B.casaVoz.get(otro) || []).filter((x) => ahora() - x.t < 60).slice(-80);
    cola.push({ tipo, datos: JSON.parse(datos), t: ahora() });
    B.casaVoz.set(otro, cola);
    B.casaCambio(a, b);
    return h.responder(200, { ok: true });
  }),

  ruta("PUT", "/api/casita/yo", "sesion", async (h, s) => {
    const B = h.B, [a, b] = par(B, s), uid = s.usuario_id, d = await h.cuerpoJson();
    const antes = B.uno("SELECT datos FROM monitos WHERE usuario_id=?", uid);
    const m = monitoLimpio(d, antes ? jsonDe(antes.datos) : null);
    B.x("INSERT INTO monitos(usuario_id, datos, t) VALUES(?,?,?) ON CONFLICT(usuario_id) DO UPDATE SET datos=excluded.datos, t=excluded.t", uid, jsonChico(m, 4000, "Tu monito"), ahora());
    B.mirandoCasa.set(uid, ahora());
    B.casaCambio(a, b);
    return h.responder(200, { yo: m });
  }),

  ruta("PUT", "/api/casita/casa", "sesion", async (h, s) => {
    const B = h.B, [a, b] = par(B, s), casa = (await h.cuerpoJson()).casa;
    if (!esObj(casa)) throw new Falla("La casita no es válida.", 400);
    guardarCasa(B, a, b, casa);
    B.casaCambio(a, b);
    return h.responder(200, { ok: true });
  }),

  ruta("POST", "/api/casita/mensaje", "sesion", async (h, s) => {
    const B = h.B, [a, b, otro] = par(B, s), uid = s.usuario_id, d = (await h.cuerpoJson()) || {};
    const tipo = d.tipo === "carta" ? "carta" : "msg";
    const texto = String(d.texto || "").replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g, "").trim();
    if (!texto) throw new Falla("Escribe algo primero.", 400);
    if (texto.length > (tipo === "carta" ? 1000 : 300)) throw new Falla("Es demasiado largo.", 413);
    B.ritmo(`casita-msg:${uid}`, 40, 60, "Vas muy rápido: espera tantito.");
    const i = B.x("INSERT INTO casita_msgs(a, b, de, tipo, texto, leido, t) VALUES(?,?,?,?,?,0,?)", a, b, uid, tipo, texto, ahora());
    B.x("DELETE FROM casita_msgs WHERE a=? AND b=? AND id <= (SELECT id FROM casita_msgs WHERE a=? AND b=? ORDER BY id DESC LIMIT 1 OFFSET 500)", a, b, a, b);
    B.mirandoCasa.set(uid, ahora());
    B.casaCambio(a, b);
    if (otro && (tipo === "carta" || ahora() - (B.mirandoCasa.get(otro) || 0) > 40)) {
      B.avisar(otro, { t: tipo === "carta" ? `${B.nombreCorto(uid)} te dejó una cartita en su casita` : `${B.nombreCorto(uid)} en su casita`,
        b: tipo === "carta" ? "Ábrela en el buzón de Nuestra casita." : texto.slice(0, 120), tag: "casita", u: "#casita" });
    }
    return h.responder(200, { msg: { id: i, mio: true, tipo, texto, leido: false, t: ahora() } });
  }),

  ruta("POST", "/api/casita/leer", "sesion", async (h, s) => {
    const B = h.B, [a, b, otro] = par(B, s), d = (await h.cuerpoJson()) || {};
    if (!otro) return h.responder(200, { ok: true });
    if (d.id) B.x("UPDATE casita_msgs SET leido=1 WHERE a=? AND b=? AND de=? AND id=?", a, b, otro, Math.trunc(num(d.id, 1, 1e15, "El mensaje")));
    else B.x("UPDATE casita_msgs SET leido=1 WHERE a=? AND b=? AND de=? AND tipo='msg' AND id<=?", a, b, otro, Math.trunc(num(d.hasta || 0, 0, 1e15, "El mensaje")));
    B.casaCambio(a, b);
    return h.responder(200, { ok: true });
  }),

  ruta("POST", "/api/casita/ops", "sesion", async (h, s) => {
    const B = h.B, [a, b] = par(B, s), ops = ((await h.cuerpoJson()) || {}).ops;
    if (!Array.isArray(ops) || !ops.length || ops.length > 60) throw new Falla("Cambios no válidos.", 400);
    const fila = B.uno("SELECT datos FROM casitas WHERE a=? AND b=?", a, b);
    let casa = fila ? jsonDe(fila.datos, {}) : {};
    if (!esObj(casa)) casa = {};
    casa = aplicarOps(casa, ops);
    guardarCasa(B, a, b, casa);
    B.casaCambio(a, b);
    return h.responder(200, { ok: true, n: (casa.objetos || []).length, v: B.casaV.get(a + "-" + b) || 0 });
  }),
];

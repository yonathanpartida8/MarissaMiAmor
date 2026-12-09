/** Mensajitos (texto, GIFs, stickers, voz, dibujos encima) y Dibujar Juntos, en tiempo real. */
import { Falla, ahora, iso, tokenHex, sha256, entero, real, redondear, jsonDe } from "../util.js";
import { ruta, parChat, par, REACCIONES, RX_AVISO, GIPHY_OK, COLOR_OK, MEDIA_OK, FOTO_TIPOS, tipoDe, filaToque } from "./comun.js";

const CHAT_MAX_TEXTO = 2000, CHAT_MAX_STICKERS = 12, TRAZO_MAX_PUNTOS = 1500, ESPACIO_MAX = 4000;
const GIF_TIPOS = [[[0x47, 0x49, 0x46, 0x38, 0x37, 0x61], ".gif"], [[0x47, 0x49, 0x46, 0x38, 0x39, 0x61], ".gif"]];
const MEDIA_TIPOS = {
  sticker: FOTO_TIPOS, audio: [[[0x52, 0x49, 0x46, 0x46], ".wav"]],
  foto: [...FOTO_TIPOS, ...GIF_TIPOS], animado: [...GIF_TIPOS, [[0x52, 0x49, 0x46, 0x46], ".webp"]],
};
const MEDIA_MAX = { sticker: 800 * 1024, audio: 26 * 1024 * 1024, foto: 4 * 1024 * 1024, animado: 3 * 1024 * 1024 };
const PAR = "((de=? AND para=?) OR (de=? AND para=?))";

const mirando = (B, uid) => (B.mirandoChat.get(uid) || 0) > ahora() - 30;

function gifOk(g) {
  if (!g || typeof g !== "object" || Array.isArray(g)) return null;
  const u = String(g.u || "");
  if (!(GIPHY_OK.test(u) || (MEDIA_OK.test(u) && !u.endsWith(".wav")))) throw new Falla("Ese GIF no es de GIPHY.", 400);
  let w, hh;
  try { w = entero(g.w || 200); hh = entero(g.h || 200); } catch (e) { throw new Falla("Medidas de GIF no válidas.", 400); }
  const r = { u, w: Math.max(1, Math.min(2000, w)), h: Math.max(1, Math.min(2000, hh)) };
  if (g.s) r.s = 1;
  else if (g.f && MEDIA_OK.test(u) && !u.endsWith(".wav")) r.f = 1;
  return r;
}

function audioOk(a) {
  if (!a || typeof a !== "object" || !MEDIA_OK.test(String(a.u || "")) || !String(a.u).endsWith(".wav")) throw new Falla("Ese audio no es válido.", 400);
  let dur, ondas;
  try {
    dur = real(a.dur);
    ondas = (Array.isArray(a.ondas) ? a.ondas : []).map((x) => Math.max(0, Math.min(31, entero(x)))).slice(0, 64);
  } catch (e) { throw new Falla("Ese audio no es válido.", 400); }
  if (!(dur >= 0.2 && dur <= 600)) throw new Falla("Ese audio no es válido.", 400);
  return { u: a.u, dur: redondear(dur, 2), ondas };
}

function vistoOculto(B, uid) {
  const p = B.uno("SELECT u.chat_visto FROM usuarios u JOIN usuarios yo ON yo.pareja_id=u.id WHERE yo.id=?", uid);
  return !!(p && p.chat_visto === 0);
}

function cita(txt, uid) {
  const c = jsonDe(txt);
  if (!c || typeof c !== "object" || c.id == null) return null;
  const id = parseInt(c.id, 10);
  if (!Number.isFinite(id)) return null;
  return { id, mio: c.de === uid, texto: String(c.texto || "").slice(0, 160), tipo: String(c.tipo || "texto") };
}

export function filaMensaje(m, uid, oculto = false) {
  if (m.borrado) return { id: m.id, borrado: true, mio: m.de === uid, creado: iso(m.creado), espacio: m.espacio || 0 };
  const st = jsonDe(m.stickers, []) || [];
  return {
    id: m.id, mio: m.de === uid, texto: m.texto || "", gif: jsonDe(m.gif), creado: iso(m.creado),
    visto: m.visto && !(oculto && m.de === uid) ? iso(m.visto) : "", reaccion: m.reaccion || "", espacio: m.espacio || 0,
    audio: m.audio ? jsonDe(m.audio) : null, editado: m.editado ? iso(m.editado) : "",
    stickers: st.map((x) => { const { de, ...resto } = x; return { ...resto, mio: de === uid }; }),
    responde: cita(m.respuesta, uid),
  };
}

const filaTrazo = (t, uid) => (t.borrado ? { id: t.id, borrado: true }
  : { id: t.id, mio: t.de === uid, ancla: t.ancla, c: t.color, a: t.ancho, p: jsonDe(t.puntos, []), fin: !!t.fin });

function mensajeDe(B, s, mid) {
  const p = parChat(B, s);
  const m = B.uno(`SELECT * FROM mensajes WHERE id=? AND borrado=0 AND ${PAR}`, mid, s.usuario_id, p, p, s.usuario_id);
  if (!m) throw new Falla("Ese mensaje ya no está.", 404);
  return m;
}

function puntos(lista, max, conPresion) {
  if (!Array.isArray(lista) || lista.length > max) throw new Falla("Trazo no válido.", 400);
  return lista.map((pt) => {
    if (!Array.isArray(pt) || pt.length < 2) throw new Falla("Trazo no válido.", 400);
    const x = Math.round(Number(pt[0])), y = Math.round(Number(pt[1]));
    if (!Number.isFinite(x) || !Number.isFinite(y)) throw new Falla("Trazo no válido.", 400);
    if (!conPresion) return [Math.max(0, Math.min(10000, x)), Math.max(-3000, Math.min(8000, y))];
    const pr = pt.length > 2 ? Math.round(Number(pt[2])) : 50;
    if (!Number.isFinite(pr)) throw new Falla("Trazo no válido.", 400);
    return [Math.max(0, Math.min(10000, x)), Math.max(0, Math.min(10000, y)), Math.max(0, Math.min(100, pr))];
  });
}

function respuestaChat(B, uid, p, q) {
  const a = [uid, p, p, uid], oculto = vistoOculto(B, uid);
  let n, antes, despues, desde;
  try {
    n = Math.max(1, Math.min(100, entero(q.n || 40)));
    antes = entero(q.antes || 0); despues = entero(q.despues || 0); desde = real(q.desde || 0);
  } catch (e) { throw new Falla("Parámetros no válidos.", 400); }
  const t0 = B.reloj(false);
  if (despues) {
    const filas = B.q(`SELECT * FROM mensajes WHERE ${PAR} AND id>? ORDER BY id LIMIT 300`, ...a, despues);
    const cambios = desde ? B.q(`SELECT * FROM mensajes INDEXED BY mensajes_act WHERE actualizado>? AND ${PAR} AND id<=? ORDER BY id`, desde, ...a, despues) : [];
    const trazos = desde ? B.q(`SELECT * FROM trazos INDEXED BY trazos_act WHERE actualizado>? AND ${PAR} ORDER BY id`, desde, ...a) : [];
    return { mensajes: filas.map((m) => filaMensaje(m, uid, oculto)), cambios: cambios.map((m) => filaMensaje(m, uid, oculto)), trazos: trazos.map((t) => filaTrazo(t, uid)), ahora: t0 };
  }
  // Los últimos de cada lado por su índice (sin leer el chat entero), juntos y en orden.
  const tope = antes || 2 ** 53;
  const lado = "SELECT * FROM mensajes WHERE de=? AND para=? AND id<? AND (borrado=0 OR COALESCE(espacio, 0)=0) ORDER BY id DESC LIMIT ?";
  let filas = [...B.q(lado, uid, p, tope, n + 1), ...B.q(lado, p, uid, tope, n + 1)].sort((x, y) => y.id - x.id).slice(0, n + 1);
  const hayMas = filas.length > n;
  filas = filas.slice(0, n).reverse();
  const desdeId = filas.length ? filas[0].id : tope, hastaId = tope;
  const trazos = B.q(`SELECT * FROM trazos WHERE ${PAR} AND borrado=0 AND ((ancla>=? AND ancla<?) OR ancla=?) ORDER BY id DESC LIMIT 800`, ...a, desdeId, hastaId, hayMas ? -1 : 0);
  const yo = B.uno("SELECT chat_visto FROM usuarios WHERE id=?", uid);
  return { mensajes: filas.map((m) => filaMensaje(m, uid, oculto)), hay_mas: hayMas, ahora: t0,
    trazos: trazos.reverse().map((t) => filaTrazo(t, uid)), ajustes: { visto: !yo || yo.chat_visto !== 0 } };
}

const usoColeccion = (B, uid, u) => B.x("UPDATE coleccion SET usos=usos+1, ultimo=? WHERE usuario_id=? AND u=?", ahora(), uid, u);
const filaColeccion = (c) => ({ id: c.id, u: c.u, w: c.w || 200, h: c.h || 200, favorito: !!c.favorito, usos: c.usos || 0 });
const mensaje = (h, id, uid) => filaMensaje(h.B.uno("SELECT * FROM mensajes WHERE id=?", id), uid);

function stickerDe(d, libre) {
  const g = gifOk({ u: d.u, w: 1, h: 1 });
  let x, y, r, k;
  try {
    x = Math.max(0, Math.min(1, real(d.x ?? 0.8)));
    y = libre ? Math.max(-3000, Math.min(8000, real(d.y ?? 0))) : Math.max(0, Math.min(1, real(d.y ?? 0.2)));
    r = Math.max(-40, Math.min(40, real(d.r ?? 0))); k = Math.max(0.5, Math.min(2.5, real(d.s ?? 1)));
  } catch (e) { throw new Falla("Posición no válida.", 400); }
  return { u: g.u, x: redondear(x, 4), y: redondear(y, libre ? 1 : 3), r: redondear(r, 1), s: redondear(k, 2), ...(libre ? { l: 1 } : {}) };
}

// — Dibujar Juntos —
const PINCELES = ["lapiz", "pluma", "marcador", "acuarela", "neon", "brillitos", "corazones", "borrador"];
const FONDOS = ["papel", "cuadros", "rayas", "rosa", "noche"];
const DIBUJO_MAX_PUNTOS = 4000, LIENZOS_MAX = 30;
const parejaDibujo = (B, s) => { const [a, b] = par(B, s); return [a, b]; };
function lienzoDe(B, s, lid) {
  const [a, b] = parejaDibujo(B, s);
  const l = B.uno("SELECT * FROM lienzos WHERE id=? AND a=? AND b=? AND borrado=0", entero(lid), a, b);
  if (!l) throw new Falla("Esa hoja ya no está.", 404);
  return l;
}
const filaLienzo = (l, n = null) => ({ id: l.id, nombre: l.nombre || "Hoja", fondo: l.fondo || "papel", actualizado: l.actualizado, ...(n !== null ? { trazos: n } : {}) });
const filaDibujo = (t, uid) => (t.borrado ? { id: t.id, borrado: true }
  : { id: t.id, mio: t.de === uid, pincel: t.pincel, c: t.color, a: t.ancho, p: jsonDe(t.puntos, []), fin: !!t.fin, t: t.actualizado });
function datosLienzo(d) {
  const nombre = String(d.nombre || "").trim().slice(0, 40), fondo = String(d.fondo || "");
  if (fondo && !FONDOS.includes(fondo)) throw new Falla("Fondo no válido.", 400);
  return [nombre, fondo];
}

export default [
  ruta("GET", "/api/chat", "sesion", async (h, s) => {
    const B = h.B, uid = s.usuario_id, p = parChat(B, s), q = h.params;
    let espera = Number(q.espera || 0);
    espera = Number.isFinite(espera) ? Math.max(0, Math.min(25, espera)) : 0;
    const fin = Date.now() + espera * 1000;
    if (espera) B.mirandoChat.set(uid, ahora() + espera);
    const tq = q.tq !== undefined && /^-?\d+$/.test(q.tq) ? parseInt(q.tq, 10) : null;
    let r;
    for (;;) {
      const v0 = B.v.chat;
      r = respuestaChat(B, uid, p, q);
      if (tq !== null) r.toques = B.q("SELECT * FROM toques WHERE para=? AND id>? AND visto IS NULL AND t>? ORDER BY id LIMIT 5", uid, tq, ahora() - 12 * 3600).map((t) => filaToque(t, uid));
      const vacio = q.despues && !(r.mensajes.length || r.cambios.length || r.trazos.length || (r.toques && r.toques.length));
      const falta = fin - Date.now();
      if (!vacio || falta <= 0) break;
      if (B.v.chat === v0) await B.esperar("chat", falta);
      if (B.v.chat === v0) break;
    }
    if (espera) B.mirandoChat.set(uid, ahora());
    return h.responder(200, r);
  }),

  ruta("POST", "/api/chat", "sesion", async (h, s) => {
    const B = h.B, uid = s.usuario_id, p = parChat(B, s), d = await h.cuerpoJson(), t = ahora();
    if (d.espacio) {
      let alto;
      try { alto = Math.max(80, Math.min(1200, entero(d.espacio))); } catch (e) { throw new Falla("Espacio no válido.", 400); }
      const u = B.uno(`SELECT * FROM mensajes WHERE ${PAR} AND borrado=0 ORDER BY id DESC LIMIT 1`, uid, p, p, uid);
      let mid;
      if (u && u.espacio) { B.x("UPDATE mensajes SET espacio=?, actualizado=? WHERE id=?", Math.min(ESPACIO_MAX, u.espacio + alto), B.reloj(), u.id); mid = u.id; }
      else { const tt = B.reloj(); mid = B.x("INSERT INTO mensajes(de, para, texto, creado, visto, actualizado, espacio) VALUES(?,?,?,?,?,?,?)", uid, p, "", tt, tt, tt, alto); }
      B.chatCambio();
      return h.responder(200, { mensaje: mensaje(h, mid, uid) });
    }
    const texto = String(d.texto || "").trim().slice(0, CHAT_MAX_TEXTO);
    const gif = d.gif ? gifOk(d.gif) : null;
    const audio = d.audio ? audioOk(d.audio) : null;
    if (!texto && !gif && !audio) throw new Falla("El mensaje está vacío.", 400);
    if (gif) usoColeccion(B, uid, gif.u);
    if (B.n("SELECT COUNT(*) n FROM mensajes WHERE de=? AND creado>?", uid, t - 10) >= 25) throw new Falla("Más despacito: muchos mensajes seguidos.", 429);
    let respuesta = null;
    if (d.responde) {
      const id = parseInt(d.responde, 10);
      const o = Number.isFinite(id) ? B.uno(`SELECT * FROM mensajes WHERE id=? AND borrado=0 AND ${PAR}`, id, uid, p, p, uid) : null;
      if (o) {
        const g = jsonDe(o.gif);
        const tipo = o.audio ? "audio" : g && g.s ? "sticker" : g && g.f ? "foto" : g ? "gif" : "texto";
        respuesta = JSON.stringify({ id: o.id, de: o.de, texto: (o.texto || "").slice(0, 160), tipo });
      }
    }
    const tt = B.reloj();
    const mid = B.x("INSERT INTO mensajes(de, para, texto, gif, audio, creado, actualizado, respuesta) VALUES(?,?,?,?,?,?,?,?)",
      uid, p, texto, gif ? JSON.stringify(gif) : null, audio ? JSON.stringify(audio) : null, tt, tt, respuesta);
    B.chatCambio();
    if (!mirando(B, p)) {
      const sinLeer = B.n("SELECT COUNT(*) n FROM mensajes WHERE para=? AND visto IS NULL AND borrado=0", p);
      const dur = audio ? Math.trunc(audio.dur) : 0;
      B.avisar(p, { t: `${B.nombreCorto(uid)} 💌`, b: texto.slice(0, 180) || (audio ? `🎤 Mensaje de voz (${Math.floor(dur / 60)}:${String(dur % 60).padStart(2, "0")})` : gif && gif.s ? "Te mandó un sticker" : gif && gif.f ? "📷 Te mandó una foto" : "Te mandó un GIF"),
        tag: "chat", u: "#chat", n: sinLeer });
    }
    return h.responder(200, { mensaje: mensaje(h, mid, uid) });
  }),

  ruta("POST", "/api/chat/media", "sesion", async (h, s) => {
    const B = h.B, tipo = h.params.tipo || "sticker";
    if (!Object.hasOwn(MEDIA_TIPOS, tipo)) throw new Falla("Tipo no válido.", 400);
    parChat(B, s);
    const datos = await h.cuerpoBytes(MEDIA_MAX[tipo], "Ese archivo es muy grande.");
    const ext = tipoDe(datos, MEDIA_TIPOS[tipo]);
    if (!ext) throw new Falla(tipo !== "audio" ? "Ese archivo no es una imagen (png, jpg, webp o gif)." : "Ese audio no es válido.", 415);
    B.ritmo("media:" + s.usuario_id, 30, 60, "Más despacito: muchos archivos seguidos.");
    const sha = await sha256(datos), final = `mensajitos-media/${sha}${ext}`;
    if (!B.fs.existe(final)) B.fs.escribir(final, datos);
    return h.responder(200, { u: `/m/${sha}${ext}`, bytes: datos.length });
  }),

  ruta("GET", "/api/chat/coleccion", "sesion", (h, s) => {
    const filas = h.B.q("SELECT * FROM coleccion WHERE usuario_id=? ORDER BY favorito DESC, usos DESC, ultimo DESC, id DESC", s.usuario_id);
    return h.responder(200, { stickers: filas.filter((c) => c.tipo === "sticker").map(filaColeccion), gifs: filas.filter((c) => c.tipo === "gif").map(filaColeccion) });
  }),

  ruta("POST", "/api/chat/coleccion", "sesion", async (h, s) => {
    const B = h.B, d = await h.cuerpoJson(), tipo = d.tipo, u = String(d.u || "");
    if (tipo === "sticker" && !((MEDIA_OK.test(u) && !u.endsWith(".wav")) || GIPHY_OK.test(u))) throw new Falla("Ese sticker no es válido.", 400);
    if (tipo === "gif" && !GIPHY_OK.test(u)) throw new Falla("Ese GIF no es de GIPHY.", 400);
    if (tipo !== "sticker" && tipo !== "gif") throw new Falla("Tipo no válido.", 400);
    let w, hh;
    try { w = Math.max(1, Math.min(2000, entero(d.w || 200))); hh = Math.max(1, Math.min(2000, entero(d.h || 200))); } catch (e) { throw new Falla("Medidas no válidas.", 400); }
    const uid = s.usuario_id, ya = B.uno("SELECT * FROM coleccion WHERE usuario_id=? AND tipo=? AND u=?", uid, tipo, u);
    if (ya) { if ("favorito" in d) B.x("UPDATE coleccion SET favorito=? WHERE id=?", d.favorito ? 1 : 0, ya.id); }
    else {
      if (B.n("SELECT COUNT(*) n FROM coleccion WHERE usuario_id=? AND tipo=?", uid, tipo) >= 400) throw new Falla("Tu colección ya está llena: borra alguno.", 409);
      B.x("INSERT INTO coleccion(usuario_id, tipo, u, w, h, favorito, creado) VALUES(?,?,?,?,?,?,?)", uid, tipo, u, w, hh, d.favorito ? 1 : 0, ahora());
    }
    return h.responder(200, { item: filaColeccion(B.uno("SELECT * FROM coleccion WHERE usuario_id=? AND tipo=? AND u=?", uid, tipo, u)) });
  }),

  ruta("PUT", "/api/chat/coleccion/([0-9]{1,12})", "sesion", async (h, s, cid) => {
    const n = h.B.x("UPDATE coleccion SET favorito=? WHERE id=? AND usuario_id=?", (await h.cuerpoJson()).favorito ? 1 : 0, +cid, s.usuario_id);
    if (!n) throw new Falla("Ya no está en tu colección.", 404);
    return h.responder(200, { item: filaColeccion(h.B.uno("SELECT * FROM coleccion WHERE id=?", +cid)) });
  }),

  ruta("DELETE", "/api/chat/coleccion/([0-9]{1,12})", "sesion", (h, s, cid) => {
    h.B.x("DELETE FROM coleccion WHERE id=? AND usuario_id=?", +cid, s.usuario_id);
    return h.responder(200, { ok: true });
  }),

  ruta("PUT", "/api/chat/ajustes", "sesion", async (h, s) => {
    const B = h.B, d = await h.cuerpoJson();
    B.x("UPDATE usuarios SET chat_visto=? WHERE id=?", d.visto === false ? 0 : 1, s.usuario_id);
    B.x("UPDATE mensajes SET actualizado=? WHERE de=(SELECT pareja_id FROM usuarios WHERE id=?) AND para=? AND visto IS NOT NULL", B.reloj(), s.usuario_id, s.usuario_id);
    B.chatCambio();
    return h.responder(200, { ajustes: { visto: d.visto !== false } });
  }),

  ruta("PUT", "/api/chat/([0-9]{1,12})", "sesion", async (h, s, mid) => {
    const B = h.B, m = mensajeDe(B, s, +mid);
    if (m.de !== s.usuario_id || m.espacio || m.audio || !String(m.texto || "").trim()) throw new Falla("Sólo puedes editar el texto de tus mensajitos.", 403);
    const texto = String((await h.cuerpoJson()).texto || "").trim().slice(0, CHAT_MAX_TEXTO);
    if (!texto) throw new Falla("El mensaje está vacío.", 400);
    if (texto !== m.texto) { const tt = B.reloj(); B.x("UPDATE mensajes SET texto=?, editado=?, actualizado=? WHERE id=?", texto, tt, tt, m.id); B.chatCambio(); }
    return h.responder(200, { mensaje: mensaje(h, m.id, s.usuario_id) });
  }),

  ruta("PUT", "/api/chat/([0-9]{1,12})/reaccion", "sesion", async (h, s, mid) => {
    const B = h.B, m = mensajeDe(B, s, +mid);
    if (m.para !== s.usuario_id || m.espacio) throw new Falla("Sólo puedes reaccionar a los mensajes que te mandaron.", 403);
    const r = String((await h.cuerpoJson()).reaccion || "").trim();
    if (r && !REACCIONES.includes(r)) throw new Falla("Esa reacción no existe.", 400);
    const tt = B.reloj();
    B.x("UPDATE mensajes SET reaccion=?, reaccion_t=?, actualizado=? WHERE id=?", r || null, r ? tt : null, tt, m.id);
    B.chatCambio();
    if (r && !mirando(B, m.de)) B.avisar(m.de, { t: `${B.nombreCorto(s.usuario_id)} ${RX_AVISO[r] || "reaccionó"}`, b: `A tu mensajito: «${(m.texto || "GIF").slice(0, 80)}»`, tag: "chat", u: "#chat" });
    return h.responder(200, { mensaje: mensaje(h, m.id, s.usuario_id) });
  }),

  ruta("POST", "/api/chat/([0-9]{1,12})/sticker", "sesion", async (h, s, mid) => {
    const B = h.B, m = mensajeDe(B, s, +mid), d = await h.cuerpoJson();
    const st = stickerDe(d, !!d.l), l = jsonDe(m.stickers, []) || [];
    if (l.length >= CHAT_MAX_STICKERS) throw new Falla("Ahí ya hay muchos stickers.", 409);
    l.push({ ...st, i: tokenHex(4), de: s.usuario_id });
    usoColeccion(B, s.usuario_id, st.u);
    B.x("UPDATE mensajes SET stickers=?, actualizado=? WHERE id=?", JSON.stringify(l), B.reloj(), m.id);
    B.chatCambio();
    return h.responder(200, { mensaje: mensaje(h, m.id, s.usuario_id) });
  }),

  ruta("PUT", "/api/chat/([0-9]{1,12})/sticker/([0-9a-f]{8})", "sesion", async (h, s, mid, sid) => {
    const B = h.B, m = mensajeDe(B, s, +mid), l = jsonDe(m.stickers, []) || [];
    const x = l.find((z) => z.i === sid);
    if (!x || x.de !== s.usuario_id) throw new Falla("Sólo puedes mover tus stickers.", 403);
    const nuevo = stickerDe({ ...x, ...(await h.cuerpoJson()), u: x.u }, !!x.l);
    for (const [k, v] of Object.entries(nuevo)) if (k !== "u") x[k] = v;
    B.x("UPDATE mensajes SET stickers=?, actualizado=? WHERE id=?", JSON.stringify(l), B.reloj(), m.id);
    B.chatCambio();
    return h.responder(200, { mensaje: mensaje(h, m.id, s.usuario_id) });
  }),

  ruta("DELETE", "/api/chat/([0-9]{1,12})/sticker/([0-9a-f]{8})", "sesion", (h, s, mid, sid) => {
    const B = h.B, m = mensajeDe(B, s, +mid), l = jsonDe(m.stickers, []) || [];
    const i = l.findIndex((z) => z.i === sid);
    if (i < 0 || l[i].de !== s.usuario_id) throw new Falla("Sólo puedes quitar tus stickers.", 403);
    l.splice(i, 1);
    B.x("UPDATE mensajes SET stickers=?, actualizado=? WHERE id=?", l.length ? JSON.stringify(l) : null, B.reloj(), m.id);
    B.chatCambio();
    return h.responder(200, { mensaje: mensaje(h, m.id, s.usuario_id) });
  }),

  ruta("DELETE", "/api/chat/([0-9]{1,12})", "sesion", (h, s, mid) => {
    const B = h.B, m = mensajeDe(B, s, +mid);
    if (m.de !== s.usuario_id) throw new Falla("Sólo puedes borrar tus mensajes.", 403);
    B.x("UPDATE mensajes SET borrado=1, texto='', gif=NULL, audio=NULL, stickers=NULL, actualizado=? WHERE id=?", B.reloj(), m.id);
    B.chatCambio();
    if (!m.espacio && !mirando(B, m.para)) B.avisar(m.para, { t: `${B.nombreCorto(s.usuario_id)} 💌`, b: "Eliminó un mensajito", tag: "chat", u: "#chat" });
    return h.responder(200, { ok: true, mensaje: mensaje(h, m.id, s.usuario_id) });
  }),

  ruta("POST", "/api/chat/vistos", "sesion", (h, s) => {
    const tt = h.B.reloj();
    const n = h.B.x("UPDATE mensajes SET visto=?, actualizado=? WHERE para=? AND visto IS NULL", tt, tt, s.usuario_id);
    if (n) h.B.chatCambio();
    return h.responder(200, { vistos: n });
  }),

  ruta("POST", "/api/chat/trazos", "sesion", async (h, s) => {
    const B = h.B, uid = s.usuario_id, p = parChat(B, s), d = await h.cuerpoJson();
    let ancla, ancho;
    try { ancla = entero(d.ancla || 0); ancho = Math.max(1, Math.min(40, real(d.a || 4))); } catch (e) { throw new Falla("Trazo no válido.", 400); }
    const color = String(d.c || "#d8397a");
    if (!COLOR_OK.test(color)) throw new Falla("Color no válido.", 400);
    if (ancla) mensajeDe(B, s, ancla);
    if (B.n("SELECT COUNT(*) n FROM trazos WHERE de=? AND creado>?", uid, ahora() - 10) >= 60) throw new Falla("Más despacito: muchos trazos seguidos.", 429);
    const tt = B.reloj();
    const tid = B.x("INSERT INTO trazos(de, para, ancla, color, ancho, puntos, fin, creado, actualizado) VALUES(?,?,?,?,?,?,?,?,?)",
      uid, p, ancla, color, redondear(ancho, 1), JSON.stringify(puntos(d.p || [], TRAZO_MAX_PUNTOS, false)), d.fin ? 1 : 0, tt, tt);
    B.chatCambio();
    return h.responder(200, { trazo: filaTrazo(B.uno("SELECT * FROM trazos WHERE id=?", tid), uid) });
  }),

  ruta("POST", "/api/chat/trazos/([0-9]{1,12})", "sesion", async (h, s, tid) => {
    const B = h.B, uid = s.usuario_id;
    const t = B.uno("SELECT * FROM trazos WHERE id=? AND de=? AND borrado=0", +tid, uid);
    if (!t) throw new Falla("Ese trazo ya no está.", 404);
    const d = await h.cuerpoJson();
    const pts = [...(jsonDe(t.puntos, []) || []), ...puntos(d.p || [], TRAZO_MAX_PUNTOS, false)].slice(0, TRAZO_MAX_PUNTOS);
    B.x("UPDATE trazos SET puntos=?, fin=?, actualizado=? WHERE id=?", JSON.stringify(pts), d.fin || t.fin ? 1 : 0, B.reloj(), t.id);
    B.chatCambio();
    return h.responder(200, { ok: true, n: pts.length });
  }),

  ruta("DELETE", "/api/chat/trazos/([0-9]{1,12})", "sesion", (h, s, tid) => {
    const n = h.B.x("UPDATE trazos SET borrado=1, puntos='[]', actualizado=? WHERE id=? AND de=? AND borrado=0", h.B.reloj(), +tid, s.usuario_id);
    if (!n) throw new Falla("Ese trazo ya no está.", 404);
    h.B.chatCambio();
    return h.responder(200, { ok: true });
  }),

  ruta("DELETE", "/api/chat/trazos", "sesion", (h, s) => {
    const n = h.B.x("UPDATE trazos SET borrado=1, puntos='[]', actualizado=? WHERE de=? AND borrado=0", h.B.reloj(), s.usuario_id);
    h.B.chatCambio();
    return h.responder(200, { borrados: n });
  }),

  // — Dibujar Juntos —
  ruta("GET", "/api/dibujo", "sesion", (h, s) => {
    const B = h.B, [a, b] = parejaDibujo(B, s);
    let l = B.q("SELECT * FROM lienzos WHERE a=? AND b=? AND borrado=0 ORDER BY actualizado DESC", a, b);
    if (!l.length) {
      const tt = B.reloj();
      B.x("INSERT INTO lienzos(a, b, nombre, fondo, creado, actualizado) VALUES(?,?,?,?,?,?)", a, b, "Nuestra primera hoja", "papel", tt, tt);
      l = B.q("SELECT * FROM lienzos WHERE a=? AND b=? AND borrado=0 ORDER BY actualizado DESC", a, b);
    }
    const n = {};
    for (const x of l) n[x.id] = B.n("SELECT COUNT(*) n FROM dibujos WHERE lienzo=? AND borrado=0", x.id);
    return h.responder(200, { lienzos: l.map((x) => filaLienzo(x, n[x.id] || 0)), pinceles: PINCELES, fondos: FONDOS });
  }),

  ruta("POST", "/api/dibujo", "sesion", async (h, s) => {
    const B = h.B, [a, b] = parejaDibujo(B, s);
    if (B.n("SELECT COUNT(*) n FROM lienzos WHERE a=? AND b=? AND borrado=0", a, b) >= LIENZOS_MAX) throw new Falla(`Ya tienen ${LIENZOS_MAX} hojas: borren alguna para hacer otra.`, 409);
    const [nombre, fondo] = datosLienzo(await h.cuerpoJson()), tt = B.reloj();
    const lid = B.x("INSERT INTO lienzos(a, b, nombre, fondo, creado, actualizado) VALUES(?,?,?,?,?,?)", a, b, nombre || "Hoja nueva", fondo || "papel", tt, tt);
    B.dibujoCambio();
    return h.responder(200, { lienzo: filaLienzo(B.uno("SELECT * FROM lienzos WHERE id=?", lid), 0) });
  }),

  ruta("PUT", "/api/dibujo/([0-9]{1,12})", "sesion", async (h, s, lid) => {
    const B = h.B, l = lienzoDe(B, s, lid), [nombre, fondo] = datosLienzo(await h.cuerpoJson());
    B.x("UPDATE lienzos SET nombre=?, fondo=?, actualizado=? WHERE id=?", nombre || l.nombre, fondo || l.fondo, B.reloj(), l.id);
    B.dibujoCambio();
    return h.responder(200, { lienzo: filaLienzo(B.uno("SELECT * FROM lienzos WHERE id=?", l.id)) });
  }),

  ruta("DELETE", "/api/dibujo/([0-9]{1,12})", "sesion", (h, s, lid) => {
    const B = h.B, l = lienzoDe(B, s, lid), tt = B.reloj();
    B.x("UPDATE lienzos SET borrado=1, actualizado=? WHERE id=?", tt, l.id);
    B.x("UPDATE dibujos SET borrado=1, puntos='[]', actualizado=? WHERE lienzo=?", tt, l.id);
    B.dibujoCambio();
    return h.responder(200, { ok: true });
  }),

  ruta("GET", "/api/dibujo/([0-9]{1,12})/trazos", "sesion", async (h, s, lid) => {
    const B = h.B, uid = s.usuario_id, l = lienzoDe(B, s, lid), q = h.params;
    let desde, espera;
    try { desde = real(q.desde || 0); espera = Math.max(0, Math.min(25, real(q.espera || 0))); } catch (e) { throw new Falla("Parámetros no válidos.", 400); }
    const fin = Date.now() + espera * 1000;
    let filas, lien, t0;
    for (;;) {
      const v0 = B.v.dibujo;
      t0 = B.reloj(false);
      filas = desde ? B.q("SELECT * FROM dibujos WHERE lienzo=? AND actualizado>? ORDER BY id", l.id, desde) : B.q("SELECT * FROM dibujos WHERE lienzo=? AND borrado=0 ORDER BY id", l.id);
      lien = B.uno("SELECT * FROM lienzos WHERE id=?", l.id);
      const falta = fin - Date.now();
      if (filas.length || !desde || falta <= 0 || lien.borrado || (lien.actualizado || 0) > desde) break;
      if (B.v.dibujo === v0) await B.esperar("dibujo", falta);
    }
    return h.responder(200, { trazos: filas.map((t) => filaDibujo(t, uid)), lienzo: { ...filaLienzo(lien), borrado: !!lien.borrado }, ahora: t0 });
  }),

  ruta("POST", "/api/dibujo/([0-9]{1,12})/trazos", "sesion", async (h, s, lid) => {
    const B = h.B, uid = s.usuario_id, l = lienzoDe(B, s, lid), d = await h.cuerpoJson();
    const pincel = String(d.pincel || "lapiz");
    if (!PINCELES.includes(pincel)) throw new Falla("Pincel no válido.", 400);
    const color = String(d.c || "#d8397a");
    if (!COLOR_OK.test(color)) throw new Falla("Color no válido.", 400);
    let ancho;
    try { ancho = Math.max(1, Math.min(80, real(d.a || 6))); } catch (e) { throw new Falla("Trazo no válido.", 400); }
    if (B.n("SELECT COUNT(*) n FROM dibujos WHERE de=? AND creado>?", uid, ahora() - 10) >= 80) throw new Falla("Más despacito: muchos trazos seguidos.", 429);
    const tt = B.reloj();
    const tid = B.x("INSERT INTO dibujos(lienzo, de, pincel, color, ancho, puntos, fin, creado, actualizado) VALUES(?,?,?,?,?,?,?,?,?)",
      l.id, uid, pincel, color, redondear(ancho, 1), JSON.stringify(puntos(d.p || [], DIBUJO_MAX_PUNTOS, true)), d.fin ? 1 : 0, tt, tt);
    B.x("UPDATE lienzos SET actualizado=? WHERE id=?", B.reloj(), l.id);
    B.dibujoCambio();
    return h.responder(200, { trazo: filaDibujo(B.uno("SELECT * FROM dibujos WHERE id=?", tid), uid) });
  }),

  ruta("POST", "/api/dibujo/([0-9]{1,12})/trazos/([0-9]{1,12})", "sesion", async (h, s, lid, tid) => {
    const B = h.B, uid = s.usuario_id, l = lienzoDe(B, s, lid);
    const t = B.uno("SELECT * FROM dibujos WHERE id=? AND lienzo=? AND de=? AND borrado=0", +tid, l.id, uid);
    if (!t) throw new Falla("Ese trazo ya no está.", 404);
    const d = await h.cuerpoJson();
    const pts = [...(jsonDe(t.puntos, []) || []), ...puntos(d.p || [], DIBUJO_MAX_PUNTOS, true)].slice(0, DIBUJO_MAX_PUNTOS);
    B.x("UPDATE dibujos SET puntos=?, fin=?, actualizado=? WHERE id=?", JSON.stringify(pts), d.fin || t.fin ? 1 : 0, B.reloj(), t.id);
    B.dibujoCambio();
    return h.responder(200, { ok: true, n: pts.length });
  }),

  ruta("DELETE", "/api/dibujo/([0-9]{1,12})/trazos/([0-9]{1,12})", "sesion", (h, s, lid, tid) => {
    const B = h.B, l = lienzoDe(B, s, lid);
    const n = B.x("UPDATE dibujos SET borrado=1, puntos='[]', actualizado=? WHERE id=? AND lienzo=? AND de=? AND borrado=0", B.reloj(), +tid, l.id, s.usuario_id);
    if (!n) throw new Falla("Ese trazo ya no está.", 404);
    B.dibujoCambio();
    return h.responder(200, { ok: true });
  }),

  ruta("DELETE", "/api/dibujo/([0-9]{1,12})/trazos", "sesion", (h, s, lid) => {
    const B = h.B, l = lienzoDe(B, s, lid), tt = B.reloj();
    const n = h.params.solo === "mio"
      ? B.x("UPDATE dibujos SET borrado=1, puntos='[]', actualizado=? WHERE lienzo=? AND de=? AND borrado=0", tt, l.id, s.usuario_id)
      : B.x("UPDATE dibujos SET borrado=1, puntos='[]', actualizado=? WHERE lienzo=? AND borrado=0", tt, l.id);
    B.x("UPDATE lienzos SET actualizado=? WHERE id=?", B.reloj(), l.id);
    B.dibujoCambio();
    return h.responder(200, { borrados: n });
  }),
];

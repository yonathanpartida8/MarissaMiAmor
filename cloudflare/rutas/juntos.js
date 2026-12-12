/** Mesecitos, mensajitos rápidos, Cositas Juntitos, la ubicación y sus lugares, y las notificaciones. */
import { Falla, ahora, iso, num, entero, redondear, jsonDe, leerFecha, hoyUtc, diasEntre, masDias, textoFecha, cmpFecha } from "../util.js";
import { ruta, par, MEDIA_OK, filaToque } from "./comun.js";
import { llaveOk, vapidPublica } from "../cripto.js";
import { deb64u } from "../util.js";

// — Fechas de novios —
function mesMas(f, n) {
  const y = f.y + Math.floor((f.m - 1 + n) / 12), m = ((f.m - 1 + n) % 12) + 1;
  const ultimo = [31, (y % 4 === 0 && y % 100) || y % 400 === 0 ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];
  return { y, m, d: Math.min(f.d, ultimo) };
}
function mesesCumplidos(novios, hoy) {
  const ini = leerFecha(novios);
  if (!ini) return [0, null];
  let n = 0;
  while (n < 1200 && cmpFecha(mesMas(ini, n + 1), hoy) <= 0) n++;
  return [n, mesMas(ini, n + 1)];
}
function hoyDe(h) {
  const srv = leerFecha(hoyUtc()), d = leerFecha(h.params.hoy || "");
  return d && Math.abs(diasEntre(srv, d)) <= 1 ? d : srv;
}
const diaDe = (v) => { const srv = leerFecha(hoyUtc()), x = leerFecha(String(v ?? "")); return textoFecha(x && Math.abs(diasEntre(srv, x)) <= 1 ? x : srv); };

const TEMAS_MES = ["rosa", "lila", "durazno", "menta", "noche"];
const PLANES_MAX = 15;

const filaMesecito = (m, uid) => ({ mes: m.mes, mio: m.autor === uid, titulo: m.titulo || "", texto: m.texto || "", fotos: jsonDe(m.fotos, []) || [],
  tema: m.tema || "rosa", creado: iso(m.creado), actualizado: iso(m.actualizado), visto: m.visto ? iso(m.visto) : "" });

function mesInfo(B, s, h) {
  const [a, b, otro] = par(B, s);
  const yo = B.uno("SELECT novios FROM usuarios WHERE id=?", s.usuario_id);
  const novios = (yo && yo.novios) || "";
  if (!novios) throw new Falla("Primero pon la fecha en que se hicieron novios (en tu perfil).", 409);
  const hoy = hoyDe(h), [n] = mesesCumplidos(novios, hoy);
  return { a, b, otro, novios, n, hoy };
}

function filaMesCosa(c, uid, novios, hoy) {
  const x = { id: c.id, mes: c.mes, tipo: c.tipo, mio: c.autor === uid, creado: iso(c.creado), actualizado: iso(c.actualizado) };
  if (c.tipo === "capsula") {
    const ini = leerFecha(novios), abre = ini ? mesMas(ini, c.mes) : null;
    x.abre = abre ? textoFecha(abre) : "";
    x.abierta = !!(abre && cmpFecha(hoy, abre) >= 0);
    // Sellada: tu amorcito sabe que existe, pero no lo que dice (ni el servidor se lo manda).
    x.texto = x.mio || x.abierta ? c.texto || "" : "";
  } else if (c.tipo === "momento") Object.assign(x, { texto: c.texto || "", foto: c.foto || "", corazones: Math.trunc(c.valor || 0) });
  else Object.assign(x, { texto: c.texto || "", hecho: !!c.hecho });
  return x;
}
function mesCosas(B, a, b, uid, novios, hoy) {
  const out = { capsulas: [], momentos: [], planes: [] }, k = { capsula: "capsulas", momento: "momentos", plan: "planes" };
  for (const c of B.q("SELECT * FROM mes_cosas WHERE a=? AND b=? ORDER BY mes DESC, id", a, b)) if (k[c.tipo]) out[k[c.tipo]].push(filaMesCosa(c, uid, novios, hoy));
  return out;
}

// — Mensajitos rápidos del mapa —
const TOQUES = { besitos: ["te mandó besitos 😘", "Muak, muak, muak 💋"], teamo: ["te dijo «te amo» 💗", "Desde el mapa, con todo su corazón."],
  cuidate: ["te pide que te cuides 🫶", "Cuídate mucho, por favor."], propio: ["te mandó un mensajito 💌", ""] };

// — Cositas Juntitos — tipo: [avisa a tu amorcito, lleva nota, compartida de entrada]
const COSITAS = {
  extrano: [true, false, true], teamo: [true, false, true],
  caca: [false, false, false], pis: [false, false, false], agua: [false, false, false], palabrotas: [false, false, false],
  chismes: [false, true, false], enojos: [false, true, false], colapsos: [false, true, false], ducha: [false, false, false],
};

function resumenCositas(B, uid, hoy) {
  const ajustes = Object.fromEntries(B.q("SELECT tipo, compartir FROM cositas_ajustes WHERE usuario_id=?", uid).map((r) => [r.tipo, !!r.compartir]));
  const out = {};
  for (const [t, [, , comp0]] of Object.entries(COSITAS)) {
    out[t] = {
      total: B.n("SELECT COALESCE(SUM(COALESCE(cuantos, 1)), 0) n FROM cositas WHERE usuario_id=? AND tipo=?", uid, t),
      hoy: B.n("SELECT COALESCE(SUM(COALESCE(cuantos, 1)), 0) n FROM cositas WHERE usuario_id=? AND tipo=? AND dia=?", uid, t, hoy),
      compartir: t in ajustes ? ajustes[t] : comp0,
    };
  }
  const e = B.uno("SELECT MAX(nivel) m FROM cositas WHERE usuario_id=? AND tipo='enojos' AND dia=?", uid, hoy);
  out.enojos.nivel = (e && e.m) || 0;
  const dias = new Set(B.q("SELECT DISTINCT dia FROM cositas WHERE usuario_id=? AND tipo='ducha'", uid).map((r) => r.dia));
  let d = leerFecha(hoy), racha = 0;
  if (!dias.has(textoFecha(d))) d = masDias(d, -1);
  while (dias.has(textoFecha(d))) { racha++; d = masDias(d, -1); }
  out.ducha.racha = racha;
  return out;
}
const filaCosita = (c, uid) => ({ id: c.id, tipo: c.tipo, nota: c.nota || "", compartida: !!c.compartida, dia: c.dia, creado: iso(c.creado), mia: c.usuario_id === uid, nivel: c.nivel || 0 });

// — Ubicación y lugares —
const LUGARES_MAX = 20, CLASES_LUGAR = ["lugar", "aviso", "segura"], MODOS = ["quieto", "caminando", "bici", "auto"], AVISAR_LUGAR = ["yo", "pareja", "ambos"];
const rad = (x) => (x * Math.PI) / 180;
function metros(a1, o1, a2, o2) {
  const x = Math.sin(rad(a2 - a1) / 2) ** 2 + Math.cos(rad(a1)) * Math.cos(rad(a2)) * Math.sin(rad(o2 - o1) / 2) ** 2;
  return 6371000 * 2 * Math.asin(Math.min(1, Math.sqrt(x)));
}
const filaUbicacion = (u) => (u ? { lat: u.lat, lng: u.lng, prec: u.prec, t: iso(u.t), desde: iso(u.desde), vel: u.vel, modo: u.modo || "quieto", modo_t: u.modo_t ? iso(u.modo_t) : null } : null);
function zonaDe(l) { const z = jsonDe(l.zona); return Array.isArray(z) && z.length >= 3 ? z : null; }
function dentro(l, lat, lng, margen = 0) {
  const z = zonaDe(l);
  if (!z) return metros(l.lat, l.lng, lat, lng) <= l.radio + margen;
  let adentro = false;
  for (let i = 0; i < z.length; i++) {
    const [a1, o1] = z[i], [a2, o2] = z[(i - 1 + z.length) % z.length];
    if ((a1 > lat) !== (a2 > lat) && lng < ((o2 - o1) * (lat - a1)) / ((a2 - a1) || 1e-12) + o1) adentro = !adentro;
  }
  if (adentro || margen <= 0) return adentro;
  const ky = 111320, kx = 111320 * Math.cos(rad(lat));
  let mejor = Infinity;
  for (let i = 0; i < z.length; i++) {
    const [a1, o1] = z[i], [a2, o2] = z[(i - 1 + z.length) % z.length];
    const x1 = (o1 - lng) * kx, y1 = (a1 - lat) * ky, x2 = (o2 - lng) * kx, y2 = (a2 - lat) * ky, dx = x2 - x1, dy = y2 - y1;
    const t = Math.max(0, Math.min(1, -(x1 * dx + y1 * dy) / ((dx * dx + dy * dy) || 1e-12)));
    mejor = Math.min(mejor, Math.hypot(x1 + t * dx, y1 + t * dy));
  }
  return mejor <= margen;
}
const filaLugar = (l, uid) => ({ id: l.id, nombre: l.nombre, lat: l.lat, lng: l.lng, radio: l.radio, avisar: l.avisar, alertas: !!l.alertas, mio: l.autor === uid,
  zona: zonaDe(l), clase: l.clase || "lugar", emoji: l.emoji || "" });

function revisarLugares(B, uid, a, b, otro, lat, lng, prec) {
  for (const l of B.q("SELECT * FROM lugares WHERE a=? AND b=?", a, b)) {
    const est = B.uno("SELECT dentro FROM lugares_estado WHERE lugar_id=? AND usuario_id=?", l.id, uid);
    const antes = est ? !!est.dentro : null;
    const ahoraDentro = dentro(l, lat, lng, antes ? Math.max(8, Math.min(prec || 0, 150)) : 0);
    B.x("INSERT INTO lugares_estado(lugar_id, usuario_id, dentro, t) VALUES(?,?,?,?) ON CONFLICT(lugar_id, usuario_id) DO UPDATE SET dentro=excluded.dentro, t=excluded.t", l.id, uid, ahoraDentro ? 1 : 0, ahora());
    if (antes === null || antes === ahoraDentro) continue;
    B.x("INSERT INTO lugares_eventos(lugar_id, usuario_id, tipo, t) VALUES(?,?,?,?)", l.id, uid, ahoraDentro ? "entro" : "salio", ahora());
    const clase = l.clase || "lugar";
    if (!l.alertas || (clase === "aviso" && !ahoraDentro) || (clase === "segura" && ahoraDentro)) continue;
    const quien = B.nombreCorto(uid);
    const para = { yo: [uid], pareja: [otro], ambos: [uid, otro] }[l.avisar] || [otro];
    for (const p of para) {
      const sujeto = p === uid && ahoraDentro ? "Llegaste" : p === uid ? "Saliste" : ahoraDentro ? `${quien} llegó` : `${quien} salió`;
      const cuerpo = clase === "aviso" ? "Es una zona de advertencia." : clase === "segura" ? "Salió de su zona segura." : "Según la ubicación que comparte en Cositas Juntitos.";
      B.avisar(p, { t: `${sujeto} ${ahoraDentro ? "a" : "de"} «${l.nombre}»`, b: cuerpo, tag: `lugar${l.id}`, u: "#cositas-mapa" });
    }
  }
}

function datosLugar(d, parcial = false) {
  const out = {};
  if (!parcial || "nombre" in d) {
    const nombre = String(d.nombre || "").trim().slice(0, 40);
    if (!nombre) throw new Falla("Ponle un nombre al lugar.", 400);
    out.nombre = nombre;
  }
  if (!parcial || "lat" in d) { out.lat = num(d.lat, -90, 90, "La latitud"); out.lng = num(d.lng, -180, 180, "La longitud"); }
  if (!parcial || "radio" in d) out.radio = num(d.radio || 150, 10, 5000, "El radio");
  if ("zona" in d) {
    let z = d.zona;
    if (z === null) out.zona = null;
    else {
      if (!Array.isArray(z) || z.length < 3 || z.length > 300) throw new Falla("La zona no es válida.", 400);
      z = z.filter((p) => Array.isArray(p) && p.length === 2).map((p) => [redondear(num(p[0], -90, 90, "La zona"), 6), redondear(num(p[1], -180, 180, "La zona"), 6)]);
      if (z.length < 3) throw new Falla("La zona no es válida.", 400);
      const clat = z.reduce((s, p) => s + p[0], 0) / z.length, clng = z.reduce((s, p) => s + p[1], 0) / z.length;
      Object.assign(out, { zona: JSON.stringify(z), lat: clat, lng: clng, radio: Math.max(10, Math.min(50000, Math.max(...z.map((p) => metros(clat, clng, p[0], p[1]))))) });
    }
  }
  if (!parcial || "clase" in d) out.clase = CLASES_LUGAR.includes(d.clase) ? d.clase : "lugar";
  if (!parcial || "emoji" in d) out.emoji = [...String(d.emoji || "")].slice(0, 8).join("");
  if (!parcial || "avisar" in d) out.avisar = AVISAR_LUGAR.includes(d.avisar) ? d.avisar : "pareja";
  if (!parcial || "alertas" in d) out.alertas = (d.alertas === undefined ? true : !!d.alertas) ? 1 : 0;
  return out;
}

const PUSH_HOSTS = /^(fcm\.googleapis\.com|android\.googleapis\.com|(updates\.)?push\.services\.mozilla\.com|([a-z0-9-]+\.)*push\.apple\.com|[a-z0-9-]+\.notify\.windows\.com)$/;
function endpointOk(u) {
  try { const p = new URL(u); return p.protocol === "https:" && u.length < 1200 && PUSH_HOSTS.test(p.hostname); } catch (e) { return false; }
}

const avisosCositas = new Map();
const modoAviso = new Map();

export default [
  // — Mesecitos —
  ruta("GET", "/api/mesecitos", "sesion", (h, s) => {
    const B = h.B, [a, b] = par(B, s);
    const yo = B.uno("SELECT novios FROM usuarios WHERE id=?", s.usuario_id), novios = (yo && yo.novios) || "", hoy = hoyDe(h);
    const [n, sig] = mesesCumplidos(novios, hoy);
    return h.responder(200, { novios, meses: n, siguiente: sig ? textoFecha(sig) : "",
      paginas: B.q("SELECT * FROM mesecitos WHERE a=? AND b=? ORDER BY mes DESC", a, b).map((m) => filaMesecito(m, s.usuario_id)),
      ...(novios ? mesCosas(B, a, b, s.usuario_id, novios, hoy) : { capsulas: [], momentos: [], planes: [] }) });
  }),

  ruta("PUT", "/api/mesecitos/([0-9]{1,4})", "sesion", async (h, s, mesT) => {
    const B = h.B, [a, b, otro] = par(B, s), mes = +mesT;
    const yo = B.uno("SELECT novios FROM usuarios WHERE id=?", s.usuario_id);
    const [n] = mesesCumplidos(yo ? yo.novios : "", hoyDe(h));
    if (!yo || !yo.novios) throw new Falla("Primero pon la fecha en que se hicieron novios (en tu perfil).", 409);
    if (mes < 1 || mes > n) throw new Falla("Ese mes todavía no se cumple.", 409);
    const d = await h.cuerpoJson();
    const titulo = String(d.titulo || `Nuestro mes ${mes}`).trim().slice(0, 80), texto = String(d.texto || "").trim().slice(0, 4000);
    const tema = TEMAS_MES.includes(d.tema) ? d.tema : "rosa";
    const fotos = (Array.isArray(d.fotos) ? d.fotos : []).map(String).filter((u) => MEDIA_OK.test(u) && !u.endsWith(".wav")).slice(0, 6);
    const ya = B.uno("SELECT * FROM mesecitos WHERE a=? AND b=? AND mes=?", a, b, mes);
    if (ya && ya.autor !== s.usuario_id) throw new Falla("Tu amorcito ya hizo la página de este mes: ábrela para verla.", 409);
    if (ya) B.x("UPDATE mesecitos SET titulo=?, texto=?, fotos=?, tema=?, actualizado=? WHERE id=?", titulo, texto, JSON.stringify(fotos), tema, ahora(), ya.id);
    else {
      B.x("INSERT INTO mesecitos(a, b, mes, autor, titulo, texto, fotos, tema, creado, actualizado) VALUES(?,?,?,?,?,?,?,?,?,?)", a, b, mes, s.usuario_id, titulo, texto, JSON.stringify(fotos), tema, ahora(), ahora());
      B.avisar(otro, { t: `${B.nombreCorto(s.usuario_id)} te preparó una sorpresa 💗`, b: `La página de su mes ${mes}: «${titulo}»`, tag: "mesecito", u: "#cositas" });
    }
    return h.responder(200, { pagina: filaMesecito(B.uno("SELECT * FROM mesecitos WHERE a=? AND b=? AND mes=?", a, b, mes), s.usuario_id) });
  }),

  ruta("DELETE", "/api/mesecitos/([0-9]{1,4})", "sesion", (h, s, mes) => {
    const B = h.B, [a, b] = par(B, s), m = B.uno("SELECT * FROM mesecitos WHERE a=? AND b=? AND mes=?", a, b, +mes);
    if (!m) throw new Falla("No existe.", 404);
    if (m.autor !== s.usuario_id) throw new Falla("Sólo quien la hizo puede borrarla.", 403);
    B.x("DELETE FROM mesecitos WHERE id=?", m.id);
    return h.responder(200, { ok: true });
  }),

  ruta("POST", "/api/mesecitos/([0-9]{1,4})/visto", "sesion", (h, s, mes) => {
    const [a, b] = par(h.B, s);
    h.B.x("UPDATE mesecitos SET visto=? WHERE a=? AND b=? AND mes=? AND autor<>? AND visto IS NULL", ahora(), a, b, +mes, s.usuario_id);
    return h.responder(200, { ok: true });
  }),

  ruta("PUT", "/api/mesecitos/([0-9]{1,4})/capsula", "sesion", async (h, s, mesT) => {
    const B = h.B, m = mesInfo(B, s, h), mes = +mesT, uid = s.usuario_id;
    if (mes <= m.n || mes > m.n + 12) throw new Falla("La cápsula es para un mes que todavía no llega (hasta un año).", 409);
    const texto = String((await h.cuerpoJson()).texto || "").trim().slice(0, 2000);
    if (!texto) throw new Falla("Escribe algo para guardarlo en la cápsula.", 400);
    const ya = B.uno("SELECT id FROM mes_cosas WHERE a=? AND b=? AND mes=? AND tipo='capsula' AND autor=?", m.a, m.b, mes, uid);
    if (ya) B.x("UPDATE mes_cosas SET texto=?, actualizado=? WHERE id=?", texto, ahora(), ya.id);
    else {
      B.x("INSERT INTO mes_cosas(a, b, mes, tipo, autor, texto, creado, actualizado) VALUES(?,?,?,?,?,?,?,?)", m.a, m.b, mes, "capsula", uid, texto, ahora(), ahora());
      const abre = mesMas(leerFecha(m.novios), mes);
      B.avisar(m.otro, { t: `${B.nombreCorto(uid)} guardó una cápsula del tiempo 💌`, b: `Se abre el día de su mes ${mes} (${abre.d}/${abre.m}/${abre.y}). ¡Nada de espiar!`, tag: "capsula", u: "#cositas" });
    }
    return h.responder(200, mesCosas(B, m.a, m.b, uid, m.novios, m.hoy));
  }),

  ruta("DELETE", "/api/mesecitos/([0-9]{1,4})/capsula", "sesion", (h, s, mes) => {
    const B = h.B, m = mesInfo(B, s, h);
    B.x("DELETE FROM mes_cosas WHERE a=? AND b=? AND mes=? AND tipo='capsula' AND autor=?", m.a, m.b, +mes, s.usuario_id);
    return h.responder(200, mesCosas(B, m.a, m.b, s.usuario_id, m.novios, m.hoy));
  }),

  ruta("PUT", "/api/mesecitos/([0-9]{1,4})/momento", "sesion", async (h, s, mesT) => {
    const B = h.B, m = mesInfo(B, s, h), mes = +mesT, uid = s.usuario_id;
    if (mes < 1 || mes > m.n + 1) throw new Falla("Ese mes todavía no empieza.", 409);
    const d = await h.cuerpoJson(), texto = String(d.texto || "").trim().slice(0, 280);
    if (!texto) throw new Falla("Cuéntalo en unas palabritas.", 400);
    let corazones = parseInt(d.corazones || 5, 10);
    corazones = Number.isFinite(corazones) ? Math.max(1, Math.min(5, corazones)) : 5;
    let foto = String(d.foto || "");
    if (foto && (!MEDIA_OK.test(foto) || foto.endsWith(".wav"))) foto = "";
    const ya = B.uno("SELECT id FROM mes_cosas WHERE a=? AND b=? AND mes=? AND tipo='momento' AND autor=?", m.a, m.b, mes, uid);
    if (ya) B.x("UPDATE mes_cosas SET texto=?, foto=?, valor=?, actualizado=? WHERE id=?", texto, foto, corazones, ahora(), ya.id);
    else {
      B.x("INSERT INTO mes_cosas(a, b, mes, tipo, autor, texto, foto, valor, creado, actualizado) VALUES(?,?,?,?,?,?,?,?,?,?)", m.a, m.b, mes, "momento", uid, texto, foto, corazones, ahora(), ahora());
      B.avisar(m.otro, { t: `${B.nombreCorto(uid)} eligió su momento favorito del mes ${mes} ✨`, b: "Ábrelo en Mesecitos y elige el tuyo.", tag: "momento", u: "#cositas" });
    }
    return h.responder(200, mesCosas(B, m.a, m.b, uid, m.novios, m.hoy));
  }),

  ruta("POST", "/api/mesecitos/([0-9]{1,4})/plan", "sesion", async (h, s, mesT) => {
    const B = h.B, m = mesInfo(B, s, h), mes = +mesT, uid = s.usuario_id;
    if (mes <= m.n || mes > m.n + 12) throw new Falla("Los planes son para un mes que todavía no llega.", 409);
    const texto = String((await h.cuerpoJson()).texto || "").replace(/\s+/g, " ").trim().slice(0, 90);
    if (!texto) throw new Falla("Escribe el plan.", 400);
    if (B.n("SELECT COUNT(*) n FROM mes_cosas WHERE a=? AND b=? AND mes=? AND tipo='plan'", m.a, m.b, mes) >= PLANES_MAX) throw new Falla(`Ya tienen ${PLANES_MAX} planes para ese mes: palomeen o quiten alguno.`, 409);
    B.x("INSERT INTO mes_cosas(a, b, mes, tipo, autor, texto, hecho, creado, actualizado) VALUES(?,?,?,?,?,?,0,?,?)", m.a, m.b, mes, "plan", uid, texto, ahora(), ahora());
    if (ahora() - (avisosCositas.get(uid + ":plan") || 0) > 60) {
      avisosCositas.set(uid + ":plan", ahora());
      B.avisar(m.otro, { t: `${B.nombreCorto(uid)} añadió un plan para su mes ${mes} 🗓️`, b: texto, tag: "plan", u: "#cositas" });
    }
    return h.responder(200, mesCosas(B, m.a, m.b, uid, m.novios, m.hoy));
  }),

  ruta("PUT", "/api/mesecitos/plan/([0-9]{1,12})", "sesion", async (h, s, pid) => {
    const B = h.B, m = mesInfo(B, s, h), d = await h.cuerpoJson();
    const p = B.uno("SELECT * FROM mes_cosas WHERE id=? AND a=? AND b=? AND tipo='plan'", +pid, m.a, m.b);
    if (!p) throw new Falla("Ese plan ya no existe.", 404);
    if ("hecho" in d) B.x("UPDATE mes_cosas SET hecho=?, actualizado=? WHERE id=?", d.hecho ? 1 : 0, ahora(), p.id);
    return h.responder(200, mesCosas(B, m.a, m.b, s.usuario_id, m.novios, m.hoy));
  }),

  ruta("DELETE", "/api/mesecitos/plan/([0-9]{1,12})", "sesion", (h, s, pid) => {
    const B = h.B, m = mesInfo(B, s, h);
    B.x("DELETE FROM mes_cosas WHERE id=? AND a=? AND b=? AND tipo='plan'", +pid, m.a, m.b);
    return h.responder(200, mesCosas(B, m.a, m.b, s.usuario_id, m.novios, m.hoy));
  }),

  // — Mensajitos rápidos —
  ruta("POST", "/api/toques", "sesion", async (h, s) => {
    const B = h.B, [, , otro] = par(B, s), d = await h.cuerpoJson(), tipo = d.tipo;
    if (!Object.hasOwn(TOQUES, String(tipo))) throw new Falla("Ese mensajito no existe.", 400);
    let texto = "";
    if (tipo === "propio") {
      texto = String(d.texto || "").replace(/[\x00-\x08\x0b-\x1f\x7f]/g, "").trim().slice(0, 140);
      if (!texto) throw new Falla("Escribe tu mensajito.", 400);
    }
    const uid = s.usuario_id;
    B.ritmo("toques:" + uid, 20, 60, "Más despacito 🙈 (muchos mensajitos seguidos)");
    const tid = B.x("INSERT INTO toques(de, para, tipo, texto, t) VALUES(?,?,?,?,?)", uid, otro, tipo, texto, ahora());
    B.x("DELETE FROM toques WHERE (de=? AND para=?) AND id NOT IN (SELECT id FROM toques WHERE de=? AND para=? ORDER BY id DESC LIMIT 200)", uid, otro, uid, otro);
    const [titulo, cuerpo] = TOQUES[tipo];
    B.chatCambio();
    B.avisar(otro, { t: `${B.nombreCorto(uid)} ${titulo}`, b: texto || cuerpo, tag: "toque-" + tipo, u: "#cositas-mapa" });
    return h.responder(200, { toque: filaToque(B.uno("SELECT * FROM toques WHERE id=?", tid), uid) });
  }),

  ruta("GET", "/api/toques", "sesion", (h, s) => {
    const B = h.B, [, , otro] = par(B, s), uid = s.usuario_id;
    return h.responder(200, { toques: B.q("SELECT * FROM toques WHERE (de=? AND para=?) OR (de=? AND para=?) ORDER BY id DESC LIMIT 30", uid, otro, otro, uid).map((t) => filaToque(t, uid)) });
  }),

  ruta("POST", "/api/toques/visto", "sesion", async (h, s) => {
    let hasta = parseInt((await h.cuerpoJson()).hasta || 0, 10);
    if (!Number.isFinite(hasta)) hasta = 0;
    h.B.x("UPDATE toques SET visto=? WHERE para=? AND id<=? AND visto IS NULL", ahora(), s.usuario_id, hasta);
    return h.responder(200, { ok: true });
  }),

  // — Cositas Juntitos —
  ruta("GET", "/api/cositas", "sesion", (h, s) => {
    const B = h.B, [, , otro] = par(B, s), hoy = diaDe(h.params.hoy), uid = s.usuario_id;
    return h.responder(200, { hoy, mias: resumenCositas(B, uid, hoy), pareja: resumenCositas(B, otro, hoy),
      notas: B.q("SELECT * FROM cositas WHERE usuario_id=? AND tipo IN ('chismes','enojos','colapsos') ORDER BY id DESC LIMIT 60", uid).map((c) => filaCosita(c, uid)),
      de_pareja: B.q("SELECT * FROM cositas WHERE usuario_id=? AND compartida=1 AND tipo IN ('chismes','enojos','colapsos') ORDER BY id DESC LIMIT 30", otro).map((c) => filaCosita(c, uid)) });
  }),

  ruta("POST", "/api/cositas", "sesion", async (h, s) => {
    const B = h.B, [, , otro] = par(B, s), d = await h.cuerpoJson(), tipo = d.tipo;
    if (!Object.hasOwn(COSITAS, String(tipo))) throw new Falla("Esa cosita no existe.", 400);
    const [avisa, conNota, comp0] = COSITAS[tipo], uid = s.usuario_id;
    B.ritmo("cositas:" + uid, 60, 60, "Más despacito 🙈");
    const dia = diaDe(d.dia), nota = conNota ? String(d.nota || "").trim().slice(0, 600) : "";
    const aj = B.uno("SELECT compartir FROM cositas_ajustes WHERE usuario_id=? AND tipo=?", uid, tipo);
    const compartida = conNota && "compartida" in d ? !!d.compartida : aj ? !!aj.compartir : comp0;
    if (tipo === "ducha") {
      const ya = B.uno("SELECT id FROM cositas WHERE usuario_id=? AND tipo='ducha' AND dia=?", uid, dia);
      if (ya) B.x("DELETE FROM cositas WHERE id=?", ya.id);
      else B.x("INSERT INTO cositas(usuario_id, tipo, nota, compartida, dia, creado) VALUES(?,?,?,?,?,?)", uid, tipo, "", compartida ? 1 : 0, dia, ahora());
      return h.responder(200, { resumen: resumenCositas(B, uid, dia) });
    }
    const n = avisa ? Math.trunc(num(d.n || 1, 1, 999, "La cantidad")) : 1;
    const nivel = tipo === "enojos" ? Math.trunc(num(d.nivel || 3, 1, 5, "El nivel")) : null;
    const cid = B.x("INSERT INTO cositas(usuario_id, tipo, nota, compartida, dia, creado, cuantos, nivel) VALUES(?,?,?,?,?,?,?,?)", uid, tipo, nota, compartida ? 1 : 0, dia, ahora(), n, nivel);
    if (avisa && (n > 1 || ahora() - (avisosCositas.get(uid + ":" + tipo) || 0) > 30)) {
      avisosCositas.set(uid + ":" + tipo, ahora());
      const quien = B.nombreCorto(uid), veces = n === 1 ? "" : ` ×${n}`;
      B.avisar(otro, { t: tipo === "extrano" ? `${quien} te extraña${veces}` : `${quien} te dijo «te amo»${veces}`,
        b: n === 1 ? (tipo === "extrano" ? "Ábrelo y mándale un abracito." : "Y te lo dice de corazón.") : tipo === "extrano" ? `Te extrañó ${n} veces de un jalón.` : `${n} «te amo» de un jalón, de corazón.`,
        tag: "cositas", u: "#cositas" });
    }
    return h.responder(200, { id: cid, resumen: resumenCositas(B, uid, dia) });
  }),

  ruta("PUT", "/api/cositas/ajustes", "sesion", async (h, s) => {
    const B = h.B;
    par(B, s);
    const d = await h.cuerpoJson(), tipo = d.tipo;
    if (!Object.hasOwn(COSITAS, String(tipo)) || COSITAS[tipo][1]) throw new Falla("Esa cosita no existe.", 400);
    const v = d.compartir ? 1 : 0;
    B.x("INSERT INTO cositas_ajustes(usuario_id, tipo, compartir) VALUES(?,?,?) ON CONFLICT(usuario_id, tipo) DO UPDATE SET compartir=excluded.compartir", s.usuario_id, tipo, v);
    B.x("UPDATE cositas SET compartida=? WHERE usuario_id=? AND tipo=?", v, s.usuario_id, tipo);
    return h.responder(200, { ok: true });
  }),

  ruta("DELETE", "/api/cositas/([0-9]{1,12})", "sesion", (h, s, cid) => {
    if (!h.B.x("DELETE FROM cositas WHERE id=? AND usuario_id=?", +cid, s.usuario_id)) throw new Falla("No existe.", 404);
    return h.responder(200, { ok: true });
  }),

  ruta("PUT", "/api/cositas/([0-9]{1,12})", "sesion", async (h, s, cid) => {
    const d = await h.cuerpoJson();
    if (!h.B.x("UPDATE cositas SET compartida=? WHERE id=? AND usuario_id=?", d.compartida ? 1 : 0, +cid, s.usuario_id)) throw new Falla("No existe.", 404);
    return h.responder(200, { ok: true });
  }),

  // — Ubicación compartida —
  ruta("GET", "/api/ubicacion", "sesion", (h, s) => {
    const B = h.B, [a, b, otro] = par(B, s), uid = s.usuario_id;
    const eventos = B.q("SELECT e.*, l.nombre FROM lugares_eventos e JOIN lugares l ON l.id=e.lugar_id WHERE l.a=? AND l.b=? ORDER BY e.id DESC LIMIT 20", a, b);
    return h.responder(200, {
      yo: filaUbicacion(B.uno("SELECT * FROM ubicaciones WHERE usuario_id=?", uid)),
      pareja: filaUbicacion(B.uno("SELECT * FROM ubicaciones WHERE usuario_id=?", otro)),
      lugares: B.q("SELECT * FROM lugares WHERE a=? AND b=? ORDER BY id", a, b).map((l) => filaLugar(l, uid)),
      eventos: eventos.map((e) => ({ lugar: e.nombre, tipo: e.tipo, mio: e.usuario_id === uid, t: iso(e.t) })),
    });
  }),

  ruta("PUT", "/api/ubicacion", "sesion", async (h, s) => {
    const B = h.B, [a, b, otro] = par(B, s), d = await h.cuerpoJson();
    const lat = num(d.lat, -90, 90, "La latitud"), lng = num(d.lng, -180, 180, "La longitud"), prec = num(d.prec || 0, 0, 100000, "La precisión");
    const uid = s.usuario_id, ya = B.uno("SELECT * FROM ubicaciones WHERE usuario_id=?", uid), t = ahora();
    let vel = d.vel !== undefined && d.vel !== null ? num(d.vel, 0, 120, "La velocidad") : null;
    if (vel === null && ya && ya.t && t - ya.t >= 5 && t - ya.t <= 900) vel = metros(ya.lat, ya.lng, lat, lng) / (t - ya.t);
    let modo = MODOS.includes(d.modo) ? d.modo : vel === null ? null : vel < 0.6 ? "quieto" : vel < 2.6 ? "caminando" : vel < 7 ? "bici" : "auto";
    modo = modo || (ya && ya.modo ? ya.modo : "quieto");
    const modoT = ya && ya.modo === modo && ya.modo_t ? ya.modo_t : t;
    let desde, clat, clng;
    if (ya && ya.clat !== null && metros(ya.clat, ya.clng, lat, lng) <= Math.max(80, Math.min(prec, 300))) [desde, clat, clng] = [ya.desde, ya.clat, ya.clng];
    else [desde, clat, clng] = [t, lat, lng];
    B.x("INSERT INTO ubicaciones(usuario_id, lat, lng, prec, t, desde, clat, clng, vel, modo, modo_t) VALUES(?,?,?,?,?,?,?,?,?,?,?) " +
      "ON CONFLICT(usuario_id) DO UPDATE SET lat=excluded.lat, lng=excluded.lng, prec=excluded.prec, t=excluded.t, desde=excluded.desde, clat=excluded.clat, clng=excluded.clng, " +
      "vel=excluded.vel, modo=excluded.modo, modo_t=excluded.modo_t", uid, lat, lng, prec, t, desde, clat, clng, vel, modo, modoT);
    revisarLugares(B, uid, a, b, otro, lat, lng, prec);
    const antesModo = (ya && ya.modo) || "quieto";
    if (modo !== antesModo && modo !== "quieto" && ahora() - (modoAviso.get(uid + ":" + modo) || -1e9) > 1200) {
      modoAviso.set(uid + ":" + modo, ahora());
      const frase = { caminando: "va caminando", bici: "va en bici o corriendo", auto: "va en auto" }[modo];
      B.avisar(otro, { t: `${B.nombreCorto(uid)} ${frase}`, b: "Míralo en el mapa de Cositas Juntitos.", tag: "modo", u: "#cositas-mapa" });
    }
    return h.responder(200, { yo: filaUbicacion(B.uno("SELECT * FROM ubicaciones WHERE usuario_id=?", uid)) });
  }),

  ruta("DELETE", "/api/ubicacion", "sesion", (h, s) => {
    h.B.x("DELETE FROM ubicaciones WHERE usuario_id=?", s.usuario_id);
    h.B.x("DELETE FROM lugares_estado WHERE usuario_id=?", s.usuario_id);
    return h.responder(200, { ok: true });
  }),

  ruta("POST", "/api/lugares", "sesion", async (h, s) => {
    const B = h.B, [a, b] = par(B, s);
    if (B.n("SELECT COUNT(*) n FROM lugares WHERE a=? AND b=?", a, b) >= LUGARES_MAX) throw new Falla(`Ya tienen ${LUGARES_MAX} lugares: borra alguno para añadir otro.`, 409);
    const x = datosLugar(await h.cuerpoJson());
    const lid = B.x("INSERT INTO lugares(a, b, autor, nombre, lat, lng, radio, avisar, alertas, creado, zona, clase, emoji) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)",
      a, b, s.usuario_id, x.nombre, x.lat, x.lng, x.radio, x.avisar, x.alertas, ahora(), x.zona ?? null, x.clase, x.emoji);
    return h.responder(200, { lugar: filaLugar(B.uno("SELECT * FROM lugares WHERE id=?", lid), s.usuario_id) });
  }),

  ruta("PUT", "/api/lugares/([0-9]{1,12})", "sesion", async (h, s, lid) => {
    const B = h.B, [a, b] = par(B, s), l = B.uno("SELECT * FROM lugares WHERE id=? AND a=? AND b=?", +lid, a, b);
    if (!l) throw new Falla("No existe.", 404);
    const x = datosLugar(await h.cuerpoJson(), true), k = Object.keys(x);
    if (k.length) B.x("UPDATE lugares SET " + k.map((c) => `${c}=?`).join(", ") + " WHERE id=?", ...k.map((c) => x[c]), l.id);
    if ("lat" in x || "radio" in x || "zona" in x) B.x("DELETE FROM lugares_estado WHERE lugar_id=?", l.id);
    return h.responder(200, { lugar: filaLugar(B.uno("SELECT * FROM lugares WHERE id=?", l.id), s.usuario_id) });
  }),

  ruta("DELETE", "/api/lugares/([0-9]{1,12})", "sesion", (h, s, lid) => {
    const B = h.B, [a, b] = par(B, s);
    if (!B.x("DELETE FROM lugares WHERE id=? AND a=? AND b=?", +lid, a, b)) throw new Falla("No existe.", 404);
    B.x("DELETE FROM lugares_estado WHERE lugar_id=?", +lid);
    B.x("DELETE FROM lugares_eventos WHERE lugar_id=?", +lid);
    return h.responder(200, { ok: true });
  }),

  // — Notificaciones —
  ruta("GET", "/api/push/clave", "todos", async (h) => h.responder(200, { clave: vapidPublica(await h.B.vapid()) })),

  ruta("POST", "/api/push/suscribir", "sesion", async (h, s) => {
    const B = h.B, d = await h.cuerpoJson(), ep = String(d.endpoint || ""), k = d.keys && typeof d.keys === "object" ? d.keys : {};
    if (!endpointOk(ep)) throw new Falla("Ese servicio de notificaciones no es conocido.", 400);
    let authOk = false;
    try { authOk = deb64u(k.auth).length >= 16; } catch (e) { authOk = false; }
    if (!(await llaveOk(k.p256dh)) || !authOk) throw new Falla("Las llaves de notificaciones de este aparato no son válidas.", 400);
    let origen = String(d.origen || "");
    if (!/^https:\/\/[A-Za-z0-9.-]+(:[0-9]{1,5})?$/.test(origen)) origen = "";
    B.x("DELETE FROM push WHERE endpoint=?", ep);
    B.x("INSERT INTO push(usuario_id, sesion_id, endpoint, p256dh, auth, origen, aparato, creado) VALUES(?,?,?,?,?,?,?,?)",
      s.usuario_id, String(s.id), ep, String(k.p256dh), String(k.auth), origen, String(d.aparato || "").slice(0, 60), ahora());
    for (const v of B.q("SELECT id FROM push WHERE usuario_id=? ORDER BY creado DESC LIMIT -1 OFFSET 10", s.usuario_id)) B.x("DELETE FROM push WHERE id=?", v.id);
    return h.responder(200, { ok: true, aparatos: B.n("SELECT COUNT(*) n FROM push WHERE usuario_id=?", s.usuario_id) });
  }),

  ruta("DELETE", "/api/push/suscribir", "sesion", async (h, s) => {
    const ep = String((await h.cuerpoJson()).endpoint || "");
    return h.responder(200, { ok: true, quitados: h.B.x("DELETE FROM push WHERE endpoint=? AND usuario_id=?", ep, s.usuario_id) });
  }),

  // (Fase 95) La app de Android recoge aquí sus avisos (?desde=<último id>&espera=<hasta 25 s>). La primera vez
  // (sin «desde») sólo dice en qué número va, para no repetir avisos viejos.
  ruta("GET", "/api/avisos", "sesion", async (h, s) => {
    const B = h.B, uid = s.usuario_id, q = h.params;
    B.x("INSERT INTO app_nativa(usuario_id, t) VALUES(?,?) ON CONFLICT(usuario_id) DO UPDATE SET t=excluded.t", uid, ahora());
    const ultimo = () => B.n("SELECT COALESCE(MAX(id), 0) n FROM avisos_app WHERE usuario_id=?", uid);
    if (q.desde === undefined || !/^\d{1,15}$/.test(q.desde)) return h.responder(200, { avisos: [], ultimo: ultimo() });
    const desde = parseInt(q.desde, 10);
    let espera = Number(q.espera || 0);
    espera = Number.isFinite(espera) ? Math.max(0, Math.min(25, espera)) : 0;
    const fin = Date.now() + espera * 1000;
    let filas = [];
    for (;;) {
      filas = B.q("SELECT * FROM avisos_app WHERE usuario_id=? AND id>? AND t>? ORDER BY id LIMIT 20", uid, desde, ahora() - 3 * 86400);
      const falta = fin - Date.now();
      if (filas.length || falta <= 0) break;
      if (!(await B.esperar("avisos:" + uid, falta))) break;
    }
    const avisos = filas.map((f) => { let c = {}; try { c = JSON.parse(f.carga) || {}; } catch (e) { c = {}; } return { id: f.id, t: iso(f.t), titulo: String(c.t || "").slice(0, 120), texto: String(c.b || "").slice(0, 400), tag: String(c.tag || "").slice(0, 40), u: String(c.u || "").slice(0, 120) }; });
    return h.responder(200, { avisos, ultimo: Math.max(desde, ...avisos.map((a) => a.id), 0) });
  }),

  ruta("POST", "/api/push/probar", "sesion", async (h, s) => {
    const subs = h.B.q("SELECT * FROM push WHERE usuario_id=?", s.usuario_id), carga = { t: "M.YNTHN 💗", b: "¡Listo! Así te van a llegar los avisos de tu amorcito.", tag: "prueba", u: "" };
    const app = h.B.avisarApp(s.usuario_id, carga);   // (Fase 95: también a la app de Android)
    if (!subs.length && !app) throw new Falla("Este aparato todavía no tiene las notificaciones prendidas.", 409);
    const codigos = subs.length ? await h.B.entregar(subs, carga) : [];
    return h.responder(200, { total: subs.length + (app ? 1 : 0), enviadas: codigos.filter((c) => c >= 200 && c < 300).length + (app ? 1 : 0), codigos, app });
  }),
];

export { entero };

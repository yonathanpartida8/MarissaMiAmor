/**
 * (Fase 109) EL MUÑECO Y LA MUÑECA COMO TU MONITO: otro estilo para tu monito (Vestidor → Estilo: Clásico, Muñeca o
 * Muñeco). Son sprites de pixel hechos como los de Lupita, pero con más detalle (herramientas/sprites-munecos.mjs):
 * ocho direcciones, caminar, correr, saludar, platicar, recoger, comer, limpiar y todos los gestos (bailar, brincar,
 * besito, beso volado, corazón, aplaudir, reír, guiñar, sorpresa, pensar, estirarse, tristecito, enojadito, abrazo,
 * chócalas, de la manita, selfie).
 *
 *   · Se pintan con TUS colores (piel, pelo, ojitos, lo de arriba, lo de abajo, los zapatitos): el atlas se recolorea
 *     tono por tono con las mismas rampas del monito clásico (munecos-paleta.js).
 *   · No cambia nada de cómo funciona tu monito: este controlador sólo mira lo que está haciendo (sus clases: camina,
 *     corre, g-baila, recoge, limpiando…, hacia dónde va) y escoge la animación y la dirección, cuadro por cuadro.
 *   · Sentado, acostado, en la tina o en el columpio sigue siendo el monito de bulto (con el mismo peinado y la misma
 *     ropa que el muñeco: ropaBulto). Tu ropa y peinado del clásico se quedan guardados aunque cambies de estilo.
 *   · Tu amorcito lo ve igual (el estilo va con tu ropa). En el cuarto en 3D se ve según hacia dónde lo mira la cámara.
 */
import { CUADRO, CLIPS, CLAVES, QUIETO, CABEZAS } from "./munecos-datos.js";
import { modelo as modelo3d } from "./monito3d.js";
import { tonosDe, PARTES_COLOR } from "./munecos-paleta.js";
import { sinMovimiento as reducido } from "../transiciones.js";

export const ESTILOS = [["clasico", "Clásico"], ["muneca", "Muñeca"], ["muneco", "Muñeco"]];
export const esMuneco = (r) => r?.estilo === "muneca" || r?.estilo === "muneco";
const URL_ATLAS = { muneca: new URL("../../assets/munecos/muneca.png", import.meta.url).href, muneco: new URL("../../assets/munecos/muneco.png", import.meta.url).href };
/** Cada pixel del sprite mide lo mismo que uno del monito (2 de su dibujo de 100 × 170, que va en una caja de 88 × 150). */
export const PIXEL = 1.76;

/** El monito de bulto (sentado, acostado…) con el mismo peinado y la misma ropa que el muñeco, y tus colores. */
export function ropaBulto(r) {
  if (!esMuneco(r)) return r;
  const b = r.estilo === "muneca"
    ? { pelo: "cola", arriba: "tirantes", abajo: "pantalon", calzado: "tenis", ojos: "pestanas", accesorio: "mono", pecas: "no" }
    : { pelo: "picos", arriba: "tirantes", abajo: "deportivo", calzado: "tenis", ojos: "redondos", accesorio: "ninguno", pecas: "no" };
  const { estilo, ...resto } = r;
  return { ...resto, ...b };
}

/* ── El monito de bulto con la cabeza del muñeco ──
   El de bulto dibuja la cabeza como un dibujo pixel (de frente, de tres cuartos, de tres cuartos por detrás y de
   espaldas, con su carita) pegado al cuello; aquí se cambian esos dibujos por los de la cabeza del muñeco (los
   últimos cuadros del atlas), con tus colores, con la barbilla donde iba la del clásico. */
const FW = 50, FH = 94, MODELOS = new Map();
export function modeloBulto(ropa) {
  if (!esMuneco(ropa)) return modelo3d(ropa);
  const k = JSON.stringify(ropa);
  if (MODELOS.has(k)) return MODELOS.get(k);
  const p = (async () => {
    const e = ropa.estilo, [M, img] = await Promise.all([modelo3d(ropaBulto(ropa)), imagen(e)]);
    const mapa = new Map([...mapaColores(ropa)].map(([a, b]) => [hexA(a), hexA(b)]));
    const cv = document.createElement("canvas"); cv.width = CUADRO.w; cv.height = CUADRO.h;
    const x = cv.getContext("2d", { willReadFrequently: true });
    // La barbilla del clásico: lo más bajo de piel en su cabeza de frente.
    const pp = /^#[0-9a-f]{6}$/i.test(ropa.piel || "") ? [1, 3, 5].map((i) => parseInt(ropa.piel.slice(i, i + 2), 16)) : null;
    let bc = -1;
    if (pp) M.cabezas.frente.normal.forEach((v, i) => { if (v && Math.abs(v[0] - pp[0]) + Math.abs(v[1] - pp[1]) + Math.abs(v[2] - pp[2]) < 60) bc = Math.max(bc, Math.floor(i / FW)); });
    if (bc < 0) bc = Math.round(M.cuello * 2) + 1;
    const dy = bc - CABEZAS[e].barbilla, dx = FW / 2 - CUADRO.x;
    const cabeza = (i) => {
      x.clearRect(0, 0, cv.width, cv.height);
      x.drawImage(img, (i % CUADRO.cols) * CUADRO.w, Math.floor(i / CUADRO.cols) * CUADRO.h, CUADRO.w, CUADRO.h, 0, 0, CUADRO.w, CUADRO.h);
      const d = x.getImageData(0, 0, CUADRO.w, CUADRO.h).data, L = new Array(FW * FH).fill(null);
      for (let r = 0; r < CUADRO.h; r++) for (let c = 0; c < CUADRO.w; c++) {
        const k = (r * CUADRO.w + c) * 4, rr = r + dy, cc = c + dx;
        if (d[k + 3] < 128 || rr < 0 || cc < 0 || rr >= FH || cc >= FW) continue;
        const t = mapa.get((d[k] << 16) | (d[k + 1] << 8) | d[k + 2]);
        L[rr * FW + cc] = t === undefined ? [d[k], d[k + 1], d[k + 2]] : [t >> 16, (t >> 8) & 255, t & 255];
      }
      return L;
    };
    const cabezas = {};
    for (const [vista, caras] of Object.entries(CABEZAS[e])) if (typeof caras === "object") { cabezas[vista] = {}; for (const [c, i] of Object.entries(caras)) cabezas[vista][c] = cabeza(i); }
    return { ...M, cabezas, _mitadCab: undefined };
  })();
  p.catch(() => MODELOS.delete(k));
  MODELOS.set(k, p);
  if (MODELOS.size > 6) MODELOS.delete(MODELOS.keys().next().value);
  return p;
}

/* ── Los colores: cada tono del atlas → el mismo tono de tu color ── */
const hexA = (h) => parseInt(h.slice(1), 16);
function mapaColores(ropa) {
  const e = ropa.estilo, m = new Map();
  for (const [k, tipo, campo] of PARTES_COLOR) {
    const col = /^#[0-9a-f]{6}$/i.test(ropa?.[campo] || "") ? ropa[campo].toLowerCase() : null;
    if (!col) continue;
    const de = CLAVES[e][k], a = tonosDe(col, tipo);
    de.forEach((h, i) => { if (h !== a[i]) m.set(h, a[i]); });
  }
  return m;
}
const IMG = new Map(), ATLAS = new Map();
function imagen(e) {
  if (!IMG.has(e)) IMG.set(e, new Promise((ok, no) => { const i = new Image(); i.decoding = "async"; i.onload = () => ok(i); i.onerror = () => { IMG.delete(e); no(new Error("atlas")); }; i.src = URL_ATLAS[e]; }));
  return IMG.get(e);
}
/** La URL del atlas de ese muñeco pintado con tus colores (se hace una vez por combinación de colores). */
export function atlasDe(ropa) {
  const e = ropa.estilo, mapa = mapaColores(ropa), clave = e + [...mapa].join(";");
  if (ATLAS.has(clave)) return ATLAS.get(clave);
  const p = (async () => {
    if (!mapa.size) { await imagen(e); return URL_ATLAS[e]; }
    const img = await imagen(e), cv = document.createElement("canvas");
    cv.width = img.naturalWidth; cv.height = img.naturalHeight;
    const x = cv.getContext("2d", { willReadFrequently: true });
    x.drawImage(img, 0, 0);
    const d = x.getImageData(0, 0, cv.width, cv.height), px = d.data, M = new Map([...mapa].map(([a, b]) => [hexA(a), hexA(b)]));
    for (let i = 0; i < px.length; i += 4) {
      if (!px[i + 3]) continue;
      const t = M.get((px[i] << 16) | (px[i + 1] << 8) | px[i + 2]);
      if (t !== undefined) { px[i] = t >> 16; px[i + 1] = (t >> 8) & 255; px[i + 2] = t & 255; }
    }
    x.putImageData(d, 0, 0);
    const blob = await new Promise((ok) => { try { cv.toBlob(ok, "image/png"); } catch (err) { ok(null); } });
    return blob ? URL.createObjectURL(blob) : cv.toDataURL("image/png");
  })();
  p.catch(() => ATLAS.delete(clave));
  ATLAS.set(clave, p);
  return p;
}

/** Su dibujo quieto (de frente) con tus colores, para el Vestidor. */
export function munecoSVG(ropa) {
  const m = mapaColores(ropa), Q = QUIETO[ropa.estilo] || {};
  const trazos = Object.entries(Q).map(([c, d]) => `<path fill="${m.get(c) || c}" d="${d}"/>`).join("");
  return `<svg class="ca-muneco-svg" viewBox="0 12 64 86" shape-rendering="crispEdges" aria-hidden="true">${trazos}</svg>`;
}

/* ── Qué animación toca según lo que está haciendo tu monito ── */
const DIRS8 = ["S", "SE", "E", "NE", "N", "NW", "W", "SW"];
const dir8 = (ang) => DIRS8[((Math.round(ang / 45) % 8) + 8) % 8];
/** Las direcciones que tiene cada animación (si no está, la más parecida). */
const TIENE = (base) => Object.keys(CLIPS).filter((k) => k.startsWith(base + "_")).map((k) => k.slice(base.length + 1));
const PARECIDA = { S: ["S"], SE: ["SE", "S", "E"], SW: ["SW", "S", "W"], E: ["E", "SE", "S"], W: ["W", "SW", "S"], NE: ["NE", "E", "SE", "S"], NW: ["NW", "W", "SW", "S"], N: ["N", "S"] };
const DIRS_DE = {};
const clipDe = (base, d) => { const t = (DIRS_DE[base] ||= TIENE(base)); for (const x of PARECIDA[d] || ["S"]) if (t.includes(x)) return `${base}_${x}`; return `${base}_${t[0]}`; };
const GESTO = { saluda: "saluda", baila: "baila", brinca: "brinca", trampolin: "brinca", besito: "besito", beso: "besito", volado: "volado", corazon: "corazon", aplaude: "aplaude", rie: "rie", cosquillas: "rie", guino: "guino", sorpresa: "sorpresa", piensa: "piensa", estira: "estira", triste: "triste", enojado: "enojado", abrazo: "abrazo", choca: "choca", manita: "manita", selfie: "selfie", come: "come", empuja: "choca" };
const COME = /\b(comiendo|mastica|muerde|saborea|mira-comida|con-bocado|come73)\b/;
const LIMPIA = /\b(limpiando|l-sacudir|l-aspirar|l-regar|cocinando)\b/;

/** Las medidas del sprite : dónde va dentro de la caja del monito (88 × 150, pies abajo). */
export const MEDIDAS = { w: CUADRO.w * PIXEL, h: CUADRO.h * PIXEL, izq: 44 - CUADRO.x * PIXEL, arriba: 146.08 - CUADRO.y * PIXEL, fondo: `${CUADRO.ancho * PIXEL}px ${CUADRO.alto * PIXEL}px` };
// (Su sombrita en el piso, como la del clásico: la que se corre con la luz y la de contacto bajo los pies.)
const PISO = '<svg class="ca-mono-svg ca-muneco-piso" viewBox="0 0 100 170" aria-hidden="true"><g class="ca-sombra"><rect x="26" y="164" width="48" height="4" fill="rgba(60,30,50,.16)"/><rect x="33" y="164" width="34" height="4" fill="rgba(60,30,50,.24)"/></g><g class="ca-contacto"><rect x="34" y="164" width="32" height="4" fill="rgba(50,24,42,.4)"/><rect x="31" y="164" width="3" height="4" fill="rgba(50,24,42,.22)"/><rect x="66" y="164" width="3" height="4" fill="rgba(50,24,42,.22)"/></g></svg>';
const SPR = PISO + `<div class="ca-muneco-spr" style="width:${MEDIDAS.w.toFixed(2)}px;height:${MEDIDAS.h.toFixed(2)}px;left:${MEDIDAS.izq.toFixed(2)}px;top:${MEDIDAS.arriba.toFixed(2)}px;background-size:${MEDIDAS.fondo}"></div>`;

export class Munecos {
  constructor(j) { this.j = j; this.raf = 0; this.t0 = 0; }
  prender() {
    const paso = (t) => {
      this.raf = requestAnimationFrame(paso);
      if (document.hidden || t - this.t0 < 33) return;
      const dt = Math.min(120, t - (this.t0 || t)); this.t0 = t;
      for (const m of [this.j.yo, this.j.suyo]) if (m?._mun) this._cuadro(m, dt);
    };
    this.raf = requestAnimationFrame(paso);
  }
  apagar() { cancelAnimationFrame(this.raf); }
  /** Pone (o quita) el muñeco en un monito según su ropa. Devuelve true si es muñeco. */
  vestir(m) {
    if (!esMuneco(m.ropa)) { m.n.classList.remove("muneco"); m._mun = null; return false; }
    const ya = m._mun, clave = JSON.stringify(m.ropa);
    m.n.classList.add("muneco");
    if (!m.cuerpo.querySelector(":scope > .ca-muneco-spr")) m.cuerpo.innerHTML = SPR;
    m._mun = { clip: ya?.clip || "", fi: ya?.fi || 0, t: ya?.t || 0, gesto: ya?.gesto || "", url: ya?.clave === clave ? ya.url : null, clave, d: ya?.d || "S" };
    if (!m._mun.url) atlasDe(m.ropa).then((url) => { if (m._mun?.clave !== clave) return; m._mun.url = url; this._fondo(m); this._cuadro(m, 0, true); }, () => {});
    else this._fondo(m);
    this._cuadro(m, 0, true);
    return true;
  }
  /** Los nodos del sprite de ese monito: el de siempre, su reflejo y el del cuarto en 3D. */
  _nodos(m) {
    const n = [...m.cuerpo.querySelectorAll(":scope > .ca-muneco-spr")];
    if (m.reflejo) n.push(...m.reflejo.querySelectorAll(":scope > .ca-muneco-spr"));
    return n;
  }
  _fondo(m) {
    const u = m._mun?.url;
    if (!u) return;
    const v = `url("${u}")`;
    for (const s of this._nodos(m)) if (s.style.backgroundImage !== v) s.style.backgroundImage = v;
    const D = this.j.vista3d?.doms?.get(m);
    for (const s of D?.n?.querySelectorAll(".ca-muneco-spr") || []) if (s.style.backgroundImage !== v) s.style.backgroundImage = v;
  }
  /** Hacia dónde ve: si va caminando, hacia donde va (ocho direcciones); si no, de frente, de lado o de espaldas. */
  _dir(m) {
    const c = m.n.classList, P = m._paso;
    if ((c.contains("camina") || c.contains("corre")) && P && performance.now() - P.t0 < P.ms + 60) {
      const dx = P.gx1 - P.gx0, dy = P.y1 - P.y0;
      if (Math.hypot(dx, dy) > 2) return dir8((Math.atan2(dx, dy) * 180) / Math.PI);
    }
    const izq = m.mira < 0;
    if (c.contains("atras")) return c.contains("lado") ? (izq ? "NW" : "NE") : "N";
    if (c.contains("lado")) return izq ? "SW" : "SE";
    return "S";
  }
  /** La animación (base) que toca: un gesto, recoger, comer, limpiar, correr, caminar, platicar o quieto. */
  _base(m) {
    const cl = m.n.className;
    const g = /\bg-([a-z]+)\b/.exec(cl)?.[1];
    if (g && GESTO[g]) {
      if (GESTO[g] === "manita") { const otro = m === this.j.yo ? this.j.suyo : this.j.yo; return [(otro?.gx ?? m.gx + 1) >= m.gx ? "manita_D" : "manita_I", "S"]; }
      return [GESTO[g], ["saluda", "come"].includes(GESTO[g]) ? null : "S", "g-" + g];
    }
    if (/\bbostezo\b/.test(cl)) return ["estira", "S", "bostezo"];
    if (/\brecoge\b/.test(cl)) return ["recoge", null, "recoge"];
    if (COME.test(cl)) return ["come", null];
    if (LIMPIA.test(cl)) return ["limpia", null];
    if (/\bcorre\b/.test(cl)) return ["corre", null];
    if (/\bcamina\b/.test(cl)) return ["camina", null];
    if ([...m.globos?.children || []].some((b) => !b.classList.contains("se-va"))) return ["platica", null];
    return ["quieto", null];
  }
  _cuadro(m, dt, forzar = false) {
    const S = m._mun;
    if (!S) return;
    if (m.n.classList.contains("en3d") && !forzar) return;
    const [base, fija, marca = ""] = this._base(m), d = fija || this._dir(m), nombre = base.includes("_") ? base : clipDe(base, d);
    const clip = CLIPS[nombre] || CLIPS.quieto_S, quieto = reducido();
    // Cambió de animación: desde el principio (si sólo cambió de dirección, sigue en su paso).
    if (nombre !== S.clip) {
      const mismaBase = S.clip && S.clip.split("_")[0] === nombre.split("_")[0] && marca === S.gesto;
      S.clip = nombre;
      if (!mismaBase) { S.fi = 0; S.t = 0; }
      S.fi = Math.min(S.fi, clip[1].length - 1);
      S.gesto = marca;
    } else if (marca !== S.gesto) { S.fi = 0; S.t = 0; S.gesto = marca; }
    else if (!quieto) {
      S.t += dt;
      const fr = clip[1];
      while (S.t >= fr[S.fi][1]) {
        S.t -= fr[S.fi][1];
        if (S.fi < fr.length - 1) S.fi++;
        else if (clip[0]) S.fi = 0;
        else { S.t = 0; break; }
      }
    }
    if (quieto && clip[0]) S.fi = 0;
    S.d = d;
    this._pintar(m, clip[1][S.fi][0]);
    // En el cuarto en 3D: su dirección vista desde la cámara.
    const D = this.j.vista3d?.doms?.get(m);
    if (D?.n?.isConnected && D.psi != null) {
      const dd = base.includes("_") || fija ? (fija || "S") : dir8(D.psi), nom3 = base.includes("_") ? base : clipDe(base, dd), c3 = CLIPS[nom3] || clip;
      const i3 = c3[1][Math.min(S.fi, c3[1].length - 1)][0];
      for (const s of D.n.querySelectorAll(".ca-muneco-spr")) this._pos(s, i3, S.url);
    }
  }
  _pintar(m, i) { for (const s of this._nodos(m)) this._pos(s, i); }
  _pos(s, i, url = null) {
    const x = (i % CUADRO.cols) * CUADRO.w * PIXEL, y = Math.floor(i / CUADRO.cols) * CUADRO.h * PIXEL, v = `-${x.toFixed(2)}px -${y.toFixed(2)}px`;
    if (s._pos !== v) { s.style.backgroundPosition = v; s._pos = v; }
    if (url && !s.style.backgroundImage) s.style.backgroundImage = `url("${url}")`;
  }
}

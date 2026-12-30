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
import * as MD from "./munecos-datos.js";
import * as FL from "./florecita-datos.js";
import { modelo as modelo3d } from "./monito3d.js";
import { tonosDe, PARTES_COLOR } from "./munecos-paleta.js";
import { sinMovimiento as reducido } from "../transiciones.js";

export const ESTILOS = [["clasico", "Clásico"], ["muneca", "Muñeca"], ["muneco", "Muñeco"], ["florecita", "Florecita"]];
/** (Fase 110) Lo de cada estilo: su atlas, sus cuadros, sus animaciones, los tonos que se pintan (si se pintan), su dibujo
 *  quieto y su cabeza para el monito de bulto. Florecita (la de la hoja que subiste) trae sus colores fijos. */
const DATOS = {
  muneca: { CUADRO: MD.CUADRO, CLIPS: MD.CLIPS, CLAVES: MD.CLAVES.muneca, QUIETO: MD.QUIETO.muneca, CABEZAS: MD.CABEZAS.muneca },
  muneco: { CUADRO: MD.CUADRO, CLIPS: MD.CLIPS, CLAVES: MD.CLAVES.muneco, QUIETO: MD.QUIETO.muneco, CABEZAS: MD.CABEZAS.muneco },
  florecita: { CUADRO: FL.CUADRO, CLIPS: FL.CLIPS, CLAVES: null, QUIETO: FL.QUIETO, CABEZAS: FL.CABEZAS },
};
export const esMuneco = (r) => !!DATOS[r?.estilo];
/** ¿Ese estilo se pinta con tus colores? (Florecita no: es como la dibujaron.) */
export const conColores = (r) => !!DATOS[r?.estilo]?.CLAVES;
const URL_ATLAS = Object.fromEntries(["muneca", "muneco", "florecita"].map((e) => [e, new URL(`../../assets/munecos/${e}.png`, import.meta.url).href]));
/** Cada pixel del sprite mide lo mismo que uno del monito (2 de su dibujo de 100 × 170, que va en una caja de 88 × 150). */
export const PIXEL = 1.76;

/** El monito de bulto (sentado, acostado…) con el mismo peinado y la misma ropa que el muñeco, y tus colores. */
export function ropaBulto(r) {
  if (!esMuneco(r)) return r;
  const b = r.estilo === "muneca"
    ? { pelo: "cola", arriba: "tirantes", abajo: "pantalon", calzado: "tenis", ojos: "pestanas", accesorio: "mono", pecas: "no" }
    : r.estilo === "muneco" ? { pelo: "picos", arriba: "tirantes", abajo: "deportivo", calzado: "tenis", ojos: "redondos", accesorio: "ninguno", pecas: "no" }
    // Florecita: su pelo largo y ondulado, su chamarrita negra, su falda, sus tenis rositas y su pasador.
    : { pelo: "ondulado", peloColor: "#2e2329", arriba: "chamarra", arribaColor: "#2f282d", abajo: "falda", abajoColor: "#3a3036", calzado: "tenis", zapatos: "#b09aa6", piel: "#f3d6cc", ojos: "grandes", ojosColor: "#2a1d2b", accesorio: "pasador", pecas: "no" };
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
    const e = ropa.estilo, { CUADRO, CABEZAS } = DATOS[e], [M, img] = await Promise.all([modelo3d(ropaBulto(ropa)), imagen(e)]);
    const mapa = new Map([...mapaColores(ropa)].map(([a, b]) => [hexA(a), hexA(b)]));
    const cv = document.createElement("canvas"); cv.width = CUADRO.w; cv.height = CUADRO.h;
    const x = cv.getContext("2d", { willReadFrequently: true });
    // La barbilla del clásico: lo más bajo de piel en su cabeza de frente.
    const piel = ropaBulto(ropa).piel, pp = /^#[0-9a-f]{6}$/i.test(piel || "") ? [1, 3, 5].map((i) => parseInt(piel.slice(i, i + 2), 16)) : null;
    let bc = -1;
    if (pp) M.cabezas.frente.normal.forEach((v, i) => { if (v && Math.abs(v[0] - pp[0]) + Math.abs(v[1] - pp[1]) + Math.abs(v[2] - pp[2]) < 60) bc = Math.max(bc, Math.floor(i / FW)); });
    if (bc < 0) bc = Math.round(M.cuello * 2) + 1;
    const dy = bc - CABEZAS.barbilla, dx = FW / 2 - CUADRO.x;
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
    for (const [vista, caras] of Object.entries(CABEZAS)) if (typeof caras === "object") { cabezas[vista] = {}; for (const [c, i] of Object.entries(caras)) cabezas[vista][c] = cabeza(i); }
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
  const e = ropa.estilo, m = new Map(), CLAVES = DATOS[e]?.CLAVES;
  if (!CLAVES) return m;
  for (const [k, tipo, campo] of PARTES_COLOR) {
    const col = /^#[0-9a-f]{6}$/i.test(ropa?.[campo] || "") ? ropa[campo].toLowerCase() : null;
    if (!col) continue;
    const de = CLAVES[k], a = tonosDe(col, tipo);
    de.forEach((h, i) => { if (h !== a[i]) m.set(h, a[i]); });
  }
  return m;
}
const IMG = new Map(), ATLAS = new Map(), LISTAS = new Map();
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
    const url = blob ? URL.createObjectURL(blob) : cv.toDataURL("image/png"), lista = new Image();
    // (Fase 125) Ya descifrada antes de usarla: si no, el monito desaparece un momento al cambiar de dibujo.
    lista.src = url; try { await lista.decode(); } catch (e) { /* se usa igual */ }
    LISTAS.set(url, lista); if (LISTAS.size > 4) LISTAS.delete(LISTAS.keys().next().value);
    return url;
  })();
  p.catch(() => ATLAS.delete(clave));
  ATLAS.set(clave, p);
  return p;
}

/** Su dibujo quieto (de frente) con tus colores, para el Vestidor. */
export function munecoSVG(ropa) {
  const m = mapaColores(ropa), Q = DATOS[ropa.estilo]?.QUIETO || {};
  const trazos = Object.entries(Q).map(([c, d]) => `<path fill="${m.get(c) || c}" d="${d}"/>`).join("");
  return `<svg class="ca-muneco-svg" viewBox="0 12 64 86" shape-rendering="crispEdges" aria-hidden="true">${trazos}</svg>`;
}

/* ── Qué animación toca según lo que está haciendo tu monito ── */
const DIRS8 = ["S", "SE", "E", "NE", "N", "NW", "W", "SW"];
const dir8 = (ang) => DIRS8[((Math.round(ang / 45) % 8) + 8) % 8];
/** Las direcciones que tiene cada animación (si no está, la más parecida; si el estilo no tiene esa animación, la que
 *  más se le parece: Florecita no trae comer ni aplaudir, por ejemplo). */
const PARECIDA = { S: ["S"], SE: ["SE", "E", "S"], SW: ["SW", "W", "S"], E: ["E", "SE", "S"], W: ["W", "SW", "S"], NE: ["NE", "E", "SE", "S"], NW: ["NW", "W", "SW", "S"], N: ["N", "S"] };
const OTRA = { corre: "camina", besito: "saluda", volado: "saluda", corazon: "baila", aplaude: "baila", rie: "baila", guino: "saluda", sorpresa: "brinca", estira: "sentarse", triste: "sentada", enojado: "piensa", abrazo: "saluda", choca: "saluda", selfie: "saluda", come: "platica", limpia: "platica", recoge: "quieto", platica: "quieto", piensa: "platica", brinca: "baila", baila: "brinca", saluda: "quieto", sentarse: "quieto", sentada: "quieto" };
const DIRS_DE = new Map();
function clipDe(CL, base, d, n = 0) {
  if (base.includes("_")) return CL[base] ? base : "quieto_S";
  let t = DIRS_DE.get(CL)?.[base];
  if (!t) { t = Object.keys(CL).filter((k) => k.startsWith(base + "_")).map((k) => k.slice(base.length + 1)); DIRS_DE.set(CL, { ...DIRS_DE.get(CL), [base]: t }); }
  for (const x of PARECIDA[d] || ["S"]) if (t.includes(x)) return `${base}_${x}`;
  if (OTRA[base] && n < 4) return clipDe(CL, OTRA[base], d, n + 1);
  return t.length ? `${base}_${t[0]}` : "quieto_S";
}
const GESTO = { saluda: "saluda", baila: "baila", brinca: "brinca", trampolin: "brinca", besito: "besito", beso: "besito", volado: "volado", corazon: "corazon", aplaude: "aplaude", rie: "rie", cosquillas: "rie", guino: "guino", sorpresa: "sorpresa", piensa: "piensa", estira: "estira", triste: "triste", enojado: "enojado", abrazo: "abrazo", choca: "choca", manita: "manita", selfie: "selfie", come: "come", empuja: "choca", emociona: "brinca", ritmo: "baila", celular: "piensa", patea: "brinca", acaricia: "saluda" };
/** El otro lado de cada dirección (lo que se ve en un espejo) y los atlas ya cargados. */
const OPUESTA = { S: "N", SE: "NW", E: "W", NE: "SW", N: "S", NW: "SE", W: "E", SW: "NE" }, IMAGENES = new Map();
const COME = /\b(comiendo|mastica|muerde|saborea|mira-comida|con-bocado|come73)\b/;
const LIMPIA = /\b(limpiando|l-sacudir|l-aspirar|l-regar|cocinando)\b/;

/** Las medidas del sprite de un estilo: dónde va dentro de la caja del monito (88 × 150, pies abajo). */
const medidas = (C) => ({ w: C.w * PIXEL, h: C.h * PIXEL, izq: 44 - C.x * PIXEL, arriba: 146.08 - C.y * PIXEL, fondo: `${C.ancho * PIXEL}px ${C.alto * PIXEL}px` });
// (Su sombrita en el piso, como la del clásico: la que se corre con la luz y la de contacto bajo los pies.)
const PISO = '<svg class="ca-mono-svg ca-muneco-piso" viewBox="0 0 100 170" aria-hidden="true"><g class="ca-sombra"><rect x="26" y="164" width="48" height="4" fill="rgba(60,30,50,.16)"/><rect x="33" y="164" width="34" height="4" fill="rgba(60,30,50,.24)"/></g><g class="ca-contacto"><rect x="34" y="164" width="32" height="4" fill="rgba(50,24,42,.4)"/><rect x="31" y="164" width="3" height="4" fill="rgba(50,24,42,.22)"/><rect x="66" y="164" width="3" height="4" fill="rgba(50,24,42,.22)"/></g></svg>';
const SPR = (e) => { const M = medidas(DATOS[e].CUADRO); return PISO + `<div class="ca-muneco-spr" data-estilo="${e}" style="width:${M.w.toFixed(2)}px;height:${M.h.toFixed(2)}px;left:${M.izq.toFixed(2)}px;top:${M.arriba.toFixed(2)}px;background-size:${M.fondo}"></div>`; };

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
    let ya = m._mun; const clave = JSON.stringify(m.ropa);
    m.n.classList.add("muneco");
    if (m.cuerpo.querySelector(":scope > .ca-muneco-spr")?.dataset.estilo !== m.ropa.estilo) { m.cuerpo.innerHTML = SPR(m.ropa.estilo); ya = null; this.j._reflejar?.(m); }
    m._mun = { e: m.ropa.estilo, clip: ya?.clip || "", fi: ya?.fi || 0, t: ya?.t || 0, gesto: ya?.gesto || "", url: ya?.clave === clave ? ya.url : null, clave, d: ya?.d || "S" };
    if (!m._mun.url) atlasDe(m.ropa).then((url) => { if (m._mun?.clave !== clave) return; m._mun.url = url; this._fondo(m); this._cuadro(m, 0, true); }, () => {});
    else this._fondo(m);
    this._cuadro(m, 0, true);
    if (!m._mun.url) for (const s of this._nodos(m)) this._mientras(s, m);
    return true;
  }
  /** (Fase 125) Mientras se tiñe su hoja con tus colores (con el teléfono ocupado puede tardar), se ve su dibujo quieto, ya con
   *  tus colores. Antes no se veía nada. */
  _mientras(s, m) {
    if (s.style.backgroundImage || s.firstElementChild) return;
    s.innerHTML = munecoSVG(m.ropa).replace('class="ca-muneco-svg" viewBox="0 12 64 86"', 'viewBox="0 0 64 100" style="display:block;width:100%;height:100%"');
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
    const D = this.j.vista3d?.doms?.get(m);
    for (const s of [...this._nodos(m), ...(D?.n?.querySelectorAll(".ca-muneco-spr") || [])]) { if (s.style.backgroundImage !== v) s.style.backgroundImage = v; if (s.firstElementChild) s.textContent = ""; }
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
    const { CLIPS, CUADRO } = DATOS[S.e], [base, fija, marca = ""] = this._base(m), d = fija || this._dir(m), nombre = clipDe(CLIPS, base, d);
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
    this._pintar(m, clip[1][S.fi][0], CUADRO);
    if (!m.n.classList.contains("en3d")) this._luz(m);
    // En el cuarto en 3D: su dirección vista desde la cámara.
    const D = this.j.vista3d?.doms?.get(m);
    if (D?.n?.isConnected && D.psi != null) {
      const dd = base.includes("_") || fija ? (fija || "S") : dir8(D.psi), c3 = CLIPS[clipDe(CLIPS, base, dd)] || clip;
      const i3 = c3[1][Math.min(S.fi, c3[1].length - 1)][0];
      for (const s of D.n.querySelectorAll(".ca-muneco-spr")) { this._pos(s, i3, CUADRO, S.url); if (!S.url) this._mientras(s, m); }
    }
  }
  /** (Fase 126) Lo que se ve de él en un espejo (espejos.js): su mismo paso, visto desde el otro lado. */
  cuadroEspejo(m, psi = null) {
    const S = m._mun; if (!S?.url) return null;
    let im = IMAGENES.get(S.url); if (!im) { im = new Image(); im.src = S.url; IMAGENES.set(S.url, im); }
    if (!im.complete || !im.naturalWidth) return null;
    const { CLIPS, CUADRO: C } = DATOS[S.e], [base] = this._base(m), d = psi != null ? dir8(psi + 180) : OPUESTA[S.d] || "N";
    let k = clipDe(CLIPS, base.includes("_") ? "quieto" : base, d);
    // (Si ese gesto sólo está dibujado de frente, en el espejo se ve su espalda quieta: nunca su cara dos veces.)
    if (d.includes("N") !== k.slice(k.lastIndexOf("_") + 1).includes("N")) k = clipDe(CLIPS, "quieto", d);
    const clip = CLIPS[k] || CLIPS.quieto_S, i = clip[1][Math.min(S.fi, clip[1].length - 1)][0];
    return { im, id: S.e + i, sx: (i % C.cols) * C.w, sy: Math.floor(i / C.cols) * C.h, sw: C.w, sh: C.h, x: -C.x * PIXEL, y: -C.y * PIXEL, w: C.w * PIXEL, h: C.h * PIXEL };
  }
  /** (Fase 126) La luz del cuarto donde va: más clarito en el sol o junto a la lámpara, más oscuro en los rincones, y tantito
   *  del color de la luz (con un filtro: su dibujo no se toca). Se cambia sólo si se movió un buen tramo o cambió la luz. */
  _luz(m) {
    const L = this.j.luz2d, S = m._mun; let f = "";
    if (L?.on) {
      const k = L.claveMono(m) + (this.j.horno?.version(this.j.vistaCuarto) || 0); if (S.luzK === k) return; S.luzK = k;
      f = L.filtro(m) || "";
    } else { if (S.luzK === "") return; S.luzK = ""; }
    for (const s of this._nodos(m)) if (s._f !== f) { s.style.filter = f; s._f = f; }
  }
  _pintar(m, i, CUADRO) { for (const s of this._nodos(m)) this._pos(s, i, CUADRO); }
  _pos(s, i, CUADRO, url = null) {
    const x = (i % CUADRO.cols) * CUADRO.w * PIXEL, y = Math.floor(i / CUADRO.cols) * CUADRO.h * PIXEL, v = `-${x.toFixed(2)}px -${y.toFixed(2)}px`;
    if (s._pos !== v) { s.style.backgroundPosition = v; s._pos = v; }
    if (url && !s.style.backgroundImage) { s.style.backgroundImage = `url("${url}")`; s.textContent = ""; }
  }
}

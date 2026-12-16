#!/usr/bin/env node
/**
 * EL MUÑECO Y LA MUÑECA (Fase 109): tus monitos de siempre (ella con su cola alta y sus moñitos, él con sus picos),
 * hechos como Lupita pero con más detalle, para usarlos como tu monito.
 *
 *   node herramientas/sprites-munecos.mjs [--hoja ruta.png] [--tira ruta.png muneca:camina_S,muneco:corre_E]
 *
 * Genera EditorDev/assets/munecos/muneca.png y muneco.png (atlas de cuadros de 64 × 100, 16 por renglón) y
 * EditorDev/components/casita/munecos-datos.js (sus animaciones, los tonos que se cambian por tus colores y su dibujo
 * quieto). Lo que tiene de más que Lupita:
 *   · Proporciones de muñequito (cabeza grande y cachetona, como tu monito), ojos grandes con iris de tu color, pupila,
 *     dos brillitos, pestañas (ella) y cejas del color de tu pelo; diez caritas (parpadeo, feliz, guiño, sorpresa,
 *     triste, enojado, pensando, besito, comiendo, riendo).
 *   · El pelo con mechones (el fleco, los lados, la cola que se mece; los picos de él, cada uno con su línea) y su
 *     brillo de anillo; la sombra que el fleco le hace en la frente y la barbilla en el cuello.
 *   · Contorno de color (cada parte con su propio tono oscuro; del lado de la luz, más suave) y líneas de adentro.
 *   · Todo lo que se pinta usa los tonos de munecos-paleta.js, así el juego los cambia por los tuyos.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { suma, resta, por, pto, unit, mx, mm, RX, RY, RZ, I3, ADEL, eli, esf, tubo, rayos, aPantalla, atlas, hoja, trazos } from "./pixel3d.mjs";
import { tonosDe, PARTES_COLOR } from "../EditorDev/components/casita/munecos-paleta.js";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const W = 64, H = 100, PX = 32, PY = 94, COLS = 16, INCL = 11;
const LUZ = unit([0.45, 0.58, 0.68]), UMBRAL = [0.38, 0.6, 0.84, 0.95];

/* ── Los dos muñecos: sus colores de siempre (los de tu monito de entrada) ── */
const MUNECOS = {
  muneca: { piel: "#ffe0c8", pelo: "#2f2f3a", ojos: "#3f78c9", arriba: "#cfd6de", abajo: "#8a2e3f", zapatos: "#ffd36e" },
  muneco: { piel: "#f6d3b8", pelo: "#5b8fd9", ojos: "#3f8a4f", arriba: "#cfd6de", abajo: "#3a3f4a", zapatos: "#ffd36e" },
};
/* Lo que no se pinta: lo blanco (suela, rayas, brillitos), el moño rosa, el corazoncito, la boca. */
const FIJOS = {
  blanco: ["#9e98b1", "#c8c4d6", "#e8e7f0", "#f8f8fc", "#ffffff", "#5d5470"],
  mono: ["#8c1f4a", "#c93a72", "#ff6fa3", "#ff9fc3", "#ffd0e2", "#5e1433"],
  corazon: ["#8a1d3a", "#c8304f", "#ff5c7c", "#ff92a6", "#ffc8d3", "#5a1226"],
};
const LINEA = "#2a1b2c", BOCA = "#7e2a3c", LENGUA = "#e5677f", LABIO = "#e0506e", CHAPA = "#ff9db4", CHAPA2 = "#ffc3cf";

/** Los tonos de cada material para un muñeco (sin colores repetidos entre partes: si dos coinciden, uno se mueve un
 *  pelito para que el juego los distinga). */
function tonosMuneco(def) {
  const T = {}, usados = new Set([LINEA, BOCA, LENGUA, LABIO, CHAPA, CHAPA2]);
  const libre = (c) => { let [r, g, b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), k = 0; while (usados.has(c)) { k++; b = Math.max(0, Math.min(255, b + (k % 2 ? k : -k))); c = "#" + [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join(""); } usados.add(c); return c; };
  for (const [k, v] of Object.entries(FIJOS)) T[k] = v.map(libre);
  for (const [k, tipo] of PARTES_COLOR) T[k] = tonosDe(def[k], tipo).map(libre);
  return T;
}

/* ── El muñeco en una pose ──
   p: { y, agacha, inclina, ladea, gira, cabeza: [gira, cabeceo, ladeo], bi/bd: [adelante, afuera, codo, codoAdentro],
        pi/pd: [adelante, rodilla, afuera], cola: [lado, atrás], respira, ojos, cejas, boca } */
function armar(p, quien) {
  const L = [], ella = quien === "muneca", ag = p.agacha || 0;
  const cadera = [0, 19.6 + (p.y || 0) - ag * 8, ag * 1.6];
  const Rg = RY(p.gira || 0), Rt = mm(mm(Rg, RZ(p.ladea || 0)), RX(p.inclina || 0)), T = (v) => suma(cadera, mx(Rt, v));
  const resp = p.respira || 0;
  // El cuerpo de muñequito (cortito y redondito, como tu monito): la cadera (el pantalón), el torso (la blusita de
  // tirantes) y el cuello.
  L.push(eli(T([0, 0.9, 0]), Rt, [ella ? 7.1 : 6.9, 4.6, 4.9], "abajo", "torso", { pelvis: true }));
  L.push(eli(T([0, 7.6, 0.1]), Rt, [(ella ? 7.2 : 7.8) + resp * 0.2, 6.9 + resp * 0.3, 4.9 + resp * 0.25], "arriba", "torso", { torso: true }));
  tubo(T([0, 12.2, 0]), T([0, 16.6, 0.3]), 2.4, 2.25, "piel", "cuello", L);
  // Las piernas (siguen a la cadera de lado a lado, no al torso inclinado): muslo, canilla y su tenis gordito.
  for (const [s, k] of [[-1, "pi"], [1, "pd"]]) {
    const [ad, rod, af] = p[k] || [0, 0, 0], cad = suma(cadera, mx(Rg, [s * 3.5, -1.2, 0]));
    const Rm = mm(mm(Rg, ADEL(ad)), RZ(s * (af || 0))), rodilla = suma(cad, mx(Rm, [0, -8.4, 0])), Rc = mm(Rm, ADEL(-rod)), tobillo = suma(rodilla, mx(Rc, [0, -7.9, 0]));
    tubo(cad, rodilla, ella ? 3.15 : 3.25, ella ? 2.7 : 2.85, "abajo", k, L, { pierna: s });
    tubo(rodilla, suma(tobillo, mx(Rc, [0, 1.3, 0])), ella ? 2.7 : 2.8, ella ? 2.85 : 2.6, "abajo", k, L, { pierna: s });
    L.push(esf(suma(tobillo, mx(Rc, [0, 0.4, 0])), 2.6, "zapatos", k, { tobillo: true }));
    L.push(eli(suma(tobillo, mx(Rc, [0, -1.5, 1.8])), mm(Rc, RX(3)), [3.2, 2.35, 4.7], "zapatos", k, { zapato: true }));
  }
  // Los brazos (los hombros al aire: es de tirantes): hombro, brazo, codo, antebrazo y la manita.
  const manos = {};
  for (const [s, k] of [[-1, "bi"], [1, "bd"]]) {
    const [ad, af, codo, ca] = p[k] || [0, 0, 0, 0], hombro = T([s * (ella ? 7.9 : 8.5), 12.6, 0]);
    const Rb = mm(mm(Rt, ADEL(ad)), RZ(s * af)), c = suma(hombro, mx(Rb, [0, -6.0, 0])), Ra = mm(mm(Rb, RY(-s * (ca || 0))), ADEL(codo)), m = suma(c, mx(Ra, [0, -5.0, 0]));
    L.push(esf(suma(hombro, mx(Rb, [0, -0.4, 0])), 2.8, "piel", k));
    tubo(suma(hombro, mx(Rb, [0, -1.4, 0])), c, 2.45, 2.15, "piel", k, L);
    tubo(c, m, 2.15, 1.9, "piel", k, L);
    L.push(eli(suma(m, mx(Ra, [0, -1.7, 0.2])), Ra, [2.45, 2.6, 2.05], "piel", k, { mano: true }));
    // Ella: su pulserita rosa (izquierda); él: su muñequera (derecha), del color del pantalón.
    if (ella && s < 0) L.push(eli(suma(m, mx(Ra, [0, 0.8, 0])), Ra, [2.3, 0.8, 2.3], "mono", k));
    if (!ella && s > 0) L.push(eli(suma(m, mx(Ra, [0, 1.2, 0])), Ra, [2.35, 1.3, 2.35], "abajo", k));
    manos[k] = suma(m, mx(Ra, [0, -1.9, 0]));
  }
  // La cabeza (y todo lo que va en ella gira con ella): grande, con cachetes y orejitas.
  const [hg, hc, hl] = p.cabeza || [0, 0, 0], Rh = mm(mm(mm(Rt, RY(hg)), RX(hc)), RZ(hl));
  const C = T([0, 30.8, 0.8]), Hd = (v) => suma(C, mx(Rh, v)), RH = (R) => mm(Rh, R), iCab = L.length;
  L.push(eli(C, Rh, [16.0, 14.8, 14.4], "piel", "cabeza", { cara: true, craneo: true }));
  L.push(eli(Hd([0, -4.6, 2.3]), Rh, [13.8, 10.2, 12.3], "piel", "cabeza", { cara: true }));
  for (const s of [-1, 1]) L.push(eli(Hd([s * 15.3, -2.2, -0.6]), RH(RZ(s * 10)), [1.8, 2.9, 2.2], "piel", "oreja" + s));
  // El pelo: el casco (inclinado: la frente despejada abajo del fleco), el fleco, los mechones de los lados…
  const pelo = (c, R, r, g, extra = {}) => L.push(eli(Hd(c), RH(R), r, "pelo", g, { pelo: true, ...extra }));
  const haciaEje = (d) => { const y = unit(d), x = unit(Math.abs(y[1]) > 0.9 ? [1, 0, 0] : [y[2], 0, -y[0]]), z = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]; return [[x[0], y[0], z[0]], [x[1], y[1], z[1]], [x[2], y[2], z[2]]]; };
  /** Un mechón en punta: un cono de esferas de `a` hacia la dirección `d` (en la cabeza), de gordo a delgadito. */
  const punta = (a, d, lar, r0, g, extra = {}) => { const u = unit(d); tubo(Hd(a), Hd(suma(a, por(u, lar))), r0, 0.7, "pelo", g, L, { pelo: true, ...extra }, 0.8); };
  pelo([0, 3.2, -2.1], RX(-12), [16.9, 15.6, 15.3], "pelo", { casco: true });
  if (ella) {
    // El fleco de lado (como el de tu monito): mechones en punta que caen de la raya hacia la derecha, más largos
    // en medio, con un huequito de frente; y los mechones largos que le enmarcan la carita.
    [[-11.4, 9.6, 9.2, [0.5, -1, 0.35], 5.6, 4.0], [-6.6, 11.2, 11.0, [0.42, -1, 0.42], 7.2, 4.4], [-1.2, 11.6, 12.2, [0.32, -1, 0.42], 7.6, 4.5], [4.4, 11.0, 12.0, [0.22, -1, 0.4], 7.0, 4.3], [9.6, 9.4, 10.6, [0.08, -1, 0.34], 6.0, 4.0], [13.4, 6.8, 7.4, [-0.1, -1, 0.2], 5.0, 3.4]]
      .forEach(([x, y, z, d, lar, r], i) => punta([x, y, z], d, lar, r, "fleco" + i, { fleco: true }));
    for (const s of [-1, 1]) { punta([s * 14.4, 2.0, 2.2], [s * 0.08, -1, 0.04], 13.5, 3.8, "lado" + s, { mechon: true }); punta([s * 14.6, 0, -3.4], [s * 0.1, -1, -0.1], 12, 3.6, "lado" + s, { mechon: true }); }
    // La cola alta (atrás, al centro) que se mece; donde nace, su liga.
    const [cl, cz] = p.cola || [0, 0], base = Hd([0, 11.6, -11.6]);
    let prev = base;
    for (let i = 1; i <= 10; i++) {
      const t = i / 10, pos = suma(base, mx(Rh, [cl * t * t * 1.5, 3.4 * Math.sin(Math.PI * t * 0.75) - 28 * t * t, -3.6 - 4.6 * t + cz * t * t]));
      L.push(eli(pos, RH(RX(-20 + t * 30)), [4.8 + Math.sin(Math.PI * Math.min(1, t * 1.25)) * 1.6 - t * 2.4, 4.6, 4.2 - t * 1.4], "pelo", "cola", { pelo: true, cola: t }));
      prev = pos;
    }
    L.push(esf(suma(prev, mx(Rh, [0, -2.6, -0.3])), 1.9, "pelo", "cola", { pelo: true, cola: 1 }));
    L.push(eli(base, RH(RX(-30)), [3.7, 2.2, 3.7], "mono", "liga"));
    // Sus dos moñitos rosas arriba (como los de tu monito): dos lazos grandes, su nudito y sus colitas.
    for (const s of [-1, 1]) {
      const n = [s * 13.0, 14.6, 2.4], g = "mono" + s, R0 = mm(RZ(s * 22), RY(s * -18));
      for (const l of [-1, 1]) L.push(eli(Hd(suma(n, mx(R0, [l * 3.6, 0.7, 0]))), RH(mm(R0, RZ(l * -24))), [4.0, 2.9, 1.7], "mono", g, { lazo: l }));
      L.push(eli(Hd(suma(n, mx(R0, [0, 0, 0.6]))), RH(R0), [1.6, 1.8, 1.4], "mono", g, { nudo: true }));
      for (const l of [-1, 1]) L.push(eli(Hd(suma(n, mx(R0, [l * 1.5, -2.9, 0.4]))), RH(mm(R0, RZ(l * 22))), [1.1, 2.4, 0.9], "mono", g));
    }
  } else {
    // Sus picos (como los de tu monito): para arriba y hacia los lados, y hacia atrás; cada uno un cono de su base
    // gorda a su puntita, con su línea.
    [[[0.12, 1, 0.16], 12.5, 5.8], [[-0.52, 0.85, 0.1], 11.5, 5.4], [[0.62, 0.78, 0.06], 12, 5.4], [[-0.92, 0.4, -0.02], 9.5, 4.8], [[0.96, 0.34, -0.06], 10, 4.8], [[0.32, 0.78, -0.54], 11, 5.2], [[-0.42, 0.74, -0.52], 10.5, 5.2], [[0.04, 0.42, -0.9], 9, 5.0], [[0.74, -0.16, -0.66], 8, 4.6], [[-0.74, -0.16, -0.66], 8, 4.6], [[0.12, -0.66, -0.74], 7.5, 4.6], [[-0.3, -0.5, -0.8], 6.5, 4.2]]
      .forEach(([d, lar, r], i) => { const u = unit(d); punta(suma([0, 3, -1.5], por(u, 13.4)), u, lar, r, "pico" + i, { pico: true }); });
    // El fleco en picos que caen sobre la frente (sin taparle los ojos) y las patillas.
    [[-10.8, 12.2, 9.6, [0.3, -0.9, 0.4], 7.6, 3.7], [-4.8, 13.6, 11.4, [0.16, -0.92, 0.42], 8.4, 3.9], [1.2, 13.8, 11.8, [0.02, -0.92, 0.44], 8.6, 3.9], [7.2, 13.0, 10.8, [-0.14, -0.9, 0.42], 8.0, 3.8], [12.4, 10.4, 8.0, [-0.3, -0.92, 0.3], 6.2, 3.2]]
      .forEach(([x, y, z, d, lar, r], i) => punta([x, y, z], d, lar, r, "fpico" + i, { fleco: true }));
    for (const s of [-1, 1]) punta([s * 14.4, 1.4, 2.6], [s * 0.06, -1, 0.05], 7.5, 3.2, "lado" + s, { mechon: true });
  }
  return { L, manos, iCab };
}

/* ── Pintar un cuadro ── */
function pintar(p, yaw, quien, TON, soloCabeza = false) {
  const ella = quien === "muneca";
  const A = armar(p, quien), prims = soloCabeza ? A.L.slice(A.iCab) : A.L;
  const rs = rayos(prims, yaw, { W, H, PX, PY, incl: INCL });
  const buf = rs.map((h) => {
    if (!h) return null;
    const { q, ql, n } = h;
    let mat = q.mat, I = (pto(n, LUZ) + 0.6) / 1.6, borde = false;
    // La blusita de tirantes: arriba, el escote y los hombros son piel, menos los dos tirantes (con su orillita).
    if (q.torso && ql[1] > 0.5) { const t = Math.abs(Math.abs(ql[0]) - 0.5); if (t > 0.13) mat = "piel"; else if (t > 0.09) borde = true; }
    else if (q.torso && ql[1] > 0.44 && Math.abs(Math.abs(ql[0]) - 0.5) > 0.13) borde = true;
    // El tenis: la suela blanca, la puntita (de ella) y las agujetas.
    if (q.zapato) { if (ql[1] < -0.4) mat = "blanco"; else if (ella && ql[2] > 0.7) mat = "blanco"; else if (ql[1] > 0.45 && ql[2] > -0.1 && Math.abs(ql[0]) < 0.45 && Math.floor((ql[2] + 1) * 6) % 2 === 0) mat = "blanco"; }
    // Él: las rayas blancas del pants (por fuera de cada pierna).
    if (!ella && q.pierna && ql[0] * q.pierna > 0.8) mat = "blanco";
    // Luz: la carita suave y pareja; lo de abajo del zapato, más oscuro.
    if (q.cara) I = 0.74 + (I - 0.74) * 0.6;
    if (q.zapato && ql[1] < -0.55) I -= 0.2;
    if (q.pelo && !q.fleco) I -= 0.03;
    let t = I < UMBRAL[0] ? 0 : I < UMBRAL[1] ? 1 : I < UMBRAL[2] ? 2 : I < UMBRAL[3] ? 3 : 4;
    if (borde && t > 0) t--;
    return { D: h.D, g: q.g, mat, t, q, ql, n, I };
  });
  const en = (c, r) => (c < 0 || r < 0 || c >= W || r >= H ? null : buf[r * W + c]);
  // Sombras que caen: lo que está justo arriba y más cerca (el fleco en la frente, la barbilla en el cuello, la blusita
  // en el pantalón, los moñitos en el pelo) oscurece un tono.
  for (let r = H - 1; r >= 0; r--) for (let c = 0; c < W; c++) {
    const x = en(c, r); if (!x || x.t === 0) continue;
    for (const k of [1, 2]) { const y = en(c, r - k); if (y && y.g !== x.g && y.D > x.D + 1.0 && !(y.q.pelo && x.q.pelo && k === 2)) { x.t--; break; } }
  }
  // Sin pixeles sueltos (dentro de un mismo material).
  for (let vuelta = 0; vuelta < 2; vuelta++) for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
    const x = en(c, r); if (!x) continue;
    const v = [en(c + 1, r), en(c - 1, r), en(c, r + 1), en(c, r - 1)].filter((y) => y && y.mat === x.mat);
    if (v.length >= 3 && !v.some((y) => y.t === x.t)) { const cu = {}; for (const y of v) cu[y.t] = (cu[y.t] || 0) + 1; const t = +Object.entries(cu).sort((a, b) => b[1] - a[1])[0][0]; if (cu[t] >= 2) x.t = t; }
  }
  // El pelo: mechones (rayitas que bajan siguiendo la cabeza) y su anillo de brillo, cortado por los mechones.
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
    const x = en(c, r); if (!x || x.mat !== "pelo") continue;
    const { ql, q } = x;
    if (q.casco || q.mechon) {
      const az = Math.atan2(ql[0], ql[2]) / Math.PI, banda = Math.floor(az * 11 + ql[1] * 1.6 + 10);
      if (banda % 3 === 0 && x.t > 0 && x.t < 4) x.t--;
      if (q.casco && ql[1] > 0.32 && ql[1] < 0.6 && x.I > 0.66 && banda % 3 === 1) x.t = Math.min(4, x.t + 1);
    } else if (q.cola != null) {
      if (Math.floor(ql[0] * 4 + ql[2] * 2 + 9) % 3 === 0 && x.t > 0 && x.t < 4) x.t--;
    } else if (q.fleco && ql[1] > 0.2 && x.I > 0.62) x.t = Math.min(4, x.t + 1);
  }
  const out = new Array(W * H).fill(null);
  for (let k = 0; k < W * H; k++) if (buf[k]) out[k] = TON[buf[k].mat][buf[k].t];
  // La carita (sólo donde se ve la piel de la cara: no la tapa el pelo).
  const cab = prims.find((q) => q.craneo);
  const enCara = (c, r) => { const x = en(c, r); return x && x.q.cara; };
  const pon = (c, r, col) => { if (c >= 0 && r >= 0 && c < W && r < H && enCara(c, r)) out[r * W + c] = col; };
  const OJ = TON.ojos, PI = TON.piel, PE = TON.pelo, B = FIJOS.blanco[4];
  for (const s of [-1, 1]) {
    const o = aPantalla(cab, unit([s * 0.4, -0.16, 0.9]), PX, PY);
    if (o.mira < 0.26) continue;
    const ancho = o.mira > 0.8 ? 5 : o.mira > 0.66 ? 4 : o.mira > 0.5 ? 3 : o.mira > 0.36 ? 2 : 1;
    const x0 = o.col - Math.floor(ancho / 2), y0 = o.row - 2, afuera = s > 0 ? x0 + ancho : x0 - 1;
    const ojos = p.ojos === "guino" ? (s < 0 ? "felices" : "abiertos") : p.ojos;
    // Las cejitas (del color de tu pelo): normal, tristes (lo de adentro arriba), enojadas (lo de adentro abajo) o arriba.
    const cy = y0 - 2 - (p.cejas === "arriba" ? 1 : 0) - (ella ? 0 : 0);
    if (ancho >= 2) for (let i = 0; i < Math.min(3, ancho); i++) {
      const xi = s > 0 ? x0 + i : x0 + ancho - 1 - i, adentro = i === 0;
      const dy = p.cejas === "triste" ? (adentro ? -1 : 0) : p.cejas === "enojado" ? (adentro ? 1 : 0) : i === 1 ? -1 : 0;
      pon(xi, cy + dy, PE[0]);
    }
    if (ojos === "cerrados") {
      for (let i = 0; i < ancho; i++) pon(x0 + i, y0 + 3 - (i === 0 || i === ancho - 1 ? 1 : 0), LINEA);
      if (ella && ancho >= 3) pon(afuera, y0 + 2, LINEA);
    } else if (ojos === "felices") {
      for (let i = 0; i < ancho; i++) pon(x0 + i, y0 + 1 + (i === 0 || i === ancho - 1 ? 1 : 0), LINEA);
      if (ella && ancho >= 3) pon(afuera, y0 + 1, LINEA);
    } else {
      // Ojos abiertos (plantillas de pixel por ancho): la línea de arriba (pestañas), el iris de tu color (más hondo
      // arriba), la pupila, un brillo grande del lado de la luz y uno chiquito abajo; ella con su pestañita de afuera y
      // el párpado de abajo. Sorpresa: pupila chiquita; mirando arriba: la pupila sube.
      const k = { L: LINEA, P: OJ[5], W: B, a: OJ[0], b: OJ[1], c: OJ[2], d: OJ[3], e: OJ[4], s: PI[1] };
      const PL = {
        abiertos: { 5: ["LLLLL", "aaPWa", "bPPPb", "cecdc"], 4: ["LLLL", "aPWa", "bPPb", "cedc"], 3: ["LLL", "aPW", "PPb", "cdc"], 2: ["LL", "PW", "Pb", "cc"], 1: ["L", "P", "P", "c"] },
        sorpresa: { 5: ["LLLLL", "aaaWa", "bbPbb", "cecdc"], 4: ["LLLL", "aaWa", "bPbb", "cedc"], 3: ["LLL", "aaW", "bPb", "cdc"], 2: ["LL", "aW", "Pb", "cc"], 1: ["L", "a", "P", "c"] },
        mirarriba: { 5: ["LLLLL", "aPPWa", "bbPbb", "cecdc"], 4: ["LLLL", "PPWa", "bbPb", "cedc"], 3: ["LLL", "PPW", "bbb", "cdc"], 2: ["LL", "PW", "bb", "cc"], 1: ["L", "P", "b", "c"] },
      };
      const plant = (PL[ojos] || PL.abiertos)[ancho];
      plant.forEach((fila, r) => [...fila].forEach((ch, i) => pon(x0 + i, y0 + r, k[ch])));
      if (ella) { for (let i = 1; i < ancho - 1; i++) pon(x0 + i, y0 + 4, k.s); if (ancho >= 3) { pon(afuera, y0, LINEA); pon(afuera + (s > 0 ? 1 : -1), y0 - 1, LINEA); } }
    }
    // Las chapitas (dos tonos).
    const ch = aPantalla(cab, unit([s * 0.62, -0.38, 0.7]), PX, PY);
    if (ch.mira > 0.3) { pon(ch.col, ch.row, CHAPA); if (ch.mira > 0.5) { pon(ch.col + s, ch.row, CHAPA); pon(ch.col - s, ch.row, CHAPA2); } }
  }
  // La naricita y la boquita.
  const nz = aPantalla(cab, unit([0, -0.3, 0.95]), PX, PY);
  if (nz.mira > 0.45) pon(nz.col, nz.row, PI[1]);
  const b = aPantalla(cab, unit([0, -0.5, 0.86]), PX, PY);
  if (b.mira > 0.3) {
    const bc = b.col, br = b.row, boca = p.boca || "sonrisa";
    if (boca === "abierta") { pon(bc - 1, br, BOCA); pon(bc, br, BOCA); pon(bc + 1, br, BOCA); pon(bc, br + 1, LENGUA); pon(bc - 1, br + 1, BOCA); pon(bc + 1, br + 1, BOCA); pon(bc, br + 2, BOCA); }
    else if (boca === "o") { pon(bc, br, BOCA); pon(bc + 1, br, BOCA); pon(bc, br + 1, BOCA); pon(bc + 1, br + 1, BOCA); }
    else if (boca === "triste") { pon(bc - 1, br + 1, BOCA); pon(bc, br, BOCA); pon(bc + 1, br + 1, BOCA); }
    else if (boca === "recta") { pon(bc - 1, br, BOCA); pon(bc, br, BOCA); pon(bc + 1, br, BOCA); }
    else if (boca === "besito") { pon(bc, br, LABIO); pon(bc, br + 1, LABIO); pon(bc + 1, br, BOCA); }
    else { pon(bc - 1, br, BOCA); pon(bc, br + 1, BOCA); pon(bc + 1, br, BOCA); if (b.mira > 0.7) pon(bc, br, PI[1]); }
  }
  // Ella: el corazoncito de su blusita (de frente y de tres cuartos).
  const torso = prims.find((q) => q.torso);
  if (ella && torso) {
    const h = aPantalla(torso, unit([-0.32, 0.12, 0.94]), PX, PY);
    if (h.mira > 0.55) for (const [dc, dr, k] of [[0, 0, 2], [2, 0, 2], [0, 1, 1], [1, 1, 2], [2, 1, 1], [1, 2, 1], [1, 0, 3]]) { const x = en(h.col - 1 + dc, h.row - 1 + dr); if (x && x.q === torso) out[(h.row - 1 + dr) * W + h.col - 1 + dc] = TON.corazon[k]; }
  }
  // Las líneas de adentro: donde una parte queda enfrente de otra (un brazo sobre el cuerpo, un pico sobre otro).
  const linea = [];
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
    const x = en(c, r); if (!x) continue;
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const y = en(c + dc, r + dr);
      if (!y || y.g === x.g) continue;
      const umbral = x.q.pelo && y.q.casco && !x.q.fleco && !x.q.mechon ? 99 : x.q.pelo && y.q.pelo ? 0.7 : x.q.cara && y.q.pelo ? 99 : 2.2;
      if (y.D + umbral < x.D) { linea.push([r * W + c, TON[x.mat][5]]); break; }
    }
  }
  for (const [k, col] of linea) out[k] = col;
  // El contorno de afuera, del color de cada parte (su tono más oscuro): el pelo con contorno de pelo, la piel de
  // piel, la ropa de su tela (en lugar de una sola raya negra para todo).
  const fin = out.slice();
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
    if (out[r * W + c]) continue;
    const x = en(c, r + 1) || en(c - 1, r) || en(c + 1, r) || en(c, r - 1);
    if (x) fin[r * W + c] = TON[x.mat][5];
  }
  return fin;
}

/* ── Las animaciones (poses clave por cuadro) ── */
const BASE = { y: 0, agacha: 0, inclina: 0, ladea: 0, gira: 0, cabeza: [0, 0, 0], bi: [0, 7, 10, 0], bd: [0, 7, 10, 0], pi: [0, 0, 0], pd: [0, 0, 0], cola: [0, 0], respira: 0, ojos: "abiertos", cejas: "normal", boca: "sonrisa" };
const P = (o) => ({ ...BASE, ...o });
const seno = (i, n) => Math.sin((i / n) * Math.PI * 2), coseno = (i, n) => Math.cos((i / n) * Math.PI * 2);
const TODAS = ["S", "SE", "E", "NE", "N", "NW", "W", "SW"], FRENTE = ["S"], CINCO = ["S", "SE", "SW", "E", "W"], TRES = ["S", "SE", "SW"];
const ANIM = {
  // Quieto: respira (el pecho y los hombros), la cola se mece, la cabeza tantito, y parpadea.
  quieto: { dirs: TODAS, loop: 1, ms: [240, 170, 150, 170, 110, 260], cuadros: [0, 1, 2, 3, 4, 5].map((i) => { const s = seno(i, 6); return P({ respira: (s + 1) / 2, bi: [0, 7 + s, 10 + s * 2, 0], bd: [0, 7 + s, 10 + s * 2, 0], cola: [s * 2.2, s * 1.2], cabeza: [0, s * 1.4, 0], ojos: i === 4 ? "cerrados" : "abiertos" }); }) },
  // Camina: talón, recibe el peso (baja), pasa (sube) y empuja; brazos al revés, la cabeza y la cola llegan después.
  camina: { dirs: TODAS, loop: 1, ms: [95, 95, 95, 95, 95, 95, 95, 95], cuadros: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
    const f = (i / 8) * Math.PI * 2, s = Math.sin(f), c = Math.cos(f);
    const pierna = (ph) => [Math.sin(ph) * 26, Math.max(0, Math.sin(ph + Math.PI / 2)) * 36 + 4, 0];
    return P({ y: -Math.abs(c) * 1.3 + 0.7, inclina: 3, pi: pierna(f), pd: pierna(f + Math.PI), bi: [-s * 28, 7, 14 + Math.max(0, -s) * 20, 0], bd: [s * 28, 7, 14 + Math.max(0, s) * 20, 0], cabeza: [0, 2 + Math.cos(f * 2 - 0.6) * 1.5, s * 2], cola: [Math.sin(f - 0.9) * 6, -2 + Math.cos(f * 2 - 0.8) * 2.5], respira: 0.4 });
  }) },
  // Corre: inclinado, codos doblados que bombean, zancadas largas con dos cuadros en el aire, la cola volando atrás.
  corre: { dirs: TODAS, loop: 1, ms: [72, 72, 72, 72, 72, 72, 72, 72], cuadros: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
    const f = (i / 8) * Math.PI * 2, s = Math.sin(f), c = Math.cos(f);
    const pierna = (ph) => [Math.sin(ph) * 46, Math.max(0, -Math.cos(ph)) * 88 + Math.max(0, Math.sin(ph)) * 30 + 6, 0];
    return P({ y: 0.8 + Math.max(0, Math.sin(f * 2 + 0.6)) * 2.4, inclina: 12, pi: pierna(f), pd: pierna(f + Math.PI), bi: [-s * 52, 9, 86, 6], bd: [s * 52, 9, 86, 6], cabeza: [0, -6 + Math.cos(f * 2) * 1.6, s * 2.5], cola: [Math.sin(f - 1.2) * 7, -9 + Math.cos(f * 2 - 1) * 3], respira: 0.8, boca: "abierta" });
  }) },
  // Saluda con la mano de cerca (de lado, la otra quedaría detrás de la cabeza).
  saluda: { dirs: CINCO, loop: 1, ms: [110, 90, 90, 90, 90, 110], cuadros: (d) => [0, 1, 2, 3, 4, 5].map((i) => { const s = seno(i, 6), lado = d === "E" || d === "W", alza = lado ? [132 + s * 10, 22, 46 - s * 18, 0] : [20, 126 + s * 18, 34 - s * 12, 0], cerca = /E/.test(d) ? "bi" : "bd"; return P({ [cerca]: alza, [cerca === "bi" ? "bd" : "bi"]: [0, 10, 12, 0], cabeza: [0, -2, -s * 3], ojos: i === 2 || i === 3 ? "felices" : "abiertos", boca: "abierta", cola: [-s * 3, 0], respira: 0.6 }); }) },
  // Platica: manos que acompañan, asiente, la boquita abre y cierra.
  platica: { dirs: TRES, loop: 1, ms: [130, 120, 140, 120, 130, 150], cuadros: [0, 1, 2, 3, 4, 5].map((i) => { const s = seno(i, 6), c = coseno(i, 6); return P({ bi: [34 + s * 12, 14, 70 + c * 18, 10], bd: [22 - s * 10, 12, 54 - c * 14, 8], cabeza: [s * 6, c * 3, s * 3], boca: i % 2 ? "abierta" : i === 4 ? "o" : "sonrisa", ojos: i === 3 ? "felices" : "abiertos", respira: (c + 1) / 2, cola: [s * 2, 0] }); }) },
  // Recoge algo del piso: se agacha doblando rodillas, estira la mano, y se levanta.
  recoge: { dirs: CINCO, loop: 0, ms: [90, 90, 120, 200, 140, 110, 90, 90], cuadros: [0, 0.4, 0.8, 1, 1, 0.7, 0.35, 0].map((a, i) => P({ agacha: a * 0.9, inclina: a * 15, pi: [a * 46, a * 84, 0], pd: [a * 34, a * 70, 0], bd: [a * 58, 8, 10 + a * 8, 0], bi: [a * 26, 14, 24, 0], cabeza: [0, a * 14, 0], ojos: i === 3 || i === 4 ? "abiertos" : "abiertos", boca: i === 4 ? "o" : "sonrisa", cola: [0, a * 4] })) },
  // Come: lleva la mano a la boca, muerde y mastica feliz.
  come: { dirs: TRES, loop: 1, ms: [160, 130, 150, 130, 150, 160], cuadros: [0, 1, 2, 3, 4, 5].map((i) => { const arriba = i === 1 || i === 2; return P({ bd: arriba ? [62, -8, 128, 34] : [44, -4, 96, 26], bi: [18, 10, 40, 10], cabeza: [0, arriba ? -2 : 3, 0], boca: i === 1 ? "abierta" : i === 2 ? "o" : i % 2 ? "recta" : "sonrisa", ojos: i >= 3 ? "felices" : "abiertos", respira: i / 6 }); }) },
  // Limpia (barre, sacude, aspira): los brazos adelante y abajo, de lado a lado.
  limpia: { dirs: CINCO, loop: 1, ms: [120, 110, 120, 120, 110, 120], cuadros: [0, 1, 2, 3, 4, 5].map((i) => { const s = seno(i, 6); return P({ inclina: 10, ladea: s * 4, gira: s * 10, bi: [36 + s * 16, -2, 30, 12], bd: [54 + s * 16, -6, 18, 14], pi: [4, 8, 0], pd: [-4, 6, 0], cabeza: [s * 6, 10, 0], cola: [s * 4, 0] }); }) },
  // Brinca de gusto: se encoge, salta con los brazos arriba y cae con su apachurradito.
  brinca: { dirs: FRENTE, loop: 0, ms: [90, 80, 70, 90, 80, 90, 120], cuadros: [
    P({ agacha: 0.38, pi: [12, 26, 0], pd: [12, 26, 0], bi: [12, 16, 30, 0], bd: [12, 16, 30, 0], ojos: "felices" }),
    P({ agacha: 0.15, y: 3, bi: [10, 116, 20, 0], bd: [10, 116, 20, 0], ojos: "felices", boca: "abierta", cola: [0, -6] }),
    P({ y: 8, bi: [6, 150, 16, 0], bd: [6, 150, 16, 0], pi: [14, 30, 0], pd: [-6, 16, 0], ojos: "felices", boca: "abierta", cola: [0, -9] }),
    P({ y: 9, bi: [6, 156, 12, 0], bd: [6, 156, 12, 0], pi: [16, 34, 0], pd: [-4, 20, 0], ojos: "felices", boca: "abierta", cola: [0, 6] }),
    P({ y: 4, bi: [8, 106, 18, 0], bd: [8, 106, 18, 0], ojos: "felices", boca: "abierta", cola: [0, 7] }),
    P({ agacha: 0.32, pi: [12, 24, 0], pd: [12, 24, 0], bi: [6, 22, 20, 0], bd: [6, 22, 20, 0], ojos: "felices", cola: [0, -3] }),
    P({ ojos: "felices" }),
  ] },
  // Baila: la cadera de lado a lado, los brazos arriba por turnos, pasitos y la cabeza al ritmo.
  baila: { dirs: FRENTE, loop: 1, ms: [125, 125, 125, 125, 125, 125, 125, 125], cuadros: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const s = seno(i, 8), c = coseno(i, 8), d = Math.sin((i / 8) * Math.PI * 4); return P({ y: Math.abs(d) * 1.6, ladea: s * 8, gira: s * 14, bi: [18, 100 + s * 46, 40 - s * 20, 0], bd: [18, 100 - s * 46, 40 + s * 20, 0], pi: [0, Math.max(0, s) * 30, 6], pd: [0, Math.max(0, -s) * 30, 6], cabeza: [s * 10, -2, -s * 8], ojos: i % 4 === 1 ? "felices" : "abiertos", boca: i % 2 ? "abierta" : "sonrisa", cola: [-s * 7, c * 3] }); }) },
  // Aplaude: las manitas se juntan enfrente.
  aplaude: { dirs: FRENTE, loop: 1, ms: [90, 90, 90, 90], cuadros: [0, 1, 2, 3].map((i) => { const junta = i % 2 === 1; return P({ bi: [56, -6, 64, junta ? 62 : 34], bd: [56, -6, 64, junta ? 62 : 34], y: junta ? 0.6 : 0, ojos: "felices", boca: "abierta", cabeza: [0, -3, junta ? 2 : -2], respira: junta ? 1 : 0.4 }); }) },
  // Besito: la mano a la boca (ojos cerrados) y lo manda.
  besito: { dirs: FRENTE, loop: 0, ms: [110, 150, 220, 110, 110, 160, 240], cuadros: [
    P({ bd: [40, -6, 100, 30] }),
    P({ bd: [62, -10, 140, 40], boca: "besito", ojos: "cerrados", cabeza: [0, 2, 4] }),
    P({ bd: [64, -10, 146, 42], boca: "besito", ojos: "cerrados", cabeza: [0, 3, 6] }),
    P({ bd: [86, 6, 70, 10], boca: "besito", ojos: "felices", cabeza: [0, -1, 3] }),
    P({ bd: [104, 18, 14, 0], boca: "sonrisa", ojos: "felices", cabeza: [0, -2, 2] }),
    P({ bd: [100, 20, 10, 0], boca: "sonrisa", ojos: "guino", cabeza: [0, -2, 4] }),
    P({ bd: [40, 14, 30, 0], ojos: "felices" }),
  ] },
  // Beso volado: más grande, con un saltito.
  volado: { dirs: FRENTE, loop: 0, ms: [110, 170, 200, 100, 90, 120, 160, 220], cuadros: [
    P({ bd: [44, -6, 104, 30], agacha: 0.1 }),
    P({ bd: [64, -10, 142, 40], boca: "besito", ojos: "cerrados", cabeza: [0, 3, 6], agacha: 0.15 }),
    P({ bd: [66, -10, 148, 42], boca: "besito", ojos: "cerrados", cabeza: [0, 4, 8], agacha: 0.15 }),
    P({ bd: [96, 10, 60, 8], boca: "besito", ojos: "felices", y: 2, cabeza: [0, -2, 2] }),
    P({ bd: [128, 26, 6, 0], bi: [10, 40, 20, 0], boca: "abierta", ojos: "felices", y: 3, cola: [0, -5] }),
    P({ bd: [124, 28, 4, 0], bi: [10, 30, 20, 0], boca: "sonrisa", ojos: "felices", y: 1, cola: [0, 4] }),
    P({ bd: [110, 24, 8, 0], boca: "sonrisa", ojos: "guino", cabeza: [0, -2, 5] }),
    P({ bd: [30, 12, 24, 0], ojos: "felices" }),
  ] },
  // Corazón: las dos manos hacen un corazón sobre la cabeza.
  corazon: { dirs: FRENTE, loop: 1, ms: [180, 160, 180, 160], cuadros: [0, 1, 2, 3].map((i) => { const s = seno(i, 4); return P({ bi: [14, 128, 84, 40], bd: [14, 128, 84, 40], y: Math.max(0, s) * 1.2, ladea: s * 3, cabeza: [0, -2, s * 4], ojos: "felices", boca: i % 2 ? "abierta" : "sonrisa", cola: [s * 3, 0] }); }) },
  // Se ríe: se sacude, las manitas en la pancita, la cabeza para atrás.
  rie: { dirs: FRENTE, loop: 1, ms: [80, 80, 80, 80], cuadros: [0, 1, 2, 3].map((i) => { const s = seno(i, 4); return P({ ladea: s * 3, y: Math.abs(s) * 0.8, bi: [34, -6, 84, 48], bd: [34, -6, 84, 48], cabeza: [0, -8 + Math.abs(s) * 3, s * 4], ojos: "felices", boca: "abierta", respira: (s + 1) / 2, cola: [s * 3, 0] }); }) },
  // Guiña con su señal de paz junto a la carita.
  guino: { dirs: FRENTE, loop: 0, ms: [90, 90, 110, 140, 400], cuadros: [0, 0.5, 1, 1, 1].map((a, i) => P({ bd: [a * 46, 10 + a * 26, 10 + a * 112, a * 10], cabeza: [0, 0, a * 9], ladea: a * 3, ojos: i >= 2 ? "guino" : "abiertos", boca: i >= 2 ? "sonrisa" : "sonrisa" })) },
  // ¡Sorpresa!: brinquito para atrás, las manos junto a la cara, ojos redondos y boca en «o».
  sorpresa: { dirs: FRENTE, loop: 0, ms: [70, 80, 90, 120, 160, 400], cuadros: [0, 1, 2, 3, 4, 5].map((i) => { const a = [0.4, 1, 1, 1, 1, 1][i], y = [0, 3, 2, 0.6, 0, 0][i]; return P({ y, inclina: -6 * a, bi: [a * 54, a * 34, a * 132, a * 30], bd: [a * 54, a * 34, a * 132, a * 30], ojos: "sorpresa", cejas: "arriba", boca: "o", cabeza: [0, -4 * a, 0], cola: [0, i < 3 ? 6 : 0] }); }) },
  // Piensa: la mano en la barbilla, el otro brazo cruzado, mira para arriba.
  piensa: { dirs: FRENTE, loop: 1, ms: [300, 260, 300, 260], cuadros: [0, 1, 2, 3].map((i) => { const s = seno(i, 4); return P({ bd: [46, -12, 136, 36], bi: [30, -12, 84, 56], cabeza: [s * 4, -6, 8 + s * 2], ladea: 2, ojos: "mirarriba", cejas: "arriba", boca: "recta", cola: [s * 2, 0] }); }) },
  // Se estira (y bosteza): brazos arriba, de puntitas, ojos cerrados y la boca abierta.
  estira: { dirs: FRENTE, loop: 0, ms: [110, 110, 140, 260, 260, 140, 110, 120], cuadros: [0, 0.45, 0.85, 1, 1, 0.8, 0.4, 0].map((a, i) => P({ y: a * 1.6, inclina: -a * 6, bi: [a * 8, 10 + a * 160, 10 - a * 10, 0], bd: [a * 8, 10 + a * 160, 10 - a * 10, 0], pi: [0, 0, 0], pd: [0, 0, 0], cabeza: [0, -a * 10, 0], ojos: a > 0.6 ? "cerrados" : "abiertos", boca: a > 0.6 ? "o" : "sonrisa", respira: a })) },
  // Tristecito: la cabeza baja, los hombros caídos, cejas tristes.
  triste: { dirs: FRENTE, loop: 1, ms: [320, 280, 320, 280], cuadros: [0, 1, 2, 3].map((i) => { const s = seno(i, 4); return P({ inclina: 5, cabeza: [s * 3, 14, s * 2], bi: [4, 2, 6, 0], bd: [4, 2, 6, 0], ojos: i === 2 ? "cerrados" : "abiertos", cejas: "triste", boca: "triste", respira: (s + 1) / 4, cola: [s, 2] }); }) },
  // Enojadito: brazos cruzados y pisotones, cejas enojadas.
  enojado: { dirs: FRENTE, loop: 1, ms: [130, 130, 130, 130], cuadros: [0, 1, 2, 3].map((i) => { const pisa = i % 2 === 1; return P({ bi: [40, -14, 104, 72], bd: [46, -16, 100, 68], pi: pisa && i === 1 ? [10, 26, 0] : [0, 0, 0], pd: pisa && i === 3 ? [10, 26, 0] : [0, 0, 0], y: pisa ? 0.5 : 0, cabeza: [i === 1 ? -6 : i === 3 ? 6 : 0, 4, 0], ojos: "abiertos", cejas: "enojado", boca: i % 2 ? "triste" : "recta", respira: 1 }); }) },
  // Abrazo: los brazos abiertos que se cierran (los ojos felices).
  abrazo: { dirs: FRENTE, loop: 1, ms: [220, 200, 220, 200], cuadros: [0, 1, 2, 3].map((i) => { const s = (seno(i, 4) + 1) / 2; return P({ bi: [30 + s * 30, 70 - s * 40, 30 + s * 40, s * 40], bd: [30 + s * 30, 70 - s * 40, 30 + s * 40, s * 40], ladea: (s - 0.5) * 4, cabeza: [0, 0, (s - 0.5) * 8], ojos: "felices", boca: "sonrisa", respira: s }); }) },
  // ¡Chócalas!: la mano arriba y al frente.
  choca: { dirs: FRENTE, loop: 0, ms: [90, 90, 110, 160, 400], cuadros: [0, 0.5, 1, 1, 1].map((a, i) => P({ bd: [a * 120, 10 + a * 18, 20 - a * 10, 0], inclina: a * 4, y: i === 2 ? 1.5 : 0, ojos: i >= 2 ? "felices" : "abiertos", boca: i >= 2 ? "abierta" : "sonrisa" })) },
  // De la manita: el brazo de su lado estirado hacia el otro (D: el derecho, I: el izquierdo).
  manita_D: { dirs: FRENTE, loop: 1, ms: [260, 220, 260, 220], cuadros: [0, 1, 2, 3].map((i) => { const s = seno(i, 4); return P({ bd: [10, 38 + s * 3, 12, 0], cabeza: [8, 0, 4 + s * 2], ojos: i === 2 ? "felices" : "abiertos", respira: (s + 1) / 2, cola: [s * 2, 0] }); }) },
  manita_I: { dirs: FRENTE, loop: 1, ms: [260, 220, 260, 220], cuadros: [0, 1, 2, 3].map((i) => { const s = seno(i, 4); return P({ bi: [10, 38 + s * 3, 12, 0], cabeza: [-8, 0, -4 - s * 2], ojos: i === 2 ? "felices" : "abiertos", respira: (s + 1) / 2, cola: [s * 2, 0] }); }) },
  // Selfie: el brazo arriba (con el teléfono) y la otra mano en señal de paz, guiñando.
  selfie: { dirs: FRENTE, loop: 0, ms: [100, 100, 120, 500], cuadros: [0, 0.5, 1, 1].map((a, i) => P({ bd: [a * 140, 10 + a * 30, 10 + a * 30, 0], bi: [a * 40, 10 + a * 30, 10 + a * 114, a * 10], cabeza: [a * 8, -a * 4, -a * 8], ojos: i === 3 ? "guino" : "abiertos", boca: "sonrisa" })) },
};
const DIRS = { S: 0, SE: 45, E: 90, NE: 135, N: 180, NW: 225, W: 270, SW: 315 };
/* Las cabezas para el monito de bulto (sentado, acostado…): sólo la cabeza, de frente, de tres cuartos, de tres
   cuartos por detrás y de espaldas, con sus caritas (normal, dormido, feliz, comiendo). */
const CABEZAS = [["frente", 0, ["normal", "dormido", "feliz", "come"]], ["tres", 60, ["normal", "dormido", "feliz", "come"]], ["espalda34", 135, ["normal"]], ["espalda", 180, ["normal"]]];
const CARAS = { normal: {}, dormido: { ojos: "cerrados" }, feliz: { ojos: "felices", boca: "abierta" }, come: { boca: "o" } };
/** La fila de la barbilla (lo más bajo de la cara) en el cuadro de frente. */
function barbilla(quien) {
  const { L, iCab } = armar(P({}), quien), cara = L.slice(iCab).filter((q) => q.cara), rs = rayos(cara, 0, { W, H, PX, PY, incl: INCL });
  let fila = 0; rs.forEach((h, k) => { if (h) fila = Math.max(fila, Math.floor(k / W)); });
  return fila;
}

/* ── Armar los atlas ── */
const datos = { CLIPS: null, CLAVES: {}, QUIETO: {}, CABEZAS: {} }, todos = {};
for (const quien of Object.keys(MUNECOS)) {
  const TON = tonosMuneco(MUNECOS[quien]), cuadros = [], CLIPS = {};
  for (const [nom, a] of Object.entries(ANIM)) for (const d of a.dirs) {
    const fr = [];
    (typeof a.cuadros === "function" ? a.cuadros(d) : a.cuadros).forEach((pose, i) => { fr.push([cuadros.length, a.ms[i]]); cuadros.push(pintar(pose, DIRS[d], quien, TON)); });
    CLIPS[`${nom}_${d}`] = [a.loop, fr];
  }
  const CAB = {};
  for (const [vista, yaw, caras] of CABEZAS) { CAB[vista] = {}; for (const c of caras) { CAB[vista][c] = cuadros.length; cuadros.push(pintar(P(CARAS[c]), yaw, quien, TON, true)); } }
  datos.CABEZAS[quien] = { ...CAB, barbilla: barbilla(quien) };
  const A = atlas(cuadros, W, H, COLS), dir = path.join(RAIZ, "EditorDev/assets/munecos");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, quien + ".png"), A.png);
  datos.CLIPS = CLIPS; datos.ancho = A.AW; datos.alto = A.AH;
  datos.CLAVES[quien] = Object.fromEntries(PARTES_COLOR.map(([k]) => [k, TON[k]]));
  datos.QUIETO[quien] = trazos(cuadros[CLIPS.quieto_S[1][0][0]], W, H);
  todos[quien] = { cuadros, CLIPS };
  console.log(`${quien}: ${cuadros.length} cuadros, ${Object.keys(CLIPS).length} animaciones, atlas ${A.AW} × ${A.AH}, ${(A.png.length / 1024).toFixed(0)} KB`);
}
fs.writeFileSync(path.join(RAIZ, "EditorDev/components/casita/munecos-datos.js"), `/** (Fase 109) El muñeco y la muñeca: sus animaciones en los atlas assets/munecos/muneca.png y muneco.png (cuadros de
 *  ${W} × ${H}, ${COLS} por renglón; los pies en (${PX}, ${PY}); cada pixel mide 2, como el monito). Hecho por
 *  herramientas/sprites-munecos.mjs (no se edita a mano).
 *  CLIPS: por animación y dirección, [se repite, [[cuadro, milisegundos], …]] (igual para los dos).
 *  CLAVES: los seis tonos con que está pintada cada parte (piel, pelo, ojos, arriba, abajo, zapatos) en cada atlas; el
 *  juego los cambia por los de tus colores (munecos-paleta.js). QUIETO: su primer cuadro de frente, en trazos por color.
 *  (Los últimos cuadros de cada atlas son las cabezas solas: CABEZAS.) */
export const CUADRO = { w: ${W}, h: ${H}, x: ${PX}, y: ${PY}, cols: ${COLS}, ancho: ${datos.ancho}, alto: ${datos.alto} };
export const CLIPS = ${JSON.stringify(datos.CLIPS)};
export const CLAVES = ${JSON.stringify(datos.CLAVES)};
export const QUIETO = ${JSON.stringify(datos.QUIETO)};
/** Las cabezas solas para el monito de bulto (sentado, acostado…): el cuadro de cada vista y carita, y la fila de la
 *  barbilla (para pegarla en su cuello). */
export const CABEZAS = ${JSON.stringify(datos.CABEZAS)};
`);

// Para revisar: --hoja (un cuadro de cada animación) y --tira (todos los cuadros de unas animaciones).
const ih = process.argv.indexOf("--hoja");
if (ih > 0 && process.argv[ih + 1]) {
  const filas = [];
  for (const quien of Object.keys(todos)) { const { cuadros, CLIPS } = todos[quien], sel = Object.values(CLIPS).map(([, fr]) => cuadros[fr[Math.min(fr.length - 1, 2)][0]]); for (let i = 0; i < sel.length; i += 12) filas.push(sel.slice(i, i + 12)); }
  fs.writeFileSync(process.argv[ih + 1], hoja(filas, W, H, 2));
  console.log("hoja:", process.argv[ih + 1]);
}
const it = process.argv.indexOf("--tira");
if (it > 0 && process.argv[it + 2]) {
  const filas = process.argv[it + 2].split(",").map((s) => { const [quien, clip] = s.split(":"); const { cuadros, CLIPS } = todos[quien]; return CLIPS[clip][1].map(([ci]) => cuadros[ci]); });
  fs.writeFileSync(process.argv[it + 1], hoja(filas, W, H, 3, [226, 214, 198]));
  console.log("tira:", process.argv[it + 1]);
}

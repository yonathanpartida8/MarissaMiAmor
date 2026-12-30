/**
 * ACOMODARSE EN LA CAMA (Fase 128). Antes la cobija era una tapa plana y el monito quedaba tieso junto a ella. Ahora:
 *
 *   · LA COBIJA ES UNA TELA CALCULADA: una malla de alturas sobre el colchón que descansa en los cuerpos (salen de su
 *     propia malla, monito3d.js), se estira entre ellos, hace arrugas, respira con ellos y tiene su orilla doblada. Se
 *     dibuja en pixeles, con los mismos rombos y colores de la cama, y con su hondura: tapa lo que queda abajo y deja
 *     salir los brazos y la cabeza, desde los cuatro lados, en la casita y en el cuarto en 3D.
 *   · ACOSTARSE paso a paso: destapa su lado, se sienta en la orilla, esponja la almohada (a veces bosteza), sube las
 *     piernas, se mete, jala la cobija hasta el pecho, se menea hasta quedar cómodo y se va quedando dormido.
 *   · LOS DOS: el que ya estaba le hace campito; quedan acurrucados, uno tantito más abajo, y se les ven las dos caritas.
 *     Se dan las buenas noches bajito. El que se queda solo se estira a lo ancho.
 *   · POSTURAS (en su menú): de ladito, boca arriba, hecho bolita, sentado en la cama con la cobija en las piernas, y
 *     abrazados.
 *   · LEVANTARSE: abre los ojos, se estira, hace la cobija a un lado, se sienta en la orilla y se para; la cama se tiende.
 */
import { cuerpoEn, POSES } from "./monito3d.js";
import { colorDe } from "./catalogo/index.js";
import { tono } from "./catalogo/arte.js";
import { PAL } from "./catalogo/pixel.js";
import { cobijaArriba, costadoCama } from "./catalogo/muebles78.js";
import { mapasMonito } from "./pbr.js";
import { MAT } from "./malla.js";
import { ELEV_GIRO as E } from "./girar.js";
import { nivel } from "./graficos.js";
import { sinMovimiento as reducido } from "../transiciones.js";
import { enCuarto } from "./cuartos.js";

const lim = (v, a, b) => Math.max(a, Math.min(b, v)), suave = (t) => { t = lim(t, 0, 1); return t * t * (3 - 2 * t); }, elige = (l) => l[Math.floor(Math.random() * l.length)];
const aRGB = (h) => { const q = /rgba?\(([^)]+)\)/.exec(h); if (q) return q[1].split(",").slice(0, 3).map(Number); const n = parseInt(String(h).replace("#", "").slice(0, 6), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
/* La tela, en cuadritos de 2 px: a lo largo desde la almohada hasta los pies; a lo hondo, todo. */
const P = 2, U0 = 11, X0 = U0 * 4 - 126, X1 = 60 * 4 - 126, NX = (X1 - X0) / P, Z0 = -40, NZ = 40, YC = 60, HECHA = 27 * 4 - 126;
/* Los tonos: el de la cobija de más oscuro a más claro y qué tono es cada cuadrito de su dibujo; y los de la sábana. */
const TONOS = [0.5, 0.61, 0.72, 0.86, 1, 1.12, 1.22, 1.34, 1.45], BASE = { "(": 0, ">": 1, ")": 2, "<": 3, "[": 4, "]": 6, "{": 8 }, SABANA = ["#8d86a8", "#a9a2c0", "#c3bdd4", "#d9d3e2", "#e9e2ea", "#f3ecf0"], LUZ = [0.42, -0.78, -0.46];

/* ── Las posturas acostado (con la cabeza a la izquierda) ── */
const DE = {
  ladito: { muslo: 34, rodilla: 52, brazo: 46, codo: 104, junta: 8, tronco: 0, rodar: -90, voltea: 6 },
  boca: { muslo: 5, rodilla: 8, musloD: 16, rodillaD: 30, brazoI: 8, codoI: 24, brazoD: 26, codoD: 88, brazo: 10, codo: 30, junta: 6, tronco: 0, rodar: -90, voltea: 48 },
  ovillo: { muslo: 66, rodilla: 92, brazo: 54, codo: 116, junta: 10, tronco: -9, rodar: -90, voltea: -4 },
  abrazaA: { muslo: 30, rodilla: 46, brazo: 40, codo: 96, junta: 6, tronco: -4, rodar: -90, voltea: 20 },
  abrazaB: { muslo: 56, rodilla: 84, brazo: 42, codo: 118, junta: 10, tronco: -8, rodar: -90, voltea: 14 },
  cabecera: { muslo: 86, rodilla: 5, brazo: 22, codo: 30, junta: 14, tronco: 12, rodar: 0, cabezaGiro: -44 },
};

export class Cama {
  constructor(j) { this.j = j; }
  /** ¿Es una cama con cobija de verdad? */
  es(r) { return r?.d?.k === "cama" && !r.d.codigo && !r.d.propio; }
  _otro(m) { const j = this.j, o = m === j.yo ? j.suyo : j.yo; return o && !o.n.hidden ? o : null; }
  /** El otro, si también está en esta cama. */
  junto(m, r) { const o = this._otro(m); return o?._3d?.r.o.id === r.o.id && o.accion === "dormido" ? o : null; }

  /* ═════════ Dónde queda cada quien ═════════ */
  /** `carril`: "solo", "atras" (junto a la cabecera, del lado de la pared) o "delante" (tantito más abajo y al frente). */
  lugar(S, L0, carril, postura) {
    const { M, cel } = S, k = postura === "abraza" ? (carril === "atras" ? "abrazaA" : "abrazaB") : DE[postura] ? postura : "ladito", pose = { ...DE[k] };
    if (carril === "atras" && k === "ladito") pose.voltea = 14; if (carril === "delante" && k === "ladito") { pose.muslo = 48; pose.rodilla = 76; } if (carril === "delante" && k === "boca") Object.assign(pose, { muslo: 34, rodilla: 66, musloD: 44, rodillaD: 80 });
    const z = carril === "atras" ? 15 : carril === "delante" ? -16 : -6, alza = k === "abrazaA" ? 16 : carril === "delante" ? 5 : 11, juntos = k === "abrazaA" ? -5 : k === "abrazaB" ? 6 : 0;   // (sobre su almohada; el de adelante, recostado en su pecho)
    if (k === "cabecera") return { ...L0, y0: L0.y0 ?? L0.ancla[1], ancla: [-84 + 5.2 * cel, YC - 1.5 * cel, z], ancla3d: "cadera", yaw: 90, pose, carril, postura: k, orilla: -84 + 9.6 * cel, sentado: true };
    const medio = 20.5 * cel, xc = carril === "delante" ? Math.min(46, 117 - medio) - (juntos ? 2 : 0) : carril === "atras" ? -84 + medio : Math.min(0, -82 + medio), barba = xc + (M.cuello - M.centro) * cel;
    return { ...L0, y0: L0.y0 ?? L0.ancla[1], ancla: [xc, (L0.y0 ?? L0.ancla[1]) - alza, z + juntos], ancla3d: "centro", yaw: 0, pose, carril, postura: k, orilla: barba + 2.4 * cel };
  }
  /** Al llegar: qué carril le toca (quien llega después va adelante, y el otro le hace campito). */
  carrilDe(m, r, ya) { const o = this.junto(m, r); if (!o) return "solo"; return ya ? (o._3d.L.carril === "atras" ? "delante" : o._3d.L.carril === "delante" ? "atras" : m._3d?.jx ? "atras" : "delante") : "delante"; }
  /** Las posturas que se pueden (para su menú). */
  posturasDe(m) { const S = m._3d; if (!S || !this.es(S.r) || m._3dOcupado) return []; const hay = S.L.postura.replace(/^abraza.$/, "abraza"); return ["ladito", "boca", "ovillo", "cabecera", ...(this.junto(m, S.r) ? ["abraza"] : [])].filter((k) => k !== hay); }

  /* ═════════ La tela ═════════ */
  _tela(r) { return (r._cob ||= { e: [HECHA, HECHA], de: [HECHA, HECHA], a: [HECHA, HECHA], t0: [0, 0], ms: [1, 1], H: new Float32Array(NX * NZ), B: new Float32Array(NX * NZ), v: 0, aire: 0 }); }
  /** Lleva la orilla de un lado (0 el de enfrente, 1 el de atrás, 2 los dos) hasta `x` en `ms`. */
  abrir(r, lado, x, ms = 500) {
    const T = this._tela(r), t = performance.now(); if (reducido() || nivel(this.j.gfx) < 1) ms = 0;
    for (const i of lado === 2 ? [0, 1] : [lado]) { T.de[i] = this._orilla(T, i, t); T.a[i] = lim(x, X0 + 20, X1 - 24); T.t0[i] = t; T.ms[i] = Math.max(1, ms); }
    if (ms) T.aire = Math.min(1, Math.abs(x - T.de[lado === 2 ? 0 : lado]) / 60); this._mover(r);
  }
  _orilla(T, i, t) { return T.de[i] + (T.a[i] - T.de[i]) * suave((t - T.t0[i]) / T.ms[i]); }
  _seMueve(T, t = performance.now()) { return t < T.t0[0] + T.ms[0] || t < T.t0[1] + T.ms[1]; }
  /** Mientras la orilla se mueve se redibuja; al terminar, si ya no hay nadie, queda tendida como siempre. */
  _mover(r) {
    const T = r._cob, j = this.j; if (T.raf) return;
    const paso = () => {
      T.raf = 0; if (!j.vivo || !j.objs.has(r.o.id)) return; const mueve = this._seMueve(T), t = performance.now(); if (!mueve || t - (T.tMov || 0) > 30) { T.tMov = t; this.pinta(r); }
      if (mueve) { T.raf = requestAnimationFrame(paso); return; }
      T.aire = 0; if (!this.dentro(r).length && !this._cerca(r)) this.quitar(r); else for (const m of this.dentro(r)) if (!m._3dOcupado && m._3dUlt) j._cuadro3d(m, ...m._3dUlt);
    };
    T.raf = requestAnimationFrame(paso);
  }
  /** Los que están en esta cama (y los que se están metiendo o parando de ella). */
  dentro(r) { return [this.j.yo, this.j.suyo].filter((m) => m?._3d?.r.o.id === r.o.id && m._3dUlt && !m.n.hidden); }
  /** Lo alto de la cama (en la pantalla) a lo largo `x`, con todo y lo que se abulta la cobija: ahí se echa el gatito. */
  altoEn(r, x) {
    const T = r?._cob, alto = T?.vol?.H ? T.vol.H * 4 : r?.vol?.H ? r.vol.H * 4 : r?.d.h || 0, i = lim(Math.floor((Math.abs(x) - X0) / P), 0, NX - 1); let h = 0; if (T) for (const k of [16, 20, 24]) h += T.H[k * NX + i] / 3;
    return alto - YC + 20 * E + h;   // (a 20 de la orilla de enfrente)
  }
  _cerca(r) { return r._cob && (r._cob.a[0] > HECHA + 1 || r._cob.a[1] > HECHA + 1); }
  quitar(r) { const T = r._cob; r.fr?.classList.remove("con-tela"); if (!T) return; cancelAnimationFrame(T.raf); T.cv?.remove(); r._cob = null; }

  /** La forma: lo que levanta cada cuerpo, la tela que cae alrededor (no baja más de lo que da la tela) y su orilla. */
  _forma(r, T) {
    const { H, B } = T, t = performance.now(); B.fill(0);
    for (let i = 0; i < 2; i++) T.e[i] = this._orilla(T, i, t);
    for (const m of this.dentro(r)) {
      const [pose, ancla, a3, yaw] = m._3dUlt, S = m._3d; if (a3 === "cadera" && !S.L.sentado) continue;
      const fuera = !!S.L.sentado;   // (sentado, el cuerpo y los brazos van por encima; y al estirarse, los brazos salen)
      cuerpoEn(S.M, pose, { ancla, ancla3d: a3, yaw, cel: S.cel }, (x, y, z, b) => {
        if (b <= 5 && (fuera || (b > 1 && y < YC - 32))) return;
        const i = Math.floor((x - X0) / P), k = Math.floor((z - Z0) / P); if (i < 0 || k < 0 || i >= NX || k >= NZ) return; const h = YC - y + 2.4, q = k * NX + i; if (h > B[q]) B[q] = h;
      });
    }
    // Cae alrededor: de ida y de vuelta, bajando a lo más esto por cuadrito (de los puntos del cuerpo sale una sola loma).
    const c1 = 2.5, c2 = 3.5, A = (T.A ||= new Float32Array(NX * NZ));
    const junta = (D, F, f) => { for (let k = 0; k < NZ; k++) for (let i = 0; i < NX; i++) { let v = f ? 0 : -1, n = 0; for (let b = Math.max(0, k - 1); b <= Math.min(NZ - 1, k + 1); b++) for (let a = Math.max(0, i - 1); a <= Math.min(NX - 1, i + 1); a++) { const h = F[b * NX + a]; if (f) { v += h; n++; } else if (h > v) v = h; } D[k * NX + i] = f ? v / n : v; } };
    junta(H, B, false); B.set(H);
    for (let k = 0; k < NZ; k++) for (let i = 0; i < NX; i++) { const q = k * NX + i; let h = H[q]; if (i) h = Math.max(h, H[q - 1] - c1); if (k) { h = Math.max(h, H[q - NX] - c1); if (i) h = Math.max(h, H[q - NX - 1] - c2); if (i < NX - 1) h = Math.max(h, H[q - NX + 1] - c2); } H[q] = h; }
    for (let k = NZ - 1; k >= 0; k--) for (let i = NX - 1; i >= 0; i--) { const q = k * NX + i; let h = H[q]; if (i < NX - 1) h = Math.max(h, H[q + 1] - c1); if (k < NZ - 1) { h = Math.max(h, H[q + NX] - c1); if (i < NX - 1) h = Math.max(h, H[q + NX + 1] - c2); if (i) h = Math.max(h, H[q + NX - 1] - c2); } H[q] = h; }
    // La tela no se marca tanto como el cuerpo: se redondea; y junto a su orilla baja sobre el cuello.
    for (let v = 0; v < 2; v++) { junta(A, H, true); junta(H, A, true); }
    for (let k = 0; k < NZ; k++) { const e = this._en(T, k); for (let i = 0; i < NX; i++) { const q = k * NX + i, d = X0 + i * P - e; let h = Math.max(H[q], B[q] - 4); if (d >= 0 && d < 16) h *= 0.52 + 0.48 * suave(d / 16); H[q] = h; } }
    // El aire que se le mete al jalarla: una ola que corre hacia los pies.
    if (T.aire) { const u = Math.max(...[0, 1].map((i) => ((t - T.t0[i]) / T.ms[i] < 1 ? (t - T.t0[i]) / T.ms[i] : 0))); if (u) for (let k = 0; k < NZ; k++) { const e = this._en(T, k); for (let i = 0; i < NX; i++) { const d = X0 + i * P - e; if (d > 0) H[k * NX + i] += T.aire * 9 * Math.sin(Math.PI * u) * Math.exp(-(((d - 14 - u * 70) / 20) ** 2)); } } }
  }
  /** La orilla en cada renglón de lo hondo (de un lado al otro, suave, con su caída en medio). */
  _en(T, k) { const u = suave((k / (NZ - 1) - 0.28) / 0.44); return T.e[0] + (T.e[1] - T.e[0]) * u; }

  /** La tela vista desde `g`. Se guarda ya dibujada: al respirar vuelve a las mismas formas, así que casi nunca se recalcula. */
  _dibuja(r, g, gb, vg = null) {
    const T = this._tela(r), t = performance.now(), n2 = (v, q) => Math.round(v / q), f = [0, 1].map((i) => (t - T.t0[i]) / T.ms[i]).filter((u) => u < 1);
    let k = `${g}|${gb ? 1 : 0}|${colorDe(r.d, r.o.e || {})}|${n2(this._orilla(T, 0, t), 1)}|${n2(this._orilla(T, 1, t), 1)}|${T.aire && f.length ? n2(Math.max(...f), 0.04) : ""}|${vg?.OW ?? ""}`;
    for (const m of this.dentro(r)) { const [p, a, a3, yaw] = m._3dUlt; k += `|${m._3d.clave}${m._3d.L.sentado ? 1 : 0}${a3}${yaw}:${a.map((v) => n2(v, 0.5))}:`; for (const x in p) if (x !== "cabezaGiro" && x !== "cabezaY" && x !== "cabezaX" && x !== "util") k += x[0] + x.length + x.at(-1) + n2(+p[x] || 0, x === "respira" ? 0.5 : 3) + ","; }
    const G = (T.hechas ||= new Map()); let V = G.get(k);
    if (V) { G.delete(k); G.set(k, V); return V; }
    V = this._dibujaYa(r, g, gb, vg); G.set(k, V); if (G.size > 14) G.delete(G.keys().next().value);
    return V;
  }
  /** Dibuja la tela: su lienzo, su lugar y su hondura. */
  _dibujaYa(r, g, gb, vg = null) {
    const T = this._tela(r), d = r.d, C = colorDe(d, r.o.e || {}); this._forma(r, T);
    if (T.color !== C) { T.color = C; T.pal = TONOS.map((k) => aRGB(tono(C, k))); T.sab = SABANA.map(aRGB); T.lado = costadoCama(false); T.con = costadoCama(true); T.palL = null; }
    const { H, B } = T, co = Math.round(Math.cos((g * Math.PI) / 180)), si = Math.round(Math.sin((g * Math.PI) / 180));
    const esq = [[X0, Z0], [X1, Z0], [X0, -Z0], [X1, -Z0]].map(([x, z]) => [x * co - z * si, x * si + z * co]), xa = Math.min(...esq.map((q) => q[0])), xb = Math.max(...esq.map((q) => q[0])), za = Math.min(...esq.map((q) => q[1])), zb0 = Math.max(...esq.map((q) => q[1]));
    let hm = 6; for (let q = 0; q < H.length; q++) if (H[q] > hm) hm = H[q];
    const x0 = xa, y0 = Math.floor((YC - hm - 8 - zb0 * E) / P) * P, W = Math.round((xb - xa) / P), Hh = Math.ceil((YC + 52 - za * E - y0) / P), n = W * Hh;
    const px = new Uint8ClampedArray(n * 4), zb = new Float32Array(n).fill(1e9), G = gb ? { nor: new Int8Array(n * 3), mat: new Uint8Array(n), uv: new Int16Array(n * 2), tela: new Uint8Array(n).fill(1) } : null, fu = gb ? 3 : 4.4;
    let v = 7;
    // (La cabecera, si queda enfrente, la tapa.)
    const detras = vg?.zb && g ? (i, j, Z) => { const a = Math.floor((x0 + (i + 0.5) * P) / 4 - vg.x0) + 1, b = Math.floor((y0 + (j + 0.5) * P) / 4 - vg.y0) + 1; if (a < 0 || b < 0 || a >= vg.OW || b >= vg.OH) return false; const z = vg.zb[b * vg.OW + a]; return z < 1e8 && z * 4 < Z - 5; } : null;
    const pon = (i, j, Z, c, nx, ny, nz) => { if (i < 0 || j < 0 || i >= W || j >= Hh || detras?.(i, j, Z)) return; const q = j * W + i; px[q * 4] = c[0]; px[q * 4 + 1] = c[1]; px[q * 4 + 2] = c[2]; px[q * 4 + 3] = 255; zb[q] = Z; if (G) { G.nor[q * 3] = nx * 127; G.nor[q * 3 + 1] = ny * 127; G.nor[q * 3 + 2] = nz * 127; G.mat[q] = MAT.tela; G.uv[q * 2] = i * 2; G.uv[q * 2 + 1] = j * 2; } };
    const celda = (i, k) => {
      const q = k * NX + i, x = X0 + (i + 0.5) * P, z = Z0 + (k + 0.5) * P, u = U0 + (i >> 1), w = Math.min(19, k >> 1), e = this._en(T, k), dd = x - e, tapada = dd >= 0;
      if (!tapada && u < 27) return;   // (la sábana y las almohadas de siempre)
      let h, tn, pal, I0 = 0;
      const abierta = e - HECHA, banda = 4 + Math.min(12, Math.max(0, abierta) * 0.2);
      if (tapada) {
        h = H[q] + 1; const doblez = dd < banda;
        if (doblez) h += 1.4 + 2.6 * Math.sin((Math.PI * (dd + 1)) / (banda + 2)) * Math.min(1, 0.4 + abierta / 30);
        if (doblez && dd < Math.max(4, banda - 2)) { pal = T.sab; tn = dd < P ? 5 : 4; } else { pal = T.pal; const ch = dd < banda + 2 ? ">" : u < 30 ? "[" : cobijaArriba(u, w, 20); tn = BASE[ch] ?? 4; }
      } else { h = 0; pal = T.sab; tn = (u * 7 + w * 3) % 13 === 0 ? 4 : 5; if (B[q] > 0) tn = 3; else if (H[q] > 1.5) tn = (i + k) % 2 || H[q] > 6 ? 3 : 4; }
      // Su normal (de la pendiente y de las arrugas que se hacen donde la tela se estira).
      let gx = 0, gz = 0;
      if (tapada) {
        gx = ((i < NX - 1 ? H[q + 1] : H[q]) - (i ? H[q - 1] : H[q])) / (2 * P); gz = ((k < NZ - 1 ? H[q + NX] : H[q]) - (k ? H[q - NX] : H[q])) / (2 * P);
        const pe = Math.min(1, Math.hypot(gx, gz) * 1.3); if (pe > 0.12) { const ar = Math.sin(x * 0.34 + z * 0.62 + Math.sin(z * 0.21) * 2.4) * pe * 0.2; gx += ar; gz += ar * 0.7; }
        if (dd < banda) gx -= 0.22 * Math.cos((Math.PI * dd) / banda);
      }
      if (G) { gx *= 1.5; gz *= 1.5; } const l = Math.hypot(gx, 1, gz), ax = -gx / l, ay = -1 / l, az = -gz / l, nx = ax * co - az * si, nz = ax * si + az * co, I = nx * LUZ[0] + ay * LUZ[1] + nz * LUZ[2] - 0.78;
      const kk = lim(Math.floor(tn + I * fu + ((i + k) % 2 ? 0.62 : 0.38)), 0, pal.length - 1), c = pal[kk];
      const X = x * co - z * si, Z = x * si + z * co, a = Math.floor((X - x0) / P), b0 = Math.floor((YC - h - Z * E - y0) / P), hf = this._vec(H, i, k, co, si, T), b1 = Math.max(b0, Math.floor((YC - (tapada ? hf : 0) - (Z - P) * E - y0) / P) - 1);
      v = (v * 31 + b0 * 7 + kk + i) | 0;
      for (let b = b0; b <= b1; b++) { const ab = b - b0 > 1 && tapada; pon(a, b, Z, ab ? pal[Math.max(0, kk - 1)] : c, nx, ab ? -0.3 : ay, ab ? -0.9 : nz); }
    };
    // De atrás hacia adelante.
    const oi = si > 0 ? -1 : 1, ok = co > 0 ? -1 : 1, I = Array.from({ length: NX }, (_, q) => (oi > 0 ? q : NX - 1 - q)), K = Array.from({ length: NZ }, (_, q) => (ok > 0 ? q : NZ - 1 - q));
    if (si) { for (const i of I) for (let k = 0; k < NZ; k++) celda(i, k); } else for (const k of K) for (let i = 0; i < NX; i++) celda(i, k);
    // El costado de enfrente: donde se hizo la cobija a un lado se ve el colchón y la madera. (Y nada de abajo se asoma.)
    // (yMax: lo más bajo que se puede ver de alguien acostado: la orilla del colchón. Así no se le asoma una mano por el costado.)
    const zl = new Float32Array(zb), e0 = this._en(T, 0), za2 = si ? -126 : -40;
    if (co > 0) {
      const yf = Math.round((YC - Z0 * E - y0) / P);
      for (let i = 0; i < NX; i++) {
        const x = X0 + (i + 0.5) * P, u = U0 + (i >> 1), abierto = x < e0;
        for (let b = 0; b < 26; b++) {
          const j = yf + b; if (j >= Hh) break; zl[j * W + i] = Z0 - 60;
          if (abierto) { const c = u >= 27 ? T.lado[b >> 1][u] : null; if (c && c !== " " && c !== ".") pon(i, j, Z0, this._pal(T, c), 0, 0, -1); }
          else if (x < e0 + 3) pon(i, j, Z0, T.pal[b % 3 ? 2 : 1], -0.5, 0, -0.8);
          else if (u < 27) { const c = T.con[b >> 1][33 + ((u - 27) % 6 + 6) % 6]; pon(i, j, Z0, BASE[c] != null ? T.pal[Math.max(0, BASE[c] - 1)] : this._pal(T, c), 0, 0, -1); }   // (jalada hasta acá)
        }
      }
    }
    const cv = document.createElement("canvas"); cv.width = W; cv.height = Hh; cv.getContext("2d").putImageData(new ImageData(px, W, Hh), 0, 0);
    const im = { cv, x: x0, y: y0, w: W * P, h: Hh * P }; if (G) im.pbr = mapasMonito(px, G, zb, W, Hh, { arriba: "lino", abajo: "lino" }, 0.3);
    const base = { x: x0, y: y0, p: P, W, H: Hh };
    return { im, tapas: { ...base, zb: zl, v: "c" + v, margen: -9, yMax: YC + 1 - za2 * E }, frente: { ...base, zb, v: "f" + v, margen: 3 } };
  }
  /** Lo alto de la tela en el cuadrito de adelante (para rellenar hasta él, sin huecos). */
  _vec(H, i, k, co, si, T) { const a = i - (si > 0 ? 1 : si < 0 ? -1 : 0), b = k - (co > 0 ? 1 : co < 0 ? -1 : 0); if (a < 0 || b < 0 || a >= NX || b >= NZ) return 0; return X0 + (a + 0.5) * P >= this._en(T, b) ? H[b * NX + a] + 1 : 0; }
  _pal(T, c) { const PL = (T.palL ||= {}); return (PL[c] ||= aRGB({ "#": "#f1eaf0", C: "#ebe3ea", k: "#b8afc4", j: "#9c93ae" }[c] || PAL[c] || "#f1eaf0")); }

  /* ═════════ En la casita ═════════ */
  /** Dibuja la cobija en su cama (debajo de los monitos, que ya saben qué les tapa). Devuelve lo que tapa. */
  pinta(r) {
    const j = this.j, D = this.dentro(r), T = this._tela(r), g = D[0]?._3d.g ?? j._giro(r.d, r.o), arte = r.n?.querySelector(":scope > .ca-obj-arte"); if (!arte) return null;
    const d = r.d, v = D[0]?._3d.v ?? T.vol, V = this._dibuja(r, g, !!j.luz2d?.on, v), im = V.im, alto = v ? v.H * 4 : d.h; if (v) T.vol = v;
    let n = T.cv; if (!n) { n = T.cv = document.createElement("canvas"); n.className = "ca-cobija"; n.setAttribute("aria-hidden", "true"); }
    if (n.parentNode !== arte) arte.insertBefore(n, arte.querySelector(":scope > .ca-mono-3d"));
    if (n.width !== im.cv.width || n.height !== im.cv.height) { n.width = im.cv.width; n.height = im.cv.height; }
    // (Si es la misma de hace un momento, ya está pintada; la luz se repasa cada ratito.)
    const t = performance.now(); if (T.ult === V && T.nPin === n && t - T.tPin < 1500 && n.isConnected) return V;
    T.nPin = n; T.tPin = t; const k = n.getContext("2d"); k.clearRect(0, 0, n.width, n.height); k.drawImage(j.luz2d?.on && im.pbr ? j.luz2d.sentado(null, im, r) : im.cv, 0, 0);
    const left = r.vg ? im.x + r.vg.ax : im.x + d.w / 2, top = r.vg ? im.y - r.vg.H * 4 + r.vg.ay : im.y - alto + d.h - (80 * E) / 2;
    Object.assign(n.style, { left: left + "px", top: top.toFixed(1) + "px", width: im.w + "px", height: im.h + "px" });
    r.fr?.classList.add("con-tela"); T.ult = V; return V;
  }
  /** Lo que tapa a este monito ahorita (lo llama _cuadro3d antes de pintarlo). */
  tapasDe(m, r, g) {
    const j = this.j, V = this.pinta(r); if (!V) return null; return [m._3dUlt[2] === "centro" || m._3d.L.sentado ? V.tapas : V.frente];
  }

  /* ═════════ En el cuarto en 3D ═════════ */
  /** La pinta con la vista del 3D y deja lista su hondura para los monitos (vista3d.js). */
  pinta3d(ctx, r, g, donde, luz, v) { const V = this._dibuja(r, g, !!luz, v), im = V.im, [x, y] = donde(im); ctx.drawImage(im.cv, x, y, im.w, im.h); luz?.(im, x, y); return V; }

  /* ═════════ Acostarse ═════════ */
  /** Meterse a la cama, paso a paso. Devuelve false si lo interrumpieron. */
  async entrar(m, sec, sigue) {
    const j = this.j, S = m._3d, { r, L, cel, M } = S, lado = L.carril === "atras" ? 1 : 0, o = this.junto(m, r), Q = POSES, va = (l) => j._reproducir3d(m, l, sigue), suena = (k, v) => j.sonar(k, { volumen: v }), solo = L.carril === "solo";
    const { S1, Eo } = sec, abierta = L.ancla[0] + 6 + 4 * cel, lados = solo ? 2 : lado;
    m._3dOcupado = true;
    if (o && L.carril === "delante" && o._3d.L.carril !== "atras") { this.recorrer(o, "atras"); if (Math.random() < 0.7) setTimeout(() => j.vivo && j._globo(o, elige(["Ven, te hago campito", "Aquí está calientito", "Ven, acurrúcate"]), 1700, { bajito: true }), 200); }
    // Llega, y viendo a la cama hace la cobija a un lado.
    if (!(await va([...sec.camina, [Q.parado, S1, "cadera", 180, 130]]))) return false;
    this.abrir(r, lados, abierta, 560); suena("cobija", 0.6);
    if (!(await va([[Q.parado, S1, "cadera", 180, 70], [{ ...Q.parado, brazo: 58, codo: 22, tronco: -20, rodilla: 6 }, S1, "cadera", 176, 260], [{ ...Q.parado, brazo: 74, codo: 8, tronco: -24, rodilla: 8 }, S1, "cadera", 158, 260], [Q.parado, S1, "cadera", 160, 120]]))) return false;
    // Se da la vuelta y se sienta en la orilla.
    if (!(await va([[Q.parado, S1, "cadera", 160, 70], [Q.parado, S1, "cadera", 90, 90], [Q.parado, S1, "cadera", 20, 90], ...sec.baja, [Q.sentado, [Eo[0], Eo[1] + 0.8 * cel, Eo[2]], "cadera", 0, 90], [Q.sentado, Eo, "cadera", 0, 160]]))) return false;
    // Esponja su almohada (dos palmaditas); si trae sueño, bosteza.
    const vol = { ...Q.sentado, brazo: 62, codo: 24, tronco: -6 };
    if (!(await va([[Q.sentado, Eo, "cadera", 0, 90], [vol, Eo, "cadera", 62 * -1, 190]]))) return false;
    for (let i = 0; i < 2; i++) { suena("almohada", 0.55 - i * 0.12); if (!i) this._pluma(m, r); if (!(await va([[vol, Eo, "cadera", -62, 70], [{ ...vol, brazo: 40, codo: 12, tronco: -13 }, Eo, "cadera", -62, 90], [{ ...vol, brazo: 70, codo: 30 }, Eo, "cadera", -62, 110]]))) return false; }
    if (Math.random() < (j.esNoche?.() ? 0.6 : 0.3)) { m._cara3d = "bostezo"; suena("bostezo", 0.4); const ok = await va([[vol, Eo, "cadera", -40, 120], [{ ...Q.sentado, brazoD: 96, codoD: 128, tronco: 8, respira: 1 }, Eo, "cadera", 0, 620], [Q.sentado, Eo, "cadera", 0, 150]]); m._cara3d = null; if (!ok) return false; }
    // Sube las piernas y se va recostando; las piernas se meten debajo de la cobija.
    const F = { ...L.pose, ...(L.sentado ? {} : { voltea: 40, brazo: 20, codo: 30, brazoD: 20, codoD: 30, brazoI: 20, codoI: 30 }) }, C0 = [Eo[0], Eo[1] - (M.cadera - M.centro) * cel, Eo[2]], ha = (t, tz, alza = 0) => [C0[0] + (L.ancla[0] - C0[0]) * t, C0[1] + (L.ancla[1] - C0[1]) * Math.sqrt(t) - alza, C0[2] + (L.ancla[2] - C0[2]) * tz];
    m._cara3d = "normal"; suena("cobija", 0.3);
    if (L.sentado) { if (!(await va([[Q.sentado, Eo, "cadera", 0, 80], [{ ...Q.sentado, muslo: 96, rodilla: 40 }, [(Eo[0] + L.ancla[0]) / 2, Eo[1] - 2 * cel, (Eo[2] + L.ancla[2]) / 2], "cadera", 45, 220], [L.pose, L.ancla, "cadera", 90, 200], [L.pose, L.ancla, "cadera", 90, 0]]))) return false; }
    else if (!(await va([[Q.sentado, Eo, "cadera", 0, 60], [{ ...Q.medio, muslo: 66, rodilla: 56, rodar: -18, voltea: 8 }, ha(0.3, 0.4, 3), "centro", 0, 170], [{ ...Q.medio, muslo: 46, rodilla: 46, rodar: -48, voltea: 20 }, ha(0.62, 0.75, 2), "centro", 0, 170], [{ ...F, rodar: -78 }, ha(0.9, 1), "centro", 0, 150], [F, L.ancla, "centro", 0, 60], [{ ...F, respira: 1 }, L.ancla, "centro", 0, 160]]))) return false;
    // Agarra la cobija y la jala hasta el pecho.
    const baja = { ...F, brazo: 34, codo: 4, brazoD: 34, codoD: 4, brazoI: 30, codoI: 6, tronco: (F.tronco || 0) - 8 }, sube = { ...F, brazo: 60, codo: 118, brazoD: 60, codoD: 118, brazoI: 58, codoI: 116 };
    if (!L.sentado && !(await va([[F, L.ancla, "centro", 0, 60], [baja, L.ancla, "centro", 0, 260]]))) return false;
    this.abrir(r, lados, L.orilla, 720); suena("cobija", 0.75);
    if (L.sentado) { if (!(await va([[L.pose, L.ancla, "cadera", 90, 80], [{ ...L.pose, brazo: 62, codo: 10, tronco: -6 }, L.ancla, "cadera", 90, 280], [L.pose, L.ancla, "cadera", 90, 200]]))) return false; m._cara3d = null; return true; }
    if (!(await va([[baja, L.ancla, "centro", 0, 90], [sube, L.ancla, "centro", 0, 620], [sube, L.ancla, "centro", 0, 200]]))) return false;
    // Se menea hasta quedar a gusto y se acurruca.
    const me = (a, dx, cy) => [{ ...L.pose, rodar: L.pose.rodar + a, cabezaY: cy, voltea: (L.pose.voltea || 0) + 14 - Math.abs(a) }, [L.ancla[0] + dx * cel, L.ancla[1], L.ancla[2]], "centro", 0, 190];
    suena("cobija", 0.25); m._cara3d = "sonriente";
    if (!(await va([[sube, L.ancla, "centro", 0, 120], me(5, 0.5, 0), me(-4, -0.5, 0.5), me(2, 0.3, 0), [{ ...L.pose, respira: 1 }, L.ancla, "centro", 0, 420], [L.pose, L.ancla, "centro", 0, 0]]))) return false;
    m._cara3d = null; m._despierto = performance.now() + 5200 + Math.random() * 3600; if (o) this._buenasNoches(m, o, r); else if (Math.random() < 0.6) j._globo(m, elige(["Ay, qué rico", "Qué calientito", "Mmm… mi camita"]), 1700, { bajito: true });
    return true;
  }
  /** Una plumita que sale de la almohada y cae meciéndose. */
  _pluma(m, r) { if (reducido()) return; const j = this.j, { c } = enCuarto(r.gx); if (c === j.vistaCuarto) j.particulas("pluma", { gx: r.gx - 52 * (r.o.f ? -1 : 1), y: r.o.y - 66, prof: r.o.y }, 0, 0, 1); }
  /** Los dos acostados: se dan las buenas noches (bajito) y un besito. */
  async _buenasNoches(a, b, r) {
    const j = this.j, hay = () => j.vivo && this.junto(a, r) === b && !a._3dOcupado; b._despierto = Math.max(b._despierto || 0, performance.now() + 9000); a._despierto = performance.now() + 11000;
    await j.esperar(500); if (!hay()) return; const noche = j.esNoche?.();
    await j._globo(a, elige(noche ? ["Buenas noches, mi amor", "Descansa, corazón", "Que sueñes bonito"] : ["Una siestita contigo", "Qué rico estar así", "Aquí me quedo contigo"]), 1900, { bajito: true }); await j.esperar(350); if (!hay()) return;
    await j._globo(b, elige(noche ? ["Sueña conmigo", "Buenas noches, te amo", "Tú también, mi vida"] : ["No te muevas de aquí", "Cinco minutitos más", "Te amo"]), 1900, { bajito: true }); if (!hay()) return;
    j.particulas("corazon", { gx: (a.gx + b.gx) / 2 - 20, y: r.o.y - 92 }, 0, 0, 2); j.sonar("beso", { volumen: 0.3 });
    if (!a._posturaElegida && !b._posturaElegida && Math.random() < 0.65) { await j.esperar(700); if (hay()) { this.postura(b, "abraza"); this.postura(a, "abraza"); } }
  }
  /** Pasarse a otro lugar de la cama (hacer campito, o estirarse al quedarse solo), arrastrando la cobija. */
  recorrer(m, carril, ya = false) { const S = m._3d; if (!S || !this.es(S.r)) return; let k = S.L.postura.replace(/^abraza.$/, "abraza"); if (carril === "solo" && k === "abraza") { k = "ladito"; m._postura = "normal"; } return this._pasar(m, this.lugar(S, S.L, carril, k), ya); }
  /** Cambiar de postura en la cama. */
  postura(m, k, ya = false) { const S = m._3d; if (!S) return; if (k === "normal") k = "ladito"; if (k === "abraza" && !this.junto(m, S.r)) k = "ladito"; m._postura = k === "ladito" ? "normal" : k; return this._pasar(m, this.lugar(S, S.L, S.L.carril, k), ya); }
  async _pasar(m, L, ya) {
    const j = this.j, S = m._3d, de = m._3dUlt, tk = m._t3, lado = L.carril === "atras" ? 1 : L.carril === "solo" ? 2 : 0; S.L = S.Lv = L; m._carril = L.carril;   // (y lo recuerda, por si el cuarto se vuelve a pintar)
    const sigue = () => m._t3 === tk && m._3d === S && S.L === L && j.vivo;
    const fin = () => { m._3dBase = [L.pose, L.ancla, L.ancla3d, L.yaw]; };
    if (ya || !de || reducido() || nivel(j.gfx) < 1) { this.abrir(S.r, lado, L.orilla, 0); fin(); j._cuadro3d(m, L.pose, L.ancla, L.ancla3d, L.yaw); return; }
    m._3dOcupado = true; m._despierto = Math.max(m._despierto || 0, performance.now() + 3200); m._cara3d = L.sentado ? "normal" : "medio"; j.sonar("cobija", { volumen: 0.35 });
    try {
      const [p0, a0, t0, y0] = de, mez = (t) => a0.map((v, i) => v + (L.ancla[i] - v) * t), l = [];
      if (t0 === L.ancla3d) { this.abrir(S.r, lado, L.orilla, 760); const a = mez(0.5); a[1] -= S.cel; l.push([p0, a0, t0, y0, 260], [{ ...L.pose, rodar: (L.pose.rodar || 0) + 5, voltea: (L.pose.voltea || 0) + 12 }, a, t0, L.yaw, 300], [{ ...L.pose, rodar: (L.pose.rodar || 0) - 3 }, L.ancla, t0, L.yaw, 200], [L.pose, L.ancla, t0, L.yaw, 0]); }
      else {
        // (De acostado a sentado en la cama, o al revés: se incorpora apoyándose en los codos.)
        const dC = (S.M.cadera - S.M.centro) * S.cel, sienta = L.sentado, q = sienta ? L : { ancla: a0, pose: p0 }, w = sienta ? { ancla: a0, pose: p0 } : L, f = (t) => [q.ancla[0] + (w.ancla[0] - q.ancla[0]) * t - Math.sin((1 - t) * 1.2) * 4, q.ancla[1] - dC * (1 - t) + (w.ancla[1] - q.ancla[1]) * t, L.ancla[2]];
        const c = [[{ ...DE.boca, muslo: 60, rodilla: 20, musloD: 60, rodillaD: 20, rodar: -30, voltea: 62 }, f(0.25), "centro", 0, 220], [{ ...DE.boca, muslo: 36, rodilla: 20, musloD: 36, rodillaD: 20, rodar: -62, voltea: 56 }, f(0.6), "centro", 0, 220]];
        this.abrir(S.r, lado, L.orilla, 700); l.push([p0, a0, t0, y0, 200], ...(sienta ? c.reverse() : c), [L.pose, L.ancla, L.ancla3d, L.yaw, 200], [L.pose, L.ancla, L.ancla3d, L.yaw, 0]);
      }
      await j._reproducir3d(m, l, sigue);
    } finally { if (m._3d === S && S.L === L) { m._3dOcupado = false; m._cara3d = null; fin(); j._cuadro3d(m, L.pose, L.ancla, L.ancla3d, L.yaw); const o = this.junto(m, S.r); if (o && !o._3dOcupado && o._3dUlt) j._cuadro3d(o, ...o._3dUlt); } }
  }

  /* ═════════ Levantarse ═════════ */
  async salir(m, sec, sigue) {
    const j = this.j, S = m._3d, { r, L, cel, M } = S, Q = POSES, va = (l) => j._reproducir3d(m, l, sigue), de = m._3dUlt, lado = L.carril === "atras" ? 1 : L.carril === "solo" ? 2 : 0, { S1, Eo } = sec, C0 = [Eo[0], Eo[1] - (M.cadera - M.centro) * cel, Eo[2]], ha = (t, tz, alza = 0) => [C0[0] + (L.ancla[0] - C0[0]) * t, C0[1] + (L.ancla[1] - C0[1]) * Math.sqrt(t) - alza, C0[2] + (L.ancla[2] - C0[2]) * tz], prisa = !!m._trasLevantar, brinco = L.carril === "atras" && this.junto(m, r) ? 5 * cel : 0;
    m._despierto = 1e12;
    if (!prisa && !L.sentado) {
      // Abre los ojos y se estira con los brazos para arriba, bostezando.
      m._cara3d = "medio"; if (!(await va([[...de.slice(0, 4), 260], [{ ...L.pose, voltea: 40 }, L.ancla, "centro", 0, 240]]))) return false;
      m._cara3d = "bostezo"; j.sonar("bostezo", { volumen: 0.35 }); const es = { ...DE.boca, voltea: 46, brazo: 158, codo: 26, brazoD: 166, codoD: 20, brazoI: 158, codoI: 30, muslo: 0, rodilla: 0, musloD: 0, rodillaD: 0, tronco: 7, respira: 1 };
      if (!(await va([[{ ...L.pose, voltea: 40 }, L.ancla, "centro", 0, 260], [es, L.ancla, "centro", 0, 520], [{ ...es, brazo: 164, codoD: 8 }, L.ancla, "centro", 0, 200]]))) return false;
    }
    m._cara3d = "normal"; this.abrir(r, lado, L.ancla[0] + 6 + 5 * cel, prisa ? 260 : 520); j.sonar("cobija", { volumen: 0.6 });
    const U = m._3dUlt, sube = L.sentado ? [[...U.slice(0, 4), 80], [{ ...Q.sentado, muslo: 96, rodilla: 40 }, [(Eo[0] + L.ancla[0]) / 2, Eo[1] - 2 * cel - brinco, (Eo[2] + L.ancla[2]) / 2], "cadera", 45, 220]]
      : [[...U.slice(0, 4), prisa ? 120 : 300], [{ ...L.pose, voltea: 30, brazo: 60, codo: 20, brazoD: 60, codoD: 20, brazoI: 60, codoI: 20 }, L.ancla, "centro", 0, 160], [{ ...Q.medio, muslo: 46, rodilla: 46, rodar: -48, voltea: 18 }, ha(0.62, 0.75, 2 + brinco), "centro", 0, 150], [{ ...Q.medio, muslo: 66, rodilla: 56, rodar: -18, voltea: 8 }, ha(0.3, 0.4, 3 + brinco), "centro", 0, 150]];
    if (!(await va([...sube, [Q.sentado, Eo, "cadera", 0, prisa ? 60 : 260], ...(prisa ? [] : [[{ ...Q.sentado, brazoD: 84, codoD: 122, tronco: 0 }, Eo, "cadera", 0, 200], [{ ...Q.sentado, brazoD: 90, codoD: 126, tronco: -2 }, Eo, "cadera", 0, 130], [{ ...Q.sentado, brazoD: 84, codoD: 122, tronco: 0 }, Eo, "cadera", 0, 160]])]))) return false;
    this.tender(r, m); m._cara3d = null;
    return va([[Q.sentado, Eo, "cadera", 0, 90], [{ ...Q.sentado, tronco: -16, brazo: 34 }, Eo, "cadera", 0, 120], ...[...sec.baja].slice(0, 3).reverse(), [Q.parado, S1, "cadera", 0, 80], ...sec.deSilla]);
  }
  /** Se fue: la cobija regresa a su lugar; y quien se queda se acomoda a sus anchas. */
  tender(r, m = null) {
    const o = m ? this.junto(m, r) : this.dentro(r)[0]; this.j.sonar("cobija", { volumen: 0.3 });
    if (!o) { this.abrir(r, 2, HECHA, 900); return; }
    if (o._3d.L.carril === "solo") return;
    this.abrir(r, o._3d.L.carril === "atras" ? 0 : 1, o._3d.L.orilla, 800);
    const T = this._tela(r), pasa = () => { if (!this.j.vivo || o._3d?.r.o.id !== r.o.id || o.accion !== "dormido" || this.junto(o, r)) return; if (o._3dOcupado) { T.tS = setTimeout(pasa, 1200); return; } this.recorrer(o, "solo"); };
    clearTimeout(T.tS); T.tS = setTimeout(pasa, 2600);
  }
}

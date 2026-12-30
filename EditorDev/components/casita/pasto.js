/**
 * (Fase 129) EL PASTO DE VERDAD: miles de matas en el jardín, cada una con su resorte, dibujadas en pixel (los mismos
 * cuadritos de 3 del terreno).
 *
 *   · Cada mata tiene su lugar, su alto, su tono y su ritmo (salen de una semilla: es el mismo jardín en los dos
 *     teléfonos). El viento (viento.js) la empuja y ella regresa como resorte: por eso las ráfagas se ven CRUZAR el pasto.
 *   · Al pasar tu monito, tu amorcito, el gatito o la pelota, el pasto se abre y se queda aplastado un ratito: se ve por
 *     dónde caminaron. Lo que queda delante de los pies se dibuja encima de ellos (y del tronco de los árboles y las
 *     patas de los muebles), así todo queda metido en el pasto y no pegado encima.
 *   · Hay de varios: pasto corto, pasto alto con espigas en el prado, margaritas, amapolas, lavanda, tulipanes, dientes
 *     de león (sueltan sus semillas con el viento o si los pisas, y vuelven a salir), tules en la orilla del agua y, en
 *     el huerto, lechugas, zanahorias, fresas y girasoles.
 *   · Un solo lienzo chiquito con lo que se ve (en un teléfono, como 170 × 340 cuadritos), a unos 20 cuadros por segundo;
 *     si el teléfono va lento, baja solo. Con «menos movimiento» o en Máximo rendimiento se dibuja quieto.
 */
import { el } from "../ui.js";
import { MAPA, T, terreno, tipoEn, hash, ruido, ESCENARIO, MEDIDAS, ES_ARBOL, FACHADA } from "./exterior.js";

const S = MAPA.px, Y0 = MAPA.fondo - 12, W = Math.ceil(MAPA.w / S), H = Math.ceil((MAPA.alto - Y0) / S);
/** Los tipos de mata. */
export const M = { CORTO: 0, ALTO: 1, MARGARITA: 2, AMAPOLA: 3, LAVANDA: 4, TULIPAN: 5, DIENTE: 6, TULE: 7, LECHUGA: 8, ZANAHORIA: 9, FRESA: 10, GIRASOL: 11, TREBOL: 12 };
const ALTO_MAX = 21;   // (lo más alto que crece algo, en cuadritos: para lo que se dibuja delante de los pies)

/* ── Colores: de la raíz a la punta (6 tonos), para cada variante; y cada una en la sombra de un árbol ── */
const abgr = (h, k = 1) => { const n = parseInt(h.slice(1), 16), c = (v) => Math.max(0, Math.min(255, Math.round(v * k))); return ((255 << 24) | (c(n & 255) << 16) | (c((n >> 8) & 255) << 8) | c(n >> 16)) >>> 0; };
const VERDES = [
  ["#347a40", "#44904a", "#58a657", "#70bd68", "#8fd381", "#b6ec9f"],   // el del jardín
  ["#2f7345", "#3d8a50", "#4f9f60", "#66b573", "#86cb8d", "#aee5b0"],   // más fresco
  ["#4a8038", "#5f9844", "#79b052", "#95c565", "#b3d97f", "#d3eda2"],   // más soleado
  ["#6a7f38", "#869845", "#a3b055", "#bfc56a", "#d8d886", "#efeab0"],   // seco (las espigas del prado)
];
const N_TONO = 6, LUT = new Uint32Array(VERDES.length * 2 * N_TONO);
VERDES.forEach((v, a) => v.forEach((c, k) => { LUT[(a * 2) * N_TONO + k] = abgr(c); LUT[(a * 2 + 1) * N_TONO + k] = abgr(c, 0.8); }));
const COL = (() => {
  const o = {};
  for (const [k, l] of Object.entries({
    petalo: ["#ffffff", "#e3e6f2"], centro: ["#ffd34d", "#e0a52c"], amapola: ["#f2524f", "#c9333c", "#ff8a78", "#3a2030"], lavanda: ["#a07ce0", "#7f5cc4", "#c9aef7"], tulipan: ["#ff8fb4", "#e8638f", "#ffc4d8"],
    tulipan2: ["#ffd36b", "#f0ad3c", "#ffeab0"], diente: ["#ffffff", "#e9edf6", "#cfd6e4"], botoncito: ["#ffd84a", "#eeb52c"], tallo: ["#3f8a45", "#5aa655"], tule: ["#7a4a2c", "#5a3420", "#a06a42"], hojatule: ["#3f7a4e", "#569662", "#77b57c", "#9ccf98"],
    espiga: ["#d9bf73", "#b99a50", "#f2dfa0"], lechuga: ["#4f9a3e", "#74bd4f", "#a3da70", "#cdf09a"], zanahoria: ["#3f8f3f", "#5cae4d", "#82cc66", "#f08a3a"], fresa: ["#3c8a43", "#59a854", "#e23b4a", "#ff8b8b", "#fff3f0"],
    girasol: ["#ffcf3f", "#f0a524", "#ffe68a", "#6a3f22", "#8a5630", "#4a8f42", "#69ad55"], trebol: ["#3b8a4c", "#57a861", "#7cc67f"],
  })) o[k] = [l.map((c) => abgr(c)), l.map((c) => abgr(c, 0.8))];
  return o;
})();
/** Las formas del pasto: cada hojita = [de dónde sale, hacia dónde se inclina, qué tan alta]. */
const FORMAS = [
  [[-1, -1.6, 0.7], [0, 0.2, 1], [1, 1.5, 0.78]], [[-1, -0.6, 0.85], [0, -1.4, 0.55], [1, 1.1, 1]], [[0, -1.1, 1], [1, 0.9, 0.7]], [[-1, -1.8, 0.62], [0, 0.7, 1], [2, 1.9, 0.6]],
  [[-1, -0.9, 1], [1, 1.7, 0.66]], [[-2, -1.7, 0.55], [0, -0.3, 0.92], [1, 0.9, 1], [2, 2, 0.5]],
];

/** Seno en tabla (256 pasos): miles de matas por cuadro. */
const SEN = Float32Array.from({ length: 256 }, (_, i) => Math.sin((i / 256) * Math.PI * 2)), VUELTA = 256 / (Math.PI * 2);
/** Una mata de pasto ya doblada, como sello: [dx, dy, color, …]. Se hace la primera vez y se guarda (forma × alto × tono × doblez). */
const DOBLA = 20, SELLOS = new Array(6 * 16 * VERDES.length * 2 * (DOBLA * 2 + 1));
function sello(forma, al, base, q0) {
  const k = ((forma * 16 + al) * VERDES.length * 2 + base / N_TONO) * (DOBLA * 2 + 1) + q0 + DOBLA; let L = SELLOS[k]; if (L) return L;
  const B = q0 / 10, F = FORMAS[forma], m = new Map(), baja = 1 - Math.min(0.74, Math.abs(B) * 0.17), brillo = B > 0.5 || B < -0.7 ? 1 : 0, C = COL.espiga[(base / N_TONO) & 1], pon = (i, j, c) => m.set(i + "," + j, [i, j, c]);
  for (let q = 0; q < F.length; q++) {
    const [d, lean, kk] = F[q], a = Math.max(2, Math.round(al * kk)); let ax = 0, ay = 0;
    for (let s = 0; s < a; s++) { const f = s / a; ax = Math.round(d + lean * f * (al > 7 ? 1.5 : 1) + B * f * f * 0.8 * a); ay = Math.round(-s * baja); let z = (f * 4.6) | 0; if (s === a - 1) z = Math.max(z, 3); z += f > 0.45 ? brillo : 0; if (q === 1 && f > 0.3) z++; pon(ax, ay, LUT[base + Math.min(5, z)]); }
    if (al >= 9 && q === (forma & 1)) { pon(ax, ay, C[0]); pon(ax, ay - 1, C[2]); pon(ax + (B > 0.2 ? 1 : 0), ay - 2, C[0]); pon(ax + (B > 0 ? 1 : -1), ay, C[1]); }
  }
  return (SELLOS[k] = Int32Array.from([...m.values()].flat()));
}

export class Pasto {
  constructor(patio, n) {
    this.patio = patio; this.j = patio.j; this.n = n; this.listo = false; this.total = 0;
    this.cv = el("canvas.ca-pasto", { "aria-hidden": "true" }); this.ctx = this.cv.getContext("2d"); n.append(this.cv);
    this.v = null; this.frentes = new Map(); this.pelon = new Map(); this.campo = new Float32Array(0);
  }
  /** Siembra el jardín (una vez, en pedacitos para no trabar la pantalla). */
  sembrar() {
    if (this._sembrando) return this._sembrando;
    return (this._sembrando = (async () => {
      const L = [], sombras = ESCENARIO.map((e) => { const m = MEDIDAS[e.k], rx = (ES_ARBOL.has(e.k) ? m.w * 0.36 : m.w * 0.5) / S; return [(e.x - 10) / S, (e.y - Y0 + 2) / S, rx, rx * 0.32]; });
      const enSombra = (i, j) => sombras.some(([cx, cy, rx, ry]) => ((i - cx) / rx) ** 2 + ((j - cy) / ry) ** 2 < 0.85);
      const pone = (i, j, tipo, alto, tono, forma = 0) => L.push([i, j, tipo, alto, tono, forma, enSombra(i, j) ? 1 : 0]);
      const libre = (x, y) => tipoEn(x, y) === T.PASTO && tipoEn(x, y - 5) === T.PASTO;
      let cuenta = 0;
      for (let cj = 0; cj < H / 3; cj++) {
        for (let ci = 0; ci < W / 4; ci++) {
          const a = hash(ci, cj, 201), b = hash(ci, cj, 202), i = ci * 4 + Math.floor(a * 4), j = cj * 3 + Math.floor(b * 3), x = i * S + 1.5, y = Y0 + j * S + 1.5;
          if (y > MAPA.frente + 10 || !libre(x, y)) continue;
          const prado = y > 1286, flores = x < 900 && y < 1130, c = hash(ci, cj, 203), mancha = ruido(x, y, 88, 24), claro = ruido(x, y, 40, 25);
          // (Ralo donde se pisa seguido, junto a los caminos y la casa; tupido en el prado y en las orillas del seto.)
          const junto = tipoEn(x - 16, y) !== T.PASTO || tipoEn(x + 16, y) !== T.PASTO || tipoEn(x, y + 14) !== T.PASTO;
          const tupido = prado ? 0.94 : junto ? 0.84 : flores ? 0.72 + claro * 0.3 : 0.5 + claro * 0.5;
          if (c > tupido) continue;
          const f = hash(ci, cj, 204), g = hash(ci, cj, 205), h = hash(ci, cj, 206), tono = prado ? (mancha > 0.62 ? 3 : mancha > 0.4 ? 2 : 0) : mancha > 0.6 ? 2 : mancha < 0.32 ? 1 : 0;
          // Las flores salen en manchones, no regadas parejito.
          const rico = ruido(x, y, 120, 26);
          if (f < (flores ? 0.085 : prado ? 0.06 : 0.02) * (rico > 0.55 ? 2.2 : rico > 0.4 ? 0.9 : 0.25)) {
            const cual = ruido(x, y, 150, 27), tipo = prado ? (g < 0.34 ? M.DIENTE : g < 0.62 ? M.AMAPOLA : g < 0.86 ? M.MARGARITA : M.LAVANDA) : cual < 0.36 ? M.LAVANDA : cual < 0.5 ? M.TULIPAN : g < 0.6 ? M.MARGARITA : g < 0.85 ? M.TULIPAN : M.DIENTE;
            pone(i, j, tipo, { [M.LAVANDA]: 8, [M.TULIPAN]: 7, [M.AMAPOLA]: 8, [M.DIENTE]: 7 }[tipo] + Math.floor(h * 3) || 6 + Math.floor(h * 3), tono, Math.floor(g * 97) % 6); continue;
          }
          if (!prado && f > 0.965) { pone(i, j, M.TREBOL, 3, tono); continue; }
          const alto = prado ? 5 + Math.floor(h * 4 + (mancha > 0.5 ? 3 : 0)) : junto ? 4 + Math.floor(h * 3) : 3 + Math.floor(h * 2.4);
          pone(i, j, prado && alto >= 9 ? M.ALTO : M.CORTO, alto, tono, Math.floor(g * 6));
        }
        if (++cuenta % 14 === 0) await new Promise((r) => setTimeout(r, 0));
      }
      // Los tules, en la orilla del estanque y del río (en manchones).
      for (let q = 0; q < 1500; q++) {
        const rio = q % 5 > 0, x = rio ? hash(q, 1, 211) * 2240 + 70 : 270 + hash(q, 1, 211) * 320, y = rio ? 1130 + hash(q, 2, 211) * 160 : 620 + hash(q, 2, 211) * 160;
        if (tipoEn(x, y) !== T.PASTO && tipoEn(x, y) !== T.ORILLA) continue;
        if (![[0, 11], [0, -11], [14, 0], [-14, 0]].some(([a, b]) => terreno(x + a, y + b) === T.AGUA) || ruido(x, y, 70, 28) < 0.5 || Math.abs(x - 430) < 60 && rio || Math.abs(x - FACHADA.puerta) < 80) continue;
        pone(Math.floor(x / S), Math.floor((y - Y0) / S), M.TULE, 12 + Math.floor(hash(q, 3, 211) * 8), 0, Math.floor(hash(q, 4, 211) * 6));
      }
      // El huerto: cada surco con lo suyo, y una hilera de girasoles atrás.
      for (let j = 0; j < H; j++) { if (j % 5 !== 1) continue; const y = Y0 + j * S + 1.5; if (y < 950 || y > 1092) continue; const fila = Math.floor(j / 5);
        for (let i = Math.floor(1716 / S); i < 2070 / S; i++) { const x = i * S + 1.5; if (tipoEn(x, y) !== T.SURCOS) continue; const tipo = [M.LECHUGA, M.ZANAHORIA, M.FRESA][Math.floor((x - 1720) / 116)] ?? M.FRESA, paso = tipo === M.LECHUGA ? 9 : tipo === M.ZANAHORIA ? 5 : 8; if ((i + (fila % 2) * (paso >> 1)) % paso === 2) pone(i, j, tipo, tipo === M.LECHUGA ? 5 : 6, 0, (fila * 3 + i) % 5); } }
      for (let q = 0; q < 24; q++) { const x = 1728 + q * 14 + hash(q, 1, 212) * 5, y = 944 + hash(q, 2, 212) * 5; pone(Math.floor(x / S), Math.floor((y - Y0) / S), M.GIRASOL, 14 + Math.floor(hash(q, 3, 212) * 6), 0, q % 4); }
      L.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
      const N = (this.total = L.length);
      this.x = new Int16Array(N); this.y = new Int16Array(N); this.tipo = new Uint8Array(N); this.alto = new Uint8Array(N); this.tono = new Uint8Array(N); this.forma = new Uint8Array(N); this.som = new Uint8Array(N); this.fase = new Uint8Array(N);
      this.b = new Float32Array(N); this.vel = new Float32Array(N); this.ap = new Float32Array(N); this.lado = new Int8Array(N); this.visto = new Float32Array(N);
      this.fila = new Int32Array(H + 2); let f = 0;
      for (let n = 0; n < N; n++) { const [x, y, t, al, to, fo, so] = L[n]; this.x[n] = x; this.y[n] = y; this.tipo[n] = t; this.alto[n] = al; this.tono[n] = to; this.forma[n] = fo; this.som[n] = so; this.fase[n] = Math.floor(hash(x, y, 213) * 256); while (f <= y) this.fila[f++] = n; }
      while (f < H + 2) this.fila[f++] = N;
      this.listo = true;
    })());
  }
  /** Dónde va el lienzo: lo que se ve y un poquito más de cada lado (en cuadritos). */
  _acomoda(V) {
    const m = 22, i0 = Math.max(0, Math.floor(V.L / S)), i1 = Math.min(W, Math.ceil(V.R / S)), j0 = Math.max(0, Math.floor((V.T - Y0) / S)), j1 = Math.min(H, Math.ceil((V.B - Y0) / S) + ALTO_MAX);
    if (i1 <= i0 || j1 <= j0) return false;
    const v = this.v;
    if (v && i0 >= v.i && i1 <= v.i + v.w && j0 >= v.j && j1 <= v.j + v.h && v.w - (i1 - i0) < m * 5) return true;
    const i = Math.max(0, i0 - m), j = Math.max(0, j0 - m), w = Math.min(W, i1 + m) - i, h = Math.min(H, j1 + m) - j;
    if (!v || v.w !== w || v.h !== h) { this.cv.width = w; this.cv.height = h; this.img = this.ctx.createImageData(w, h); this.buf = new Uint32Array(this.img.data.buffer); }
    this.v = { i, j, w, h, nuevo: true };
    return true;
  }
  /** Lo que pisa el pasto: quien ande por ahí (x, y del mundo del jardín, qué tan ancho, y a qué velocidad va). */
  _pisan(gente) {
    for (const g of gente) {
      const ci = g.x / S, cj = (g.y - Y0) / S, rx = (g.r || 20) / S, ry = Math.max(1.6, rx * 0.42), a = Math.max(0, Math.floor(cj - ry)), b = Math.min(H - 1, Math.ceil(cj + ry)), rap = Math.min(1.6, Math.abs(g.vx || 0) / 170 + Math.abs(g.vy || 0) / 260);
      for (let r = a; r <= b; r++) for (let n = this.fila[r]; n < this.fila[r + 1]; n++) {
        const dx = this.x[n] - ci; if (dx < -rx || dx > rx) continue;
        const dy = this.y[n] - cj, d = (dx / rx) ** 2 + (dy / ry) ** 2; if (d > 1) continue;
        const l = Math.abs(dx) < 1.5 ? (g.vx < 0 ? -1 : g.vx > 0 ? 1 : this.lado[n] || 1) : dx < 0 ? -1 : 1;
        this.lado[n] = l; const f = (g.peso ?? 1) * (1 - d * 0.55); if (f > this.ap[n]) this.ap[n] = f;
        this.vel[n] += l * (1.2 + rap * 3.4) * (1 - d);
        if (this.tipo[n] === M.DIENTE && rap > 0.15) this._soltar(n);
      }
    }
  }
  /** Un soplido en un lugar (algo que cae, un brinco, un aplauso): el pasto se abre en rueda. */
  soplo(x, y, r = 60, f = 1) {
    if (!this.listo) return;
    const ci = x / S, cj = (y - Y0) / S, rx = r / S, ry = rx * 0.5;
    for (let q = Math.max(0, Math.floor(cj - ry)); q <= Math.min(H - 1, cj + ry); q++) for (let n = this.fila[q]; n < this.fila[q + 1]; n++) { const dx = this.x[n] - ci, d = (dx / rx) ** 2 + ((q - cj) / ry) ** 2; if (d < 1) { this.vel[n] += (dx < 0 ? -1 : 1) * f * 9 * (1 - d); if (this.tipo[n] === M.DIENTE) this._soltar(n); } }
  }
  /** Un diente de león suelta sus semillas (y vuelve a salir al rato). */
  _soltar(n) {
    const t = performance.now(); if ((this.pelon.get(n) || 0) > t) return;
    this.pelon.set(n, t + 70000 + this.fase[n] * 300);
    this.semillas?.(this.x[n] * S, Y0 + this.y[n] * S, this.alto[n] * S);
  }
  /** Un cuadro: el viento y los pasos mueven cada mata, y se pinta lo que se ve. `gente`: quién pisa. */
  cuadro(V, dt, t, viento, gente, suelo) {
    if (!this.listo) { this.sembrar(); return; }
    if (!this._acomoda(V)) return;
    const v = this.v, quieto = !viento;
    if (v.nuevo) { v.nuevo = false; Object.assign(this.cv.style, { left: v.i * S + "px", top: Y0 + v.j * S + "px", width: v.w * S + "px", height: v.h * S + "px" }); }
    if (!quieto && gente.length) this._pisan(gente);
    // El viento, medido en una rejilla (cada 12 × 8 cuadritos): así miles de matas no lo preguntan una por una.
    const GX = 12, GY = 8, cw = Math.ceil(v.w / GX) + 1, ch = Math.ceil(v.h / GY) + 1; if (this.campo.length < cw * ch) this.campo = new Float32Array(cw * ch);
    if (!quieto) for (let b = 0; b < ch; b++) for (let a = 0; a < cw; a++) this.campo[b * cw + a] = viento.en((v.i + a * GX) * S, Y0 + (v.j + b * GY) * S);
    this.buf.fill(0); suelo?.(this.buf, v);
    const { x, fila, b: B, vel, ap, fase, lado, visto, tipo } = this, r0 = v.j, r1 = Math.min(H, v.j + v.h + 2), izq = v.i - 6, der = v.i + v.w + 6, h = Math.min(0.06, dt), buf = this.buf, vw = v.w, vh = v.h;
    for (let r = r0; r < r1; r++) {
      const cb = ((r - v.j) / GY) | 0;
      for (let n = fila[r], e = fila[r + 1]; n < e; n++) {
        const i = x[n]; if (i < izq || i > der) continue;
        let doblez = B[n];
        if (!quieto) {
          const f = this.campo[Math.min(ch - 1, cb) * cw + Math.max(0, Math.min(cw - 1, ((i - v.i) / GX) | 0))];
          const meta = f * (0.72 + (fase[n] & 31) * 0.014) + SEN[(t * (2.1 + (fase[n] & 15) * 0.09) * VUELTA + fase[n]) & 255] * (0.05 + f * 0.17);
          if (t - visto[n] > 0.6) { doblez = meta; vel[n] = 0; ap[n] = Math.max(0, ap[n] - (t - visto[n]) * 0.2); } else { vel[n] += ((meta - doblez) * 52 - vel[n] * 6.4) * h; doblez += vel[n] * h; if (doblez > 1.9) doblez = 1.9; else if (doblez < -1.9) doblez = -1.9; if (ap[n] > 0) ap[n] = Math.max(0, ap[n] - h * (ap[n] > 0.6 ? 0.1 : 0.26)); }
          visto[n] = t; B[n] = doblez;
          if (tipo[n] === M.DIENTE && f > 0.62 && fase[n] / 256 < f - 0.4) this._soltar(n);
        }
        // (El pasto parado se estampa; el pisado y las flores se dibujan.)
        const al = this.alto[n];
        if (tipo[n] <= M.ALTO && ap[n] < 0.04) {
          const L = sello(this.forma[n], al, (this.tono[n] * 2 + this.som[n]) * N_TONO, Math.round(doblez * 10)), px = i - v.i, py = r - v.j;
          if (px > 24 && px < vw - 24 && py > al + 3 && py < vh) { const o = py * vw + px; for (let q = 0; q < L.length; q += 3) buf[o + L[q + 1] * vw + L[q]] = L[q + 2]; }
          else for (let q = 0; q < L.length; q += 3) { const a = px + L[q], b2 = py + L[q + 1]; if (a >= 0 && a < vw && b2 >= 0 && b2 < vh) buf[b2 * vw + a] = L[q + 2]; }
        } else this._mata(n, buf, v.i, v.j, vw, vh, doblez);
      }
    }
    this.ctx.putImageData(this.img, 0, 0);
  }
  /** Una mata en el lienzo `buf` (que empieza en oi, oj y mide w × h cuadritos), con lo doblada que está. */
  _mata(n, buf, oi, oj, w, h, B) {
    const x = this.x[n] - oi, y = this.y[n] - oj, al = this.alto[n], tipo = this.tipo[n], so = this.som[n], ap = this.ap[n], la = this.lado[n] || 1, baja = 1 - Math.min(0.74, ap * 0.66 + (B < 0 ? -B : B) * 0.17);
    const base = (this.tono[n] * 2 + so) * N_TONO, brillo = B > 0.5 || B < -0.7 ? 1 : 0;
    const pon = (i, j, c) => { if (i >= 0 && i < w && j >= 0 && j < h) buf[j * w + i] = c; };
    /** El tallito de una flor: dibuja y dice dónde quedó la punta. */
    const tallo = (alto, C, dx = 0, lean = 0) => { let px = x, py = y; for (let s = 0; s < alto; s++) { const f = s / alto; px = Math.round(x + dx + lean * f + (B * f * f + la * ap * f * 0.9) * alto * 0.62); py = Math.round(y - s * baja); pon(px, py, s < 2 ? C[0] : C[1]); } return [px, py]; };
    if (tipo <= M.ALTO) {
      const F = FORMAS[this.forma[n] % 6];
      for (let q = 0; q < F.length; q++) {
        const [d, lean, k] = F[q], a = Math.max(2, Math.round(al * k)); let ax = -99, ay = -99;
        for (let s = 0; s < a; s++) {
          const f = s / a, i = Math.round(x + d + lean * f * (al > 7 ? 1.5 : 1) + (B * f * f * 0.8 + la * ap * f * 1.05) * a), j = Math.round(y - s * baja);
          if (i === ax && j === ay) continue; ax = i; ay = j;
          let z = (f * 4.6) | 0; if (s === a - 1) z = Math.max(z, 3); z += f > 0.45 ? brillo : 0; if (q === 1 && f > 0.3) z++; if (z > 5) z = 5;
          if (i >= 0 && i < w && j >= 0 && j < h) buf[j * w + i] = LUT[base + z];
        }
        // Las espigas del pasto alto.
        if (tipo === M.ALTO && q === (this.forma[n] & 1)) { const C = COL.espiga[so]; pon(ax, ay, C[0]); pon(ax, ay - 1, C[2]); pon(ax + (B > 0.2 ? 1 : 0), ay - 2, C[0]); pon(ax + (B > 0 ? 1 : -1), ay, C[1]); }
      }
      return;
    }
    const V2 = [LUT[base + 1], LUT[base + 3]];
    if (tipo === M.TULE) {
      const H4 = COL.hojatule[so], C = COL.tule[so], F = FORMAS[this.forma[n] % 6];
      for (let q = 0; q < F.length; q++) { const [d, lean, k] = F[q], a = Math.round(al * k * 0.92); for (let s = 0; s < a; s++) { const f = s / a; pon(Math.round(x + d + lean * f * 1.8 + B * f * f * a * 0.42 + la * ap * f * a * 0.5), Math.round(y - s * baja), H4[Math.min(3, (f * 3.6 + (q & 1)) | 0)]); } }
      if (this.forma[n] % 3 < 2) { const [i, j] = tallo(al, H4, 0, 0.6); for (let s = 0; s < 4; s++) { pon(i, j - s + 1, C[0]); pon(i + 1, j - s + 1, C[1]); } pon(i, j - 3, C[2]); pon(i, j - 4, H4[2]); }
      return;
    }
    if (tipo === M.LECHUGA) { const C = COL.lechuga[so], o = Math.round(B * 0.9); for (const [i, j, c] of [[-3, 0, 0], [-2, 0, 1], [-1, 0, 0], [0, 0, 1], [1, 0, 0], [2, 0, 1], [3, 0, 0], [-3, -1, 1], [-2, -1, 2], [-1, -1, 1], [0, -1, 2], [1, -1, 1], [2, -1, 2], [3, -1, 1], [-2, -2, 2], [-1, -2, 3], [0, -2, 2], [1, -2, 3], [2, -2, 1], [-1, -3, 2], [0, -3, 3], [1, -3, 2]]) pon(x + i + (j < -1 ? o : 0), y + j + (ap > 0.5 && j < -1 ? 1 : 0), C[c]); return; }
    if (tipo === M.ZANAHORIA) { const C = COL.zanahoria[so]; pon(x, y, C[3]); pon(x + 1, y, C[3]); for (const [l, k] of [[-1.8, 0.8], [0, 1], [1.8, 0.85]]) { const a = Math.round(al * k); for (let s = 1; s < a; s++) { const f = s / a, i = Math.round(x + l * f + (B * f * f * 0.6 + la * ap * f * 0.7) * a), j = Math.round(y - s * baja); pon(i, j, C[Math.min(2, (f * 3) | 0)]); if (s % 2 && s > 1) { pon(i - 1, j, C[1]); pon(i + 1, j, C[2]); } } } return; }
    if (tipo === M.FRESA) { const C = COL.fresa[so], o = Math.round(B * 0.8); for (const [i, j, c] of [[-2, 0, 0], [-1, 0, 1], [0, 0, 0], [1, 0, 1], [2, 0, 0], [-3, -1, 0], [-2, -1, 1], [-1, -1, 0], [0, -1, 1], [1, -1, 0], [2, -1, 1], [3, -1, 0], [-1, -2, 1], [0, -2, 0], [1, -2, 1]]) pon(x + i + (j < -1 ? o : 0), y + j, C[c]); const k = this.forma[n]; if (k < 4) { pon(x - 2, y, C[2]); pon(x - 2, y - 1, C[3]); } if (k % 2) { pon(x + 2, y, C[2]); pon(x + 1, y, C[2]); pon(x + 2, y - 1, C[3]); } if (k === 2) pon(x, y - 3, C[4]); return; }
    if (tipo === M.TREBOL) { const C = COL.trebol[so], o = Math.round(B * 0.7); pon(x, y, C[0]); pon(x + o, y - 1, C[1]); pon(x - 1 + o, y - 1, C[2]); pon(x + 1 + o, y - 1, C[1]); pon(x + o, y - 2, C[2]); pon(x + 2, y, C[1]); pon(x + 3, y, C[2]); pon(x + 2, y - 1, C[2]); return; }
    // Las flores: su tallo que se mece y su cabeza en la punta (más una hojita).
    if (tipo === M.GIRASOL) {
      const C = COL.girasol[so], [i, j] = tallo(al, [C[5], C[6]], 0, 0); pon(x - 1, y - 4, C[6]); pon(x - 2, y - 5, C[6]); pon(x + 1, y - 6, C[5]); pon(x + 2, y - 7, C[6]);
      for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) { const d = a * a + b * b; if (d > 11 || (d > 8 && (a + b) & 1)) continue; pon(i + a, j + b, d <= 3 ? C[d < 2 ? 4 : 3] : C[a + b < -1 ? 2 : a + b > 2 ? 1 : 0]); } return;
    }
    const [i, j] = tallo(al, V2, 0, this.forma[n] % 3 - 1); pon(x + 1, y - 1, V2[1]); pon(x - 1, y - 2, V2[0]); if (al > 6) pon(x + (this.forma[n] & 1 ? 2 : -2), y - 3, V2[1]);
    if (tipo === M.MARGARITA) { const C = COL.petalo[so]; pon(i - 1, j, C[0]); pon(i + 1, j, C[1]); pon(i, j - 1, C[0]); pon(i, j + 1, C[1]); pon(i - 1, j - 1, C[0]); pon(i + 1, j - 1, C[0]); pon(i, j, COL.centro[so][0]); }
    else if (tipo === M.AMAPOLA) { const C = COL.amapola[so]; for (const [a, b, c] of [[-2, 0, 1], [-1, 0, 0], [0, 0, 3], [1, 0, 1], [2, 0, 1], [-2, -1, 0], [-1, -1, 2], [0, -1, 0], [1, -1, 0], [2, -1, 1], [-1, -2, 0], [1, -2, 0], [0, 1, 1]]) pon(i + a, j + b, C[c]); }
    else if (tipo === M.LAVANDA) { const C = COL.lavanda[so]; for (let s = 0; s < 5; s++) { const o = Math.round(B * s * 0.16); pon(i + o, j - s, C[s & 1]); if (s < 4) pon(i + o + (s & 1 ? 1 : -1), j - s, C[s & 1 ? 1 : 2]); } }
    else if (tipo === M.TULIPAN) { const C = (this.forma[n] % 3 ? COL.tulipan : COL.tulipan2)[so]; for (const [a, b, c] of [[-1, 0, 0], [0, 0, 1], [1, 0, 1], [-1, -1, 2], [0, -1, 0], [1, -1, 1], [-1, -2, 2], [1, -2, 0], [0, -2, 1], [-1, -3, 0], [1, -3, 1]]) pon(i + a, j + b, C[c]); }
    else if (tipo === M.DIENTE) {
      if ((this.pelon.get(n) || 0) > performance.now()) { pon(i, j, COL.diente[so][2]); return; }
      if (this.forma[n] === 0) { const C = COL.botoncito[so]; pon(i, j, C[0]); pon(i - 1, j, C[1]); pon(i + 1, j, C[0]); pon(i, j - 1, C[0]); return; }
      const C = COL.diente[so]; for (const [a, b, c] of [[-1, 0, 0], [1, 0, 1], [0, -1, 2], [-1, -1, 1], [1, -1, 0], [-2, -1, 0], [2, -1, 1], [0, -2, 0], [-1, -2, 0], [1, -2, 1], [0, -3, 0], [0, 0, 2]]) pon(i + a, j + b, C[c]);
    }
  }
  /** (Sólo hasta sus pies: más abajo ya se ve el pasto de siempre y ahí va su nombre.) Lo que crece DELANTE de algo que está parado en (x, y) y mide `ancho` de base: se dibuja en su propio lienzo, encima de
   *  él. `m`: el que lo lleva (guarda su lienzo), `z`: su hondura. */
  frente(clave, x, y, ancho, z) {
    const w = Math.ceil(ancho / S) + 14, h = 12, i0 = Math.floor(x / S) - (w >> 1), jf = Math.floor((y - Y0) / S), j0 = jf - 9;
    let f = this.frentes.get(clave);
    if (!f || f.w !== w) { f?.cv.remove(); const cv = el("canvas.ca-pasto-frente", { "aria-hidden": "true", width: w, height: h, style: { width: w * S + "px", height: h * S + "px" } }), ctx = cv.getContext("2d"), img = ctx.createImageData(w, h); f = { cv, ctx, img, buf: new Uint32Array(img.data.buffer), w, lleno: false }; this.frentes.set(clave, f); this.j.mundo.append(cv); }
    f.t = this._n || 0;
    f.buf.fill(0); let hay = false; const med = w / 2 - 7;
    for (let r = Math.max(0, jf + 1); r < Math.min(H, jf + ALTO_MAX + 2); r++) for (let n = this.fila[r]; n < this.fila[r + 1]; n++) { const i = this.x[n] - i0; if (i < 7 - 3 || i > 7 + med * 2 + 3 || this.alto[n] < r - jf - 1) continue; this._mata(n, f.buf, i0, j0, w, h, this.b[n]); hay = true; }
    if (hay || f.lleno) f.ctx.putImageData(f.img, 0, 0);
    f.lleno = hay;
    const s = f.cv.style, L = this.patio.x0 + i0 * S + "px", Tp = Y0 + j0 * S + "px", Z = String(z); if (s.left !== L) s.left = L; if (s.top !== Tp) s.top = Tp; if (s.zIndex !== Z) s.zIndex = Z;
    if (f.cv.hidden === hay) f.cv.hidden = !hay;
  }
  /** Quita los lienzos de quien ya no está. */
  recoge(vivos) { for (const [k, f] of this.frentes) if (!vivos.has(k)) { f.cv.remove(); this.frentes.delete(k); } }
  limpiar() { for (const f of this.frentes.values()) f.cv.remove(); this.frentes.clear(); }
}

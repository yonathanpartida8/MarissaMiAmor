/**
 * (Fase 129) LO QUE EL VIENTO MECE: las cosas de afuera (jardín y terraza) ya no son una estampa. Cada una se mueve como lo que es:
 *
 *   · Las plantas y los árboles que pusieron se doblan desde su maceta o su tronco, y sus hojas tiritan por ramitas.
 *   · Lo que cuelga (banderines, foquitos, guirnaldas, atrapasueños, el columpio, los faroles de papel) se va como péndulo.
 *   · Las telas (hamaca, sombrilla, la ropa del tendedero) se inflan y ondean por la orilla, donde nada las detiene.
 *   · El rehilete gira según cuánto le sopla y se va frenando solito; la veleta busca de dónde viene el viento y cabecea.
 *   · Las campanitas suenan cuando una ráfaga las hace chocar (más cerca, más fuerte).
 *
 * Cómo: se toma el dibujo de la cosa (ya con su luz: luz2d.js), y cada cuadrito se busca un poquito más allá, según su lugar
 * y el viento que LE toca (viento.js). Nada se estira ni se deforma suave: siguen siendo los mismos cuadritos del dibujo.
 * Al irse, al acomodar o con «menos movimiento», se quita y queda su dibujo de siempre.
 */
import { MAPA, hash } from "./exterior.js";

const MG = 14, lim = (v, a, b) => (v < a ? a : v > b ? b : v), PI = Math.PI;
/* ── Cómo se mueve cada quién: (S, w, t, f) prepara el cuadro y regresa (x, y) → de dónde sale ese cuadrito [dx, dy] ── */
const O = [0, 0], da = (x, y) => { O[0] = x; O[1] = y; return O; };
const SEN = Float32Array.from({ length: 256 }, (_, i) => Math.sin((i / 256) * PI * 2)), sen = (a) => SEN[(a * 40.743665) & 255];
/** De la base para arriba; `pie`: hasta qué parte de su alto está firme (maceta, tronco); `blando`: cuánto cede. */
const planta = (pie, blando = 1) => (S, w, t, f) => {
  const y0 = S.H * pie, a = blando * (w * 3.4 + Math.sin(t * 1.9 + f) * (0.35 + w * 1.1));
  // (Cada ramita —4 × 4 cuadritos— tirita a su paso; cada renglón se dobla según su alto.)
  const cw = (S.W >> 2) + 2, ch = (S.H >> 2) + 2, R = (S.ram ||= Float32Array.from({ length: cw * ch }, (_, k) => hash(k % cw, (k / cw) | 0, 17))), Ti = (S.ti ||= new Float32Array(cw * ch)), do_ = (S.dob ||= new Float32Array(S.H));
  for (let k = 0; k < Ti.length; k++) Ti[k] = sen(t * (4 + R[k] * 3) + R[k] * 40 + f + 60) * (0.25 + w * 0.95);
  for (let y = 0; y < S.H; y++) do_[y] = y < y0 ? a * Math.pow((y0 - y) / y0, 1.5) : 0;
  return (x, y) => { if (y >= y0) return da(0, 0); const yy = y < 0 ? 0 : y, k = (yy >> 2) * cw + (x >> 2), ti = Ti[k], u = (y0 - yy) / y0 * 3; return da(do_[yy] + ti * (u < 1 ? u : 1), R[k] > 0.5 ? (ti > 0.72 ? 1 : ti < -0.72 ? -1 : 0) : 0); };
};
/** Colgado de arriba. `lados`: si está amarrado de las dos puntas (un cable), en las puntas no se mueve. */
const cuelga = (blando = 1, lados = false, hasta = 1) => (S, w, t, f) => {
  const yf = S.H * hasta; return (x, y) => {
    if (y > yf) return da(0, 0); const c = S.techo[x], v = lim((y - c) / Math.max(6, yf - c), 0, 1), k = lados ? Math.sin(PI * lim(x / S.W, 0, 1)) : 1, g = Math.floor(x / 5);
    return da(blando * v * (w * 3.6 + Math.sin(t * 2.4 + f - g * 0.7) * (0.4 + w * 1.7)) * (lados ? lim((Math.min(x, S.W - 1 - x) / S.W - 0.075) * 7, 0, 1) : 1), lados ? k * Math.sin(t * 1.5 + f) * (0.4 + w * 1.4) : 0);
  };
};
const MUEVE = [
  [/^arbol$/, (S, w, t, f) => { const copa = planta(0.5)(S, w, t, f), xa = S.W * 0.62, xb = S.W * 0.88, ya = S.H * 0.47, yb = S.H * 0.87, a = w * 3 + Math.sin(t * 1.55 + f) * (0.7 + w * 1.8); return (x, y) => (x > xa && x < xb && y > ya && y < yb ? da(a * ((y - ya) / (yb - ya)), 0) : copa(x, y)); }],
  [/^arbol/, planta(0.62)], [/^(maceta_grande|planta_alta|ficus|monstera|arbolito|planta)$/, planta(0.7, 1.15)], [/^(flores|macizo|arbusto)$/, planta(0.96, 0.8)], [/^jardinera/, planta(0.56, 0.8)], [/^carretilla$/, planta(0.4, 0.6)], [/^maceta$/, planta(0.5, 0.7)], [/^cactus$/, planta(0.7, 0.18)],
  [/^luces$/, cuelga(0.8, true, 0.62)], [/^(banderines|banderines_techo|guirnalda|guirnalda_foquitos|estrellas_luz)$/, cuelga(0.9, true)], [/^(colgante|movil_estrellas|nubes_colgantes|corazones_colgantes|farol_papel|foco_campana|lampara_colgante|macrame|macrame_pared|cortina_foquitos|farolito_pared|corona_flores)$/, cuelga(0.7)],
  [/^campanitas/, (S, w, t, f) => { const y0 = S.H * 0.27; return (x, y) => { const g = y > S.H * 0.8 ? 2 : Math.min(4, Math.floor(x / (S.W / 5))), a = w * 2.2 + Math.sin(t * 3.4 + f - g * 1.3) * (0.3 + w * 2.6); return da(y < y0 ? (y / y0) * w * 0.8 : a * ((y - y0) / (S.H - y0)) + w * 0.8, 0); }; }],
  [/^hamaca$/, (S, w, t, f) => (x, y) => { const k = Math.sin(PI * lim((x / S.W - 0.13) / 0.74, 0, 1)); return da(k * k * (w * 2 + Math.sin(t * 1.4 + f) * (0.5 + w * 1.3)) * lim((y / S.H) * 1.6, 0, 1), k * (Math.sin(t * 2.8 + f + x * 0.16) * w * 1.3)); }],
  // (El agua de la alberca ondea por renglones, y el patito sube y baja.)
  [/^alberca$/, (S, w, t, f) => (x, y) => { const u = (x / S.W - 0.5) / 0.44, v = (y / S.H - 0.3) / 0.2; if (x > S.W * 0.66 && x < S.W * 0.86 && y < S.H * 0.3) return da(Math.sin(t * 0.8 + f) * 1.2, Math.sin(t * 1.7 + f) * (0.6 + w * 0.6)); return u * u + v * v < 1 ? da(Math.sin(t * 1.6 + y * 1.1) * (0.7 + w * 1.5), 0) : da(0, 0); }],
  [/^sombrilla$/, (S, w, t, f) => { const yb = S.H * 0.36; return (x, y) => { if (y > yb * 1.12) return da(0, 0); const v = y / yb; return da(w * 0.9 * (1 - v * 0.4), v * v * (Math.sin(t * 5.2 + f - x * 0.34) * (0.25 + w * 1.5))); }; }],
  [/^tendedero$/, (S, w, t, f) => (x, y) => { const u = x / S.W; if (u < 0.125 || u > 0.885) return da(0, 0); const c = S.techo[x], v = lim((y - c) / (S.H * 0.56), 0, 1), cab = Math.sin(PI * (u - 0.12) / 0.76) * Math.sin(t * 1.3 + f) * (0.3 + w), dx = Math.pow(v, 1.25) * (w * 5.4 + Math.sin(t * 3.1 + f - y * 0.24 - x * 0.08) * (0.3 + w * 2.6)), de = (x - dx) / S.W;
    // (Los postes ni se tuercen ni se estiran: la tela que se va deja su hueco.)
    return de < 0.125 || de > 0.885 ? da(999, 0) : da(dx, cab + v * Math.sin(t * 4 - x * 0.3) * w * 1.1); }],
  [/^globo$/, (S, w, t, f) => (x, y) => { const u = 1 - y / S.H; return da(Math.pow(u, 1.3) * (w * 9 + Math.sin(t * 1.3 + f) * 2.2), u * Math.sin(t * 1.9 + f) * 0.9); }],
  [/^(flamenco|letrerito|buzon|pajarera)$/, (S, w, t, f) => (x, y) => da((1 - y / S.H) * (Math.max(0, w - 0.3) * 2.2 + Math.sin(t * 9 + f) * Math.max(0, w - 0.45) * 1.4), 0)],
  [/^rehilete$/, (S, w, t, f, E) => { const cx = S.W * 0.5, cy = S.H * 0.235, R = S.W * 0.56; const c = Math.cos(E.g), s = Math.sin(E.g); return (x, y) => { const dx = x + 0.5 - cx, dy = y + 0.5 - cy; if (dx * dx + dy * dy > R * R) return da(0, 0); return da(x + 0.5 - (cx + dx * c + dy * s), y + 0.5 - (cy - dx * s + dy * c)); }; }],
  [/^veleta$/, (S, w, t, f, E) => { const cx = S.W * 0.5, yb = S.H * 0.45, k = Math.cos(E.g), q = Math.abs(k) < 0.14 ? 0.14 * Math.sign(k || 1) : k; return (x, y) => (y > yb ? da(0, 0) : da(x + 0.5 - (cx + (x + 0.5 - cx) / q), 0)); }],
];
const memo = new Map(), comoMueve = (d) => { if (!memo.has(d.k)) memo.set(d.k, MUEVE.find(([re]) => re.test(d.k))?.[1] || (d.hojas ? planta(0.62) : null)); return memo.get(d.k); };

export class Aire {
  constructor(j) { this.j = j; this.act = new Map(); this.n = 0; this._son = 0; }
  /** Un cuadro (lo llama viento.js): sólo lo que se ve de este cuarto. */
  cuadro(c, x0, V, t, dt, viento) {
    const j = this.j; this.n++;
    if (this.n % 10 === 1) {
      this.lista = [];
      for (const r of j.objs.values()) {
        const m = r.o.c === c && !r.d.propio && comoMueve(r.d), x = r.o.x, y = r.o.y; if (!m || !r.n?.isConnected || r._vuelo || r.n.classList.contains("ocupado") || r.o.e?.dano || r.o.e?.pose || r.o.id === j.arrastrandoId || x + r.d.w < V.L || x - r.d.w > V.R || y - r.d.h - 40 > V.B || y + 30 < V.T) continue;
        this.lista.push([r, m]);
      }
      const ids = new Set(this.lista.map(([r]) => r.o.id)); for (const [id, q] of this.act) if (!ids.has(id) || q.r !== j.objs.get(id)) this._quita(id);
    }
    const l = this.lista || [], cada = l.length > 12 ? 3 : 2;
    l.forEach(([r, m], n) => { if ((n + this.n) % cada === 0) this._mece(r, m, viento.en(r.o.x, r.o.y - r.d.h * 0.5), t, dt * cada, n); });
  }
  _toma(r) {
    // (Lo que ya se está meciendo no vuelve a medir ni a buscar nada hasta que toca releer su dibujo: medir en cada cuadro obligaba a acomodar la página.)
    const y0 = this.act.get(r.o.id); if (y0?.d && y0.cv.isConnected && performance.now() < y0.leido + 2600 && y0.im.isConnected && y0.lk === (r._luzK || "")) return y0;
    const arte = r.n.querySelector(":scope > .ca-obj-arte"), im = arte?.querySelector(":scope > :is(img.ca-plana, img.ca-girado)"); if (!im?.complete || !im.naturalWidth || !im.offsetWidth) return null;
    const luz = arte.querySelector(":scope > .ca-pbr"), de = luz?.width ? luz : im, W = de.naturalWidth || de.width, H = de.naturalHeight || de.height; if (W > 200 || H > 200) return null;
    let q = this.act.get(r.o.id);
    if (!q || q.S.W !== W || q.S.H !== H || !q.cv.isConnected) {
      q?.cv.remove(); const cv = document.createElement("canvas"); cv.className = "ca-mecido"; cv.setAttribute("aria-hidden", "true"); cv.width = W + MG * 2; cv.height = H + MG * 2; (luz || im).after(cv); arte.classList.add("con-aire");
      const x = cv.getContext("2d"), img = x.createImageData(cv.width, cv.height); q = { r, arte, cv, x, img, b: new Uint32Array(img.data.buffer), S: { W, H, techo: new Int16Array(W) }, E: { g: hash(r.o.x | 0, 3) * 6.28, v: 0 }, f: hash(r.o.x | 0, r.o.y | 0, 6) * 6.28, leido: 0 };
      this.act.set(r.o.id, q);
    }
    // (Su dibujo cambia: le da otra luz, crece, se prende. Se vuelve a leer de vez en cuando.)
    const clave = `${im.src.length}|${im.src.slice(-24)}|${r._luzK || ""}`, ya = performance.now();
    if (q.clave !== clave || !q.im || ya > q.leido + 2600) {
      const c = (this._c ||= document.createElement("canvas")), cx = (this._cx ||= c.getContext("2d", { willReadFrequently: true })); c.width = W; c.height = H; try { cx.drawImage(de, 0, 0); q.d = new Uint32Array(cx.getImageData(0, 0, W, H).data.buffer); } catch (e) { return null; }
      q.clave = clave; q.leido = ya + (r.o.x % 600); q.im = im; q.lk = r._luzK || ""; const T = q.S.techo; let x0 = W, x1 = 0, y0 = H, y1 = 0; for (let i = 0; i < W; i++) { let y = 0; while (y < H && q.d[y * W + i] >>> 24 < 128) y++; T[i] = y; if (y < H) { if (i < x0) x0 = i; x1 = i; if (y < y0) y0 = y; let z = H - 1; while (z > y && q.d[z * W + i] >>> 24 < 128) z--; if (z > y1) y1 = z; } } q.caja = [Math.max(-MG, x0 - MG), Math.min(W + MG, x1 + 1 + MG), Math.max(-MG, y0 - 4), Math.min(H + MG, y1 + 4)];
      const e = im.offsetWidth / W, ey = im.offsetHeight / H, st = `${im.offsetLeft - MG * e}|${im.offsetTop - MG * ey}|${e}|${ey}`; if (st !== q.st) { q.st = st; Object.assign(q.cv.style, { left: im.offsetLeft - MG * e + "px", top: im.offsetTop - MG * ey + "px", width: q.cv.width * e + "px", height: q.cv.height * ey + "px" }); }
    }
    return q;
  }
  _mece(r, como, w, t, dt, n) {
    const q = this._toma(r); if (!q?.d) return; if (q.E.imp > 0.01) { w += q.E.imp; q.E.imp *= Math.exp(-dt * 1.5); } const { S, E, b, d } = q, W = S.W, H = S.H, k = r.d.k, sg = r.o.f ? -1 : 1;
    if (k === "rehilete") { E.v += (w * 15 - E.v) * Math.min(1, dt * (w * 15 > E.v ? 1.6 : 0.5)); E.g += E.v * dt * sg; }
    else if (k === "veleta") { E.v += (-(E.g - 0.25 - Math.sin(t * 0.21 + q.f) * 0.5) * (1 + w * 9) + Math.sin(t * 2.7) * w * 3 - E.v * 1.5) * dt; E.g += E.v * dt; }
    const de = como(S, w, t, q.f, E), T = W + MG * 2; b.fill(0);
    const [xa, xb, ya, yb] = q.caja; for (let y = ya; y < yb; y++) for (let x = xa; x < xb; x++) { const [dx, dy] = de(lim(x, 0, W - 1), y), a = x - Math.round(dx * sg), c = y - Math.round(dy); if (a >= 0 && a < W && c >= 0 && c < H) b[(y + MG) * T + x + MG] = d[c * W + a]; }
    q.x.putImageData(q.img, 0, 0);
    if (/^campanitas/.test(k) && w > 0.36 && t > this._son && Math.random() < dt * (0.6 + w * 3)) { this._son = t + 0.22 + Math.random() * 0.7; const V = this.j.vistaN, cx = (V.scrollLeft + V.clientWidth / 2) / this.j.k, lejos = Math.abs(r.gx - cx) / 700; if (lejos < 1.4) this.j.sonar?.("campanitas", { volumen: lim((w - 0.2) * 0.4 * (1.2 - lejos * 0.7), 0.03, 0.34), tono: [0.84, 1, 1.12, 1.26, 1.5][(Math.random() * 5) | 0] }); }
  }
  /** Tocarlo o que algo lo roce: como si le soplaran. Regresa false si ahorita no se está moviendo (adentro, o sin viento). */
  empuja(id, f = 1) { const q = this.act.get(id); if (!q) return false; q.E.imp = Math.min(1.8, (q.E.imp || 0) + f); return true; }
  _quita(id) { const q = this.act.get(id); if (!q) return; q.cv.remove(); q.arte.classList.remove("con-aire"); this.act.delete(id); }
  quieto() { for (const id of [...this.act.keys()]) this._quita(id); this.lista = null; this.n = 0; }
}

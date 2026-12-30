/**
 * (Fase 129) LOS ANIMALITOS DEL JARDÍN: cada uno con su propia cabeza.
 *
 *   · Pajaritos (gorrión, petirrojo y azulejo) que bajan a picotear: brincan, voltean, se quedan quietos si te acercas
 *     despacio y salen volando si corres. Al rato vuelven, a otro lugar. Con lluvia fuerte o de noche no hay.
 *   · Mariposas que van de flor en flor (se posan de verdad en las del pasto y se mecen con ellas), se espantan si pasas y,
 *     si te quedas quietecito, alguna se te para en la cabeza. De noche, polillas en los faroles de la casa.
 *   · Libélulas que se quedan suspendidas sobre el estanque, y peces koi que nadan por debajo de los nenúfares: se acercan
 *     si te paras en la orilla y a veces brincan.
 *   · La fuente: el chorro son gotas de verdad (con su peso; el viento las avienta) que hacen ondas en el tazón.
 * Cada quien ve los suyos en su pantalla (no se manda nada).
 */
import { el } from "../ui.js";
import { MAPA, T, tipoEn, hash, MEDIDAS, ESCENARIO, FACHADA, editable } from "./exterior.js";
import { nivel } from "./graficos.js";
import { M } from "./pasto.js";

const S = MAPA.px, Y0 = MAPA.fondo - 12, azar = (a, b) => a + Math.random() * (b - a), elige = (l) => l[(Math.random() * l.length) | 0];
const col = (h, a = 255) => { const n = parseInt(h.slice(1), 16); return (((a << 24) | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0); };

/* ── Los pajaritos: 13 × 11 cuadritos, viendo a la derecha ── */
const AVE = {
  quieto: ["", "", ".......ooo", "......ohhho", "......oheohyy", ".oo...ohhco", ".owoooobbco", "..owwwbbbco", "..owwwbbco", "...oobbbo", ".....p.p"],
  mira: ["", "", "......ooo", ".....ohhho", "...yyohehho", ".oo..ochhho", ".owoooobbco", "..owwwbbbco", "..owwwbbco", "...oobbbo", ".....p.p"],
  pica: ["", "", "", "", ".oo", ".owooooo", "..owwwbbo", "..owwwbbhho", "...oobbbheho", ".....pbbhco", ".....p.poyy"],
  brinca: ["", "......ooo", ".....ohhho", ".oo..oheohyy", ".owo.ohhco", "..owoobbco", "..owwwbbco", "...oobbbo", ".....pp", "", ""],
  vuela1: ["..ow.....", "..oww....", "...owwo..ooo", "....owwoohhho", "..oo.owwboheoyy", "..obboowbbhco", "...oobbbbbo", ".....ooooo", "", "", ""],
  vuela2: ["", "", ".........ooo", ".......oohhho", "..oooobbboheoyy", "..obbbbbbbhco", "...oowwwbbo", "....owwwoo", "...owwo", "...owo", "...oo"],
};
const PLUMAS = [
  { o: "#3d2c2a", h: "#8a5a3e", b: "#c9a582", c: "#ead9c2", w: "#7a4e36", e: "#1d1416", y: "#e0a24a", p: "#b9764a" },
  { o: "#332a30", h: "#6e5a50", b: "#e8734a", c: "#f6a878", w: "#5b4a44", e: "#120d10", y: "#d99a4a", p: "#a86a48" },
  { o: "#25304e", h: "#4f7fd0", b: "#e59a62", c: "#f8e4cf", w: "#3f69b8", e: "#10142a", y: "#4a4650", p: "#5a4a50" },
];
const HOJA = new Map();
function pluma(q, k) { const c = `${q}${k}`; if (!HOJA.has(c)) { const w = 15, h = 11, b = new Uint32Array(w * h); AVE[k].forEach((f, y) => [...f].forEach((ch, x) => { if (ch !== "." && ch !== " " && x < w) b[y * w + x] = col(PLUMAS[q][ch] || "#ff00ff"); })); HOJA.set(c, b); } return HOJA.get(c); }

/* ── Las mariposas: abierta, a medias y cerrada (cada letra, un tono de sus alas) ── */
const ALAS = [[["a.k.a"], ["aakaa"], ["bakab"], [".bkb."]], [["....."], [".aka."], [".bkb."], ["..k.."]], [["..a.."], ["..ka."], ["..kb."], ["..k.."]]].map((f) => f.map(([l]) => l));
const TELAS = [["#ff9a3c", "#d9641f"], ["#8fc0ff", "#4f86e0"], ["#fff0a0", "#f0c64a"], ["#ffffff", "#ffb7d0"], ["#d3b2ff", "#9a72dc"]].map((l) => ({ a: col(l[0]), b: col(l[1]), k: col("#2f2430") }));
const POLILLA = { a: col("#efe3cf"), b: col("#cbb79a"), k: col("#6a5848") };
const KOI = [["#ff8a3c", "#ffffff"], ["#fff6ee", "#e8482f"], ["#ffc83c", "#ff9a2a"], ["#f7f2ee", "#3a3540"], ["#ff6a3a", "#ffd9b0"]].map((l) => l.map((h) => col(h, 224)));
const POZA = { x: 430, y: 700, rx: 128, ry: 53 }, NENUFAR = [[372, 688], [468, 716], [516, 678], [350, 726], [440, 664]];

export class Bichos {
  constructor(patio) {
    this.patio = patio; this.j = patio.j; this.aves = []; this.mari = []; this.lib = []; this.koi = []; this._ta = 3; this.quieto = 0;
    const f = ESCENARIO.find((e) => e.k === "fuente"), nf = patio.esc.get(f.id).n, m = MEDIDAS.fuente; this.fu = { e: f, w: Math.ceil(m.w / S) + 12, h: Math.ceil(m.h / S) + 14, g: [], o: [], t: 0 };
    const cv = (this.fu.cv = el("canvas.esc-agua", { "aria-hidden": "true", width: this.fu.w, height: this.fu.h, style: { left: "-18px", top: "-42px", width: this.fu.w * S + "px", height: this.fu.h * S + "px" } })); nf.append(cv); this.fu.ctx = cv.getContext("2d"); this.fu.img = this.fu.ctx.createImageData(this.fu.w, this.fu.h); this.fu.buf = new Uint32Array(this.fu.img.data.buffer);
    for (let q = 0; q < 5; q++) { const a = q * 1.26; this.koi.push({ x: POZA.x + Math.cos(a) * 70, y: POZA.y + Math.sin(a) * 26, a, v: 14, m: 0, ph: q * 1.7, l: 7 + (q % 3), C: KOI[q], t: 0, br: 0 }); }
  }
  cuadro(V, t, dt, viento, gente) {
    const j = this.j, h = Math.min(0.08, dt), noche = j.esNoche?.(), clima = j.climaActual?.() || "sol", nv = nivel(j.gfx); this.t = t;
    this._fuente(V, h, viento);
    this._aves(V, h, t, gente, !noche && (clima === "sol" || clima === "lluvia" && Math.random() < 0) && nv >= 1);
    this._mariposas(V, h, t, viento, gente, clima === "sol" ? (noche ? 2 : nv >= 3 ? 7 : 5) : 0, noche);
    this._libelulas(V, h, t, viento, !noche && clima === "sol" ? 2 : 0);
    this._peces(V, h, t, gente);
  }
  /* ── Pajaritos ── */
  _lugar(V, gente) { for (let q = 0; q < 24; q++) { const x = azar(V.L + 40, V.R - 40), y = azar(Math.max(V.T + 180, 520), Math.min(V.B - 50, 1540)); if (editable(x, y) && gente.every((g) => Math.hypot(g.x - x, (g.y - y) * 1.5) > 230)) return [x, y]; } return null; }
  _aves(V, h, t, gente, hay) {
    this._ta -= h;
    if (hay && !this.aves.length && this._ta <= 0) {
      const l = this._lugar(V, gente); this._ta = 6; if (l) { const n = 2 + ((Math.random() * 3) | 0), q = (Math.random() * 3) | 0; for (let i = 0; i < n; i++) { const cv = el("canvas.ca-ave", { "aria-hidden": "true", width: 15, height: 11 }); this.j.mundo.append(cv); const x = l[0] + (i - (n - 1) / 2) * 44 + azar(-9, 9), y = l[1] + azar(-20, 20); this.aves.push({ cv, ctx: cv.getContext("2d"), q: i ? q : (q + (Math.random() < 0.3 ? 1 : 0)) % 3, x: x - 420 - i * 30, y, z: 330 + i * 24, tx: x, ty: y, est: "llega", t: -i * 0.35, m: 1, f: "vuela1", s: 0, ner: azar(0.75, 1.3) }); } }
    }
    if (!hay) for (const a of this.aves) if (a.est !== "va") this._espanta(a, 1);
    for (let n = this.aves.length - 1; n >= 0; n--) {
      const a = this.aves[n]; a.t += h; if (a.est === "llega" && a.t < 0) continue;
      if (a.est === "llega") {
        // Baja planeando y frena con las alas antes de tocar.
        const dx = a.tx - a.x, dy = a.ty - a.y, d = Math.hypot(dx, dy, a.z), v = Math.max(46, Math.min(290, d * 1.5)); a.x += (dx / d) * v * h; a.y += (dy / d) * v * h; a.z = Math.max(0, a.z - (a.z / d) * v * h); a.m = dx < 0 ? -1 : 1; a.f = d < 90 || (t * 9 + n) % 6 < 3.4 ? ((t * 13 + n) & 1 ? "vuela1" : "vuela2") : "vuela2"; if (d < 7) { a.est = "piso"; a.t = 0; a.z = 0; a.s = azar(0.3, 1.2); a.f = "quieto"; }
      } else if (a.est === "va") {
        a.vz += 60 * h; a.x += a.vx * h; a.y += a.vy * h; a.z += a.vz * h; a.f = (t * 15 + n) & 1 ? "vuela1" : "vuela2"; if (a.z > 620 || a.x < V.L - 90 || a.x > V.R + 90) { a.cv.remove(); this.aves.splice(n, 1); if (!this.aves.length) this._ta = azar(16, 42); continue; }
      } else {
        for (const g of gente) { const d = Math.hypot(g.x - a.x, (g.y - a.y) * 1.5), v = Math.abs(g.vx) + Math.abs(g.vy); if (d < (v > 190 ? 190 : v > 30 ? 104 : 44) * a.ner) { for (const o of this.aves) if (o.est === "piso") this._espanta(o, g.x < o.x ? 1 : -1, azar(0, 0.25)); if (Math.abs(g.x - (V.L + V.R) / 2) < 900) this.j.sonar?.("aleteo", { volumen: 0.34 }); break; } else if (d < 210 && a.est === "piso" && a.s > 0.5 && Math.random() < h * 2) { a.f = Math.random() < 0.5 ? "mira" : "quieto"; a.m = g.x < a.x ? -1 : 1; a.s = 0.5; } }
        if (a.est === "piso" && (a.s -= h) <= 0) {
          const p = Math.random(); if (a.f === "brinca") { a.f = "quieto"; a.s = azar(0.15, 0.5); }
          else if (p < 0.42) { a.f = "pica"; a.s = 0.16; } else if (p < 0.66) { a.f = "brinca"; a.s = 0.18; a.m = Math.random() < 0.3 ? -a.m : a.m; const x = a.x + a.m * azar(8, 18), y = a.y + azar(-6, 6); if (tipoEn(x, y) === T.PASTO || tipoEn(x, y) === T.TIERRA) { a.x = x; a.y = y; } }
          else if (p < 0.8) { a.f = "mira"; a.s = azar(0.3, 0.9); } else { a.f = "quieto"; a.s = azar(0.4, 1.5); if (Math.random() < 0.12) this.j.sonar?.("pio", { volumen: 0.16, tono: azar(0.95, 1.25) }); }
        }
      }
      const e = a.f + a.m; if (e !== a.dib) { a.dib = e; const img = a.ctx.createImageData(15, 11), b = new Uint32Array(img.data.buffer), s = pluma(a.q, a.f); for (let y = 0; y < 11; y++) for (let x = 0; x < 15; x++) b[y * 15 + x] = s[y * 15 + (a.m < 0 ? 14 - x : x)]; a.ctx.putImageData(img, 0, 0); }
      const X = Math.round((a.x - 21) / S) * S, Y = Math.round((a.y - a.z - 32) / S) * S; a.cv.style.transform = `translate(${this.patio.x0 + X}px, ${Y}px)`; const z = a.z > 40 ? 4700 : Math.round(a.y) + 2; if (a.z0 !== z) { a.z0 = z; a.cv.style.zIndex = z; }
    }
  }
  /** Un golpe en un árbol: los pajaritos de por ahí salen volando. */
  espanta(x, y, r = 200) { for (const a of this.aves || []) if (a.est !== "va" && Math.hypot(a.x - x, a.y - y) < r) this._espanta(a, a.x < x ? -1 : 1, Math.random() * 0.25); }
  _espanta(a, lado, tarda = 0) { a.est = "va"; a.t = -tarda; a.vx = lado * azar(120, 210); a.vy = azar(-40, 10); a.vz = azar(130, 190); a.m = lado; }
  /** Las flores del pasto que se ven (donde se posan las mariposas). */
  _flor(V) { const p = this.patio.pasto; if (!p?.listo) return -1; const a = Math.max(0, Math.floor((V.T - Y0) / S)), b = Math.min(p.fila.length - 2, Math.floor((V.B - Y0) / S)); if (b <= a) return -1; const n0 = p.fila[a], n1 = p.fila[b]; for (let q = 0; q < 90; q++) { const n = n0 + ((Math.random() * (n1 - n0)) | 0), k = p.tipo[n]; if (((k >= M.MARGARITA && k <= M.TULIPAN) || k === M.GIRASOL) && p.x[n] * S > V.L + 20 && p.x[n] * S < V.R - 20) return n; } return -1; }
  _mariposas(V, h, t, viento, gente, n, noche) {
    while (this.mari.length < n) this.mari.push({ x: azar(V.L, V.R), y: azar(Math.max(520, V.T + 100), V.B), z: azar(40, 120), vx: 0, vz: 0, vy: 0, q: (Math.random() * 5) | 0, ph: Math.random() * 6, est: "vuela", t: azar(0, 3), flor: -1, al: 0 });
    if (this.mari.length > n) this.mari.length = n;
    const p = this.patio.pasto, yo = gente.find((g) => g.id === "yo"); this.quieto = yo && Math.abs(yo.vx) + Math.abs(yo.vy) < 4 ? this.quieto + h : 0;
    this.mari.forEach((o, n) => {
      o.t -= h; const f = viento.en(o.x, o.y); o.ph += h * (o.est === "posada" ? 1.6 : 15); o.noche = noche;
      if (noche) { const l = n % 2 ? FACHADA.puerta + 79 : FACHADA.puerta - 79; o.x = l + Math.sin(t * 2.1 + n * 2) * 26 + Math.sin(t * 5.3 + n) * 9; o.y = 470; o.z = 152 + Math.cos(t * 1.7 + n * 3) * 22; return; }
      if (o.est === "posada") {
        const G = o.cabeza ? yo : null; if (o.cabeza) { if (!G || this.quieto < 1) { o.est = "vuela"; o.cabeza = false; o.t = 3; o.vz = 60; return; } o.x = G.x + 6; o.y = G.y + 1; o.z = 138 * (G.m?.alto || 1); if (o.t <= 0) { o.est = "vuela"; o.cabeza = false; o.t = azar(4, 8); o.vz = 40; } return; }
        const k = o.flor, al = p.alto[k]; o.x = (p.x[k] + p.b[k] * al * 0.62) * S; o.y = Y0 + p.y[k] * S + 1; o.z = (al + 2) * S; if (o.t <= 0 || p.ap[k] > 0.3 || f > 0.75 || gente.some((g) => Math.hypot(g.x - o.x, g.y - o.y) < 56 && Math.abs(g.vx) + Math.abs(g.vy) > 25)) { o.est = "vuela"; o.t = azar(2, 6); o.vz = 50; } return;
      }
      // Volando: a tirones, sube y baja, y el viento se la lleva tantito. Busca flor (o una cabeza quietecita).
      let mx, my, mz = 60; if (o.t <= 0 && o.flor < 0 && !o.cabeza) { if (yo && this.quieto > 7 && Math.random() < 0.25 && !this.mari.some((q) => q.cabeza)) o.cabeza = true; else o.flor = this._flor(V); if (o.flor < 0 && !o.cabeza) o.t = 1; }
      if (o.cabeza && yo) { mx = yo.x + 6; my = yo.y + 1; mz = 138 * (yo.m?.alto || 1); if (this.quieto < 1) { o.cabeza = false; o.t = 2; } } else if (o.flor >= 0) { mx = p.x[o.flor] * S; my = Y0 + p.y[o.flor] * S; mz = (p.alto[o.flor] + 2) * S; } else { mx = o.x + Math.cos(o.ph * 0.09 + n) * 80; my = o.y + Math.sin(o.ph * 0.07 + n * 2) * 50; mz = 70; if (o.x < V.L) mx = V.L + 200; if (o.x > V.R) mx = V.R - 200; if (o.y < Math.max(500, V.T)) my = o.y + 90; if (o.y > V.B) my = o.y - 90; }
      const dx = mx - o.x, dy = my - o.y, dz = mz - o.z, d = Math.hypot(dx, dy, dz) || 1, v = Math.min(74, 18 + d * 0.9), ti = Math.min(1, d / 60);
      o.vx += ((dx / d) * v + f * 60 * ti + Math.sin(o.ph * 0.6) * 46 * ti - o.vx) * h * 3.4; o.vy += ((dy / d) * v * 0.8 + Math.cos(o.ph * 0.43) * 20 * ti - o.vy) * h * 3.4; o.vz += ((dz / d) * v + Math.sin(o.ph * 0.9) * 62 * ti - o.vz) * h * 5; o.x += o.vx * h; o.y += o.vy * h; o.z = Math.max(6, o.z + o.vz * h);
      for (const g of gente) { const q = Math.hypot(g.x - o.x, g.y - o.y); if (q < 60 && Math.abs(g.vx) + Math.abs(g.vy) > 60) { o.flor = -1; o.cabeza = false; o.t = azar(2, 5); o.vx += ((o.x - g.x) / (q || 1)) * 60; o.vz += 26; } }
      if (d < 8 && (o.flor >= 0 || o.cabeza)) { o.est = "posada"; o.t = o.cabeza ? azar(6, 11) : azar(3, 9); if (o.cabeza) { const j = this.j; if (performance.now() - (this._tCab || -1e9) > 60000) { this._tCab = performance.now(); j._globo?.(j.yo, elige(["Shh… no te muevas", "Se me paró una mariposa", "Mira, mira…"]), 2600); } } }
      if (o.est === "posada") return; if (o.flor >= 0 && Math.random() < h * 0.05) o.flor = -1;
    });
    for (const o of this.mari) if (o.est === "vuela" && o.flor >= 0 && o.t < -12) { o.flor = -1; o.t = 2; }
    for (const o of this.mari) if (o.est !== "posada" && o._era === "posada") o.flor = -1, o._era = ""; else o._era = o.est;
  }
  _libelulas(V, h, t, viento, n) {
    const cerca = V.L < 620 && V.R > 240 && V.T < 780 && V.B > 600; if (!cerca || !n) { this.lib.length = 0; return; }
    while (this.lib.length < n) this.lib.push({ x: POZA.x + azar(-90, 90), y: POZA.y + azar(-30, 30), z: azar(24, 50), mx: POZA.x, my: POZA.y, t: 0, m: 1, C: this.lib.length ? col("#ff7a6a") : col("#4fd0c8") });
    for (const o of this.lib) { o.t -= h; if (o.t <= 0) { o.t = azar(0.8, 2.6); o.mx = POZA.x + azar(-135, 135); o.my = POZA.y + azar(-48, 60); if (Math.random() < 0.2) this.patio.hojas?.onda(o.x, o.y, 9); } const k = Math.min(1, h * 6.5), dx = o.mx - o.x; if (Math.abs(dx) > 8) o.m = dx < 0 ? -1 : 1; o.x += dx * k; o.y += (o.my - o.y) * k; o.z += (34 + Math.sin(t * 3 + o.mx) * 7 - o.z) * k; }
  }
  /* ── Los koi ── */
  _peces(V, h, t, gente) {
    this.ven = V.L < 620 && V.R > 240 && V.T < 790 && V.B > 610; if (!this.ven) return;
    const cerca = gente.find((g) => g.m && Math.hypot((g.x - POZA.x) / 230, (g.y - POZA.y) / 130) < 1);
    for (const p of this.koi) {
      p.t -= h; const calma = cerca && Math.abs(cerca.vx) + Math.abs(cerca.vy) < 30, susto = cerca && Math.abs(cerca.vx) + Math.abs(cerca.vy) > 190;
      if (p.t <= 0) { p.t = azar(1.4, 4); p.g = p.a + azar(-1.2, 1.2); p.mv = azar(8, 24); if (susto) { p.mv = 80; p.g = Math.atan2(POZA.y - cerca.y, POZA.x - cerca.x) + azar(-0.5, 0.5); } }
      if (calma) { const a = Math.atan2((cerca.y - POZA.y) / POZA.ry, (cerca.x - POZA.x) / POZA.rx), mx = POZA.x + Math.cos(a) * POZA.rx * 0.84 + Math.sin(p.ph * 9) * 24, my = POZA.y + Math.sin(a) * POZA.ry * 0.8 + Math.cos(p.ph * 7) * 9; p.g = Math.atan2((my - p.y) * 2, mx - p.x); p.mv = Math.hypot(mx - p.x, my - p.y) > 14 ? 34 : 5; }
      // (Cerca de la orilla da la vuelta.)
      const q = ((p.x - POZA.x) / POZA.rx) ** 2 + ((p.y - POZA.y) / POZA.ry) ** 2; if (q > 0.78 && !calma) p.g = Math.atan2((POZA.y - p.y) * 2.2, POZA.x - p.x) + Math.sin(p.ph) * 0.7;
      let da = (p.g ?? p.a) - p.a; da = Math.atan2(Math.sin(da), Math.cos(da)); p.a += da * Math.min(1, h * 2.2); p.v += ((p.mv || 12) - p.v) * h * 1.8; p.ph += h * (2.4 + p.v * 0.16); const nx = p.x + Math.cos(p.a) * p.v * h, ny = p.y + Math.sin(p.a) * p.v * 0.55 * h; if (((nx - POZA.x) / POZA.rx) ** 2 + ((ny - POZA.y) / POZA.ry) ** 2 < 1) { p.x = nx; p.y = ny; } else p.g = Math.atan2((POZA.y - p.y) * 2, POZA.x - p.x);
      if (p.br > 0) { p.br -= h; if (p.br <= 0) { this.patio.hojas?.onda(p.x, p.y, 26, 1.4); this.patio.hojas?.onda(p.x, p.y, 15, 1.4); this.j.sonar?.("charco", { volumen: 0.16 }); } } else if (Math.random() < h * 0.011) { p.br = 0.62; p.dx = Math.cos(p.a) < 0 ? -1 : 1; this.patio.hojas?.onda(p.x, p.y, 16, 1.3); } else if (Math.random() < h * 0.09) this.patio.hojas?.onda(p.x, p.y, 8, 0.8);
    }
  }
  /** Los peces, en el lienzo del pasto (debajo de los nenúfares). */
  peces(buf, v) {
    if (!this.ven) return; const { w, h } = v, tapa = (i, j) => { const x = (i + v.i) * S, y = Y0 + (j + v.j) * S; for (const [a, b] of NENUFAR) if (((x - a) / 15) ** 2 + ((y - b) / 9) ** 2 < 1) return true; return false; };
    const pon = (i, j, c, enc) => { if (i >= 0 && i < w && j >= 0 && j < h && !tapa(i, j)) { if (!enc && buf[j * w + i]) return; buf[j * w + i] = c; } };
    for (const p of this.koi) {
      if (p.br > 0) continue; const ca = Math.cos(p.a), sa = Math.sin(p.a) * 0.6, L = p.l, pinta = (dx, dy, som) => { for (let s = 0; s < L; s++) { const u = s / L, o = Math.sin(p.ph - u * 3.4) * u * 1.5, i = Math.round((p.x / S) - v.i - ca * s - sa * o + dx), j = Math.round(((p.y - Y0) / S) - v.j - sa * s + ca * o * 0.7 + dy), g = u < 0.12 ? 0 : u < 0.62 ? 1 : 0, c = som ? 0x46502808 : p.C[(s + (p.l & 1)) % 4 < 2 ? 0 : 1]; pon(i, j, c, !som); if (g) pon(i + (Math.abs(sa) > Math.abs(ca) ? 1 : 0), j + (Math.abs(sa) > Math.abs(ca) ? 0 : 1), som ? c : p.C[(s + 1) % 4 < 2 ? 0 : 1], !som); if (s === L - 1) { pon(i - Math.round(ca), j - 1, c, !som); pon(i - Math.round(ca), j + 1, c, !som); } } };
      pinta(0, 0, false); pinta(1, 3, true);
    }
  }
  /** Lo que va por el aire: mariposas, libélulas y el koi que brinca. */
  aire(pon, X, Y, t) {
    let n = 0;
    for (const o of this.mari) { const C = o.noche ? POLILLA : TELAS[o.q], i = X(o.x), j = Y(o.y - o.z), f = o.est === "posada" ? (Math.sin(o.ph) > 0.45 ? 0 : Math.sin(o.ph) > -0.2 ? 1 : 2) : [0, 1, 2, 1][(o.ph * 0.8 | 0) % 4]; ALAS[f].forEach((l, b) => { for (let a = 0; a < 5; a++) if (l[a] !== ".") pon(i + a - 2, j + b - 3, C[l[a]]); }); n++; }
    for (const o of this.lib) { const i = X(o.x), j = Y(o.y - o.z), al = (t * 22 | 0) & 1; for (let s = 0; s < 6; s++) pon(i - o.m * s, j + (s > 3 ? 1 : 0), s ? o.C : 0xff203038); pon(i + o.m, j, 0xff203038); for (const s of [0, -2]) for (let q = 1; q < 4; q++) pon(i + o.m * s + (al ? q >> 1 : -(q >> 1)), j - q, 0xb0fff4e8); n++; }
    for (const p of this.koi) if (p.br > 0 && this.ven) { const u = 1 - p.br / 0.62, i = X(p.x + p.dx * u * 40), j = Y(p.y - Math.sin(u * Math.PI) * 44), in2 = Math.cos(u * Math.PI); for (let s = 0; s < p.l; s++) { const a = i - p.dx * s, b = j + Math.round(in2 * s * 0.8); pon(a, b, p.C[(s + 1) % 4 < 2 ? 0 : 1] | 0xff000000); pon(a, b + 1, p.C[1] | 0xff000000); } pon(i - p.dx * 3, j - 3, 0xe0ffffff); pon(i - p.dx * 6, j + 4, 0xe0ffffff); if (u > 0.95) { p.x += p.dx * 40; if (((p.x - POZA.x) / POZA.rx) ** 2 > 0.8) p.x = POZA.x + p.dx * 100; } n++; }
    return n;
  }
  /* ── La fuente ── */
  _fuente(V, h, viento) {
    const F = this.fu, e = F.e; if (e.x + 120 < V.L || e.x - 120 > V.R || e.y < V.T || e.y - 220 > V.B) return;
    const cx = F.w / 2, y0 = 14, H = F.h - 14, alto = y0 + H * 0.17, plato = y0 + H * 0.23, taza = y0 + H * 0.73, f = viento.en(e.x, e.y); F.t += h;
    if (F.g.length < 150) { for (let q = 0; q < 3; q++) F.g.push({ x: cx + azar(-0.6, 0.6), y: alto, vx: azar(-9, 9), vy: -azar(34, 47), n: 0 }); for (const s of [-1, 1]) if (Math.random() < 0.9) F.g.push({ x: cx + s * (F.w * 0.165 + azar(0, 1.4)), y: plato + 1, vx: s * azar(1, 6), vy: azar(0, 6), n: 1 }); }
    F.buf.fill(0); const pon = (i, j, c) => { i = Math.round(i); j = Math.round(j); if (i >= 0 && i < F.w && j >= 0 && j < F.h) F.buf[j * F.w + i] = c; };
    // Las ondas del tazón.
    for (let q = F.o.length - 1; q >= 0; q--) { const o = F.o[q]; o.r += h * 9; const u = 1 - o.r / o.m; if (u <= 0) { F.o.splice(q, 1); continue; } const c = ((Math.round(200 * u) << 24) | 0xfff8ee) >>> 0; for (let a = 0; a < 14; a++) { const x = o.x + Math.cos(a * 0.449) * o.r, y = o.y + Math.sin(a * 0.449) * o.r * 0.42; if (((x - cx) / (F.w * 0.36)) ** 2 + ((y - taza) / (H * 0.17)) ** 2 < 1) pon(x, y, c); } }
    for (let q = F.g.length - 1; q >= 0; q--) {
      const g = F.g[q]; g.vy += 96 * h; g.vx += f * 26 * h; g.x += g.vx * h; g.y += g.vy * h;
      if (!g.n && g.vy > 0 && g.y > plato - 1 && Math.abs(g.x - cx) < F.w * 0.165) { F.g.splice(q, 1); continue; }
      const fin = g.fin || (g.fin = taza + azar(-H * 0.1, H * 0.12)); if (g.y > fin) { if (F.o.length < 16 && Math.random() < 0.4) F.o.push({ x: g.x, y: fin, r: 0.5, m: azar(3, 6) }); if (Math.random() < 0.22) F.g.push({ x: g.x, y: fin - 1, vx: azar(-10, 10), vy: -azar(8, 18), n: 2, fin: fin + 1 }); F.g.splice(q, 1); continue; }
      const cl = g.vy < -8 ? 0xf0fffaf2 : g.vy < 26 ? 0xe6fff0d6 : 0xd8f8dcae; pon(g.x, g.y, cl); if (Math.abs(g.vy) > 22) pon(g.x - g.vx * 0.02, g.y - Math.sign(g.vy), (cl & 0xffffff) | (0x90 << 24) >>> 0);
    }
    F.ctx.putImageData(F.img, 0, 0);
  }
  quieta() { for (const a of this.aves) a.cv.remove(); this.aves.length = 0; }
}

/**
 * (Fase 135) LOS INDICADORES DE SUPERVIVENCIA, en pixel art: cada uno es un dibujito que se va llenando como vasito (sin barra ni recuadro), para
 * que se entienda de un vistazo y no tape el juego. 1, 2 y 3 son el color (claro, medio y sombra), w el brillo, b y m lo que no cambia
 * (hueso, metal) y # el contorno.
 */
const PX = 16;
const DIBUJO = {
  hambre: ["................", ".....#####......", "...##12111##....", "..#2222111w1#...", "..#22222111w#...", ".#322222211w1#..", ".#33222222111#..", ".#33322222221#..", "..#3332222222#..", "..#333332222#...", "...##33333###...", ".....#####bb#...", "..........#bb##.", "...........#bbb#", "...........#bb#.", "............##.."],
  sed: ["................", ".......##.......", "......#12#......", "......#12#......", ".....#1122#.....", "....#111222#....", "....#112222#....", "...#11122223#...", "..#1w12222233#..", "..#1w12222233#..", "..#1w12222233#..", "..#1122222333#..", "...#12222333#...", "....##3333##....", "......####......", "................"],
  bano: ["................", ".######.........", ".#1112#.........", ".#w122#.........", ".#1122#.........", ".#1122#######...", ".#1122#ww1112#..", ".#11222#######..", ".#1122222223#...", ".##12222223#....", "...#1222233#....", "....#12233#.....", "....#1223#......", "...#122233#.....", "...########.....", "................"],
  ducha: ["..........##....", "..###....#11#...", ".#mmm#...#12#...", ".#m#m#.##.##....", ".#m#.##1w#..##..", ".#m#..#112##1w#.", ".#m#...###.#12#.", "################", "#w1111111222223#", ".#w11111122223#.", ".#111112222233#.", ".#111122222333#.", "..#1122222333#..", "...##########...", "...#m#....#m#...", "...###....###..."],
  sueno: ["................", ".....####.......", "...##122#..####.", "..#1122#.....##.", ".#1w22#.....##..", ".#1w22#....####.", "#1w122#.........", "#1w1222#........", "#11122223#......", "#111222223##..#.", ".#1122222233333#", ".#122222333333#.", "..#1222233333#..", "...##223333##...", ".....######.....", "................"],
  diversion: ["................", ".....######.....", "...##111122##...", "..#1ww1112222#..", ".#1w1111222222#.", ".#111#1222#222#.", ".#111#1222#223#.", ".#111#1222#223#.", ".#111122222233#.", ".#1#1222222#23#.", ".#12#22222#233#.", "..#12#####333#..", "..#2223333333#..", "...##333333##...", ".....######.....", "................"],
  abre: ["................", "................", "................", "................", "................", "..###......###..", "..#b##....##b#..", "..##b##..##b##..", "...##b####b##...", "....##b##b##....", ".....##bb##.....", "......####......", "................", "................", "................", "................"],
};
const FIJO = { "#": [58, 38, 54], b: [246, 232, 206], m: [150, 160, 178] }, VACIO = { 1: [152, 137, 153], 2: [129, 113, 132], 3: [106, 90, 112], w: [172, 158, 172] };
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), mez = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const alto = Object.fromEntries(Object.entries(DIBUJO).map(([k, L]) => { let a = 99, b = -1; L.forEach((f, y) => { if (/[123w]/.test(f)) { a = Math.min(a, y); b = Math.max(b, y); } }); return [k, [a, b]]; }));

/** Cuánto mide en la pantalla un cuadrito del dibujo, para que salga parejo en cualquier teléfono. */
export const cuadrito = (q = 1.5) => { const d = window.devicePixelRatio || 1; return Math.max(1, Math.round(q * d)) / d; };

/** Un dibujito con su nivel (0 a 100). */
export class Vasito {
  constructor(k, color = "#ffffff") { this.k = k; this.c = hex(color); this.cv = document.createElement("canvas"); this.cv.width = this.cv.height = PX; this.cv.setAttribute("aria-hidden", "true"); this.v = -1; this.a = null; this.ll = ""; }
  /** v: a dónde va; baja: contorno rojo. Se va llenando (o vaciando) con calma, y deja de trabajar en cuanto llega. */
  pon(v, { baja = false, ya = false } = {}) { this.me = v; this.baja = baja; if (this.a == null || ya || document.hidden) this.a = v; if (this.a === v) { this._pinta(); return; } if (this.rq) return; let t0 = performance.now(); const f = (t) => { const dt = Math.min(0.1, (t - t0) / 1000); t0 = t; const d = this.me - this.a; this.a = Math.abs(d) < 0.6 ? this.me : this.a + d * (1 - Math.exp(-5 * dt)); this._pinta(); this.rq = this.a === this.me ? 0 : requestAnimationFrame(f); }; this.rq = requestAnimationFrame(f); }
  _pinta() {
    const [y0, y1] = alto[this.k], n = y1 - y0 + 1, lleno = Math.round((this.a / 100) * n), ll = `${lleno}|${this.baja}`; if (ll === this.ll) return; this.ll = ll; const g = this.cv.getContext("2d"), I = g.createImageData(PX, PX), D = I.data, L = DIBUJO[this.k], C = { 1: mez(this.c, [255, 255, 255], 0.22), 2: this.c, 3: mez(this.c, [60, 24, 62], 0.3), w: mez(this.c, [255, 255, 255], 0.78) }, su = y1 - lleno + 1;
    for (let y = 0; y < PX; y++) for (let x = 0; x < PX; x++) { const c = L[y][x]; if (c === ".") continue; let p = FIJO[c]; if (c === "#" && this.baja) p = [196, 44, 66]; if (!p) p = y >= su ? (y === su && lleno < n ? C.w : C[c]) : VACIO[c]; const i = (y * PX + x) * 4; D[i] = p[0]; D[i + 1] = p[1]; D[i + 2] = p[2]; D[i + 3] = 255; } g.putImageData(I, 0, 0);
  }
  quita() { cancelAnimationFrame(this.rq); this.rq = 0; }
}
/** Un dibujito suelto, sin nivel. */
export const dibujito = (k) => { const v = new Vasito(k); const g = v.cv.getContext("2d"); DIBUJO[k].forEach((f, y) => { for (let x = 0; x < PX; x++) { const p = FIJO[f[x]]; if (p) { g.fillStyle = `rgb(${p})`; g.fillRect(x, y, 1, 1); } } }); return v.cv; };
for (const k in DIBUJO) if (DIBUJO[k].length !== PX || DIBUJO[k].some((f) => f.length !== PX)) console.warn("[barritas]", k, DIBUJO[k].map((f) => f.length).join());

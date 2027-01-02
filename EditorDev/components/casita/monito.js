/**
 * EL MONITO (Fase 57): un personajito en pixel art, de tres cuartos y viendo hacia adelante (como los de los
 * juegos de antes), hecho cuadrito por cuadrito en una rejilla de 25 × 41. Cada parte va en su grupo para que
 * camine, salude, se siente y ponga caritas (las clases de siempre: ca-pi, ca-pd, ca-bi, ca-bd, ca-cabeza,
 * ojo-n, ojo-f, ojo-z, ojo-c, ojo-g, ojo-s, bo-n, bo-a, bo-o, bo-t, bo-b…; ver casita.css).
 * El sombreado (luz de arriba a la derecha) y el contorno oscuro de cada parte se calculan solos, así que
 * para agregar ropa o un peinado basta con dibujar su forma.
 * Mide lo mismo que antes (100 × 170, pies en y = 166): un cuadrito = 4.
 *
 * (Fase 96) MÁS DETALLE, SIN DEJAR DE SER PIXEL: se diseña igual en la rejilla de 25 × 41 y al final cada parte se pasa
 * a una rejilla FINA del doble (cuadritos de 2) con un escalado de pixel art (Scale2x: las orillas en diagonal salen
 * redonditas, nada se emborrona). Ahí van los detalles que no cabían: el contorno más delgado, los ojitos con su
 * pupila y dos brillitos, la boquita, las cejas finas y los mechones del pelo. El cuarto en 3D sigue usando la rejilla
 * de siempre (un cuadrito = un cubito): monitoSVG(ropa, { fino: false }).
 * (Fase 96) EL PELO DE LOS CUATRO LADOS: cada peinado tiene su vista de lado (tres cuartos, a la derecha o reflejada a
 * la izquierda), de frente y de espaldas dibujadas para que coincidan: la cola alta es UNA cola (atrás, al centro), la
 * trenza UNA trenza, el chongo UN chongo arriba; de espaldas el pelo largo es una cortina entera, el afro, el bob, los
 * picos y el chinito conservan su forma, y el rapado se ve rapado (no calvo).
 */
import { cuerpoVista, cuerpoSentado, peloFino, sombraDelPelo } from "./cuerpo.js";
import { caritaSVG, narizDeLado, CARITAS, cssCarita, OCULTO_CARA } from "./carita.js";
/** (Fase 116) Las caritas (para el monito de bulto y las pruebas). */
export { CARITAS, cssCarita, OCULTO_CARA };

export const PIELES = ["#fff0e6", "#ffe6d2", "#ffe0c8", "#f6d3b8", "#e8b896", "#c98e68", "#9a6644", "#6e4630"];
export const COLOR_PELO = ["#3a2a35", "#5a3b2e", "#8a5a3b", "#c2603a", "#d9a05b", "#f2d27a", "#e8e1d9", "#ff86b0", "#9b6be0", "#5b8fd9", "#2f2f3a", "#6fbfa0"];
export const COLOR_OJOS = ["#5a3b2e", "#2f2a35", "#3f8a4f", "#3f78c9", "#c08a3e", "#7d8a99", "#8a5ac8", "#d9487f"];
export const COLOR_ROPA = ["#ff8fb8", "#ff5c93", "#ffb3cf", "#c39bff", "#9b6be0", "#7aa7ff", "#86d6f2", "#6fd3a6", "#ffd36e", "#ff9e7a", "#ffffff", "#f3e3d3", "#cfd6de", "#4a5a8a", "#3a3f4a", "#3a2a35", "#8a2e3f"];
export const PEINADOS = [["largo", "Largo"], ["lacio", "Lacio"], ["ondulado", "Ondulado"], ["trenza", "Trenza"], ["coletas", "Coletas"], ["chongo", "Chongo"], ["cola", "Cola alta"], ["bob", "Bob"], ["afro", "Afro"], ["corto", "Corto"], ["picos", "Picos"], ["copete", "Copete"], ["chino", "Chinito"], ["rapado", "Rapado"]];
export const ARRIBAS = [["playera", "Playera"], ["tirantes", "Tirantes"], ["vestido", "Vestido"], ["sudadera", "Sudadera"], ["sueter", "Suéter"], ["blusita", "Blusita"], ["camisa", "Camisa"], ["rayas", "Rayitas"], ["chamarra", "Chamarra"], ["pijama", "Pijama"], ["overol", "Overol"]];
export const ABAJOS = [["pantalon", "Pantalón"], ["jeans", "Jeans"], ["deportivo", "Deportivo"], ["falda", "Falda"], ["short", "Short"]];
export const CALZADOS = [["tenis", "Tenis"], ["botas", "Botas"], ["flats", "Flats"]];
export const OJOS = [["redondos", "Redonditos"], ["grandes", "Grandotes"], ["pestanas", "Pestañitas"], ["puntitos", "Puntitos"]];
export const PECAS = [["no", "Sin pecas"], ["si", "Con pecas"]];
export const ACCESORIOS = [["ninguno", "Nada"], ["mono", "Moño"], ["diadema", "Diadema"], ["flores", "Flores"], ["pasador", "Pasador"], ["orejitas", "Orejitas"], ["gorra", "Gorra"], ["gorro", "Gorrito"], ["lentes", "Lentes"], ["corona", "Corona"], ["audifonos", "Audífonos"], ["bufanda", "Bufanda"], ["aretes", "Aretes"]];

/** La ropa de entrada, según lo que eligió en su perfil (mujer u hombre; si no, algo lindo para todos). */
export function ropaDe(genero) {
  if (genero === "Mujer") return { piel: PIELES[2], pelo: "cola", peloColor: "#2f2f3a", ojosColor: "#3f78c9", arriba: "tirantes", arribaColor: "#cfd6de", abajo: "pantalon", abajoColor: "#8a2e3f", zapatos: "#ffd36e", calzado: "tenis", ojos: "pestanas", pecas: "no", accesorio: "mono" };
  if (genero === "Hombre") return { piel: PIELES[3], pelo: "picos", peloColor: "#5b8fd9", ojosColor: "#3f8a4f", arriba: "tirantes", arribaColor: "#cfd6de", abajo: "deportivo", abajoColor: "#3a3f4a", zapatos: "#ffd36e", calzado: "tenis", ojos: "redondos", pecas: "no", accesorio: "ninguno" };
  return { piel: PIELES[3], pelo: "chino", peloColor: "#8a5a3b", ojosColor: "#5a3b2e", arriba: "sudadera", arribaColor: "#c39bff", abajo: "pantalon", abajoColor: "#4a5a8a", zapatos: "#ff5c93", calzado: "tenis", ojos: "grandes", pecas: "no", accesorio: "ninguno" };
}

/* ── Colores ── */
const seguro = (c, d) => (/^#[0-9a-f]{6}$/i.test(c || "") ? c.toLowerCase() : d);
const rgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const hex = (a) => "#" + a.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
/** Más oscuro, un poquito hacia el morado (las sombras se ven más bonitas que sólo grises). */
const osc = (h, k = 0.78) => { const [r, g, b] = rgb(h); return hex([r * k, g * k * 0.97, b * k + (1 - k) * 40]); };
/** La sombra de la piel: más cálida (hacia rosita), nunca grisácea. */
const sombraPiel = (h, t = 0.2) => { const [r, g, b] = rgb(h), w = [176, 92, 96]; return hex([r + (w[0] - r) * t, g + (w[1] - g) * t, b + (w[2] - b) * t]); };
const cla = (h, t = 0.3) => { const [r, g, b] = rgb(h); return hex([r + (255 - r) * t, g + (255 - g) * t, b + (255 - b) * t * 0.9]); };

/* ── La rejilla ── */
const U = 4, Y0 = 2, ANCHO = 25;
/** (Fase 96) ¿Se dibuja fino (cuadritos de 2)? Lo decide monitoSVG mientras arma un monito. */
let FINO = true, PLANO = false;
class Capa {
  /** f = 1: cuadritos de 4 (la rejilla de diseño); f = 2: la rejilla fina (cuadritos de 2). */
  constructor(f = 1) { this.m = new Map(); this.f = f; }
  static k(c, r) { return (r + 20) * 128 + c + 4; }
  pon(c, r, col) { const f = this.f; if (c < 0 || c >= ANCHO * f || r < -6 * f || r > 41 * f + 1) return this; this.m.set(Capa.k(c, r), [c, r, col]); return this; }
  hay(c, r) { return this.m.has(Capa.k(c, r)); }
  de(c, r) { return this.m.get(Capa.k(c, r))?.[2]; }
  quita(c, r) { this.m.delete(Capa.k(c, r)); return this; }
  fila(r, c0, c1, col) { for (let c = c0; c <= c1; c++) this.pon(c, r, col); return this; }
  caja(c0, r0, c1, r1, col) { for (let r = r0; r <= r1; r++) this.fila(r, c0, c1, col); return this; }
  /** Varias filas de una: [[fila, desde, hasta], …]. */
  filas(lista, col) { for (const [r, a, b] of lista) this.fila(r, a, b, col); return this; }
  ovalo(cx, cy, rx, ry, col, si = () => true) { for (let r = Math.floor(cy - ry); r <= Math.ceil(cy + ry); r++) for (let c = Math.floor(cx - rx); c <= Math.ceil(cx + rx); c++) if (((c - cx) / rx) ** 2 + ((r - cy) / ry) ** 2 <= 1.02 && si(c, r)) this.pon(c, r, col); return this; }
  cada(f) { for (const [c, r, col] of [...this.m.values()]) f(c, r, col); }
  /** Sombrea lo que es de `base`: el lado de atrás (izquierda) y abajo más oscuros; arriba a la derecha, luz. */
  sombrea(base, { o = osc(base), l = cla(base, 0.28), luz = true } = {}) {
    const es = (c, r) => this.hay(c, r);   // (sólo en la orilla de la figura, no junto a los dibujitos)
    const cambios = [];
    this.cada((c, r, col) => {
      if (col !== base) return;
      if (!es(c - 1, r) || !es(c, r + 1)) cambios.push([c, r, o]);
      else if (luz && !es(c, r - 1) && es(c + 1, r)) cambios.push([c, r, l]);
    });
    // (Fase 105) Lo de antes se guarda: en fino, el volumen (rampas de color) sustituye a esta sombra de orilla.
    this._antes ||= new Map();
    for (const [c, r, col] of cambios) { const k = Capa.k(c, r); if (!this._antes.has(k)) this._antes.set(k, this.de(c, r)); this.pon(c, r, col); }
    return this;
  }
}
/* ── (Fase 105) VOLUMEN CON COLOR ──
   Cada parte del cuerpo (piel, ropa, zapatos, pelo) se sombrea en la rejilla fina como un volumen redondo con la luz
   de arriba a la derecha: cinco tonos por color (sombra honda, sombra, base, luz y brillo) que no son negro ni gris,
   sino el mismo color corrido de tono —las sombras hacia el morado frío (en la piel, hacia el rosita cálido) y las
   luces hacia el dorado—, con un tramado de 2 × 2 entre tono y tono, oclusión donde una parte tapa a otra (la camisa
   bajo los brazos) y, en el pelo, su banda de brillo. */
const hslDe = (h) => { const [r, g, b] = rgb(h).map((v) => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let H = 0, Sa = 0; if (mx !== mn) { const d = mx - mn; Sa = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); H = (mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60; } return [H, Sa, l]; };
const deHsl = (H, Sa, L) => { H = (((H % 360) + 360) % 360) / 360; const q = L < 0.5 ? L * (1 + Sa) : L + Sa - L * Sa, p = 2 * L - q, f = (t) => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 0.5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; }; return hex([f(H + 1 / 3), f(H), f(H - 1 / 3)].map((v) => v * 255)); };
const hacia = (h, meta, t) => h + ((((meta - h) % 360) + 540) % 360 - 180) * t;
const RAMPAS = new Map();
function rampaDe(col, tipo) {
  const key = col + tipo;
  if (RAMPAS.has(key)) return RAMPAS.get(key);
  let r = [col, col, col, col, col];
  // (La piel: su sombra rosita de siempre, más honda, y luces cremositas; nada de naranja.)
  if (tipo === "piel" && /^#[0-9a-f]{6}$/i.test(col)) r = [sombraPiel(col, 0.36), sombraPiel(col, 0.19), col, cla(col, 0.14), cla(col, 0.28)];
  else if (/^#[0-9a-f]{6}$/i.test(col)) {
    const [H0, Sa, L] = hslDe(col), piel = tipo === "piel", H = Sa < 0.06 && !piel ? 262 : H0;
    const frio = piel ? 345 : 262, calido = piel ? 32 : 46, k = L > 0.84 ? 1.25 : L < 0.22 ? 0.75 : 1, s0 = Sa < 0.06 && !piel ? 0.06 : Sa;
    const so = (dl, dh, ds) => deHsl(hacia(H, frio, dh), Math.min(1, s0 + ds), Math.max(0.03, L - dl * k));
    const lu = (dl, dh, ds) => deHsl(hacia(H, calido, dh), Math.max(0, Math.min(1, s0 + ds)), Math.min(0.97, L + dl * (L > 0.84 ? 0.4 : 1)));
    r = [so(0.24, 0.2, piel ? 0.1 : 0.05), so(0.12, 0.11, piel ? 0.07 : 0.03), col, lu(0.07, 0.07, -0.02), lu(0.14, 0.13, -0.05)];
  }
  RAMPAS.set(key, r);
  return r;
}
const BAYER = [[0, 2], [3, 1]];
function volumen(L2, { tipo = "tela", ao = null, arriba = 0.14, abajo = 0.18, piel = null } = {}) {
  const n = new Capa(2), hay = (c, r) => L2.hay(c, r);
  for (const [c, r, col] of L2.m.values()) {
    if (col[0] !== "#") { n.pon(c, r, col); continue; }
    let a = c, b = c, t = r, d = r;
    while (hay(a - 1, r)) a--; while (hay(b + 1, r)) b++; while (hay(c, t - 1)) t--; while (hay(c, d + 1)) d++;
    const w = b - a, nx = w ? (2 * (c - a)) / w - 1 : 0, nz = Math.sqrt(Math.max(0, 1 - nx * nx)), v = d > t ? (r - t) / (d - t) : 0.5;
    let I = w <= 1 ? 0.55 : 0.52 + 0.3 * nx + 0.2 * (nz - 0.55);
    I += arriba * (1 - v) * (1 - v) - abajo * v * v;
    // La oclusión: junto a lo que la tapa (un brazo sobre la camisa), más honda.
    if (ao) for (let k = 1; k <= 2; k++) if (ao.hay(c - k, r) || ao.hay(c + k, r)) { I -= k === 1 ? 0.24 : 0.13; break; }
    // El brillo del pelo: una banda cerca de la coronilla, cortada en mechoncitos.
    if (tipo === "pelo" && v > 0.1 && v < 0.2 && nx > -0.4 && (c + (r >> 1)) % 4 !== 0) I += 0.24;
    I += (BAYER[r & 1][c & 1] / 4 - 0.375) * (tipo === "pelo" ? 0.04 : 0.06);
    n.pon(c, r, rampaDe(col, piel?.includes(col) ? "piel" : tipo)[I < 0.17 ? 0 : I < 0.36 ? 1 : I < 0.66 ? 2 : I < 0.86 ? 3 : 4]);
  }
  return n;
}
/* (Fase 105) Retoques de forma en la rejilla fina (x, y = el doble de la de diseño). */
const pinta = (n, c, r, col) => { if (n.hay(c, r)) n.pon(c, r, col); };
/** La mano: la muñeca más delgadita, el pulgar del lado de adentro, los nudillos y los deditos. */
function manos(n, c0, dentro, piel) {
  const x0 = c0 * 2, X = (c) => (dentro > 0 ? x0 + c : x0 + 3 - c), P2 = sombraPiel(piel, 0.3);
  if (!n.hay(x0 + 1, 48) && !n.hay(x0 + 2, 48)) return;
  formaBrazo(n, c0, dentro);
  // La mano: más llenita que la muñeca, redondita abajo, con el pulgar hacia el cuerpo y los deditos.
  for (const r of [48, 49, 50]) for (let c = 0; c <= 3; c++) n.pon(X(c), r, piel);
  n.pon(X(4), 48, piel).pon(X(4), 49, piel).pon(X(4), 50, P2);
  n.pon(X(1), 48, cla(piel, 0.2)).pon(X(2), 48, cla(piel, 0.2));
  n.pon(X(1), 51, piel).pon(X(2), 51, P2).pon(X(3), 51, piel).quita(X(0), 51).pon(X(1), 50, P2);
}
/** La forma del brazo (piel y manga): el hombro redondito y el antebrazo que se adelgaza hacia la muñeca. */
function formaBrazo(n, c0, dentro) {
  const x0 = c0 * 2, X = (c) => (dentro > 0 ? x0 + c : x0 + 3 - c);   // (c: 0 = la orilla de afuera … 3 = la de adentro)
  n.quita(X(0), 30).quita(X(1), 30).quita(X(0), 31);
  for (const r of [44, 45, 46, 47]) n.quita(X(0), r);
}
/** Las piernas: la rodilla (su brillito sin pantalón) y la pantorrilla. */
function rodillas(n, c0, piel) { const x0 = c0 * 2; pinta(n, x0 + 3, 64, cla(piel, 0.26)); pinta(n, x0 + 4, 64, cla(piel, 0.18)); pinta(n, x0 + 2, 66, sombraPiel(piel, 0.22)); }
/** Los pliegues del pantalón: atrás de la rodilla y amontonados en el tobillo. */
function pliegues(n, c0, B) {
  const x0 = c0 * 2, o = osc(B, 0.8), l = cla(B, 0.2);
  for (const [c, r] of [[1, 62], [2, 63], [4, 64], [1, 69], [2, 70], [4, 69], [3, 71]]) if (n.de(x0 + c, r) === B) n.pon(x0 + c, r, o);
  for (const [c, r] of [[2, 62], [3, 63], [2, 69], [3, 70]]) if (n.de(x0 + c, r) === B) n.pon(x0 + c, r, l);
}
/** Los tenis: la puntita redonda, su raya de lado, la suela con su orilla y el talón. */
function tenis(n, c0, Z, calzado) {
  const x0 = c0 * 2;
  if (calzado !== "botas" && calzado !== "flats") { n.quita(x0 + 7, 76); for (let c = x0 + 1; c <= x0 + 4; c++) pinta(n, c, 78, cla(Z, 0.55)); pinta(n, x0 + 5, 77, cla(Z, 0.55)); }
  for (let c = x0; c <= x0 + 7; c++) if (n.hay(c, 81)) n.pon(c, 81, "#cfc6d8");
  pinta(n, x0, 79, osc(Z, 0.7));
}
/** El torso: los pliegues de la cintura y, con escote, las clavículas. */
function pecho(n, A, piel, B = null) {
  const o = osc(A, 0.86);
  // Los hombros siguen hasta el brazo y la cintura se redondea hacia la cadera.
  for (const c of [17, 32]) if (n.hay(c + (c < 24 ? 1 : -1), 31)) n.pon(c, 31, n.de(c + (c < 24 ? 1 : -1), 31));
  for (const r of [42, 43]) { n.quita(16, r); n.quita(33, r); }
  for (const [c, r] of [[18, 44], [19, 45], [20, 46], [31, 44], [30, 45], [29, 46], [24, 47], [25, 46]]) if (n.de(c, r) === A) n.pon(c, r, o);
  for (const [c, r] of [[20, 33], [21, 33], [22, 34], [27, 34], [28, 33], [29, 33]]) if (n.de(c, r) === piel) n.pon(c, r, sombraPiel(piel, 0.28));
  // La entrepierna del pantalón (donde se separan los muslos) y su costura.
  if (B) for (const [c, r] of [[24, 52], [25, 52], [24, 53], [25, 53], [23, 53], [26, 53]]) if (n.de(c, r) === B || n.de(c, r) === osc(B, 0.82)) n.pon(c, r, osc(B, 0.74));
}
/** (Fase 105) Marca una capa para que, en fino, lleve volumen (y sus retoques de forma: `pulir(capaFina)`). */
const vol = (L, op) => { L._vol = op; return L; };
/**
 * (Fase 116) Las puntas del pelo en la rejilla fina (antes de sombrearlo): el fleco se abre en mechones con punta (un
 * pico cada cuatro pixeles y una muesca entre uno y otro) y, en los peinados parados, la orilla de arriba y de los lados
 * se eriza en mechoncitos que se ladean (no antenitas sueltas). `fleco`: [col0, col1, fila0, fila1] de lo que cae sobre
 * la frente; `erizo`: 1 o 2 (qué tan parado).
 */
function puntasPelo(n, P, { fleco = null, erizo = 0, semilla = 0, lado = 0 } = {}) {
  const hay = (c, r) => n.hay(c, r);
  if (fleco) {
    const [c0, c1, r0, r1] = fleco;
    for (let c = c0; c <= c1; c++) {
      let b = null;
      for (let r = r1; r >= r0; r--) if (hay(c, r) && !hay(c, r + 1)) { b = r; break; }
      if (b == null || !hay(c, b - 1)) continue;
      const k = (c - c0 + semilla) % 4;
      if (k === 0) n.quita(c, b);
      else if (k === 2 && b + 1 <= r1) n.pon(c, b + 1, P);
    }
  }
  if (erizo) {
    const cs = [...n.m.values()].map((x) => x[0]), rs = [...n.m.values()].map((x) => x[1]);
    const cmin = Math.min(...cs), cmax = Math.max(...cs), rmin = Math.min(...rs);
    // Arriba: mechoncitos ladeados hacia afuera del centro (la coronilla está un poco a la izquierda de lado).
    const centro = (cmin + cmax) / 2 + lado;
    for (let c = cmin + 2; c <= cmax - 2; c++) {
      let t = null;
      for (let r = rmin - 1; r <= rmin + 14; r++) if (hay(c, r)) { t = r; break; }
      if (t == null || (c + semilla) % 5 !== 0) continue;
      const dx = c < centro ? -1 : 1;
      n.pon(c, t - 1, P).pon(c + dx, t - 1, P);
      if (erizo > 1) n.pon(c + dx, t - 2, P);
      if (hay(c - dx * 2, t) && !hay(c - dx * 2, t - 1)) n.quita(c - dx * 2, t);
    }
    // Los lados: mechones que salen y apuntan para abajo.
    for (let r = rmin + 6; r <= rmin + 22; r++) {
      if ((r + semilla) % 4 !== 0) continue;
      let a = null, b = null;
      for (let c = cmin - 2; c <= cmax + 2; c++) if (hay(c, r)) { if (a == null) a = c; b = c; }
      if (a == null) continue;
      n.pon(a - 1, r, P).pon(a - 1, r + 1, P);
      n.pon(b + 1, r, P).pon(b + 1, r + 1, P);
    }
  }
  return n;
}
/** El contorno de un grupo de capas: cada orilla, del color de lo que bordea pero mucho más oscuro. */
function contorno(capas, k = 0.42, sin = null) {
  const todo = new Map();
  for (const L of capas) for (const [key, v] of L.m) todo.set(key, v);
  const o = new Capa(capas[0]?.f || 1);
  // (Fase 97) Contorno con luz («selout»): arriba y a la izquierda (de donde viene la luz) un poco más clarito; abajo y
  // a la derecha, más hondo. Así la orilla también tiene volumen, como en el pixel art hecho a mano.
  for (const [, [c, r, col]] of todo) for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const k2 = Capa.k(c + dc, r + dr);
    // (Fase 96) `sin`: lo que ya está pintado debajo (el pelo que cae no se marca encima de la nuca).
    if (!todo.has(k2) && !o.m.has(k2) && !(sin && sin.m.has(k2))) o.pon(c + dc, r + dr, osc(col, dr < 0 || dc < 0 ? Math.min(0.62, k + 0.16) : Math.max(0.3, k - 0.06)));
  }
  return o;
}
/** Una capa en SVG: cuadritos juntados por fila y (Fase 96) un solo trazo por color (pocos elementos aunque sea fino:
 *  el teléfono dibuja decenas de trazos en vez de miles de cuadritos), con los bordes nítidos. */
function svgDe(L) {
  const u = U / (L.f || 1), filas = new Map(), porColor = new Map();
  for (const [c, r, col] of L.m.values()) { if (!filas.has(r)) filas.set(r, []); filas.get(r).push([c, col]); }
  for (const [r, l] of filas) {
    l.sort((a, b) => a[0] - b[0]);
    for (let i = 0; i < l.length;) {
      let j = i;
      while (j + 1 < l.length && l[j + 1][0] === l[j][0] + 1 && l[j + 1][1] === l[i][1]) j++;
      const col = l[i][1], d = `M${l[i][0] * u} ${Y0 + r * u}h${(j - i + 1) * u}v${u}h-${(j - i + 1) * u}z`;
      porColor.set(col, (porColor.get(col) || "") + d);
      i = j + 1;
    }
  }
  let s = "";
  for (const [col, d] of porColor) s += `<path fill="${col}" d="${d}"/>`;
  return s;
}
/**
 * (Fase 96) A la rejilla fina con Scale2x: cada cuadrito se vuelve 2 × 2 y sus esquinas toman el color de junto cuando
 * la orilla va en diagonal (lo vacío también cuenta como color: así la silueta se redondea sin perder lo pixel).
 */
const FINOS = new WeakMap();
function fino(L) {
  if (!FINO || !L || L.f === 2) return L;
  if (FINOS.has(L)) return FINOS.get(L);
  // (Fase 105) Con volumen: sin la sombra de orilla de antes (la sustituyen las rampas).
  const V = L._vol, L0 = L;
  if (V && L._antes?.size) { const c0 = new Capa(L.f); for (const [k, x] of L.m) c0.m.set(k, L._antes.has(k) ? [x[0], x[1], L._antes.get(k)] : x); L = c0; }
  const n0 = new Capa(2), de = (c, r) => L.de(c, r) ?? null, vistos = new Set();
  for (const [c0, r0] of L.m.values()) for (const [dc, dr] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const c = c0 + dc, r = r0 + dr, k = Capa.k(c, r);
    if (vistos.has(k)) continue;
    vistos.add(k);
    const P = de(c, r), A = de(c, r - 1), B = de(c + 1, r), C2 = de(c - 1, r), D = de(c, r + 1);
    let e1 = P, e2 = P, e3 = P, e4 = P;
    if (C2 === A && C2 !== D && A !== B) e1 = A;
    if (A === B && A !== C2 && B !== D) e2 = B;
    if (D === C2 && D !== B && C2 !== A) e3 = C2;
    if (B === D && B !== A && D !== C2) e4 = D;
    const x = c * 2, y = r * 2;
    if (e1) n0.pon(x, y, e1);
    if (e2) n0.pon(x + 1, y, e2);
    if (e3) n0.pon(x, y + 1, e3);
    if (e4) n0.pon(x + 1, y + 1, e4);
  }
  let n = n0;
  // (`PLANO`: para el monito de bulto, que pone su propia luz: la forma sí, las rampas no.)
  // (Fase 106) El pelo trae su propio sombreado (mechones y capas).
  if (V) { V.pulir?.(n); if (!PLANO) n = V.sombra ? V.sombra(n) : volumen(n, { ...V, ao: V.ao ? unir(V.ao.map(fino)) : null }); }
  FINOS.set(L0, n);
  return n;
}
/** (Fase 105) Varias capas finas en una (para la oclusión). */
function unir(capas) { const n = new Capa(2); for (const L of capas) if (L) for (const [k, x] of L.m) n.m.set(k, x); return n; }
/** (Fase 96) Los mechones (en la rejilla fina): rayitas más oscuras y destellos en lo que cae (y en la nuca, de la
 *  coronilla para abajo). Sólo por dentro (las orillas se quedan con su sombra). */
function mechones(L2, P, modo = "cae") {
  if (!FINO || L2.f !== 2) return L2;
  const n = new Capa(2), os = osc(P, 0.84), cl = cla(P, 0.22);
  for (const [c, r, col] of L2.m.values()) n.pon(c, r, col);
  for (const [c, r, col] of L2.m.values()) {
    if (col !== P || !(L2.hay(c - 1, r) && L2.hay(c + 1, r) && L2.hay(c, r - 1) && L2.hay(c, r + 1))) continue;
    if (modo === "cae" || (modo === "nuca" && r >= 8)) { if (c % 4 === 1 && r % 9 !== 0) n.pon(c, r, os); else if (c % 4 === 3 && r % 14 < 3) n.pon(c, r, cl); }
  }
  return n;
}
/**
 * (Fase 96) Detallitos de la ropa (en la rejilla fina): pliegues en la cintura y la costura del dobladillo de la
 * playera, los pliegues de la falda, la raya del pantalón y las agujetas de los tenis.
 */
function telaFina(L, col, { pliegues = false, dobladillo = false, falda = null, raya = null, agujetas = null } = {}) {
  if (!FINO) return L;
  const L2 = fino(L), n = new Capa(2), os = osc(col, 0.88), cl = cla(col, 0.32);
  for (const [c, r, x] of L2.m.values()) n.pon(c, r, x);
  for (const [c, r, x] of L2.m.values()) {
    if (x !== col) continue;
    const dentro = L2.de(c - 1, r) === col && L2.de(c + 1, r) === col;
    if (pliegues && dentro && r >= 41 && r <= 47 && (c + r) % 7 === 0) n.pon(c, r, os);
    if (dobladillo && dentro && c % 2 === 0) { const ab = L2.de(c, r + 2); if (ab !== undefined && ab !== col && L2.de(c, r + 1) === col) n.pon(c, r, cl); }
    if (falda && dentro && r >= falda[0] && r <= falda[1] && c % 4 === 0) n.pon(c, r, os);
    if (raya != null && c === raya && r >= 55 && r <= 70) n.pon(c, r, cl);
  }
  if (agujetas != null) for (const [dc, rr] of [[1, 74], [3, 74], [2, 75]]) if (L2.hay(agujetas + dc, rr)) n.pon(agujetas + dc, rr, "#ffffff");
  return n;
}
/** (Fase 96) Lo que se pinta: fino (si toca) y en SVG; y el contorno de varias capas, también fino. */
const S = (L) => svgDe(fino(L));
const Bd = (capas, sin = null) => svgDe(contorno(capas.map(fino), 0.42, sin && fino(sin)));
const SP = (L, P, modo) => svgDe(L._vol?.sombra ? fino(L) : mechones(fino(L), P, modo));

/** (Fase 58) Una pierna en dos partes (muslo y canilla) para doblarla de verdad al sentarse. */
function piernaSVG(clase, capas, corte = 31) {
  capas = capas.map(fino);
  const borde = contorno(capas), parte = (L, f) => { const n = new Capa(L.f), l2 = (corte + 1) * L.f - 1; for (const [c, r, col] of L.m.values()) if (f(r, l2)) n.pon(c, r, col); return n; };
  const arriba = (r, l) => r <= l, abajo = (r, l) => r > l;
  return `<g class="${clase}"><g class="ca-muslo">${svgDe(parte(borde, arriba))}${capas.map((L) => svgDe(parte(L, arriba))).join("")}</g><g class="ca-canilla">${svgDe(parte(borde, abajo))}${capas.map((L) => svgDe(parte(L, abajo))).join("")}</g></g>`;
}
/** (Fase 69) El bracito en dos: el brazo y el antebrazo (con la mano y lo que carga), para que se doble el codo. */
function brazoSVG(clase, capas, extra = "", { attrs = "", antes = "", corte = 20 } = {}) {
  capas = capas.map(fino);
  const borde = contorno(capas), parte = (L, f) => { const n = new Capa(L.f), l2 = (corte + 1) * L.f - 1; for (const [c, r, col] of L.m.values()) if (f(r, l2)) n.pon(c, r, col); return n; };
  const arriba = (r, l) => r <= l, abajo = (r, l) => r > l;
  return `<g class="${clase}"${attrs}>${antes}<g class="ca-brazo-a">${svgDe(parte(borde, arriba))}${capas.map((L) => svgDe(parte(L, arriba))).join("")}</g><g class="ca-antebrazo">${svgDe(parte(borde, abajo))}${capas.map((L) => svgDe(parte(L, abajo))).join("")}${extra}</g></g>`;
}
const grupo = (clase, capas, extra = "", { borde = true, attrs = "", antes = "" } = {}) => `<g${clase ? ` class="${clase}"` : ""}${attrs}>${antes}${borde ? Bd(capas) : ""}${capas.map(S).join("")}${extra}</g>`;

/* ── La cara (filas 3–13) ── */
const CARA = [[3, 9, 15], [4, 8, 16], [5, 7, 17], [6, 7, 17], [7, 7, 17], [8, 7, 17], [9, 7, 17], [10, 7, 17], [11, 8, 17], [12, 9, 16], [13, 10, 15]];

/* ── El pelo: la tapa de arriba (todos menos rapado/afro) y, por peinado, el fleco y lo de atrás ── */
function pelo(estilo, P) {
  const frente = new Capa(), atras = new Capa();
  const tapa = () => frente.filas([[0, 9, 14], [1, 7, 16], [2, 6, 17], [3, 5, 18], [4, 5, 18], [5, 5, 9], [6, 5, 9], [7, 6, 9], [8, 6, 8], [9, 6, 8], [10, 7, 8]], P);
  const fleco = (tipo = "normal") => {
    if (tipo === "recto") return frente.filas([[5, 10, 18], [6, 10, 17]], P);
    if (tipo === "picos") { frente.filas([[5, 10, 18]], P); for (const c of [10, 11, 13, 14, 16, 17]) frente.pon(c, 6, P); for (const c of [11, 14, 17]) frente.pon(c, 7, P); return frente; }
    if (tipo === "lado") { frente.filas([[5, 10, 18], [6, 10, 14], [7, 10, 12]], P); frente.pon(10, 8, P); return frente; }
    frente.filas([[5, 10, 18]], P); for (const c of [10, 11, 12, 15, 16]) frente.pon(c, 6, P); frente.pon(10, 7, P); frente.pon(15, 7, P);
    return frente;
  };
  const largo = (hasta, ancho = 4, onda = false) => {
    for (let r = 5; r <= hasta; r++) { const a = onda && r % 4 < 2 ? ancho - 1 : ancho; atras.fila(r, a, 10, P); }
    atras.fila(hasta + 1, ancho + 1, 9, P).fila(hasta + 2, ancho + 2, 8, P);
    atras.caja(13, 11, 16, 16, P);   // lo que cae detrás del hombro de enfrente
  };
  switch (estilo) {
    case "lacio": tapa(); fleco("recto"); largo(24, 4); atras.fila(26, 5, 10, P); break;
    case "ondulado": tapa(); fleco("lado"); largo(22, 4, true); break;
    case "trenza": tapa(); fleco("normal");
      for (let r = 9; r <= 23; r++) atras.fila(r, (r % 2) + 4, (r % 2) + 6, P);
      atras.pon(5, 24, "#ff86b0").pon(6, 24, "#ff86b0").pon(5, 25, P).pon(6, 26, P); break;
    case "coletas": tapa(); fleco("normal");
      atras.ovalo(4, 8, 2.2, 3.4, P).caja(3, 10, 5, 16, P).fila(17, 4, 4, P);
      atras.ovalo(18, 3, 2.2, 2.8, P).caja(18, 5, 20, 12, P).fila(13, 19, 19, P);
      atras.pon(5, 5, "#ff86b0").pon(17, 1, "#ff86b0"); break;
    case "chongo": tapa(); fleco("normal"); atras.ovalo(8, -2, 3, 2.4, P); frente.fila(0, 7, 9, "#ff86b0"); break;
    case "cola": tapa(); fleco("picos");
      atras.ovalo(5, 0, 2.5, 2, P).caja(2, 1, 5, 6, P).caja(1, 6, 4, 13, P).caja(2, 14, 3, 17, P).pon(2, 18, P);
      frente.pon(6, 1, "#c2336b").pon(6, 2, "#c2336b"); break;
    case "bob": tapa(); fleco("recto"); frente.caja(5, 5, 9, 13, P).fila(14, 6, 9, P).caja(16, 7, 18, 12, P); break;
    case "afro": frente.ovalo(12, 3, 9.4, 7, P, (c, r) => !(c >= 10 && c <= 18 && r >= 6)); fleco("normal"); break;
    case "corto": tapa(); fleco("normal"); break;
    case "picos": tapa(); frente.filas([[-1, 8, 9], [-2, 8, 8], [-1, 12, 13], [-2, 13, 13], [-1, 16, 16], [0, 15, 17], [2, 18, 18], [3, 19, 19]], P); fleco("picos"); frente.pon(4, 4, P).pon(4, 6, P); break;
    case "copete": tapa(); frente.filas([[-1, 11, 17], [-2, 13, 17], [-3, 15, 16], [0, 15, 18]], P); fleco("lado"); break;
    case "chino": {
      for (const [x, y] of [[8, 1], [11, 0], [14, 0], [17, 2], [6, 3], [5, 6], [6, 9], [18, 4], [10, 2], [13, 2]]) frente.ovalo(x, y, 2.2, 2.2, P, (c, r) => !(c >= 10 && r >= 6));
      for (const c of [10, 12, 14, 16]) frente.pon(c, 6, P);
      break;
    }
    case "rapado": frente.filas([[1, 8, 15], [2, 7, 16], [3, 6, 17], [4, 6, 17], [5, 6, 9], [6, 6, 9], [7, 6, 8], [8, 6, 8]], cla(P, 0.12)); break;
    default: tapa(); fleco("lado"); largo(21, 4);   // largo
  }
  // Sombra, luz y un brillito en la tapa.
  const base = estilo === "rapado" ? cla(P, 0.12) : P;
  frente.sombrea(base); atras.sombrea(base, { luz: false });
  if (estilo !== "rapado") for (const [c, r] of [[11, 2], [12, 1], [13, 1], [14, 1], [15, 2]]) if (frente.de(c, r)) frente.pon(c, r, cla(P, 0.32));
  // Mechones: rayitas más oscuras en lo largo de atrás.
  atras.cada((c, r, col) => { if (col === P && c % 3 === 1 && r > 8) atras.pon(c, r, osc(P, 0.86)); });
  return { frente, atras };
}

/** (Fase 96) Sin lo rosita (ligas y moños): para el chongo de frente, que lleva su liga al centro. */
function sinRosa(L) { const n = new Capa(L.f); for (const [c, r, col] of L.m.values()) if (col !== "#ff86b0" && col !== "#c2336b") n.pon(c, r, col); return n; }
/** (Fase 96) El pelo DE FRENTE: lo de enfrente reflejado (es parejo) y lo de atrás según el peinado; lo que de lado
 *  cuelga atrás (la trenza, la cola) de frente no se ve, y el chongo es uno solo, arriba al centro. */
function peloFrente(estilo, P, pf) {
  let frente = espejo(pf.frente, true), atras = espejo(pf.atras, false);
  if (estilo === "trenza") atras = new Capa();
  else if (estilo === "cola") { atras = new Capa(); frente.filas([[-1, 11, 13], [-2, 12, 13]], P); frente.sombrea(P); }
  else if (estilo === "chongo") {
    atras = new Capa();
    frente = espejo(sinRosa(pf.frente), true);
    frente.ovalo(12, -1.8, 2.6, 2.1, P); frente.sombrea(P);
    frente.fila(0, 10, 14, "#ff86b0").pon(12, -1, cla(P, 0.32)).pon(11, -2, cla(P, 0.32));
  }
  return { frente, atras };
}
/** (Fase 96) El pelo DE ESPALDAS: la nuca con el volumen del peinado y lo que cae sobre la espalda (entre los hombros).
 *  Coincide con el de lado: la cola y la trenza al centro, las coletas a los dos lados, el chongo arriba. */
function peloEspalda(estilo, P, piel) {
  const nuca = new Capa(), cae = new Capa(), PI = sombraPiel(piel, 0.1), ROSA = "#ff86b0";
  const base = estilo === "rapado" ? cla(P, 0.12) : P;
  // La cabeza de pelo corto: redondita, con su nuca de piel abajo (y la puntita del corte).
  const corta = (col = P) => {
    nuca.filas([[0, 9, 15], [1, 7, 17], [2, 6, 18], [3, 6, 18], [4, 6, 18], [5, 6, 18], [6, 6, 18], [7, 7, 17], [8, 7, 17], [9, 7, 17], [10, 7, 17], [11, 8, 16]], col);
    nuca.fila(12, 9, 15, PI).fila(13, 10, 14, PI).fila(12, 11, 13, col);
  };
  // El pelo largo: alrededor de la cabeza (más ancho que ella, sobre los hombros) y luego por la espalda.
  const cortina = (hasta, onda = false) => {
    nuca.filas([[0, 9, 15], [1, 7, 17], [2, 6, 18], [3, 5, 19], [4, 5, 19]], P);
    for (let r = 5; r <= 14; r++) { const o = onda && r % 4 >= 2 ? 1 : 0; nuca.fila(r, 5 + o, 19 - o, P); }
    for (let r = 15; r <= hasta; r++) { const o = onda && r % 4 >= 2 ? 1 : 0; cae.fila(r, 8 - o, 16 + o, P); }
  };
  switch (estilo) {
    case "lacio": cortina(25); cae.fila(26, 8, 16, P); break;
    case "ondulado": cortina(21, true); cae.fila(22, 9, 15, P); for (const c of [10, 11, 13, 14]) cae.pon(c, 23, P); break;
    case "bob": nuca.filas([[0, 9, 15], [1, 7, 17], [2, 6, 18], [3, 5, 19], [4, 5, 19]], P); for (let r = 5; r <= 13; r++) nuca.fila(r, 5, 19, P); nuca.fila(14, 6, 18, P); break;
    case "afro": nuca.ovalo(12, 3, 9.4, 7, P).filas([[10, 7, 17], [11, 8, 16]], P); nuca.fila(12, 9, 15, PI).fila(13, 10, 14, PI); break;
    case "trenza": corta(); cae.fila(11, 11, 13, P);
      for (let r = 12; r <= 24; r++) { if (r % 2) cae.pon(11, r, osc(P, 0.84)).pon(12, r, P).pon(13, r, P); else cae.pon(11, r, P).pon(12, r, P).pon(13, r, osc(P, 0.84)); }
      cae.fila(25, 11, 13, ROSA).fila(26, 11, 13, P).pon(12, 27, P); break;
    case "coletas": corta();
      for (const sx of [1, -1]) { const X = (c) => (sx > 0 ? c : 24 - c); const L = new Capa().ovalo(4, 8, 2.2, 3.4, P).caja(3, 10, 5, 16, P).fila(17, 4, 4, P); for (const [c, r, col] of L.m.values()) cae.pon(X(c), r, col); cae.pon(X(6), 5, ROSA).pon(X(6), 6, ROSA); }
      break;
    case "chongo": corta(); nuca.ovalo(12, -1.6, 3, 2.3, P).fila(0, 10, 14, ROSA); break;
    case "cola": corta(); nuca.fila(1, 11, 13, "#c2336b");
      // La cola baja desde la coronilla por en medio (con su orilla marcada sobre la cabeza) y se adelgaza.
      for (let r = 2; r <= 11; r++) cae.pon(11, r, osc(P, 0.8)).pon(12, r, P).pon(13, r, osc(P, 0.8));
      for (let r = 12; r <= 14; r++) cae.fila(r, 11, 13, P);
      cae.fila(15, 12, 13, P).fila(16, 12, 13, P).pon(12, 17, P); break;
    case "picos": corta(); nuca.filas([[-1, 8, 9], [-2, 8, 8], [-1, 11, 13], [-2, 12, 12], [-1, 15, 16], [-2, 16, 16], [2, 5, 5], [3, 4, 5], [2, 19, 19], [3, 19, 20]], P); break;
    case "copete": corta(); nuca.filas([[-1, 10, 14], [-2, 11, 13]], P); break;
    case "chino": corta(); for (const [x, y] of [[7, 2], [10, 0], [14, 0], [17, 2], [6, 5], [18, 5], [6, 8], [18, 8], [12, -1]]) nuca.ovalo(x, y, 2.2, 2.2, P, (c, r) => r <= 11); break;
    case "rapado": corta(base); break;
    case "corto": corta(); break;
    default: cortina(21); cae.fila(22, 9, 15, P); for (const c of [10, 12, 14]) cae.pon(c, 23, P);   // largo
  }
  nuca.sombrea(base); cae.sombrea(P, { luz: false });
  if (estilo !== "rapado") for (const [c, r] of [[10, 1], [11, 1], [12, 1], [13, 1], [14, 1], [9, 2], [15, 2]]) if (nuca.de(c, r) === P) nuca.pon(c, r, cla(P, 0.3));
  if (estilo === "chino") nuca.cada((c, r, col) => { if (col === P && (c + r * 2) % 4 === 0) nuca.pon(c, r, osc(P, 0.86)); });
  return { nuca, cae };
}

/* ── Los ojitos (con color) y las caritas ── */
const NEGRO = "#2a1d2b", BLANCO = "#ffffff", BOCA = "#b8325f", BOCA_SUAVE = "#9a4458";
function ojitos(estilo, I) {
  const n = new Capa();
  if (estilo === "grandes") n.caja(13, 8, 14, 8, NEGRO).caja(13, 9, 14, 9, I).pon(13, 10, BLANCO).pon(14, 10, osc(I, 0.7)).pon(16, 8, NEGRO).pon(16, 9, I).pon(16, 10, osc(I, 0.7));
  else if (estilo === "puntitos") n.pon(14, 8, NEGRO).pon(14, 9, NEGRO).pon(16, 8, NEGRO).pon(16, 9, NEGRO);
  else {
    n.fila(8, 13, 14, NEGRO).pon(13, 9, BLANCO).pon(14, 9, I).pon(13, 10, osc(I, 0.75)).pon(14, 10, I).pon(16, 8, NEGRO).pon(16, 9, I).pon(16, 10, osc(I, 0.75));
    if (estilo === "pestanas") n.pon(15, 7, NEGRO).pon(12, 8, NEGRO).pon(17, 7, NEGRO);
  }
  return n;
}
const C = (lista, col, f = 1) => { const L = new Capa(f); for (const [c, r] of lista) L.pon(c, r, col); return L; };
/**
 * (Fase 96) Un ojito en la rejilla fina: el párpado oscuro, el iris (más hondo arriba y con luz abajo), la pupila y dos
 * brillitos (el grande arriba y uno chiquito abajo). `ancho` 4 (de frente, o el de cerca de lado) o 2 (el de lejos).
 */
function ojoFino(n, x, y, I, ancho, estilo) {
  if (estilo === "puntitos") { const x0 = x + (ancho > 2 ? 1 : 0); n.caja(x0, y + 1, x0 + 1, y + 4, NEGRO).pon(x0, y + 1, "#6a5470"); return n; }
  // (Fase 111) EL ESTILO DULCE (el de la carita que mandaste): sin brillos blancos; el párpado oscuro, el ojo muy
  // hondo arriba que se va aclarando hacia abajo (de tu color), las esquinas de abajo redonditas y un solo brillito
  // suave del lado de la luz.
  const K = osc(I, 0.3), os = osc(I, 0.52), md = osc(I, 0.78), cl = cla(I, 0.16), luz = cla(I, 0.5);
  const alto = estilo === "grandes" ? 8 : 6, y0 = y + 6 - alto, x1 = x + ancho - 1, yb = y0 + alto - 1;
  n.fila(y0, x, x1, NEGRO);
  for (let r = y0 + 1; r <= yb; r++) { const t = (r - y0 - 1) / Math.max(1, alto - 2); n.fila(r, x, x1, t < 0.34 ? K : t < 0.6 ? os : t < 0.9 ? md : cl); }
  if (ancho >= 4) { n.quita(x, yb).quita(x1, yb).pon(x1 - 1, y0 + 1, luz); }
  else { n.quita(x1, yb).pon(x1, y0 + 1, luz); }
  return n;
}
/** (Fase 111) La fila del párpado de un ojito (para su orilla de afuera y sus pestañitas). */
const parpado = (y, estilo) => y + 6 - (estilo === "grandes" ? 8 : 6);
/** (Fase 96) Los ojitos finos, de frente y de lado (con sus pestañitas si las lleva). */
function ojosFinosF(estilo, I) {
  const n = new Capa(2);
  ojoFino(n, 18, 16, I, 4, estilo); ojoFino(n, 28, 16, I, 4, estilo);
  // (Fase 111) El párpado se alarga tantito hacia afuera; con pestañitas, además, su colita hacia arriba.
  if (estilo !== "puntitos") { const y0 = parpado(16, estilo); n.pon(17, y0, NEGRO).pon(32, y0, NEGRO); if (estilo === "pestanas") n.pon(16, y0 - 1, NEGRO).pon(33, y0 - 1, NEGRO); }
  return n;
}
function ojosFinosL(estilo, I) {
  const n = new Capa(2);
  ojoFino(n, 26, 16, I, 4, estilo); ojoFino(n, 32, 16, I, 2, estilo);
  if (estilo !== "puntitos") { const y0 = parpado(16, estilo); n.pon(25, y0, NEGRO).pon(34, y0, NEGRO); if (estilo === "pestanas") n.pon(24, y0 - 1, NEGRO).pon(35, y0 - 1, NEGRO); }
  return n;
}
function caritas(r, P, I, piel) {
  // (Fase 116) En la rejilla fina: la carita nueva (carita.js), de tres cuartos.
  if (FINO) return caritaSVG({ Capa, osc, cla, sombraPiel }, { vista: "l", piel, P, I, ojos: r.ojos }, svgDe);
  const ceja = osc(P, 0.8);
  const g = (cls, ...capas) => `<g class="${cls}">${capas.map(S).join("")}</g>`;
  // (Fase 96) Fino: cejas delgaditas, los ojitos con pupila y brillitos y una boquita sonriente.
  const F = FINO;
  return [
    g("ca-cejas", F ? C([[26, 14], [27, 13], [28, 13], [29, 13], [32, 13], [33, 13]], ceja, 2) : C([[13, 7], [14, 7], [16, 7]], ceja)),
    g("ca-cejas-e", C([[13, 6], [14, 7], [16, 7], [17, 6]], ceja)),
    g("ca-ojos ojo-n", F ? ojosFinosL(r.ojos, I) : ojitos(r.ojos, I)),
    g("ojo-f", C([[13, 9], [14, 8], [15, 9], [16, 8], [17, 9]], NEGRO)),
    g("ojo-z", C([[13, 9], [14, 9], [16, 9]], NEGRO)),
    g("ojo-c", C([[12, 8], [14, 8], [12, 9], [13, 9], [14, 9], [13, 10], [16, 8], [16, 9]], "#ff4d8d"), C([[12, 8]], "#ffc2d6")),
    g("ojo-g", C([[13, 9], [14, 9]], NEGRO), C([[16, 8]], NEGRO), C([[16, 9]], I)),
    g("ojo-s", C([[13, 8], [14, 8], [13, 9], [13, 10], [14, 10], [16, 8], [16, 10]], BLANCO), C([[14, 9], [16, 9]], NEGRO)),
    F ? g("bo-n", C([[31, 25], [32, 25]], BOCA_SUAVE, 2), C([[29, 22]], sombraPiel(piel, 0.22), 2)) : g("bo-n", C([[15, 12], [16, 12]], BOCA), C([[14, 11]], sombraPiel(piel, 0.3))),
    g("bo-a", C([[15, 12], [16, 12]], "#7d1f42"), C([[15, 13]], "#ff6f9c")),
    g("bo-o", C([[15, 12], [15, 13]], "#7d1f42")),
    g("bo-t", C([[14, 13], [15, 12], [16, 12]], BOCA)),
    g("bo-b", C([[15, 12]], BOCA), C([[16, 12], [17, 11], [17, 12]], "#ff5c93")),
  ].join("");
}

/* ── (Fase 60) La carita DE FRENTE: los dos ojitos iguales, la boquita en medio y sus chapitas ── */
const CARA_F = [[3, 9, 15], [4, 8, 16], [5, 7, 17], [6, 7, 17], [7, 7, 17], [8, 7, 17], [9, 7, 17], [10, 7, 17], [11, 8, 16], [12, 9, 15], [13, 10, 14]];
function ojitosF(estilo, I) {
  const n = new Capa();
  for (const c0 of [9, 14]) {
    if (estilo === "grandes") n.pon(c0, 7, NEGRO).pon(c0 + 1, 7, NEGRO).caja(c0, 8, c0 + 1, 9, I).pon(c0, 8, NEGRO).pon(c0 + 1, 8, NEGRO).pon(c0, 9, BLANCO).pon(c0, 10, osc(I, 0.7)).pon(c0 + 1, 10, I);
    else if (estilo === "puntitos") n.pon(c0 + (c0 < 12 ? 1 : 0), 8, NEGRO).pon(c0 + (c0 < 12 ? 1 : 0), 9, NEGRO);
    else {
      // Arriba el párpado oscuro, en medio el brillito y el color, abajo el color más hondo.
      n.fila(8, c0, c0 + 1, NEGRO).pon(c0, 9, BLANCO).pon(c0 + 1, 9, I).pon(c0, 10, osc(I, 0.72)).pon(c0 + 1, 10, I);
      if (estilo === "pestanas") n.pon(c0 < 12 ? c0 - 1 : c0 + 2, 8, NEGRO).pon(c0 < 12 ? c0 - 1 : c0 + 2, 7, NEGRO);
    }
  }
  return n;
}
function caritasF(r, P, I, piel) {
  if (FINO) return caritaSVG({ Capa, osc, cla, sombraPiel }, { vista: "f", piel, P, I, ojos: r.ojos }, svgDe);
  const ceja = osc(P, 0.8);
  const g = (cls, ...capas) => `<g class="${cls}">${capas.map(S).join("")}</g>`;
  const F = FINO;
  return [
    g("ca-cejas", F ? C([[18, 14], [19, 13], [20, 13], [21, 13], [28, 13], [29, 13], [30, 13], [31, 14]], ceja, 2) : C([[9, 7], [10, 6], [14, 6], [15, 7]], ceja)),
    g("ca-cejas-e", C([[9, 6], [10, 7], [14, 7], [15, 6]], ceja)),
    g("ca-ojos ojo-n", F ? ojosFinosF(r.ojos, I) : ojitosF(r.ojos, I)),
    g("ojo-f", C([[8, 9], [9, 8], [10, 8], [11, 9], [13, 9], [14, 8], [15, 8], [16, 9]], NEGRO)),
    g("ojo-z", C([[9, 9], [10, 9], [14, 9], [15, 9]], NEGRO), C([[9, 10], [15, 10]], sombraPiel(piel, 0.3))),
    g("ojo-c", C([[8, 8], [10, 8], [8, 9], [9, 9], [10, 9], [9, 10], [14, 8], [16, 8], [14, 9], [15, 9], [16, 9], [15, 10]], "#ff4d8d"), C([[8, 8], [14, 8]], "#ffc2d6")),
    g("ojo-g", C([[9, 9], [10, 9]], NEGRO), C([[14, 8], [15, 8]], NEGRO), C([[14, 9]], BLANCO), C([[15, 9]], I)),
    g("ojo-s", C([[9, 8], [10, 8], [9, 10], [10, 10], [8, 9], [14, 8], [15, 8], [14, 10], [15, 10], [16, 9]], BLANCO), C([[10, 9], [14, 9]], NEGRO)),
    F ? g("bo-n", C([[23, 25], [26, 25], [24, 26], [25, 26]], BOCA_SUAVE, 2)) : g("bo-n", C([[11, 12], [13, 12]], BOCA), C([[12, 13]], BOCA)),
    g("bo-a", C([[11, 12], [12, 12], [13, 12]], "#7d1f42"), C([[12, 13]], "#ff6f9c")),
    g("bo-o", C([[12, 12], [12, 13]], "#7d1f42")),
    g("bo-t", C([[11, 13], [12, 12], [13, 13]], BOCA)),
    g("bo-b", C([[12, 12]], BOCA), C([[13, 12], [12, 13]], "#ff5c93")),
  ].join("");
}
/** Las cosas de la cabeza, de frente: casi todas son la mitad de tres cuartos reflejada; unas van aparte. */
function accesorioF(k, P) {
  const a = new Capa(), ROSA = "#9b6be0", ORO = "#ffd84d";
  if (k === "lentes") { for (const c0 of [8, 13]) a.fila(7, c0, c0 + 3, NEGRO).fila(11, c0, c0 + 3, NEGRO).caja(c0, 8, c0, 10, NEGRO).caja(c0 + 3, 8, c0 + 3, 10, NEGRO); a.pon(12, 8, NEGRO).pon(7, 8, NEGRO).pon(17, 8, NEGRO); return a; }
  if (k === "aretes") return a.pon(6, 11, ORO).pon(18, 11, ORO);
  if (k === "audifonos") return a.filas([[-1, 9, 15], [0, 7, 8], [0, 16, 17], [1, 6, 6], [1, 18, 18]], ROSA).caja(5, 7, 7, 11, "#c39bff").caja(17, 7, 19, 11, "#c39bff").pon(7, 8, cla("#c39bff", 0.4)).pon(17, 8, cla("#c39bff", 0.4));
  return espejo(accesorio(k, P), !["mono", "orejitas"].includes(k));
}
/** (Fase 96) Los lentes en la rejilla fina: el armazón delgadito (no tapa los ojitos), el puente, las patitas y un
 *  brillito en cada mica. De frente, o de tres cuartos (la mica de lejos, angostita). */
function lentesFinos(deFrente) {
  const a = new Capa(2), M = "#3a2a40", BR = "rgba(255,255,255,.6)";
  const mica = (x0, x1) => { a.fila(14, x0, x1, M).fila(22, x0, x1, M); for (let y = 15; y <= 21; y++) a.pon(x0, y, M).pon(x1, y, M); };
  if (deFrente) { mica(16, 23); mica(26, 33); a.pon(24, 16, M).pon(25, 16, M).pon(15, 16, M).pon(14, 16, M).pon(34, 16, M).pon(35, 16, M); a.pon(21, 15, BR).pon(22, 16, BR).pon(31, 15, BR).pon(32, 16, BR); }
  else { mica(24, 31); mica(32, 35); for (let x = 18; x <= 23; x++) a.pon(x, 16, M); a.pon(29, 15, BR).pon(30, 16, BR).pon(34, 15, BR); }
  return a;
}
/** Refleja la mitad de una capa (la derecha o la izquierda) para que quede igualita de los dos lados. */
function espejo(L, der = true) {
  const n = new Capa();
  for (const [c, rr, col] of L.m.values()) if (der ? c >= 12 : c <= 12) n.pon(c, rr, col).pon(24 - c, rr, col);
  return n;
}

/* ── Accesorios (en la cabeza; la bufanda va en el cuello) ── */
function accesorio(k, P) {
  const a = new Capa(), ROSA = "#ff5c93", ROSA2 = "#ff9cbf", ORO = "#ffd84d";
  switch (k) {
    case "mono": a.filas([[0, 5, 5], [1, 5, 6], [2, 5, 5]], ROSA).filas([[0, 9, 9], [1, 8, 9], [2, 9, 9]], ROSA).pon(7, 1, ROSA2); break;
    case "diadema": a.fila(3, 7, 9, ROSA).fila(2, 10, 15, ROSA).pon(16, 3, ROSA).pon(13, 1, ROSA2).pon(14, 1, ROSA2).pon(13, 0, ROSA2); break;
    case "flores": for (const [c, r, col] of [[7, 2, ROSA2], [9, 1, ORO], [11, 0, "#c39bff"], [13, 0, "#86d6f2"], [15, 1, ROSA2], [17, 3, ORO]]) a.pon(c, r, col); break;
    case "pasador": a.pon(16, 4, ORO).pon(17, 4, ORO).pon(16, 3, cla(ORO, 0.5)); break;
    case "orejitas": a.filas([[-3, 6, 6], [-2, 6, 7], [-1, 6, 8], [0, 6, 9]], P).filas([[-3, 16, 16], [-2, 15, 16], [-1, 14, 16], [0, 13, 16]], P).pon(7, -1, ROSA2).pon(15, -1, ROSA2); break;
    case "gorra": a.filas([[-1, 9, 14], [0, 7, 16], [1, 6, 17], [2, 5, 18], [3, 5, 19]], ROSA).fila(4, 15, 21, osc(ROSA, 0.8)).pon(12, -2, BLANCO); break;
    case "gorro": a.filas([[-1, 9, 14], [0, 7, 16], [1, 6, 17], [2, 5, 18]], ROSA2).filas([[3, 5, 18], [4, 5, 18]], ROSA).ovalo(12, -2.6, 1.6, 1.4, BLANCO); for (const c of [7, 10, 13, 16]) a.pon(c, 1, osc(ROSA2, 0.86)); break;
    case "lentes": a.fila(7, 12, 15, NEGRO).fila(10, 12, 15, NEGRO).pon(12, 8, NEGRO).pon(12, 9, NEGRO).pon(15, 8, NEGRO).pon(15, 9, NEGRO).fila(7, 16, 17, NEGRO).fila(10, 16, 17, NEGRO).pon(17, 8, NEGRO).pon(17, 9, NEGRO).fila(8, 9, 11, NEGRO); break;
    case "corona": a.fila(0, 9, 15, ORO).filas([[-1, 9, 9], [-1, 12, 12], [-1, 15, 15], [-2, 9, 9], [-2, 12, 12], [-2, 15, 15]], ORO).pon(12, 0, "#ff4d8d").pon(10, 0, cla(ORO, 0.5)); break;
    case "audifonos": a.filas([[-1, 9, 14], [0, 7, 8], [0, 15, 16], [1, 6, 6], [1, 17, 17]], "#9b6be0").caja(7, 7, 9, 11, "#c39bff").pon(9, 8, cla("#c39bff", 0.4)); break;
    case "aretes": a.pon(9, 11, ORO); break;
  }
  return a;
}

/** El monito en SVG (100 × 170; los pies en y = 166). (Fase 96) `{ fino: false }`: en la rejilla de siempre (el 3D). */
export function monitoSVG(r0, op = {}) {
  const antes = FINO, antesP = PLANO;
  FINO = op.fino !== false; PLANO = !!op.plano;
  try { return armarMonito(r0); } finally { FINO = antes; PLANO = antesP; }
}
/** (Fase 135) Lo más pesado de armar a alguien (sus tres vistas) se puede ir haciendo por partes, entre cuadro y cuadro, para que no dé tirones. */
const KIT = { Capa, osc, cla, sombraPiel, rampaDe }, TIBIO = new Map();
const cuerpoDe = (r) => ({ piel: seguro(r.piel, PIELES[2]), A: seguro(r.arribaColor, "#ff8fb8"), B: seguro(r.abajoColor, "#7aa7ff"), Z: seguro(r.zapatos, "#3a2a35"), arriba: r.arriba, abajo: r.abajo, calzado: r.calzado || "tenis", accesorio: r.accesorio, plano: PLANO });
const llaveT = (RC, v) => v + FINO + JSON.stringify(RC);
const vistaT = (RC, v) => { const k = llaveT(RC, v), t = TIBIO.get(k); if (t) { TIBIO.delete(k); return t; } return cuerpoVista(KIT, RC, v); };
export function entibia(r0, op, v) {
  const antes = FINO, antesP = PLANO; FINO = op.fino !== false; PLANO = !!op.plano;
  try { const RC = cuerpoDe({ ...ropaDe(""), ...r0 }); if (TIBIO.size > 24) TIBIO.clear(); TIBIO.set(llaveT(RC, v), cuerpoVista(KIT, RC, v)); } finally { FINO = antes; PLANO = antesP; }
}
function armarMonito(r0) {
  const r = { ...ropaDe(""), ...r0 };
  const piel = seguro(r.piel, PIELES[2]), P = seguro(r.peloColor, "#5a3b2e"), I = seguro(r.ojosColor, "#5a3b2e");
  const A = seguro(r.arribaColor, "#ff8fb8"), B = seguro(r.abajoColor, "#7aa7ff"), Z = seguro(r.zapatos, "#3a2a35");
  const piel2 = sombraPiel(piel);
  const vestido = r.arriba === "vestido", overol = r.arriba === "overol";
  const abajo = vestido ? "" : overol ? "pantalon" : r.abajo;
  const tela = ["pantalon", "jeans", "deportivo"].includes(abajo);

  /* (Fase 106) EL CUERPO, CONSTRUIDO DE NUEVO (cuerpo.js): directo en la rejilla fina, con su anatomía, su ropa y su
     volumen, en tres vistas que son el mismo cuerpo (de frente, de espaldas y de tres cuartos). */
  const RC = cuerpoDe(r);
  const VI = { f: vistaT(RC, "f"), a: vistaT(RC, "a"), l: vistaT(RC, "l") };
  const VISTA_CL = { f: "ca-frente-solo", a: "ca-atras-solo", l: "ca-lado-solo" };
  const corta = (L, f) => { const n = new Capa(2); for (const [c, rr, col] of L.m.values()) if (f(rr)) n.pon(c, rr, col); return n; };
  const vistasDe = (parte, f) => ["f", "a", "l"].map((v) => `<g class="${VISTA_CL[v]}">${svgDe(corta(VI[v][parte].borde, f))}${svgDe(corta(VI[v][parte].capa, f))}</g>`).join("");
  const parteSVG = (v, parte) => svgDe(VI[v][parte].borde) + svgDe(VI[v][parte].capa);
  /** Brazo o pierna en dos (para doblar el codo o la rodilla), cada mitad con sus tres vistas. */
  const extremidad = (clase, parte, corte, [arriba, abajoCl], extra = "", attrs = "", antes = "") => `<g class="${clase}"${attrs}>${antes}<g class="${arriba}">${vistasDe(parte, (rr) => rr <= corte)}</g><g class="${abajoCl}">${vistasDe(parte, (rr) => rr > corte)}${extra}</g></g>`;

  // (Fase 106) Sentado en dibujo, con el cuerpo nuevo (cuerpo.js).
  const SE = cuerpoSentado(KIT, RC), gS = (cl, x) => `<g class="${cl}">${svgDe(x.borde)}${svgDe(x.capa)}</g>`;
  const sienta = `<g class="ca-sienta">${gS("ca-sp-i", SE.spI)}${gS("ca-sp-d", SE.spD)}${gS("ca-regazo", SE.regazo)}</g>`;
  const sientaLado = `<g class="ca-sienta-lado">${gS("ca-sl-lejos", SE.lejos)}${gS("ca-sl-cerca", SE.cerca)}</g>`;

  // La cucharita (en la mano de la derecha del dibujo; sólo se ve comiendo).
  const cu = new Capa(2);
  for (let rr = 47; rr <= 55; rr++) cu.pon(38, rr, rr >= 51 ? "#d8d2dc" : "#ece8ef");
  cu.fila(44, 37, 39, "#ece8ef").fila(45, 37, 39, "#ece8ef").fila(46, 38, 38, "#d8d2dc").pon(39, 44, "#ffffff");
  const cuchara = `<g class="ca-cuchara">${svgDe(contorno([cu]))}${svgDe(cu)}</g>`;

  /* La cabeza: cara, orejita, pelo y accesorio. */
  const cara = new Capa().filas(CARA, piel);
  // Sombrita debajo del fleco y del lado de atrás; la nariz y los cachetes.
  for (const [c, rr] of [[10, 6], [11, 6], [12, 7], [15, 7], [16, 6], [17, 6], [8, 11], [9, 12], [10, 13], [17, 10]]) cara.pon(c, rr, piel2);
  cara.pon(17, 9, sombraPiel(piel, 0.12));
  // (Fase 116: en fino, las chapitas y la nariz las pone carita.js, más suaves y en su lugar.)
  if (!FINO) cara.pon(12, 11, "#ffa3bd").pon(17, 11, "#ffa3bd");
  if (r.pecas === "si") for (const [c, rr] of [[11, 11], [13, 11], [16, 11]]) cara.pon(c, rr, sombraPiel(piel, 0.42));
  const oreja = new Capa().pon(9, 8, piel).pon(9, 9, piel2).pon(9, 10, piel).pon(10, 9, sombraPiel(piel, 0.32));
  const { frente, atras } = pelo(r.pelo, P);
  const VP = { tipo: "pelo", arriba: 0.2, abajo: 0.24, piel: [piel, piel2, sombraPiel(piel, 0.1)] };
  // (Fase 106) El pelo por capas: la cabeza (esfera) en cada vista y lo que cuelga.
  const KP = { Capa, sombraPiel }, pieles = VP.piel, crespo = ["chino", "afro"].includes(r.pelo) ? 14 : 9;
  const VPv = (cx, cuelga = false, pulir = null) => ({ ...VP, pulir, sombra: (n) => peloFino(KP, n, P, { pieles, cx, cuelga, mechas: crespo }) });
  // (Fase 116) Las puntas: el fleco en mechones y, si es un peinado parado, la orilla erizada.
  const erizo = { picos: 2, corto: 1, copete: 1 }[r.pelo] || 0, conFleco = !["rapado", "afro", "chino"].includes(r.pelo);
  const pul = (fleco, semilla, lado = 0) => (FINO ? (n) => puntasPelo(n, P, { fleco: conFleco ? fleco : null, erizo, semilla, lado }) : null);
  vol(frente, VPv(23.5, false, pul([18, 36, 8, 17], 1, -2))); vol(atras, VPv(20, true));
  // (El pelo no tapa los ojitos ni la boca.) (Fase 116: en fino, una ventanita en el fleco para cada ojo y su ceja.)
  if (!FINO) for (const [c, rr] of [[13, 8], [14, 8], [13, 9], [14, 9], [13, 10], [14, 10], [16, 8], [16, 9], [16, 10], [15, 12], [16, 12]]) frente.quita(c, rr);
  const acc = r.accesorio === "bufanda" ? new Capa() : accesorio(r.accesorio, P);
  // (Fase 60) La cabeza DE FRENTE: la carita simétrica, las dos orejitas, el pelo reflejado y mechones a los lados.
  const caraF = new Capa().filas(CARA_F, piel);
  for (const [c, rr] of [[8, 11], [16, 11], [9, 12], [15, 12], [10, 13], [14, 13], [7, 10], [17, 10]]) caraF.pon(c, rr, piel2);
  if (!FINO) caraF.pon(12, 10, sombraPiel(piel, 0.12)).pon(9, 11, "#ffa3bd").pon(15, 11, "#ffa3bd").pon(10, 11, cla("#ffa3bd", 0.35)).pon(14, 11, cla("#ffa3bd", 0.35));
  caraF.pon(11, 4, cla(piel, 0.22)).pon(12, 4, cla(piel, 0.22));
  if (r.pecas === "si") for (const [c, rr] of [[9, 12], [11, 11], [13, 11], [15, 12]]) caraF.pon(c, rr, sombraPiel(piel, 0.42));
  const orejaF = new Capa().caja(6, 8, 6, 10, piel).pon(6, 9, piel2).caja(18, 8, 18, 10, piel).pon(18, 9, piel2);
  const pf = pelo(r.pelo, P), PF = peloFrente(r.pelo, P, pf), frenteF = PF.frente, atrasF = PF.atras;
  vol(frenteF, VPv(25, false, pul([14, 35, 8, 17], 0))); vol(atrasF, VPv(25, true));
  if (!["rapado", "afro", "chino"].includes(r.pelo)) { const L2 = new Capa().filas([[5, 6, 7], [6, 6, 7], [7, 6, 7], [8, 6, 6]], P); L2.sombrea(P); for (const [c, rr, col] of L2.m.values()) frenteF.pon(c, rr, col).pon(24 - c, rr, col); }
  if (!FINO) for (const c of [9, 10, 14, 15]) for (let rr = 8; rr <= 10; rr++) frenteF.quita(c, rr);
  for (const c of [11, 12, 13]) frenteF.quita(c, 12).quita(c, 13);
  const accF = r.accesorio === "bufanda" ? new Capa() : accesorioF(r.accesorio, P);
  // (Fase 63) De espaldas: la nuca, sus orejitas, lo que cae por la espalda y lo que traiga en la cabeza (moño,
  // gorrito…). Sin carita. (Fase 96) Con la forma de su peinado (antes era una bolita igual para todos) y sin lentes.
  const PE = peloEspalda(r.pelo, P, piel), accA = r.accesorio === "lentes" ? new Capa() : accF;
  vol(PE.nuca, VPv(25, false, pul(null, 0))); vol(PE.cae, VPv(25, true));
  // (Fase 116) Las ventanitas del fleco (en la rejilla fina): lo de los ojos y las cejas se ve; las puntas del fleco
  // quedan arriba y a los lados, como mechones que se abren.
  let frenteV = frente, frenteFV = frenteF;
  if (FINO) {
    const ventana = (L, vs) => { const n = new Capa(2); for (const [c, rr, col] of fino(L).m.values()) if (!vs.some(([c0, r0, c1, r1]) => c >= c0 && c <= c1 && rr >= r0 && rr <= r1)) n.pon(c, rr, col); n._vol = { sombra: true }; return n; };
    frenteV = ventana(frente, [[25, 14, 29, 21], [26, 13, 28, 13], [32, 14, 34, 21], [33, 13, 33, 13], [30, 24, 35, 27]]);
    frenteFV = ventana(frenteF, [[17, 14, 21, 21], [18, 13, 20, 13], [28, 14, 32, 21], [29, 13, 31, 13], [22, 24, 27, 27]]);
  }
  const narizL = FINO ? narizDeLado({ Capa }, piel) : new Capa();
  // (Fase 96) Fino, los lentes van delgaditos (y sin contorno, que los haría gruesos otra vez).
  const lentes = FINO && r.accesorio === "lentes", accL = lentes ? lentesFinos(false) : acc, accFL = lentes ? lentesFinos(true) : accF;
  const sombra = new Capa();
  for (let c = 6; c <= 18; c++) sombra.pon(c, 41, "rgba(60,30,50,.16)");
  for (let c = 8; c <= 16; c++) sombra.pon(c, 41, "rgba(60,30,50,.24)");
  // (Fase 63) La sombra de contacto: justo debajo de los pies (no se corre con la luz), para que se vea parado en el piso.
  const contacto = new Capa();
  for (let c = 8; c <= 16; c++) contacto.pon(c, 41, c === 8 || c === 16 ? "rgba(50,24,42,.22)" : "rgba(50,24,42,.4)");

  return `<svg viewBox="0 0 100 170" class="ca-mono-svg pixel-mono" shape-rendering="crispEdges" aria-hidden="true">
    <g class="ca-sombra">${svgDe(sombra)}</g><g class="ca-contacto">${svgDe(contacto)}</g>
    <g class="ca-pelo-tras">${atras.m.size ? `<g class="ca-pelo-atras ca-lado-solo">${Bd([atras])}${SP(atras, P, "cae")}</g>` : ""}${atrasF.m.size ? `<g class="ca-pelo-atras ca-frente-solo">${Bd([atrasF])}${SP(atrasF, P, "cae")}</g>` : ""}</g>
    ${extremidad("ca-pi", "pi", 63, ["ca-muslo", "ca-canilla"])}${extremidad("ca-pd", "pd", 63, ["ca-muslo", "ca-canilla"])}${sienta}${sientaLado}
    <g class="ca-torso-f ca-frente-solo">${parteSVG("f", "torso")}</g><g class="ca-atras-solo ca-torso-a">${parteSVG("a", "torso")}</g>
    ${extremidad("ca-bi", "bi", 41, ["ca-brazo-a", "ca-antebrazo"], "", ' style="transform-origin:31px 64px"')}
    <g class="ca-torso-f ca-torso-l ca-lado-solo">${parteSVG("l", "torso")}</g>
    ${extremidad("ca-bd", "bd", 41, ["ca-brazo-a", "ca-antebrazo"], cuchara + '<g class="ca-mano-cosa"></g>', ' style="transform-origin:69px 64px"', '<g class="ca-mano-larga"></g>')}
    <g class="ca-cabeza"><g class="ca-lado-solo">${Bd(lentes ? [cara, frenteV, oreja, narizL] : [cara, frenteV, oreja, narizL, acc])}${svgDe(sombraDelPelo(KP, fino(cara), fino(frenteV), piel))}${S(narizL)}${S(oreja)}${caritas(r, P, I, piel)}${SP(frenteV, P, "tapa")}${S(accL)}</g><g class="ca-atras-solo">${Bd([PE.nuca, orejaF, accA])}${S(orejaF)}${SP(PE.nuca, P, r.pelo === "chino" || r.pelo === "afro" ? "tapa" : "nuca")}${PE.cae.m.size ? `<g class="ca-pelo-cae">${Bd([PE.cae], PE.nuca)}${SP(PE.cae, P, "cae")}</g>` : ""}${S(accA)}</g><g class="ca-frente-solo ca-cara-f">${Bd(lentes ? [caraF, frenteFV, orejaF] : [caraF, frenteFV, orejaF, accF])}${svgDe(sombraDelPelo(KP, fino(caraF), fino(frenteFV), piel))}${S(orejaF)}${caritasF(r, P, I, piel)}${SP(frenteFV, P, "tapa")}${S(accFL)}</g></g>
  </svg>`;
}

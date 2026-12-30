/**
 * (Fase 125) LA LUZ PBR EN LA CASITA DE SIEMPRE (la vista normal, sin girar el cuarto).
 *
 * Los muebles y los monitos se alumbran con las mismas texturas PBR que usa el cuarto en 3D (pbr.js: normal, rugosidad,
 * metal, emisión), según dónde está cada cosa y cada lámpara:
 *
 *   · La luz principal entra por la ventana más cercana (o es el sol de afuera): de día casi blanca, de tarde dorada,
 *     de noche la luna. Lo que le da la espalda queda en una sombra más fría, no nada más oscura.
 *   · Cada lámpara prendida alumbra de su lado, con su color, más mientras más cerca (con la hondura del cuarto).
 *   · El metal y el latón brillan de su color, el vidrio y la cerámica con un destello chiquito, la tela casi nada.
 *
 * Cómo: cada cosa lleva encima de su dibujo un lienzo del mismo tamaño con SU dibujo ya alumbrado (no se le cambia nada
 * al dibujo). Se calcula una sola vez y sólo se repite si cambia la hora, una lámpara o su lugar: mientras juegas no
 * cuesta nada, no se despega al deslizar y no mancha globitos ni letreros. En los modos ligeros se apaga solo.
 */
import { cuarto, inicioDe } from "./cuartos.js";
import { hondura, ELEV_GIRO } from "./girar.js";
import { mapasDeVista, pixelesDe } from "./pbr.js";
import { nivel } from "./graficos.js";
import { qPaso } from "./paso.js";
import { luzPlana, horaSol, nubes } from "./sol.js";

const lim = (v, a, b) => (v < a ? a : v > b ? b : v);
const rgb = (h) => { const m = /^#?([0-9a-f]{6})$/i.exec(h || ""), n = m ? parseInt(m[1], 16) : 0xffd68c; return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
const PASOS = 26;   // (en escalones: sigue siendo pixel art, sin degradados lisos)

/**
 * Alumbra un dibujo. `mp`: sus mapas {W, H, a, b}; `px`: sus pixeles RGBA; `e`: { sol: [x, y, z], H, luces: [{x, y, z, r,
 * k, i}], x0, y0, dx, dy (dónde cae cada cuadrito), voltea, prendido, monito }. Escribe en `out`.
 */
export function alumbrar(mp, px, e, out) {
  const { W, H, a, b, t: tono } = mp, h = e.H, [rr, rg, rb] = h.relleno, [sr, sg, sb] = h.sol, [Lx, Ly, Lz] = e.sol, sv = e.voltea ? -1 : 1;
  const luces = e.luces, nl = luces.length, hx = Lx, hy = Ly, hz = Lz + 1, hl = 1 / Math.hypot(hx, hy, hz), F = h.fuerza * (e.monito ? 0.9 : 1);
  // Lo parejo: lo que recibiría algo plano viendo hacia ti (contra eso se compara, para no aclarar ni oscurecer de más).
  const env = 0.3, llano = (Lz + env) / (1 + env);
  // (Fase 126) Cuánta luz hay de verdad en su lugar (horno.js): `e.lugar` = [r, g, b] (1 = lo parejo) y cuánto pesa abajo.
  const lg = e.lugar || [1, 1, 1], ll0 = lg[0] * 0.3 + lg[1] * 0.59 + lg[2] * 0.11 || 1, lv = Math.max(0.6, Math.min(e.monito ? 1.24 : 1.2, Math.pow(ll0, 0.45) * (e.noche ? 0.86 : 1), e.noche ? 1.08 : 9)), lt = lg.map((v) => 1 + (Math.max(0.6, Math.min(1.7, v / ll0)) - 1) * 0.42), sombraPie = e.pie || 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = (y * W + x) * 4;
    if (px[k + 3] < 200 || !b[k + 3]) { out[k + 3] = 0; continue; }
    const nx = ((a[k] - 128) / 127) * sv, ny = (a[k + 1] - 128) / 127, nz = Math.sqrt(Math.max(0.02, 1 - nx * nx - ny * ny));
    const ru = b[k] / 255, me = b[k + 1] / 255, em = b[k + 2] / 255;
    const kd = lim((nx * Lx + ny * Ly + nz * Lz + env) / (1 + env), 0, 1), cielo = 1 - 0.13 * ny - 0.05 * Math.abs(nx);
    let r = rr * cielo + sr * kd, g = rg * cielo + sg * kd, z = rb * cielo + sb * kd, fr = rr + sr * llano, fg = rg + sg * llano, fb = rb + sb * llano;
    // El destello (GGX) de la luz principal.
    const al = Math.max(0.05, ru * ru), a2 = al * al;
    const ggx = (qx, qy, qz) => { const n = Math.max(0, nx * qx + ny * qy + nz * qz), d = n * n * (a2 - 1) + 1; return Math.min(6, a2 / (3.1416 * d * d)); };
    let s = kd > 0 ? ggx(hx * hl, hy * hl, hz * hl) * kd * h.brillo : 0, pr = sr * s, pg = sg * s, pb = sb * s, cerca = 0;
    if (nl) {
      const X = e.x0 + x * e.dx, Y = e.y0 + y * e.dy;
      for (let i = 0; i < nl; i++) {
        const L = luces[i]; let dx = L.x - X, dy = L.y - Y, dz = L.z; const d = Math.hypot(dx, dy, dz) || 1, q = d / L.r;
        if (q >= 1) continue;
        const at = L.i * (1 - q * q) * (1 - q * q) / (1 + q * q * 3); dx /= d; dy /= d; dz /= d;
        const n = lim((nx * dx + ny * dy + nz * dz + 0.3) / 1.3, 0, 1), f = lim((Math.max(dz, 0.35) + 0.3) / 1.3, 0, 1);
        r += L.k[0] * at * n; g += L.k[1] * at * n; z += L.k[2] * at * n; fr += L.k[0] * at * f; fg += L.k[1] * at * f; fb += L.k[2] * at * f; cerca += at * n;
        const mx = dx, my = dy, mz = dz + 1, ml = 1 / Math.hypot(mx, my, mz), t = ggx(mx * ml, my * ml, mz * ml) * at * n * 0.7;
        pr += L.k[0] * t; pg += L.k[1] * t; pb += L.k[2] * t;
      }
    }
    // A cuánto queda contra lo parejo; el color de la luz, a la mitad (el mueble sigue siendo de su color).
    const lf = fr * 0.3 + fg * 0.59 + fb * 0.11, sube = 1 + Math.min(0.16, cerca * 0.12);
    let mr = r / lf, mg = g / lf, mb = z / lf; const m0 = mr * 0.3 + mg * 0.59 + mb * 0.11, tin = e.monito ? 0.36 : 0.45;
    let v = 1 + (m0 - 1) * F; v = Math.floor(v * PASOS + 0.5) / PASOS * sube;
    mr = v * (1 + (mr / m0 - 1) * tin); mg = v * (1 + (mg / m0 - 1) * tin); mb = v * (1 + (mb / m0 - 1) * tin);
    { const pie = sombraPie && y > H * 0.72 ? 1 - sombraPie * Math.pow((y / H - 0.72) / 0.28, 1.6) : 1, k0 = lv * pie; mr *= k0 * lt[0]; mg *= k0 * lt[1]; mb *= k0 * lt[2]; }
    if (em > 0.5) { const u = e.prendido ? 1.08 : 1; mr = mr + (u - mr) * em; mg = mg + (u - mg) * em; mb = mb + (u - mb) * em; }
    // El brillo: lo metálico, de su color; lo demás, del color de la luz y poquito.
    if (tono) { const q = tono[k >> 2] / 128; mr *= q; mg *= q; mb *= q; }
    const A = px[k] / 255, B = px[k + 1] / 255, C = px[k + 2] / 255, di = 0.05 * (1 - me) * (1.25 - ru), q = Math.floor(8 * Math.min(1, pr * 0.3 + pg * 0.59 + pb * 0.11) + 0.35) / 8, pl = pr * 0.3 + pg * 0.59 + pb * 0.11 || 1;
    const ks = Math.min(1.2, q / Math.min(1, pl)) * (em > 0.5 ? 0 : 1);
    // El metal, además, contrasta más (refleja lo claro de arriba y lo oscuro de abajo).
    const mt = me > 0.5 ? 1 + (v - 1) * 0.55 : 1;
    out[k] = 255 * (A * mr * mt + pr * ks * (di + me * A * 0.42));
    out[k + 1] = 255 * (B * mg * mt + pg * ks * (di + me * B * 0.42));
    out[k + 2] = 255 * (C * mb * mt + pb * ks * (di + me * C * 0.42));
    out[k + 3] = 255;
  }
}

export class Luz2D {
  constructor(j) { this.j = j; this.v = 0; this.cola = []; this.t = 0; this.rq = 0; this._env = new Map(); }
  /** ¿Va prendida? (de Equilibrado para arriba; los modos ligeros no la usan) */
  get on() { return nivel(this.j.gfx) >= 2 && !this.muerta; }
  hora() { const j = this.j; if (j.esNoche()) return "noche"; const cl = j.climaActual?.(); if (cl === "lluvia" || cl === "tormenta" || cl === "extra") return "gris"; return j.mundo?.classList.contains("tarde") ? "tarde" : "dia"; }
  /** Las luces y ventanas de un cuarto (en coordenadas de donde se dibujan, con su hondura). */
  _ambiente(c) {
    let A = this._env.get(c);
    if (A && A.v === this.v) return A;
    const j = this.j, luces = [], ventanas = [], cu = cuarto(c);
    for (const r of j.objs?.values() || []) {
      if (r.o.c !== c || !r.v) continue;
      if (r.d.rayo && !r.o.e?.cerrada) ventanas.push(r.v.x);
      if (!r.glow?.classList.contains("on") || !r.d.brilla) continue;
      const q = r.d.brilla, s = r.v.s, x = r.v.x + ((r.o.f ? r.d.w - q.x : q.x) - r.d.w / 2) * s, y = r.v.y - (r.d.h - q.y) * s;
      if (q.cuarto) luces.push({ id: r.o.id, x, y, p: null, r: 900, k: rgb(q.c), i: 0.65 });
      else luces.push({ id: r.o.id, x, y, p: r.d.capa === "pared" ? 520 : r.o.y, r: Math.max(170, q.r * 2.6) * s, k: rgb(q.c), i: 1 });
    }
    const H = this.hora(), hs = horaSol(j), ll = nubes(j.climaActual?.()), firma = H + hs + "|" + ll + "|" + (j.horno?.version(c) || 0) + "|" + luces.map((l) => `${l.x | 0},${l.y | 0},${l.p},${l.r | 0},${l.k}`).join(";") + "|" + ventanas.map((x) => x | 0).join();
    A = { c, v: this.v, luces, ventanas, afuera: !!cu.afuera, hora: H, hs, H: luzPlana(hs, ll), firma, x0: inicioDe(c), w: cu.w };
    this._env.set(c, A);
    return A;
  }
  /** La luz para algo que está en (x, y) con su base en `p` (qué tan adelante). */
  _para(A, x, y, p, id) {
    // La ventana más cercana dice de qué lado viene la luz (afuera, el sol: de día arriba a la izquierda, de tarde a la derecha).
    let kx = -0.42;
    if (A.afuera) kx = A.hora === "tarde" ? 0.62 : -0.4;
    else if (A.ventanas.length) { const w = A.ventanas.reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a)); kx = lim((w - x) / 260, -0.72, 0.72); if (Math.abs(kx) < 0.16) kx = kx < 0 ? -0.16 : 0.16; }
    const l = Math.hypot(kx, A.H.alto, 0.6), sol = [kx / l, A.H.alto / l, 0.6 / l], luces = [];
    for (const L of A.luces) {
      const z = L.p == null ? 90 : lim((L.p - p) * 1.1 + 22, -60, 260), d = Math.hypot(L.x - x, L.y - y, z);
      if (L.id === id || d > L.r + 90) continue;
      luces.push({ ...L, z, d });
    }
    luces.sort((a, b) => a.d / a.r - b.d / b.r);
    return { sol, H: A.H, noche: A.hora === "noche" && !A.afuera && !!this.j.horno?.esta(A.c), luces: luces.slice(0, 4), lugar: A.afuera ? null : this.j.horno?.factor(A.c, x - A.x0, p === 520 && y < 420 ? y + 40 : p + 5, 26) };
  }
  /** Algo cambió (una lámpara, la hora, un mueble que se movió): se vuelve a ver qué hay que alumbrar, en los ratitos libres. */
  pedir(ms = 90) {
    this.v++;
    clearTimeout(this.t);
    this.t = setTimeout(() => this._revisar(), ms);
  }
  _revisar() {
    const j = this.j;
    if (!j.vivo || !j.objs) return;
    j.raiz?.classList.toggle("pbr", this.on);
    j.horno?.pedir(20);   // (Fase 126: el cuarto también se vuelve a hornear si algo cambió)
    if (!this.on) { this.cola = []; return; }
    const c = j.vistaCuarto;
    this.cola = [...j.objs.values()].filter((r) => r.o.c === c && this._clave(r) !== r._luzK);
    this._sigue();
  }
  /** De a poquito (unos 6 ms por cuadro), para que nada se trabe. */
  _sigue() {
    if (this.rq) return;
    if (!this.cola.length) { this._luego(); return; }
    this.rq = requestAnimationFrame(() => {
      this.rq = 0;
      if (!this.j.vivo || !this.on) return;
      const t0 = performance.now();
      while (this.cola.length && performance.now() - t0 < 6) { const r = this.cola.shift(); this._uno(r); }
      this._sigue();
    });
  }
  _uno(r) { const k = this._clave(r); try { this._hornear(r); } catch (e) { /* se queda con su dibujo de siempre */ } if (!r._espera && r._luzK !== k) r._luzK = k; }
  /** Los demás cuartos, de uno en uno cuando el teléfono no hace nada: así al cruzar una puerta ya están alumbrados. */
  _luego() {
    const j = this.j;
    if (this.ri || !this.on || !j.vivo || document.hidden) return;
    const c = j.vistaCuarto; let r = null;
    for (const q of j.objs.values()) if (q.o.c !== c && !q._espera && q._pv && q.v && this._clave(q) !== q._luzK) { r = q; break; }
    if (!r) return;
    const pide = window.requestIdleCallback || ((f) => setTimeout(f, 50));
    this.ri = pide(() => { this.ri = 0; if (!j.vivo || !this.on) return; if (!this.cola.length && j.objs.get(r.o.id) === r) this._uno(r); this._luego(); });
  }
  /** Todo lo del cuarto que se ve, ya (al abrir la casita). */
  async listo() { this._revisar(); const t0 = performance.now(); while (this.cola.length && performance.now() - t0 < 2500) await new Promise((ok) => setTimeout(ok, 30)); }
  _clave(r) {
    if (!r._pv || r.d.propio || r.d.mascota || !r.v) return r._luzK;
    const A = this._ambiente(r.o.c);
    return `${r._tg}|${r.v.x | 0},${r.v.y | 0},${r.v.s.toFixed(2)}|${r.o.f ? 1 : 0}|${A.firma}`;
  }
  _hornear(r) {
    const arte = r.n?.querySelector(":scope > .ca-obj-arte"), im = arte?.querySelector(":scope > img.ca-plana, :scope > img.ca-girado"), v = r._pv;
    if (!im || !v || !r.v) return;
    if (!im.complete || !im.naturalWidth) { r._espera = true; const ya = () => { r._espera = false; this.cola.push(r); this._sigue(); }; im.addEventListener("load", ya, { once: true }); im.addEventListener("error", () => { r._espera = false; r._luzK = this._clave(r); }, { once: true }); return; }
    const mp = mapasDeVista(v, im);
    if (!mp) return;
    const px = pixelesDe(im, mp.W, mp.H), clave = this._clave(r);
    if (!px) return;
    const j = this.j, d = r.d, s = r.v.s, sv = r.o.f ? -1 : 1, giro = !!r.vg, ux = (v.w / mp.W) * s, uy = (v.h / mp.H) * s;
    // Dónde cae su esquina de arriba (con su perspectiva y, si está volteado, al revés).
    const ox = giro ? -v.ax : (v.fx + v.fy > 0 ? -v.fx : -4) - d.w / 2, oy = giro ? -(hondura(d) * ELEV_GIRO) / 2 - v.ay : (v.fx + v.fy > 0 ? -v.fy : -4) - d.h;
    const A = this._ambiente(r.o.c), base = d.capa === "pared" ? 520 : r.o.y, L = this._para(A, r.v.x, r.v.y - (d.h * s) / 2, base, r.o.id);
    let cv = arte.querySelector(":scope > .ca-pbr");
    if (!cv) { cv = document.createElement("canvas"); cv.className = "ca-pbr" + (giro ? " girada" : ""); cv.setAttribute("aria-hidden", "true"); im.after(cv); }
    if (cv.width !== mp.W || cv.height !== mp.H) { cv.width = mp.W; cv.height = mp.H; }
    if (!giro) Object.assign(cv.style, { width: v.w + "px", height: v.h + "px", left: (v.fx + v.fy > 0 ? -v.fx : -4) + "px", top: (v.fx + v.fy > 0 ? -v.fy : -4) + "px" });
    const x = cv.getContext("2d"), img = x.createImageData(mp.W, mp.H);
    const X0 = r.v.x + ox * s * sv - A.x0, Y0 = r.v.y + oy * s, hn = d.capa === "alfombra" && !A.afuera ? j.horno?.hechos.get(r.o.c) : null;
    if (hn?.luz) { this._enPiso(mp, px.d, img.data, r.o.c, hn, X0, Y0, ux * sv, uy); x.putImageData(img, 0, 0); r._luzK = clave; return; }
    if (d.capa === "piso" && !A.afuera && j.horno?.esta(r.o.c)) L.pie = 0.2;
    alumbrar(mp, px.d, { ...L, x0: r.v.x + ox * s * sv, y0: r.v.y + oy * s, dx: ux * sv, dy: uy, voltea: sv < 0, prendido: !!r.glow?.classList.contains("on") }, img.data);
    x.putImageData(img, 0, 0);
    r._luzK = clave;
  }
  /** (Fase 126) Una alfombra: está en el piso, así que recibe la misma luz que él (el parche de sol, las sombras de encima). */
  _enPiso(mp, px, out, c, hn, X0, Y0, ux, uy) {
    const { W, H, a, b } = mp, ho = this.j.horno, F = hn.ref, noche = hn.HL.noche, techo = noche ? 1.04 : 1.35; let ant = null;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const k = (y * W + x) * 4;
      if (px[k + 3] < 200 || !b[k + 3]) { out[k + 3] = 0; continue; }
      if (!(x & 1) || !ant) ant = ho.luzEn(c, X0 + x * ux, Y0 + y * uy) || ant;
      const l = ant || F, rel = 1 - ((a[k + 1] - 128) / 127) * 0.16 + ((a[k] - 128) / 127) * 0.06;
      for (let i = 0; i < 3; i++) out[k + i] = Math.min(255, px[k + i] * Math.min(techo, Math.pow(l[i] / F[i], noche ? 0.36 : 0.5) * (noche ? 0.86 : 1)) * rel);
      out[k + 3] = 255;
    }
  }
  /** Se volvió a pintar un mueble: `v` es la vista con que se pintó (o null si va con su dibujo liso). */
  pinto(r, v) {
    r._pv = v && !v.plano ? v : null; r._luzK = "";
    if (!this.on || !r._pv || r.o.c !== this.j.vistaCuarto || !r.v) return;
    this.cola.push(r); this._sigue();
  }
  /* ── Los monitos: su cuadro (de su malla con huesos) alumbrado donde van ── */
  _donde(m) {
    const P = m._paso; let gx = m.gx, y = m.prof ?? m.y;
    if (P && P.ms > 0) { const t = (performance.now() - P.t0) / P.ms; if (t < 1) { const q = qPaso(P, t); gx = P.gx0 + (P.gx1 - P.gx0) * q; y = P.y0 + (P.y1 - P.y0) * q; } }
    return { gx, y };
  }
  /** (Fase 126) La luz de ese lugar como filtro, para lo que va con su dibujo de siempre (Muñeca, Muñeco, Florecita y el
   *  gatito): cuánta luz le llega y qué tan cálida o fría es. */
  filtro(m) {
    const q = m.n ? this._donde(m) : m, c = this.j.vistaCuarto, v = this.j._vista(q.gx, q.y), L = this._para(this._ambiente(c), v.x, v.y - 50 * v.s, q.y, ""), l = L.lugar;
    if (!l) return "";
    const g = l[0] * 0.3 + l[1] * 0.59 + l[2] * 0.11 || 1, noche = L.noche; let br = 1 + (Math.min(1.7, g) - 1) * (noche ? 0.4 : 0.3); if (noche) br *= 0.92;
    const calor = Math.max(-1, Math.min(1, (l[0] - l[2]) / g)), r = (x) => Math.round(x * 50) / 50;
    br = Math.max(0.74, Math.min(1.14, br));
    return `brightness(${r(br)})${calor > 0.05 ? ` sepia(${r(Math.min(0.24, calor * 0.4))}) saturate(1.1)` : calor < -0.05 ? ` saturate(${r(1 + calor * 0.3)})` : ""}`;
  }
  /** Cuándo hay que volver a alumbrarlo: cambió la luz o ya se movió un buen tramo. */
  claveMono(m) { const q = this._donde(m); return `${this.v}|${Math.round(q.gx / 26)}|${Math.round(q.y / 26)}`; }
  /** El lienzo con su cuadro alumbrado (`c`: el cuadro del animador, con sus mapas y pixeles). */
  mono(m, c, cp) {
    const mp = c.pbr; if (!mp?.px) return c.cv;
    const q = this._donde(m), v = this.j._vista(q.gx, q.y), al = (m.alto || 1) * v.s, u = cp * al;
    return this._pinta(mp, this.j.vistaCuarto, v.x, v.y - 70 * al, q.y, { x0: v.x + c.x * u, y0: v.y - c.fila * u, dx: u, dy: u });
  }
  /** Sentado o acostado en un mueble (el lienzo que va adentro del mueble). */
  sentado(m, im, r) {
    const mp = im.pbr; if (!mp?.px || !r.v) return im.cv;
    const s = r.v.s, sv = r.o.f ? -1 : 1, u = (im.w / mp.W) * s;
    return this._pinta(mp, r.o.c, r.v.x, r.v.y - 60 * s, r.o.y + 6, { x0: r.v.x + im.x * s * sv, y0: r.v.y + im.y * s, dx: u * sv, dy: u, voltea: sv < 0 });
  }
  _pinta(mp, c, x, y, p, e) {
    const cv = this._lz || (this._lz = document.createElement("canvas"));
    if (cv.width !== mp.W || cv.height !== mp.H) { cv.width = mp.W; cv.height = mp.H; }
    const k = cv.getContext("2d"), img = k.createImageData(mp.W, mp.H);
    alumbrar(mp, mp.px, { ...this._para(this._ambiente(c), x, y, p, ""), ...e, monito: true }, img.data);
    // (La sombrita y lo medio transparente se quedan como estaban.)
    const d = img.data, o = mp.px; for (let i = 3; i < d.length; i += 4) if (!d[i] && o[i]) { d[i] = o[i]; d[i - 1] = o[i - 1]; d[i - 2] = o[i - 2]; d[i - 3] = o[i - 3]; }
    k.putImageData(img, 0, 0);
    return cv;
  }
  destruir() { this.muerta = true; clearTimeout(this.t); cancelAnimationFrame(this.rq); this.rq = 0; this.cola = []; }
}

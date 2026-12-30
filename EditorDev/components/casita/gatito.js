/**
 * (Fase 107) EL GATITO DE VERDAD: un gatito cremita con orejitas y mancha cafecitas, de pixel (32 × 32, cada pixel
 * de 2 como el monito fino), con sus animaciones en ocho direcciones (assets/mascotas/gatito.png: quieto, camina,
 * corre, brinca, da zarpazos, se asusta, olfatea, se sienta, se lava la carita y duerme).
 *
 * Vive solito en el cuarto donde lo pusiste (lo ve cada quien en su pantalla; no se manda nada): decide cada tanto
 * qué hacer, como un gato:
 *   · pasea por el cuarto rodeando los muebles (con la ruta de los monitos) y voltea hacia donde va;
 *   · se sienta, se lava la carita, olfatea cosas, se queda quietito mirándote;
 *   · sigue a tu monito si anda cerca, se sienta junto a él y a veces le da zarpacitos a los pies;
 *   · brinca sobre algo invisible, le dan sus carreritas locas, va a su platito si hay;
 *   · le da sueño: se va a lo blandito (alfombra, cojín, cama, canasta…) y se duerme con sus «z»; de noche, más;
 *   · si tu monito pasa corriendo junto a él, se espanta y se va corriendo;
 *   · si lo tocas: despierta, te mira, maúlla y le salen corazones (o te da un zarpacito de juego);
 *   · si lo sueltas de alto, se asusta y se sacude.
 * Lleva su sombrita de pixel (más ancha dormido, más chiquita en el aire), su reflejo en el piso brillante y la luz
 * del cuarto como todo. Se puede pintar del color que elijas (el pelaje y las manchas cambian; el contorno, la nariz
 * y las patitas rositas se quedan). Mientras acomodas, lo cargas o el cuarto está en 3D, se queda tranquilo.
 */
import { hondura } from "./girar.js";
import { CLIPS, QUIETOS } from "./gatito-datos.js";
import { cuarto, inicioDe, FONDO, frenteDe, enCuarto, global } from "./cuartos.js";
import { sinMovimiento } from "../transiciones.js";

export const ATLAS = new URL("../../assets/mascotas/gatito.png", import.meta.url).href;
const ESC = 2, LADO = 32 * ESC, COLS = 16;
export const NATIVO = "#f6e5bf";
/* La paleta del gatito: el pelaje cremita, las manchas cafecitas (lo demás —contorno, ojitos, nariz, patitas— se queda). */
const PELAJE = ["#fff6dc", "#fff1cd", "#f9e6b0", "#f6e5bf", "#e0c8a2", "#c8ac85", "#a48767"];
const MANCHAS = ["#bb8f65", "#9a6e4f", "#77503d", "#705344", "#563b34"];

/* ── El color ── */
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
function hsl(h) { const [r, g, b] = rgb(h), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let H = 0, S = 0; if (mx !== mn) { const d = mx - mn; S = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); H = (mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60; } return [H, S, l]; }
function deHsl(H, S, L) { H = (((H % 360) + 360) % 360) / 360; S = Math.max(0, Math.min(1, S)); L = Math.max(0.04, Math.min(0.98, L)); const q = L < 0.5 ? L * (1 + S) : L + S - L * S, p = 2 * L - q, f = (t) => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 0.5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; }; return "#" + [f(H + 1 / 3), f(H), f(H - 1 / 3)].map((v) => Math.round(v * 255).toString(16).padStart(2, "0")).join(""); }
const valido = (c) => /^#[0-9a-f]{6}$/i.test(c || "");
/** El mapa de colores para pintar al gatito de C: cada tono del pelaje y de las manchas, al tono de C con su misma luz. */
function mapaColor(C) {
  const m = new Map();
  if (!valido(C) || C.toLowerCase() === NATIVO) return m;
  const [Hc, Sc, Lc] = hsl(C), [, , Lb] = hsl(NATIVO), gris = Sc < 0.06;
  for (const p of PELAJE) { const [, , L] = hsl(p); m.set(p, deHsl(Hc + (L - Lb) * -30, gris ? 0.04 : Sc * (0.85 + (L - Lb) * 1.2), Lc + (L - Lb) * 1.05)); }
  for (const p of MANCHAS) { const [, , L] = hsl(p); m.set(p, deHsl(Hc - 8, gris ? 0.05 : Math.min(1, Sc * 0.75 + 0.08), Math.min(Lc - 0.2, L + (Lc - Lb) * 0.5))); }
  return m;
}
/** El dibujo quieto (sentadito, de frente) para el catálogo, el cuarto en 3D y mientras carga: pixel en SVG. */
export function arteGatito(C, cual = "sentado") {
  const m = mapaColor(C), Q = QUIETOS[cual] || QUIETOS.sentado;
  let s = "";
  for (const [col, d] of Object.entries(Q)) s += `<path fill="${m.get(col) || col}" d="${d}"/>`;
  return `<svg viewBox="0 -3 32 32" shape-rendering="crispEdges" aria-hidden="true">${s}</svg>`;
}
const ATLAS_COLOR = new Map();
/** El atlas pintado de C (se hace una vez por color, en un canvas). */
function atlasDe(C) {
  const m = mapaColor(C);
  if (!m.size) return Promise.resolve(ATLAS);
  const k = C.toLowerCase();
  if (!ATLAS_COLOR.has(k)) ATLAS_COLOR.set(k, new Promise((ok) => {
    const im = new Image();
    im.onload = () => {
      try {
        const cv = document.createElement("canvas"); cv.width = im.naturalWidth; cv.height = im.naturalHeight;
        const x = cv.getContext("2d"); x.drawImage(im, 0, 0);
        const d = x.getImageData(0, 0, cv.width, cv.height), p = d.data, mm = new Map();
        for (const [a, b] of m) mm.set(parseInt(a.slice(1), 16), rgb(b).map((v) => Math.round(v * 255)));
        for (let i = 0; i < p.length; i += 4) { if (!p[i + 3]) continue; const n = mm.get((p[i] << 16) | (p[i + 1] << 8) | p[i + 2]); if (n) { p[i] = n[0]; p[i + 1] = n[1]; p[i + 2] = n[2]; } }
        x.putImageData(d, 0, 0); ok(cv.toDataURL());
      } catch (e) { ok(ATLAS); }
    };
    im.onerror = () => ok(ATLAS);
    im.src = ATLAS;
  }));
  return ATLAS_COLOR.get(k);
}
/** La sombrita de pixel (filas de cuadritos de 2, como la del monito), de `w` de ancho. */
const SOMBRAS = new Map();
export function sombraDe(w) {
  w = Math.max(8, Math.round(w / 2) * 2);
  if (!SOMBRAS.has(w)) {
    const u = w / 2, filas = [[0, 3, "rgba(50,24,42,.26)"], [1, 0, "rgba(50,24,42,.42)"], [2, 3, "rgba(50,24,42,.26)"]];
    const r = filas.map(([y, a, c]) => `<rect x="${a}" y="${y}" width="${u - a * 2}" height="1" fill="${c}"/>`).join("") + `<rect x="${Math.round(u * 0.25)}" y="1" width="${u - Math.round(u * 0.25) * 2}" height="1" fill="rgba(50,24,42,.2)"/>`;
    SOMBRAS.set(w, `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${u} 3" shape-rendering="crispEdges">${r}</svg>`)}")`);
  }
  return SOMBRAS.get(w);
}

/* ── Las direcciones ── */
const DIR8 = ["E", "SE", "S", "SW", "W", "NW", "N", "NE"];
/** Hacia dónde ve, según hacia dónde se mueve (y crece hacia ti: abajo es «S»; lo hondo se ve más corto, por eso pesa más). */
const dirDe = (dx, dy) => DIR8[((Math.round(Math.atan2(dy * 1.6, dx) / (Math.PI / 4)) % 8) + 8) % 8];
const SOLO = { groom: ["S", "SE", "SW"], sleep: ["E", "W"] };
/** La dirección que sí tiene esa animación (la más parecida). */
function dirPara(acc, dir) {
  const l = SOLO[acc];
  if (!l || l.includes(dir)) return dir;
  if (acc === "sleep") return /E/.test(dir) ? "E" : "W";
  return dir.includes("E") ? "SE" : dir.includes("W") ? "SW" : "S";
}
const azar = (a, b) => a + Math.random() * (b - a);
const elige = (l) => l[Math.floor(Math.random() * l.length)];
const VEL = { walk: 34, run: 112 };
const BLANDO = /alfombra|tapete|cojin|cama|puff|almohada|canasta|cobija|camita|futon|tumbona/;

const CUADROS3 = new Map(), HOJAS3 = new Map();   // (los cuadros recortados y las hojas ya cargadas, para el 3D)
const calma0 = () => sinMovimiento();
export class Gatitos {
  constructor(j) { this.j = j; this.g = new Map(); this.raf = 0; this.t0 = 0; this.paso = 0; }
  prender() {
    cancelAnimationFrame(this.raf);
    const vuelta = (t) => { this.raf = requestAnimationFrame(vuelta); this._tic(t); };
    this.raf = requestAnimationFrame(vuelta);
  }
  apagar() { cancelAnimationFrame(this.raf); this.raf = 0; }

  /* ── El cuadro ── */
  _tic(t) {
    const j = this.j;
    if (!j.vivo || document.hidden) { this.t0 = t; return; }
    // (Unas 30 veces por segundo; en «Máximo rendimiento», 15.)
    const cada = j.gfx === "max" ? 66 : 33;
    if (t - this.paso < cada) return;
    const dt = Math.min(0.12, (t - (this.t0 || t)) / 1000);
    this.t0 = t; this.paso = t;
    const vistos = new Set();
    for (const r of j.objs.values()) {
      if (r.d.k !== "gatito" || !r.n?.isConnected) continue;
      vistos.add(r.o.id);
      try { this._uno(r, t, dt); } catch (e) { /* un gatito no tumba la casita */ }
    }
    for (const id of this.g.keys()) if (!vistos.has(id)) this.g.delete(id);
  }
  _estado(r) {
    let g = this.g.get(r.o.id);
    if (!g) { g = { gx: null, y: null, dir: elige(["S", "SE", "SW"]), acc: "sit", clip: "", fi: 0, ft: 0, hasta: 0, ruta: [], luego: null, sueno: Math.random() * 0.5, home: "", n: null, color: null, uno: false, vuelo: 0 }; this.g.set(r.o.id, g); }
    return g;
  }
  /** Pone (o vuelve a poner) su dibujo vivo dentro del objeto. */
  _dom(r, g) {
    if (g.n && g.n.parentNode === r.n) return g.n;
    r.n.querySelector(":scope > .ca-gato")?.remove();
    const n = document.createElement("div");
    n.className = "ca-gato";
    n.innerHTML = '<i class="ca-gato-sombra"></i><i class="ca-gato-refl"></i><i class="ca-gato-spr"></i><i class="ca-gato-z"><b>z</b><b>z</b><b>z</b></i>';
    r.n.append(n); r.n.classList.add("gato-vivo");
    g.n = n; g.spr = n.querySelector(".ca-gato-spr"); g.refl = n.querySelector(".ca-gato-refl"); g.sombra = n.querySelector(".ca-gato-sombra"); g.color = null; g.ultCuadro = -1; g.ultSw = 0;
    return n;
  }
  _uno(r, t, dt) {
    const j = this.j, g = this._estado(r), o = r.o, d = r.d;
    this._dom(r, g);
    // Su color (el atlas pintado, cuando esté listo).
    // (Como colorDe del catálogo; sin importarlo, para no hacer un círculo con mascotas.js.)
    const C = (d.colores ? d.colores[Math.abs(o.e?.col | 0) % d.colores.length] : null) || NATIVO;
    if (g.color !== C) { g.color = C; atlasDe(C).then((url) => { if (g.color === C) g.url3 = url; if (g.color === C) for (const n of [g.spr, g.refl]) n.style.backgroundImage = `url("${url}")`; }); }
    // Si lo cambiaron de lugar (al acomodar, o lo llevaste y lo soltaste), ahí empieza.
    const home = `${o.c}:${o.x}:${o.y}`;
    if (g.home !== home || g.gx == null) { const primera = g.gx == null; g.home = home; g.cama = null; g.alto = 0; g.gx = global(o.c, o.x); g.y = o.y; g.ruta = []; g.luego = null; if (primera) this._poner(g, "sit", g.dir, t, azar(2, 5)); else if (!g.uno) this._poner(g, "idle", g.dir, t, azar(1.2, 2.5)); }
    const levantado = r.n.classList.contains("levantado"), quieto = j.editando || levantado || j.vistaCuarto !== o.c;
    if (g.cama && (levantado || j.editando || !this._suCama(r, g))) { g.cama = null; if (levantado) g.alto = 0; }
    if (levantado) { if (!g.clip.startsWith("hurt")) this._poner(g, "hurt", g.dir, t); g.fi = 1; g.ft = 0; }
    else if (quieto) { if (g.acc === "walk" || g.acc === "run") { g.ruta = []; this._poner(g, "sit", dirPara("sit", g.dir), t, 4); } }
    else this._vivir(r, g, t, dt);
    this._animar(g, dt, t, quieto && !levantado);
    // Dónde se ve: con la perspectiva del cuarto (como todo lo del piso) y su hondura.
    if (!levantado) {
      r._gatoPos = [g.gx, g.y];
      j._ponerObj(r, g.gx, g.y);
      r.gx = g.gx;
      // (Fase 128) Arriba de la cama (o brincando para subir o bajar): a la altura de la cobija.
      const meta = g.cama && !(g.acc === "pounce" && g.fi < 2) ? j.cama.altoEn(j.objs.get(g.cama), g.camaX) + (g.camaZ || 0) : 0; if (g.cama && g.camaGx != null && g.gx !== g.camaGx) { const q = (g.camaGx - g.gx) * Math.min(1, dt * 7); g.gx = Math.abs(q) < 0.2 ? g.camaGx : g.gx + q; } g.alto = (g.alto || 0) + Math.max(-dt * 330, Math.min(dt * 330, meta - (g.alto || 0)));
      if (g.alto > 0.5) r.n.style.top = (parseFloat(r.n.style.top) - g.alto * (r.v?.s || 1)).toFixed(1) + "px";
      const z = Math.round(g.y) + (g.cama || g.alto > 0.5 ? 4 : 1);
      if (r.n.style.zIndex !== String(z)) r.n.style.zIndex = z;
    }
    this._pintar(r, g);
  }

  /* ── Las animaciones (cuadro por cuadro, con los tiempos de cada uno) ── */
  _poner(g, acc, dir, t, dur = 0) {
    dir = dirPara(acc, dir);
    const clip = `${acc}_${dir}`;
    if (!CLIPS[clip]) return;
    g.dir = dir; g.acc = acc;
    if (g.clip !== clip) { g.clip = clip; g.fi = 0; g.ft = 0; }
    g.uno = !CLIPS[clip][0]; g.fin = false;
    g.hasta = dur ? t + dur * 1000 : 0;
  }
  /** Voltear sin reiniciar el paso (al cambiar de rumbo caminando no da un saltito). */
  _voltear(g, dir) {
    dir = dirPara(g.acc, dir);
    if (dir === g.dir) return;
    const clip = `${g.acc}_${dir}`;
    if (!CLIPS[clip]) return;
    const n = CLIPS[clip][1].length;
    g.dir = dir; g.clip = clip; g.fi = g.fi % n;
  }
  _animar(g, dt, t, lento) {
    const c = CLIPS[g.clip];
    if (!c) return;
    const [loop, fr] = c;
    g.ft += dt * 1000 * (lento ? 0.7 : 1);
    while (g.ft >= fr[g.fi][1]) {
      g.ft -= fr[g.fi][1];
      if (g.fi < fr.length - 1) g.fi++;
      else if (loop) g.fi = 0;
      else { g.ft = 0; g.fin = true; break; }
    }
  }
  _pintar(r, g) {
    const c = CLIPS[g.clip];
    if (!c) return;
    const i = c[1][g.fi][0];
    if (i !== g.ultCuadro) {
      g.ultCuadro = i;
      const pos = `${-(i % COLS) * LADO}px ${-Math.floor(i / COLS) * LADO}px`;
      g.spr.style.backgroundPosition = pos; g.refl.style.backgroundPosition = pos;
    }
    // La sombrita: más ancha dormido, más chiquita y clarita en el aire (al brincar), un poquito más larga corriendo.
    const aire = g.acc === "pounce" && g.fi >= 3 && g.fi <= 4;
    const w = g.acc === "sleep" ? 46 : g.acc === "run" ? 38 : g.acc === "sit" || g.acc === "groom" ? 28 : /E|W/.test(g.dir) && !/^[NS]$/.test(g.dir) ? 36 : 26;
    const sw = aire ? Math.round(w * 0.7) : w;
    if (sw !== g.ultSw) { g.ultSw = sw; g.sombra.style.backgroundImage = sombraDe(sw); g.sombra.style.width = sw + "px"; g.sombra.style.marginLeft = -sw / 2 + "px"; }
    g.sombra.style.opacity = aire ? "0.55" : "";
    g.n.classList.toggle("duerme", g.acc === "sleep");
    // (Fase 126) La luz del lugar donde anda (se cambia sólo si se movió o cambió la luz).
    const L = this.j.luz2d, kl = L?.on && r.o.c === this.j.vistaCuarto ? L.v + "|" + (this.j.horno?.version(r.o.c) || 0) + "|" + Math.round(g.gx / 26) + "|" + Math.round(g.y / 26) : "";
    if (g.luzK !== kl) { g.luzK = kl; g.spr.style.filter = kl ? L.filtro({ gx: g.gx, y: g.y }) : ""; }
    // En piso brillante se refleja (como los monitos).
    const cR = enCuarto(g.gx).c, cu = cuarto(cR), piso = this.j.cfgCuarto?.(cR)?.piso || cu.piso || "";
    r.n.classList.toggle("refleja", !cu.afuera && /madera|clara|mosaico|duela/.test(piso));
  }

  /** (Fase 126) Para el cuarto en 3D: su cuadro de ahorita (lo que está haciendo, de su color), visto desde la cámara (`tq`:
   *  cuánto está girado el cuarto). Cada cuadro se recorta una vez. */
  cuadro3d(r, tq) {
    const g = this.g.get(r.o.id); if (!g?.clip || g.gx == null) return null;
    const url = g.url3 || ATLAS, yaw = (2 - DIR8.indexOf(g.dir)) * 45 + tq, d3 = dirPara(g.acc, DIR8[(((2 - Math.round(yaw / 45)) % 8) + 8) % 8]), clip = CLIPS[`${g.acc}_${d3}`] || CLIPS[g.clip], i = clip[1][Math.min(g.fi, clip[1].length - 1)][0], k = url + "|" + i;
    let cv = CUADROS3.get(k); if (cv) return cv;
    let im = HOJAS3.get(url); if (!im) { im = new Image(); im.src = url; HOJAS3.set(url, im); }
    if (!im.complete || !im.naturalWidth) return null;
    const l = Math.round((im.naturalWidth / 1024) * LADO); cv = document.createElement("canvas"); cv.width = cv.height = l;
    cv.getContext("2d").drawImage(im, (i % COLS) * l, Math.floor(i / COLS) * l, l, l, 0, 0, l, l);
    CUADROS3.set(k, cv); return cv;
  }

  /* ── La conducta ── */
  _vivir(r, g, t, dt) {
    const j = this.j, c = r.o.c, yo = j.yo;
    this._revisaDormir(g, t);
    g.sueno = Math.min(1, g.sueno + dt * (g.acc === "sleep" ? -0.02 : 0.0035));
    // (Fase 126) Le hace caso al que tenga más cerquita de los dos (antes, sólo al tuyo).
    const suyo = j.solo ? null : j.suyo, puede = (m) => (m && m.n && !m.n.hidden && enCuarto(m.gx).c === c && !m.mueble ? m : null), lejosDe = (m) => Math.hypot(m.gx - g.gx, (m.y - g.y) * 1.5);
    const a1 = puede(yo), a2 = puede(suyo), mono = a1 && a2 ? (lejosDe(a2) < lejosDe(a1) - 20 ? a2 : a1) : a1 || a2;
    const dist = mono ? Math.hypot(mono.gx - g.gx, (mono.y - g.y) * 1.5) : 1e9;
    // ¡Susto! Tu monito pasó corriendo junto a él: se va corriendo.
    if (mono && dist < 80 && mono.n.classList.contains("corre") && g.acc !== "run" && g.acc !== "sleep" && t - (g.susto || 0) > 6000) {
      g.susto = t;
      const lejos = this._lugar(c, g.gx + Math.sign(g.gx - mono.gx || 1) * azar(120, 200), g.y + azar(-40, 40));
      this._poner(g, "hurt", dirDe(mono.gx - g.gx, mono.y - g.y), t);
      g.luego = () => this._ir(r, g, t, lejos[0], lejos[1], true, () => this._poner(g, "sit", g.dir, performance.now(), azar(4, 8)));
      return;
    }
    // Caminando o corriendo: sigue su ruta.
    if ((g.acc === "walk" || g.acc === "run") && g.ruta.length) {
      const [tx, ty] = g.ruta[0], dx = tx - g.gx, dy = ty - g.y, dd = Math.hypot(dx, dy), v = VEL[g.acc] * dt;
      if (dd > 0.5) this._voltear(g, dirDe(dx, dy));
      if (dd <= v) { g.gx = tx; g.y = ty; g.ruta.shift(); }
      else { g.gx += (dx / dd) * v; g.y += (dy / dd) * v; }
      if (!g.ruta.length) { const f = g.luego; g.luego = null; if (f) f(); else this._poner(g, "idle", g.dir, t, azar(0.8, 2)); }
      return;
    }
    // El brinco avanza mientras está en el aire (cuadros 3 a 5: despega y cae).
    if (g.acc === "pounce" && g.fi >= 2 && g.fi <= 5 && g.vuelo) {
      const v = g.vuelo * dt;
      g.gx += g.vx * v; g.y += g.vy * v;
    }
    // Lo que no se repite (brinco, zarpazo, susto, olfatear) termina y sigue con lo que tocaba.
    if (g.uno && g.fin) { g.fin = false; g.uno = false; g.vuelo = 0; const f = g.luego; g.luego = null; if (f) f(); else this._poner(g, "idle", g.dir, t, azar(0.6, 1.6)); return; }
    if (g.uno) return;
    if (g.hasta && t < g.hasta) return;
    if (!g.hasta && g.acc !== "idle") return;
    this._decidir(r, g, t, mono, dist);
  }
  _decidir(r, g, t, mono, dist) {
    const j = this.j, c = r.o.c, h = j.horaDelDia?.() ?? 0.5, noche = h > 0.88 || h < 0.25;
    if (g.acc === "sleep") {
      // Se despierta: se estira (se queda paradito) y se lava la carita.
      g.sueno = Math.min(g.sueno, 0.15);
      this._poner(g, "idle", g.dir, t, azar(1.4, 2.4)); g.luego = null;
      g.hasta = t + 1600; g.despierta = true;
      return;
    }
    if (g.cama && !g.despierta) { if (Math.random() < 0.6 && this._camaCon(c)) { this._poner(g, "sit", "S", t, 1.6); g.dormira = true; } else if (!calma0()) this._pasear(r, g, t); else this._poner(g, "sit", "S", t, 8); return; }
    if (g.despierta) { g.despierta = false; this._poner(g, "groom", g.dir, t, azar(2.5, 4)); return; }
    const op = [], calma = sinMovimiento();
    // (Con «menos movimiento» se queda en su lugar: se sienta, se lava, mira y duerme, sin pasear ni brincar.)
    const pon = (w, f, anda = true) => { if (w > 0 && !(calma && anda)) op.push([w, f]); };
    const plato = this._cerca(c, (q) => q.d.k === "platito_gatito");
    pon(g.sueno > 0.8 ? 60 : this._camaCon(c) ? 34 : noche ? 22 : 2, () => this._dormir(r, g, t));
    pon(24, () => this._pasear(r, g, t));
    pon(15, () => this._poner(g, "sit", mono ? dirDe(mono.gx - g.gx, mono.y - g.y) : elige(["S", "SE", "SW", "S"]), t, azar(5, 12)), false);
    pon(g.acc === "sit" ? 14 : 3, () => this._poner(g, "groom", g.dir, t, azar(2.5, 4.5)), false);
    pon(9, () => this._olfatear(r, g, t));
    pon(8, () => this._poner(g, "idle", mono ? dirDe(mono.gx - g.gx, mono.y - g.y) : elige(["S", "SE", "SW"]), t, azar(2, 4.5)), false);
    if (calma) pon(g.sueno > 0.8 || noche ? 30 : 0, () => { this._poner(g, "sit", g.dir, t, 1.4); g.dormira = true; }, false);
    pon(mono && dist > 100 && dist < 460 ? 20 : 0, () => this._seguir(r, g, t, mono, dist));
    pon(mono && dist <= 100 ? 12 : 0, () => this._jugar(r, g, t, mono));
    pon(mono && dist <= 170 && t - (g.froto || 0) > 24000 ? 22 : 0, () => this._frotar(r, g, t, mono));
    pon(6, () => this._brincar(r, g, t));
    pon(plato ? 6 : 0, () => this._comer(r, g, t, plato));
    pon(noche ? 1 : 2.5, () => this._carreritas(r, g, t));
    let s = Math.random() * op.reduce((a, [w]) => a + w, 0);
    for (const [w, f] of op) { s -= w; if (s <= 0) { f(); return; } }
    op[0]?.[1]();
  }
  /** Un lugar libre del cuarto, cerca de (gx, y). */
  _lugar(c, gx, y) {
    const x0 = inicioDe(c), cu = cuarto(c);
    gx = Math.max(x0 + 26, Math.min(x0 + cu.w - 26, gx)); y = Math.max(FONDO + 8, Math.min(frenteDe(c) - 6, y));
    try { return this.j.nav.libre(c, gx, y); } catch (e) { return [gx, y]; }
  }
  _cerca(c, f) { let mejor = null; for (const q of this.j.objs.values()) if (q.o.c === c && f(q)) { mejor = q; break; } return mejor; }
  /** (Fase 128) La cama donde alguien está acostado (de frente o volteada): ahí se sube a dormir con ustedes. */
  _camaCon(c) { const j = this.j; return this._cerca(c, (q) => j.cama?.es(q) && [j.yo, j.suyo].some((m) => m && !m.n.hidden && m.accion === "dormido" && m._3d?.r.o.id === q.o.id && !m._3dOcupado)); }
  _suCama(r, g) { const j = this.j, q = j.objs.get(g.cama); return q && q.o.c === r.o.c && j.cama?.es(q) && !q.n.classList.contains("levantado") && q.o.x === g.camaO ? q : null; }
  /** (Fase 128) Se asoma, brinca a la cama y se hace bolita a sus pies. Cuando se despierta, se baja (o se vuelve a dormir). */
  _subirCama(r, g, t, q) {
    // (Fase 129) También en la cama volteada a lo largo: con los pies hacia acá brinca por enfrente; con la cabecera hacia acá, por un lado.
    const j = this.j, gi = j._giro(q.d, q.o), largo = gi % 180 !== 0, l = largo ? (g.gx < q.gx ? -1 : 1) : (q.o.f ? -1 : 1) * (gi === 180 ? -1 : 1), gx = largo ? q.gx + l * (gi === 90 ? 78 : 12) : q.gx + l * 82, yy = gi === 90 ? q.o.y - 14 : q.o.y + 18, [x, y] = this._lugar(r.o.c, gx, yy);
    this._ir(r, g, t, x, y, false, () => {
      const b = j.objs.get(q.o.id), ya = performance.now(); if (!b || b !== q || Math.hypot(g.gx - gx, g.y - yy) > 70) { this._poner(g, "sit", "S", ya, 1.4); g.dormira = true; return; }
      this._poner(g, "sniff", l < 0 ? "NE" : "NW", ya);
      g.luego = () => {
        if (j.objs.get(q.o.id) !== q) return; g.cama = q.o.id; g.camaO = q.o.x; g.camaX = largo ? 82 : l * 82; g.camaZ = gi === 90 ? 42 : largo ? -26 : 0; g.camaH = largo ? hondura(q.d) / 2 + (gi === 90 ? 1 : -1) * (q.d.w / 2 - 40) : 20; g.camaGx = largo ? q.gx + l * 12 : gx; if (!largo) g.gx = gx; g.y = q.o.y; this._poner(g, "pounce", l < 0 ? "NE" : "NW", performance.now());
        g.luego = () => { this._poner(g, "sit", l < 0 ? "SE" : "SW", performance.now(), azar(1.2, 2.2)); g.dormira = true; if (j.vistaCuarto === r.o.c) j.sonar?.("cobija", { volumen: 0.25 }); };
      };
    });
  }
  /** Lo alto y lo hondo, para el cuarto en 3D: { alto, r: su cama }. */
  sube3d(r) { const g = this.g.get(r.o.id); return g && (g.cama || g.alto > 0.5) ? { alto: Math.max(0, (g.alto || 0) - (g.cama ? g.camaZ || 0 : 0)), hondo: g.camaH || 20, r: this.j.objs.get(g.cama) || null } : null; }
  /** (Fase 128) Alguien estornudó junto a él: da un brinquito; y si hay polvo, a veces también le toca a él. */
  achis(c, gx, y, polvo) {
    const t = performance.now(), j = this.j;
    for (const [id, g] of this.g) {
      const r = j.objs.get(id); if (!r || r.o.c !== c || g.gx == null || g.uno || g.ruta.length) continue; const d = Math.hypot(gx - g.gx, (y - g.y) * 1.5); if (d > 320) continue;
      const mira = () => dirDe(gx - g.gx, y - g.y), dormia = g.acc === "sleep"; g.dormira = false; this._poner(g, "hurt", mira(), t);
      g.luego = () => {
        this._poner(g, "sit", mira(), performance.now(), azar(3, 5)); if (dormia && g.cama) { g.dormira = true; return; }
        if (Math.random() < 0.25 + polvo * 0.5) setTimeout(() => { if (!j.vivo || g.uno || g.ruta.length || g.acc !== "sit") return; this._poner(g, "hurt", g.dir, performance.now()); g.luego = () => this._poner(g, "groom", g.dir, performance.now(), azar(2, 3)); if (j.vistaCuarto === c) { j.sonar?.("achis", { volumen: 0.3, tono: 1.9 }); j.particulas?.("polvo", { gx: g.gx, y: g.y }, 0, -10, 1); } }, 1100);
      };
    }
  }
  _ir(r, g, t, tx, ty, correr = false, luego = null) {
    if (g.cama) { const q = this.j.objs.get(g.cama); g.cama = null; [g.gx, g.y] = this._lugar(r.o.c, g.gx, (q?.o.y ?? g.y) + 18); }   // (Fase 128: se baja)
    let ruta;
    try { ruta = this.j.nav.ruta(r.o.c, g.gx, g.y, tx, ty); } catch (e) { ruta = [[tx, ty]]; }
    if (!ruta?.length) { if (luego) luego(); return; }
    g.ruta = ruta.map(([x, y]) => [x, y]); g.luego = luego;
    const [ax, ay] = g.ruta[0];
    this._poner(g, correr ? "run" : "walk", dirDe(ax - g.gx, ay - g.y), t);
  }
  _pasear(r, g, t) {
    const [x, y] = this._lugar(r.o.c, g.gx + azar(-220, 220), g.y + azar(-70, 70));
    this._ir(r, g, t, x, y, false, () => { const p = Math.random(); if (p < 0.35) this._poner(g, "sit", g.dir, performance.now(), azar(4, 10)); else if (p < 0.55) this._poner(g, "sniff", g.dir, performance.now()); else this._poner(g, "idle", g.dir, performance.now(), azar(1, 3)); });
  }
  _seguir(r, g, t, mono, dist) {
    const lado = g.gx < mono.gx ? -1 : 1, [x, y] = this._lugar(r.o.c, mono.gx + lado * azar(34, 54), mono.y + azar(-6, 12));
    this._ir(r, g, t, x, y, dist > 300, () => {
      const ahora = performance.now();
      this._poner(g, "sit", dirDe(mono.gx - g.gx, mono.y - g.y), ahora, azar(5, 10));
      if (Math.random() < 0.3) this.j.sonar?.("miau", { volumen: 0.35 });
    });
  }
  _jugar(r, g, t, mono) {
    const dir = dirDe(mono.gx - g.gx, mono.y - g.y);
    this._poner(g, "swipe", dir, t);
    g.luego = () => { if (Math.random() < 0.5) { this._poner(g, "swipe", dir, performance.now()); g.luego = () => this._poner(g, "sit", dir, performance.now(), azar(3, 6)); } else this._poner(g, "sit", dir, performance.now(), azar(3, 6)); };
  }
  /** (Fase 126) Se le frota en las piernas: le pasa por enfrente de un lado al otro, regresa por atrás y se sienta a verlo.
   *  Al monito se le ilumina la cara y lo voltea a ver. */
  _frotar(r, g, t, mono) {
    g.froto = t;
    const c = r.o.c, l = g.gx < mono.gx ? -1 : 1, A = this.j.animador, p = (dx, dy) => this._lugar(c, mono.gx + dx, mono.y + dy);
    const quieto = () => Math.hypot(mono.gx - g.gx, (mono.y - g.y) * 1.5) < 90 && !mono.n.classList.contains("camina"), siente = () => { A?.mirar(mono, g.gx, 1500); A?.siente(mono, "feliz", 1900); };
    const [ax, ay] = p(l * 24, 6), [bx, by] = p(-l * 24, 7), [ex, ey] = p(l * 20, -6);
    this._ir(r, g, t, ax, ay, false, () => {
      if (!quieto()) { this._poner(g, "sit", g.dir, performance.now(), 3); return; }
      siente(); this.j.particulas?.("corazon", { gx: g.gx, y: g.y, prof: g.y }, 0, -40, 2);
      this._ir(r, g, performance.now(), bx, by, false, () => this._ir(r, g, performance.now(), ex, ey, false, () => { if (quieto()) siente(); this._poner(g, "sit", dirDe(mono.gx - g.gx, mono.y - g.y), performance.now(), azar(5, 9)); }));
    });
  }
  /** (Fase 126) Alguien tocó algo cerca: lo voltea a ver y a veces va a olerlo. */
  curioso(c, gx, y) {
    const t = performance.now();
    for (const [id, g] of this.g) {
      const r = this.j.objs.get(id); if (!r || r.o.c !== c || g.gx == null || g.acc === "sleep" || g.uno || g.ruta.length || t - (g.curio || 0) < 3500) continue;
      const d = Math.hypot(gx - g.gx, (y - g.y) * 1.5); if (d > 340 || d < 8) continue;
      g.curio = t;
      const dir = dirDe(gx - g.gx, y - g.y);
      if (Math.random() < 0.35 && !sinMovimiento()) { const [x, yy] = this._lugar(c, gx + (g.gx < gx ? -30 : 30), Math.max(FONDO + 8, y + 10)); this._ir(r, g, t, x, yy, false, () => { this._poner(g, "sniff", dirDe(gx - g.gx, y - g.y), performance.now()); g.luego = () => this._poner(g, "sit", g.dir, performance.now(), azar(3, 6)); }); }
      else this._poner(g, "sit", dir, t, azar(2.5, 4));
    }
  }
  /** (Fase 127) Le sonaron su platito: si no está dormido, viene a comer. */
  come(plato) { for (const [id, g] of this.g) { const r = this.j.objs.get(id); if (!r || r.o.c !== plato.o.c || g.gx == null || g.acc === "sleep" || g.uno || sinMovimiento()) continue; this._comer(r, g, performance.now(), plato); return; } }
  /** (Fase 127) ¡Una pelota rodando! Sale corriendo tras ella y, al alcanzarla, le pega con la patita y vuelve a salir tras
   *  ella (hasta tres veces); si quedó arriba de algo, se sienta a verla. Sólo la mueve la casita de quien la aventó
   *  (`mia`): en la otra se ve lo mismo sin moverla dos veces. */
  tras(r, sim, mia) {
    const t = performance.now(), v = (r._patitas ||= { n: 0, t: 0 }); if (t - v.t > 14000) v.n = 0; v.t = t;
    for (const [id, g] of this.g) {
      const q = this.j.objs.get(id); if (!q || q === r || q.o.c !== r.o.c || g.gx == null || g.acc === "sleep" || g.uno || q.o.id === this.j.arrastrandoId) continue;
      const mira = () => { const b = this.j.objs.get(r.o.id); return b ? dirDe(b.gx - g.gx, b.o.y - g.y) : g.dir; };
      if (sinMovimiento() || sim.sobre || v.n >= 3) { this._poner(g, "sit", dirDe(sim.x - g.gx, sim.y - g.y), t, azar(3, 5)); continue; }
      const l = sim.x > g.gx ? -1 : 1, [x, y] = this._lugar(r.o.c, sim.x + l * 30, sim.y + 4);
      this._ir(q, g, t, x, y, true, () => {
        const b = this.j.objs.get(r.o.id); if (!b || Math.hypot(b.gx - g.gx, (b.o.y - g.y) * 1.5) > 90) { this._poner(g, "sit", mira(), performance.now(), azar(2, 4)); return; }
        this._poner(g, "swipe", mira(), performance.now());
        g.luego = () => this._poner(g, "sit", mira(), performance.now(), azar(2.5, 5));
        if (mia) setTimeout(() => {
          const c = this.j.objs.get(r.o.id); if (!this.j.vivo || !c || c._vuelo || c.o.id === this.j.arrastrandoId || this.j._esEncima(c)) return;
          v.n++; g.luego = null; g.uno = false;
          this.j.fisica?.volarObj(c, { x: c.gx, y: c.o.y, vx: -l * azar(170, 330), vy: azar(-50, 40), vz: azar(60, 190) });
        }, 240);
      });
      return;
    }
  }
  /** (Fase 126) Se abrazaron: va y se sienta junto a ellos. */
  acompana(c, gx, y) {
    const t = performance.now(); if (sinMovimiento()) return;
    for (const [id, g] of this.g) {
      const r = this.j.objs.get(id); if (!r || r.o.c !== c || g.gx == null || g.acc === "sleep" || g.uno) continue;
      const [x, yy] = this._lugar(c, gx + (g.gx < gx ? -58 : 58), y + 8);
      this._ir(r, g, t, x, yy, false, () => { this._poner(g, "sit", dirDe(gx - g.gx, y - g.y - 14), performance.now(), azar(5, 9)); this.j.particulas?.("corazon", { gx: g.gx, y: g.y, prof: g.y }, 0, -40, 2); });
      return;
    }
  }
  /** (Fase 126) ¡Un trueno!: brinca del susto y corre a esconderse un ratito. */
  susto() {
    const t = performance.now();
    for (const [id, g] of this.g) {
      const r = this.j.objs.get(id); if (!r || r.o.c !== this.j.vistaCuarto || g.gx == null || t - (g.susto || 0) < 9000) continue;
      g.susto = t; g.ruta = []; g.dormira = false; this._poner(g, "hurt", g.dir, t);
      g.luego = () => { const [x, y] = this._lugar(r.o.c, g.gx + (Math.random() < 0.5 ? -1 : 1) * azar(90, 170), FONDO + 14); if (sinMovimiento()) this._poner(g, "sit", g.dir, performance.now(), 6); else this._ir(r, g, performance.now(), x, y, true, () => this._poner(g, "sit", "S", performance.now(), azar(6, 10))); };
    }
  }
  _brincar(r, g, t) {
    // Brinca hacia adelante (como cazando algo): sólo si donde cae está libre.
    for (let k = 0; k < 4; k++) {
      const dir = elige(["E", "W", "SE", "SW", "E", "W", "NE", "NW"]), a = DIR8.indexOf(dir) * (Math.PI / 4), vx = Math.cos(a), vy = Math.sin(a) / 1.6, L = 38;
      const fx = g.gx + vx * L, fy = g.y + vy * L, [lx, ly] = this._lugar(r.o.c, fx, fy);
      if (Math.hypot(lx - fx, ly - fy) > 3) continue;
      this._poner(g, "sniff", dir, t);
      g.luego = () => { this._poner(g, "pounce", dir, performance.now()); g.vx = vx; g.vy = vy; g.vuelo = L / 0.23; };
      return;
    }
    this._poner(g, "idle", g.dir, t, 2);
  }
  _olfatear(r, g, t) {
    // Va a olfatear algo del cuarto (o ahí mismo).
    const cosas = [...this.j.objs.values()].filter((q) => q.o.c === r.o.c && q.d.capa === "piso" && q !== r);
    const q = Math.random() < 0.7 ? elige(cosas) : null;
    if (!q) { this._poner(g, "sniff", g.dir, t); return; }
    const qx = global(q.o.c, q.o.x), [x, y] = this._lugar(r.o.c, qx + (g.gx < qx ? -1 : 1) * (q.d.w / 2 + 14), q.o.y + 8);
    this._ir(r, g, t, x, y, false, () => { this._poner(g, "sniff", dirDe(qx - g.gx, q.o.y - g.y), performance.now()); g.luego = () => this._poner(g, Math.random() < 0.5 ? "sit" : "idle", g.dir, performance.now(), azar(2, 5)); });
  }
  _comer(r, g, t, plato) {
    const px = global(plato.o.c, plato.o.x), [x, y] = this._lugar(r.o.c, px + (g.gx < px ? -1 : 1) * 26, plato.o.y + 4);
    this._ir(r, g, t, x, y, false, () => {
      const dir = dirDe(px - g.gx, plato.o.y - g.y);
      this._poner(g, "sniff", dir, performance.now());
      g.luego = () => { this._poner(g, "sniff", dir, performance.now()); g.luego = () => { this.j.particulas?.("migaja", { gx: g.gx + (px - g.gx) * 0.6, y: g.y, prof: g.y }, 0, -8, 2); this._poner(g, "groom", dir, performance.now(), azar(3, 5)); }; };
    });
  }
  _carreritas(r, g, t) {
    const c = r.o.c, x0 = inicioDe(c), w = cuarto(c).w, a = this._lugar(c, x0 + azar(40, w - 40), azar(FONDO + 10, frenteDe(c) - 10)), b = this._lugar(c, x0 + azar(40, w - 40), azar(FONDO + 10, frenteDe(c) - 10));
    this._ir(r, g, t, a[0], a[1], true, () => this._ir(r, g, performance.now(), b[0], b[1], true, () => this._poner(g, "sit", g.dir, performance.now(), azar(3, 6))));
  }
  _dormir(r, g, t) {
    // A lo blandito más cercano (alfombra, cojín, cama, canasta…); si no hay, ahí mismo. Se sienta, se acurruca y duerme.
    const c = r.o.c, conGente = !sinMovimiento() && Math.random() < 0.85 ? this._camaCon(c) : null; if (conGente) { this._subirCama(r, g, t, conGente); return; }
    let mejor = null, md = 1e9;
    for (const q of this.j.objs.values()) {
      if (q.o.c !== c || q === r || !(BLANDO.test(q.d.k) || q.d.capa === "alfombra")) continue;
      const dd = Math.hypot(global(q.o.c, q.o.x) - g.gx, q.o.y - g.y);
      if (dd < md) { md = dd; mejor = q; }
    }
    const dormir = () => { const ahora = performance.now(); this._poner(g, "sit", g.dir, ahora, 1.4); g.luego = null; g.dormira = true; };
    if (mejor && md < 520) {
      const qx = global(mejor.o.c, mejor.o.x), qy = mejor.d.capa === "alfombra" ? mejor.o.y - Math.min(20, (mejor.d.h || 40) * 0.25) : mejor.o.y + 6;
      const [x, y] = this._lugar(c, qx + azar(-16, 16), qy);
      this._ir(r, g, t, x, y, false, dormir);
    } else dormir();
  }
  /** Al terminar de sentarse para dormir, se duerme (de 25 s a un minuto; de noche, más). */
  _revisaDormir(g, t) {
    if (!g.dormira || (g.hasta && t < g.hasta)) return;
    g.dormira = false;
    const noche = (this.j.horaDelDia?.() ?? 0.5) > 0.88;
    this._poner(g, "sleep", /E/.test(g.dir) ? "E" : "W", t, noche ? azar(50, 110) : azar(25, 60));
  }

  /* ── Lo que le haces ── */
  /** Lo tocaste: si dormía, despierta; si no, te mira y maúlla (o te da un zarpacito de juego). Corazones. */
  tocar(r) {
    const g = this.g.get(r.o.id), t = performance.now(), j = this.j;
    if (!g || g.gx == null) return false;
    g.ruta = []; g.luego = null; g.dormira = false;
    if (g.acc === "sleep") { this._poner(g, "idle", g.dir, t, 1.6); g.despierta = true; j.sonar?.("miau", { volumen: 0.5 }); }
    else if (Math.random() < 0.3) { this._poner(g, "swipe", "S", t); g.luego = () => this._poner(g, "sit", "S", performance.now(), azar(3, 6)); j.sonar?.("miau", { volumen: 0.7 }); }
    else { this._poner(g, "sit", "S", t, azar(3, 6)); j.sonar?.("miau", { volumen: 0.8 }); }
    j.particulas?.("corazon", { gx: g.gx, y: g.y, prof: g.y }, 0, -46, 4);
    this._acariciar(r, g);
    return true;
  }
  /** (Fase 126) Tu monito se acerca, se agacha y lo acaricia: el gatito se queda sentadito viéndolo (y ronronea). */
  _acariciar(r, g) {
    const j = this.j, m = j.yo; if (!m || m.mueble || m.accion || m._3d || m.lleva || j.herramienta?.() || enCuarto(m.gx).c !== r.o.c || Math.hypot(m.gx - g.gx, (m.y - g.y) * 1.5) > 520) return;
    const l = m.gx < g.gx ? -1 : 1, [x, y] = this._lugar(r.o.c, g.gx + l * 34, g.y + 2), orden = ++m.orden, espera = 1600 + Math.hypot(m.gx - x, m.y - y) * 12;
    if (g.acc === "sit" && !g.uno) g.hasta = performance.now() + espera + 3200;
    j._caminar(m, x, y, () => {
      if (!j.vivo || m.orden !== orden || g.gx == null) return;
      const ahora = performance.now(); if (Math.hypot(m.gx - g.gx, (m.y - g.y) * 1.5) > 90) { j._mirar(m, -l); return; }
      j._mirar(m, -l); j.gesto(m, "acaricia"); j.sonar?.("miau", { volumen: 0.3 }); setTimeout(() => j.vivo && j.sonar?.("ronroneo", { volumen: 0.8, gx: r.gx }), 900);
      g.ruta = []; g.luego = null; g.uno = false; g.dormira = false; g.sueno = Math.min(1, g.sueno + 0.15);
      this._poner(g, "sit", dirDe(l, 0.2), ahora, 4.6);
      for (const e of [500, 1300, 2100]) setTimeout(() => j.vivo && j.particulas?.("corazon", { gx: g.gx, y: g.y, prof: g.y }, 0, -44, 1), e);
    });
    j._mandarYo?.({ accion: "", mueble: "" });
  }
  /** Lo soltaste de alto: se asusta y se sacude. */
  caido(r) {
    const g = this.g.get(r.o.id);
    if (!g) return;
    this._poner(g, "hurt", g.dir, performance.now());
    g.luego = () => this._poner(g, "groom", g.dir, performance.now(), azar(2, 3.5));
  }
}

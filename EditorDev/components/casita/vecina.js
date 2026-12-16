/**
 * (Fase 108) LUPITA, LA VECINA JARDINERA: un personajito de pixel (cuadros de 64 × 84, cada pixel de 2 como el monito
 * fino y el gatito) con sus animaciones en ocho direcciones (assets/npc/lupita.png, hechas con
 * herramientas/sprites-vecina.mjs): quieta (respira y parpadea), camina, saluda, riega con su regadera, platica,
 * huele las flores y brinca de gusto.
 *
 * Vive en el cuarto donde la pongas (cada quien la ve en su pantalla; no se manda nada) y tiene su rutina:
 *   · pasea rodeando los muebles y voltea hacia donde va;
 *   · busca las plantitas del cuarto: las riega (sale su agüita y la planta brilla) o se agacha a olerlas;
 *   · cuando tu monito llega cerquita, voltea, lo saluda con la mano y le dice algo bonito;
 *   · si la tocas, platica contigo (globito con lo que dice) y a veces brinca de gusto;
 *   · si están los dos monitos juntitos cerca de ella, se alegra por ustedes;
 *   · de noche camina menos y se queda tranquilita.
 * Con su sombrita de pixel, su reflejo en el piso brillante y la luz del cuarto. Su vestido se puede pintar de otro
 * color (se recolorea el atlas). Mientras acomodas o el cuarto está en 3D, se queda quietita.
 */
import { CLIPS, CUADRO, PALETA_VESTIDO, QUIETO } from "./vecina-datos.js";
import { cuarto, inicioDe, FONDO, frenteDe, enCuarto, global } from "./cuartos.js";
import { sinMovimiento } from "../transiciones.js";
import { sombraDe } from "./gatito.js";

export const ATLAS = new URL("../../assets/npc/lupita.png", import.meta.url).href;
const ESC = 2, FW = CUADRO.w * ESC, FH = CUADRO.h * ESC;
export const VESTIDO = PALETA_VESTIDO[2];
const azar = (a, b) => a + Math.random() * (b - a);
const elige = (l) => l[Math.floor(Math.random() * l.length)];
const DIR8 = ["E", "SE", "S", "SW", "W", "NW", "N", "NE"];
const dirDe = (dx, dy) => DIR8[((Math.round(Math.atan2(dy * 1.6, dx) / (Math.PI / 4)) % 8) + 8) % 8];
/** La dirección más parecida que sí tiene esa animación. */
function dirPara(acc, dir) {
  if (CLIPS[`${acc}_${dir}`]) return dir;
  const orden = { N: ["NE", "NW", "E", "W", "S"], NE: ["E", "SE", "S"], NW: ["W", "SW", "S"], E: ["SE", "S"], W: ["SW", "S"], SE: ["S", "E"], SW: ["S", "W"] }[dir] || ["S"];
  for (const d of orden) if (CLIPS[`${acc}_${d}`]) return d;
  return "S";
}
const PLANTA = /flor|planta|maceta|arbol|arbusto|cactus|jardinera|monstera|huerto|colgante|rosita|arbolito|girasol|tulipan|helecho|bonsai/;
/** Lo que dice (siempre como texto). */
const DICE = {
  hola: ["¡Hola, vecinito!", "¡Qué gusto verte!", "¡Buenos días! Bueno… buenas lo que sea", "¡Hola! Vine a ver las plantitas"],
  platica: ["Las plantitas crecen más bonitas cuando las riegan con amor", "Hoy huele riquísimo a flores", "¿Ya le dijiste a tu amorcito que lo amas? Nunca sobra", "Esta casita se siente muy calientita", "Mi abuelita decía: lo que se riega, florece", "El gatito y yo somos amigos, ¿sabías?", "¡Qué bonito acomodaron todo!", "Un abrazo a tiempo arregla muchas cosas"],
  juntos: ["¡Ay, qué bonitos se ven juntitos!", "¡Mírenlos, tan enamorados!", "Ustedes dos hacen la casita más bonita"],
  riega: ["Agüita para ti, plantita", "¡Crece, crece!"],
};

/* ── El color del vestido (se recolorea el atlas: sólo sus cinco tonos) ── */
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
function hsl([r, g, b]) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let H = 0, S = 0; if (mx !== mn) { const d = mx - mn; S = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); H = (mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60; } return [H, S, l]; }
function deHsl(H, S, L) { H = (((H % 360) + 360) % 360) / 360; S = Math.max(0, Math.min(1, S)); L = Math.max(0.04, Math.min(0.97, L)); const q = L < 0.5 ? L * (1 + S) : L + S - L * S, p = 2 * L - q, f = (t) => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 0.5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; }; return [f(H + 1 / 3), f(H), f(H - 1 / 3)].map((v) => Math.round(v * 255)); }
function mapaVestido(C) {
  const m = new Map();
  if (!/^#[0-9a-f]{6}$/i.test(C || "") || C.toLowerCase() === VESTIDO) return m;
  const [Hc, Sc, Lc] = hsl(rgb(C)), [, , Lb] = hsl(rgb(VESTIDO));
  for (const p of PALETA_VESTIDO) { const [, , L] = hsl(rgb(p)); m.set(p, deHsl(Hc + (L - Lb) * -26, Math.max(0.12, Sc * (0.9 + (L - Lb) * 0.6)), Lc + (L - Lb) * 1.05)); }
  return m;
}
const ATLAS_COLOR = new Map();
function atlasDe(C) {
  const m = mapaVestido(C);
  if (!m.size) return Promise.resolve(ATLAS);
  const k = C.toLowerCase();
  if (!ATLAS_COLOR.has(k)) ATLAS_COLOR.set(k, new Promise((ok) => {
    const im = new Image();
    im.onload = () => {
      try {
        const cv = document.createElement("canvas"); cv.width = im.naturalWidth; cv.height = im.naturalHeight;
        const x = cv.getContext("2d"); x.drawImage(im, 0, 0);
        const d = x.getImageData(0, 0, cv.width, cv.height), p = d.data, mm = new Map();
        for (const [a, b] of m) mm.set(parseInt(a.slice(1), 16), b);
        for (let i = 0; i < p.length; i += 4) { if (!p[i + 3]) continue; const n = mm.get((p[i] << 16) | (p[i + 1] << 8) | p[i + 2]); if (n) { p[i] = n[0]; p[i + 1] = n[1]; p[i + 2] = n[2]; } }
        x.putImageData(d, 0, 0); ok(cv.toDataURL());
      } catch (e) { ok(ATLAS); }
    };
    im.onerror = () => ok(ATLAS);
    im.src = ATLAS;
  }));
  return ATLAS_COLOR.get(k);
}
/** Su dibujo quieto (de frente) para el catálogo y el cuarto en 3D: pixel en SVG, con su vestido del color. */
export function arteVecina(C) {
  const m = mapaVestido(C);
  let s = "";
  for (const [col, d] of Object.entries(QUIETO)) { const n = m.get(col); s += `<path fill="${n ? "#" + n.map((v) => v.toString(16).padStart(2, "0")).join("") : col}" d="${d}"/>`; }
  return `<svg viewBox="${CUADRO.x - 22} ${CUADRO.y - 76} 44 78" shape-rendering="crispEdges" aria-hidden="true">${s}</svg>`;
}

export class Vecinas {
  constructor(j) { this.j = j; this.g = new Map(); this.raf = 0; this.t0 = 0; this.paso = 0; }
  prender() { cancelAnimationFrame(this.raf); const v = (t) => { this.raf = requestAnimationFrame(v); this._tic(t); }; this.raf = requestAnimationFrame(v); }
  apagar() { cancelAnimationFrame(this.raf); this.raf = 0; }
  _tic(t) {
    const j = this.j;
    if (!j.vivo || document.hidden) { this.t0 = t; return; }
    if (t - this.paso < (j.gfx === "max" ? 66 : 33)) return;
    const dt = Math.min(0.12, (t - (this.t0 || t)) / 1000);
    this.t0 = t; this.paso = t;
    const vistas = new Set();
    for (const r of j.objs.values()) {
      if (r.d.k !== "vecina" || !r.n?.isConnected) continue;
      vistas.add(r.o.id);
      try { this._una(r, t, dt); } catch (e) { /* nada */ }
    }
    for (const id of this.g.keys()) if (!vistas.has(id)) this.g.delete(id);
  }
  _estado(r) {
    let g = this.g.get(r.o.id);
    if (!g) { g = { gx: null, y: null, dir: "S", acc: "quieta", clip: "", fi: 0, ft: 0, hasta: 0, ruta: [], luego: null, home: "", n: null, color: null, uno: false, fin: false, saludo: -1e9, juntos: -1e9, platica: -1e9 }; this.g.set(r.o.id, g); }
    return g;
  }
  _dom(r, g) {
    if (g.n && g.n.parentNode === r.n) return;
    r.n.querySelector(":scope > .ca-vecina")?.remove();
    const n = document.createElement("div");
    n.className = "ca-vecina";
    n.style.setProperty("--vw", FW + "px"); n.style.setProperty("--vh", FH + "px");
    n.innerHTML = '<i class="ca-vecina-sombra"></i><i class="ca-vecina-refl"></i><i class="ca-vecina-spr"></i><div class="ca-vecina-globos" aria-live="polite"></div>';
    r.n.append(n); r.n.classList.add("vecina-viva");
    g.n = n; g.spr = n.querySelector(".ca-vecina-spr"); g.refl = n.querySelector(".ca-vecina-refl"); g.sombra = n.querySelector(".ca-vecina-sombra"); g.globos = n.querySelector(".ca-vecina-globos"); g.color = null; g.ult = -1;
    for (const e of [g.spr, g.refl]) e.style.backgroundSize = `${CUADRO.ancho * ESC}px ${CUADRO.alto * ESC}px`;
    g.sombra.style.backgroundImage = sombraDe(40); g.sombra.style.width = "40px"; g.sombra.style.marginLeft = "-20px";
  }
  _una(r, t, dt) {
    const j = this.j, g = this._estado(r), o = r.o, d = r.d;
    this._dom(r, g);
    const C = (d.colores ? d.colores[Math.abs(o.e?.col | 0) % d.colores.length] : null) || VESTIDO;
    if (g.color !== C) { g.color = C; atlasDe(C).then((url) => { if (g.color === C) for (const e of [g.spr, g.refl]) e.style.backgroundImage = `url("${url}")`; }); }
    const home = `${o.c}:${o.x}:${o.y}`;
    if (g.home !== home || g.gx == null) { const primera = g.gx == null; g.home = home; g.gx = global(o.c, o.x); g.y = o.y; g.ruta = []; g.luego = null; this._poner(g, "quieta", primera ? "S" : g.dir, t, azar(2, 4)); }
    const levantado = r.n.classList.contains("levantado"), quieta = j.editando || j.vista3d?.abierta || levantado || j.vistaCuarto !== o.c;
    if (quieta) { if (g.acc === "camina") { g.ruta = []; g.luego = null; this._poner(g, "quieta", g.dir, t, 3); } }
    else this._vivir(r, g, t, dt);
    this._animar(g, dt);
    if (!levantado) {
      r._vecinaPos = [g.gx, g.y];
      j._ponerObj(r, g.gx, g.y); r.gx = g.gx;
      const z = Math.round(g.y) + 1;
      if (r.n.style.zIndex !== String(z)) r.n.style.zIndex = z;
    }
    this._pintar(r, g);
  }

  /* ── Las animaciones ── */
  _poner(g, acc, dir, t, dur = 0) {
    dir = dirPara(acc, dir);
    const clip = `${acc}_${dir}`;
    if (!CLIPS[clip]) return;
    g.dir = dir; g.acc = acc;
    if (g.clip !== clip) { g.clip = clip; g.fi = 0; g.ft = 0; }
    g.uno = !CLIPS[clip][0]; g.fin = false;
    g.hasta = dur ? t + dur * 1000 : 0;
  }
  _voltear(g, dir) {
    dir = dirPara(g.acc, dir);
    if (dir === g.dir) return;
    const clip = `${g.acc}_${dir}`;
    if (!CLIPS[clip]) return;
    g.dir = dir; g.clip = clip; g.fi %= CLIPS[clip][1].length;
  }
  _animar(g, dt) {
    const c = CLIPS[g.clip];
    if (!c) return;
    g.ft += dt * 1000;
    while (g.ft >= c[1][g.fi][1]) {
      g.ft -= c[1][g.fi][1];
      if (g.fi < c[1].length - 1) g.fi++;
      else if (c[0]) g.fi = 0;
      else { g.ft = 0; g.fin = true; break; }
    }
  }
  _pintar(r, g) {
    const c = CLIPS[g.clip];
    if (!c) return;
    const i = c[1][g.fi][0];
    if (i !== g.ult) {
      g.ult = i;
      const pos = `${-(i % CUADRO.cols) * FW}px ${-Math.floor(i / CUADRO.cols) * FH}px`;
      g.spr.style.backgroundPosition = pos; g.refl.style.backgroundPosition = pos;
    }
    // La sombrita: más ancha al agacharse, más chiquita en el brinco.
    const aire = g.acc === "brinca" && g.fi >= 1 && g.fi <= 4;
    g.sombra.style.opacity = aire ? "0.55" : "";
    g.sombra.style.transform = aire ? "scaleX(.75)" : g.acc === "huele" ? "scaleX(1.15)" : "";
    const cR = enCuarto(g.gx).c, cu = cuarto(cR), piso = this.j.cfgCuarto?.(cR)?.piso || cu.piso || "";
    r.n.classList.toggle("refleja", !cu.afuera && /madera|clara|mosaico|duela/.test(piso));
  }
  /** Un globito con lo que dice (texto; nunca HTML). */
  decir(g, texto, ms = 3800) {
    const b = document.createElement("div");
    b.className = "ca-globito"; b.textContent = String(texto);
    // Un globito a la vez: lo nuevo reemplaza a lo de antes (que se va desvaneciendo).
    for (const v of g.globos.children) if (!v.classList.contains("se-va")) { v.classList.add("se-va"); setTimeout(() => v.remove(), 320); }
    g.globos.append(b);
    setTimeout(() => { b.classList.add("se-va"); setTimeout(() => b.remove(), 320); }, ms);
  }

  /* ── La rutina ── */
  _vivir(r, g, t, dt) {
    const j = this.j, c = r.o.c, yo = j.yo, suyo = j.suyo;
    const enCasa = (m) => m && m.n && enCuarto(m.gx).c === c;
    const mono = enCasa(yo) ? yo : null, dist = mono ? Math.hypot(mono.gx - g.gx, (mono.y - g.y) * 1.5) : 1e9;
    // Llega tu monito cerquita: voltea, saluda y le dice algo (no a cada rato).
    if (mono && dist < 190 && t - g.saludo > 45000 && g.acc !== "saluda" && !g.uno) {
      g.saludo = t; g.ruta = []; g.luego = null;
      this._poner(g, "saluda", dirDe(mono.gx - g.gx, mono.y - g.y), t, 2.2);
      this.decir(g, elige(DICE.hola));
      return;
    }
    // Los dos monitos juntitos cerca de ella: se alegra por ustedes.
    if (mono && enCasa(suyo) && dist < 260 && Math.hypot(suyo.gx - mono.gx, (suyo.y - mono.y) * 1.5) < 90 && t - g.juntos > 90000 && !g.uno && g.acc !== "camina") {
      g.juntos = t;
      this._poner(g, "brinca", "S", t);
      g.luego = () => this._poner(g, "quieta", "S", performance.now(), azar(2, 3));
      this.decir(g, elige(DICE.juntos));
      j.particulas?.("corazon", { gx: g.gx, y: g.y, prof: g.y }, 0, -120, 3);
      return;
    }
    if (g.acc === "camina" && g.ruta.length) {
      const [tx, ty] = g.ruta[0], dx = tx - g.gx, dy = ty - g.y, dd = Math.hypot(dx, dy), v = 44 * dt;
      if (dd > 0.5) this._voltear(g, dirDe(dx, dy));
      if (dd <= v) { g.gx = tx; g.y = ty; g.ruta.shift(); } else { g.gx += (dx / dd) * v; g.y += (dy / dd) * v; }
      if (!g.ruta.length) { const f = g.luego; g.luego = null; if (f) f(); else this._poner(g, "quieta", g.dir, t, azar(1.5, 3)); }
      return;
    }
    if (g.uno && g.fin) { g.fin = false; g.uno = false; const f = g.luego; g.luego = null; if (f) f(); else this._poner(g, "quieta", g.dir, t, azar(1.5, 3)); return; }
    if (g.uno) return;
    if (g.hasta && t < g.hasta) return;
    if (g.luego && !g.ruta.length) { const f = g.luego; g.luego = null; f(); return; }
    this._decidir(r, g, t, mono);
  }
  _decidir(r, g, t, mono) {
    const j = this.j, c = r.o.c, h = j.horaDelDia?.() ?? 0.5, noche = h > 0.88 || h < 0.25, calma = sinMovimiento();
    const plantas = [...j.objs.values()].filter((q) => q.o.c === c && PLANTA.test(q.d.k) && q !== r);
    const op = [], pon = (w, f) => { if (w > 0) op.push([w, f]); };
    if (!calma) {
      pon(noche ? 8 : 22, () => this._pasear(r, g, t));
      pon(plantas.length ? (noche ? 4 : 20) : 0, () => this._aPlanta(r, g, t, elige(plantas), Math.random() < 0.6 ? "riega" : "huele"));
    }
    pon(14, () => this._poner(g, "quieta", mono ? dirDe(mono.gx - g.gx, mono.y - g.y) : elige(["S", "SE", "SW"]), t, azar(3, 6)));
    pon(noche ? 0 : 4, () => { this._poner(g, "platica", "S", t, azar(2, 3)); this.decir(g, elige(DICE.platica)); });
    let s = Math.random() * op.reduce((a, [w]) => a + w, 0);
    for (const [w, f] of op) { s -= w; if (s <= 0) { f(); return; } }
  }
  _lugar(c, gx, y) {
    const x0 = inicioDe(c), cu = cuarto(c);
    gx = Math.max(x0 + 34, Math.min(x0 + cu.w - 34, gx)); y = Math.max(FONDO + 8, Math.min(frenteDe(c) - 6, y));
    try { return this.j.nav.libre(c, gx, y); } catch (e) { return [gx, y]; }
  }
  _ir(r, g, t, tx, ty, luego) {
    let ruta;
    try { ruta = this.j.nav.ruta(r.o.c, g.gx, g.y, tx, ty); } catch (e) { ruta = [[tx, ty]]; }
    if (!ruta?.length) { luego?.(); return; }
    g.ruta = ruta.map(([x, y]) => [x, y]); g.luego = luego;
    this._poner(g, "camina", dirDe(g.ruta[0][0] - g.gx, g.ruta[0][1] - g.y), t);
  }
  _pasear(r, g, t) {
    const [x, y] = this._lugar(r.o.c, g.gx + azar(-260, 260), g.y + azar(-80, 80));
    this._ir(r, g, t, x, y, () => this._poner(g, "quieta", elige(["S", "SE", "SW", g.dir]), performance.now(), azar(2, 4)));
  }
  /** Va a una plantita y la riega (sale su agüita y la planta brilla) o se agacha a olerla. */
  _aPlanta(r, g, t, q, que) {
    const qx = global(q.o.c, q.o.x), lado = g.gx < qx ? -1 : 1, [x, y] = this._lugar(r.o.c, qx + lado * (q.d.w / 2 + 26), q.o.y + 6);
    this._ir(r, g, t, x, y, () => {
      const ahora = performance.now(), dir = dirDe(qx - g.gx, q.o.y - g.y);
      if (que === "riega") {
        this._poner(g, "riega", dir, ahora, azar(3.5, 5.5));
        if (Math.random() < 0.4) this.decir(g, elige(DICE.riega), 2600);
        g.luego = () => { this.j.particulas?.("brillo", { gx: qx, y: q.o.y, prof: q.o.y }, 0, -Math.min(60, q.d.h * 0.6), 4); this._poner(g, "quieta", dir, performance.now(), azar(1.5, 3)); };
      } else {
        this._poner(g, "huele", dir, ahora);
        g.luego = () => { this.j.particulas?.("corazon", { gx: g.gx, y: g.y, prof: g.y }, 0, -110, 2); this._poner(g, "quieta", dir, performance.now(), azar(1.5, 3)); };
      }
    });
  }
  /** La tocaste: platica contigo (y a veces brinca de gusto). */
  tocar(r) {
    const g = this.g.get(r.o.id), t = performance.now();
    if (!g || g.gx == null) return false;
    g.ruta = []; g.luego = null;
    if (t - g.platica < 4000 || Math.random() < 0.2) {
      this._poner(g, "brinca", "S", t);
      g.luego = () => this._poner(g, "quieta", "S", performance.now(), azar(2, 3));
      this.j.particulas?.("corazon", { gx: g.gx, y: g.y, prof: g.y }, 0, -130, 3);
    } else {
      this._poner(g, "platica", "S", t, azar(2.6, 3.6));
      this.decir(g, elige(DICE.platica), 4200);
    }
    g.platica = t;
    this.j.sonar?.("pop", { volumen: 0.5 });
    return true;
  }
}

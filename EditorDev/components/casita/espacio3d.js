/**
 * (Fase 86) EL ESPACIO DE ATRÁS EN 3D: lo que se ve arriba y a los lados de la casita es un fondo negro con estrellas
 * en pixel que titilan, nebulosas suavecitas, motitas de luz que suben y, de vez en cuando, una estrella fugaz.
 * Es un lienzo aparte que SIEMPRE cubre toda la pantalla (no depende del acercamiento ni de hacia dónde miras: nunca
 * se ve un borde ni un recorte). Al girar la casita, las estrellas se mueven un poquito (las de cerca más), para que se
 * sienta hondo. Con «movimiento reducido» se queda quieto; en gráficos bajos, menos estrellas y sin motitas.
 */
import { el } from "../../compartido/utils/dom.js";

const NEGRO = "#05040b";
const COLORES = ["#ffffff", "#ffffff", "#fff4d6", "#ffd6ea", "#d6e6ff", "#e8dcff"];
const MOTAS = [[255, 143, 191], [255, 214, 120], [196, 160, 255], [150, 220, 255]];

function azar(sem) { return () => ((sem = (Math.imul(sem, 1664525) + 1013904223) >>> 0) / 4294967296); }

/** Una motita de luz (un punto con su resplandor), hecha una vez por color. */
function sprite(rgb) {
  const cv = document.createElement("canvas"), n = 24;
  cv.width = cv.height = n;
  const c = cv.getContext("2d"), g = c.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
  g.addColorStop(0, `rgba(${rgb},1)`); g.addColorStop(0.18, `rgba(${rgb},.85)`); g.addColorStop(0.45, `rgba(${rgb},.22)`); g.addColorStop(1, `rgba(${rgb},0)`);
  c.fillStyle = g; c.fillRect(0, 0, n, n);
  return cv;
}

export class Espacio3d {
  constructor() {
    this.cv = el("canvas.ca-3d-fondo", { "aria-hidden": "true" });
    this.ctx = this.cv.getContext("2d");
    this.w = 1; this.h = 1; this.dpr = 1;
    this.estrellas = []; this.motas = []; this.fugaz = null; this.proxFugaz = 0;
    this.sprites = MOTAS.map((m) => sprite(m.join(",")));
    this.reducido = !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  }

  medir(vw, vh, dpr, bajo = false) {
    const W = Math.max(1, Math.round(vw * dpr)), H = Math.max(1, Math.round(vh * dpr));
    if (W === this.cv.width && H === this.cv.height && bajo === this.bajo) return;
    this.cv.width = W; this.cv.height = H; this.w = vw; this.h = vh; this.dpr = dpr; this.bajo = bajo;
    const R = azar(20241209);
    const n = Math.min(bajo ? 120 : 280, Math.round((vw * vh) / (bajo ? 3400 : 1900)));
    this.estrellas = Array.from({ length: n }, () => {
      const capa = R() < 0.62 ? 0 : R() < 0.75 ? 1 : 2;
      return { x: R(), y: R(), capa, c: COLORES[Math.floor(R() * COLORES.length)], f: 0.6 + R() * 2.4, fase: R() * 7, base: 0.35 + R() * 0.45 + capa * 0.12 };
    });
    this.motas = bajo ? [] : Array.from({ length: 18 }, () => ({ x: R(), y: R(), v: 0.012 + R() * 0.02, am: 0.008 + R() * 0.02, fase: R() * 7, s: this.sprites[Math.floor(R() * this.sprites.length)], t: 7 + R() * 9 }));
    this._nebulosa(R);
    this.sucio = true;
  }

  /** Las nubes de color (en un lienzo chiquito que se agranda suave: casi no cuesta pintarlas). */
  _nebulosa(R) {
    const cv = (this.neb = document.createElement("canvas")), w = 96, h = Math.max(48, Math.round((96 * this.h) / this.w));
    cv.width = w; cv.height = h;
    const c = cv.getContext("2d");
    for (const [rgb, a] of [["255,95,168", 0.2], ["123,92,255", 0.18], ["63,160,255", 0.1], ["255,170,110", 0.07]]) {
      const x = w * (0.1 + R() * 0.8), y = h * (0.05 + R() * 0.55), r = w * (0.22 + R() * 0.3);
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(0.55, `rgba(${rgb},${a * 0.4})`); g.addColorStop(1, `rgba(${rgb},0)`);
      c.fillStyle = g; c.fillRect(0, 0, w, h);
    }
  }

  /**
   * Pinta el espacio. «giro» (grados) y «foco» mueven las estrellas un poquito, como si estuvieran lejos. «tierra»
   * (vista normal): debajo del cuarto, el corte de tierra con sus fósiles {x, y, w, s (px por unidad), cv} que se
   * pierde en lo negro; sigue al cuarto aunque lo acerques o lo alejes con los dedos.
   */
  pintar(ahora, giro = 0, focoX = 0, tierra = null) {
    const c = this.ctx, d = this.dpr, W = this.cv.width, H = this.cv.height, t = this.reducido ? 0 : ahora / 1000;
    const clave = tierra ? `${tierra.x | 0},${tierra.y | 0},${tierra.w | 0}` : "";
    if (this.reducido && !this.sucio && giro === this._giro && clave === this._clave) return;
    this.sucio = false; this._giro = giro; this._clave = clave;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = 1;
    c.fillStyle = NEGRO; c.fillRect(0, 0, W, H);
    // Nebulosas (se mueven más despacio que las estrellas y respiran tantito).
    if (this.neb) {
      const ox = ((-giro / 360) * W * 0.35) % W;
      c.imageSmoothingEnabled = true;
      c.globalAlpha = 0.82 + 0.18 * Math.sin(t * 0.25);
      for (const dx of [ox - W, ox, ox + W]) c.drawImage(this.neb, dx, 0, W, H);
      c.globalAlpha = 1;
    }
    // Estrellas en tres capas (las de cerca, más grandes y con más vaivén al girar).
    const s = Math.max(1, Math.round(d));
    for (const e of this.estrellas) {
      const par = [0.6, 1.1, 1.8][e.capa];
      let x = (e.x * this.w - (giro / 360) * this.w * par - focoX * 0.02 * par) % this.w;
      if (x < 0) x += this.w;
      const y = e.y * this.h;
      const a = Math.max(0, Math.min(1, e.base + (this.reducido ? 0 : Math.sin(t * e.f + e.fase) * 0.32)));
      const X = Math.round(x * d), Y = Math.round(y * d), z = s * (e.capa === 2 ? 2 : 1);
      c.globalAlpha = a; c.fillStyle = e.c; c.fillRect(X, Y, z, z);
      if (e.capa === 2 && a > 0.55) {   // las brillantes, con su crucecita
        c.globalAlpha = (a - 0.45) * 0.9;
        c.fillRect(X - z, Y, z, z); c.fillRect(X + z, Y, z, z); c.fillRect(X, Y - z, z, z); c.fillRect(X, Y + z, z, z);
      }
    }
    // Motitas de luz que suben despacito.
    if (!this.reducido) for (const m of this.motas) {
      const y = (((m.y - t * m.v) % 1) + 1) % 1, x = m.x + Math.sin(t * 0.6 + m.fase) * m.am;
      const r = (6 + 3 * Math.sin(t * 1.3 + m.fase)) * d;
      c.globalAlpha = 0.55 + 0.35 * Math.sin(t * 0.9 + m.fase);
      c.drawImage(m.s, x * W - r, y * H - r, r * 2, r * 2);
    }
    // Una estrella fugaz de vez en cuando.
    if (!this.reducido && !this.bajo) {
      if (!this.fugaz && t > this.proxFugaz) {
        const R = Math.random;
        this.fugaz = { t0: t, x: 0.15 + R() * 0.7, y: 0.03 + R() * 0.3, dx: (R() < 0.5 ? -1 : 1) * (0.35 + R() * 0.2), dy: 0.18 + R() * 0.1, dura: 0.9 };
        this.proxFugaz = t + 7 + R() * 9;
      }
      const f = this.fugaz;
      if (f) {
        const q = (t - f.t0) / f.dura;
        if (q >= 1) this.fugaz = null;
        else {
          const hx = (f.x + f.dx * q) * W, hy = (f.y + f.dy * q) * H, cola = 0.12 * Math.min(1, q * 4);
          const tx = hx - f.dx * cola * W, ty = hy - f.dy * cola * H;
          const g = c.createLinearGradient(tx, ty, hx, hy);
          g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(255,240,250,.95)");
          c.globalAlpha = 1 - Math.max(0, q - 0.7) / 0.3;
          c.strokeStyle = g; c.lineWidth = 2 * d; c.lineCap = "round";
          c.beginPath(); c.moveTo(tx, ty); c.lineTo(hx, hy); c.stroke();
        }
      }
    }
    c.globalAlpha = 1;
    if (tierra) this._tierra(tierra);
  }

  _tierra({ x, y, w, s, cv }) {
    const c = this.ctx, d = this.dpr, H = this.cv.height, px = 4 * s * d;
    if (!cv || !(px > 0) || y * d >= H || w <= 0) return;
    const X = Math.round(x * d), Y = Math.round(y * d), Wd = Math.round(w * d), alto = Math.min(H - Y, Math.round(cv.height * px));
    if (alto <= 0) return;
    const pat = c.createPattern(cv, "repeat");
    // (Sin el pasto: sigue la tierra de abajo del piso del cuarto.)
    try { pat.setTransform(new DOMMatrix([px, 0, 0, px, X, Y - 5 * px])); } catch (e) { /* nada */ }
    c.imageSmoothingEnabled = px < 1.5;
    c.fillStyle = pat; c.fillRect(X, Y, Wd, alto);
    const g = c.createLinearGradient(0, Y, 0, Y + cv.height * px);
    g.addColorStop(0, "rgba(5,4,11,.1)"); g.addColorStop(0.35, "rgba(5,4,11,.25)"); g.addColorStop(0.7, "rgba(5,4,11,.8)"); g.addColorStop(0.95, "rgba(5,4,11,1)");
    c.fillStyle = g; c.fillRect(X - 1, Y, Wd + 2, alto + 1);
    // Los costados de la tierra, con su sombrita (que no se vea como un recorte).
    const sg = c.createLinearGradient(X, 0, X + 18 * d, 0);
    sg.addColorStop(0, "rgba(5,4,11,.55)"); sg.addColorStop(1, "rgba(5,4,11,0)");
    c.fillStyle = sg; c.fillRect(X, Y, 18 * d, alto);
    const sg2 = c.createLinearGradient(X + Wd, 0, X + Wd - 18 * d, 0);
    sg2.addColorStop(0, "rgba(5,4,11,.55)"); sg2.addColorStop(1, "rgba(5,4,11,0)");
    c.fillStyle = sg2; c.fillRect(X + Wd - 18 * d, Y, 18 * d, alto);
  }
}

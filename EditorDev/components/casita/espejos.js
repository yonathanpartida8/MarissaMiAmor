/**
 * (Fase 126) LOS ESPEJOS DE LA CASITA. En el cuarto en 3D, los mismos (`en3d`).
 *
 * Un espejo refleja a quien se le pone enfrente: su otro lado (si te ve de frente, en el espejo se ve su espalda; si lo ve
 * a él, su carita), del mismo lado en que está y tan lejos detrás del vidrio como está de él, con la misma perspectiva
 * del cuarto. Sirve igual para el monito clásico (con su mismo cuadro, su cara, su pelo y su luz) y para Muñeca, Muñeco y
 * Florecita (con su propio dibujo de espaldas). De noche, las ventanas con las cortinas abiertas lo reflejan clarito.
 *
 * El vidrio sale de los mapas PBR del mueble (las celdas de VIDRIO), así que sirve para cualquier espejo del catálogo. Sólo
 * trabaja cuando hay alguien enfrente: si no, no hay lienzo.
 */
import { M } from "./acabado.js";
import { mapasDeVista } from "./pbr.js";
import { PISO, inicioDe } from "./cuartos.js";
import { nivel } from "./graficos.js";

const FINO = 2;   // (el lienzo, al doble de los cuadritos del mueble: el reflejo es más chiquito que tú)
export class Espejos {
  constructor(j) { this.j = j; this.t = 0; this.mascaras = new WeakMap(); this.lit = new WeakMap(); }
  prender() { clearInterval(this.t); this.t = setInterval(() => { try { this._tic(); } catch (e) { /* un reflejo no tumba la casita */ } }, 70); }
  apagar() { clearInterval(this.t); this.t = 0; for (const r of this.j.objs?.values() || []) this._quitar(r); }
  _quitar(r) { if (r._esp) { r._esp.cv.remove(); r._esp = null; } }
  /** El vidrio de ese mueble (en sus cuadritos), o null si casi no tiene. */
  _mascara(mp) {
    let q = this.mascaras.get(mp);
    if (q !== undefined) return q;
    const cv = document.createElement("canvas"); cv.width = mp.W; cv.height = mp.H;
    const x = cv.getContext("2d"), im = x.createImageData(mp.W, mp.H); let n = 0;
    for (let i = 3; i < mp.b.length; i += 4) if (mp.b[i] === M.VIDRIO) { im.data[i] = 255; n++; }
    x.putImageData(im, 0, 0); q = n > 60 ? cv : null; this.mascaras.set(mp, q);
    return q;
  }
  _tic() {
    const j = this.j; if (!j.vivo || document.hidden || !j.objs || j.vista3d?.abierta) return;
    const on = nivel(j.gfx) >= 2 && !j.editando, noche = j.esNoche();
    for (const r of j.objs.values()) {
      const esp = /espejo|tocador/.test(r.d.k), ven = !esp && noche && r.d.rayo && !r.o.e?.cerrada;
      if (!esp && !ven) { if (r._esp) this._quitar(r); continue; }
      if (!on || r.o.c !== j.vistaCuarto || r.n.hidden || !r.v || !r._pv || r._pv.plano || (r.o.e?.dano | 0) >= 2 || r.n.classList.contains("otro-muro")) { this._quitar(r); continue; }
      this._uno(r, esp ? 0.92 : 0.26);
    }
  }
  /** Pinta el reflejo: cada quien al revés (como en un espejo), el vidrio encima y sólo donde hay vidrio. (ux, uy: cuánto
   *  mide un cuadrito; X0, Y0: dónde empieza, en las mismas medidas en que viene `quien`). */
  _componer(x, W, HH, ux, uy, X0, Y0, quien, vidrio) {
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = "source-over"; x.globalAlpha = 1; x.clearRect(0, 0, W, HH); x.imageSmoothingEnabled = false;
    for (const q of quien.sort((a, b) => b.z - a.z)) {   // (el que está más cerca del espejo, encima)
      // (El espejo se cuelga tantito inclinado hacia abajo: aunque te alejes, tu cabeza no se sale por arriba.)
      const D = q.D, y = Math.max(q.y, Y0 + HH * uy * 0.13 + 134 * q.k); x.setTransform(-q.k / ux, 0, 0, q.k / uy, (q.x - X0) / ux, (y - Y0) / uy);
      x.drawImage(D.im, D.sx, D.sy, D.sw, D.sh, D.x, D.y, D.w, D.h);
    }
    // El vidrio: un poquito más frío y con sus reflejos en diagonal.
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.globalCompositeOperation = "source-atop"; x.fillStyle = "rgba(176, 204, 226, .2)"; x.fillRect(0, 0, W, HH);
    x.fillStyle = "rgba(255, 255, 255, .13)"; for (let y = 0; y < HH; y += FINO) { const a = Math.round((W * 0.62 - y * 0.55) / FINO) * FINO; x.fillRect(a, y, 5 * FINO, FINO); x.fillRect(a + 8 * FINO, y, 2 * FINO, FINO); }
    x.globalCompositeOperation = "destination-in"; x.drawImage(vidrio, 0, 0, W, HH);
  }
  /**
   * En el cuarto en 3D (vista3d.js): encima del mueble recién dibujado (caja x, y, w, h de `ctx`, ya con su volteado).
   * `gente`: [{ m, x, y, z, psi }], dónde se ve su reflejo respecto al mueble y hacia dónde ve (desde la cámara).
   */
  en3d(ctx, r, v, img, x, y, w, h, volteado, gente) {
    const mp = mapasDeVista(v, img), vidrio = mp && this._mascara(mp); if (!vidrio) return;
    const quien = [];
    for (const g of gente) { const D = g.m._mun ? this.j.munecos?.cuadroEspejo(g.m, g.psi) : this.j.animador?.cuadroEspejo(g.m, g.psi); if (D) quien.push({ ...g, D, k: g.m.alto || 1 }); }
    if (!quien.length) return;
    const W = mp.W * FINO, HH = mp.H * FINO, cv = (this.lz3 ||= document.createElement("canvas")), sv = volteado ? -1 : 1; if (cv.width !== W || cv.height !== HH) { cv.width = W; cv.height = HH; }
    this._componer(cv.getContext("2d"), W, HH, (w / W) * sv, h / HH, x * sv, y, quien, vidrio);
    ctx.save(); ctx.imageSmoothingEnabled = false; ctx.globalAlpha = 0.92; ctx.drawImage(cv, x, y, w, h); ctx.restore();
  }
  _uno(r, alfa) {
    const j = this.j, d = r.d, arte = r.n.querySelector(":scope > .ca-obj-arte"), im = arte?.querySelector(":scope > img.ca-plana, :scope > img.ca-girado"), v = r._pv;
    if (!im?.complete || im.classList.contains("ca-girado")) return this._quitar(r);   // (girado no da a ti: no te refleja)
    const mp = mapasDeVista(v, im), vidrio = mp && this._mascara(mp); if (!vidrio) return this._quitar(r);
    // Quién está enfrente: su lugar detrás del vidrio (en el mundo, ya con la perspectiva).
    const pared = d.capa === "pared", base = pared ? PISO : r.o.y, quien = [], s = r.v.s, sv = r.o.f ? -1 : 1, mitad = (d.w / 2) * s;
    for (const m of [j.yo, j.suyo]) {
      if (!m || m.n.hidden || m.mueble || m._3d || (j.solo && m === j.suyo)) continue;
      const q = j.luz2d?._donde(m) || m; if (q.gx < inicioDe(r.o.c) || q.y < base || q.y > base + 260) continue;
      const a = j._vista(q.gx, base, base), b = j._vista(q.gx, q.y, q.y), k = Math.max(0.3, 2 * a.s - b.s), x = 2 * a.x - b.x, y = 2 * a.y - b.y;
      if (Math.abs(x - r.v.x) > mitad + 34 * k) continue;
      const D = m._mun ? j.munecos?.cuadroEspejo(m) : j.animador?.cuadroEspejo(m);
      if (D) quien.push({ m, D, x, y, k: k * (m.alto || 1), z: q.y });
    }
    if (!quien.length) return this._quitar(r);
    let E = r._esp;
    if (!E || !E.cv.isConnected) { this._quitar(r); const cv = document.createElement("canvas"); cv.className = "ca-espejo"; cv.setAttribute("aria-hidden", "true"); im.after(cv); E = r._esp = { cv, clave: "" }; const pb = arte.querySelector(":scope > .ca-pbr"); pb?.after(cv); }
    const clave = quien.map((q) => `${q.x.toFixed(1)},${q.y.toFixed(1)},${q.D.id}`).join("|") + "|" + r.v.x + "," + r.v.y + "," + alfa;
    if (clave === E.clave) return;
    E.clave = clave;
    const W = mp.W * FINO, HH = mp.H * FINO, fx = v.fx + v.fy > 0 ? v.fx : 4, fy = v.fx + v.fy > 0 ? v.fy : 4, cv = E.cv;
    if (cv.width !== W || cv.height !== HH) { cv.width = W; cv.height = HH; }
    Object.assign(cv.style, { width: v.w + "px", height: v.h + "px", left: -fx + "px", top: -fy + "px" });
    // Del mundo a sus cuadritos (con su perspectiva y, si está volteado, al revés).
    const ux = ((v.w / W) * s) * sv, uy = (v.h / HH) * s, X0 = r.v.x + (-fx - d.w / 2) * s * sv, Y0 = r.v.y + (-fy - d.h) * s, x = cv.getContext("2d");
    this._componer(x, W, HH, ux, uy, X0, Y0, quien, vidrio);
    cv.style.opacity = alfa;
  }
}

/**
 * (Fase 135) LOS ADORNOS DE ADENTRO. Muebles, tapetes, cuadros, lámparas y cositas dibujados cuadrito por cuadrito
 * (herramientas/adornos-pixel.py → px/adornos.png) y puestos en su lugar de verdad: el frente parado, la tapa acostada y su respaldo atrás,
 * así uno pasa por delante y por detrás. Cada cuarto es una sola malla. Sólo se ven en pixel art; en realista están los modelos de siempre.
 */
import { THREE, tela, malla, json, imagen, AL_SOLTAR } from "./base.js";
import { CUADRO as C, K } from "./siempre.js";
let hoja = null;
export function adornos() {
  return (hoja ||= (async () => {
    const [J, i] = await Promise.all([json("px/adornos.json"), imagen("px/adornos.png")]), t = new THREE.Texture(i); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.premultiplyAlpha = false; t.needsUpdate = true; t.onUpdate = () => { t.onUpdate = null; i.close?.(); };
    const mat = tela({ nombre: "adorno", mapa: t, alfa: 0.5, doble: true, hoja: true, sinFilo: true, sombra: false, vpre: "attribute vec4 sena; varying float vBr;", vmun: "vBr=sena.w; if(sena.z>.5&&uFijo.w<.5){ vec2 q=normalize(cameraPosition.xz-sena.xy+1e-4); float e=w.x-sena.x; w.x=sena.x+q.y*e; w.z=sena.y-q.x*e; }", fpre: "varying float vBr;", falb: "N=normalize(vec3(.1,.8,.6)); dentro=.5; emi=alb*smoothstep(.34,.8,dot(alb,vec3(.34)))*vBr*(.3+.45*uNoche);" });
    const som = tela({ nombre: "adorno-s", transparente: true, sinSombra: true, sombra: false, falb: "vec2 q=max(abs(vUv*2.-1.)-vec2(.55,.35),0.)/vec2(.45,.65); float e=length(q); alb=vec3(.02,.008,.04); a=e<.5?.42:e<1.?.2:0.; dentro=.5;" }); som.polygonOffset = true; som.polygonOffsetFactor = -1; som.polygonOffsetUnits = -2;
    return { J, t, mat, som };
  })().catch((e) => { hoja = null; throw e; }));
}
export function olvidaAdornos() { hoja?.then((h) => { h.t.dispose(); h.mat.dispose(); h.som.dispose(); }).catch(() => {}); hoja = null; }
AL_SOLTAR.add(olvidaAdornos);

/** Lo de un cuarto. c: la casa que devuelve `levanta` (con su `plano`: x a la derecha y z hacia la cámara, midiendo desde el centro). */
export class Adornos {
  constructor(m, c, H) { this.m = m; this.c = c; this.H = H; this.b = { P: [], T: [], S: [], I: [] }; this.s = { P: [], T: [], I: [] }; this.ocupa = []; this.recto = Math.abs(c.gr) < 0.01; this.orden = 0; this.norte = -c.D / 2 + 0.24; for (const q of c.norte) this.ocupa.push([q.x - q.w / 2 - (q.y > 0.3 ? 0.2 : 0.28), q.y - 0.3, q.x + q.w / 2 + (q.y > 0.3 ? 0.2 : 0.28), q.y + q.h + (q.y > 0.3 ? 0.18 : 0.3)]); }
  mide(k) { const a = this.H.J[k]; if (!a) throw new Error("sin adorno " + k); return a; }
  /** La esquina de abajo a la izquierda, acomodada a la cuadrícula de la pantalla. */
  _ancla(x, y, z) { const [X, Z] = this.c.plano(x, z), Y = this.c.piso + y; if (!this.recto) return [X, Y, Z]; return [Math.round(X / C) * C, Math.round((Y - Z * K) / C) * C + Z * K, Z]; }
  _cara(L, [u0, v0, u1, v1], sena) { const b = this.b, n = b.P.length / 3, [W, H] = this.H.J._; for (const p of L) b.P.push(...p); b.T.push(u0 / W, v1 / H, u1 / W, v1 / H, u1 / W, v0 / H, u0 / W, v0 / H); for (let i = 0; i < 4; i++) b.S.push(...sena); b.I.push(n, n + 1, n + 2, n, n + 2, n + 3); }
  _dir(x, z) { const c = Math.cos(this.c.gr), s = Math.sin(this.c.gr); return [x * c + z * s, -x * s + z * c]; }
  sombra(x, z, w, d) { const s = this.s, n = s.P.length / 3, y = this.c.piso + 0.014; for (const [a, b, u, v] of [[-1, 1, 0, 1], [1, 1, 1, 1], [1, -1, 1, 0], [-1, -1, 0, 0]]) { const [X, Z] = this.c.plano(x + (a * w) / 2, z + (b * d) / 2); s.P.push(X, y, Z); s.T.push(u, v); } s.I.push(n, n + 1, n + 2, n, n + 2, n + 3); return this; }
  /** Algo parado (planta, lámpara, florero…). y: en qué altura está (0: el piso). */
  parado(k, x, z, y = 0, { choca = 0, sombra = y < 0.02, luz = 1 } = {}) {
    const [sx, sy, w, h, lu] = this.mide(k), [X, Y, Z] = this._ancla(x - (w * C) / 2, y, z), a = w * C, b = h * C, [cx, cz] = this.c.plano(x, z), br = Array.isArray(lu) && lu.length === 3 ? 1 : 0; this._cara([[X, Y, Z], [X + a, Y, Z], [X + a, Y + b, Z], [X, Y + b, Z]], [sx, sy, sx + w, sy + h], [cx, cz, 1, br]); if (sombra) this.sombra(x, z, a * 0.95 + 0.1, Math.min(0.5, a * 0.6)); if (choca) this.m.F.redondo(cx, cz, choca, this.c.piso - 1, this.c.piso + b);
    if (br && luz) this.m.luz(cx, Y + b - lu[1] * C, cz + 0.12, { r: lu[2] * 1.35, f: 0.75 * luz, c: [1, 0.72, 0.42], noche: false, halo: 0.16, dentro: this.c }); return this;
  }
  /** En la pared del fondo (la que se ve). y: su orilla de abajo. */
  pared(k, x, y, { luz = 1, z = 0.02 } = {}) { const [sx, sy, w, h, lu] = this.mide(k), a = w * C, b = h * C, z0 = this.norte + z, [X, Y, Z] = this._ancla(x - a / 2, y, z0), [dx, dz] = this._dir(a, 0), br = Array.isArray(lu) && lu.length === 3; this._cara([[X, Y, Z], [X + dx, Y, Z + dz], [X + dx, Y + b, Z + dz], [X, Y + b, Z]], [sx, sy, sx + w, sy + h], [X, Z, 0, br ? 1 : 0]); this.ocupa.push([x - a / 2, y, x + a / 2, y + b]); if (br && luz) { const [lx, lz] = this.c.plano(x, z0 + 0.28); this.m.luz(lx, Y + b - lu[1] * C, lz, { r: lu[2] * 2, f: 0.62 * luz, c: [1, 0.74, 0.44], noche: false, halo: 0.14, dentro: this.c }); } return this; }
  /** Le busca un lugar libre en la pared, lo más cerca de x (sin tapar ventanas, muebles ni otros cuadros). */
  cuelga(k, x0 = 0, ys = [1.62, 1.9, 2.15], o) { const [, , w, h] = this.mide(k), a = (w * C) / 2 + 0.07, b = h * C, t = this.c.W / 2 - 0.34; for (const y of ys) { if (y + b > this.c.al - 0.28) continue; for (let d = 0; d < t * 2; d += 0.11) for (const s of d ? [1, -1] : [1]) { const x = x0 + d * s; if (Math.abs(x) + a > t) continue; if (!this.ocupa.some((q) => x + a > q[0] && x - a < q[2] && y + b + 0.05 > q[1] && y - 0.05 < q[3])) { this.pared(k, x, y, o); return x; } } } return null; }
  /** Acostado en el piso. */
  piso(k, x, z) { const [sx, sy, w, h] = this.mide(k), a = w * C, b = (h * C) / K, [X, , Z] = this._ancla(x - a / 2, 0, z + b / 2), y = this.c.piso + 0.006 + 0.001 * (this.orden++ % 4), [dx, dz] = this._dir(a, 0), [ex, ez] = this._dir(0, -b); this._cara([[X, y, Z], [X + dx, y, Z + dz], [X + dx + ex, y, Z + dz + ez], [X + ex, y, Z + ez]], [sx, sy, sx + w, sy + h], [X, Z, 0, 0]); return this; }
  /** Un mueble con bulto: z es su orilla de atrás. Devuelve lo que mide { w, h, d, x, z }. */
  mueble(k, x, z, { choca = true, y = 0 } = {}) {
    const [sx, sy, w, h, [tp, at]] = this.mide(k), a = w * C, hf = (h - tp - at) * C, d = (tp * C) / K, zf = z + d, [X, Y, Z] = this._ancla(x - a / 2, y, zf), [dx, dz] = this._dir(a, 0), [bx, bz] = this._dir(0, -d), q = (p, e) => [X + (p & 1 ? dx : 0) + (p & 2 ? bx : 0), Y + e, Z + (p & 1 ? dz : 0) + (p & 2 ? bz : 0)], n = [X, Z, 0, 0];
    this._cara([q(0, 0), q(1, 0), q(1, hf), q(0, hf)], [sx, sy + tp + at, sx + w, sy + h], n); this._cara([q(0, hf), q(1, hf), q(3, hf), q(2, hf)], [sx, sy + at, sx + w, sy + at + tp], n); if (at) this._cara([q(2, hf), q(3, hf), q(3, hf + at * C), q(2, hf + at * C)], [sx, sy, sx + w, sy + at], n);
    for (const [i, j, u] of [[2, 0, 1], [1, 3, w - 5]]) this._cara([q(i, 0), q(j, 0), q(j, hf), q(i, hf)], [sx + u, sy + tp + at + 4, sx + u + 4, sy + h - 6], n);
    this.sombra(x, zf + 0.06, a + 0.24, 0.5); if (z < this.norte + 0.6) this.ocupa.push([x - a / 2, 0, x + a / 2, hf + at * C + (d + z - zf) * 0]); if (choca) { const [cx, cz] = this.c.plano(x, z + d / 2); this.m.F.caja(cx, cz, this.c.gr, a * 0.97, d, this.c.piso - 1, this.c.piso + hf, { tapa: hf > 1.7 }); } return { w: a, h: hf, d, x, z, zf };
  }
  listo() {
    const g = new THREE.Group(), geo = (b) => { const o = new THREE.BufferGeometry(), n = b.P.length / 3, N = new Float32Array(n * 3); for (let i = 0; i < n; i++) N[i * 3 + 1] = 1; const bx = this.c.x, bz = this.c.z, by = this.c.piso, P = new Float32Array(n * 3); for (let i = 0; i < n; i++) { P[i * 3] = b.P[i * 3] - bx; P[i * 3 + 1] = b.P[i * 3 + 1] - by; P[i * 3 + 2] = b.P[i * 3 + 2] - bz; } o.setAttribute("position", new THREE.BufferAttribute(P, 3)); o.setAttribute("normal", new THREE.BufferAttribute(N, 3)); o.setAttribute("uv", new THREE.Float32BufferAttribute(b.T, 2)); if (b.S) o.setAttribute("sena", new THREE.Float32BufferAttribute(b.S, 4)); o.setIndex(b.I); o.computeBoundingSphere(); return o; };
    g.position.set(this.c.x, this.c.piso, this.c.z); if (this.b.I.length) g.add(malla(geo(this.b), this.H.mat, { sombra: false, recibe: false })); if (this.s.I.length) { const s = malla(geo(this.s), this.H.som, { sombra: false, recibe: false }); s.renderOrder = 1; g.add(s); } g.updateMatrixWorld(true); this.m.E.add(g); this.b = this.s = null; return g;
  }
}

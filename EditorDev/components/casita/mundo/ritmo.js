/**
 * (Fase 135) EL RITMO: que el mundo vaya parejo y no caliente el teléfono, sin quitar nada.
 *   · Las cuentas de posición sólo se hacen para lo que se ve (antes, 3300 cosas en cada cuadro; ahora, unas 300).
 *   · Los efectos se preparan desde antes y para el lienzo donde de verdad se usan: ya no se congela al entrar ni al llegar a otra región.
 *   · Lo que ya está en la tarjeta gráfica no se guarda dos veces.
 *   · La calidad se acomoda sola: si el aparato no alcanza, afloja en lo que menos se nota y lo recupera cuando puede.
 */
import { THREE, esPixel } from "./base.js";

/* ═══════════ Las posiciones, sólo de lo que se ve ═══════════ */
/** Como la de three, pero sin entrar a lo que está apagado. Lo apagado se pone al día al prenderse (_mz: 1 al día, 2 se saltó). */
export function posiciones(o, f = false) {
  if (!o.visible) { if (!o._mz) o.updateMatrixWorld(true); o._mz = 2; return; }
  if (o._mz === 2) f = true; o._mz = 1; if (o.matrixAutoUpdate) o.updateMatrix();
  if (o.matrixWorldNeedsUpdate || f) { if (o.parent) o.matrixWorld.multiplyMatrices(o.parent.matrixWorld, o.matrix); else o.matrixWorld.copy(o.matrix); o.matrixWorldNeedsUpdate = false; f = true; if (o.isSkinnedMesh) { if (o.bindMode === "attached") o.bindMatrixInverse.copy(o.matrixWorld).invert(); else o.bindMatrixInverse.copy(o.bindMatrix).invert(); } }
  const C = o.children; for (let i = 0, n = C.length; i < n; i++) posiciones(C[i], f);
}

/* ═══════════ Los efectos, listos desde antes ═══════════ */
const LADO = { [THREE.FrontSide]: THREE.BackSide, [THREE.BackSide]: THREE.FrontSide, [THREE.DoubleSide]: THREE.DoubleSide };
/** Prepara los efectos de `L` (cosas de la escena `E`) para el lienzo donde se van a dibujar. Uno por cada clase, no por cada cosa. */
export async function prepara(R, destino, L, cam, E) {
  const V = new Map(); for (const r of L) r.traverse((q) => { if (!q.material || !(q.isMesh || q.isPoints || q.isLine || q.isSprite)) return; for (const m of [].concat(q.material)) { const k = m.uuid + (q.isInstancedMesh ? "i" : "") + (q.instanceColor ? "c" : "") + (q.isSkinnedMesh ? "h" : "") + (q.receiveShadow ? "r" : ""); if (V.has(k)) continue; V.set(k, q); const s = q.castShadow && q.customDepthMaterial; if (s) { s.side = m.shadowSide ?? LADO[m.side]; if (!V.has("s" + s.uuid + k.slice(36))) V.set("s" + s.uuid + k.slice(36), Object.create(q, { material: { value: s } })); } } });
  if (!V.size) return 0; const H = [...V.values()], F = { traverse: (f) => H.forEach(f), traverseVisible() { /* las luces, las de la escena */ } }, antes = R.getRenderTarget(); let p;
  try { R.setRenderTarget(destino); p = R.compileAsync(F, cam, E); } catch (e) { return 0; } finally { R.setRenderTarget(antes); } await p; return V.size;
}

/** La luz de la antorcha. Está desde el principio: cuando llegaba con la cueva, cambiaba la cuenta de luces y había que rehacer los efectos de todo el mundo (un tirón enorme). */
export function luzAntorcha(nivel) { const l = new THREE.PointLight(0xffffff, 1, 26, 2), s = l.shadow; l.castShadow = true; s.mapSize.setScalar(nivel > 1 ? 768 : nivel > 0 ? 512 : 256); s.camera.near = 0.12; s.camera.far = 26; s.bias = -0.006; s.autoUpdate = false; l.position.y = -500; return l; }

/* ═══════════ La memoria ═══════════ */
function suelta() { this.array = null; }
/** Lo que ya no cambia se queda sólo en la tarjeta gráfica (se suelta de la memoria al subirlo). */
export function soloGPU(g) { if (!g.boundingSphere) g.computeBoundingSphere(); for (const k in g.attributes) { const a = g.attributes[k], d = a.isInterleavedBufferAttribute ? a.data : a; d.onUpload(suelta); } g.index?.onUpload(suelta); return g; }

/* ═══════════ La calidad que se acomoda sola ═══════════ */
const LLAVE = "mundo-ligero", num = (v) => Math.max(0, Math.min(3, v | 0));
export class Ritmo {
  /**
   * nivel: 0 completo · 1 la sombra se refresca menos y hay menos luces a la vez · 2 además, pasto más ralo y cuadritos un poco más grandes
   * al manejar · 3 además, 30 cuadros parejos (mejor parejo que a tirones).
   */
  constructor(m) { this.m = m; this.nivel = 0; try { this.nivel = num(localStorage.getItem(LLAVE)); } catch (e) { /* nada */ } this.tactil = !!globalThis.matchMedia?.("(pointer: coarse)")?.matches; this.hz = 60; this.P = []; this.ul = 0; this.ud = 0; this.su = this.nu = this.bien = this.mal = 0; this.espera = 9; this.toque = 0; this._on = () => { this.toque = performance.now(); }; for (const e of ["pointerdown", "pointermove", "keydown", "wheel"]) addEventListener(e, this._on, { passive: true }); this.pon(this.nivel, true); }
  pon(n, ya = false) { n = num(n); if (n === this.nivel && !ya) return; this.nivel = n; const m = this.m; m.ligero = n > 1; this.su = this.nu = this.bien = this.mal = 0; try { localStorage.setItem(LLAVE, n); } catch (e) { /* nada */ } if (!ya && m.sie?.man) m._mideFijo(); if (m.P) { m.P.ralo = n > 1; m.P.olvida?.(); } }
  /** ¿Toca dibujar en este latido de la pantalla? (A 120 Hz, uno sí y uno no: 60 parejos y la mitad de calor.) */
  toca(t) {
    const d = t - this.ul; this.ul = t; if (d > 2 && d < 60) { this.P.push(d); if (this.P.length > 40) { const q = this.P.slice().sort((a, b) => a - b), me = 1000 / q[12]; /* (la de la pantalla, no la que se alcanza: nunca menos de 60, y baja despacito) */ this.hz = Math.max(60, Math.round(Math.max(me, this.hz - 3))); this.P.length = 0; } }
    const m = this.m; let s = this.tactil || this.nivel ? Math.max(1, Math.floor(this.hz / 58)) : 1; const quieto = this.tactil && m.quieto > 25 && !m.sie?.man && !m.armas?.pelea?.() && performance.now() - this.toque > 20000; if (this.nivel > 2 || quieto) s = Math.max(s, Math.round(this.hz / 30)); this.cada = s; this.idle = quieto;
    if (s > 1 && t - this.ud < (s - 0.5) * (1000 / this.hz)) return false; this.ud = t; return true;
  }
  /** Con lo que tardó cada cuadro: si no alcanza dos ratos seguidos, afloja; si sobra un buen rato, vuelve a subir (cada vez con más calma). */
  mide(dt) {
    if (dt > 0.5 || this.m.p.fijo || this.idle) { this.su = this.nu = 0; return; } this.su += dt; if (++this.nu < 20 || this.su < 1.6) return; const ms = (this.su / this.nu) * 1000, meta = (1000 / this.hz) * (this.cada || 1); this.su = this.nu = 0; this.ms = ms;
    if (ms > Math.max(20.5, meta * 1.3)) { this.bien = 0; if (++this.mal >= 2 && this.nivel < 3) { if (this.subio && performance.now() - this.subio < 40000) this.espera = Math.min(200, this.espera * 2); this.pon(this.nivel + 1); } } else { this.mal = 0; if (ms < meta * 1.12 && this.nivel && ++this.bien > this.espera) { this.subio = performance.now(); this.pon(this.nivel - 1); } }
  }
  /** Cada cuántos cuadros se vuelven a dibujar las sombras. */
  get sombra() { const n = this.m.nivel; return (n > 1 ? 1 : n > 0 ? 2 : 3) + (this.nivel > 0 ? 1 : 0); }
  get luces() { return this.nivel > 1 ? 5 : this.nivel ? 6 : 99; }
  soltar() { for (const e of ["pointerdown", "pointermove", "keydown", "wheel"]) removeEventListener(e, this._on); }
}
export const destino = (m) => (esPixel() ? m.px.rt : null);

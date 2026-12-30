/**
 * (Fase 127) LO DE ENCIMA. Lo que está sobre la tapa de un mueble es parte del mueble cuando lo mueves: se va con él (antes
 * se quedaba flotando en donde estaba), se ladea tantito con el jalón (más lo alto y delgado) y al soltarlo se tambalea.
 * Y si quitas el mueble, lo de encima se cae al piso, en su lugar.
 */
import { FONDO, frenteDe } from "./cuartos.js";
import { oscilacion, mecer } from "./fisica.js";

const lim = (v, a, b) => Math.max(a, Math.min(b, v)), copia = (o) => JSON.parse(JSON.stringify(o));
const calma = () => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } };
/** Lo que hay encima de `r` (y lo de encima de eso). */
export function cargaDe(j, r, visto = new Set([r.o.id])) {
  if (r.d.tope == null && !r.d.topes) return [];
  const L = [];
  for (const q of j.objs.values()) {
    if (visto.has(q.o.id) || q.o.c !== r.o.c || Math.abs(q.gx - r.gx) > r.d.w / 2 || !j._esEncima(q) || j._encima(q.gx, q.o.y, q.o.id)?.r !== r) continue;
    visto.add(q.o.id); L.push(q, ...cargaDe(j, q, visto));
  }
  return L;
}
/** Cuánto pesa para tu mano: 1 lo chiquito, 3 un ropero (lo pesado casi no se ladea y se levanta menos). */
export const pesoDe = (d) => (d.pesado ? 3 : lim((d.w * d.h) / 7000, 1, 2.6));
/** Llevándolo con el dedo: lo de encima va en su lugar sobre la tapa. */
export function llevar(j, g, x, y, vx) {
  const r = g.obj; g.carga ||= cargaDe(j, r);
  for (const q of g.carga) {
    if (!q.n?.isConnected) continue;
    q.n.classList.add("cargado"); j._ponerObj(q, q.gx + x - r.gx, q.o.y + y - r.o.y, y);
    q.n.style.zIndex = 9002; q.n.style.setProperty("--incl", lim(-vx * 0.5 * lim(q.d.h / q.d.w, 0.4, 2.2), -9, 9).toFixed(1) + "deg");
  }
}
/** Se acabó el arrastre (guardado o no): cada quien a donde está guardado. */
export function soltarCarga(j, g) {
  for (const q of g.carga || []) { q.n?.classList.remove("cargado"); q.n?.style.removeProperty("--incl"); const v = j.objs.get(q.o.id); if (v) j._colocar(v); }
  g.carga = null;
}
/** El mueble ya quedó en su nuevo lugar: lo de encima se tambalea (y suena según de qué es). */
export function tambalea(j, ids, fuerza = 1) {
  let suena = 0;
  ids.forEach((id, i) => {
    const q = j.objs.get(id), arte = q?.n?.querySelector(":scope > .ca-obj-arte"); if (!arte) return;
    const alto = lim(q.d.h / q.d.w, 0.35, 2.4);
    if (!calma()) mecer(arte, oscilacion({ w: 15 / Math.sqrt(alto), z: 0.2, v0: (i % 2 ? -1 : 1) * 46 * alto * fuerza, pendulo: false, max: 1.4 }), [0.5, 1]);
    if (suena++ < 2) setTimeout(() => j.vivo && j.sonar(q.d.fragil ? "campanita" : "tok", { volumen: 0.16 * fuerza }), 60 + i * 70);
  });
}
/** Quitaron el mueble: lo de encima cae al piso, justo abajo. Regresa cómo estaba cada cosa (para «Deshacer»). */
export function cae(j, r, L) {
  const antes = L.map((q) => ({ o: "pon", obj: copia(q.o) }));
  for (const q of L) j.sync.op({ o: "pon", obj: { ...copia(q.o), y: Math.round(lim(r.o.y - 4 + (q.o.y % 7), FONDO + 8, frenteDe(r.o.c) - 8)) } });
  return { antes, luego() { for (const q of L) { const n = j.objs.get(q.o.id); if (n) j._caer(n, Math.max(0, n.o.y - antes.find((a) => a.obj.id === n.o.id).obj.y), 0); } } };
}

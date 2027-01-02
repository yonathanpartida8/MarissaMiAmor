/** (Fase 135) LOS POTREROS: el bebedero, el saladero, su tabla con el nombre y una cerca a medias en cada uno, para que se vea que ahí viven. */
import { POTREROS } from "./zonas.js";
import { sitio, dice, MADERA, Obra, M } from "./sitios.js";
import { azar } from "./trazo.js";

export async function armar(m) {
  const S = await sitio(m), { Y } = S; m.potreros = POTREROS.map((p) => ({ ...p, w: p.r * 2, d: p.r * 1.7, libre: true }));
  for (const p of POTREROS) {
    const o = new Obra(), az = (n) => azar(p.x, p.z, n);
    if (p.ag) {
      /* El bebedero de tablas con su agua, y una cubeta. */ const x = p.x + p.ag[0], z = p.z + p.ag[1], y = Y(x, z); o.en(x, y, z); o.caja(0, 0.04, 0, 2.1, 0.4, 0.86, M.tablones, { t: [0.72, 0.54, 0.4] }); o.caja(0, 0.44, 0, 1.9, 0.02, 0.68, M.color, { t: [0.2, 0.5, 0.64], sin: "" }); o.caja(0.3, 0.462, -0.1, 0.9, 0.004, 0.05, M.color, { t: [0.62, 0.86, 0.94], sin: "" }); o.caja(-0.5, 0.462, 0.14, 0.5, 0.004, 0.04, M.color, { t: [0.5, 0.78, 0.9], sin: "" }); for (const s of [-0.39, 0.39]) o.caja(0, 0.44, s, 2.1, 0.08, 0.08, M.tablones, { t: [0.86, 0.66, 0.48] }); for (const s of [-1.0, 1.0]) o.caja(s, 0.44, 0, 0.1, 0.08, 0.86, M.tablones, { t: [0.86, 0.66, 0.48] }); for (const s of [-0.8, 0.8]) o.caja(s, -0.15, 0, 0.14, 0.3, 0.86, M.tablones, { t: MADERA }); for (const s of [-1.0, 0, 1.0]) o.caja(s, 0.06, 0.435, 0.07, 0.44, 0.02, M.fierro, { t: [0.5, 0.5, 0.54], sin: "" }); o.fin(); m.F.caja(x, z, 0, 2.1, 0.75, y - 1, y + 0.56);
      S.cosa(x, z + 0.9, 1.4, "Remojarse las manos", (w) => { w.m.gesto("recoge"); w.nub.suelta("gota", x, y + 0.6, z, 12, { esp: 0.4, vy: 1.4 }); w.p.llena?.("higiene", 5); dice(w, "Está fresquita.", 3); });
      /* La sal para lamer, en su palo. */ const a = p.x - p.ag[0] * 0.8, b = p.z + p.ag[1] * 0.5, q = Y(a, b); o.tubo(a, q - 0.3, b, 0.07, 0.07, 0.85, M.tablones, { t: MADERA, n: 6 }); o.caja(a, q + 0.5, b, 0.3, 0.24, 0.24, M.color, { t: [0.92, 0.84, 0.82] }); m.F.redondo(a, b, 0.14);
    }
    S.mete(o, 120);
    /* Un tramo de cerca vieja al norte (queda atrás de ellos: no tapa), con un hueco. */
    if (p.k !== "cabra" && p.ag) { const z = p.z - p.r * 0.95, x0 = p.x - p.r, L = p.r * 2; S.cerca([[x0, z + 1.2], [x0 + L * 0.34, z]]); S.cerca([[x0 + L * (0.5 + 0.1 * az(3)), z], [x0 + L, z + 0.8]]); S.poste(x0 + L * 0.42, z + 0.3, [[p.nombre, 0]]); }
  }
  S.listo(); return { paso: S.paso, ver: S.ver, soltar() { m.potreros = null; } };
}

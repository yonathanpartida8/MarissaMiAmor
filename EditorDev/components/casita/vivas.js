/**
 * (Fase 126) LAS LUCES VIVAS: qué tipo de luz da cada cosa y cómo se mueve. Una vela y una chimenea tiemblan, la tele
 * cambia de color con lo que se ve en ella, el neón parpadea al prender, la rocola late con su música, la lámpara de
 * lava sube y baja. Lo usan la capa viva (graficos.js), el horno (horno.js) y el cuarto en 3D (vista3d.js).
 */
export function vidaLuz(d) {
  if (!d) return "";
  const k = d.k || "", al = d.al || "";
  if (d.vivoLuz) return d.vivoLuz;
  if (al === "fuego" || al === "fogata" || /vela|fogata|chimenea|candela|pastel_cumple|estufa_len|farolito$/.test(k)) return "fuego";
  if (al === "tele" || al === "consola" || al === "laptop" || /tele|compu|laptop|arcade/.test(k)) return "tele";
  if (al === "neon" || /neon/.test(k)) return "neon";
  if (al === "musica" || /rocola|bola_disco/.test(k)) return "musica";
  if (/pecera|acuario|medusa/.test(k)) return "agua";
  if (/lava$/.test(k)) return "lava";
  return "";
}
const PANTALLA = [[169, 216, 255], [208, 230, 255], [255, 214, 236], [176, 196, 255], [255, 240, 208], [190, 255, 232]];
const onda = (t) => Math.sin(t) * 0.5 + Math.sin(t * 2.31 + 1.7) * 0.3 + Math.sin(t * 5.13 + 0.4) * 0.2;
/** Cómo va esa luz en este momento: { i: cuánto (× su fuerza), k: su color (o null: el de siempre) }. `s`: segundos; `n`: un número suyo. */
export function latido(vivo, s, n = 0) {
  if (vivo === "fuego") return { i: 0.86 + 0.14 * onda(s * 7.3 + n * 9) + 0.05 * Math.sin(s * 23 + n), k: null };
  if (vivo === "tele") {
    const paso = Math.floor(s / 1.7 + n * 3), f = Math.min(1, ((s / 1.7 + n * 3) % 1) * 5), a = PANTALLA[(paso * 7 + 3) % 6], b = PANTALLA[((paso + 1) * 7 + 3) % 6];
    return { i: 0.88 + 0.12 * onda(s * 3.1 + n), k: a.map((v, q) => v + (b[q] - v) * f) };
  }
  if (vivo === "neon") return { i: 0.97 + 0.03 * Math.sin(s * 40), k: null };
  if (vivo === "musica") return { i: 0.72 + 0.28 * Math.pow(0.5 + 0.5 * Math.sin(s * 6.6 + n), 3), k: null };
  if (vivo === "agua") return { i: 0.86 + 0.14 * Math.sin(s * 1.3 + n * 2), k: null };
  if (vivo === "lava") return { i: 0.88 + 0.12 * Math.sin(s * 0.9 + n), k: null };
  return { i: 1, k: null };
}

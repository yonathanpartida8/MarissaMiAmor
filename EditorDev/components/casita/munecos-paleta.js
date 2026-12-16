/**
 * (Fase 109) LOS COLORES DEL MUÑECO Y LA MUÑECA: cada parte que se puede pintar (piel, pelo, ojitos, lo de arriba, lo
 * de abajo y los zapatitos) tiene seis tonos: los cinco de la rampa del monito dibujado (cuerpo.js: sombra honda,
 * sombra, base, luz y brillo, con sus sombras hacia el morado y sus luces cálidas) y su contorno (la sombra honda, más
 * oscura). El generador (herramientas/sprites-munecos.mjs) pinta el atlas con los tonos de los colores de siempre y el
 * juego cambia cada tono por el mismo tono de TU color: así el muñeco se ve con tu piel, tu pelo y tu ropa, con la
 * misma luz que el monito clásico.
 */
import { rampa } from "./cuerpo.js";

/** Las partes que se pintan, con la rampa que usan y el campo de la ropa de donde sale su color. */
export const PARTES_COLOR = [["piel", "piel", "piel"], ["pelo", "tela", "peloColor"], ["ojos", "tela", "ojosColor"], ["arriba", "tela", "arribaColor"], ["abajo", "tela", "abajoColor"], ["zapatos", "tela", "zapatos"]];

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (a) => "#" + a.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
const mezcla = (a, b, t) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v + (y[i] - v) * t)); };

/** Los seis tonos de una parte: [sombra honda, sombra, base, luz, brillo, contorno]. */
export function tonosDe(col, tipo) {
  const r = rampa(/^#[0-9a-f]{6}$/i.test(col || "") ? col.toLowerCase() : "#cccccc", tipo);
  return [...r, mezcla(r[0], tipo === "piel" ? "#3a1a20" : "#1e1424", 0.5)];
}

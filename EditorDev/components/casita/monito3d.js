/**
 * EL MONITO DE BULTO (Fase 66): el mismo monito pixel de siempre, pero en 3D (cubitos), para sentarse, acostarse,
 * bañarse o columpiarse en cualquier cosa y desde cualquier ángulo: si el sillón está de lado, se sienta de lado;
 * si la cama está girada, se acuesta a lo largo de la cama girada.
 *
 *   · El modelo sale del dibujo de monito.js (con su ropa, su peinado y su carita): la cabeza cruza su vista de frente
 *     con la de lado (un casco visual) y se pinta por fuera con la carita de frente, el perfil de lado y la nuca de
 *     espaldas; el cuerpo, los brazos y las piernas son bloquecitos con su grosor. Un cuadrito del dibujo = un cubito.
 *   · Tiene huesos (cadera, rodillas, hombros) y una pose los dobla: sentado (muslos al frente, canillas abajo),
 *     acostado de ladito (todo el cuerpo sobre la cama, las rodillas tantito dobladas), en la tina (sentado con los
 *     brazos en la orilla). Las transiciones (sentarse, pararse, acostarse) son cuadritos intermedios, como en pixel.
 *   · Se dibuja con la misma proyección que los muebles girados (girar.js) y ADENTRO del mueble: con lo hondo de cada
 *     pixel del mueble, lo que el mueble tiene más cerca (un descansabrazos, la orilla de la tina, la cobija) tapa al
 *     monito pixel por pixel, y lo que está atrás (el respaldo) queda atrás. Nada se atraviesa ni flota: el asiento
 *     y el colchón se miden del mueble.
 */
import { monitoSVG, entibia, ropaDe, PIELES, CARITAS, cssCarita, OCULTO_CARA } from "./monito.js";
import { rasterizar, ELEV_GIRO as E } from "./girar.js";
import { rampa } from "./cuerpo.js";
import { posar, rasterizarMalla, MAT } from "./malla.js";
import { mapasMonito } from "./pbr.js";
import { piezasDe, rasterizarPiezas, orillasDe } from "./utiles3d.js";
const CERO2 = [0, 0];

const CW = 25, R0 = -6, FILAS = 47, CEL = 3.52;   // (un cuadrito del monito mide 3.52 en el mundo: 100 → 88)
// (Fase 96) La cabeza va en la rejilla FINA (cuadritos de la mitad: con los ojitos, la boquita y el pelo detallados)
// y el monito entero se pinta al doble de resolución (el contorno, delgadito como en la casita).
const F = 2, CWF = CW * F, FILASF = FILAS * F;
const MODELOS = new Map(), CUADROS = new Map();
const OCULTO = ".ca-sombra,.ca-contacto,.ca-sienta,.ca-sienta-lado,.ca-mano-cosa,.ca-mano-larga,.ojo-f,.ojo-z,.ojo-c,.ojo-s,.ojo-g,.bo-a,.bo-o,.bo-b,.bo-t,.ca-cejas-e,.ca-cuchara," + OCULTO_CARA;
const CARAS = { normal: "", dormido: ".ojo-n{display:none!important}.ojo-z{display:inline!important}", feliz: ".ojo-n{display:none!important}.ojo-f{display:inline!important}.bo-n{display:none!important}.bo-a{display:inline!important}",
  // (Fase 73) Comiendo: la boquita abierta (para morder y masticar).
  come: ".bo-n{display:none!important}.bo-a{display:none!important}.bo-o{display:inline!important}",
  // (Fase 113) Las caritas de los gestos (para el animador de pixel): guiño, sorpresa, triste, enojado, besito, bostezo,
  // hablando y enamorado.
  guino: ".ojo-n{display:none!important}.ojo-g{display:inline!important}",
  sorpresa: ".ojo-n{display:none!important}.ojo-s{display:inline!important}.bo-n{display:none!important}.bo-o{display:inline!important}",
  triste: ".bo-n{display:none!important}.bo-t{display:inline!important}",
  enojado: ".bo-n{display:none!important}.bo-t{display:inline!important}.ca-cejas{display:none!important}.ca-cejas-e{display:inline!important}",
  besito: ".ojo-n{display:none!important}.ojo-z{display:inline!important}.bo-n{display:none!important}.bo-b{display:inline!important}",
  bostezo: ".ojo-n{display:none!important}.ojo-z{display:inline!important}.bo-n{display:none!important}.bo-o{display:inline!important}",
  habla: ".bo-n{display:none!important}.bo-a{display:inline!important}",
  enamorado: ".ojo-n{display:none!important}.ojo-c{display:inline!important}.bo-n{display:none!important}.bo-a{display:inline!important}" };
// (Fase 116) Las caritas nuevas (carita.js): cada una cambia ojos, cejas y boca (y el sonrojo o las lágrimas).
for (const c of CARITAS) if (c !== "normal") CARAS[c] = cssCarita(c);
/** (Fase 113) Las caritas de los gestos para un modelo ya hecho (de frente y de tres cuartos): se hacen aparte, cuando
 *  el animador de pixel las pide, para no tardar más en sentarse la primera vez. */
const EXTRA = CARITAS.filter((c) => !["normal", "dormido", "feliz", "come", "medio"].includes(c));
export function carasExtra(M, ropa, { calma = false } = {}) {
  if (M._extra) return M._extra;
  M._extra = (async () => {
    if (calma) for (const v of "fal") { await hueco(); entibia(ropa || {}, {}, v); } const svgF = monitoSVG(ropa || {});
    const L = await enFila(EXTRA.flatMap((c) => [() => celdasFinas(svgF, "frente", c), () => celdasFinas(svgF, "lado", c)]), calma);
    EXTRA.forEach((c, i) => { M.cabezas.frente[c] = L[i * 2]; M.cabezas.tres[c] = L[i * 2 + 1]; });
    return M;
  })();
  return M._extra;
}
/** (Fase 113) Uno por uno, cediendo el turno entre cada uno: hacer el modelo (o sus caritas) ya no congela la pantalla
 *  en un solo golpe (en un teléfono lento eran uno o dos segundos al cambiarse de ropa); sale igualito. */
const ceder = () => new Promise((r) => setTimeout(r, 0));
/** (Fase 135) Espera a que el teléfono tenga un huequito entre cuadro y cuadro (donde se puede saber; si no, al siguiente turno). */
export const hueco = () => new Promise((r) => (typeof requestIdleCallback === "function" ? requestIdleCallback(r, { timeout: 120 }) : setTimeout(r, 0)));
async function enFila(fns, calma = false) { const out = []; for (const f of fns) { out.push(await f()); await (calma ? hueco() : ceder()); } return out; }
const VISTAS = { frente: ".ca-lado-solo,.ca-atras-solo", lado: ".ca-frente-solo,.ca-atras-solo", atras: ".ca-lado-solo,.ca-frente-solo" };
const PARTES = {
  cabeza: "svg>:not(.ca-cabeza):not(.ca-pelo-tras)",
  cuerpo: "svg>.ca-cabeza,svg>.ca-pelo-tras,svg>.ca-bi,svg>.ca-bd,svg>.ca-pi,svg>.ca-pd",
  bi: "svg>:not(.ca-bi)", bd: "svg>:not(.ca-bd)", pi: "svg>:not(.ca-pi)", pd: "svg>:not(.ca-pd)",
};
const osc = (c, k = 0.42) => [c[0] * k, c[1] * k * 0.97, c[2] * k + (1 - k) * 40];
const TONOS_CONTORNO = [0.42, 0.58, 0.36];
// (Fase 107) La luz del monito dibujado (cuerpo.js): de arriba a la derecha y de frente (aquí, «de frente» es -z).
const LUZ2 = (() => { const v = [0.52, -0.5, -0.69], m = Math.hypot(...v); return v.map((x) => x / m); })();
const cerca = (a, b, t = 4) => Math.abs(a[0] - b[0]) <= t && Math.abs(a[1] - b[1]) <= t && Math.abs(a[2] - b[2]) <= t;

/** Los cuadritos de una parte del monito (sin su contorno): [fila][columna] → [r, g, b] o null. */
async function celdas(svg, vista, parte, cara = "normal", sinBorde = true, f = 1) {
  const css = `${OCULTO}{display:none!important}${VISTAS[vista]}{display:none!important}${PARTES[parte]}{display:none!important}${CARAS[cara] || ""}`;
  const s = svg.replace('viewBox="0 0 100 170"', 'viewBox="0 -32 100 202"').replace(/^(<svg[^>]*>)/, `$1<style>${css}</style>`);
  const CW = 25 * f, FILAS = 47 * f, u = 4 / f;
  const px = await rasterizar(s, 100, 202), col = new Array(FILAS * CW).fill(null);
  for (let r = 0; r < FILAS; r++) for (let c = 0; c < CW; c++) {
    const i = ((Math.floor(r * u + 10 + u / 2)) * 100 + Math.floor(c * u + u / 2)) * 4;
    if (px[i + 3] > 128) col[r * CW + c] = [px[i], px[i + 1], px[i + 2]];
  }
  // Fuera el contorno (cada orilla es el color de junto, mucho más oscuro): se vuelve a poner al final, ya girado.
  // (La cabeza se queda con el suyo: se dibuja tal cual, como en el dibujo de siempre.)
  if (!sinBorde) return col;
  const quita = [];
  for (let r = 0; r < FILAS; r++) for (let c = 0; c < CW; c++) {
    const k = r * CW + c, v = col[k];
    if (!v) continue;
    const vec = [[c + 1, r], [c - 1, r], [c, r + 1], [c, r - 1]].map(([cc, rr]) => (cc < 0 || rr < 0 || cc >= CW || rr >= FILAS ? null : col[rr * CW + cc]));
    if (!vec.some((x) => !x)) continue;
    // (Fase 98) El contorno ya no es de un solo tono (Fase 97: más clarito arriba/izquierda y más hondo abajo/derecha):
    // si no se reconocía, los costados de brazos y piernas salían del color del contorno (como tubos oscuros).
    if (vec.some((x) => x && TONOS_CONTORNO.some((t) => cerca(v, osc(x, t))))) quita.push(k);
  }
  for (const k of quita) col[k] = null;
  return col;
}

/** (Fase 96) Los cuadritos FINOS de la cabeza (con su contorno): [fila][columna] en la rejilla del doble. */
async function celdasFinas(svg, vista, cara = "normal") {
  const css = `${OCULTO}{display:none!important}${VISTAS[vista]}{display:none!important}${PARTES.cabeza}{display:none!important}${CARAS[cara] || ""}`;
  const s = svg.replace('viewBox="0 0 100 170"', 'viewBox="0 -32 100 202"').replace(/^(<svg[^>]*>)/, `$1<style>${css}</style>`);
  const px = await rasterizar(s, 100, 202), col = new Array(FILASF * CWF).fill(null);
  for (let r = 0; r < FILASF; r++) for (let c = 0; c < CWF; c++) {
    const y = r * 2 + 11, x = c * 2 + 1;
    if (y < 0 || y >= 202) continue;
    const i = (y * 100 + x) * 4;
    if (px[i + 3] > 128) col[r * CWF + c] = [px[i], px[i + 1], px[i + 2]];
  }
  return col;
}

/** El modelo de bulto de un monito con esa ropa (se hace una vez por ropa). */
/** (Fase 126) De qué tela es cada prenda (la escaneada que le toca), por su nombre. */
const telasDe = (R) => {
  const de = (n) => /mezclilla|jean|overol|pesquer|short|jogger/.test(n) ? "mezclilla" : /sueter|tejid|cardigan|gorro|bufanda|hoodie|sudadera|deportiv/.test(n) ? "tejido" : /cuero|motocicl|biker/.test(n) ? "cuero" : /traje|saco|blazer|formal|vestir|gala|chaleco|espiga|falda|vestido/.test(n) ? "espiga" : "lino";
  const t = Object.fromEntries(Object.entries(R).filter(([, v]) => typeof v === "string").map(([k, v]) => [k, v.toLowerCase()]));
  return { arriba: de([t.arriba, t.top, t.playera, t.torso, t.abrigo].join(" ")), abajo: de([t.abajo, t.pantalon, t.piernas, t.falda].join(" ")) };
};
export function modelo(ropa, { calma = false } = {}) {
  const clave = JSON.stringify(ropa || {});
  if (MODELOS.has(clave)) return MODELOS.get(clave);
  const p = (async () => {
    // (Fase 105) El cuerpo, de la rejilla fina sin las rampas del dibujo (aquí la luz la pone el volumen de verdad).
    if (calma) for (const op of [{}, { plano: true }]) for (const v of "fal") { await hueco(); entibia(ropa || {}, op, v); } if (calma) await hueco();
    const svgF = monitoSVG(ropa || {}); if (calma) await hueco(); const svgP = monitoSVG(ropa || {}, { plano: true }), R = { ...ropaDe(""), ...(ropa || {}) };
    // (Fase 67) La cabeza ya no es de cubitos: son los dibujos pixel de la cabeza (de frente, de tres cuartos y de
    // espaldas, con su carita y su peinado tal cual), y se escoge el que toca según hacia dónde ve el monito.
    let [hF, hFz, hFf, hL, hLz, hLf, hA, cu, bi, bd, pi, pd, hFc, hLc, hFm, hLm, cuA] = await enFila([
      () => celdasFinas(svgF, "frente", "normal"), () => celdasFinas(svgF, "frente", "dormido"), () => celdasFinas(svgF, "frente", "feliz"),
      () => celdasFinas(svgF, "lado", "normal"), () => celdasFinas(svgF, "lado", "dormido"), () => celdasFinas(svgF, "lado", "feliz"),
      () => celdasFinas(svgF, "atras", "normal"),
      () => celdas(svgP, "frente", "cuerpo", "normal", true, F), () => celdas(svgP, "frente", "bi", "normal", true, F), () => celdas(svgP, "frente", "bd", "normal", true, F), () => celdas(svgP, "frente", "pi", "normal", true, F), () => celdas(svgP, "frente", "pd", "normal", true, F),
      () => celdasFinas(svgF, "frente", "come"), () => celdasFinas(svgF, "lado", "come"),
      () => celdasFinas(svgF, "frente", "medio"), () => celdasFinas(svgF, "lado", "medio"),
      () => celdas(svgP, "atras", "cuerpo", "normal", true, F),
    ], calma);
    const en = (L, c, r) => (c < 0 || r < 0 || c >= CW || r >= FILAS ? null : L[r * CW + c]);
    const enF = (L, c, r) => (c < 0 || r < 0 || c >= CWF || r >= FILASF ? null : L[r * CWF + c]);
    // De tres cuartos por detrás: la nuca de espaldas, con la orilla del cachete y la orejita del lado que se asoma.
    const pielH = /^#[0-9a-f]{6}$/i.test(R.piel || "") ? R.piel : PIELES[2], pp = [1, 3, 5].map((i) => parseInt(pielH.slice(i, i + 2), 16));
    const esPiel = (c) => !!c && Math.abs(c[0] - pp[0]) + Math.abs(c[1] - pp[1]) + Math.abs(c[2] - pp[2]) < 90;
    const a34 = hA.slice();
    for (let r = 12 * F; r <= 20 * F + 1; r++) {
      for (let c = 16 * F; c <= 19 * F + 1; c++) { const f = enF(hF, c, r); if (f && (esPiel(f) || !enF(hA, c, r))) a34[r * CWF + c] = f; }
      for (let c = 4 * F; c <= 7 * F + 1; c++) { const a = enF(hA, c, r); if (esPiel(a)) a34[r * CWF + c] = enF(hA, c + F, r) && !esPiel(enF(hA, c + F, r)) ? enF(hA, c + F, r) : enF(hA, c + 2 * F, r) || a; }
    }
    const cabezas = { frente: { normal: hF, dormido: hFz, feliz: hFf, come: hFc, medio: hFm }, tres: { normal: hL, dormido: hLz, feliz: hLf, come: hLc, medio: hLm }, espalda34: { normal: a34 }, espalda: { normal: hA } };
    const vox = [];   // { x, y, z, s (lo que mide: medio cuadrito), h (hueso), c: [frente, atrás, izq, der, arriba, abajo] }
    const zc = 5, zt = zc;
    /* (Fase 105) EL CUERPO REDONDO: cada parte en la rejilla fina (cubitos de medio cuadrito) y, en cada renglón, su corte
       es un óvalo (el ancho que tiene en el dibujo × su grosor): brazos y piernas son cilindros, el torso un óvalo con
       hombros y cintura. Cada cubito toma el color de su pixel del dibujo (las rayas, el cierre, las agujetas siguen
       ahí, también de lado). */
    const S2 = 1 / F, WF = CW * F, HF = FILAS * F;
    const enP = (L, c, r) => (c < 0 || r < 0 || c >= WF || r >= HF ? null : L[r * WF + c]);
    const bloque = (L, h, z0, z1, extra = null) => {
      const zf0 = z0 * F, zf1 = z1 * F + F - 1, czf = (zf0 + zf1 + 1) / 2, rzf = (zf1 - zf0 + 1) / 2;
      // El tramo de cada renglón en cada columna (para saber qué hay junto, arriba y abajo).
      const tramo = new Array(HF);
      for (let r = 0; r < HF; r++) { const t = []; let a = -1; for (let c = 0; c <= WF; c++) { const hay = c < WF && enP(L, c, r); if (hay && a < 0) a = c; else if (!hay && a >= 0) { t.push([a, c - 1]); a = -1; } } tramo[r] = t; }
      const dentro = (c, r, z) => {
        if (r < 0 || r >= HF) return false;
        if (extra && extra(c, r, z)) return true;
        if (z < zf0 || z > zf1) return false;
        const t = tramo[r].find(([a, b]) => c >= a && c <= b);
        if (!t) return false;
        const cx = (t[0] + t[1] + 1) / 2, rx = (t[1] - t[0] + 1) / 2;
        if (rx <= 1.5) return Math.abs(z + 0.5 - czf) <= Math.max(1, rzf - 1) + 0.01;
        return ((c + 0.5 - cx) / rx) ** 2 + ((z + 0.5 - czf) / rzf) ** 2 <= 1.08;
      };
      // (Fase 107) La mitad de lo ancho del renglón en esa columna (para la normal suave).
      const medioEn = (c, r) => { if (r < 0 || r >= HF) return null; const t = tramo[r].find(([a, b]) => c >= a && c <= b); return t ? [(t[0] + t[1] + 1) / 2, (t[1] - t[0] + 1) / 2] : null; };
      for (let r = 0; r < HF; r++) for (let c = 0; c < WF; c++) {
        const v = enP(L, c, r);
        if (!v) continue;
        const at = v.map((q) => q * 0.9);
        const m0 = medioEn(c, r), ma = medioEn(c, r - 2) || medioEn(c, r - 1), mb = medioEn(c, r + 2) || medioEn(c, r + 1);
        for (let z = zf0 - 3; z <= zf1; z++) {
          if (!dentro(c, r, z)) continue;
          const ex = [!dentro(c, r, z - 1), !dentro(c, r, z + 1), !dentro(c - 1, r, z), !dentro(c + 1, r, z), !dentro(c, r - 1, z), !dentro(c, r + 1, z)];
          if (!ex.some(Boolean)) continue;
          const y = r * S2;
          // (Fase 107) La normal SUAVE del cubito (como en el dibujo): de su óvalo (de lado a lado y de frente a atrás),
          // de cómo se angosta o se ensancha la parte y de las puntas (arriba mira al techo, abajo al piso). Con ella
          // se ilumina el cubito entero, así las caras en escalón no salen a rayas.
          let nx = m0 ? (c + 0.5 - m0[0]) / Math.max(1, m0[1]) : 0, nz = (z + 0.5 - czf) / rzf, ny = m0 && ma && mb ? -(mb[1] - ma[1]) * 0.22 : 0;
          if (ex[4]) ny -= 0.55; else if (ex[5]) ny += 0.45;
          const nl = Math.hypot(nx, ny, nz) || 1;
          vox.push({ x: c * S2, y, z: z * S2, s: S2, h: typeof h === "function" ? h(y) : h, c: [ex[0] && v, ex[1] && at, ex[2] && v, ex[3] && v, ex[4] && v, ex[5] && v], n: [nx / nl, ny / nl, nz / nl], b: v });
        }
      }
    };
    // (Fase 106) El brazo del dibujo cae un poquito hacia afuera (se ve la cintura): de bulto se endereza (cada renglón
    // centrado bajo el hombro), así las poses lo mueven desde el hombro como siempre y no sale ancho como una tabla.
    const enderezar = (L) => {
      const n = new Array(L.length).fill(null), centro = (r) => { let a = -1, b = -1; for (let c = 0; c < WF; c++) if (L[r * WF + c]) { if (a < 0) a = c; b = c; } return a < 0 ? null : (a + b) / 2; };
      let c0 = null;
      for (let r = 0; r < HF; r++) { const cr = centro(r); if (cr == null) continue; if (c0 == null) { let s = 0, k = 0; for (let rr = r; rr < Math.min(HF, r + 8); rr++) { const x = centro(rr); if (x != null) { s += x; k++; } } c0 = s / k; } const d = Math.round(c0 - cr); for (let c = 0; c < WF; c++) { const v = L[r * WF + c]; if (v && c + d >= 0 && c + d < WF) n[r * WF + c + d] = v; } }
      return n;
    };
    bi = enderezar(bi); bd = enderezar(bd);
    const filasDe = (L) => { let a = HF, b = -1; for (let r = 0; r < HF; r++) for (let c = 0; c < WF; c++) if (L[r * WF + c]) { a = Math.min(a, r); b = Math.max(b, r); } return [a * S2, b * S2]; };
    const [pa, pbF] = filasDe(pi.map((v, i) => v || pd[i])), pb = Math.floor(pbF), [ba, bb] = filasDe(bi.map((v, i) => v || bd[i]));
    const cadera = pa - 0.5, rodilla = pa + Math.round((pb - pa) * 0.48) - 0.5, hombro = ba + 0.5;
    // (Fase 98) El codo: a la mitad del brazo (de ahí para abajo es el antebrazo, que se dobla aparte).
    // (Fase 106) El codo, donde está en el dibujo (el brazo es más largo: la mano llega más abajo).
    const codoF = ba + 6, codo = codoF;
    bloque(cu, "t", zt - 2, zt + 2); await ceder();
    bloque(bi, (y) => (y < codoF ? "bi" : "ai"), zt - 1, zt);
    bloque(bd, (y) => (y < codoF ? "bd" : "ad"), zt - 1, zt); await ceder();
    // Las piernas: el zapato con su puntita al frente (más larga que la pierna, hacia los dedos).
    const punta = (L) => (c, r, z) => z >= (zt - 1) * F - 3 && z < (zt - 1) * F && r * S2 >= pb - 1.5 && !!enP(L, c, r);
    bloque(pi, (y) => (y < rodilla ? "mi" : "ci"), zt - 1, zt + 1, punta(pi)); await ceder();
    bloque(pd, (y) => (y < rodilla ? "md" : "cd"), zt - 1, zt + 1, punta(pd)); await ceder();
    const [cuello] = filasDe(cu);
    // (Lo ancho del cuerpo desde el centro: acostado de ladito, eso queda para arriba y para abajo.)
    let medio = 0; for (const v of vox) if (v.h !== "t" || v.y > cadera - 14) medio = Math.max(medio, Math.abs(v.x + v.s / 2 - 12.5));
    const hx = (h) => { let y0 = 1e9, sx = 0, n = 0; for (const v of vox) if (v.h === h && v.y < y0) y0 = v.y; for (const v of vox) if (v.h === h && v.y <= y0 + 1) { sx += v.x + v.s / 2; n++; } return n ? sx / n : h === "bi" ? 6.5 : 18.5; };
    // (Fase 107) Las rampas del dibujo (cinco tonos por color, las mismas de cuerpo.js): así el monito de bulto tiene
    // exactamente la paleta y las sombras del monito dibujado (antes la piel se quemaba a casi blanco).
    const RAMP = new Map(), hexDe = (c) => "#" + c.map((q) => Math.round(q).toString(16).padStart(2, "0")).join("");
    for (const v of vox) {
      if (!v.b) continue;
      const k = v.b.join(",");
      if (!RAMP.has(k)) { const piel = Math.abs(v.b[0] - pp[0]) + Math.abs(v.b[1] - pp[1]) + Math.abs(v.b[2] - pp[2]) < 24; RAMP.set(k, rampa(hexDe(v.b), piel ? "piel" : "tela").map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)))); }
      v.r = RAMP.get(k);
      v.piel = esPiel(v.b) ? 1 : 0;
    }
    // (Fase 125) La ropa por atrás (su propio dibujo: sin el cierre ni los botones de enfrente), para la malla.
    const espaldaPx = new Map();
    for (let r = 0; r < HF; r++) for (let c = 0; c < WF; c++) {
      const b = cuA[r * WF + c];
      if (!b) continue;
      const k = b.join(",");
      if (!RAMP.has(k)) RAMP.set(k, rampa(hexDe(b), esPiel(b) ? "piel" : "tela").map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))));
      espaldaPx.set(r * 64 + c, { b, r: RAMP.get(k), h: "t", y: r * S2, s: S2, piel: esPiel(b) ? 1 : 0 });
    }
    return { vox, espaldaPx, cabezas, telas: telasDe(R), cuello, cadera, rodilla, hombro, codo, hxI: hx("bi"), hxD: hx("bd"), pie: pb + 0.5, zc: zt, centro: (FILAS - 1) / 2 + 2, medio, ante: Math.max(4.5, Math.floor(bb) - 1.5 - codo), pielRGB: pp, version: 107 };
  })();
  MODELOS.set(clave, p);
  if (MODELOS.size > 12) MODELOS.delete(MODELOS.keys().next().value);
  return p;
}

/* ── Las poses: cuánto se dobla cada hueso (grados) ── */
/* (Fase 98) Con codo (`codo`: cuánto se dobla el antebrazo) y `junta` (los brazos hacia adentro, hacia el regazo):
   sentado ya no queda tieso con los brazos colgando, sino con las manitas en las piernas; en la tina, recargado hacia
   atrás y relajado; en el columpio, agarrado de las cuerdas; acostado, acurrucadito con las manos al pecho. */
export const POSES = {
  parado: { muslo: 0, rodilla: 0, brazo: 0, codo: 0, junta: 0, tronco: 0, rodar: 0 },
  agachado: { muslo: 50, rodilla: 58, brazo: 16, codo: 30, junta: 5, tronco: -12, rodar: 0 },
  sentado: { muslo: 88, rodilla: 86, brazo: 16, codo: 40, junta: 13, tronco: 5, rodar: 0 },
  tina: { muslo: 84, rodilla: 6, brazo: 10, codo: 30, junta: 0, tronco: 22, rodar: 0 },
  columpio: { muslo: 84, rodilla: 72, brazo: 30, codo: 116, junta: 0, tronco: 2, rodar: 0 },
  medio: { muslo: 60, rodilla: 50, brazo: 20, codo: 40, junta: 6, tronco: 20, rodar: -45 },
  acostado: { muslo: 30, rodilla: 46, brazo: 28, codo: 66, junta: 8, tronco: 0, rodar: -90 },
};
/* (Fase 103) Lo de cada lado aparte (si no viene, es igual que lo de los dos): la pierna derecha del dibujo (musloD,
   rodillaD), cada brazo (brazoI/brazoD, codoI/codoD, juntaI/juntaD). Y huesos nuevos: `abre` (las rodillas hacia
   afuera), `cruza` y `alzaD` (la pierna derecha encima de la otra), `ladeo` (el cuerpo hacia un lado, + = a la derecha
   del dibujo). */
const DE_LADO = { musloD: "muslo", rodillaD: "rodilla", brazoI: "brazo", codoI: "codo", juntaI: "junta", juntaD: "junta" };
const valor = (p, k) => p[k] ?? (DE_LADO[k] ? p[DE_LADO[k]] ?? 0 : 0);
const mezclaPose = (a, b, t) => Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map((k) => { const x = valor(a, k), y = valor(b, k); return [k, x + (y - x) * t]; }));
export { mezclaPose };

const rad = (g) => (g * Math.PI) / 180;
/** Gira (y, z) alrededor de (jy, jz): positivo = de «abajo» hacia «al frente». */
const doblar = (p, jy, jz, g) => { if (!g) return; const c = Math.cos(rad(g)), s = Math.sin(rad(g)), dy = p[1] - jy, dz = p[2] - jz; p[1] = jy + dy * c + dz * s; p[2] = jz - dy * s + dz * c; };

/**
 * Dibuja el monito en una pose, adentro de un mueble (o solo).
 *   o.g: lo girado del mueble (grados) · o.yaw: hacia dónde ve el monito en el mueble (0 = al frente del mueble)
 *   o.ancla: [x, y, z] del ancla en el mueble (en el mundo: x desde el centro del dibujo, y desde arriba, z desde la
 *   mitad de lo hondo; z positivo = hacia atrás) · o.ancla3d: "cadera" o "centro" · o.cel: tamaño de un cuadrito
 *   o.vg: la vista del mueble (girar.js) para que lo de enfrente lo tape · o.cara: "normal" o "dormido"
 *   Devuelve { url, x, y, w, h }: dónde va la imagen en el cuadro de la vista del mueble (en el mundo).
 */
/** (Fase 73) Dónde está el hombro derecho (de lado a lado): el centro de lo de arriba de su brazo. */
function hombroX(M) {
  let y0 = 1e9, sx = 0, n = 0;
  for (const v of M.vox) if (v.h === "bd" && v.y < y0) y0 = v.y;
  for (const v of M.vox) if (v.h === "bd" && v.y <= y0 + 1) { sx += v.x; n++; }
  return n ? sx / n + 0.5 : 8;
}
/** (Fase 98) La mitad de lo ancho de la cabeza (en cuadritos del monito). */
function mitadCabeza(M) {
  if (M._mitadCab != null) return M._mitadCab;
  const L = M.cabezas.frente.normal;
  let a = 1e9, b = -1;
  for (let r = 0; r < FILASF; r++) for (let c = 0; c < CWF; c++) if (L[r * CWF + c]) { if (c < a) a = c; if (c > b) b = c; }
  return (M._mitadCab = b < 0 ? M.medio : (b - a + 1) / 2 / F);
}
/** (Fase 115) Hasta qué renglón de la cabeza es pelo de arriba (donde empieza la frente en medio): ahí acaba lo que se
 *  mueve con inercia. Se calcula una vez por cabeza. */
const FILA_FRENTE = new WeakMap();
function filaFrente(M, cab) {
  if (FILA_FRENTE.has(cab)) return FILA_FRENTE.get(cab);
  const pp = M.pielRGB, esPiel = (c) => !!c && !!pp && Math.abs(c[0] - pp[0]) + Math.abs(c[1] - pp[1]) + Math.abs(c[2] - pp[2]) < 70;
  let r0 = 0, primera = -1;
  for (let f = 0; f < FILASF && !r0; f++) for (let c = Math.floor(CWF * 0.35); c < CWF * 0.65; c++) { const v = cab[f * CWF + c]; if (v && primera < 0) primera = f; if (esPiel(v)) { r0 = f; break; } }
  const R = r0 > primera + 2 ? Math.round(primera + (r0 - primera) * 0.8) : Math.round(FILASF * 0.25);
  FILA_FRENTE.set(cab, R);
  return R;
}
/** (Fase 114) La sombrita que el pelo (el fleco) echa sobre la cara: el primer pixel de piel de cada columna, debajo
 *  del pelo, un tono más hondo (hacia el morado frío). Se hace una vez por cabeza. */
const SOMBRA_PELO = new WeakMap();
function conSombraDePelo(M, cab) {
  const pp = M.pielRGB;
  if (!pp || !cab) return cab;
  let r = SOMBRA_PELO.get(cab);
  if (r) return r;
  const esPiel = (c) => !!c && Math.abs(c[0] - pp[0]) + Math.abs(c[1] - pp[1]) + Math.abs(c[2] - pp[2]) < 70;
  r = cab.slice();
  for (let c = 0; c < CWF; c++) {
    for (let f = 1; f < FILASF; f++) {
      const v = cab[f * CWF + c], arriba = cab[(f - 1) * CWF + c];
      if (!v) continue;
      if (esPiel(v)) { if (arriba && !esPiel(arriba)) r[f * CWF + c] = [v[0] * 0.84 + 0.16 * 70, v[1] * 0.8 + 0.2 * 34, v[2] * 0.84 + 0.16 * 96]; break; }
    }
  }
  SOMBRA_PELO.set(cab, r);
  return r;
}
/** (Fase 127: aparte, para que los brazos se puedan calcular antes de pintar) Los huesos en una pose: `xr(p, hueso)` mueve
 *  un punto del cuerpo (en cuadritos, en reposo) a donde queda. */
export function huesosEn(M, pose) {
  const hy = M.cadera, hz = M.zc, ky = M.rodilla, sh = M.hombro, tob = M.pie - 1.6;
  return (p, h) => {
    // (Fase 125) Dos huesos más para la malla: la pelvis (gira con el paso, sin inclinarse con el torso) y el torso (igual
    // que «t», pero su respiración va aparte, en la malla).
    const soloTorso = h === "torso";
    if (soloTorso) h = "t";
    if (h === "pelvis") {
      if (pose.pelvis) { const c = Math.cos(rad(pose.pelvis)), s2 = Math.sin(rad(pose.pelvis)), dx = p[0] - 12.5, dz = p[2] - hz; p[0] = 12.5 + dx * c - dz * s2; p[2] = hz + dx * s2 + dz * c; }
      if (pose.voltea) { const c = Math.cos(rad(pose.voltea)), s2 = Math.sin(rad(pose.voltea)), dx = p[0] - 12, dz = p[2] - hz; p[0] = 12 + dx * c - dz * s2; p[2] = hz + dx * s2 + dz * c; }   // (Fase 128: acostado, se gira sobre su espalda)
    if (pose.rodar) { const c = Math.cos(rad(pose.rodar)), s = Math.sin(rad(pose.rodar)), dx = p[0] - 12, dy = p[1] - M.centro; p[0] = 12 + dx * c - dy * s; p[1] = M.centro + dx * s + dy * c; }
      return;
    }
    // Los huesos (en cuadritos del monito): rodilla, cadera, hombro; luego el cuerpo se inclina sobre la cadera.
    const pierna = h[0] === "m" || h[0] === "c", pD = pierna && h[1] === "d";
    // (Fase 115) El TOBILLO: el pie (lo de la suela para abajo del tobillo) gira aparte de la canilla: así puede quedar
    // plano en el piso mientras la canilla se inclina, despegar el talón al impulsarse y subir la punta al pisar.
    // + = la punta hacia abajo.
    if ((h === "ci" || h === "cd") && p[1] > tob) { const ta = pD ? pose.tobilloD ?? pose.tobillo : pose.tobilloI ?? pose.tobillo; if (ta) doblar(p, tob, hz, -ta); }
    if (h === "ci" || h === "cd") doblar(p, ky, hz, -(pD ? pose.rodillaD ?? pose.rodilla : pose.rodilla));
    // (Fase 80) Caminando: cada pierna va a su lado (una adelante y otra atrás) y los brazos al revés de las piernas.
    const z = pose.zancada || 0;
    if (pierna) {
      doblar(p, hy, hz, (pD ? pose.musloD ?? pose.muslo : pose.muslo) + (h[1] === "i" ? z : -z));
      // (Fase 103) Las rodillas hacia afuera (abre) o la derecha cruzada encima de la otra (cruza + alzaD): la pierna
      // gira sobre su cadera, de lado a lado.
      const a = (pD ? 1 : -1) * ((pD ? pose.abreD : pose.abreI) ?? pose.abre ?? 0) - (pD ? pose.cruza || 0 : 0);   // (Fase 134: o cada una lo suyo, para ir montado en la moto)
      if (a) { const cx = pD ? 14.5 : 10.5, c = Math.cos(rad(a)), s2 = Math.sin(rad(a)), dx = p[0] - cx, dz = p[2] - hz; p[0] = cx + dx * c - dz * s2; p[2] = hz + dx * s2 + dz * c; }
      if (pD && pose.alzaD) p[1] -= pose.alzaD;
      // (Fase 115) La PELVIS gira (vista desde arriba) con cada paso: la cadera de la pierna que va adelante se adelanta.
      // + = el lado izquierdo del dibujo hacia adelante.
      if (pose.pelvis) { const c = Math.cos(rad(pose.pelvis)), s2 = Math.sin(rad(pose.pelvis)), dx = p[0] - 12.5, dz = p[2] - hz; p[0] = 12.5 + dx * c - dz * s2; p[2] = hz + dx * s2 + dz * c; }
    }
    const izq = h === "bi" || h === "ai", der = h === "bd" || h === "ad";
    // (Fase 98) Primero el codo (el antebrazo se dobla hacia el frente). El derecho, mientras come (cuando lo lleva a la
    // boca de lado), va derechito como antes; si no, con el mismo codo.
    if (h === "ai") doblar(p, M.codo ?? sh, hz, pose.codoI ?? pose.codo ?? 0);
    if (h === "ad") doblar(p, M.codo ?? sh, hz, pose.codoD ?? (pose.brazoDz ? 0 : pose.codo || 0));
    // (Fase 73) El brazo derecho se puede mover aparte (para comer: baja al plato y sube a la boca).
    if (izq) doblar(p, sh, hz, (pose.brazoI ?? pose.brazo) - z * 0.7);
    if (der) {
      doblar(p, sh, hz, (pose.brazoD ?? pose.brazo) + z * 0.7);
      // (Fase 73) …y girar de lado (hacia la cara): así de frente se ve que la mano sube a la boca.
      if (pose.brazoDz) {
        const hx = M._hx ?? (M._hx = hombroX(M)), a = rad(pose.brazoDz * (hx < 12.5 ? -1 : 1)), c = Math.cos(a), s = Math.sin(a), dx = p[0] - hx, dy = p[1] - sh;
        p[0] = hx + dx * c - dy * s; p[1] = sh + dx * s + dy * c;
      }
    }
    // (Fase 98) Los brazos hacia adentro (hacia el regazo), cada uno desde su hombro.
    const jn = izq ? pose.juntaI ?? pose.junta : pose.juntaD ?? pose.junta;
    if ((izq || der) && jn && !(der && pose.brazoDz)) {
      const hx = izq ? M.hxI ?? 6.5 : M.hxD ?? 18.5, a = rad(jn * (izq ? -1 : 1)), c = Math.cos(a), s = Math.sin(a), dx = p[0] - hx, dy = p[1] - sh;
      p[0] = hx + dx * c - dy * s; p[1] = sh + dx * s + dy * c;
    }
    // (Fase 114) Respirar: el pecho sale tantito y los hombros (con los brazos, el cuello y la cabeza) suben; la cadera y
    // las piernas se quedan (no sube y baja todo el cuerpo).
    if (pose.respira && !soloTorso && (h === "t" || izq || der)) {
      const w = izq || der ? 1 : Math.max(0, Math.min(1, (hy - 1 - p[1]) / Math.max(1, hy - 1 - sh)));
      p[1] -= pose.respira * 0.5 * w;
      if (h === "t") p[2] -= pose.respira * 0.4 * Math.sin(Math.PI * w);
    }
    // (Fase 115) El torso gira al revés que la pelvis (los hombros contra las caderas) y se recorre tantito sobre la
    // pierna que carga el peso (las piernas se quedan donde pisan).
    if (pose.torsion && (h === "t" || izq || der)) { const c = Math.cos(rad(pose.torsion)), s2 = Math.sin(rad(pose.torsion)), dx = p[0] - 12.5, dz = p[2] - hz; p[0] = 12.5 + dx * c - dz * s2; p[2] = hz + dx * s2 + dz * c; }
    if (pose.ladoX && (h === "t" || izq || der)) p[0] += pose.ladoX * Math.max(0, Math.min(1, (hy + 0.5 - p[1]) / 3));
    if (h === "t" || izq || der) doblar(p, hy, hz, pose.tronco);
    // (Fase 103) Ladearse (recargarse en un descansabrazos): el cuerpo, los brazos y la cabeza, sobre la cadera.
    if (pose.ladeo && (h === "t" || izq || der)) { const c = Math.cos(rad(pose.ladeo)), s2 = Math.sin(rad(pose.ladeo)), dx = p[0] - 12.5, dy = p[1] - hy; p[0] = 12.5 + dx * c - dy * s2; p[1] = hy + dx * s2 + dy * c; }
    // Acostarse de ladito: rueda sobre su centro (la cabeza hacia la izquierda con -90).
    if (pose.voltea) { const c = Math.cos(rad(pose.voltea)), s2 = Math.sin(rad(pose.voltea)), dx = p[0] - 12, dz = p[2] - hz; p[0] = 12 + dx * c - dz * s2; p[2] = hz + dx * s2 + dz * c; }   // (Fase 128: acostado, se gira sobre su espalda)
    if (pose.rodar) { const c = Math.cos(rad(pose.rodar)), s = Math.sin(rad(pose.rodar)), dx = p[0] - 12, dy = p[1] - M.centro; p[0] = 12 + dx * c - dy * s; p[1] = M.centro + dx * s + dy * c; }
  };
}
export function pintar(M, pose, o) {
  const clave = [o.clave, o.gb ? "pbr" : "", Object.keys(pose).sort().map((k) => k + (+pose[k] || 0).toFixed(1)).join(","), pose.util || "", o.g, o.yaw, o.ancla.map((v) => v.toFixed(1)).join(","), o.ancla3d, o.cel.toFixed(2), o.cara, o.vg?.g ?? "-", o.vg ? o.vg.OW + "x" + o.vg.OH : "", o.tapas ? o.tapas.map((t) => t.v).join("_") : "", o.sombra ? 1 : 0].join("|");
  if (CUADROS.has(clave)) { const r = CUADROS.get(clave); if (!r.url && !o.sinUrl) r.url = r.cv.toDataURL(); return r; }
  const cel = o.cel, co = Math.cos(rad(o.g)), si = Math.sin(rad(o.g)), cy = Math.cos(rad(o.yaw || 0)), sy = Math.sin(rad(o.yaw || 0));
  const ax = 12, ay = o.ancla3d === "centro" ? M.centro : M.cadera, az = M.zc;
  const xr = huesosEn(M, pose);
  // Del monito al mueble (mundo) y a la pantalla (la misma proyección de girar.js).
  const local = (p) => {
    const x = (p[0] - ax) * cel, y = (p[1] - ay) * cel, z = (p[2] - az) * cel;
    return [x * cy - z * sy + o.ancla[0], y + o.ancla[1], x * sy + z * cy + o.ancla[2]];
  };
  const proyectar = (x, y, z) => { const X = x * co - z * si, Z = x * si + z * co; return [X, y - Z * E, Z]; };
  const alMundo = (p) => { const [x, y, z] = local(p); return proyectar(x, y, z); };
  // Las caras de cada cubito: normal y dos ejes sobre la cara.
  const CARA = [[[0, 0, -1], [1, 0, 0], [0, 1, 0]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]], [[0, 1, 0], [1, 0, 0], [0, 0, 1]]];
  const L = [0.42, -0.78, -0.46], pts = [], cp = cel / F;
  // (Fase 96) Al doble de resolución: 3 × 3 muestras por cara (así ninguna cara inclinada deja huequitos).
  const MUESTRAS = [], MUESTRAS2 = [];
  for (const a of [1 / 6, 0.5, 5 / 6]) for (const b of [1 / 6, 0.5, 5 / 6]) MUESTRAS.push([a, b]);
  // (Fase 105) Los cubitos de medio cuadrito: con 2 × 2 muestras basta.
  for (const a of [0.25, 0.75]) for (const b of [0.25, 0.75]) MUESTRAS2.push([a, b]);
  let X0 = 1e9, Y0 = 1e9, X1 = -1e9, Y1 = -1e9;
  // (Fase 103) La sombrita de contacto: donde la cadera, los muslos o los pies tocan (o casi) el cojín o el piso, ese
  // pedacito del mueble se oscurece tantito (así se ve que se apoya, no que flota encima).
  const sombras = [], sop = o.sombra && o.sop;
  // (Fase 114) También las manos (cuando se apoyan en el cojín), y más fuerte y ancha mientras más hundido (el sentón).
  const manoY = (M.codo ?? 27) + (M.ante ?? 4.5) * 0.55, hunde = pose.hunde ?? 0.4;
  if (sop) for (const v of M.vox) {
    if (!(v.h === "t" ? v.y >= M.cadera - 2 : v.h[0] === "m" || v.h[0] === "c" || ((v.h === "ai" || v.h === "ad") && v.y >= manoY))) continue;
    const sv = v.s || 1, c = [v.x + sv / 2, v.y + sv / 2, v.z + sv / 2]; xr(c, v.h);
    const [x, y, z] = local(c), s0 = sop(x, z), gap = s0 - y;
    if (gap > 1.4 * cel || gap < -0.9 * cel) continue;
    const [X, Y, Z] = proyectar(x, s0, z);
    sombras.push(X, Y, Z, Math.min(1, 1 - Math.max(0, gap) / (1.4 * cel)) * (0.8 + 0.45 * hunde));
    if (X - cel < X0) X0 = X - cel; if (X + cel > X1) X1 = X + cel; if (Y - cel < Y0) Y0 = Y - cel; if (Y + cel > Y1) Y1 = Y + cel;
  }
  // (Fase 114) La espalda (y los brazos) contra el respaldo: su sombrita en el respaldo, alrededor de los hombros.
  const res = o.sombra && o.res;
  if (res) for (const v of M.vox) {
    if (!((v.h === "t" && v.y < M.cadera - 2) || v.h === "bi" || v.h === "bd")) continue;
    const sv = v.s || 1, c = [v.x + sv / 2, v.y + sv / 2, v.z + sv / 2]; xr(c, v.h);
    const [x, y, z] = local(c), zr = res(x, y);
    if (zr == null) continue;
    const gap = zr - z;
    if (gap > 1.3 * cel || gap < -1.2 * cel) continue;
    const [X, Y, Z] = proyectar(x, y, zr);
    sombras.push(X, Y, Z, Math.min(1, 1 - Math.max(0, gap) / (1.3 * cel)) * 0.8);
    if (X - cel < X0) X0 = X - cel; if (X + cel > X1) X1 = X + cel; if (Y - cel < Y0) Y0 = Y - cel; if (Y + cel > Y1) Y1 = Y + cel;
  }
  // (Fase 114) LOS PLIEGUES de la ropa (y de la piel) donde se dobla: en la rodilla y el codo una arruga más honda en el
  // doblez y otra más suave junto (más honda mientras más doblado), el pliegue del regazo (muslo con cadera) sentado y
  // la cintura que se apachurra. Salen del ángulo de cada articulación: cambian con el movimiento, no al azar.
  const rodI = pose.rodilla || 0, rodD = pose.rodillaD ?? rodI, musI = pose.muslo || 0, musD = pose.musloD ?? musI;
  const codI = pose.codoI ?? pose.codo ?? 0, codD = pose.codoD ?? pose.codo ?? 0, yCodo = M.codo ?? 27, sentado = musI > 45 || musD > 45;
  const pliegue = (v) => {
    const h = v.h, y = v.y + (v.s || 1) / 2;
    if (h === "mi" || h === "md" || h === "ci" || h === "cd") {
      const k = h[1] === "d" ? rodD : rodI, dy = y - M.rodilla;
      if (k > 30 && dy > -0.55 && dy < 0.45) return k > 75 ? 2 : 1;
      if (k > 60 && dy > -1.7 && dy < -1.1) return 1;
      if (h[0] === "m" && (h[1] === "d" ? musD : musI) > 45 && y - M.cadera < 0.8) return 1;
      return 0;
    }
    if (h === "t") { const dy = M.cadera - y; return sentado && dy > 0.4 && dy < 1.1 ? 1 : 0; }
    if (h === "bi" || h === "bd" || h === "ai" || h === "ad") {
      const c = h === "bi" || h === "ai" ? codI : codD, dy = y - yCodo;
      if (c > 40 && dy > -0.45 && dy < 0.45) return c > 85 ? 2 : 1;
      if (c > 70 && dy > -1.4 && dy < -0.9) return 1;
    }
    return 0;
  };
  // (Fase 125) El cuerpo es una MALLA con huesos (malla.js); los cubitos quedan de respaldo.
  const malla = o.cubos ? null : posar(M, pose, xr, { cel, ax, ay, az, cy, sy, co, si, E, ancla: o.ancla });
  // (Fase 127) Lo que trae en las manos, de bulto (utiles3d.js).
  const piezas = pose.util ? piezasDe(M, pose, xr) : null;
  if (piezas) { const q = orillasDe(piezas, alMundo); X0 = Math.min(X0, q.X0 - cel); X1 = Math.max(X1, q.X1 + cel); Y0 = Math.min(Y0, q.Y0 - cel); Y1 = Math.max(Y1, q.Y1 + cel); }
  if (malla) { X0 = Math.min(X0, malla.X0); X1 = Math.max(X1, malla.X1); Y0 = Math.min(Y0, malla.Y0); Y1 = Math.max(Y1, malla.Y1); }
  else for (const v of M.vox) {
    const cols = v.c, sv = v.s || 1, MU = sv < 1 ? MUESTRAS2 : MUESTRAS;
    // (Fase 107) La luz del dibujo: la normal suave del cubito, ya girada con la pose, contra la luz de arriba a la
    // derecha de la pantalla (la misma del monito dibujado), y su tono de la rampa.
    let suave = null;
    if (v.n && v.r) {
      const a0 = [v.x + sv / 2, v.y + sv / 2, v.z + sv / 2], a1 = [a0[0] + v.n[0], a0[1] + v.n[1], a0[2] + v.n[2]];
      xr(a0, v.h); xr(a1, v.h);
      const u0 = alMundo(a0), u1 = alMundo(a1), nx = u1[0] - u0[0], ny = u1[1] - u0[1] + (u1[2] - u0[2]) * E, nz = u1[2] - u0[2], nl = Math.hypot(nx, ny, nz) || 1;
      const I = ((nx * LUZ2[0] + ny * LUZ2[1] + nz * LUZ2[2]) / nl + 0.6) / 1.6;
      suave = v.r[Math.max(0, (I < 0.4 ? 0 : I < 0.61 ? 1 : I < 0.85 ? 2 : I < 0.95 ? 3 : 4) - pliegue(v))];
    }
    for (let f = 0; f < 6; f++) {
      const col = cols[f];
      if (!col) continue;
      const [n, t1, t2] = CARA[f];
      // La normal ya girada (para saber si se ve y su luz).
      const c0b = [v.x + sv / 2, v.y + sv / 2, v.z + sv / 2], c0 = [...c0b], c1 = [c0[0] + n[0], c0[1] + n[1], c0[2] + n[2]];
      xr(c0, v.h); xr(c1, v.h);
      const w0 = alMundo(c0), w1 = alMundo(c1), nx = w1[0] - w0[0], ny = w1[1] - w0[1] + (w1[2] - w0[2]) * E, nz = w1[2] - w0[2], nl = Math.hypot(nx, ny, nz) || 1;
      if (-E * ny - nz <= 0.02 * nl) continue;
      const luz = Math.max(0, (nx * L[0] + ny * L[1] + nz * L[2]) / nl), k = Math.max(0.7, Math.min(1.14, 1 + 0.62 * (luz - 0.46)));
      // (Fase 105) La sombra con color: hacia el morado frío; la luz, hacia lo cálido (no sólo más oscuro o más claro).
      // (Fase 107) Si el cubito trae su luz suave (con la rampa del dibujo), ésa manda.
      const cr = suave ? suave[0] : k < 1 ? col[0] * k + (1 - k) * 34 : col[0] * k + (k - 1) * 40, cg = suave ? suave[1] : k < 1 ? col[1] * k + (1 - k) * 10 : col[1] * k + (k - 1) * 24, cb = suave ? suave[2] : k < 1 ? col[2] * k + (1 - k) * 70 : col[2] * k;
      for (const [a, b] of MU) {
        const p = [0, 1, 2].map((q) => c0b[q] + n[q] * sv * 0.5 + (a - 0.5) * t1[q] * sv + (b - 0.5) * t2[q] * sv);
        xr(p, v.h);
        const [X, Y, Z] = alMundo(p);
        pts.push(X, Y, Z, cr, cg, cb);
        if (X < X0) X0 = X; if (X > X1) X1 = X; if (Y < Y0) Y0 = Y; if (Y > Y1) Y1 = Y;
      }
    }
  }
  // (Fase 67) La cabeza: el dibujo pixel que toca según hacia dónde ve (8 direcciones, las de la izquierda en espejo),
  // con su carita (normal, ojitos cerrados o feliz), pegada al cuello y girada si está acostado.
  // (Fase 113) La cabeza puede voltear un poquito aparte del cuerpo (mirar a un lado): `cabezaGiro` grados.
  // (Fase 128) Acostado y visto desde otro lado, la coronilla apunta a otra parte: a la derecha si se ve por detrás; hacia
  // el fondo (se ve su carita de perfil, desde los pies) o hacia ti (se ve su pelo, desde la cabecera).
  const acoR = Math.round((pose.rodar || 0) / 90) * 90, acoX = Math.round(Math.sin(rad(acoR))), gt = (o.g || 0) + (o.yaw || 0), coX = Math.round(acoX * Math.cos(rad(gt))), coZ = acoX && !coX ? Math.sign(acoX * Math.sin(rad(gt))) : 0;
  const phi = ((((o.g || 0) + (o.yaw || 0) + (pose.cabezaGiro || 0) + (pose.voltea || 0) + (coZ < 0 ? (gt % 360 > 180 ? -48 : 48) : 0)) % 360) + 360) % 360;
  const [vista, espejo] = phi <= 22.5 || phi > 337.5 ? ["frente", false] : phi <= 112.5 ? ["tres", false] : phi <= 157.5 ? ["espalda34", false] : phi <= 202.5 ? ["espalda", false] : phi <= 247.5 ? ["espalda34", true] : ["tres", true];
  const caras = M.cabezas[vista], cab = conSombraDePelo(M, caras[o.cara] || caras.normal);
  const n0 = [12.5, M.cuello, M.zc + 0.5]; xr(n0, "t");
  // (Fase 113) `cabezaX` (en cuadritos): la cabeza se queda tantito atrás o se adelanta (lo que sigue al cuerpo).
  const [Xn0, Yn1, Zn0] = alMundo(n0), Zn = Zn0 + coZ * 10.4 * cel, Xn = Xn0 + (pose.cabezaX || 0) * cel, rs = coX, rc = coX || coZ ? 0 + !!coZ : Math.round(Math.cos(rad(acoR)));
  // (Fase 98) Acostado de ladito, la cabeza (más ancha que el cuerpo) descansa SOBRE la almohada: su orilla de abajo va
  // con la del cuerpo. Antes quedaba centrada y la mitad se hundía en la almohada (sólo se veía el pelo).
  const alza = rs ? Math.max(0, mitadCabeza(M) - M.medio) * cel : coZ ? Math.max(0, mitadCabeza(M) - M.medio) * cel - 10.4 * cel * (1 - E * coZ) : 0;
  const Yn0 = Yn1 - alza, Yn = Yn0 + (pose.cabezaY || 0) * cel;
  const celdasCab = [];
  // (Fase 125) Lo redondo de la cabeza (su normal): del centro hacia las orillas, girada si está acostado.
  const cy0 = -10.4, redondo = (dc, dr) => { let a = dc / 13.6, b = (dr - cy0) / 13; if (b > 0) b *= 0.1; /* (la carita no se oscurece hacia la barbilla) */ const l = Math.hypot(a, b); if (l > 0.94) { a *= 0.94 / l; b *= 0.94 / l; } return [a * rc - b * rs, a * rs + b * rc]; };
  // (Fase 115) El PELO con inercia: lo de arriba del pelo (las puntas) se queda tantito atrás del movimiento: hacia
  // atrás al avanzar (peloX, en pixeles finos de la pantalla) y arriba o abajo al subir y bajar el cuerpo (peloY).
  // Las puntas se mueven más que lo de junto a la frente; nunca se separa de la cabeza.
  const pX = rs ? 0 : pose.peloX || 0, pY = rs ? 0 : pose.peloY || 0, Rp = (pX || pY) ? filaFrente(M, cab) : 0;
  // (Fase 126) La MELENA: lo que cuelga del pelo (de los cachetes para abajo) se mece aparte, más mientras más abajo.
  const mX = rs ? 0 : pose.melena || 0, pcM = M.pielRGB, noPiel = (q) => !!q && !(pcM && Math.abs(q[0] - pcM[0]) + Math.abs(q[1] - pcM[1]) + Math.abs(q[2] - pcM[2]) < 110);
  for (let r = 0; r < FILASF; r++) for (let c = 0; c < CWF; c++) {
    const col = cab[r * CWF + c];
    if (!col) continue;
    const dc = (espejo ? -1 : 1) * ((c + 0.5) / F - 12.5), dr = (r + 0.5) / F - M.cuello;
    let X = Xn + (dc * rc - dr * rs) * cel, Y = Yn + (dc * rs + dr * rc) * cel;
    const [rnx, rny] = o.gb ? redondo(dc, dr) : CERO2;
    if (Rp && r < Rp) {
      const w = 1 - r / Rp;
      X += Math.round(pX * w * 1.6) * cp;
      const dy = Math.round(pY * Math.min(1, w * 1.8));
      if (dy < 0) celdasCab.push(X, Y, col, rnx, rny);   // (sube: se estira, no deja hueco)
      Y += dy * cp;
    }
    if (mX && dr > -5 && noPiel(col)) {
      const dx = Math.round(mX * Math.min(1, (dr + 5) / 7));
      if (dx) {
        // (Junto a la piel se queda también donde estaba: no deja hueco.)
        const iz = cab[r * CWF + c - 1], de = cab[r * CWF + c + 1]; if ((iz && !noPiel(iz)) || (de && !noPiel(de))) celdasCab.push(X, Y, col, rnx, rny);
        X += dx * cp;
      }
    }
    celdasCab.push(X, Y, col, rnx, rny);
    if (X - cel < X0) X0 = X - cel; if (X + cel > X1) X1 = X + cel; if (Y - cel < Y0) Y0 = Y - cel; if (Y + cel > Y1) Y1 = Y + cel;
  }
  // La imagen, en cuadritos finos (la mitad de un cuadrito del monito).
  const OX = Math.floor(X0 / cel) * cel - cel, OY = Math.floor(Y0 / cel) * cel - cel, W = Math.ceil((X1 - OX) / cp) + 2, H = Math.ceil((Y1 - OY) / cp) + 2;
  const zb = new Float32Array(W * H).fill(1e9), out = new Uint8ClampedArray(W * H * 4), vg = o.vg;
  // ¿Lo tapa el mueble aquí? (lo hondo del mueble en ese punto, en el mundo)
  // (Fase 128) Y lo que se mueve encima (la cobija de la cama), con su propia hondura.
  const tapas = o.tapas, tapa = (X, Y, Z) => {
    if (tapas) for (const t of tapas) { if (Y > t.yMax) return true; const i = Math.floor((X - t.x) / t.p), j = Math.floor((Y - t.y) / t.p); if (i >= 0 && j >= 0 && i < t.W && j < t.H && t.zb[j * t.W + i] < Z - (t.margen ?? 1)) return true; }
    if (!vg?.zb) return false;
    const i = Math.floor(X / 4 - vg.x0) + 1, j = Math.floor(Y / 4 - vg.y0) + 1;
    if (i < 0 || j < 0 || i >= vg.OW || j >= vg.OH) return false;
    const zm = vg.zb[j * vg.OW + i];
    return zm < 1e8 && zm * 4 < Z - 2.5;
  };
  for (let q = 0; q < pts.length; q += 6) {
    const X = pts[q], Y = pts[q + 1], Z = pts[q + 2], i = Math.floor((X - OX) / cp), j = Math.floor((Y - OY) / cp), k = j * W + i;
    if (i < 0 || j < 0 || i >= W || j >= H || Z >= zb[k]) continue;
    zb[k] = Z;
    if (tapa(X, Y, Z)) { out[k * 4 + 3] = 1; continue; }   // (tapado: no se pinta, pero ya no se ve lo de atrás)
    out[k * 4] = pts[q + 3]; out[k * 4 + 1] = pts[q + 4]; out[k * 4 + 2] = pts[q + 5]; out[k * 4 + 3] = 255;
  }
  // (Fase 125) El mapa del monito para la luz PBR (sólo si se pide): su normal, su material y su hondura, cuadrito por
  // cuadrito.
  const G = o.gb ? { nor: new Int8Array(W * H * 3), mat: new Uint8Array(W * H), uv: new Int16Array(W * H * 2), tela: new Uint8Array(W * H) } : null;
  // (Fase 127) Qué hay en cada cuadrito: 1 lo que trae en la mano, 2 su brazo (para lo que pasa por delante de la cara).
  const QUE = new Uint8Array(W * H);
  if (malla) rasterizarMalla(malla.g, OX, OY, cp, W, H, zb, (k, Z, nx, ny, nz, vx, yr, atras, ur, parte) => {
    const X = OX + ((k % W) + 0.5) * cp, Y = OY + (Math.floor(k / W) + 0.5) * cp;
    if (tapa(X, Y, Z)) { out[k * 4 + 3] = 1; return; }
    const v = atras || vx, I = (nx * LUZ2[0] + ny * LUZ2[1] + nz * LUZ2[2] + 0.6) / 1.6, pl = pliegue({ h: vx.h, y: yr, s: 0 });
    const c = v.r ? v.r[Math.max(0, (I < 0.4 ? 0 : I < 0.61 ? 1 : I < 0.85 ? 2 : I < 0.95 ? 3 : 4) - pl)] : v.b;
    out[k * 4] = c[0]; out[k * 4 + 1] = c[1]; out[k * 4 + 2] = c[2]; out[k * 4 + 3] = 255;
    QUE[k] = parte[0] === "b" ? 2 : 0;
    if (G) {
      G.nor[k * 3] = nx * 127; G.nor[k * 3 + 1] = ny * 127; G.nor[k * 3 + 2] = nz * 127;
      G.mat[k] = v.piel ? MAT.piel : (vx.h === "ci" || vx.h === "cd") && yr > M.pie - 2.6 ? MAT.zapato : MAT.tela;
      // (Fase 126) El lugar de ese cuadrito EN LA PRENDA: así el tejido escaneado se mueve con ella.
      G.uv[k * 2] = ur * 3; G.uv[k * 2 + 1] = yr * 3; G.tela[k] = parte === "t" || parte[0] === "b" ? 1 : 2;
    }
  }, { codoI: codI, codoD: codD, rodI, rodD });
  if (piezas) rasterizarPiezas(piezas, { aP: alMundo, aN: ([x, y, z]) => { const a = x * cy - z * sy, b = x * sy + z * cy; return [a * co - b * si, y, a * si + b * co]; } }, OX, OY, cp, W, H, zb, LUZ2, (k, Z, n, c, m) => {
    if (tapa(OX + ((k % W) + 0.5) * cp, OY + (Math.floor(k / W) + 0.5) * cp, Z)) { out[k * 4 + 3] = 1; return; }
    out[k * 4] = c[0]; out[k * 4 + 1] = c[1]; out[k * 4 + 2] = c[2]; out[k * 4 + 3] = 255; QUE[k] = 1;
    if (G) { G.nor[k * 3] = n[0] * 127; G.nor[k * 3 + 1] = n[1] * 127; G.nor[k * 3 + 2] = n[2] * 127; G.mat[k] = m; G.tela[k] = 0; }
  });
  for (let k = 0; k < W * H; k++) if (out[k * 4 + 3] === 1) out[k * 4 + 3] = 0;
  // Huequitos de un cuadrito (por lo doblado): se rellenan con el de junto.
  for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) {
    const k = j * W + i;
    if (out[k * 4 + 3] || zb[k] < 1e8) continue;
    const vec = [k - 1, k + 1, k - W, k + W].filter((q) => out[q * 4 + 3] === 255);
    if (vec.length >= 3) { const q = vec[0]; out[k * 4] = out[q * 4]; out[k * 4 + 1] = out[q * 4 + 1]; out[k * 4 + 2] = out[q * 4 + 2]; out[k * 4 + 3] = 255; zb[k] = zb[q]; }
  }
  // (Fase 107) Sin pixeles sueltos (como en el dibujo): el que no se parece a ninguno de sus cuatro vecinos y tres de
  // ellos son iguales, toma ese color.
  {
    const igual = (a, b) => out[a * 4] === out[b * 4] && out[a * 4 + 1] === out[b * 4 + 1] && out[a * 4 + 2] === out[b * 4 + 2];
    const cambia = [];
    for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) {
      const k = j * W + i;
      if (out[k * 4 + 3] !== 255) continue;
      const vec = [k - 1, k + 1, k - W, k + W];
      if (vec.some((q) => out[q * 4 + 3] !== 255) || vec.some((q) => igual(q, k))) continue;
      for (const q of vec) if (vec.filter((x) => igual(x, q)).length >= 3) { cambia.push([k, q]); break; }
    }
    for (const [k, q] of cambia) { out[k * 4] = out[q * 4]; out[k * 4 + 1] = out[q * 4 + 1]; out[k * 4 + 2] = out[q * 4 + 2]; }
  }
  // (Fase 114) OCLUSIÓN AMBIENTAL: donde una parte del cuerpo queda junto a otra que está más cerca (el brazo junto al
  // costado, bajo las axilas, entre las piernas, la panza junto a los muslos), llega menos luz. Se oscurece en dos
  // tonos con un tramado de ajedrez en la orilla (pixel art, sin difuminar), hacia el morado frío de las sombras del
  // dibujo (nunca negro).
  {
    const T0 = 1.0 * cel, T1 = 2.8 * cel;
    const OFS = [[1, 0, 1], [-1, 0, 1], [0, 1, 0.6], [0, -1, 1.3], [2, 0, 0.8], [-2, 0, 0.8], [0, -2, 1.1], [0, 2, 0.45], [1, -1, 1.1], [-1, -1, 1.1], [1, 1, 0.55], [-1, 1, 0.55], [3, 0, 0.5], [-3, 0, 0.5], [0, -3, 0.8]];
    const sumW = OFS.reduce((a, q) => a + q[2], 0), oscurece = [];
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const k = j * W + i;
      if (out[k * 4 + 3] !== 255) continue;
      const z0 = zb[k];
      let s = 0;
      for (const [dx, dy, w] of OFS) {
        const a = i + dx, b = j + dy;
        if (a < 0 || b < 0 || a >= W || b >= H) continue;
        const q = b * W + a;
        if (out[q * 4 + 3] !== 255) continue;
        const dz = z0 - zb[q];
        if (dz > T0) s += w * Math.min(1, (dz - T0) / (T1 - T0) + 0.35);
      }
      const ao = s / sumW, n = ao > 0.32 ? 2 : ao > 0.16 ? 1 : ao > 0.1 && (i + j) % 2 === 0 ? 1 : 0;
      if (n) oscurece.push(k, n);
    }
    for (let q = 0; q < oscurece.length; q += 2) {
      const k = oscurece[q], f = oscurece[q + 1] === 2 ? 0.72 : 0.85;
      out[k * 4] = out[k * 4] * f + (1 - f) * 26; out[k * 4 + 1] = out[k * 4 + 1] * f + (1 - f) * 8; out[k * 4 + 2] = out[k * 4 + 2] * f + (1 - f) * 58;
    }
  }
  // El contorno oscuro de siempre (del color de junto), donde no lo tape el mueble.
  const borde = [];
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const k = j * W + i;
    if (out[k * 4 + 3]) continue;
    const vec = [[i + 1, j], [i, j + 1], [i - 1, j], [i, j - 1]].find(([a, b]) => a >= 0 && b >= 0 && a < W && b < H && out[(b * W + a) * 4 + 3] === 255);
    if (!vec) continue;
    const q = vec[1] * W + vec[0];
    if (tapa(OX + (i + 0.5) * cp, OY + (j + 0.5) * cp, zb[q])) continue;
    // (Fase 98) Con luz, como el monito de siempre: la orilla de arriba/izquierda más clarita, la de abajo/derecha más honda.
    borde.push([k, osc([out[q * 4], out[q * 4 + 1], out[q * 4 + 2]], vec[0] > i || vec[1] > j ? 0.56 : 0.37), q]);
  }
  for (const [k, c] of borde) { out[k * 4] = c[0]; out[k * 4 + 1] = c[1]; out[k * 4 + 2] = c[2]; out[k * 4 + 3] = 255; }
  if (sombras.length) {
    const fuerza = new Float32Array(W * H), R = 3.4 * (0.9 + 0.25 * hunde);
    for (let q = 0; q < sombras.length; q += 4) {
      const X = sombras[q], Y = sombras[q + 1], Z = sombras[q + 2], f = sombras[q + 3];
      if (tapa(X, Y, Z)) continue;
      const ci = (X - OX) / cp, cj = (Y - OY) / cp;
      for (let j = Math.floor(cj - R); j <= cj + R; j++) for (let i = Math.floor(ci - R * 1.5); i <= ci + R * 1.5; i++) {
        if (i < 0 || j < 0 || i >= W || j >= H) continue;
        const dd = Math.hypot((i + 0.5 - ci) / 1.5, j + 0.5 - cj) / R;
        if (dd < 1 && f * (1 - dd * dd) > fuerza[j * W + i] && !tapa(OX + (i + 0.5) * cp, OY + (j + 0.5) * cp, Z)) fuerza[j * W + i] = f * (1 - dd * dd);
      }
    }
    for (let k = 0; k < W * H; k++) if (!out[k * 4 + 3] && fuerza[k] > 0.05) { out[k * 4] = 52; out[k * 4 + 1] = 26; out[k * 4 + 2] = 58; out[k * 4 + 3] = Math.round(96 * Math.min(1, fuerza[k] * 1.3)); }
  }
  const pc = M.pielRGB, pielCab = (c) => !!pc && Math.abs(c[0] - pc[0]) + Math.abs(c[1] - pc[1]) + Math.abs(c[2] - pc[2]) < 110;
  // La cabeza encima del cuerpo (con su propio contorno), y el mueble la tapa donde tiene algo más cerca.
  for (let q = 0; q < celdasCab.length; q += 5) {
    const X = celdasCab[q], Y = celdasCab[q + 1], col = celdasCab[q + 2], i = Math.floor((X - OX) / cp), j = Math.floor((Y - OY) / cp), k = j * W + i;
    if (i < 0 || j < 0 || i >= W || j >= H || tapa(X, Y, Zn)) continue;
    // (Fase 127) La mano que se tapa la boca, el plumero levantado o el celular pasan por delante de la cara.
    if (QUE[k] && zb[k] < Zn - (QUE[k] === 1 ? 1.5 : 4.4) * cel) continue;
    out[k * 4] = col[0]; out[k * 4 + 1] = col[1]; out[k * 4 + 2] = col[2]; out[k * 4 + 3] = 255; zb[k] = Zn - 2 * cel;
    if (G) { G.nor[k * 3] = celdasCab[q + 3] * 127; G.nor[k * 3 + 1] = celdasCab[q + 4] * 127; G.mat[k] = pielCab(col) ? MAT.piel : MAT.pelo; }
  }
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  cv.getContext("2d").putImageData(new ImageData(out, W, H), 0, 0);
  // (Fase 80) También el lienzo (el cuarto en 3D lo pinta directo, sin esperar a que se lea la imagen).
  const r = { url: o.sinUrl ? "" : cv.toDataURL(), cv, x: OX, y: OY, w: W * cp, h: H * cp };
  if (G) r.pbr = mapasMonito(out, G, zb, W, H, M.telas);
  // (Fase 134) Lo hondo de cada cuadrito (+ = hacia quien ve), para que una moto tape sólo lo que de veras va atrás de ella.
  if (o.hondo) { const hz = (r.hz = new Float32Array(W * H)); for (const [k, , q] of borde) zb[k] = zb[q]; for (let k = 0; k < W * H; k++) hz[k] = zb[k] < 1e8 ? -zb[k] : 0; }
  // (Fase 113) Dónde quedaron las manitas (en el mundo, como x/y): para que lo que trae en la mano vaya en su mano.
  // (Fase 115) Dónde quedaron las suelas (para pisar el piso de verdad): lo más bajo de cada pie en el mundo (sin
  // contar lo hondo: así el piso es el mismo de frente que de lado) y su lugar en la pantalla.
  if (o.pies) {
    // (Lo que pisa: el centro de lo que toca el piso de esa suela — el talón al pisar, toda la suela plana, la bola al
    // despegar —; así la sombrita va justo abajo y el pie de apoyo se puede medir.)
    for (const [h, k] of [["ci", "pieI"], ["cd", "pieD"]]) {
      let mx = -1e9;
      const ps = [];
      for (const v of M.vox) {
        if (v.h !== h || v.y < M.pie - 1.2) continue;
        const sv = v.s || 1;
        for (const dz of [0, sv]) { const q = [v.x + sv / 2, v.y + sv, v.z + dz]; xr(q, h); const w = local(q); ps.push(w); if (w[1] > mx) mx = w[1]; }
      }
      let cX = 0, cY = 0, n = 0;
      for (const [x, y, z] of ps) if (y > mx - 0.35 * cel) { const P = proyectar(x, y, z); cX += P[0]; cY += P[1]; n++; }
      r[k] = n ? [cX / n, cY / n, mx] : [0, 0, mx];
    }
  }
  if (o.manos) {
    const punta = (h) => { let y0 = -1e9; const ps = []; for (const v of M.vox) if (v.h === h) { if (v.y > y0 + 0.01) { y0 = v.y; ps.length = 0; } if (v.y >= y0 - 0.01) ps.push(v); } if (!ps.length) return null; const c = [0, 1, 2].map((k) => ps.reduce((a, v) => a + (k === 1 ? v.y : k === 0 ? v.x : v.z) + (v.s || 1) / 2, 0) / ps.length); xr(c, h); const [X, Y] = alMundo(c); return [X, Y]; };
    r.manoD = punta("ad"); r.manoI = punta("ai");
  }
  // (Fase 107) Los de en medio de una animación (efímeros) no se guardan: casi nunca se repiten.
  if (!o.efimero) { CUADROS.set(clave, r); if (CUADROS.size > 420) CUADROS.delete(CUADROS.keys().next().value); }
  return r;
}

/**
 * Dónde se pone el monito en un mueble (en el mundo del mueble), según la pose de su lugar.
 *   Sentado: la cadera sobre el asiento (medido: lo más alto de esa columna), la espalda pegadita al respaldo si
 *   hay. Acostado: a lo largo, la cabeza del lado de la cabecera (el lado más alto), el cuerpo sobre el colchón.
 *   Devuelve { ancla, ancla3d, yaw, pose, frente (para pararse) }.
 */
/* ═══ (Fase 103) SENTARSE DE VERDAD: medir el mueble y acomodar el cuerpo para que se apoye ═══
   Del volumen del mueble (girar.js: lo alto de cada columna y hondura) sale lo que hay debajo de cada punto: el cojín,
   los brazos, el respaldo o el piso. Con eso la cadera descansa en el cojín y la espalda en el respaldo, y las piernas
   se buscan (muslo y rodilla, grado por grado) para que nada se meta en el mueble y los pies queden en algo: en el
   piso, en el cojín (en un sofá hondo, con las rodillas arriba, como en la foto de referencia) o, si de plano no
   alcanzan (el monito es chiquito), colgando con la rodilla en la orilla. Las manos van a las rodillas, a la panza o
   al descansabrazos, también calculadas (hombro, codo y mano). */
export const POSTURAS = {
  normal: "Sentarme normal", abiertas: "Abrir las piernas", cruzadas: "Cruzar la pierna", estiradas: "Estirar las piernas",
  brazo: "Recargarme en el brazo", atras: "Echarme para atrás", adelante: "Inclinarme", lado: "Sentarme de lado", acostado: "Acostarme aquí",
  ladito: "Ponerme de ladito", boca: "Boca arriba", ovillo: "Hacerme bolita", cabecera: "Sentarme en la cama", abraza: "Abrazarnos",   // (Fase 128: en la cama)
};
const grados = (r) => (r * 180) / Math.PI;
/** Lo que hay debajo de cada punto del mueble (x desde el centro de su dibujo, z desde la mitad de lo hondo, + hacia
 *  atrás): lo alto (y desde arriba del dibujo) de lo más alto en esa columna y hondura, o el piso si ahí no hay nada. */
export function soporteDe(d, vg) {
  if (!vg?.tope) return null;
  const PX = 4, W = vg.W, D = vg.D, cz = vg.cz, piso = vg.H * PX;
  const f = (x, z) => { const u = Math.floor((d.w / 2 + x) / PX), k = Math.floor(cz + z / PX); if (u < 0 || u >= W || k < 0 || k >= D) return piso; const t = vg.tope[u * D + k]; return t < 0 ? piso : t * PX; };
  f.piso = piso;
  return f;
}
/** Las piernas que se apoyan: desde la cadera H {x, y, z} viendo hacia f [x, z], el muslo y la rodilla con que nada se
 *  mete en el mueble y los pies quedan en algo (`cojin`: también pueden subir al cojín). */
function piernas(M, cel, sop, H, f, cojin) {
  const A = M.rodilla - M.cadera, B = M.pie - M.rodilla + 0.5;
  const Y = (s) => (sop(H.x + f[0] * s * cel, H.z + f[1] * s * cel) - H.y) / cel;
  let mejor = null;
  for (let m = 40; m <= 160; m += 5) for (let k = 0; k <= 160; k += 5) {
    const sh = m - k;
    if (sh < -35 || sh > 75) continue;
    const sm = Math.sin(rad(m)), cm = Math.cos(rad(m)), ss = Math.sin(rad(sh)), cs = Math.cos(rad(sh));
    const kx = A * sm, ky = A * cm, px = kx + B * ss, py = ky + B * cs;
    // Que nada se meta: lo de abajo del muslo, lo de atrás de la canilla, la suela y la puntita del zapato.
    let mal = 0;
    const toca = (s, y) => { const g = y - Y(s); if (g > 0.55) mal += g - 0.55; };
    for (const t of [0.45, 0.8, 1]) toca(kx * t - 1.8 * cm, ky * t + 1.8 * sm);
    for (const t of [0.5, 0.85]) toca(kx + B * ss * t - 1.3 * cs, ky + B * cs * t + 1.3 * ss);
    toca(px, py); toca(px + 2 * cs, py - 2 * ss);
    if (mal > 0.4) continue;
    const yp = Y(px), gap = yp - py, apoya = gap < 1 && gap > -0.7;
    const enCojin = apoya && sop(H.x + f[0] * px * cel, H.z + f[1] * px * cel) < sop.piso - 2;
    if (enCojin && !cojin) continue;
    let c = apoya ? 0 : 5 + Math.min(gap, 30) * 0.05;
    // El muslo descansa en el cojín (si hay cojín debajo de la rodilla).
    const yk = Y(kx);
    if (yk < 4) c += Math.abs(ky + 1.8 * sm - yk) * (enCojin ? 0.08 : 0.5);
    c += Math.abs(m - 90) * 0.012 + Math.max(0, k - 125) * 0.05 + Math.max(0, -sh - 15) * 0.03 + Math.max(0, sh - 25) * 0.04;
    if (!apoya) c += Math.abs(sh - 6) * 0.03;
    if (!mejor || c < mejor.c) mejor = { c, m, k, apoya, enCojin };
  }
  return mejor;
}
/** Hombro, codo y mano: lo que se dobla el brazo (de frente) para que la mano llegue a [al frente, abajo] (cuadritos,
 *  desde el hombro). */
function alcanzar(M, adelante, abajo) {
  const U = (M.codo ?? 27) - M.hombro, F = M.ante ?? 4.5, d0 = Math.hypot(adelante, abajo), d = Math.max(Math.abs(U - F) + 0.1, Math.min(U + F - 0.05, d0));
  const phi = Math.atan2(adelante, abajo), a = Math.acos(Math.max(-1, Math.min(1, (U * U + d * d - F * F) / (2 * U * d))));
  return { brazo: grados(phi - a), codo: 180 - grados(Math.acos(Math.max(-1, Math.min(1, (U * U + F * F - d * d) / (2 * U * F))))) };
}
/** Un punto [al frente, abajo] desde la cadera, visto desde el tronco inclinado `tronco` grados: desde el hombro. */
function desdeHombro(M, tronco, adelante, abajo) {
  const p = [12, M.cadera + abajo, M.zc - adelante];
  doblar(p, M.cadera, M.zc, -tronco);
  return [-(p[2] - M.zc), p[1] - M.hombro];
}

/**
 * (Fase 128) Por dónde pasa el cuerpo en una pose: cada punto de su malla en el mundo del mueble (x a lo largo, y hacia
 * abajo, z hacia atrás), con lo que es (0-1 torso, 2-5 brazos, 6-11 piernas). Con eso la cobija se abulta de verdad.
 */
export function cuerpoEn(M, pose, { ancla, ancla3d, yaw = 0, cel }, cb) {
  const cy = Math.cos(rad(yaw)), sy = Math.sin(rad(yaw)), { g } = posar(M, pose, huesosEn(M, pose), { cel, ax: 12, ay: ancla3d === "centro" ? M.centro : M.cadera, az: M.zc, cy, sy, co: 1, si: 0, E: 0, ancla });
  for (let i = 0; i < g.n; i++) cb(g.S[i * 9], g.S[i * 9 + 1], g.S[i * 9 + 2], g.b[i * 3]);
}
export function lugarEn(M, d, l, jx, vg, cel, postura = "normal", libre = false) {
  const PX = 4, Wc = vg ? vg.W : Math.ceil(d.w / PX), D = vg ? vg.D : 20, cz = vg ? vg.cz : (D - 1) / 2;
  const topeEn = (u, z) => { if (!vg) return -1; u = Math.max(0, Math.min(Wc - 1, Math.round(u))); z = Math.max(0, Math.min(D - 1, Math.round(z))); return vg.tope[u * D + z]; };
  const u0 = (d.w / 2 + (l.dx || 0)) / PX;
  // (En el dibujo de siempre la cadera queda aquí: para lo que no se puede medir.)
  const cadera2d = d.h + (l.dy || 0) - (188 - M.cadera * 4) * 0.88;
  if (l.pose === "dormido") {
    // La cabecera: el lado más alto del mueble a lo largo (si son iguales, la cabeza a la izquierda).
    let izq = 0, der = 0;
    for (let u = 0; u < Wc * 0.3; u++) { const t = topeEn(u, cz); if (t >= 0) izq = Math.max(izq, vg.H - t); }
    for (let u = Math.floor(Wc * 0.7); u < Wc; u++) { const t = topeEn(u, cz); if (t >= 0) der = Math.max(der, vg.H - t); }
    const cabeza = der > izq + 3 ? 1 : -1, largo = (FILAS - 6) * cel;
    // A lo largo del colchón: el cuerpo empieza junto a la cabecera y queda en medio de lo largo que alcance.
    // (Si son dos lugares, los dos a lo largo, uno más atrás y otro más adelante en lo hondo: como en una cama de dos.)
    const dos = d.lugares?.length > 1;
    let xc = dos ? 0 : l.dx || 0;
    if (Math.abs(xc) + largo / 2 > d.w / 2 - 6) xc = Math.sign(xc || 1) * Math.max(0, d.w / 2 - 6 - largo / 2);
    const dz = (dos ? (jx === 0 ? -0.22 : 0.22) : 0) * D * PX, zz = cz + dz / PX;
    // El colchón: lo alto de lo que queda debajo del cuerpo, sin contar almohadas ni cabecera (lo más común de abajo).
    const altos = [];
    for (let x = xc - largo / 2; x <= xc + largo / 2; x += PX) { const t = topeEn((d.w / 2 + x) / PX, zz); if (t >= 0) altos.push(t); }
    altos.sort((a, b) => a - b);
    const colchon = altos.length ? altos[Math.floor(altos.length * 0.65)] * PX : d.h + (l.dy || 0) - 81;
    // Acostado de ladito, lo que mide de grueso para arriba es lo ancho del cuerpo: se hunde tantito en el colchón.
    // (Fase 78) La imagen del monito se sube media hondura del mueble al ponerla (index.js, para lo sentado): acostado
    // eso lo dejaba flotando sobre el colchón; aquí se compensa, así queda de verdad sobre la sábana.
    const subida = vg ? (D * PX * E) / 2 : 0;
    return { ancla: [xc, colchon - (M.medio - 3.8) * cel + subida, dz], ancla3d: "centro", yaw: 0, pose: { ...POSES.acostado, rodar: cabeza < 0 ? -90 : 90 }, cabeza };
  }
  const yaw = l.mira ? (l.mira > 0 ? 90 : -90) : 0;
  // (Fase 103) Sentado de verdad, apoyado (lo de antes queda para lo que no se puede medir).
  const sop = !l.mira && l.pose === "sentado" ? soporteDe(d, vg) : null;
  if (sop && l.suelo) { const r = enElPiso(M, d, l, vg, cel, sop); if (r) return r; }
  else if (sop) { const r = sentarse(M, d, l, vg, cel, sop, postura, libre); if (r) return r; }
  // (Fase 100) Sentado en el suelo, enfrente del mueble (el cojín de la entrada del tipi): no se mide su asiento.
  if (l.suelo) return { ancla: [l.dx || 0, cadera2d, Math.min(0, -(D * PX) / 2 - 1.2 * cel)], ancla3d: "cadera", yaw, pose: POSES.sentado };
  // En la tina: sentado con las piernas estiradas al frente (adentro del agua) y los brazos en la orilla.
  // (A lo largo de la tina: el de la izquierda ve a la derecha y el de la derecha a la izquierda, frente a frente.)
  if (l.pose === "banando") return { ancla: [l.dx || 0, cadera2d + 2, 0], ancla3d: "cadera", yaw: (l.dx || 0) <= 0 ? 90 : -90, pose: POSES.tina };
  // Sentado: el respaldo (donde lo alto sube de golpe) y el asiento.
  let zAsiento = -1, zRes = D, tAs = -1;
  if (vg) {
    tAs = topeEn(u0, Math.floor(D * 0.25));
    for (let z = Math.floor(D * 0.25); z < D; z++) { const t = topeEn(u0, z); if (t >= 0 && tAs >= 0 && t < tAs - 3) { zRes = z; break; } }
    zAsiento = tAs;
  }
  const atras = (zRes - cz) * PX - 2.7 * cel;
  const y = zAsiento >= 0 && l.pose !== "columpio" ? zAsiento * PX - 1.4 * cel : cadera2d;
  // (Fase 82) Sin respaldo (un puff, un banquito): se sienta hacia la orilla de enfrente, con las piernas colgando por
  // fuera (antes quedaba en medio y, si el asiento era hondo, las piernas se metían dentro del asiento).
  const orilla = Math.min(0, -(D * PX) / 2 + 3.4 * cel);
  return { ancla: [l.dx || 0, y, l.mira ? 0 : zRes >= D ? orilla : atras], ancla3d: "cadera", yaw, pose: l.pose === "columpio" ? POSES.columpio : POSES.sentado };
}
export { CEL };

/** (Fase 103) Sentado en un mueble que se puede medir, en la postura que toque (si no se puede, la normal). */
function sentarse(M, d, l, vg, cel, sop, postura, libre) {
  const PX = 4, D = vg.D, cz = vg.cz, A = M.rodilla - M.cadera, B = M.pie - M.rodilla + 0.5;
  const topeEn = (u, z) => { u = Math.max(0, Math.min(vg.W - 1, Math.round(u))); z = Math.max(0, Math.min(D - 1, Math.round(z))); return vg.tope[u * D + z]; };
  const x0 = l.dx || 0, u0 = (d.w / 2 + x0) / PX, zq = Math.floor(D * 0.25);
  // El cojín (lo alto donde va la cadera), su orilla de enfrente, el respaldo y los brazos.
  const tAs = topeEn(u0, zq);
  if (tAs < 0) return null;
  let zRes = D; for (let z = zq; z < D; z++) { const t = topeEn(u0, z); if (t >= 0 && t < tAs - 3) { zRes = z; break; } }
  let zFr = zq; while (zFr > 0) { const t = topeEn(u0, zFr - 1); if (t < 0 || Math.abs(t - tAs) > 2) break; zFr--; }
  const conRes = zRes < D && d.respaldo !== false, frenteZ = (zFr - cz) * PX, resZ = (zRes - cz) * PX, asientoY = tAs * PX;
  const zMed = Math.max(0, Math.min(D - 1, Math.floor((zFr + Math.min(zRes, D)) / 2)));
  const brazoA = (paso) => {
    for (let u = Math.floor(u0) + paso, n = 0; u >= 0 && u < vg.W && n < 40; u += paso, n++) {
      const t = topeEn(u, zMed);
      if (t < 0) return null;
      if (t < tAs - 2) return t < tAs - 14 ? null : { x: (paso < 0 ? u + 1 : u) * PX - d.w / 2, y: t * PX, lado: paso };
    }
    return null;
  };
  const brazos = [brazoA(-1), brazoA(1)].filter(Boolean);
  const hipY = asientoY - 1.5 * cel, hipZ0 = conRes ? resZ - 2.7 * cel : frenteZ + 3.4 * cel;
  const hondo = (hipZ0 - frenteZ) / cel;                       // de la cadera a la orilla (cuadritos)
  // Lo que se puede en este lugar (para el menú).
  const largo = (FILAS - 6) * cel, bI = brazos.find((b) => b.lado < 0), bD = brazos.find((b) => b.lado > 0);
  const tramo = (bD ? bD.x : d.w / 2 - 6) - (bI ? bI.x : -d.w / 2 + 6);
  const posturas = ["normal", "abiertas", "cruzadas", "adelante"];
  if (hondo >= A + 0.5) posturas.push("estiradas");
  if (conRes) posturas.push("atras");
  if (brazos.length) posturas.push("brazo");
  if (brazos.length && tramo >= (A + B) * cel * 0.8 && hondo >= 5) posturas.push("lado");
  if ((d.lugares?.length || 0) >= 2 && tramo >= largo * 0.9) posturas.push("acostado");
  // (Acostarse a lo largo o sentarse de lado ocupa el otro lugar: sólo si está libre.)
  if (!posturas.includes(postura) || ((postura === "acostado" || (postura === "lado" && (d.lugares?.length || 0) >= 2)) && !libre)) postura = "normal";
  const P = { ...POSES.sentado, tronco: 4, junta: 0 };
  // ── Acostado a lo largo del sofá (la cabeza del lado de este lugar, junto a su brazo).
  if (postura === "acostado") {
    const xc = ((bI ? bI.x : -d.w / 2 + 6) + (bD ? bD.x : d.w / 2 - 6)) / 2, zz = conRes ? (frenteZ + resZ) / 2 : 0, cab = x0 <= 0 ? -1 : 1;
    const y = sop(xc, zz);
    return { ancla: [xc, y - (M.medio - 3.8) * cel, zz], ancla3d: "centro", yaw: 0, pose: { ...POSES.acostado, rodar: cab < 0 ? -90 : 90, brazo: 18, codo: 80 }, cabeza: cab, sop, postura, posturas };
  }
  // ── De lado: la espalda en el descansabrazos y las piernas a lo largo del cojín.
  let yaw = 0, f = [0, -1], H = { x: x0, y: hipY, z: hipZ0 };
  if (postura === "lado") {
    const b = bI && (!bD || Math.abs(x0 - bI.x) <= Math.abs(x0 - bD.x)) ? bI : bD;
    yaw = b.lado < 0 ? 90 : -90; f = [b.lado < 0 ? 1 : -1, 0];
    const zz = conRes ? (frenteZ + resZ) / 2 : frenteZ / 2;
    H = { x: b.x - b.lado * 2.7 * cel, y: sop(b.x - b.lado * 6 * cel, zz) - 1.5 * cel, z: zz };
    P.tronco = 6;
  }
  // ── Las piernas.
  // (Fase 114) Sentado de verdad, no encaramado: la cadera HUNDIDA en el cojín, las corvas en la orilla y las canillas
  // colgando (o los pies en el piso, si alcanzan); y la espalda se echa para atrás hasta el respaldo (como uno en un
  // sofá hondo). Antes, en un sofá hondo, subía los pies al cojín con las rodillas hasta el pecho: parecía puesto
  // encima del sofá. (Eso queda sólo para «de lado», con las piernas a lo largo del cojín.)
  const torso = M.cadera - M.hombro, maxDesliz = Math.max(0, torso * 0.62);
  let mejor = null;
  if (postura === "lado") mejor = { ...piernas(M, cel, sop, H, f, true), s0: 0, h: H };
  else if (postura === "estiradas") mejor = { c: 0, m: 90, k: 6, apoya: true, enCojin: true, s0: 0, h: { ...H, y: H.y + HUNDE * cel } };
  else {
    // (La corva sale de la orilla lo justo para que la pantorrilla cuelgue junto al frente del mueble, sin chocar.)
    const s0 = Math.max(0, Math.min(maxDesliz, hondo - (A - 1.1)));
    const h = { ...H, y: H.y + HUNDE * cel, z: H.z + f[1] * s0 * cel, x: H.x + f[0] * s0 * cel };
    const pr = sentadoEnOrilla(M, cel, sop, h, f);
    if (pr) mejor = { ...pr, s0, h };
  }
  if (!mejor || mejor.m == null) return null;
  P.muslo = mejor.m; P.rodilla = mejor.k; H = mejor.h;
  // Se recarga: lo que se deslizó hacia la orilla, la espalda lo busca para atrás (hasta el respaldo).
  if (conRes && postura !== "lado") P.tronco += Math.min(28, grados(Math.asin(Math.min(0.5, mejor.s0 / torso))));
  if (postura === "atras") P.tronco = Math.min(P.tronco + 9, 38);
  if (postura === "adelante") P.tronco = -14;
  if (postura === "abiertas") P.abre = 16;
  // La pierna cruzada: la derecha (del dibujo) sube encima de la otra y su canilla cuelga.
  if (postura === "cruzadas") { P.musloD = Math.min(mejor.m + 14, 150); P.rodillaD = P.musloD - (mejor.enCojin ? 20 : 4); P.cruza = 22; P.alzaD = 1.8; }
  // ── Las manos: en las rodillas (o en la de encima), en la panza, o el codo en el descansabrazos.
  const rodillaArriba = (m, abre = 0) => [A * Math.sin(rad(m)) * 0.82 + 1.5 * Math.cos(rad(m)), A * Math.cos(rad(m)) * 0.82 - 1.5 * Math.sin(rad(m)), abre];
  const mano = (lado, [adel, abj], dentro) => {
    const [fa, fb] = desdeHombro(M, P.tronco, adel, abj), r = alcanzar(M, fa, fb);
    P["brazo" + lado] = r.brazo; P["codo" + lado] = r.codo; P["junta" + lado] = grados(Math.atan2(dentro, Math.max(2.5, fb)));
  };
  // (Fase 114) Las manos descansan a media pierna (no estiradas hasta las rodillas): más relajado.
  const enMuslo = (m) => { const q = rodillaArriba(m); return [q[0] * 0.72, q[1] * 0.72 + 0.4, q[2]]; };
  const kI = postura === "adelante" ? rodillaArriba(P.muslo) : enMuslo(P.muslo), kD = postura === "cruzadas" ? rodillaArriba(P.musloD) : kI, dentro = postura === "abiertas" ? 1.4 : 3.1;
  if (postura === "atras") { mano("I", [2.6, -4.6], 4.2); mano("D", [2.6, -4.6], 4.2); }
  else if (postura === "cruzadas") { mano("I", [kD[0], kD[1] - (P.alzaD || 0)], 4.6); mano("D", [kD[0], kD[1] - (P.alzaD || 0)], 1.4); }
  // (Fase 114) Sentado normal (o con las piernas abiertas): las manos en el cojín, junto a la cadera (relajado, apoyado; de
  // frente, las manos estiradas a las rodillas se veían como una «V» tiesa).
  else if (postura === "normal" || postura === "abiertas") { const ab = postura === "abiertas" ? -2.8 : -2.2; mano("I", [0.9, 0.6], ab); mano("D", [0.9, 0.6], ab); }
  else { mano("I", kI, dentro); mano("D", kD, dentro); }
  let ladeo = 0;
  if (postura === "brazo") {
    // El codo en lo de arriba del descansabrazos más cercano: el brazo de ese lado se abre hasta su altura, y si no
    // alcanza de lado a lado, se recorre hacia él (sin meterse en el brazo del mueble).
    const b = brazos.reduce((a, q) => (!a || Math.abs(q.x - x0) < Math.abs(a.x - x0) ? q : a), null);
    const U = (M.codo ?? 27) - M.hombro, hombroY = H.y - (M.cadera - M.hombro) * cel, baja = (b.y - hombroY) / cel - 1;
    if (baja > 1 && baja < U + 0.6) {
      const ab = Math.acos(Math.min(1, baja / U)), lado = b.lado < 0 ? "I" : "D", hx = (b.lado < 0 ? M.hxI : M.hxD) - 12;
      const codoX = H.x + (hx + b.lado * U * Math.sin(ab)) * cel, quiere = b.x + b.lado * 1.4 * cel;
      let mueve = (quiere - codoX) * b.lado;
      const cabe = (b.x - b.lado * 5 * cel - H.x) * b.lado;                 // (lo que le falta al cuerpo para tocar el brazo)
      mueve = Math.max(0, Math.min(mueve, cabe));
      H = { ...H, x: H.x + b.lado * mueve };
      P["brazo" + lado] = 4; P["codo" + lado] = 84; P["junta" + lado] = -grados(ab); ladeo = b.lado * 4;
    }
  }
  if (ladeo) P.ladeo = ladeo;
  // (Fase 114) Lo que necesita la animación de sentarse y pararse (la orilla, lo de enfrente del mueble, el asiento) y
  // el respaldo (para su sombrita de contacto en la espalda).
  let frontal = frenteZ;
  for (let z = -(D * PX) / 2 + 1; z < frenteZ; z += 2) if (sop(H.x, z) < sop.piso - 1) { frontal = z; break; }
  const geo = { frenteZ, frontal, asientoY, piso: sop.piso, hunde: HUNDE };
  const res = conRes && postura !== "lado" ? respaldoDe(d, vg, asientoY) : null;
  return { ancla: [H.x, H.y, H.z], ancla3d: "cadera", yaw, pose: P, sop, res, geo, postura, posturas, apoyo: mejor.apoya ? (mejor.enCojin ? "cojin" : "piso") : "cuelga" };
}
/** (Fase 114) Lo que se hunde la cadera en el cojín al sentarse (cuadritos): el cojín la tapa tantito, como de verdad. */
const HUNDE = 0.8;
/** (Fase 114) El respaldo: para un punto (x, y) del mueble, en qué hondura (z) empieza lo alto del respaldo (o null). */
export function respaldoDe(d, vg, asientoY) {
  if (!vg?.tope) return null;
  const PX = 4, W = vg.W, D = vg.D, cz = vg.cz;
  return (x, y) => {
    if (y > asientoY - 2) return null;
    const u = Math.floor((d.w / 2 + x) / PX);
    if (u < 0 || u >= W) return null;
    for (let k = 0; k < D; k++) { const t = vg.tope[u * D + k]; if (t >= 0 && t * PX < y) return (k - cz) * PX; }
    return null;
  };
}
/** (Fase 114) Sentado en la orilla: el muslo sobre el cojín (de la cadera a la rodilla, siguiendo lo que hay debajo) y
 *  la canilla colgando relajada (un poquito al frente) o con el pie en el piso si alcanza; nada se mete en el mueble. */
function sentadoEnOrilla(M, cel, sop, H, f) {
  const A = M.rodilla - M.cadera, B = M.pie - M.rodilla + 0.5;
  const Y = (s) => (sop(H.x + f[0] * s * cel, H.z + f[1] * s * cel) - H.y) / cel;   // (lo de abajo, a s cuadritos al frente)
  // El muslo: la rodilla queda sobre lo que hay debajo de ella (su grueso: 1.1 cuadritos), o derecho si ya salió.
  let m = 90;
  for (let i = 0; i < 3; i++) {
    const kx = A * Math.sin(rad(m)), bajo = Y(kx - 0.5);
    const quiere = Math.min(bajo - 1.1, 1.2), c = Math.max(-0.45, Math.min(0.5, quiere / A));
    m = grados(Math.acos(c));
  }
  const kx = A * Math.sin(rad(m)), ky = A * Math.cos(rad(m)), fuera = Y(kx + 0.6) > ky + 2;
  // La canilla: se prueban ángulos (de colgar derecho a irse al frente) y se queda con el que no choca y más se parece
  // a lo natural (colgando ~8° al frente; con el pie en el piso si llega).
  let mejor = null;
  for (let sh = -24; sh <= m - 4; sh += 2) {
    const ss = Math.sin(rad(sh)), cs = Math.cos(rad(sh)), px = kx + B * ss, py = ky + B * cs;
    let mal = 0;
    for (const t of [0.35, 0.7, 1]) { const g = ky + B * cs * t + 1.2 * ss - Y(kx + B * ss * t - 1.2 * cs); if (g > 0.5) mal += g - 0.5; }
    const gp = py - Y(px); if (gp > 0.3) mal += gp - 0.3;
    if (mal > 0.3) continue;
    const enPiso = Math.abs(gp) < 0.8, sobre = !fuera && Math.abs(gp) < 1.2;
    const c = enPiso ? Math.abs(sh - 6) * 0.05 : sobre ? Math.abs(gp) * 0.4 + 1 : 2 + Math.abs(sh - 8) * 0.06;
    if (!mejor || c < mejor.c) mejor = { c, m, k: m - sh, apoya: enPiso || sobre, enCojin: sobre && !enPiso };
  }
  return mejor;
}

/** (Fase 103) Sentado en el piso, enfrente del mueble y recargado en él (el tipi, el fuerte de cobijas): las piernas
 *  se buscan igual, con los pies en el piso. */
function enElPiso(M, d, l, vg, cel, sop) {
  const PX = 4, x0 = l.dx || 0, H = { x: x0, y: sop.piso - 1.5 * cel, z: -(vg.D * PX) / 2 - 2.8 * cel };
  const pr = piernas(M, cel, sop, H, [0, -1], false);
  if (!pr) return null;
  const P = { ...POSES.sentado, muslo: pr.m, rodilla: pr.k, tronco: 8, junta: 0 }, A = M.rodilla - M.cadera;
  const k = [A * Math.sin(rad(pr.m)) * 0.82 + 1.5 * Math.cos(rad(pr.m)), A * Math.cos(rad(pr.m)) * 0.82 - 1.5 * Math.sin(rad(pr.m))];
  for (const lado of ["I", "D"]) { const [fa, fb] = desdeHombro(M, P.tronco, k[0], k[1]), r = alcanzar(M, fa, fb); P["brazo" + lado] = r.brazo; P["codo" + lado] = r.codo; P["junta" + lado] = grados(Math.atan2(3.1, Math.max(2.5, fb))); }
  return { ancla: [H.x, H.y, H.z], ancla3d: "cadera", yaw: 0, pose: P, sop, postura: "normal", posturas: ["normal"], apoyo: "piso" };
}

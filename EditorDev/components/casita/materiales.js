/**
 * (Fase 126) MATERIALES DE VERDAD: dieciséis materiales ESCANEADOS (fotografiados, no dibujados con código) para que la
 * madera tenga su veta de madera, el sofá su terciopelo, los cojines su lino, la alfombra su pelo y la pared su yeso.
 *
 * Son de Poly Haven y ambientCG (licencia CC0: libres). `herramientas/materiales.py` los recorta, los hace que se repitan
 * sin costura y los baja a la medida de los cuadritos de la casita (128 × 128 cada uno, 4 × 4 en una sola imagen):
 *
 *   tono.webp     cuánto aclara u oscurece cada cuadrito (128 = igual). En promedio NO cambia el color: el sofá rosa
 *                 sigue siendo exactamente de su rosa, nada más que ahora se ve de qué está hecho.
 *   relieve.webp  la normal (x, y) y cuánto cambia lo pulido.
 *
 * Los usan pbr.js (muebles y ropa), horno.js (el cuarto en la vista normal) y motor3d.js (el cuarto en 3D). Si no se
 * pueden bajar (sin internet la primera vez), la casita sigue igual que antes, sin ellos.
 */
export const LADO = 128, CUANTOS = 4, TAM = LADO * CUANTOS;
export const REAL = { madera: 0, roble: 1, lino: 2, terciopelo: 3, rizo: 4, cuero: 5, mezclilla: 6, yeso: 7, tosco: 8, metal: 9, pasto: 10, corteza: 11, tejido: 12, marmol: 13, espiga: 14, papel: 15 };
const RUTA = (n) => new URL(`../../assets/materiales/${n}.webp`, import.meta.url).href;

export const materiales = { tono: null, relieve: null, imgs: null, v: 0 };
let pide = null;
async function una(n) {
  const im = new Image(); im.decoding = "async"; im.src = RUTA(n);
  await im.decode();
  const cv = document.createElement("canvas"); cv.width = cv.height = TAM;
  const x = cv.getContext("2d", { willReadFrequently: true }); x.drawImage(im, 0, 0, TAM, TAM);
  return { im: cv, d: x.getImageData(0, 0, TAM, TAM).data };
}
/** Los baja una sola vez (y avisa a quien los estaba esperando). */
export function pedirMateriales() {
  if (!pide) pide = Promise.all([una("tono"), una("relieve")]).then(([a, b]) => { materiales.tono = a.d; materiales.relieve = b.d; materiales.imgs = [a.im, b.im]; materiales.v++; return true; }).catch(() => { pide = null; return false; });
  return pide;
}
/** Dónde está el cuadrito (x, y) de un material en la imagen (se repite). */
export const lugarReal = (m, x, y) => { const X = (m % CUANTOS) * LADO + (((x % LADO) + LADO) % LADO), Y = ((m / CUANTOS) | 0) * LADO + (((y % LADO) + LADO) % LADO); return (Y * TAM + X) * 4; };

/** De qué está hecho cada piso y cada tapiz: [material escaneado, cuánto se nota, rugosidad, relieve, ¿tablas?]. */
export const PISOS = { madera: [REAL.madera, 1.5, 0.3, 1.1, 1], clara: [REAL.roble, 1.35, 0.28, 1, 1], duela: [REAL.madera, 1.5, 0.55, 1, 1], mosaico: [REAL.marmol, 0.6, 0.1, 0.5, 0], alfombra: [REAL.rizo, 0.5, 0.97, 1.15, 0], barro: [REAL.tosco, 0.7, 0.6, 0.8, 0], pasto: [REAL.pasto, 0.9, 0.96, 1.4, 0] };
export const TAPICES = { ladrillo: [REAL.tosco, 0.4, 0.92, 0.8], piedra: [REAL.tosco, 0.6, 0.88, 1], azulejo: [REAL.marmol, 0.55, 0.14, 0.4], madera: [REAL.roble, 0.9, 0.5, 0.8], liso: [REAL.yeso, 1, 0.86, 0.9] };
/** El de un tapiz cualquiera, y el del lambrín. */
export const TAPIZ_LISO = [REAL.lino, 0.9, 0.84, 0.55];
export const matLambrin = (t) => (t === "azulejo" ? [REAL.marmol, 0.5, 0.16, 0.4] : [REAL.roble, 0.42, 0.4, 0.45]);

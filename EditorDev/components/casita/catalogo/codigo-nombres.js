/**
 * (Fase 90) TUS OBJETOS DE CÓDIGO: cómo se leen los archivos de `assets/objetos-codigo/`. Lo usan la herramienta que arma
 * la lista (herramientas/objetos-codigo.mjs, en la compu o en GitHub) y el juego (codigo.js): así los dos entienden igual
 * los nombres. Sólo texto: no toca la pantalla.
 *
 * Cada objeto es UN archivo en la carpeta de su lugar (sala, cocina, recamara, bano, estudio, terraza, jardin, cositas,
 * adornos, plantas, pared, limpieza), y su nombre lleva puntitos:
 *
 *     nombre.material.html        (o .svg)
 *
 *   · nombre:    lo que quieras («lampara-de-lava», «florero_rosa»). Con @140 le dices su alto: «florero@140».
 *   · material:  vidrio | decoracion | mueble   → decide su física:
 *                  vidrio      se hace pedacitos si se cae (aunque sea poquito) o si tu monito lo patea corriendo; deja
 *                              vidrios en el piso que se barren, y brilla como cristal.
 *                  decoracion  se patea y rueda, si es alta se vuelca, y si cae de alto se rompe (como la talavera).
 *                  mueble      pesado: no se patea ni se rompe; al caer retumba y levanta polvito. Si es muy alto y
 *                              delgado, con un golpe en la pared se puede ir de lado.
 *                Si no dices material: lo chiquito (cositas, adornos, plantas, pared) es decoración y lo demás, mueble.
 *   · extras (más puntitos, opcionales):  .brilla  (brilla, y de noche alumbra)   .pared  (se cuelga en la pared)
 *                                         .fijo  (Fase 104: va fijo en la pared, como una ventana: no se mueve)
 *
 *   Ejemplos:  sala/lampara-de-lava@150.vidrio.brilla.html   pared/corazon-neon.decoracion.brilla.html
 *              cocina/alacena-magica.mueble.svg              bano/jabonera.vidrio.svg
 *
 * (Fase 96) UN OBJETO CON SUS VISTAS EN VARIOS ARCHIVOS: el mismo nombre y, al final, de qué lado se ve. Se juntan
 * en un solo objeto, y la casita usa cada archivo al girarlo (y en el 3D, al verlo desde cada lado):
 *     lavamanos.mueble.html                         (de frente)
 *     lavamanosVistaLateralIzquierda.mueble.html    (o lavamanos-vista-izquierda, o lavamanos.vista-izquierda)
 *     lavamanosVistaTrasera.mueble.html             (o …VistaAtras, …-vista-espalda)
 *     lavamanosVistaLateralDerecha.mueble.html
 *
 * Dentro del .html (todo es opcional):  <title>Su nombre</title>   <meta name="tamaño" content="120x160">
 *   <meta name="casita-brillo" content="#ff8fbf">   (el color con que brilla)
 *   <meta name="casita-encima" content="24">        (un mueble: a cuántos pixeles de arriba está su tapa, para poner cosas)
 */
import { CARPETAS, carpetaDe, plano, bonito } from "./propios-nombres.js";

export { CARPETAS, carpetaDe };
/** Las extensiones que valen: una página HTML5 completa (con su CSS y su JS, efectos, canvas…) o un dibujo SVG. */
export const CODIGO = /\.(html?|svg)$/i;
export const MATERIALES = {
  vidrio: ["vidrio", "vidrios", "cristal", "cristales", "glass", "fragil"],
  decoracion: ["decoracion", "decoraciones", "deco", "adorno", "adornos", "decorativo", "decor"],
  mueble: ["mueble", "muebles", "pesado", "furniture"],
};
const EXTRAS = { brilla: ["brilla", "brillo", "brillante", "luz", "glow", "neon"], pared: ["pared", "colgado", "cuelga", "colgar"], fijo: ["fijo", "fija", "fixed", "fijado", "fijada"] };
const busca = (tabla, t) => Object.keys(tabla).find((k) => tabla[k].includes(t)) || null;
/**
 * (Fase 96) De qué lado es una vista: 0 de frente, 90 su lado izquierdo, 180 de espaldas, 270 su lado derecho (los
 * mismos de «Girar» en Acomodar). «lavamanosVistaLateralDerecha» → { base: "lavamanos", angulo: 270 }.
 */
const LADOS = { derecha: 270, right: 270, izquierda: 90, left: 90, trasera: 180, atras: 180, espalda: 180, espaldas: 180, back: 180, frontal: 0, frente: 0, delantera: 0, front: 0 };
const VISTA_FIN = /[\s_\-.]*(?:(?:vista|view)[\s_\-]*(?:lateral[\s_\-]*)?|lateral[\s_\-]*)(derecha|right|izquierda|left|trasera|atr[aá]s|espaldas?|back|frontal|frente|delantera|front)$/i;
export function vistaDe(nombre) {
  const m = VISTA_FIN.exec(String(nombre || ""));
  if (!m || m.index === 0) return null;
  return { base: String(nombre).slice(0, m.index), angulo: LADOS[plano(m[1])] ?? 0 };
}
/** Lo chiquito es decoración; lo demás, mueble. */
export const materialDe = (carpeta) => (["cositas", "adornos", "plantas", "pared"].includes(carpeta) ? "decoracion" : "mueble");

/** Lee el nombre de un archivo: «lampara@150.vidrio.brilla.html» → { nombre, alto, material, tipo, brilla, pared }. */
export function leerCodigo(archivo) {
  const tipo = /\.svg$/i.test(archivo) ? "svg" : "html";
  // (El nombre se queda como lo escribiste, con sus acentos; lo de después de los puntitos se lee sin acentos.)
  const partes = String(archivo).split("/").pop().replace(CODIGO, "").split(".").filter(Boolean);
  let nombre = partes.shift() || "", alto = null, material = null;
  const r = { brilla: false, pared: false, fijo: false };
  nombre = nombre.replace(/@(\d{2,3})\b/, (_, n) => { alto = +n; return ""; });
  // (Fase 96) ¿Es una de sus vistas? («…VistaTrasera»)
  const crudo = nombre;
  let vista = null;
  const v = vistaDe(nombre);
  if (v) { nombre = v.base; vista = v.angulo; }
  for (const p of partes) {
    const t = plano(p).replace(/@(\d{2,3})\b/, (_, n) => { alto = +n; return ""; }).trim();
    const m = busca(MATERIALES, t), x = busca(EXTRAS, t), vv = vista == null ? vistaDe("x-" + t) : null;
    if (m && !material) material = m;
    else if (x) r[x] = true;
    else if (vv) vista = vv.angulo;
  }
  return { nombre: nombre.replace(/[_\-]+/g, " ").trim(), crudo, alto, material, tipo, vista, ...r };
}

/** Lo que el archivo dice de sí mismo (su <title>, su tamaño, su brillo, su tapa). */
export function metaCodigo(texto, tipo = "html") {
  const t = String(texto || "").slice(0, 20000), r = {};
  const meta = (n) => { const m = new RegExp(`<meta[^>]+name=["']${n}["'][^>]*content=["']([^"']{1,40})["']`, "i").exec(t) || new RegExp(`<meta[^>]+content=["']([^"']{1,40})["'][^>]*name=["']${n}["']`, "i").exec(t); return m ? m[1].trim() : null; };
  if (tipo === "html") {
    const ti = /<title>([^<]{1,120})<\/title>/i.exec(t);
    // (Fase 91) «Televisor 3D · Objeto para juego» → «Televisor 3D» (lo de después de · | — es la descripción).
    // (Fase 98) Sin las etiquetas de cómo está hecho («Pixel Art», «4D», «Split»…): «Sofá Chesterfield».
    // (Fase 104) Sin sus medidas ni lo que queda colgando: «Ventana Acogedora en (184×156)» → «Ventana Acogedora».
    const tt = ti ? ti[1].split(/\s+[·|—–]\s+|\s+-\s+/)[0].replace(/\b(pixel\s*art|[234]\s*d|split|cute|super\s*detallado)\b/gi, " ").replace(/\(?\s*\d{2,4}\s*[x×]\s*\d{2,4}\s*\)?/g, " ").replace(/\s+/g, " ").trim().replace(/\s+(en|de|con|y|para)$/i, "") : "";
    if (tt && !/^(document|documento|sin t[ií]tulo|untitled|index|prueba|test)$/i.test(tt)) r.nombre = tt.slice(0, 40);
    const tam = meta("tama(?:ñ|n|&ntilde;)o") || meta("size") || meta("casita-tamano");
    const m = tam && /(\d{2,4})\s*[x×*]\s*(\d{2,4})/.exec(tam);
    if (m) { r.ancho = +m[1]; r.alto = +m[2]; }
  } else {
    // Un SVG: su ancho y alto (o la proporción de su viewBox).
    const s = /<svg\b[^>]*>/i.exec(t)?.[0] || "";
    const num = (a) => { const m = new RegExp(`\\b${a}=["']\\s*([\\d.]+)(px)?\\s*["']`, "i").exec(s); return m ? +m[1] : null; };
    const vb = /viewBox=["']\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(s);
    const w = num("width") || (vb ? +vb[1] : null), h = num("height") || (vb ? +vb[2] : null);
    if (w > 0 && h > 0) { r.proporcion = w / h; if (w <= 96 && h <= 96) r.pixel = [w, h]; }
    const ti = /<title>([^<]{1,60})<\/title>/i.exec(t);
    if (ti && ti[1].trim()) r.nombre = ti[1].trim().slice(0, 40);
  }
  const br = meta("casita-brillo") || meta("casita-brilla");
  if (br && /^(#[0-9a-f]{3,8}|[a-z]{3,20}|rgba?\([\d\s.,%]+\))$/i.test(br)) r.brillo = br;
  const en = meta("casita-encima");
  if (en && +en >= 0 && +en < 400) r.encima = Math.round(+en);
  return r;
}

const slug = (s) => plano(s).replace(/@\d+/, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "objeto";

/**
 * La clave de un objeto en la casa: corta (el servidor guarda hasta 24 letras) y siempre la misma para el mismo
 * archivo: un pedacito de su nombre y una huellita de su id. «cod_lampara_de_l_k3x9a2».
 */
export function claveCorta(prefijo, id) {
  let h = 2166136261;
  for (const ch of String(id)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; }
  const huella = h.toString(36).padStart(6, "0").slice(-6);
  const nombre = plano(String(id).split("/").pop()).replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, Math.max(3, 24 - prefijo.length - 8)).replace(/_+$/, "");
  return `${prefijo}_${nombre}_${huella}`.slice(0, 24);
}

/**
 * (Fase 97) EL ALTO DE VERDAD SEGÚN LO QUE ES: si el archivo no dice su tamaño (ni @alto en el nombre), se busca qué es
 * por su nombre y su título («Lavadero», «Refri», «Tele»…) y toma el alto que tiene esa cosa en la casita (las mismas
 * medidas de los muebles de siempre: el monito mide ~170). `alto`: el alto normal; `conTodo`: si el dibujo es alto y
 * delgado (por ejemplo un lavabo CON su espejo encima), el alto con todo y eso.
 */
export const ALTOS = [
  // (Fase 98) El aire acondicionado (minisplit): angostito y se cuelga en la pared, arriba.
  [/aire\s*acondicionado|mini\s*split|\bsplit\b|\bclima\b|air\s*conditioner/, 40, null, "pared"],
  [/lampara\s*de\s*lava|lava\s*lamp/, 96],
  [/lampara\s*de\s*pie|lampara\s*de\s*piso|floor\s*lamp|lampara\s*de\s*arco/, 190],
  [/lavadora|secadora|washer|dryer/, 124],
  [/lavadero|lavamanos|lavabo|lavatorio|tocador|vanity|\bsink\b/, 128, 188],
  [/inodoro|excusado|retrete|toilet|\bwc\b/, 116],
  [/\btina\b|banera|jacuzzi|bathtub/, 124],
  [/regadera|ducha|shower/, 230],
  [/refri|refrigerador|nevera|heladera|fridge/, 216],
  [/microondas|microwave/, 48],
  [/cafetera|tostador|licuadora|batidora|toaster|blender/, 44],
  [/estufa|horno|\bstove\b|\boven\b|chimenea|fireplace/, 136],
  [/television|televisor|\btele\b|\btv\b|pantalla/, 140],
  [/sillon|\bsofa\b|couch/, 124],
  [/\bcama\b|\bbed\b|litera/, 136],
  [/ropero|closet|armario|guardarropa|wardrobe/, 216],
  [/librero|estante|bookshelf|repisa\s*alta/, 204],
  [/escritorio|\bdesk\b/, 116],
  [/mesita|\bburo\b|mesa\s*de\s*noche|nightstand/, 84],
  [/\bmesa\b|\btable\b/, 104],
  [/\bsilla\b|\bchair\b|banco|taburete/, 112],
  [/\bpiano\b/, 152],
  [/guitarra|guitar/, 100],
  [/pecera|acuario|aquarium/, 90],
  [/espejo|mirror/, 124],
  [/ventana|window/, 150, null, "pared"],
  [/\bpuerta\b|\bdoor\b/, 200],
  [/computadora|\blaptop\b|monitor|\bpc\b/, 56],
  [/consola|videojuego|gamepad/, 40],
  [/peluche|osito|teddy/, 52],
  [/florero|jarron|\bvase\b/, 52],
  [/\bvela\b|candle/, 28],
  [/\breloj\b|\bclock\b/, 48],
  [/cuadro|poster|pintura|retrato/, 70],
  [/arbol|\btree\b/, 300],
  [/arbusto|\bbush\b/, 90],
  [/planta|maceta|\bplant\b|cactus/, 110],
  [/lampara|\blamp\b/, 60],
];
/** (Fase 97) El alto típico de lo que dice el texto (su nombre, su título): { alto, conTodo } o null si no se sabe. */
export function altoTipico(...textos) {
  const t = plano(textos.filter(Boolean).join(" ")).replace(/[_\-.]+/g, " ");
  for (const [re, alto, conTodo, capa] of ALTOS) if (re.test(t)) return { alto, conTodo: conTodo || null, pared: capa === "pared" };
  return null;
}

/** El tamaño en el mundo (ancho, alto): lo que diga el archivo; si no, el alto de lo que es (Fase 97) o el de su
 *  categoría. Ni gigante ni diminuto. */
export function medidaCodigo(o) {
  const C = CARPETAS[o.carpeta] || { alto: 100 };
  let w = o.ancho, h = o.alto;
  if (o.pixel && !w && !h) { w = o.pixel[0] * 4; h = o.pixel[1] * 4; }
  if (!h && !w) h = o.tipico?.alto || C.alto || 100;
  if (h && !w) w = Math.round(h * (o.proporcion || 0.85));
  if (w && !h) h = Math.round(w / (o.proporcion || 0.85));
  const k = Math.min(1, 420 / w, 320 / h), k2 = Math.max(1, 16 / w, 16 / h), q = k < 1 ? k : k2;
  return [Math.max(12, Math.round(w * q)), Math.max(12, Math.round(h * q))];
}

/**
 * Arma la lista con los archivos encontrados: [{ carpeta: "sala", archivo: "lampara.vidrio.html", ruta: "assets/…",
 * texto: "<!doctype…>" }]. Regresa [{ id, carpeta, ruta, tipo, nombre, material, ancho, alto, brillo, encima, capa }].
 */
export function armarCodigo(archivos) {
  const lista = [], vistos = new Map();
  // (Fase 96) La vista de frente primero (así el objeto toma su nombre, su tamaño y su brillo del frente).
  const orden = [...archivos].sort((x, y) => (leerCodigo(x.archivo).vista ?? 0) - (leerCodigo(y.archivo).vista ?? 0));
  for (const a of orden) {
    const c = carpetaDe(a.carpeta);
    if (!c || !CODIGO.test(a.archivo) || /^_|^l[eé]eme/i.test(a.archivo)) continue;
    const L = leerCodigo(a.archivo), M = metaCodigo(a.texto, L.tipo), ang = L.vista ?? 0;
    const id = `${c}/${slug(L.nombre || a.archivo)}-${L.tipo}`;
    if (vistos.has(id)) {
      // Otra vista del mismo objeto: se junta (y su id de antes queda como alias, por si ya estaba puesto en la casa).
      const ya = vistos.get(id);
      ya.vistas ||= { 0: ya.ruta };
      if (!ya.vistas[ang]) ya.vistas[ang] = a.ruta;
      const viejo = `${c}/${slug(L.crudo || a.archivo)}-${L.tipo}`;
      if (viejo !== id) (ya.alias ||= []).includes(viejo) || ya.alias.push(viejo);
      continue;
    }
    const o = { id, carpeta: c, ruta: a.ruta, tipo: L.tipo, nombre: M.nombre || bonito(L.nombre), material: L.material || materialDe(c) };
    vistos.set(id, o);
    if (L.vista) { o.vistas = { [ang]: a.ruta }; const viejo = `${c}/${slug(L.crudo || a.archivo)}-${L.tipo}`; if (viejo !== id) o.alias = [viejo]; }
    if (M.ancho) o.ancho = M.ancho;
    if (L.alto || M.alto) { o.alto = L.alto || M.alto; o.altoDado = true; }
    // (Fase 97) Si no dice su tamaño, el de lo que es (un lavadero mide lo de un lavadero).
    const tip = !o.altoDado && !M.ancho ? altoTipico(L.nombre, M.nombre, a.archivo) : null;
    if (tip) { o.tipico = tip; if (tip.conTodo) o.altoConTodo = tip.conTodo; if (tip.pared) o.capaTipica = "pared"; }
    if (M.proporcion) o.proporcion = +M.proporcion.toFixed(4);
    if (M.pixel) o.pixel = M.pixel;
    const [w, h] = medidaCodigo(o);
    o.ancho = w; o.alto = h;
    delete o.proporcion; delete o.pixel; delete o.tipico;
    if (L.brilla || M.brillo) o.brillo = M.brillo || (o.material === "vidrio" ? "#bfe6ff" : "#ff9ec7");
    if (M.encima != null) o.encima = M.encima;
    if (L.pared || L.fijo || c === "pared" || o.capaTipica) o.capa = "pared";
    if (L.fijo) o.fijo = true;
    delete o.capaTipica;
    lista.push(o);
  }
  for (const o of lista) {
    if (!o.vistas) continue;
    // Con una sola vista es un objeto normal; si falta la de frente, la primera que haya hace de frente.
    const angs = Object.keys(o.vistas).map(Number).sort((x, y) => x - y);
    if (angs.length < 2) { o.ruta = o.vistas[angs[0]]; delete o.vistas; continue; }
    o.ruta = o.vistas[0] || o.vistas[angs[0]];
    if (o.alias) o.alias.sort();
  }
  return lista.sort((a, b) => a.id.localeCompare(b.id));
}

/** Lo que dice la notita de cada carpeta (y el LÉEME). */
export const LEEME_CODIGO = `Pon aquí objetos hechos con código: un archivo .html (una página HTML5 completa, con su CSS y su
JavaScript: efectos, canvas, animaciones, brillos…) o un dibujo .svg. Salen solos en «Acomodar» de la casita,
en esta categoría.

El nombre lleva puntitos:   nombre.material.html   (o .svg)

  material = vidrio       se rompe si se cae o si lo patean corriendo (deja vidrios que se barren)
             decoracion   se patea y rueda; si es alta se vuelca; si cae de alto se rompe
             mueble       pesado: no se patea ni se rompe; al caer retumba
  extras   = .brilla      brilla (y de noche alumbra)        .pared   se cuelga en la pared
             .fijo        va fijo en la pared (una ventana): no se mueve ni se cae
  alto     = @150 en el nombre (por ejemplo  florero@150.vidrio.html)

Ejemplos:   lampara-de-lava@150.vidrio.brilla.html     reloj.decoracion.svg     ropero.mueble.html

Un objeto con sus vistas en varios archivos (se juntan solos y se usan al girarlo y en el 3D):
            lavamanos.mueble.html  lavamanosVistaLateralIzquierda.mueble.html
            lavamanosVistaTrasera.mueble.html  lavamanosVistaLateralDerecha.mueble.html
`;

/**
 * Los .zip que manda el editor (detallitos, publicaciones, proyectos): se leen por dentro sin cargarlos
 * enteros en memoria (están guardados en pedazos en la base) y se les pueden agregar archivos al final.
 */
import { Falla, rutaSegura } from "./util.js";

const u16 = (b, o) => b[o] | (b[o + 1] << 8);
const u32 = (b, o) => (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16) | (b[o + 3] << 24)) >>> 0;

let TABLA = null;
export function crc32(datos, c = 0) {
  if (!TABLA) {
    TABLA = new Uint32Array(256);
    for (let n = 0; n < 256; n++) { let k = n; for (let i = 0; i < 8; i++) k = k & 1 ? 0xEDB88320 ^ (k >>> 1) : k >>> 1; TABLA[n] = k >>> 0; }
  }
  c = ~c >>> 0;
  for (let i = 0; i < datos.length; i++) c = TABLA[(c ^ datos[i]) & 0xff] ^ (c >>> 8);
  return ~c >>> 0;
}

/** El índice de un .zip guardado en fs (o Falla si no es un .zip). */
export function indice(fs, ruta) {
  const tam = fs.tam(ruta);
  if (tam < 22) throw new Falla("Eso no es un .zip válido.");
  const cola = Math.min(tam, 65557);
  const fin = fs.leerRango(ruta, tam - cola, cola);
  let e = -1;
  for (let i = fin.length - 22; i >= 0; i--) if (u32(fin, i) === 0x06054b50) { e = i; break; }
  if (e < 0) throw new Falla("Eso no es un .zip válido.");
  const n = u16(fin, e + 10), cdTam = u32(fin, e + 12), cdOff = u32(fin, e + 16);
  if (cdOff === 0xffffffff || n === 0xffff) throw new Falla("Ese .zip es demasiado grande (zip64).");
  if (cdOff + cdTam > tam) throw new Falla("Eso no es un .zip válido.");
  const cd = fs.leerRango(ruta, cdOff, cdTam);
  const entradas = [];
  const td = new TextDecoder();
  for (let o = 0, i = 0; i < n; i++) {
    if (o + 46 > cd.length || u32(cd, o) !== 0x02014b50) throw new Falla("Eso no es un .zip válido.");
    const nl = u16(cd, o + 28), xl = u16(cd, o + 30), cl = u16(cd, o + 32);
    const nombre = td.decode(cd.subarray(o + 46, o + 46 + nl));
    entradas.push({
      nombre, metodo: u16(cd, o + 10), crc: u32(cd, o + 16), csize: u32(cd, o + 20), usize: u32(cd, o + 24),
      externo: u32(cd, o + 38), local: u32(cd, o + 42), dir: nombre.endsWith("/"),
    });
    o += 46 + nl + xl + cl;
  }
  return { tam, cdOff, cdTam, cd, entradas };
}

function inicioDatos(fs, ruta, e) {
  const h = fs.leerRango(ruta, e.local, 30);
  if (h.length < 30 || u32(h, 0) !== 0x04034b50) throw new Falla("El .zip está dañado.");
  return e.local + 30 + u16(h, 26) + u16(h, 28);
}

/** El contenido de una entrada como flujo (sin cargarlo todo). */
export function flujoEntrada(fs, ruta, e) {
  const ini = inicioDatos(fs, ruta, e);
  const crudo = fs.flujo(ruta, ini, ini + e.csize);
  if (e.metodo === 0) return crudo;
  if (e.metodo === 8) return crudo.pipeThrough(new DecompressionStream("deflate-raw"));
  throw new Falla("El .zip usa una compresión que no conozco.");
}

/** Una entrada chiquita, entera (publicar.json, project.json). */
export async function leerEntrada(fs, ruta, e, max = 32 * 1024 * 1024) {
  if (e.usize > max) throw new Falla("Lo que viene dentro del .zip pesa demasiado.");
  return new Uint8Array(await new Response(flujoEntrada(fs, ruta, e)).arrayBuffer());
}

/**
 * Revisa el .zip que armó el editor (como revisar_zip de servidor.py): devuelve [[entrada, ruta_dentro]] y la
 * ficha publicar.json. Nunca se abre lo editable (project.json, EditorData/).
 */
export async function revisarZip(fs, ruta, maximoTotal) {
  const z = indice(fs, ruta);
  const infos = z.entradas.filter((e) => !e.dir);
  if (!infos.length) throw new Falla("El .zip viene vacío.");
  if (infos.length > 6000) throw new Falla("El .zip trae demasiados archivos.");
  if (infos.reduce((a, e) => a + e.usize, 0) > maximoTotal) throw new Falla("Lo que viene dentro del .zip pesa demasiado.");
  const nombres = infos.map((e) => e.nombre);
  let prefijo = "";
  if (!nombres.includes("index.html")) {
    const vis = nombres.filter((n) => !n.startsWith("__MACOSX/"));
    const primeros = new Set(vis.map((n) => n.split("/")[0]));
    if (primeros.size === 1 && vis.every((n) => n.includes("/"))) prefijo = [...primeros][0] + "/";
  }
  const entradas = [];
  let ficha = {};
  for (const e of infos) {
    const n = e.nombre;
    if (n.startsWith("__MACOSX/") || n.endsWith(".DS_Store") || !n.startsWith(prefijo)) continue;
    const rel = n.slice(prefijo.length);
    if (!rutaSegura(rel)) throw new Falla(`El .zip trae una ruta no permitida: ${n.slice(0, 80)}`);
    if (((e.externo >>> 16) & 0o170000) === 0o120000) throw new Falla("El .zip trae enlaces simbólicos: no se aceptan.");
    if (rel === "project.json" || rel.startsWith("EditorData/")) continue;
    if (rel === "publicar.json") {
      try { ficha = JSON.parse(new TextDecoder().decode(await leerEntrada(fs, ruta, e, 1 << 20))); } catch (x) { ficha = {}; }
      continue;
    }
    entradas.push([e, rel]);
  }
  if (!entradas.some(([, rel]) => rel === "index.html")) throw new Falla("El .zip no trae index.html (¿es el que arma el editor?).");
  return { entradas, ficha: ficha && typeof ficha === "object" && !Array.isArray(ficha) ? ficha : {} };
}

/** Abre las entradas en la carpeta «destino/». Devuelve los bytes escritos. */
export async function abrirZip(fs, ruta, entradas, destino) {
  let total = 0;
  for (const [e, rel] of entradas) total += await fs.escribirFlujo(destino + rel, flujoEntrada(fs, ruta, e), e.usize + 1024);
  return total;
}

/** Agrega archivos (sin comprimir) al final de un .zip guardado: [[nombre, ruta_en_fs]]. */
export async function anexarAlZip(fs, ruta, nuevos) {
  if (!nuevos.length) return;
  const z = indice(fs, ruta);
  const ya = new Set(z.entradas.map((e) => e.nombre));
  nuevos = nuevos.filter(([n]) => !ya.has(n));
  if (!nuevos.length) return;
  fs.truncar(ruta, z.cdOff);
  let off = z.cdOff;
  const cds = [], te = new TextEncoder();
  for (const [nombre, desde] of nuevos) {
    const info = fs.info(desde);
    if (!info) continue;
    let crc = 0;
    for (let p = 0; p < info.tam; p += 1 << 20) crc = crc32(fs.leerRango(desde, p, 1 << 20, info), crc);
    const nb = te.encode(nombre);
    const lh = new Uint8Array(30 + nb.length), dv = new DataView(lh.buffer);
    dv.setUint32(0, 0x04034b50, true); dv.setUint16(4, 20, true); dv.setUint16(6, 0x800, true); dv.setUint16(8, 0, true);
    dv.setUint32(14, crc, true); dv.setUint32(18, info.tam, true); dv.setUint32(22, info.tam, true); dv.setUint16(26, nb.length, true);
    lh.set(nb, 30);
    fs.anexar(ruta, lh);
    for (let p = 0; p < info.tam; p += 1 << 20) fs.anexar(ruta, fs.leerRango(desde, p, 1 << 20, info));
    const ch = new Uint8Array(46 + nb.length), cv = new DataView(ch.buffer);
    cv.setUint32(0, 0x02014b50, true); cv.setUint16(4, 20, true); cv.setUint16(6, 20, true); cv.setUint16(8, 0x800, true);
    cv.setUint32(16, crc, true); cv.setUint32(20, info.tam, true); cv.setUint32(24, info.tam, true); cv.setUint16(28, nb.length, true);
    cv.setUint32(42, off, true);
    ch.set(nb, 46);
    cds.push(ch);
    off += lh.length + info.tam;
  }
  const cdTam = z.cd.length + cds.reduce((a, c) => a + c.length, 0);
  const fin = new Uint8Array(cdTam + 22);
  fin.set(z.cd);
  let o = z.cd.length;
  for (const c of cds) { fin.set(c, o); o += c.length; }
  const n = z.entradas.length + cds.length, ev = new DataView(fin.buffer);
  ev.setUint32(o, 0x06054b50, true); ev.setUint16(o + 8, n, true); ev.setUint16(o + 10, n, true);
  ev.setUint32(o + 12, cdTam, true); ev.setUint32(o + 16, off, true);
  fs.anexar(ruta, fin);
}

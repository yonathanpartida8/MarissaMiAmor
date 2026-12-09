/** La nube (libritos, sus archivos y copias), los proyectos (.zip del editor) y las publicaciones. */
import { Falla, RESERVADOS, ahora, iso, nombreLimpio, tokenHex, tokenUrl, real } from "../util.js";
import { ruta, usoDe, revisarCuota, SHA_OK, rutaArchivo, tieneArchivo, shasDe, llenarDesdeNube } from "./comun.js";
import { indice, leerEntrada, revisarZip, abrirZip } from "../zip.js";

const sello = () => { const d = new Date(); const p = (n) => String(n).padStart(2, "0"); return `${d.getUTCFullYear()}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}-${p(d.getUTCHours())}${p(d.getUTCMinutes())}${p(d.getUTCSeconds())}`; };
const SHA_RE = "([0-9a-f]{64})", CLAVE_RE = "([A-Za-z0-9_-]{3,64})";

export function limpiarNube(B, uid = null) {
  const cuentas = uid ? [uid] : B.q("SELECT DISTINCT usuario_id FROM archivos_de").map((r) => r.usuario_id);
  const viejo = ahora() - 3600;
  for (const u of cuentas) {
    const usados = new Set();
    for (const r of B.q("SELECT clave FROM libritos WHERE usuario_id=?", u)) for (const x of shasDe(B.fs.leerJson(`nube/libritos/${u}/${r.clave}.json`))) usados.add(x);
    for (const r of B.q("SELECT id, clave FROM copias WHERE usuario_id=?", u)) for (const x of shasDe(B.fs.leerJson(`nube/copias/${u}/${r.clave}/${r.id}.json`))) usados.add(x);
    for (const r of B.q("SELECT sha FROM archivos_de WHERE usuario_id=? AND creado < ?", u, viejo)) {
      if (!usados.has(r.sha)) B.x("DELETE FROM archivos_de WHERE usuario_id=? AND sha=?", u, r.sha);
    }
  }
  for (const r of B.q("SELECT sha FROM archivos WHERE sha NOT IN (SELECT sha FROM archivos_de)")) {
    B.fs.borrar(rutaArchivo(r.sha));
    B.x("DELETE FROM archivos WHERE sha=?", r.sha);
  }
}

export function borrarCopia(B, uid, cid) {
  const c = B.uno("SELECT * FROM copias WHERE id=? AND usuario_id=?", cid, uid);
  if (c) { B.fs.borrar(`nube/copias/${uid}/${c.clave}/${cid}.json`); B.x("DELETE FROM copias WHERE id=?", cid); }
}

const rutaProyecto = (p) => (p.ruta ? `proyectos/${p.ruta}` : `proyectos/${p.usuario_id}/${p.id}.zip`);
export function borrarProyecto(B, pid) {
  const p = B.uno("SELECT * FROM proyectos WHERE id=?", pid);
  if (p) { B.fs.borrar(rutaProyecto(p)); B.x("DELETE FROM proyectos WHERE id=?", pid); }
}
function proyectoDe(B, s, pid) {
  const p = B.uno("SELECT * FROM proyectos WHERE id=?", pid);
  if (!p || (p.usuario_id !== s.usuario_id && s.rol !== "admin")) throw new Falla("Ese proyecto no existe.", 404);
  return p;
}

// — Publicaciones: en Cloudflare se sirven aquí mismo, en /p/<enlace>/ (sin GitHub) —
const filaPub = (h, p, usuarios = {}) => ({
  slug: p.slug, titulo: p.titulo, paginas: p.paginas, archivos: p.archivos, bytes: p.bytes,
  creado: p.creado ? iso(p.creado) : "", actualizado: p.actualizado ? iso(p.actualizado) : "",
  enlace: p.enlace || (p.estado === "publicada" ? `${h.B.urlPublica() || h.miOrigen()}/p/${p.slug}/` : ""), local: `/p/${p.slug}/`,
  estado: p.estado, error: p.error || "", autor: usuarios[p.usuario_id] || "",
});
const nombresUsados = (B) => new Set([...B.q("SELECT slug FROM publicaciones").map((r) => r.slug), ...RESERVADOS]);
function nombreSugerido(base, usados) {
  let sug = base, n = 2;
  while (usados.has(sug)) { const suf = `-${n++}`; sug = base.slice(0, 40 - suf.length) + suf; }
  return sug;
}
function trabajoListo(B, tipo, uid, resultado) {
  const id = tokenUrl(12);
  B.x("DELETE FROM trabajos WHERE t < ?", ahora() - 3600);
  B.x("INSERT INTO trabajos(id, usuario_id, datos, t) VALUES(?,?,?,?)", id, uid,
    JSON.stringify({ id, tipo, estado: "listo", paso: "¡Listo!", hechos: 1, total: 1, resultado, error: "" }), ahora());
  return id;
}

async function publicarEn(B, h, s, slug, tmp, entradas, ficha) {
  const destino = `publicaciones/${slug}/`;
  B.fs.borrarBajo(destino);
  let total = await abrirZip(B.fs, tmp, entradas, destino);
  const [extra, nNube] = await llenarDesdeNube(B, s, ficha, destino);
  total += extra;
  return [total, entradas.length + nNube];
}

const nombresDe = (B) => Object.fromEntries(B.q("SELECT id, usuario FROM usuarios").map((u) => [u.id, u.usuario]));

export default [
  // — La nube —
  ruta("GET", "/api/nube", "sesion", (h, s) => {
    const B = h.B, uid = s.usuario_id;
    return h.responder(200, {
      libritos: B.q("SELECT * FROM libritos WHERE usuario_id=? ORDER BY editado DESC", uid).map((r) => ({
        clave: r.clave, nombre: r.nombre, editado: r.editado, subido: r.subido ? iso(r.subido) : "", paginas: r.paginas, tam: r.tam, aparato: r.aparato || "" })),
      uso: usoDe(B, uid), cuota: B.aj("cuota_mb") * 1024 * 1024, sin_tope: s.rol === "admin",
    });
  }),

  ruta("POST", "/api/nube/faltan", "sesion", async (h, s) => {
    const B = h.B, uid = s.usuario_id;
    const lista = (await h.cuerpoJson()).shas;
    const shas = (Array.isArray(lista) ? lista : []).slice(0, 5000).filter((x) => typeof x === "string" && SHA_OK.test(x));
    const faltan = [];
    for (const sha of new Set(shas)) {
      if (tieneArchivo(B, uid, sha)) continue;
      if (B.uno("SELECT 1 FROM archivos WHERE sha=?", sha) && B.fs.existe(rutaArchivo(sha))) {
        B.x("INSERT OR IGNORE INTO archivos_de(usuario_id,sha,creado) VALUES(?,?,?)", uid, sha, ahora());
        continue;
      }
      faltan.push(sha);
    }
    return h.responder(200, { faltan });
  }),

  // Una parte de un archivo (?desde=<byte>&tam=<total>). Si se cortó, se sigue desde donde quedó.
  ruta("PUT", `/api/nube/archivos/${SHA_RE}`, "sesion", async (h, s, sha) => {
    const B = h.B, uid = s.usuario_id, q = h.params;
    let desde, total;
    try { desde = Math.trunc(real(q.desde || 0)); total = Math.trunc(real(q.tam || 0)); } catch (e) { throw new Falla("desde/tam no son números."); }
    if (total <= 0) throw new Falla("Falta el tamaño del archivo (tam).");
    if (total > B.aj("max_subida_mb") * 1024 * 1024 * 20) throw new Falla(`Ese archivo es demasiado grande.`, 413);
    if (tieneArchivo(B, uid, sha) || (B.uno("SELECT 1 FROM archivos WHERE sha=?", sha) && B.fs.existe(rutaArchivo(sha)))) {
      B.x("INSERT OR IGNORE INTO archivos_de(usuario_id,sha,creado) VALUES(?,?,?)", uid, sha, ahora());
      return h.responder(200, { sha, listo: true, tam: total });
    }
    const parte = `tmp/subidas/${uid}-${sha}`;
    let tengo = Math.max(0, B.fs.tam(parte));
    if (desde !== tengo) return h.responder(409, { error: "Esa parte no sigue a la anterior.", tengo });
    if (desde === 0) revisarCuota(B, s, total);
    const datos = await h.cuerpoBytes(Math.min(B.aj("max_subida_mb"), 64) * 1024 * 1024, "Esa parte es demasiado grande.");
    if (tengo + datos.length > total) { B.fs.borrar(parte); throw new Falla("Llegó más de lo que dijiste que pesaba."); }
    // (Otra subida de lo mismo pudo avanzar mientras llegaba ésta.)
    if (Math.max(0, B.fs.tam(parte)) !== tengo) return h.responder(409, { error: "Esa parte no sigue a la anterior.", tengo: Math.max(0, B.fs.tam(parte)) });
    tengo = B.fs.anexar(parte, datos);
    if (tengo < total) return h.responder(202, { sha, listo: false, tengo });
    if ((await B.fs.huella(parte)) !== sha) { B.fs.borrar(parte); throw new Falla("El archivo llegó dañado (su huella no coincide). Se vuelve a subir solo.", 422); }
    B.fs.mover(parte, rutaArchivo(sha));
    const mime = /^[a-z]+\/[A-Za-z0-9.+-]{1,60}$/.test(q.tipo || "") ? q.tipo : "";
    B.x("INSERT OR IGNORE INTO archivos(sha,tam,mime,creado) VALUES(?,?,?,?)", sha, total, mime, ahora());
    B.x("INSERT OR IGNORE INTO archivos_de(usuario_id,sha,creado) VALUES(?,?,?)", uid, sha, ahora());
    return h.responder(201, { sha, listo: true, tam: total });
  }),

  ruta("GET", `/api/nube/archivos/${SHA_RE}`, "sesion", (h, s, sha) => {
    const B = h.B;
    if (!(tieneArchivo(B, s.usuario_id, sha) || s.rol === "admin") || !B.fs.existe(rutaArchivo(sha))) throw new Falla("Ese archivo no está en tu nube.", 404);
    return h.archivo(rutaArchivo(sha), {}, "private, max-age=31536000, immutable", "application/octet-stream");
  }),

  // El librito como está ahora (?base=<editado que conocías>; ?forzar=1 para pisar otro aparato).
  ruta("PUT", `/api/nube/libritos/${CLAVE_RE}`, "sesion", async (h, s, clave) => {
    const B = h.B, uid = s.usuario_id, q = h.params;
    const tope = B.aj("max_subida_mb") * 1024 * 1024;
    if (h.largo() > tope) throw new Falla(`Pesa más de ${B.aj("max_subida_mb")} MB.`, 413);
    const texto = await h.req.text();
    let d = null;
    try { d = JSON.parse(texto); } catch (e) { d = null; }
    if (!d || typeof d !== "object" || !Array.isArray(d.orden) || !d.paginas || typeof d.paginas !== "object" || Array.isArray(d.paginas)) throw new Falla("Eso no es un librito del editor.");
    const faltan = [...shasDe(d)].filter((x) => !tieneArchivo(B, uid, x));
    if (faltan.length) return h.responder(409, { error: "Faltan archivos en la nube; súbelos primero.", faltan: faltan.slice(0, 500) });
    const ex = B.uno("SELECT * FROM libritos WHERE usuario_id=? AND clave=?", uid, clave);
    let editado = Number(d.editado || 0), base = Number(q.base || 0);
    if (!Number.isFinite(editado) || !Number.isFinite(base)) { editado = 0; base = 0; }
    if (!ex && base > 0 && q.forzar !== "1") return h.responder(410, { quitado: true, error: "Este librito se borró de tu nube desde otro aparato." });
    if (ex && q.forzar !== "1" && ex.editado && ex.editado > base + 1 && Math.abs(ex.editado - editado) > 1) {
      return h.responder(409, { conflicto: true, editado: ex.editado, aparato: ex.aparato || "", error: "Este librito cambió en otro aparato después de la última vez que lo abriste aquí." });
    }
    const bytes = new TextEncoder().encode(texto);
    revisarCuota(B, s, bytes.length - (ex ? ex.tam : 0));
    B.fs.escribir(`nube/libritos/${uid}/${clave}.json`, bytes);
    const nombre = String(d.nombre || "Mi librito").slice(0, 80), aparato = (q.aparato || "").slice(0, 60);
    B.x("INSERT INTO libritos(usuario_id,clave,nombre,editado,subido,paginas,tam,aparato) VALUES(?,?,?,?,?,?,?,?) " +
      "ON CONFLICT(usuario_id,clave) DO UPDATE SET nombre=excluded.nombre, editado=excluded.editado, subido=excluded.subido, " +
      "paginas=excluded.paginas, tam=excluded.tam, aparato=excluded.aparato",
      uid, clave, nombre, editado || ahora() * 1000, ahora(), d.orden.length, bytes.length, aparato);
    return h.responder(200, { clave, editado, subido: iso() });
  }),

  ruta("GET", `/api/nube/libritos/${CLAVE_RE}`, "sesion", (h, s, clave) => {
    const r = `nube/libritos/${s.usuario_id}/${clave}.json`;
    if (!h.B.fs.existe(r)) throw new Falla("Ese librito no está en tu nube.", 404);
    return h.archivo(r, {}, "no-store");
  }),

  ruta("DELETE", `/api/nube/libritos/${CLAVE_RE}`, "sesion", (h, s, clave) => {
    const B = h.B, uid = s.usuario_id;
    B.fs.borrar(`nube/libritos/${uid}/${clave}.json`);
    B.x("DELETE FROM libritos WHERE usuario_id=? AND clave=?", uid, clave);
    for (const c of B.q("SELECT id FROM copias WHERE usuario_id=? AND clave=?", uid, clave)) borrarCopia(B, uid, c.id);
    B.actividad(s.usuario, "nube-borrar", clave, h.ip());
    B.x("UPDATE archivos_de SET creado=0 WHERE usuario_id=?", uid);
    limpiarNube(B, uid);
    return h.responder(200, { ok: true });
  }),

  ruta("POST", `/api/nube/libritos/${CLAVE_RE}/copia`, "sesion", (h, s, clave) => {
    const B = h.B, uid = s.usuario_id;
    const l = B.uno("SELECT * FROM libritos WHERE usuario_id=? AND clave=?", uid, clave), origen = `nube/libritos/${uid}/${clave}.json`;
    if (!l || !B.fs.existe(origen)) throw new Falla("Primero tiene que estar en tu nube.", 404);
    revisarCuota(B, s, l.tam || 0);
    const cid = sello() + "-" + tokenHex(3);
    B.fs.copiar(origen, `nube/copias/${uid}/${clave}/${cid}.json`);
    B.x("INSERT INTO copias(id,usuario_id,clave,nombre,creado,paginas,tam) VALUES(?,?,?,?,?,?,?)", cid, uid, clave, l.nombre, ahora(), l.paginas, l.tam);
    for (const v of B.q("SELECT id FROM copias WHERE usuario_id=? AND clave=? ORDER BY creado DESC LIMIT -1 OFFSET ?", uid, clave, Math.max(1, B.aj("copias_por_proyecto")))) borrarCopia(B, uid, v.id);
    B.actividad(s.usuario, "copia", l.nombre, h.ip());
    return h.responder(201, { id: cid, copias: B.n("SELECT COUNT(*) n FROM copias WHERE usuario_id=? AND clave=?", uid, clave) });
  }),

  ruta("GET", "/api/nube/copias", "sesion", (h, s) => h.responder(200, {
    copias: h.B.q("SELECT * FROM copias WHERE usuario_id=? ORDER BY creado DESC", s.usuario_id).map((c) => ({ id: c.id, clave: c.clave, nombre: c.nombre, creado: iso(c.creado), paginas: c.paginas, tam: c.tam })),
    uso: usoDe(h.B, s.usuario_id), cuota: h.B.aj("cuota_mb") * 1024 * 1024,
  })),

  ruta("GET", "/api/nube/copias/([0-9a-f-]{10,40})", "sesion", (h, s, cid) => {
    const c = h.B.uno("SELECT * FROM copias WHERE id=? AND usuario_id=?", cid, s.usuario_id);
    const r = c && `nube/copias/${s.usuario_id}/${c.clave}/${cid}.json`;
    if (!c || !h.B.fs.existe(r)) throw new Falla("Esa copia no existe.", 404);
    return h.archivo(r, {}, "no-store");
  }),

  ruta("DELETE", "/api/nube/copias/([0-9a-f-]{10,40})", "sesion", (h, s, cid) => {
    borrarCopia(h.B, s.usuario_id, cid);
    h.B.x("UPDATE archivos_de SET creado=0 WHERE usuario_id=?", s.usuario_id);
    limpiarNube(h.B, s.usuario_id);
    return h.responder(200, { ok: true });
  }),

  // — Proyectos (copias del .zip completo del editor) —
  ruta("GET", "/api/proyectos", "sesion", (h, s) => {
    const B = h.B, todas = s.rol === "admin" && h.params.todas === "1";
    const l = todas ? B.q("SELECT * FROM proyectos ORDER BY creado DESC") : B.q("SELECT * FROM proyectos WHERE usuario_id=? ORDER BY creado DESC", s.usuario_id);
    const nombres = nombresDe(B);
    return h.responder(200, {
      proyectos: l.map((p) => ({ id: p.id, nombre: p.nombre, clave: p.clave || nombreLimpio(p.nombre), bytes: p.bytes, paginas: p.paginas, creado: iso(p.creado), autor: nombres[p.usuario_id] || "" })),
      uso: usoDe(B, s.usuario_id), cuota: B.aj("cuota_mb") * 1024 * 1024,
    });
  }),

  ruta("POST", "/api/proyectos", "sesion", async (h, s) => {
    const B = h.B, q = h.params, tmp = `tmp/${tokenHex(8)}.zip`;
    let pj, pid, clave, nombre, tam, rel;
    try {
      await h.cuerpoAArchivo(tmp);
      revisarCuota(B, s, B.fs.tam(tmp));
      try {
        const e = indice(B.fs, tmp).entradas.find((x) => x.nombre === "project.json");
        if (!e) throw new Error("sin");
        pj = JSON.parse(new TextDecoder().decode(await leerEntrada(B.fs, tmp, e)));
      } catch (e) { if (e instanceof Falla && e.codigo === 413) throw e; throw new Falla("Eso no es un proyecto del editor (falta project.json)."); }
      nombre = String(q.nombre || pj.nombre || "Mi librito").trim().slice(0, 80);
      clave = nombreLimpio(q.proyecto || pj.id || nombre, "proyecto");
      pid = sello() + "-" + tokenHex(3);
      rel = `${nombreLimpio(s.usuario, "usuario")}/${clave}/${pid}.zip`;
      B.fs.mover(tmp, `proyectos/${rel}`);
      tam = B.fs.tam(`proyectos/${rel}`);
    } finally { B.fs.borrar(tmp); }
    B.x("INSERT INTO proyectos(id,usuario_id,nombre,bytes,creado,paginas,clave,ruta) VALUES(?,?,?,?,?,?,?,?)", pid, s.usuario_id, nombre, tam, ahora(), (Array.isArray(pj.orden) ? pj.orden : []).length, clave, rel);
    for (const v of B.q("SELECT id FROM proyectos WHERE usuario_id=? AND clave=? ORDER BY creado DESC LIMIT -1 OFFSET ?", s.usuario_id, clave, Math.max(1, B.aj("copias_por_proyecto")))) borrarProyecto(B, v.id);
    B.actividad(s.usuario, "proyecto", nombre, h.ip());
    return h.responder(201, { id: pid, nombre, clave, bytes: tam, copias: B.n("SELECT COUNT(*) n FROM proyectos WHERE usuario_id=? AND clave=?", s.usuario_id, clave) });
  }),

  ruta("GET", "/api/proyectos/([0-9a-f-]{10,40})", "sesion", (h, s, pid) => {
    const p = proyectoDe(h.B, s, pid);
    return h.archivo(rutaProyecto(p), { "Content-Disposition": `attachment; filename="${nombreLimpio(p.nombre)}.zip"` }, "no-store", "application/zip");
  }),

  ruta("DELETE", "/api/proyectos/([0-9a-f-]{10,40})", "sesion", (h, s, pid) => {
    const p = proyectoDe(h.B, s, pid);
    borrarProyecto(h.B, p.id);
    h.B.actividad(s.usuario, "proyecto-borrar", p.nombre, h.ip());
    return h.responder(200, { ok: true });
  }),

  // — Publicaciones —
  ruta("GET", "/api/publicaciones", "sesion", (h, s) => {
    const B = h.B, todas = s.rol === "admin" && h.params.todas === "1";
    const l = todas ? B.q("SELECT * FROM publicaciones ORDER BY actualizado DESC") : B.q("SELECT * FROM publicaciones WHERE usuario_id=? ORDER BY actualizado DESC", s.usuario_id);
    const nombres = nombresDe(B);
    return h.responder(200, { publicaciones: l.map((p) => filaPub(h, p, nombres)) });
  }),

  ruta("POST", "/api/publicaciones", "sesion", async (h, s) => {
    const B = h.B, q = h.params;
    if (s.rol !== "admin" && !q.reemplazar && B.n("SELECT COUNT(*) n FROM publicaciones WHERE usuario_id=?", s.usuario_id) >= B.aj("max_publicaciones")) {
      throw new Falla(`Ya tienes ${B.aj("max_publicaciones")} páginas publicadas: quita alguna o actualiza una que ya esté.`, 413);
    }
    if (q.exacto && !q.reemplazar) {
      const base = nombreLimpio(q.nombre || q.titulo || "");
      if (nombresUsados(B).has(base)) throw new Falla(`El enlace «${base}» ya es de otra página: elige otro (por ejemplo «${nombreSugerido(base, nombresUsados(B))}»).`, 409);
    }
    const tmp = `tmp/${tokenHex(8)}.zip`;
    let slug = null, nuevo = false, titulo, paginas, total, nArch;
    const reemplazar = String(q.reemplazar || "").trim();
    try {
      await h.cuerpoAArchivo(tmp);
      const { entradas, ficha } = await revisarZip(B.fs, tmp, B.aj("max_subida_mb") * 1024 * 1024 * 4);
      titulo = String(q.titulo || ficha.titulo || "Mi librito").trim().slice(0, 80);
      paginas = Math.trunc(Number(q.paginas || ficha.paginas || 0)) || 0;
      if (reemplazar) {
        const p = B.uno("SELECT * FROM publicaciones WHERE slug=?", reemplazar);
        if (!p) throw new Falla("Esa publicación ya no existe.", 404);
        if (p.usuario_id !== s.usuario_id && s.rol !== "admin") throw new Falla("Sólo puedes actualizar tus propias publicaciones.", 403);
        slug = reemplazar;
        B.x("UPDATE publicaciones SET titulo=?, estado='preparando', actualizado=? WHERE slug=?", titulo, ahora(), slug);
      } else {
        const base = nombreLimpio(q.nombre || titulo), usados = nombresUsados(B);
        if (q.exacto && usados.has(base)) throw new Falla(`El enlace «${base}» ya es de otra página: elige otro (por ejemplo «${nombreSugerido(base, usados)}»).`, 409);
        slug = nombreSugerido(base, usados);
        nuevo = true;
        B.x("INSERT INTO publicaciones(slug,titulo,usuario_id,creado,actualizado,estado) VALUES(?,?,?,?,?,?)", slug, titulo, s.usuario_id, ahora(), ahora(), "preparando");
      }
      [total, nArch] = await publicarEn(B, h, s, slug, tmp, entradas, ficha);
    } catch (e) {
      if (slug && nuevo) { B.x("DELETE FROM publicaciones WHERE slug=? AND estado='preparando'", slug); B.fs.borrarBajo(`publicaciones/${slug}/`); }
      else if (slug) B.x("UPDATE publicaciones SET estado='error', error=? WHERE slug=?", String(e.message || e).slice(0, 300), slug);
      throw e;
    } finally { B.fs.borrar(tmp); }
    const enlace = `${B.urlPublica() || h.miOrigen()}/p/${slug}/`;
    B.x("UPDATE publicaciones SET paginas=?, archivos=?, bytes=?, estado='publicada', enlace=?, error='', actualizado=? WHERE slug=?", paginas, nArch, total, enlace, ahora(), slug);
    B.actividad(s.usuario, "publicar", `${titulo} → ${slug}`, h.ip());
    const t = trabajoListo(B, "publicar", s.usuario_id, { slug, enlace, local: `/p/${slug}/`, github: false });
    return h.responder(202, { trabajo: t, slug, local: `/p/${slug}/`, enlace });
  }),

  ruta("GET", "/api/publicaciones/disponible", "sesion", (h) => {
    const base = nombreLimpio(h.params.nombre || ""), usados = nombresUsados(h.B), sitio = (h.B.urlPublica() || h.miOrigen()) + "/";
    return h.responder(200, { slug: base, libre: !usados.has(base), sugerido: nombreSugerido(base, usados), sitio, carpeta: "p", enlace: `${sitio}p/${base}/` });
  }),

  ruta("POST", "/api/publicaciones/([a-z0-9-]{1,40})/subir", "sesion", (h, s, slug) => {
    const B = h.B, p = B.uno("SELECT * FROM publicaciones WHERE slug=?", slug);
    if (!p) throw new Falla("Esa publicación no existe.", 404);
    if (p.usuario_id !== s.usuario_id && s.rol !== "admin") throw new Falla("Sólo puedes subir tus propias publicaciones.", 403);
    if (!B.fs.existe(`publicaciones/${slug}/index.html`)) throw new Falla("La copia guardada aquí ya no está; publícala otra vez desde el editor.", 410);
    const enlace = `${B.urlPublica() || h.miOrigen()}/p/${slug}/`;
    B.x("UPDATE publicaciones SET estado='publicada', enlace=?, error='' WHERE slug=?", enlace, slug);
    return h.responder(202, { trabajo: trabajoListo(B, "publicar", s.usuario_id, { slug, enlace, local: `/p/${slug}/`, github: false }), slug });
  }),

  ruta("DELETE", "/api/publicaciones/([a-z0-9-]{1,40})", "sesion", (h, s, slug) => {
    const B = h.B, p = B.uno("SELECT * FROM publicaciones WHERE slug=?", slug);
    if (!p) throw new Falla("Esa publicación no existe.", 404);
    if (p.usuario_id !== s.usuario_id && s.rol !== "admin") throw new Falla("Sólo puedes quitar tus propias publicaciones.", 403);
    B.fs.borrarBajo(`publicaciones/${slug}/`);
    B.x("DELETE FROM publicaciones WHERE slug=?", slug);
    B.actividad(s.usuario, "quitar", slug, h.ip());
    return h.responder(202, { trabajo: trabajoListo(B, "quitar", s.usuario_id, { slug }) });
  }),

  ruta("GET", "/api/trabajos/([A-Za-z0-9_-]{8,40})", "sesion", (h, s, tid) => {
    const r = h.B.uno("SELECT * FROM trabajos WHERE id=?", tid);
    if (!r || (r.usuario_id !== s.usuario_id && s.rol !== "admin")) throw new Falla("Ese trabajo no existe (o ya pasó mucho tiempo).", 404);
    return h.responder(200, JSON.parse(r.datos));
  }),
];

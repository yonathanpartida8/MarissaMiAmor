/**
 * Los archivos del servidor (fotos, stickers, audios, la nube, detallitos, publicaciones) guardados DENTRO
 * de la base SQLite del Durable Object, en pedazos de 2 MB. Las rutas son las mismas que usaba servidor.py
 * en ~/librito-datos (así traer los datos de Termux es copiar tal cual).
 */
import { Falla, ahora } from "./util.js";

export const PARTE = 2 * 1024 * 1024;

export const ESQUEMA_FS = `
CREATE TABLE IF NOT EXISTS fs(ruta TEXT PRIMARY KEY, tam INTEGER NOT NULL, partes INTEGER NOT NULL, t REAL);
CREATE TABLE IF NOT EXISTS fs_partes(ruta TEXT NOT NULL, n INTEGER NOT NULL, datos BLOB, PRIMARY KEY(ruta, n));
`;

const siguiente = (p) => p.slice(0, -1) + String.fromCharCode(p.charCodeAt(p.length - 1) + 1);
const bytes = (v) => (v instanceof Uint8Array ? v : v instanceof ArrayBuffer ? new Uint8Array(v) : new Uint8Array(v || 0));

export class FS {
  constructor(sql) { this.sql = sql; }

  _q(s, ...a) { return this.sql.exec(s, ...a).toArray(); }

  info(ruta) { return this._q("SELECT tam, partes, t FROM fs WHERE ruta=?", ruta)[0] || null; }
  existe(ruta) { return !!this.info(ruta); }
  tam(ruta) { const i = this.info(ruta); return i ? i.tam : -1; }

  borrar(ruta) {
    this.sql.exec("DELETE FROM fs_partes WHERE ruta=?", ruta);
    this.sql.exec("DELETE FROM fs WHERE ruta=?", ruta);
  }

  /** Todo lo que está bajo una carpeta («detallitos/abc/»). */
  borrarBajo(prefijo) {
    if (!prefijo.endsWith("/")) prefijo += "/";
    const hasta = siguiente(prefijo);
    this.sql.exec("DELETE FROM fs_partes WHERE ruta>=? AND ruta<?", prefijo, hasta);
    this.sql.exec("DELETE FROM fs WHERE ruta>=? AND ruta<?", prefijo, hasta);
  }

  listar(prefijo) {
    if (!prefijo.endsWith("/")) prefijo += "/";
    return this._q("SELECT ruta, tam, t FROM fs WHERE ruta>=? AND ruta<? ORDER BY ruta", prefijo, siguiente(prefijo));
  }

  tamBajo(prefijo) {
    if (!prefijo.endsWith("/")) prefijo += "/";
    return this._q("SELECT COALESCE(SUM(tam),0) n FROM fs WHERE ruta>=? AND ruta<?", prefijo, siguiente(prefijo))[0].n;
  }

  escribir(ruta, datos) {
    datos = bytes(datos);
    this.borrar(ruta);
    let n = 0;
    for (let i = 0; i < datos.length; i += PARTE, n++) {
      this.sql.exec("INSERT INTO fs_partes(ruta, n, datos) VALUES(?,?,?)", ruta, n, datos.slice(i, i + PARTE).buffer);
    }
    this.sql.exec("INSERT INTO fs(ruta, tam, partes, t) VALUES(?,?,?,?)", ruta, datos.length, n, ahora());
    return datos.length;
  }

  escribirTexto(ruta, texto) { return this.escribir(ruta, new TextEncoder().encode(texto)); }

  /** Agrega al final (las subidas por partes). */
  anexar(ruta, datos) {
    datos = bytes(datos);
    const i = this.info(ruta);
    if (!i) return this.escribir(ruta, datos);
    let tam = i.tam, n = i.partes, off = 0;
    const resto = tam % PARTE;
    if (resto && n) {
      const ult = this._q("SELECT datos FROM fs_partes WHERE ruta=? AND n=?", ruta, n - 1)[0];
      const viejo = new Uint8Array(ult.datos);
      const cabe = Math.min(PARTE - viejo.length, datos.length);
      const junto = new Uint8Array(viejo.length + cabe);
      junto.set(viejo);
      junto.set(datos.subarray(0, cabe), viejo.length);
      this.sql.exec("UPDATE fs_partes SET datos=? WHERE ruta=? AND n=?", junto.buffer, ruta, n - 1);
      off = cabe;
    }
    for (; off < datos.length; off += PARTE, n++) {
      this.sql.exec("INSERT INTO fs_partes(ruta, n, datos) VALUES(?,?,?)", ruta, n, datos.slice(off, off + PARTE).buffer);
    }
    tam += datos.length;
    this.sql.exec("UPDATE fs SET tam=?, partes=?, t=? WHERE ruta=?", tam, n, ahora(), ruta);
    return tam;
  }

  leer(ruta) {
    const i = this.info(ruta);
    if (!i) return null;
    return this.leerRango(ruta, 0, i.tam, i);
  }

  leerTexto(ruta) { const b = this.leer(ruta); return b ? new TextDecoder().decode(b) : null; }
  leerJson(ruta) { try { const t = this.leerTexto(ruta); return t == null ? null : JSON.parse(t); } catch (e) { return null; } }

  /** n bytes desde «ini» (síncrono: sirve para leer un .zip por dentro). */
  leerRango(ruta, ini, n, info = null) {
    const i = info || this.info(ruta);
    if (!i) return null;
    n = Math.max(0, Math.min(n, i.tam - ini));
    const out = new Uint8Array(n);
    if (!n) return out;
    const p0 = Math.floor(ini / PARTE), p1 = Math.floor((ini + n - 1) / PARTE);
    for (const r of this._q("SELECT n, datos FROM fs_partes WHERE ruta=? AND n>=? AND n<=? ORDER BY n", ruta, p0, p1)) {
      const d = new Uint8Array(r.datos), base = r.n * PARTE;
      const a = Math.max(ini, base), b = Math.min(ini + n, base + d.length);
      if (b > a) out.set(d.subarray(a - base, b - base), a - ini);
    }
    return out;
  }

  /** Un flujo para mandarlo sin cargarlo todo en memoria (videos, audios, .zip). */
  flujo(ruta, ini = 0, fin = null) {
    const i = this.info(ruta);
    if (!i) return null;
    fin = fin == null ? i.tam : Math.min(fin, i.tam);
    let pos = ini;
    const fs = this;
    return new ReadableStream({
      pull(c) {
        if (pos >= fin) { c.close(); return; }
        const n = Math.min(PARTE - (pos % PARTE), fin - pos);
        c.enqueue(fs.leerRango(ruta, pos, n, i));
        pos += n;
      },
    }, { highWaterMark: 1 });
  }

  /** Para escribir un archivo a pedacitos (lo que llega de Termux): escribir(bytes)… y cerrar(). */
  escritor(ruta) {
    this.borrar(ruta);
    this.sql.exec("INSERT INTO fs(ruta, tam, partes, t) VALUES(?,?,?,?)", ruta, 0, 0, ahora());
    const buf = new Uint8Array(PARTE);
    let lleno = 0, tam = 0, n = 0;
    const vaciar = () => {
      if (!lleno) return;
      this.sql.exec("INSERT INTO fs_partes(ruta, n, datos) VALUES(?,?,?)", ruta, n++, buf.slice(0, lleno).buffer);
      lleno = 0;
    };
    return {
      escribir: (v) => {
        v = bytes(v);
        tam += v.length;
        for (let off = 0; off < v.length;) {
          const k = Math.min(PARTE - lleno, v.length - off);
          buf.set(v.subarray(off, off + k), lleno);
          lleno += k;
          off += k;
          if (lleno === PARTE) vaciar();
        }
      },
      cerrar: () => { vaciar(); this.sql.exec("UPDATE fs SET tam=?, partes=?, t=? WHERE ruta=?", tam, n, ahora(), ruta); return tam; },
    };
  }

  /** Guarda lo que llega por un flujo (el cuerpo de un pedido), en pedazos. «max»: tope en bytes. */
  async escribirFlujo(ruta, flujo, max = Infinity, alAvanzar = null) {
    this.borrar(ruta);
    this.sql.exec("INSERT INTO fs(ruta, tam, partes, t) VALUES(?,?,?,?)", ruta, 0, 0, ahora());
    if (!flujo) return 0;
    const r = flujo.getReader();
    let buf = new Uint8Array(PARTE), lleno = 0, tam = 0, n = 0;
    const vaciar = () => {
      if (!lleno) return;
      this.sql.exec("INSERT INTO fs_partes(ruta, n, datos) VALUES(?,?,?)", ruta, n++, buf.slice(0, lleno).buffer);
      lleno = 0;
    };
    try {
      for (;;) {
        const { done, value } = await r.read();
        if (done) break;
        let v = bytes(value), off = 0;
        tam += v.length;
        if (tam > max) throw new Falla("Pesa demasiado.", 413);
        while (off < v.length) {
          const k = Math.min(PARTE - lleno, v.length - off);
          buf.set(v.subarray(off, off + k), lleno);
          lleno += k;
          off += k;
          if (lleno === PARTE) vaciar();
        }
        alAvanzar?.(tam);
      }
      vaciar();
      this.sql.exec("UPDATE fs SET tam=?, partes=?, t=? WHERE ruta=?", tam, n, ahora(), ruta);
      return tam;
    } catch (e) {
      try { r.cancel(); } catch (x) { /* nada */ }
      this.borrar(ruta);
      throw e;
    }
  }

  /** Lo deja de «tam» bytes (para reescribir el final de un .zip). */
  truncar(ruta, tam) {
    const i = this.info(ruta);
    if (!i || tam >= i.tam) return;
    const n = Math.ceil(tam / PARTE);
    this.sql.exec("DELETE FROM fs_partes WHERE ruta=? AND n>=?", ruta, n);
    const resto = tam % PARTE;
    if (resto && n) {
      const ult = this._q("SELECT datos FROM fs_partes WHERE ruta=? AND n=?", ruta, n - 1)[0];
      this.sql.exec("UPDATE fs_partes SET datos=? WHERE ruta=? AND n=?", new Uint8Array(ult.datos).slice(0, resto).buffer, ruta, n - 1);
    }
    this.sql.exec("UPDATE fs SET tam=?, partes=?, t=? WHERE ruta=?", tam, n, ahora(), ruta);
  }

  mover(de, a) {
    if (de === a) return;
    this.borrar(a);
    this.sql.exec("UPDATE fs_partes SET ruta=? WHERE ruta=?", a, de);
    this.sql.exec("UPDATE fs SET ruta=? WHERE ruta=?", a, de);
  }

  copiar(de, a) {
    if (de === a) return;
    this.borrar(a);
    this.sql.exec("INSERT INTO fs_partes(ruta, n, datos) SELECT ?, n, datos FROM fs_partes WHERE ruta=?", a, de);
    this.sql.exec("INSERT INTO fs(ruta, tam, partes, t) SELECT ?, tam, partes, ? FROM fs WHERE ruta=?", a, ahora(), de);
  }

  /** La huella SHA-256 de un archivo guardado (sin cargarlo entero). */
  async huella(ruta) {
    const i = this.info(ruta);
    if (!i) return "";
    const ds = new crypto.DigestStream("SHA-256");
    const w = ds.getWriter();
    for (let p = 0; p < i.partes; p++) {
      const r = this._q("SELECT datos FROM fs_partes WHERE ruta=? AND n=?", ruta, p)[0];
      await w.write(new Uint8Array(r.datos));
    }
    await w.close();
    return [...new Uint8Array(await ds.digest)].map((x) => x.toString(16).padStart(2, "0")).join("");
  }
}

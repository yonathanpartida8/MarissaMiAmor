#!/usr/bin/env python3
"""
Mudanza de M.YNTHN: de Termux a Cloudflare, de una vez y para siempre.

En Termux (una sola vez):
    curl -fsSL https://raw.githubusercontent.com/yonathanpartida8/MarissaMiAmor/claude/interactive-love-book-redesign-5p93fv/servidor/mudar.py -o ~/mudar.py && python ~/mudar.py

Qué hace:
  1. Lee ~/librito-datos (no hace falta que el servidor esté prendido ni el túnel).
  2. Te pide la contraseña de la cuenta del dueño (no se guarda en ningún lado).
  3. Manda a Cloudflare la base (cuentas, sesiones, chats, casita, mesecitos…) y luego cada archivo
     (fotos, stickers, audios, la nube, detallitos, publicaciones y la copia más nueva de cada proyecto).
  4. Apaga el servidor de Termux, lo deja «relevado» (ya no se vuelve a prender) y quita el arranque
     automático. Tus datos en el teléfono NO se borran: quedan ahí como respaldo.
Sólo usa Python (lo que ya tenías para el servidor): nada que instalar.
"""
import base64
import getpass
import hashlib
import hmac
import io
import json
import os
import signal
import sqlite3
import sys
import tarfile
import tempfile
import time
import urllib.error
import urllib.parse
import urllib.request

DESTINO = (sys.argv[1] if len(sys.argv) > 1 else "https://marissamiamor.yonathanpartida8.workers.dev").rstrip("/")
DATOS = os.path.abspath(os.path.expanduser(os.environ.get("LIBRITO_DATOS", "~/librito-datos")))
DUENO = "yonathanpg"
CARPETAS = ("nube/", "fotos/", "mensajitos-media/", "detallitos/", "proyectos/", "publicaciones/")
PARTE = 16 * 1024 * 1024
ROSA, VERDE, AMA, GRIS, NEG, FIN = "\033[38;5;205m", "\033[32m", "\033[33m", "\033[90m", "\033[1m", "\033[0m"


def dice(t):
    print(f"{ROSA}♥{FIN} {t}", flush=True)


def bien(t):
    print(f"{VERDE}✓{FIN} {t}", flush=True)


def mal(t):
    print(f"{AMA}!{FIN} {t}", flush=True)
    sys.exit(1)


def verificar(contrasena, guardado):
    try:
        p = guardado.split("$")
        b = contrasena.encode("utf-8")
        if p[0] == "scrypt":
            n, r, q, sal, h = int(p[1]), int(p[2]), int(p[3]), base64.b64decode(p[4]), base64.b64decode(p[5])
            otro = hashlib.scrypt(b, salt=sal, n=n, r=r, p=q, dklen=len(h))
        elif p[0] == "pbkdf2":
            it, sal, h = int(p[1]), base64.b64decode(p[2]), base64.b64decode(p[3])
            otro = hashlib.pbkdf2_hmac("sha256", b, sal, it)
        else:
            return False
        return hmac.compare_digest(otro, h)
    except (ValueError, IndexError, TypeError, AttributeError):
        return False


def pedir(metodo, ruta, datos=None, cab=None, intentos=6):
    """Un pedido a Cloudflare (con reintentos si se corta el internet)."""
    for i in range(intentos):
        req = urllib.request.Request(DESTINO + ruta, data=datos, method=metodo, headers={"User-Agent": "librito-mudanza", **(cab or {})})
        try:
            with urllib.request.urlopen(req, timeout=300) as r:
                t = r.read()
                return json.loads(t) if t else {}
        except urllib.error.HTTPError as e:
            try:
                d = json.loads(e.read() or b"{}")
            except ValueError:
                d = {}
            if e.code in (409,) and "tengo" in d:
                return {"_conflicto": True, **d}
            if e.code >= 500 and i < intentos - 1:
                time.sleep(3 * (i + 1))
                continue
            mal(d.get("error") or f"Cloudflare contestó {e.code}.")
        except (urllib.error.URLError, OSError) as e:
            if i < intentos - 1:
                print(f"{GRIS}   (se cortó la conexión, lo vuelvo a intentar…){FIN}", flush=True)
                time.sleep(3 * (i + 1))
                continue
            mal(f"No hay conexión con Cloudflare ({getattr(e, 'reason', e)}). Revisa el internet y vuelve a correr la mudanza.")


def foto_de_la_base():
    """Una copia en caliente de la base (sirve aunque el servidor esté prendido)."""
    fd, tmp = tempfile.mkstemp(suffix=".db")
    os.close(fd)
    src = sqlite3.connect(os.path.join(DATOS, "librito.db"))
    dst = sqlite3.connect(tmp)
    src.backup(dst)
    dst.close()
    src.close()
    with open(tmp, "rb") as f:
        b = f.read()
    os.unlink(tmp)
    return b


def proyectos_que_van(db):
    """De cada proyecto, sólo su copia completa más nueva (así cabe holgado en lo gratis de Cloudflare)."""
    try:
        filas = db.execute("SELECT * FROM proyectos").fetchall()
        cols = [c[0] for c in db.execute("SELECT * FROM proyectos LIMIT 0").description]
    except sqlite3.DatabaseError:
        return set()
    mejor = {}
    for f in filas:
        p = dict(zip(cols, f))
        k = (p.get("usuario_id"), p.get("clave") or p.get("nombre"))
        if k not in mejor or (p.get("creado") or 0) > (mejor[k].get("creado") or 0):
            mejor[k] = p
    return {("proyectos/" + p["ruta"]) if p.get("ruta") else f"proyectos/{p['usuario_id']}/{p['id']}.zip" for p in mejor.values()}


def apagar_termux():
    """Apaga el servidor de aquí y lo deja relevado: ya no se vuelve a prender (ni al encender el teléfono)."""
    ruta = os.path.join(DATOS, "config.json")
    try:
        with open(ruta, encoding="utf-8") as f:
            aj = json.load(f)
    except (OSError, ValueError):
        aj = {}
    aj["relevado"] = {"en": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "ip": "", "a": DESTINO}
    aj["forzar_anuncio"] = False
    aj["anunciar"] = False
    tmp = ruta + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(aj, f, ensure_ascii=False, indent=1)
    os.replace(tmp, ruta)
    try:
        with open(os.path.join(DATOS, "servidor.pid")) as f:
            pid = int(f.read().strip() or 0)
        with open(f"/proc/{pid}/cmdline", "rb") as f:
            if b"servidor.py" in f.read():
                os.kill(pid, signal.SIGTERM)
                bien("El servidor de Termux se apagó.")
    except (OSError, ValueError):
        pass
    arranque = os.path.expanduser("~/.termux/boot/librito")
    if os.path.exists(arranque):
        os.unlink(arranque)
        bien("Ya no se prende solo al encender el teléfono.")


def main():
    print(f"\n{NEG}{ROSA}M.YNTHN se muda a Cloudflare{FIN}\n{GRIS}   {DESTINO}{FIN}\n")
    base_ruta = os.path.join(DATOS, "librito.db")
    if not os.path.exists(base_ruta):
        mal(f"No encuentro los datos del servidor en {DATOS} (¿usaste otra carpeta? ponla en LIBRITO_DATOS).")
    sal = pedir("GET", "/api/salud")
    if not sal.get("cloudflare"):
        mal("Esa dirección no es el M.YNTHN de Cloudflare.")
    db = sqlite3.connect(f"file:{base_ruta}?mode=ro", uri=True)
    fila = db.execute("SELECT hash FROM usuarios WHERE usuario=?", (DUENO,)).fetchone()
    if not fila:
        mal(f"En esta base no está la cuenta del dueño ({DUENO}).")
    for intento in range(3):
        contrasena = getpass.getpass(f"Contraseña de la cuenta del dueño ({DUENO}): ")
        if verificar(contrasena, fila[0]):
            break
        print(f"{AMA}!{FIN} Esa no es. ", flush=True)
    else:
        mal("Demasiados intentos.")
    van = proyectos_que_van(db)
    db.close()

    dice("Mandando las cuentas, los chats, la casita y todo lo demás…")
    paquete = io.BytesIO()
    with tarfile.open(fileobj=paquete, mode="w") as tar:
        datos = foto_de_la_base()
        info = tarfile.TarInfo("librito.db")
        info.size = len(datos)
        tar.addfile(info, io.BytesIO(datos))
        for nombre in ("config.json", "llave.bin", "secretos.bin"):
            p = os.path.join(DATOS, nombre)
            if os.path.isfile(p):
                tar.add(p, arcname=nombre, recursive=False)
    clave = base64.b64encode(contrasena.encode("utf-8")).decode()
    r = pedir("POST", "/api/dueno/recibir", paquete.getvalue(), {"Content-Type": "application/x-tar", "X-Mudanza-Usuario": DUENO, "X-Mudanza-Clave": clave})
    token = r["token"]
    filas = r.get("filas") or {}
    bien(f"Llegaron {filas.get('usuarios', 0)} cuentas, {filas.get('mensajes', 0)} mensajitos y la casita" + (" (y la llave de las notificaciones)" if r.get("avisos") else "") + ".")

    archivos = []
    for raiz, carpetas, nombres in os.walk(DATOS):
        rel_raiz = os.path.relpath(raiz, DATOS).replace(os.sep, "/")
        for n in nombres:
            p = os.path.join(raiz, n)
            rel = (n if rel_raiz == "." else rel_raiz + "/" + n)
            if os.path.islink(p) or not rel.startswith(CARPETAS) or rel.startswith("nube/tmp"):
                continue
            if rel.startswith("proyectos/") and rel not in van:
                continue
            archivos.append((rel, p, os.path.getsize(p)))
    total = sum(t for _, _, t in archivos)
    dice(f"Mandando {len(archivos)} archivos ({total / 1048576:.1f} MB): fotos, stickers, audios, la nube y los detallitos…")
    hecho = 0
    for i, (rel, p, tam) in enumerate(archivos, 1):
        cab = {"X-Mudanza": token, "Content-Type": "application/octet-stream"}
        q = lambda desde: "/api/dueno/recibir/archivo?" + urllib.parse.urlencode({"ruta": rel, "desde": desde, "tam": tam})
        if tam == 0:
            pedir("PUT", q(0), b"", cab)
        with open(p, "rb") as f:
            desde = 0
            while desde < tam:
                f.seek(desde)
                trozo = f.read(PARTE)
                r = pedir("PUT", q(desde), trozo, cab)
                if r.get("_conflicto"):
                    desde = int(r.get("tengo") or 0)
                    continue
                desde = int(r.get("tengo") or desde + len(trozo))
                print(f"\r{GRIS}   {i}/{len(archivos)} · {(hecho + desde) / 1048576:.1f} de {total / 1048576:.1f} MB{FIN}   ", end="", flush=True)
        hecho += tam
    print()
    r = pedir("POST", "/api/dueno/recibir/fin", b"{}", {"X-Mudanza": token, "Content-Type": "application/json"})
    bien(f"Todo llegó a Cloudflare: {r.get('usuarios', 0)} cuentas, {r.get('mensajes', 0)} mensajitos, {r.get('archivos', 0)} archivos ({r.get('mb', 0)} MB).")
    apagar_termux()
    print(f"\n{NEG}Listo.{FIN} Desde ahora M.YNTHN vive en {DESTINO}")
    print(f"{GRIS}   Ya puedes cerrar Termux. Tus datos siguen en {DATOS} como respaldo (bórralos cuando quieras).{FIN}\n")


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\nSe canceló. No pasó nada malo: vuelve a correr la mudanza cuando quieras.")

"""(Fase 130) Fabrica EditorDev/assets/sonidos/: los sonidos de la casita, a partir de grabaciones reales de dominio público.

    python3 herramientas/sonidos-reales/hacer.py [nombre nombre…]      (sin nombres: todos)

La primera vez baja las grabaciones (FSD50K, sólo las CC0) a una carpeta temporal (SONIDOS_TALLER, o herramientas/…/.grabaciones).
Deja los .mp3, `indice.json` (dónde empieza cada variante, su volumen, su eco) y CREDITOS.md con autor y liga de cada una.
Necesita ffmpeg y: pip install numpy scipy soundfile pyworld
"""
import json, os, re, subprocess, sys, tempfile, time, urllib.request, concurrent.futures as cf
import numpy as np, soundfile as sf
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI)
from taller import *; from recetas import R, AVISOS, CANCIONES, PIEZAS; import mexico, orquesta, voces
TALLER = os.environ.get("SONIDOS_TALLER", os.path.join(AQUI, ".grabaciones")); SALE = os.environ.get("SONIDOS_SALE", os.path.join(AQUI, "..", "..", "EditorDev", "assets", "sonidos"))
FUENTE = "https://huggingface.co/datasets/Fhrozen/FSD50k/resolve/main/clips/%s/%s.wav"
FICHAS = json.load(open(os.path.join(AQUI, "fichas.json")))   # número → [título, autor, dev|eval], todas CC0
USADAS = {}
BASICOS = (361576, 361580, 361573, 361579, 361578, 361584, 352735, 361585, 388692, 388693, 44865, 330296, 392398, 392402, 392403, 392396, 316041, 409435, 316016, 316010, 316084)


def baja(i):
    i = str(i); p = os.path.join(TALLER, i + ".wav")
    if i not in FICHAS: raise SystemExit(f"{i} no está en fichas.json (¿es CC0?)")
    if not os.path.exists(p):
        os.makedirs(TALLER, exist_ok=True)
        for n in range(6):
            try: d = urllib.request.urlopen(FUENTE % (FICHAS[i][2], i), timeout=30).read(); open(p, "wb").write(d); break
            except Exception as e: err = e; time.sleep(2 + n * 4)
        else: raise err
    return p


def trae(i): USADAS.setdefault(ACTUAL[0], set()).add(str(i)); return lee(baja(i))


ACTUAL = [""]
# Lo más alto que puede llegar un pico al tocarse (los demás, 0.42; los pasitos, 0.16).
TECHO = {"pistola": .5, "escopeta": .55, "casquillo": .2, "trueno": .5, "trueno-lejos": .3, "pum": .5, "vidrio": .4, "correr": .2, "pasto": .14, "brinco": .28, "clic": .22, "tic": .18, "interruptor": .26, "pop": .3, "teclado": .2, "laptop": .22, "hoja": .24, "libro": .28, "carta": .3, "cerrar": .32, "puerta-cuarto": .36, "tele": .24, "beso": .34, "comer": .26, "soltar": .34, "aleteo": .3, "tostador": .34, "achis": .38, "chocalas": .5, "golpe-suave": .36, "almohada": .32, "bebida": .32}


def forma(x, f):
    n = len(x); t = np.linspace(0, 1, n)
    return x * {"sube": np.sin(np.pi * t ** 1.5) ** 1.2, "ola": np.sin(np.pi * t) ** .8 * (1 - .35 * np.sin(np.pi * t * 3) ** 2), "baja": np.minimum(1, t * 30) * (1 - t) ** 1.8}[f]


def viste(x, k):
    if k.get("ruido", 10) and "forma" not in k: x = limpia(x, k.get("ruido", 10))
    if k.get("hp"): x = filtro(x, "high", k["hp"])
    if k.get("lp"): x = filtro(x, "low", k["lp"])
    for f, g in k.get("eq", []): x = campana(x, f, g)
    if k.get("st"): x = tono(x, k["st"])
    if k.get("liso"):   # tela: sin tronidos (lo que brinca de golpe se empareja; queda el puro roce)
        from scipy.ndimage import uniform_filter1d
        e = np.sqrt(uniform_filter1d(x ** 2, int(SR * .006)) + 1e-9); g = np.sqrt(uniform_filter1d(x ** 2, int(SR * .12)) + 1e-9); x = x * np.minimum(1, (g / e)) ** 1.1 / g ** .6
    if k.get("forma"): x = forma(x / (np.sqrt(np.mean(x ** 2)) * 6 + 1e-9), k["forma"])
    return x


def recorta(x, k):
    """Quita el silencio de antes y de después."""
    e = np.abs(x); u = e.max() * db(-38); q = np.flatnonzero(e > u); return x[max(0, q[0] - int(SR * .004)): min(len(x), q[-1] + int(SR * .05))] if len(q) else x


def plana(x, seg=1.5):
    """Un ambiente parejo: lo que se asoma de golpe (un claxon, un ladrido, alguien) baja al nivel de lo demás."""
    from scipy.ndimage import uniform_filter1d, percentile_filter
    h = 1024; e = np.sqrt(uniform_filter1d(x ** 2, h * 4)[::h] + 1e-12); m = percentile_filter(e, 35, size=max(3, int(seg * 4 * SR / h))); g = np.minimum(1, (m * 1.25 / e)) ** .85
    return x * np.interp(np.arange(len(x)), np.arange(len(g)) * h, uniform_filter1d(g, 5))


def cocina(r, k0=None):
    """Una receta → lista de variantes (cada una, un arreglo mono)."""
    k0 = k0 or {}; q = r[0]
    if q == "E":
        _, ids, n, k = r; k = {**k0, **k}; o = []; ids = list(ids); por = -(-n // len(ids))
        for i in ids:
            x = viste(trae(i), k); ev = eventos(x, k.get("um", -24), k.get("hueco", .07), .008, maximo=k.get("max", .5))
            if k.get("salta"): ev = ev[k["salta"]:] + ev[: k["salta"]]
            if k.get("fin"): ev = ev[-1:]
            for a, b, p in elige(x, ev, por) if not k.get("salta") else ev[:por]:
                y = x[a: min(b, a + int(SR * k.get("max", .5)))]; o.append(orillas(y / (np.abs(y).max() + 1e-9), .001, k.get("sale", min(.08, len(y) / SR * .4))))
        return o[:n] if len(ids) == 1 or len(o) <= n else o[:: max(1, len(o) // n)][:n]
    if q == "C":
        _, i, a, b, k = r; k = {**k0, **k}; x = trae(i); x = x[int(SR * a): int(SR * b) if b else None]; x = viste(x, k)
        if "forma" not in k and not k.get("entra"): x = recorta(x, k)
        return [orillas(x / (np.abs(x).max() + 1e-9), k.get("entra", .002), k.get("sale", min(.25, len(x) / SR * .3)))]
    if q == "V":
        k = {**k0, **r[2]}; return [y for s in r[1] for y in cocina(s, k)]
    if q == "S":
        k = {**k0, **r[2]}; cs = [(t, cocina(s, k)[0] * v) for t, s, v in r[1]]; n = max(int(SR * t) + len(x) for t, x in cs); o = np.zeros(n)
        for t, x in cs: o[int(SR * t): int(SR * t) + len(x)] += x
        return [o]
    if q == "A":   # aleteo: el mismo roce, picado muy rapidito y cada vez más lejos
        _, i, a, n, k = r; x = viste(trae(i)[int(SR * a): int(SR * (a + 1.4))], k); o = np.zeros(int(SR * 1.2)); t = .01
        for j in range(n):
            y = forma(x[int(SR * .1 * j): int(SR * (.1 * j + .075))], "sube"); y /= np.abs(y).max() + 1e-9; s = int(SR * t); y = y[: max(0, len(o) - s)]; o[s: s + len(y)] += y * (1 - .7 * j / n) * (1 if j % 2 else .7); t += .075 + .004 * j
        return [o]
    if q == "8":   # la consola de juegos: ondas cuadradas como las de un cartucho, suaves y con su teclita
        o = np.zeros(int(SR * .62)); t = np.arange(int(SR * .5)) / SR
        for j, m in enumerate(r[1]): y = sum(np.sin(2 * np.pi * 440 * 2 ** ((m - 69) / 12) * h * t) / h for h in (1, 3, 5, 7, 9)) * np.exp(-t * (9 if j == 3 else 26)); s = int(SR * .075 * j); y = y[: len(o) - s]; o[s: s + len(y)] += y * .5
        return [orillas(filtro(o, "low", 7000), .002, .1)]
    raise ValueError(q)


def ambiente(r):
    """Un bucle redondo: el final ya trae el principio encima."""
    _, ids, dura, k = r; xs = []
    for i in ids:
        x = trae(i); x = x[int(SR * .4): -int(SR * .4)] if not k.get("de") else x[int(SR * k["de"][0]): int(SR * k["de"][1])]
        if k.get("hp"): x = filtro(x, "high", k["hp"])
        if k.get("lp"): x = filtro(x, "low", k["lp"])
        for f, g in k.get("eq", []): x = campana(x, f, g)
        x = plana(x, 1.5 if k.get("plano") else 3) if not k.get("seco") else x; xs.append(x / np.sqrt(np.mean(x ** 2)) * .1)
    c = int(SR * k.get("cruce", 3)); N = int(SR * dura); y = cama(xs, dura + 3) if not k.get("seco") else np.stack([xs[0], xs[0]], 1); n = min(N, len(y) - c); f = np.linspace(0, np.pi / 2, c)[:, None]; o = y[:n].copy(); o[:c] = o[:c] * np.sin(f) + y[n: n + c] * np.cos(f); return o


def guarda(nombre, partes, lufs, ex, lazo=False):
    """A mp3 de buena calidad. Se guarda fuerte (para no perder detalle) y se apunta cuánto hay que bajarle al tocarlo."""
    n = np.mean([10 ** (fuerza(p if len(p) > SR * .4 else np.pad(p, (0, int(SR * .4)) if p.ndim == 1 else ((0, int(SR * .4)), (0, 0)))) / 10) for p in partes]) if not lazo else 10 ** (fuerza(partes[0], 1.5, "prom") / 10)
    n = 10 * np.log10(n); partes = [p if lazo else p * db(np.clip(n - fuerza(np.pad(p, [(0, int(SR * .4))] + [(0, 0)] * (p.ndim - 1))), -9, 9)) for p in partes]
    if not lazo:
        # Un golpecito corto puede medir «bajito» en promedio y aun así traer un pico que truena: cada uno tiene su techo.
        t = TECHO.get(nombre, .16 if nombre.startswith("paso") else .42); g0 = db(lufs - n); q = []
        for p in partes: m = np.abs(p).max() * g0 / t; p = p * min(1, max(1 / m, 1) if m <= 1 else db(5) / m) if m > db(5) else p; q.append(tope(p, 20 * np.log10(t / g0)) if m > 1 else p)
        partes = q
    pico = max(np.abs(p).max() for p in partes); sube = -2.0 - 20 * np.log10(pico)
    if lazo:
        x = partes[0]; c = int(SR * .25); y = np.concatenate([x[-c:], x, x[:c]]); info = {"b": [.25, round(.25 + len(x) / SR, 5)]}
    else: y, t = pega(partes); info = {"v": t}
    y = tope(y * db(sube), -1.5); info = {"a": nombre + ".mp3", **info, "g": round(float(db(lufs - n - sube)), 4), **ex}
    if not lazo: a = np.abs(y).max(1) if y.ndim > 1 else np.abs(y); info["o"] = round(float(np.argmax(a >= .012)) / SR, 4)
    with tempfile.TemporaryDirectory() as d:
        w = os.path.join(d, "x.wav"); sf.write(w, y, SR, subtype="PCM_24"); est = y.ndim > 1
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", w, "-c:a", "libmp3lame", "-b:a", ("128k" if nombre.startswith("mexico-") else "160k" if est else "112k"), "-map_metadata", "-1", os.path.join(SALE, nombre + ".mp3")], check=True)
    return info, y, lufs


def uno(n):
    ACTUAL[0] = n
    if n in R:
        r, lufs, ex = R[n]
        if r[0] == "L": i, y, _ = guarda(n, [ambiente(r)], lufs, ex, True)
        else: i, y, _ = guarda(n, [p for p in cocina(r) if len(p) > 200], lufs, ex)
    elif n in PIEZAS:
        ids = {str(k) for k in FICHAS if re.match(r"(Harp|Marimba|Glockenspiel|Violin Section|Cello Section|Viola Section|Flute|Trumpet|Tuba) - |Standup_Bass|Celesta", FICHAS[k][0])} | {str(k) for k in BASICOS} | set(mexico.IDS)
        with cf.ThreadPoolExecutor(5) as e: list(e.map(baja, ids))
        USADAS.setdefault("instrumentos", set()).update(ids); i, y, _ = guarda(n, [getattr(mexico.Mexico(TALLER, {k: FICHAS[k][0] for k in ids}), PIEZAS[n][0])()], PIEZAS[n][1], {"l": 1}, True)
    elif n in voces.VOCES: i, y, _ = guarda(n, voces.hace(trae, n), -24, dict(t=0, r=.3, hz=voces.VOCES[n][0]))
    else:
        ids = {str(k) for k in FICHAS if re.match(r"(Harp|Marimba|Glockenspiel|Violin Section|Cello Section|Viola Section|Flute|Trumpet) - |Standup_Bass|Celesta", FICHAS[k][0])} | {str(k) for k in BASICOS}
        with cf.ThreadPoolExecutor(5) as e: list(e.map(baja, ids))
        O = orquesta.Orquesta(TALLER, {k: FICHAS[k][0] for k in ids}); USADAS.setdefault("instrumentos", set()).update(ids)
        if n in CANCIONES: i, y, _ = guarda(n, [getattr(O, CANCIONES[n][0])()], CANCIONES[n][1], {"l": 1}, True)
        elif n == "guitarra": i, y, _ = guarda(n, list(O.guitarra()), -23, dict(t=0, r=.3))
        elif n == "piano":
            ms = sorted(m for m in O.piano.n if m < 97); ps = [orillas(O.piano.toca(m, 2.2, .9, .8) * 1.0, .001, .9) for m in ms]; i, y, _ = guarda(n, ps, -23, dict(t=0, r=.35, notas=ms))
        else: i, y, _ = guarda(n, O.avisos()[n], AVISOS[n], dict(t=0, r=0))
    return n, i, {k: sorted(v) for k, v in USADAS.items()}


if __name__ == "__main__":
    os.makedirs(SALE, exist_ok=True); todos = list(R) + list(AVISOS) + list(CANCIONES) + list(PIEZAS) + ["guitarra", "piano"] + list(voces.VOCES); pide = sys.argv[1:] or todos
    j = os.path.join(SALE, "indice.json"); I = json.load(open(j)) if os.path.exists(j) else {}; c = os.path.join(AQUI, "usadas.json"); U = json.load(open(c)) if os.path.exists(c) else {}
    with cf.ProcessPoolExecutor(3) as e:
        for f in cf.as_completed({e.submit(uno, n): n for n in pide}):
            try: n, i, u = f.result(); I[n] = i; U.update({k: v for k, v in u.items() if k in (n, "instrumentos")})
            except Exception as x: print("MAL", x, file=sys.stderr); import traceback; traceback.print_exception(x)
    I = {k: I[k] for k in sorted(I) if k in todos}; json.dump(I, open(j, "w"), separators=(",", ":")); json.dump(dict(sorted(U.items())), open(c, "w"), indent=0)
    A = {}
    for n, l in U.items():
        for i in l: A.setdefault(i, []).append(n)
    with open(os.path.join(SALE, "CREDITOS.md"), "w") as f:
        f.write("# De dónde salen estos sonidos\n\nGrabaciones reales de **dominio público (CC0 1.0)**, reunidas en el conjunto FSD50K (Universitat Pompeu Fabra) a partir de Freesound. No hace falta dar crédito, pero aquí va, con cariño, para quienes las grabaron. Se recortaron, limpiaron y nivelaron con `herramientas/sonidos-reales/`. Los avisos y las canciones son composiciones propias tocadas con esos instrumentos (en el organillo, además, «La cucaracha», y en la banda, el arranque del «Jarabe tapatío»: tradicionales).\n\n| Grabación | Quién la hizo | Dónde suena |\n|---|---|---|\n")
        for i in sorted(A, key=int): t, u, _ = FICHAS[i]; f.write(f"| [{t.replace('|', '/')}](https://freesound.org/s/{i}/) | {u} | {', '.join(sorted(A[i]))} |\n")
    print(len(pide), "sonidos;", round(sum(os.path.getsize(os.path.join(SALE, x)) for x in os.listdir(SALE)) / 1e6, 2), "MB")

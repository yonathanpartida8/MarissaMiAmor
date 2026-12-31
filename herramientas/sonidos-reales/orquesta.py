"""(Fase 130) LA ORQUESTITA: los avisos y las tres canciones, escritos nota por nota y tocados con grabaciones de instrumentos
de verdad (arpa, marimba, glockenspiel, contrabajo, cuerdas, flauta, guitarra de nylon, piano, celesta). Cada nota se afina
midiendo la grabación, y las canciones dan la vuelta redondas: el eco del final cae sobre el principio, sin corte."""
import glob, os, re, numpy as np
from taller import SR, lee, filtro, campana, orillas, tope, fuerza, db, limpia

NOTAS = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}


def midi(s):
    m = re.match(r"([A-G])([#b]?)(-?\d)", s); return NOTAS[m[1]] + (m[2] == "#") - (m[2] == "b") + 12 * (int(m[3]) + 1)


def altura(x, cerca=None):
    """Qué nota es de verdad (autocorrelación sobre el cuerpo de la nota), en MIDI con decimales."""
    i = int(np.abs(x).argmax()); y = x[i + int(SR * .03): i + int(SR * .43)]
    if len(y) < 4096: y = x[i:]
    y = y * np.hanning(len(y)); n = 1 << int(np.ceil(np.log2(len(y) * 2 + 1))); r = np.fft.irfft(np.abs(np.fft.rfft(y, n)) ** 2)
    M = np.arange(24, 109, 0.02); P = SR / (440 * 2 ** ((M - 69) / 12)); w = np.interp(P, np.arange(n // 2), r[: n // 2]) / r[0]
    if cerca is not None:
        # (Las etiquetas a veces traen otra octava: si la de arriba o la de abajo encaja claramente mejor, es ésa.)
        def en(k): c = np.abs(M - cerca - k * 12) < 0.9; return (w[c].max(), M[c][w[c].argmax()]) if c.any() else (0, 0)
        v, m = en(0); a, b = en(1), en(-1)
        if a[0] > 0.93 * v and a[0] > 0.5: v, m = a
        elif v < 0.5 and b[0] > v * 1.5: v, m = b
        return m, v
    return M[w.argmax()], w.max()


def fino(x, m):
    """Para las notas muy agudas: el pico exacto del espectro cerca de `m`."""
    i = int(np.abs(x).argmax()); y = x[i + int(SR * .02): i + int(SR * .5)]; n = 1 << 18; E = np.abs(np.fft.rfft(y * np.hanning(len(y)), n)); f = np.arange(len(E)) * SR / n + 1e-9
    c = np.abs(69 + 12 * np.log2(f / 440) - m) < 0.95; return 69 + 12 * np.log2(f[c][E[c].argmax()] / 440)


class Instrumento:
    def __init__(s, notas, carpeta, sube=0, corta=None, hp=40):
        s.n = {}
        for nota, i in notas.items():
            x = lee(os.path.join(carpeta, f"{i}.wav")); a = np.abs(x); ini = max(0, int(np.argmax(a > a.max() * 0.06)) - int(SR * .004)); x = filtro(x[ini:], "high", hp)
            mejor, seguro = altura(x, midi(nota))
            if mejor > 76: mejor = fino(x, mejor)
            if seguro < 0.68: continue
            s.n[int(round(mejor))] = (x / (np.sqrt(np.mean(x[: int(SR * .35)] ** 2)) + 1e-9) * 0.1, mejor, seguro)
        s.corta = corta

    def toca(s, m, dur, vel=1.0, suelta=0.18):
        k = min(s.n, key=lambda q: abs(q - m) + (0.4 if q > m else 0)); x, real, _ = s.n[k]; r = 2 ** ((m - real) / 12); n = min(int(len(x) / r), int(SR * (dur + suelta)))
        y = np.interp(np.arange(n) * r, np.arange(len(x)), x); f = min(int(SR * suelta), n); y[-f:] *= np.linspace(1, 0, f) ** 2; y[:44] *= np.linspace(0, 1, 44)
        if vel < 0.85: y = filtro(y, "low", 2500 + 14000 * vel, 1)
        return y * vel


def sala(seg=1.6, luz=0.35, semilla=1):
    """El eco de una salita de madera (estéreo)."""
    r = np.random.default_rng(semilla); n = int(SR * seg * 1.2); t = np.arange(n) / SR; o = np.zeros((n, 2))
    for q in (0, 1):
        z = r.standard_normal(n); a = filtro(z, "low", 1200 + 6000 * luz, 1) * np.exp(-6.9 * t / seg); b = filtro(z, "low", 900, 1) * np.exp(-6.9 * t / (seg * 1.25)); o[:, q] = (a + b * .8) * np.clip((t - .014) / .02, 0, 1)
        for k in range(8): o[int(SR * (.006 + k * .0071 + r.random() * .004)), q] += .8 ** k * 2.2 * (1 if k % 2 else -1)
    return o / np.sqrt((o ** 2).sum(0)).max()


def _conv(x, h):
    n = 1 << int(np.ceil(np.log2(len(x) + len(h)))); return np.stack([np.fft.irfft(np.fft.rfft(x[:, q], n) * np.fft.rfft(h[:, q], n), n)[: len(x) + len(h)] for q in (0, 1)], 1)


def mezcla(evs, dura, eco=0.2, seg=1.6, luz=0.35, vuelta=False):
    """evs: (cuándo, sonido, volumen, lugar −1..1). Con `vuelta`, lo que se pasa del final cae al principio (canción sin corte)."""
    N = int(SR * dura); L = N + int(SR * 6); o = np.zeros((L, 2))
    for t, x, v, p in evs:
        i = int(SR * t); x = x[: L - i]; a = (p + 1) * np.pi / 4; o[i:i + len(x), 0] += x * v * np.cos(a) * 1.2; o[i:i + len(x), 1] += x * v * np.sin(a) * 1.2
    w = _conv(o, sala(seg, luz)); y = np.zeros((max(len(w), L), 2)); y[:L] = o; y[: len(w)] += w * eco
    if not vuelta: return y[:N]
    r = y[:N].copy(); s = N
    while s < len(y): c = y[s:s + N]; r[: len(c)] += c; s += N
    return r


class Orquesta:
    def __init__(s, carpeta, titulos):
        T = titulos; b = lambda pat: {m[1]: i for i, t in T.items() for m in [re.search(pat, t)] if m}
        fl = lambda d: {k: v for k, v in d.items()}
        I = lambda pat, **k: Instrumento(fl(b(pat)), carpeta, **k)
        s.arpa = I(r"^Harp - ([A-G]#?\d)"); s.marimba = I(r"^Marimba - ([A-G]#?\d)"); s.glock = I(r"^Glockenspiel - ([A-G]#?\d)", hp=200)
        s.bajo = I(r"Bass_Stop_Finger_([A-G]#?\d)", hp=30); s.pizz = I(r"^Violin Section - pizzicato - ([A-G]#?\d) .*rr1", hp=120); s.cello = I(r"^Cello Section - vibrato sustain - ([A-G]#?\d)"); s.viola = I(r"^Viola Section - vibrato sustain - ([A-G]#?\d)")
        s.flauta = I(r"^Flute - (?:vibrato|expressive) sustain - ([A-G]#?\d)", hp=180); s.nylon = Instrumento({"A2": 361576, "Eb3": 361580, "C3": 361573, "Gb3": 361579, "A4": 361578, "C5": 361584, "E5": 352735, "A5": 361585}, carpeta, hp=70)
        s.trompeta = I(r"^Trumpet - staccato - ([A-G]#?\d)", hp=120); s.piano = Instrumento({"C4": 392398, "D4": 392402, "E4": 392403, "A4": 392396, "A#5": 316041, "C6": 409435, "E6": 316016, "A6": 316010, "C7": 316084}, carpeta, hp=50)
        s.huevo = [limpia(lee(os.path.join(carpeta, f"{i}.wav")), 10) for i in (388692, 388693)]; s.escobilla = lee(os.path.join(carpeta, "44865.wav")); s.palma = lee(os.path.join(carpeta, "330296.wav"))
        s.celesta = Instrumento({"C#4": next(i for i, t in T.items() if t.startswith("Celesta_C#4"))}, carpeta, hp=120)


    # ── Los avisos: cortitos, de madera y cuerda, nada de «bip» ──
    def aviso(s, notas, dura, eco=0.22, seg=1.2, luz=0.4):
        """notas: (cuándo, instrumento, nota, cuánto dura, fuerza, lugar)"""
        o = mezcla([(0.01 + t, getattr(s, i).toca(m, d, v), 1, p) for t, i, m, d, v, p in notas], dura, eco, seg, luz); return orillas(o, 0.001, min(0.5, dura * 0.35))

    def avisos(s):
        A, G, M, P, C, N, F = "arpa", "glock", "marimba", "pizz", "celesta", "nylon", "flauta"; sube = lambda i, ns, paso, d, v, t0=0: [(t0 + k * paso, i, n, d, v * (0.8 + 0.2 * k / len(ns)), -0.3 + 0.6 * k / len(ns)) for k, n in enumerate(ns)]
        r = {
            "ding": [[(0, M, 79, .5, .9, -.1), (.09, M, 84, .7, .8, .1), (.09, A, 84, .8, .5, .1)], [(0, M, 76, .5, .9, -.1), (.09, M, 83, .7, .8, .1), (.09, A, 83, .8, .5, .1)]],
            "nop": [[(0, M, 55, .16, .8, 0), (.1, M, 53, .22, .65, 0)], [(0, M, 57, .16, .8, 0), (.1, M, 54, .22, .65, 0)]],
            "campanita": [[(0, G, 91, 1.2, .5, .1), (0, A, 79, 1.2, .6, -.1)], [(0, G, 88, 1.2, .5, .1), (0, A, 76, 1.2, .6, -.1)], [(0, G, 93, 1.2, .5, .1), (0, A, 81, 1.2, .6, -.1)]],
            "mensaje": [[(0, P, 72, .3, .7, 0), (.08, M, 79, .4, .8, .1)]],
            "mensaje-llega": [[(0, A, 76, .8, .8, -.1), (.13, A, 81, .9, .8, .1), (.26, G, 88, 1.2, .35, .1)]],
            "carta-llega": [sube(A, [67, 71, 74, 79, 83], .085, 1.4, .8) + [(.5, G, 86, 1.4, .35, .2), (.5, F, 79, .7, .22, 0)]],
            "regalo": [sube(A, [60, 64, 67, 72, 76, 79, 84], .06, 1.8, .75) + [(.46, M, 84, .8, .7, 0), (.46, G, 88, 1.6, .4, .2), (.62, G, 91, 1.6, .4, -.2), (.46, P, 72, .4, .6, -.2), (.62, P, 76, .4, .6, .2)]],
            "regalito": [sube(M, [72, 76, 79], .075, .5, .8) + [(.24, A, 84, 1.0, .7, .1), (.24, G, 88, 1.0, .3, .1)]],
            "juntos": [[(0, A, 53, 2.2, .7, -.2), (.06, A, 60, 2.2, .6, -.1), (.12, A, 64, 2.2, .6, 0), (.18, A, 69, 2.2, .6, .1), (.24, A, 72, 2.2, .7, .2), (.3, "cello", 53, 1.6, .3, -.3), (.3, "viola", 69, 1.6, .22, .3), (.55, F, 76, 1.4, .3, .05), (.6, G, 88, 1.4, .25, .2)]],
            "crecer": [sube(M, [60, 62, 64, 67, 69, 72, 76], .07, .4, .8) + [(.5, A, 79, 1.0, .6, .1), (.5, G, 91, 1.2, .3, .2)]],
            "necesidad": [[(0, A, 72, .6, .7, -.1), (.1, A, 76, .6, .7, 0), (.2, M, 81, .6, .7, .1)]],
            "telescopio": [[(0, A, 57, 2.4, .5, -.3), (.18, A, 64, 2.2, .5, -.1), (.36, A, 71, 2.2, .5, .1), (.54, A, 76, 2.2, .5, .2), (.72, G, 88, 2.0, .3, .3), (1.0, G, 95, 1.8, .2, -.3), (.2, "viola", 69, 2.0, .16, 0)]],
            "traes": [[(0, P, 67, .2, .7, 0), (.09, P, 71, .2, .7, 0), (.18, M, 74, .4, .8, 0)]],
            "voz": [[(0, M, 72, .12, .6, 0)], [(0, M, 74, .12, .6, 0)], [(0, M, 69, .12, .6, 0)]],
        }
        largo = {"nop": .55, "mensaje": .8, "voz": .3, "ding": 1.1, "juntos": 3.0, "telescopio": 3.2, "regalo": 2.6, "carta-llega": 2.4, "traes": .9}
        return {k: [s.aviso(v, largo.get(k, 1.6)) for v in vs] for k, vs in r.items()}

    def guitarra(s):
        """Rasgueos de verdad: seis cuerdas, una tras otra, como con el pulgar."""
        for ac in ([48, 55, 60, 64, 67, 72], [45, 52, 57, 60, 64, 69], [53, 57, 60, 65, 69, 72], [43, 50, 55, 59, 62, 67], [50, 57, 62, 65, 69, 74]):
            yield orillas(mezcla([(.01 + k * .024 + (k * 7 % 3) * .003, s.nylon.toca(n, 2.2, .72 + .05 * k), .7, -.12 + .05 * k) for k, n in enumerate(ac)], 2.6, .12, .9), .001, .8)

    def _tira(s, inst, texto, t0, neg, vel, pan, oct=0, liga=.95):
        """Una melodía escrita: «nota:cuántos tiempos»; «-» es silencio."""
        o, t = [], t0
        for x in texto.split():
            if x == "|": continue
            n, d = x.split(":"); d = float(d)
            if n != "-": o.append((t * neg, getattr(s, inst).toca(midi(n) + oct, d * neg * liga, vel), 1, pan))
            t += d
        return o

    def cuna(s):
        neg = 60 / 74; ac = [[41, 60, 65, 69], [40, 60, 64, 67], [38, 57, 62, 65], [45, 57, 60, 64], [46, 58, 62, 65], [45, 60, 65, 69], [43, 58, 62, 67], [48, 58, 64, 67], [41, 60, 65, 69], [40, 60, 64, 67], [38, 57, 62, 65], [45, 57, 60, 64], [46, 58, 62, 65], [48, 58, 64, 67], [41, 60, 65, 69], [41, 57, 60, 65]]
        e = []
        for c, (b, x, y, z) in enumerate(ac):
            for k, (n, v) in enumerate([(b, .8), (x, .45), (y, .5), (z, .55), (y, .45), (x, .4)]): e.append(((c * 3 + k * .5) * neg + (k * 5 % 3) * .006, s.arpa.toca(n + (12 if n < 40 else 0) * 0, 2.4, v), .95, -.35 + .12 * k))
            e.append((c * 3 * neg, s.cello.toca(b, 2.9 * neg, .5, .5), .42, -.2)); e.append((c * 3 * neg, s.viola.toca(y, 2.9 * neg, .4, .5), .2, .35))
        m = "A5:2 C6:1 | G5:2 E5:1 | F5:1.5 G5:.5 A5:1 | E5:3 | D5:1 F5:1 A#5:1 | A5:2 F5:1 | G5:1.5 A5:.5 A#5:1 | G5:3 | A5:2 C6:1 | A#5:1 G5:1 E5:1 | F5:1.5 G5:.5 A5:1 | C6:2 A5:1 | A#5:1 A5:1 G5:1 | E5:1 F5:1 G5:1 | F5:3 | -:3"
        e += [(t, x, v * .5, p) for t, x, v, p in s._tira("celesta", m, 0, neg, .8, .12, 0, 1.6)] + [(t, x, v * .13, p) for t, x, v, p in s._tira("glock", m, 0, neg, .6, .2, 12, 1.6)]
        e += [(t, x, v * .34, p) for t, x, v, p in s._tira("flauta", "C5:3 A#4:3 A4:3 C5:3 D5:3 C5:3 A#4:2 C5:1 A4:3", 24, neg, .6, -.1, 0, .98)]
        return mezcla(e, 48 * neg, .34, 2.2, .3, True)

    def baile(s):
        neg = 60 / 88; ac = [(38, [57, 61, 66]), (35, [57, 62, 66]), (40, [55, 62, 66]), (33, [55, 61, 64]), (38, [57, 61, 66]), (42, [57, 61, 64]), (43, [59, 62, 66]), (43, [58, 62, 64]), (42, [57, 62, 66]), (35, [57, 63, 66]), (40, [55, 62, 66]), (33, [55, 61, 67]), (43, [59, 62, 66]), (42, [57, 61, 64]), (40, [55, 59, 64]), (33, [55, 61, 64])]
        e = []
        for c, (b, x) in enumerate(ac):
            T = c * 4; q = b + 7 if b + 7 < 48 else b - 5
            for t, n, d, v in [(0, b, 1.4, .9), (1.5, q, .45, .6), (2, q, 1.4, .8), (3.5, b if c % 2 else q, .45, .55)]: e.append(((T + t) * neg, s.bajo.toca(n, d * neg, v), .95, 0))
            for t, v in [(0, .6), (1, .5), (1.5, .62), (2.5, .6), (3, .45)]:
                for k, n in enumerate(x): e.append(((T + t) * neg + k * .009, s.nylon.toca(n, .7 * neg, v), .5, -.4))
            for k in range(8): e.append(((T + k * .5) * neg + (.018 if k % 2 else 0), s.huevo[k % 2] * (.34 if k % 2 else .2), 1, .45))
            for t in (1, 3): e.append(((T + t) * neg, s.escobilla * .3, 1, .15))
            for k, n in enumerate((x[0], x[2])): e.append((T * neg, s.viola.toca(n + 12 * (k == 0) * 0, 3.9 * neg, .4, .5), .16, .4 - .2 * k))
        a = "-:.5 F#5:.5 A5:1 C#6:1.5 B5:.5 | A5:1.5 F#5:.5 D5:2 | -:.5 E5:.5 G5:1 B5:1.5 A5:.5 | G5:1 E5:1 C#5:2 | -:.5 F#5:.5 A5:1 D6:1.5 C#6:.5 | B5:1 A5:1 F#5:2 | G5:1 A5:.5 B5:1.5 D6:1 | A#5:1.5 A5:.5 G5:2"
        b = "A5:2.5 B5:.5 D6:1 | C6:1.5 B5:.5 A5:2 | G5:1 F#5:.5 G5:1.5 B5:1 | A5:1.5 G5:.5 E5:2 | B5:1.5 A5:.5 G5:2 | A5:1.5 G5:.5 F#5:2 | G5:1 F#5:1 E5:1 G5:1 | E5:1.5 F#5:.5 E5:2"
        e += [(t, x, v * .62, p) for t, x, v, p in s._tira("marimba", a, 0, neg, .85, .15, -12, 1.5)] + [(t, x, v * .4, p) for t, x, v, p in s._tira("arpa", a, 0, neg, .8, .25, 0, 1.5)]
        e += [(t, x, v * .5, p) for t, x, v, p in s._tira("flauta", b, 32, neg, .75, .05, 0, 1.0)] + [(t, x, v * .35, p) for t, x, v, p in s._tira("arpa", b, 32, neg, .7, .3, -12, 1.5)]
        return mezcla(e, 64 * neg, .2, 1.4, .35, True)

    def fiesta(s):
        neg = 60 / 104; ac = [(48, [60, 64, 67]), (45, [60, 64, 69]), (41, [60, 65, 69]), (43, [59, 62, 67])] * 2 + [(41, [60, 65, 69]), (43, [59, 62, 67]), (40, [59, 64, 67]), (45, [60, 64, 69]), (38, [57, 62, 65]), (43, [59, 62, 65]), (48, [60, 64, 67]), (43, [59, 62, 65])]
        e = []
        for c, (b, x) in enumerate(ac):
            T = c * 4
            for t, n, d in [(0, b, .9), (1, b + 7 if b < 43 else b - 5, .45), (1.5, x[1] - 12, .45), (2, b, .9), (3, b + 7 if b < 43 else b - 5, .45), (3.5, x[1] - 12, .45)]: e.append(((T + t) * neg, s.bajo.toca(n, d * neg, .85), .95, 0))
            for t in (.5, 1.5, 2.5, 3.5):
                for k, n in enumerate(x): e.append(((T + t) * neg + k * .006, s.nylon.toca(n, .22 * neg, .7, .06), .55, -.45))
                for k, n in enumerate(x): e.append(((T + t) * neg, s.pizz.toca(n + 12, .2, .6), .28, .45))
            for k in range(8):
                for j, w in enumerate((.42, .0) if k % 2 == 0 else (.24, .24)):
                    if w: e.append(((T + k * .5 + j * .25) * neg, s.huevo[(k + j) % 2] * w, 1, .4))
            for t in (1, 3): e.append(((T + t) * neg, s.palma * .5, 1, -.15)); e.append(((T + t) * neg, s.escobilla * .3, 1, .1))
        a = "E5:.5 G5:.5 C6:.5 G5:.5 E5:.5 G5:.5 A5:1 | -:.5 A5:.5 C6:.5 A5:.5 G5:.5 E5:.5 C5:1 | F5:.5 A5:.5 C6:.5 D6:.5 C6:.5 A5:.5 F5:1 | -:.5 G5:.5 A5:.5 B5:.5 D6:.5 B5:.5 G5:1"
        b = "C6:1 A5:.5 F5:.5 A5:1 C6:1 | B5:1 G5:.5 D5:.5 G5:1 B5:1 | G5:.5 B5:.5 E6:1 D6:.5 B5:.5 G5:1 | A5:.5 C6:.5 E6:1 C6:.5 A5:.5 E5:1 | F5:1 A5:.5 D6:.5 C6:.5 A5:.5 F5:1 | G5:.5 A5:.5 B5:.5 D6:.5 F6:1 D6:1 | E6:1 C6:.5 G5:.5 C6:2 | -:4"
        for z in (0, 16): e += [(t, x, v * .8, p) for t, x, v, p in s._tira("marimba", a, z, neg, .95, .12, 0, 1.3)] + [(t, x, v * .45, p) for t, x, v, p in s._tira("marimba", a, z, neg, .8, .2, -12, 1.3)]
        e += [(t, x, v * .42, p) for t, x, v, p in s._tira("trompeta", "-:3 C5:.5 E5:.5 | G5:1 -:3 | -:3 A4:.5 C5:.5 | D5:.5 D5:.5 G5:1 -:2", 16, neg, .7, -.3, 0, .7)]
        e += [(t, x, v * .55, p) for t, x, v, p in s._tira("flauta", b, 32, neg, .85, -.05, 0, .95)] + [(t, x, v * .55, p) for t, x, v, p in s._tira("marimba", b, 32, neg, .85, .15, -12, 1.3)]
        return mezcla(e, 64 * neg, .16, 1.1, .4, True)

    def vals(s):
        """(Fase 131) El vals de Lucía y Mateo: el arpa y el chelo llevan el compás; canta la flauta y le contesta la viola."""
        neg = 60 / 126; ac = [(45, [57, 60, 64]), (45, [57, 60, 64]), (50, [57, 62, 65]), (50, [57, 62, 65]), (43, [55, 59, 65]), (43, [55, 59, 65]), (48, [55, 60, 64]), (48, [55, 60, 64]), (41, [57, 60, 65]), (41, [57, 60, 65]), (47, [57, 62, 65]), (47, [57, 62, 65]), (40, [56, 59, 62]), (40, [56, 59, 62]), (45, [57, 60, 64]), (40, [56, 59, 64])]
        ac = ac + ac[:12] + [(40, [56, 59, 62]), (40, [56, 59, 62]), (45, [57, 60, 64]), (45, [57, 60, 64])]; e = []
        for c, (b, x) in enumerate(ac):
            T = c * 3; e.append((T * neg, s.cello.toca(b if b >= 36 else b + 12, 2.6 * neg, .55, .4), .5, -.15)); e.append((T * neg, s.arpa.toca(b, 2, .8), .8, -.3))
            for t in (1, 2):
                for k, n in enumerate(x): e.append(((T + t) * neg + k * .012, s.arpa.toca(n, 1.2, .5), .5, -.25 + .15 * k))
            e.append((T * neg, s.viola.toca(x[1], 2.9 * neg, .35, .5), .15, .4))
        a = "E5:2 A5:1 | C6:2 B5:1 | A5:2 F5:1 | D5:3 | D5:2 G5:1 | B5:2 A5:1 | G5:2 E5:1 | C5:3 | C5:2 F5:1 | A5:2 G5:1 | F5:2 D5:1 | B4:3 | B4:1 D5:1 F5:1 | E5:2 G#5:1 | A5:3 | -:3"
        b = "E5:1 A5:1 C6:1 | E6:2 D6:1 | D6:1 C6:1 A5:1 | F5:3 | D5:1 G5:1 B5:1 | D6:2 C6:1 | C6:1 B5:1 G5:1 | E5:3 | F5:1 A5:1 C6:1 | C6:2 A5:1 | B5:1 A5:1 F5:1 | D5:3 | E5:1 F5:1 G#5:1 | B5:2 G#5:1 | A5:3 | -:3"
        e += [(t, x, v * .5, p) for t, x, v, p in s._tira("flauta", a, 0, neg, .7, .08, 0, .98)] + [(t, x, v * .22, p) for t, x, v, p in s._tira("celesta", a, 0, neg, .6, .25, 0, 1.6)]
        e += [(t, x, v * .46, p) for t, x, v, p in s._tira("celesta", b, 48, neg, .8, .15, 0, 1.6)] + [(t, x, v * .34, p) for t, x, v, p in s._tira("viola", b, 48, neg, .6, -.2, -12, .98)] + [(t, x, v * .26, p) for t, x, v, p in s._tira("flauta", b, 48, neg, .6, .05, 0, .98)]
        return mezcla(e, 96 * neg, .36, 2.4, .28, True)

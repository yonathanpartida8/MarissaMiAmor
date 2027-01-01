"""(Fase 134) LA MÚSICA DEL PUEBLO: nueve piezas más, para ambientar el mundo de afuera (las cuatro de antes, en orquesta.py, no se tocan).
Tocadas nota por nota con grabaciones de instrumentos de verdad: trompetas, violines, vihuela y guitarrón, acordeón y bajo sexto, arpa y
jarana, marimba, tuba, tarola, maracas, pandero… Son composiciones propias en los estilos de siempre (son, bolero, polka norteña, son
jarocho, vals de marimba, danzón); el organillo toca además «La cucaracha» y la banda, el arranque del «Jarabe tapatío», que son de todos."""
import os, re, numpy as np
from orquesta import Orquesta, Instrumento, mezcla, midi
from taller import SR, lee, filtro, campana, orillas, limpia, eventos

ACORDEON = {"C3": 333711, "A2": 333714, "C#3": 333716, "E3": 333720, "F#3": 333723, "G#3": 333724, "A#3": 333712, "C4": 333718, "D4": 333715, "E4": 333719, "F4": 333721, "G4": 333725, "A4": 333713, "C5": 333717, "E5": 333722}
CUERDAS = {"F4": 374462, "C5": 374443, "B5": 374454}; SOLO = {"F#4": 373760, "C6": 373769, "A6": 373751}
SUELTOS = [375707, 375715, 375716, 375722, 375365, 375422, 388553, 388558, 237308]
IDS = [str(i) for i in [*ACORDEON.values(), *CUERDAS.values(), *SOLO.values(), *SUELTOS]]
ESC = {"C": [0, 2, 4, 5, 7, 9, 11], "D": [2, 4, 6, 7, 9, 11, 1], "G": [7, 9, 11, 0, 2, 4, 6], "F": [5, 7, 9, 10, 0, 2, 4], "A": [9, 11, 1, 2, 4, 6, 8], "Am": [9, 11, 0, 2, 4, 5, 7], "Em": [4, 6, 7, 9, 11, 0, 2], "Bb": [10, 0, 2, 3, 5, 7, 9]}


def ac(s):
    """Un acorde escrito («D», «A7», «Bm», «G6») → sus notas (clases)."""
    m = re.match(r"([A-G][#b]?)(m7b5|m7|m6|maj7|m|7|6|dim)?$", s); r = midi(m[1] + "0") % 12
    return [(r + i) % 12 for i in {None: (0, 4, 7), "m": (0, 3, 7), "7": (0, 4, 7, 10), "m7": (0, 3, 7, 10), "maj7": (0, 4, 7, 11), "6": (0, 4, 7, 9), "m6": (0, 3, 7, 9), "dim": (0, 3, 6, 9), "m7b5": (0, 3, 6, 10)}[m[2]]]


def voces(cl, desde, n):
    """El acorde acomodado hacia arriba desde una nota."""
    o = []; m = desde
    while len(o) < n:
        if m % 12 in cl: o.append(m)
        m += 1
    return o


def grado(m, esc, k):
    """La misma nota, `k` lugares más arriba o más abajo de la escala (las terceras de las trompetas)."""
    E = sorted(ESC[esc]); p = m % 12; c = m // 12
    if p not in E: q = grado(m - 1, esc, k); return q + 1
    i = E.index(p) + k; return 12 * (c + i // 7) + E[i % 7]


class Mexico(Orquesta):
    def __init__(s, carpeta, titulos):
        super().__init__(carpeta, titulos); w = lambda i: lee(os.path.join(carpeta, f"{i}.wav")); T = titulos
        b = lambda pat: {m[1]: i for i, t in T.items() for m in [re.search(pat, t)] if m}
        s.metal = Instrumento(b(r"^Trumpet - vibrato sustain - ([A-G]#?\d)"), carpeta, hp=150); s.tuba = Instrumento(b(r"^Tuba - staccato - ([A-G]#?\d).*v2"), carpeta, hp=28); s.tubal = Instrumento(b(r"^Tuba - sustain - ([A-G]#?\d)"), carpeta, hp=28)
        s.acordeon = Instrumento(ACORDEON, carpeta, hp=90); s.cuerdas = Instrumento(CUERDAS, carpeta, hp=150); s.violin = Instrumento(SOLO, carpeta, hp=180)
        g = lambda x, v=.5: x / np.abs(x).max() * v
        def golpe(i, seg, hp=40, lp=12000, k=0): x = filtro(filtro(w(i), "high", hp), "low", lp); ev = eventos(x, -18, .1, .004, maximo=seg); a, z, _ = (ev or [(0, len(x), 0)])[min(k, max(0, len(ev) - 1))]; return orillas(g(x[a: a + int(SR * seg)]), .001, seg * .5)
        m = filtro(w(375707), "high", 1500); s.maraca = [orillas(g(m[int(SR * (1 + .37 * k)): int(SR * (1.085 + .37 * k))], .5), .012, .05) for k in range(6)]
        s.pandero = [golpe(375715, .35, 300), golpe(375716, .35, 300)]; z = filtro(w(375722), "high", 1500); s.sonaja = [orillas(g(z[int(SR * (1 + .41 * k)): int(SR * (1.09 + .41 * k))], .5), .015, .05) for k in range(5)]
        s.tarola = [golpe(375365, .28, 120), golpe(375422, .24, 120)]; s.bombo = golpe(388553, .45, 42, 900); s.caja = [golpe(237308, .3, 60, 5000, k) for k in (1, 3, 6)]; s.r = np.random.default_rng(7)

    # ── Maneras de tocar ──
    def _ev(s, t, x, v, p, baila=.006): return (max(0, t + s.r.normal(0, baila)), x, v * (1 + s.r.normal(0, .05)), p)

    def canta(s, inst, texto, t0, neg, vel=.8, vol=.5, pan=0, oct=0, liga=.95, tercera=0, esc="C", v2=.75, pan2=None, apoya=0, trino=False):
        """Una melodía escrita; con `tercera` la acompaña otra voz por la escala; con `apoya`, cada nota larga llega desde abajo."""
        o, t = [], t0
        for x in texto.split():
            if x == "|": continue
            n, d = x.split(":"); d = float(d)
            if n != "-":
                m = midi(n) + oct; I = getattr(s, inst); dd = d * neg * liga
                if apoya and d * neg > .55: o.append(s._ev(t * neg, I.toca(grado(m, esc, -1), .07, vel * .8, .03), vol * .8, pan, .002)); q = .07
                else: q = 0
                if trino and dd > .35:
                    k, pa = 0, .085
                    while k * pa < dd: o.append(s._ev(t * neg + k * pa, I.toca(m if k % 2 == 0 else grado(m, esc, 1), pa * 1.05, vel * (1 - .25 * k * pa / dd), .04), vol, pan, .002)); k += 1
                else: o.append(s._ev(t * neg + q, I.toca(m, dd - q, vel), vol, pan, .004))
                if tercera: o.append(s._ev(t * neg + .004, I.toca(grado(m, esc, tercera), dd, vel * .95), vol * v2, pan if pan2 is None else pan2, .006))
            t += d
        return o

    def rasgueo(s, notas, t, dur, vel=.7, vol=.42, pan=-.4, abajo=True, paso=.0075, suelta=.07, inst="nylon"):
        return [s._ev(t + k * paso, getattr(s, inst).toca(n, dur, vel * (.85 + .15 * s.r.random()), suelta), vol, pan, .0015) for k, n in enumerate(notas if abajo else notas[::-1])]

    def guitarron(s, m, t, dur, vel=.9, vol=.9, pan=.05):
        """Dos cuerdas a la octava, como se jala el guitarrón."""
        return [s._ev(t, s.bajo.toca(m, dur, vel), vol, pan, .003), s._ev(t + .004, s.nylon.toca(m + 12, min(dur, .5), vel * .7, .12), vol * .32, pan, .002)]

    def tambor(s, x, t, v=1., pan=0): return [s._ev(t, x, v, pan, .003)]

    @staticmethod
    def _bajo(cl, piso=33): return next(m for m in range(piso, piso + 12) if m % 12 == cl[0]), next(m for m in range(piso, piso + 12) if m % 12 == cl[2])

    # ── 1. «El son de la plaza»: mariachi, a seis octavos contra tres cuartos ──
    def son(s):
        e8 = 60 / 118 / 3; C = ("D D G A " + "D D D G G A A D " * 2 + "D A A D G A A D " * 2 + "G G D D A A D D7 " + "D D D G G A A D").replace("D7", "D7").split(); e = []
        for c, a in enumerate(C):
            T = c * 6 * e8; cl = ac(a); r, q = s._bajo(cl); v = voces(cl, 57, 4); tres = c % 2 == 1
            if c == len(C) - 1: e += s.guitarron(r, T, 1.2) + s.rasgueo(voces(cl, 50, 6), T, .8, .95, .5, -.35, True, .012, .5); continue
            for p, m in (((0, r), (2, q if q > r else q + 12), (4, r)) if tres else ((0, r), (3, q))): e += s.guitarron(m, T + p * e8, (1.7 if tres else 2.5) * e8)
            fuerte = (0, 2, 4) if tres else (0, 3)
            for k in range(6): f = k in fuerte; e += s.rasgueo(v, T + k * e8, (.95 if f else .5) * e8, .95 if f else .55, .36 if f else .2, -.45, k % 2 == 0, .006, .035)
            for k in fuerte: e += s.rasgueo([n + 12 for n in v[:3]], T + k * e8, .4 * e8, .6, .17, .4, True, .005, .03)
        intro = "A4:1 B4:1 C#5:1 D5:1 E5:1 F#5:1 | G5:2 F#5:2 E5:2 | D5:1 B4:1 D5:1 G5:1 F#5:1 D5:1 | E5:3 C#5:3"
        A = "F#5:2 F#5:1 G5:1 F#5:1 E5:1 | D5:2 A4:4 | D5:2 D5:1 E5:1 D5:1 C5:1 | B4:2 G4:4 | G4:1 B4:1 D5:1 G5:2 F#5:1 | E5:2 C#5:2 A4:2 | E5:1 F#5:1 G5:1 F#5:1 E5:1 C#5:1 | D5:3 -:3"
        B = "A5:3 F#5:3 | G5:2 F#5:1 E5:3 | G5:3 E5:3 | F#5:2 E5:1 D5:3 | B5:2 A5:1 G5:2 F#5:1 | E5:2 F#5:1 G5:3 | A5:1 G5:1 F#5:1 E5:1 D5:1 C#5:1 | D5:4 -:2"
        P = "-:3 B4:1 D5:1 G5:1 | B5:2 A5:2 G5:2 | F#5:1 A5:1 F#5:1 D5:3 | -:3 A4:1 B4:1 C#5:1 | E5:2 E5:1 F#5:1 E5:1 C#5:1 | A4:2 B4:2 C#5:2 | D5:1 E5:1 F#5:1 A5:3 | F#5:2 E5:2 D5:2"
        r = "-:3 A4:1 A4:1 A4:1 | -:6 | -:3 C#5:1 C#5:1 C#5:1 | D5:3 -:3 | -:3 B4:1 B4:1 B4:1 | -:6 | -:6 | D5:1 D5:1 D5:1 D5:3"
        Tr = dict(vel=.88, vol=.62, pan=-.12, tercera=-2, esc="D", pan2=.14, liga=.86); Vi = dict(vel=.8, vol=.5, pan=.34, tercera=-2, esc="D", pan2=.5, liga=.98)
        e += s.canta("cuerdas", intro, 0, e8, **Vi) + s.canta("metal", "-:6 | -:6 | -:6 | -:3 A4:1 B4:1 C#5:1", 0, e8, **Tr)
        e += s.canta("metal", A, 24, e8, **Tr) + s.canta("metal", A, 72, e8, **Tr) + s.canta("cuerdas", "F#5:6 | D5:6 | F#5:6 | D5:6 | B4:6 | C#5:6 | E5:6 | F#5:3 -:3", 72, e8, **{**Vi, "vol": .22})
        for z in (120, 168): e += s.canta("cuerdas", B, z, e8, apoya=1, **Vi) + s.canta("metal", r, z, e8, **{**Tr, "vol": .3, "liga": .6})
        e += s.canta("violin", B, 168, e8, .7, .24, .3, 0, 1)
        e += s.canta("cuerdas", P, 216, e8, **Vi) + s.canta("metal", A, 264, e8, **Tr) + s.canta("cuerdas", A, 264, e8, .7, .26, .4, 0, .95)
        return mezcla(e, len(C) * 6 * e8, .15, 1.1, .42, True)

    # ── 2. «Bajo el portal»: bolero ranchero, despacito ──
    def bolero(s):
        n = 60 / 84; C = "Am Dm G7 Cmaj7 Fmaj7 Bm7b5 E7 Am Am Dm G7 Cmaj7 Fmaj7 E7 Am E7".split(); e = []
        for c, a in enumerate(C):
            T = c * 4; cl = ac(a); r, q = s._bajo(cl, 33); v = voces(cl, 55, 3)
            for t, m, d in ((0, r, 1.4), (2, q, .9), (3, r, .9)): e += [s._ev((T + t) * n, s.bajo.toca(m, d * n, .8), .85, 0, .004)]
            for t, k, vv in ((.5, 0, .5), (1, 1, .6), (1.5, 2, .5), (2, 0, .55), (2.5, 1, .5), (3, 2, .6), (3.5, 1, .45)): e.append(s._ev((T + t) * n, s.nylon.toca(v[k], 1.1 * n, vv), .62, -.42))
            e += s.rasgueo(v, (T + 1) * n, .8 * n, .45, .2, -.3, True, .014, .2)
            for k in range(8): e += s.tambor(s.maraca[(k + c) % 6], (T + k * .5) * n, .2 if k in (0, 3, 4, 6) else .1, .42)
            for t in (1.5, 3.5): e += s.tambor(s.caja[0], (T + t) * n, .12, .2)
        M1 = "E5:1.5 D5:.5 C5:1 B4:1 | A4:1 D5:1 F5:2 | -:.5 F5:.5 E5:.5 D5:.5 B4:1 G4:1 | E5:3 -:1 | -:.5 C5:.5 E5:.5 A5:1.5 G5:1 | F5:1.5 E5:.5 D5:2 | -:.5 B4:.5 D5:.5 F5:.5 E5:1 G#4:1 | A4:3 -:1"
        M2 = "C5:3 D5:1 | F5:2 D5:2 | B4:3 C5:.5 D5:.5 | E5:4 | A5:2 G5:1 F5:1 | E5:1.5 D5:.5 B4:1 G#4:1 | A4:4 | -:4"
        e += s.canta("nylon", M1, 0, n, .9, .5, .12, 0, 1.25, -2, "Am", .6, .2) + s.canta("violin", M2, 32, n, .75, .24, .3, 0, 1.0, 0, "Am", apoya=1) + s.canta("cuerdas", M2, 32, n, .6, .17, .42, 0, 1.0, -2, "Am", .8)
        e += s.canta("metal", "-:4 | -:4 | -:4 | -:.5 G4:.5 B4:.5 C5:.5 E5:2 | -:4 | -:4 | -:1 E5:.5 C5:.5 A4:2 | -:.5 E4:.5 G#4:.5 B4:.5 D5:1 C5:.5 B4:.5", 32, n, .55, .2, -.28, 0, .9) + s.canta("nylon", "-:16 | -:4 | -:4 | A4:.5 C5:.5 E5:.5 A5:2.5 | -:4", 32, n, .8, .34, .1, 0, 1.4)
        e += s.canta("cello", "A2:4 D3:4 G2:4 C3:4 F2:4 B2:4 E2:4 A2:4 " * 2, 0, n, .5, .2, -.1, 0, .98)
        return mezcla(e, 64 * n, .3, 2.0, .3, True)

    # ── 3. «La troca vieja»: polka norteña con acordeón ──
    def norteno(s):
        n = 60 / 122; A = "G G C G C G D7 G"; B = "D7 D7 G G C G D7 G"; C = " ".join([A, A, B, B, A, "C C G G D7 D7 G D7"]).split(); e = []
        for c, a in enumerate(C):
            T = c * 2; cl = ac(a); r, q = s._bajo(cl, 31); v = voces(cl, 59, 3)
            for t, m in ((0, r), (1, q if c % 2 == 0 else r)): e += [s._ev((T + t) * n, s.bajo.toca(m, .62 * n, .95, .08), .95, 0, .003), s._ev((T + t) * n, s.nylon.toca(m + 12, .5 * n, .8, .08), .4, -.35, .003)]
            for t in (.5, 1.5): e += s.rasgueo(v, (T + t) * n, .22 * n, .8, .42, -.4, True, .005, .05)
            for t in (.5, 1.5): e += s.tambor(s.tarola[1], (T + t) * n, .24, .16)
            for t in (0, 1): e += s.tambor(s.bombo, (T + t) * n, .2, 0)
            if c % 8 == 7:
                for k in range(4): e += s.tambor(s.tarola[0], (T + 1 + k * .25) * n, .14 + .05 * k, .16)
        mA = "D5:.5 E5:.5 F#5:.5 G5:.5 | B5:1 A5:.5 G5:.5 | E5:.5 F#5:.5 G5:.5 E5:.5 | D5:1.5 B4:.5 | C5:.5 D5:.5 E5:.5 C5:.5 | B4:.5 C5:.5 D5:.5 B4:.5 | A4:.5 B4:.5 C5:.5 F#4:.5 | G4:1 -:1"
        mA2 = "D5:.25 E5:.25 D5:.25 C#5:.25 D5:.5 G5:.5 | B5:.5 G5:.5 A5:.5 G5:.5 | E5:.25 G5:.25 C6:.25 G5:.25 E5:.5 G5:.5 | D5:.5 G5:.5 B5:1 | C6:.5 B5:.5 A5:.5 E5:.5 | D5:.5 G5:.5 B5:.5 G5:.5 | F#5:.25 G5:.25 A5:.25 F#5:.25 D5:.5 F#5:.5 | G5:1 G5:.5 -:.5"
        mB = "F#5:.5 F#5:.5 E5:.5 D5:.5 | C5:.5 A4:.5 D5:1 | G5:.5 G5:.5 F#5:.5 E5:.5 | D5:.5 B4:.5 G4:1 | E5:.5 E5:.5 F#5:.5 G5:.5 | D5:.5 G5:.5 B5:1 | A5:.5 G5:.5 F#5:.5 A5:.5 | G5:1 -:1"
        mC = "E5:1 G5:1 | C6:1.5 B5:.5 | B5:1 G5:1 | D5:2 | F#5:1 A5:1 | C6:1.5 A5:.5 | B5:.5 A5:.5 G5:1 | -:.5 D5:.5 E5:.5 F#5:.5"
        k = dict(vel=.9, pan=.14, tercera=-2, esc="G", v2=.8, pan2=.24, liga=.8)
        for z, m in ((0, mA), (16, mA2), (32, mB), (48, mB), (64, mA2), (80, mC)):
            e += s.canta("acordeon", m, z, n, vol=.5, **k) + [(t, x, v * .5, p - .1) for t, x, v, p in s.canta("acordeon", m, z, n, vol=.3, **{**k, "tercera": 0, "oct": -12})]
        e += s.canta("nylon", "-:2 | -:1 D4:.5 E4:.5 | -:2 | -:1 G4:.5 F#4:.5 | -:2 | -:2 | -:2 | -:.5 D4:.5 F#4:.5 A4:.5 " * 2, 32, n, .8, .5, -.3, 0, 1.1)
        return mezcla(e, len(C) * 2 * n, .1, .8, .45, True)

    # ── 4. «Espuma y arpa»: son jarocho ──
    def jarocho(s):
        e8 = 60 / 126 / 3; C = ("C F G7 G7 " * 4 + "Am Dm G7 C " * 2 + "C F G7 G7 " * 4 + "F C G7 C F C G7 G7").split(); e = []
        mot = ["E5:1 G5:1 C6:1 G5:1 E5:1 C5:1 | F5:1 A5:1 C6:1 A5:1 F5:1 A5:1 | G5:1 B5:1 D6:1 B5:1 G5:1 F5:1 | D5:1 F5:1 B5:1 G5:1 F5:1 D5:1", "C6:2 B5:1 C6:2 G5:1 | A5:2 G5:1 A5:2 F5:1 | G5:1 A5:1 B5:1 C6:1 B5:1 A5:1 | G5:2 F5:1 D5:3",
               "E6:1 D6:1 C6:1 B5:1 A5:1 G5:1 | A5:1 G5:1 F5:1 E5:1 D5:1 C5:1 | D5:1 G5:1 B5:1 D6:1 B5:1 G5:1 | F5:1 D5:1 B4:1 G4:3", "G5:1 E5:1 G5:1 C6:3 | A5:1 F5:1 A5:1 C6:3 | B5:1 G5:1 B5:1 D6:2 C6:1 | B5:1 A5:1 G5:1 F5:1 E5:1 D5:1"]
        pu = "C6:2 E6:1 C6:2 A5:1 | F5:2 A5:1 D6:3 | B5:1 D6:1 B5:1 G5:1 F5:1 D5:1 | E5:2 G5:1 C6:3 | E6:2 D6:1 C6:2 B5:1 | A5:1 B5:1 C6:1 D6:3 | F5:1 G5:1 A5:1 B5:1 C6:1 D6:1 | C6:3 -:3"; co = "A5:2 C6:1 A5:2 F5:1 | G5:2 E5:1 C5:3 | F5:1 G5:1 F5:1 D5:1 B4:1 D5:1 | E5:3 G5:3 | C6:2 A5:1 F5:2 A5:1 | G5:1 C6:1 E6:1 C6:1 G5:1 E5:1 | D5:1 F5:1 G5:1 B5:1 G5:1 F5:1 | D5:1 F5:1 G5:1 B5:3"
        for c, a in enumerate(C):
            T = c * 6 * e8; cl = ac(a); r, q = s._bajo(cl, 36); v = voces(cl, 60, 4)
            for p, m in ((0, r), (2, q if q > r else q + 12), (4, r + 12)) if c % 2 else ((0, r), (3, q if q > r else q + 12), (5, r + 12)): e += [s._ev(T + p * e8, s.arpa.toca(m, 1.0, .85), .8, -.15, .004), s._ev(T + p * e8, s.bajo.toca(m - 12 if m > 47 else m, 1.6 * e8, .6), .4, 0, .004)]
            for k in range(6): f = k in ((0, 2, 4) if c % 2 else (0, 3)); e += s.rasgueo(v, T + k * e8, (.9 if f else .4) * e8, .9 if f else .5, .36 if f else .2, -.45, k % 2 == 0, .005, .03)
            for k in range(6): e += s.tambor(s.sonaja[(k + c) % 5] if k % 3 else s.pandero[c % 2], T + k * e8, .1 if k % 3 else .2, .45)
            for p, j, vv in ((0, 0, .24), (3, 1, .17), (5, 2, .12)) if c % 2 == 0 else ((0, 0, .24), (2, 2, .13), (4, 1, .17)): e += s.tambor(s.caja[j], T + p * e8, vv, .1)
        for z, m in enumerate([mot[0], mot[1], mot[2], mot[3]]): e += s.canta("arpa", m, z * 24, e8, .95, .8, .12, 0, 2.2)
        e += s.canta("arpa", pu, 96, e8, .95, .78, .12, 0, 2.2, -2, "C", .5, .0) + s.canta("violin", "C6:6 A5:6 B5:6 G5:6 C6:6 A5:6 B5:6 C6:6", 96, e8, .6, .16, .38, 0, 1)
        for z, m in enumerate([mot[1], mot[0], mot[3], mot[2]]): e += s.canta("arpa", m, 144 + z * 24, e8, .95, .78, .12, 0, 2.2) + s.canta("nylon", m, 144 + z * 24, e8, .75, .34, .3, -12, 1.1)
        e += s.canta("arpa", co, 240, e8, .95, .8, .12, 0, 2.2, 2, "C", .5, .25)
        return mezcla(e, len(C) * 6 * e8, .15, 1.2, .5, True)

    # ── 5. «Tehuantepec de tarde»: vals de marimba (con sus redobles) ──
    def marimbas(s):
        n = 60 / 152; C = "F F Bb Bb C7 C7 F F F F Bb Bb C7 C7 F F Dm Dm Gm Gm C7 C7 F F Bb Bb F F C7 C7 F C7".split(); e = []
        for c, a in enumerate(C):
            T = c * 3; cl = ac(a); r, q = s._bajo(cl, 36); v = voces(cl, 57, 3); e += [s._ev(T * n, s.bajo.toca(r if c % 2 == 0 else q, 1.6 * n, .8), .85, 0, .003), s._ev(T * n, s.marimba.toca(max(45, r + 12), .8, .8), .6, -.3, .003)]
            for t in (1, 2):
                for m in v: e.append(s._ev((T + t) * n, s.marimba.toca(m, .3, .6), .34, -.35, .004))
                e += s.tambor(s.maraca[(c + t) % 6], (T + t) * n, .16, .4)
            e += s.tambor(s.bombo, T * n, .14, 0)
        M = "C5:2 D5:1 | F5:2 A5:1 | G5:2 F5:1 | D5:3 | E5:2 G5:1 | Bb5:2 G5:1 | A5:3 | -:1 A5:1 Bb5:1 | C6:2 A5:1 | F5:2 C5:1 | D5:2 F5:1 | Bb5:3 | G5:1 A5:1 Bb5:1 | E5:2 G5:1 | F5:3 | -:3"
        N = "A5:2 D6:1 | F5:2 A5:1 | G5:2 Bb5:1 | D5:3 | C5:1 E5:1 G5:1 | Bb5:2 A5:1 | A5:1 G5:1 F5:1 | C5:3 | D5:2 F5:1 | Bb5:2 D6:1 | C6:2 A5:1 | F5:3 | G5:1 F5:1 E5:1 | D5:1 E5:1 G5:1 | F5:3 | -:3"
        def redoble(texto, t0, ter):
            t = t0
            for x in texto.replace("Bb", "A#").split():
                if x == "|": continue
                m, d = x.split(":"); d = float(d)
                if m != "-":
                    a = midi(m); b = grado(a, "F", ter); pa = .072; q = max(1, int(d * n / pa * .92))
                    if d * n < .5: q = 1
                    for k in range(q): e.append(s._ev(t * n + k * pa, s.marimba.toca(a if k % 2 == 0 or q == 1 else b, .5, .9 * (1 if k == 0 else .5 + .3 * np.sin(np.pi * k / q))), .62 if k == 0 else .42, .1 if k % 2 == 0 else .25, .002))
                    if q == 1: e.append(s._ev(t * n, s.marimba.toca(b, .5, .7), .4, .25, .002))
                t += d
        redoble(M, 0, -2); redoble(N, 48, -2); e += s.canta("flauta", "-:48", 0, n) + s.canta("marimba", "F4:3 A4:3 D5:3 Bb4:3 G4:3 E4:3 C5:3 A4:3 ".replace("Bb", "A#") * 2, 48, n, .6, .26, -.1, 0, 1.2)
        return mezcla(e, 96 * n, .14, 1.0, .45, True)

    # ── 6. «Cempasúchil»: guitarra y violín, para el camposanto ──
    def cempasuchil(s):
        n = 60 / 88; C = "Am Am G G F F E7 E7 Am Am Dm Dm E7 E7 Am Am C C G G Dm Am E7 Am".split(); e = []
        for c, a in enumerate(C):
            T = c * 3; cl = ac(a); r, q = s._bajo(cl, 40); v = voces(cl, 55, 4)
            e.append(s._ev(T * n, s.nylon.toca(r, 2.6 * n, .8, .5), .8, -.2, .006)); e.append(s._ev(T * n, s.bajo.toca(r - 12 if r > 43 else r, 2.6 * n, .5, .4), .4, 0, .006))
            for t, k, vv in ((.5, 0, .5), (1, 1, .55), (1.5, 2, .6), (2, 3, .55), (2.5, 2, .45)): e.append(s._ev((T + t) * n, s.nylon.toca(v[k], 1.6 * n, vv, .4), .6, -.25 + .06 * k, .008))
            if c % 2 == 0: e.append(s._ev(T * n, s.cello.toca(r - 12 if r > 47 else r, 5.6 * n, .5, .6), .26, .1, .01))
        M = "A4:2 B4:1 | C5:2 E5:1 | D5:2 C5:1 | B4:3 | A4:1 C5:1 F5:1 | E5:2 C5:1 | B4:3 | G#4:3 | E5:2 D5:1 | C5:1 B4:1 A4:1 | F5:2 E5:1 | D5:3 | B4:1 D5:1 F5:1 | E5:1 D5:1 G#4:1 | A4:3 | -:3 | G5:2 E5:1 | C5:2 E5:1 | D5:2 B4:1 | G4:3 | F5:1 E5:1 D5:1 | C5:2 A4:1 | B4:1 C5:1 G#4:1 | A4:3"
        e += s.canta("violin", M, 0, n, .7, .4, .22, 0, 1.0, 0, "Am", apoya=1) + s.canta("flauta", "-:3 " * 16 + "E5:3 C5:3 B4:3 G4:3 A4:3 E4:3 G#4:3 A4:3", 0, n, .55, .2, -.3, 0, 1)
        e += s.canta("celesta", "-:3 -:2 A5:1 " * 8, 0, n, .5, .1, .4, 0, 2)
        return mezcla(e, 72 * n, .42, 2.8, .26, True)

    # ── 7. El organillo: «La cucaracha» y un valsecito (flautas de tubo, un poquito desafinadas, con su soplido) ──
    def organillo(s):
        r = np.random.default_rng(3); aire = filtro(filtro(r.standard_normal(SR * 3), "high", 1500), "low", 7000) * .012
        def tubo(m, dur, vel):
            f = 440 * 2 ** ((m - 69 + ((m * 7) % 5 - 2) * .035) / 12); N = int(SR * (dur + .06)); t = np.arange(N) / SR; w = 2 * np.pi * f * (t + .00016 * np.sin(2 * np.pi * 5.2 * t) / 5.2); y = np.sin(w) + .34 * np.sin(2 * w + .5) + .2 * np.sin(3 * w) + .07 * np.sin(4 * w + 1) + .05 * np.sin(5 * w)
            y += aire[: N] * 9 * np.exp(-t * 30) + aire[:N] * 2; return y * np.minimum(1, t / .022) * np.minimum(1, (dur + .06 - t) / .05) * .1 * vel
        C = "C C C C G7 G7 G7 C " * 2 + "F C G7 C F C G7 C"; e = []; n = 60 / 126
        for c, a in enumerate(C.split()):
            T = c * 4; cl = ac(a); b, q = s._bajo(cl, 43)
            for t, m in ((0, b), (2, q)): e.append(s._ev((T + t) * n, tubo(m, .8 * n, .9), .5, -.05, .004))
            for t in (1, 3):
                for m in voces(cl, 59, 3): e.append(s._ev((T + t) * n, tubo(m, .4 * n, .6), .32, .05, .004))
        A = "-:2.5 G4:.5 G4:.5 G4:.5 | C5:1.5 E5:1 G4:.5 G4:.5 G4:.5 | C5:1.5 E5:2.5 | C5:1 C5:.5 B4:.5 B4:.5 A4:.5 A4:1 | G4:2.5 G4:.5 G4:.5 G4:.5 | B4:1.5 D5:1 G4:.5 G4:.5 G4:.5 | B4:1.5 D5:2.5 | G5:1 A5:.5 G5:.5 F5:.5 E5:.5 D5:1"
        A2 = A.replace("-:2.5 G4:.5 G4:.5 G4:.5", "C5:2.5 G4:.5 G4:.5 G4:.5", 1); B = "C5:1 A5:1 A5:.5 B5:.5 A5:1 | G5:1 E5:.5 F5:.5 G5:2 | F5:1 D5:1 G5:.5 F5:.5 D5:1 | E5:2 C5:2 | A5:1 C6:1 B5:.5 A5:.5 F5:1 | G5:1 C6:1 G5:.5 E5:.5 C5:1 | D5:.5 E5:.5 F5:.5 G5:.5 B4:1 D5:1 | C5:2.5 -:1.5"
        for t0, M in ((0, A), (32, A2), (64, B)):
            t = t0
            for x in M.split():
                if x == "|": continue
                m, d = x.split(":"); d = float(d)
                if m != "-":
                    k = midi(m) + 12; e.append(s._ev(t * n, tubo(k, d * n * .88, .9), .62, .1, .003)); e.append(s._ev(t * n, tubo(grado(k, "C", -2), d * n * .88, .8), .34, -.1, .003))
                    if d >= 1.5: e += [s._ev((t + .5 + j * .25) * n, tubo(k + (0, 4, 7)[j % 3] - 0 if False else voces(ac("C" if t0 == 64 or (t - t0) < 12 else "G7"), k, 3)[j % 3], .2 * n, .5), .2, .2, .003) for j in range(int((d - .5) / .25))]
                t += d
        return mezcla(e, 96 * n, .07, .6, .4, True)

    # ── 8. La banda del pueblo: el arranque del jarabe y su polka ──
    def banda(s):
        e8 = 60 / 124 / 3; C = ("C C C G G G G C " * 2 + "F F C C G G C C " + "F C G C F C G C " + "C C C G G G G C").split(); e = []
        for c, a in enumerate(C):
            T = c * 6 * e8; cl = ac(a); r, q = s._bajo(cl, 29); v = voces(cl, 60, 3)
            for p, m in ((0, r), (3, q)): e.append(s._ev(T + p * e8, s.tuba.toca(m, 1.7 * e8, .95, .09), .95, -.1, .004))
            for p in (2, 5):
                for j, m in enumerate(v): e.append(s._ev(T + p * e8, s.trompeta.toca(m, .6 * e8, .55, .05), .2, -.4 + .1 * j, .004))
            for p, x, vv in ((0, s.bombo, .34), (3, s.bombo, .26), (2, s.tarola[0], .2), (5, s.tarola[0], .24), (4, s.tarola[1], .08)): e += s.tambor(x, T + p * e8, vv, .1)
            if c % 8 == 7:
                for k in range(6): e += s.tambor(s.tarola[0], T + k * e8 * .5 + 3 * e8, .1 + .03 * k, .1)
            for p in (0, 3): e += s.tambor(s.pandero[c % 2], T + p * e8, .1, .4)
        J = "C5:2 G4:1 C5:2 G4:1 | C5:5 G4:1 | C5:1 D5:1 C5:1 B4:1 C5:1 G4:1 | D5:5 G4:1 | B4:2 G4:1 B4:2 G4:1 | B4:5 G4:1 | B4:1 C5:1 B4:1 A4:1 B4:1 G4:1 | C5:5 G4:1"
        K = "A5:2 A5:1 G5:1 A5:1 G5:1 | F5:2 C5:1 F5:3 | G5:2 G5:1 F5:1 G5:1 F5:1 | E5:2 C5:1 E5:3 | D5:1 E5:1 F5:1 G5:2 F5:1 | D5:2 B4:1 G4:3 | C5:1 E5:1 G5:1 C6:2 G5:1 | E5:3 -:3"
        L = "C6:3 A5:3 | G5:2 E5:1 C5:3 | B4:1 C5:1 D5:1 F5:2 D5:1 | E5:3 G5:3 | A5:1 C6:1 A5:1 F5:2 A5:1 | G5:1 C6:1 G5:1 E5:2 C5:1 | D5:1 G5:1 F5:1 D5:1 B4:1 D5:1 | C5:3 -:3"
        k = dict(vel=.9, vol=.5, pan=-.14, tercera=-2, esc="C", pan2=.1, liga=.82, v2=.72); e += [s._ev(0, s.metal.toca(67, .1, .01), .01, 0)]
        e += s.canta("metal", J, 0, e8, **k) + s.canta("metal", J, 48, e8, **k) + s.canta("flauta", J, 48, e8, .8, .3, .35, 12, .9, trino=True)
        e += s.canta("metal", K, 96, e8, **k) + s.canta("metal", L, 144, e8, **{**k, "liga": .95}) + s.canta("flauta", "-:3 C6:1 D6:1 E6:1 | G6:3 -:3 | -:3 D6:1 E6:1 F6:1 | G6:3 -:3 | -:3 A6:1 G6:1 F6:1 | E6:3 -:3 | -:3 B5:1 C6:1 D6:1 | E6:3 -:3", 144, e8, .8, .3, .35, 0, .9) + s.canta("metal", J, 192, e8, **k) + s.canta("flauta", J, 192, e8, .8, .3, .35, 12, .9, trino=True)
        return mezcla(e, len(C) * 6 * e8, .16, 1.1, .45, True)

    # ── 9. «Danzón del muelle» ──
    def danzon(s):
        n = 60 / 104; C = "G G Am7 D7 D7 D7 G G G G7 C Cm6 G E7 Am7 D7 Em Em B7 B7 C G A7 D7 G G7 C Cm6 G E7 D7 G".split(); e = []
        for c, a in enumerate(C):
            T = c * 2; cl = ac(a); r, q = s._bajo(cl, 31); v = voces(cl, 59, 3)
            for t, m, d in ((0, r, .9), (1, q, .45), (1.5, r, .45)): e.append(s._ev((T + t) * n, s.bajo.toca(m, d * n, .85, .1), .9, 0, .003))
            cin = (0, .5, .75, 1.25, 1.5) if c % 2 == 0 else (0, .5, 1, 1.5)
            for t in cin:
                for m in v: e.append(s._ev((T + t) * n, s.piano.toca(m, .3 * n, .6, .08), .26, -.35, .003))
                e += s.tambor(s.caja[1 if t else 0], (T + t) * n, .12, .25)
            for k, vv in ((0, .22), (.5, .1), (.75, .1), (1, .2), (1.5, .1), (1.75, .1)): e.append(s._ev((T + k) * n, s.escobilla[: int(SR * .2)] * vv, 1, .42, .003))
        M = "D5:1 B4:.5 D5:.5 | G5:1.5 F#5:.5 | E5:.5 F#5:.5 E5:.5 C5:.5 | A4:2 | F#5:1 D5:.5 F#5:.5 | A5:1.5 G5:.5 | F#5:.5 E5:.5 D5:.5 C5:.5 | B4:2 | D5:1 G5:1 | B5:1.5 A5:.5 | G5:.5 E5:.5 C5:.5 E5:.5 | G5:1 D#5:1 | D5:.5 G5:.5 B5:1 | G#5:1 B5:1 | A5:.5 G5:.5 E5:.5 C5:.5 | D5:1 F#5:1"
        N = "G5:1.5 F#5:.5 | E5:1 B4:1 | D#5:1 F#5:.5 A5:.5 | B5:2 | C6:.5 B5:.5 A5:.5 G5:.5 | B5:1 G5:1 | C#5:.5 E5:.5 A5:1 | F#5:2 | D5:1 G5:1 | B5:1.5 A5:.5 | G5:.5 E5:.5 C5:.5 E5:.5 | G5:1 D#5:1 | D5:.5 G5:.5 B5:1 | G#5:1 B5:1 | A5:.5 F#5:.5 D5:.5 F#5:.5 | G5:1.5 -:.5"
        e += s.canta("flauta", M, 0, n, .8, .46, .1, 0, .95) + s.canta("cuerdas", M, 0, n, .6, .18, .35, -12, 1) + s.canta("cuerdas", N, 32, n, .7, .38, .3, 0, 1, -2, "G", .7) + s.canta("violin", N, 32, n, .7, .2, .2, 0, 1)
        e += s.canta("metal", "-:2 | -:.5 G4:.5 B4:.5 E5:.5 | -:2 | -:.5 F#4:.5 B4:.5 D#5:.5 | -:2 | -:2 | -:2 | D5:.5 D5:.5 D5:1 | -:2 | -:2 | -:2 | -:2 | -:2 | -:2 | -:2 | G4:.5 B4:.5 D5:.5 G5:.5", 32, n, .6, .24, -.28, 0, .7)
        return mezcla(e, len(C) * 2 * n, .22, 1.5, .38, True)


PIEZAS = {"mexico-son": ("son", -24), "mexico-bolero": ("bolero", -25), "mexico-norteno": ("norteno", -24.5), "mexico-jarocho": ("jarocho", -24.5), "mexico-marimba": ("marimbas", -25), "mexico-cempasuchil": ("cempasuchil", -26), "mexico-organillo": ("organillo", -27), "mexico-banda": ("banda", -24.5), "mexico-danzon": ("danzon", -25)}

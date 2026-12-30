"""(Fase 130) Las dos vocecitas: cinco vocales dichas de verdad por personas (en español y catalán), pasadas por un vocoder de
estudio (WORLD) que separa el tono, la forma de la boca y el aire. Así, con la misma garganta de verdad:
  · voz-el: un poquito más joven que la grabación;  · voz-ella: más aguda y con la boca más chica.
De cada vocal, tres: dos dichas (con temblorcito distinto) y una en secreto (puro aire). Necesita: pip install pyworld
"""
import numpy as np
from taller import SR, filtro, orillas
VOCALES = {"a": 87712, "e": 87713, "i": 87682, "o": 87683, "u": 87717}
VOCES = {"voz-el": (164, 1.05), "voz-ella": (238, 1.2)}   # tono (Hz) y tamaño de la boca


def tramo(x, f, sp):
    """Lo más parejo y fuerte de la vocal: ~120 ms donde ni el tono ni la boca se mueven."""
    n = 24; e = np.log(sp.sum(1) + 1e-12); L = np.log(sp[:, 8:220] + 1e-14); mejor, q = -1e9, 0
    for a in range(0, len(f) - n):
        if (f[a:a + n] < 75).any() or np.ptp(f[a:a + n]) > 45: continue
        p = e[a:a + n].mean() - 2.2 * L[a:a + n].std(0).mean() - .01 * np.ptp(f[a:a + n])
        if p > mejor: mejor, q = p, a
    return q, n


def hace(trae, nombre):
    import pyworld as pw
    hz, boca = VOCES[nombre]; o = []
    for v, i in VOCALES.items():
        x = filtro(np.asarray(trae(i), float), "high", 60).copy(order="C"); f, t = pw.harvest(x, SR, f0_floor=70, f0_ceil=300); sp = pw.cheaptrick(x, f, t, SR); ap = pw.d4c(x, f, t, SR); a, n = tramo(x, f, sp)
        # La boca, más chica o más grande: se estira el dibujo de sus resonancias.
        k = np.arange(sp.shape[1]); est = lambda m: np.stack([np.interp(k / boca, k, r) for r in m]); S, A = np.exp(est(np.log(sp[a:a + n] + 1e-14))), np.clip(est(ap[a:a + n]), 1e-4, 1)
        for q in range(3):
            N = 104; w = (n - 1) * (.5 - .5 * np.cos(np.linspace(0, np.pi * (1.6 + q * .5), N) + q)); g = np.random.default_rng(i + q)   # va y viene por la vocal, sin repetirse igual
            m = np.stack([np.interp(w, np.arange(n), S[:, c]) for c in range(S.shape[1])], 1); r = np.stack([np.interp(w, np.arange(n), A[:, c]) for c in range(A.shape[1])], 1)
            u = np.arange(N) * .005; tiembla = 1 + .011 * np.sin(2 * np.pi * 5.3 * u + q) + np.convolve(g.normal(0, .012, N), np.ones(7) / 7, "same")
            if q == 2: r = np.ones_like(r); m = m * (np.linspace(0, 1, m.shape[1]) * 14 + .12)[None] .clip(0, 1.6)   # en secreto: todo aire, y más clarito
            y = pw.synthesize((hz * tiembla).astype(float), m.copy(order="C"), np.clip(r, 1e-4, 1).copy(order="C"), SR, 5.0)
            y = filtro(filtro(y, "high", 110 if hz < 200 else 160), "low", 8500); y = y[int(SR * .02): int(SR * .5)]
            o.append(orillas(y / (np.sqrt(np.mean(y ** 2)) + 1e-9) * .1, .004, .05))
    return o

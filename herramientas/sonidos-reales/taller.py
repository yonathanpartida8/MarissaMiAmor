"""(Fase 130) EL TALLER DE LOS SONIDOS: de grabaciones reales (CC0) a los archivos que suenan en la casita.

Limpia el fondo, busca cada golpecito o pasito dentro de la grabación, los recorta sin tronidos, les pone el mismo volumen
percibido (norma ITU-R BS.1770, la de la tele y las plataformas de música) y cuida que nada sature. Los ambientes salen en
estéreo de verdad: cada oído lleva otro pedazo de la misma grabación, por eso se oyen anchos y no «metidos en la cabeza».
Lo usa hacer.py; no hay que correrlo aparte. Necesita numpy, scipy y soundfile.
"""
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, sosfiltfilt, resample_poly, stft, istft, lfilter

SR = 44100
db = lambda x: 10 ** (x / 20)


def lee(ruta):
    x, sr = sf.read(ruta, dtype="float64", always_2d=True)
    x = x.mean(1)
    if sr != SR:
        g = np.gcd(sr, SR); x = resample_poly(x, SR // g, sr // g)
    return x - x.mean()


def filtro(x, tipo, f, orden=2):
    return sosfiltfilt(butter(orden, f, tipo, fs=SR, output="sos"), x, axis=0) if len(x) > 60 else x


def campana(x, f, g, q=0.8):
    """Un botón de ecualizador: sube o baja `g` dB alrededor de `f`."""
    A, w = 10 ** (g / 40), 2 * np.pi * f / SR; a = np.sin(w) / (2 * q)
    b = np.array([1 + a * A, -2 * np.cos(w), 1 - a * A]); c = np.array([1 + a / A, -2 * np.cos(w), 1 - a / A])
    return lfilter(b / c[0], c / c[0], x, axis=0)


def limpia(x, cuanto=12.0):
    """Le quita el soplido de fondo: aprende cómo suena cuando no pasa nada y lo baja, sin comerse las colas."""
    n = 2048
    if len(x) < n * 3 or cuanto <= 0: return x
    _, _, Z = stft(x, SR, nperseg=n, noverlap=n * 3 // 4); M = np.abs(Z); e = M.sum(0)
    q = np.argsort(e)[: max(4, int(len(e) * 0.12))]; ruido = M[:, q].mean(1, keepdims=True) * 1.6 + 1e-9
    G = np.clip((M ** 2 - ruido ** 2) / (M ** 2 + 1e-12), 0, 1) ** 0.5
    k = np.array([.25, .5, .25]); G = np.apply_along_axis(lambda v: np.convolve(v, k, "same"), 0, G)
    for j in range(1, G.shape[1]): G[:, j] = np.maximum(G[:, j], G[:, j - 1] * 0.72)
    piso = db(-cuanto); _, y = istft(Z * (piso + (1 - piso) * G), SR, nperseg=n, noverlap=n * 3 // 4)
    return y[: len(x)]


def _k(x):
    y = lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, 0.73248077421585], x, axis=0)
    return lfilter([1.0, -2.0, 1.0], [1, -1.99004745483398, 0.99007225036621], y, axis=0)


def fuerza(x, ventana=0.4, modo="max"):
    """Qué tan fuerte lo oye una persona (LUFS): el momento más fuerte, o el promedio de lo que suena."""
    y = _k(x) ** 2; y = y.sum(1) if y.ndim > 1 else y; w = min(len(y), int(SR * ventana)); c = np.cumsum(np.r_[0, y])
    p = (c[w:] - c[:-w]) / int(SR * ventana); p = p[:: max(1, w // 8)]
    if modo == "max": return -0.691 + 10 * np.log10(p.max() + 1e-12)
    a = p[p > 10 ** (-7)]; a = a if len(a) else p; m = a.mean(); return -0.691 + 10 * np.log10(a[a > m * 0.1].mean() + 1e-12)


def tope(x, techo=-1.5):
    """Un limitador suave: si un pico se pasa, lo baja poquito a poco (nunca lo corta en seco: eso es lo que truena)."""
    t = db(techo); m = np.abs(x).max(1) if x.ndim > 1 else np.abs(x)
    if m.max() <= t: return x
    g = np.minimum(1, t / np.maximum(m, 1e-9)); h = int(SR * 0.004)
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    g = uniform_filter1d(minimum_filter1d(g, h * 2 + 1), h * 2 + 1)
    return np.clip(x * (g[:, None] if x.ndim > 1 else g), -t, t)


def orillas(x, entra=0.003, sale=0.03):
    a, b = max(1, int(SR * entra)), max(1, int(SR * sale)); a, b = min(a, len(x) // 3), min(b, len(x) // 2); y = x.copy()
    r = 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, a)); s = 0.5 + 0.5 * np.cos(np.linspace(0, np.pi, b))
    y[:a] *= r[:, None] if x.ndim > 1 else r; y[-b:] *= s[:, None] if x.ndim > 1 else s
    return y


def eventos(x, umbral=-26, hueco=0.09, minimo=0.03, antes=0.006, cola=-46, maximo=2.5):
    """Dónde empieza y acaba cada sonidito (sube del `umbral`; acaba cuando se apaga hasta `cola`)."""
    h = int(SR * 0.004); w = int(SR * 0.012); e = np.sqrt(np.convolve(x * x, np.ones(w) / w, "same")[::h] + 1e-14); d = 20 * np.log10(e / e.max())
    r, i = [], 0
    while i < len(d):
        if d[i] < umbral: i += 1; continue
        a = i; b = i; q = i
        while q < len(d) and (q - b) * h / SR < hueco and (q - a) * h / SR < maximo:
            if d[q] >= umbral: b = q
            q += 1
        fin = b
        while fin + 1 < len(d) and d[fin + 1] > cola and (fin - a) * h / SR < maximo and not (d[fin + 1] >= umbral and fin > b + 2): fin += 1
        ini = a
        while ini > 0 and d[ini - 1] > cola and (a - ini) * h / SR < 0.03: ini -= 1
        if (b - a + 1) * h / SR >= minimo: r.append((max(0, ini * h - int(SR * antes)), min(len(x), fin * h + h), float(d[a:b + 1].max())))
        i = max(fin, b) + 1
    return r


def elige(x, ev, n):
    """Los `n` más parejos entre sí (ni el más débil ni el que se salió de tono), en el orden en que pasaron."""
    if len(ev) <= n: return ev
    L = np.array([[p, np.log((b - a) / SR) * 6] for a, b, p in ev]); m = np.median(L, 0); o = np.argsort(np.abs(L - m).sum(1))[:n]
    return [ev[i] for i in sorted(o)]


def tono(x, st):
    """Más agudo o más grave (cambia también lo que dura), en semitonos."""
    if not st: return x
    k = 2 ** (st / 12); n = int(len(x) / k); return np.interp(np.arange(n) * k, np.arange(len(x)), filtro(x, "low", min(20000, 20000 / k)) if k > 1 else x)


def pega(partes, hueco=0.12):
    """Las variantes en un solo archivo, con silencio en medio; devuelve también dónde está cada una."""
    g = np.zeros((int(SR * hueco),) + partes[0].shape[1:]); o, t, s = [np.zeros((int(SR * 0.05),) + partes[0].shape[1:])], [], int(SR * 0.05)
    for p in partes: t.append([round(s / SR, 4), round(len(p) / SR, 4)]); o += [p, g]; s += len(p) + len(g)
    return np.concatenate(o), t


def cama(clips, dura=24.0, cruce=3.0):
    """Un ambiente en estéreo: por cada oído, pedazos distintos cosidos con cruces largos para que no se note ninguna costura."""
    def tira(k):
        o = np.zeros(int(SR * dura)); p = 0; n = k; c = int(SR * cruce)
        while p < len(o):
            x = clips[n % len(clips)]; corre = int(len(x) * (0.37 * k + 0.21 * (n - k))) % max(1, len(x) - c * 2) if len(x) > c * 3 else 0
            y = x[corre:]; y = y[: len(o) - p]
            if len(y) < c * 1.2 and p: break
            v = np.ones(len(y)); m = min(c, len(y) // 2)
            if p: v[:m] = np.sin(np.linspace(0, np.pi / 2, m))
            if p + len(y) < len(o): v[-m:] = np.cos(np.linspace(0, np.pi / 2, m))
            o[p:p + len(y)] += y * v; p += len(y) - m; n += 1
            if m <= 0: break
        return o[: min(len(o), p + c)]
    a, b = tira(0), tira(1); n = min(len(a), len(b)); return np.stack([a[:n], b[:n]], 1)

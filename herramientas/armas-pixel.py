#!/usr/bin/env python3
"""(Fase 135) LAS ARMAS DEL JUEGO, CUADRITO POR CUADRITO.
Dibuja la hoja de sprites EditorDev/assets/mundo/px/armas.png y su índice armas.json: cada arma con sus piezas sueltas (corredera, cargador,
bomba, cartuchos…) para poder animarlas. Debajo de cada pieza va su grosor (qué tan ancha es en cada cuadrito): con eso el juego la levanta
en bulto y se ve bien desde cualquier lado. Proporciones de la pistola: «Service Pistol» de Mateusz Sadek (Poly Haven, CC0).
Uso: python3 herramientas/armas-pixel.py [vista.png]"""
import json, os, sys
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'EditorDev', 'assets', 'mundo', 'px')
P = {  # una sola paleta, con las sombras tirando a morado y las luces a crema (como todo lo demás del juego)
    'K': '#1d1623', '1': '#2b2735', '2': '#403e52', '3': '#5b5d75', '4': '#8489a0', '5': '#b6bfcb', '6': '#e6ecea', '7': '#ffffff',
    'a': '#341a17', 'b': '#56291c', 'c': '#7b4025', 'd': '#a05f31', 'e': '#c78546', 'f': '#e6b06a', 'g': '#f6d79a',
    'x': '#8a5a22', 'y': '#cf9a3c', 'z': '#f8dc80', 'r': '#7c1f25', 'R': '#b93532', 'S': '#e2604a',
    'n': '#14121a', 'm': '#23212c', 'o': '#383644', 'w': '#efe6d2', 'v': '#c9bba6',
}
def hex3(c): return tuple(int(c[i:i + 2], 16) for i in (1, 3, 5))
class Hoja:
    """Una pieza: cuadritos {(x, y): letra} y su grosor {(x, y): cuadritos de ancho}."""
    def __init__(s, w, h): s.w, s.h, s.p, s.g = w, h, {}, {}
    def pon(s, x, y, c, g=1):
        if 0 <= x < s.w and 0 <= y < s.h and c not in '. ': s.p[x, y] = c; s.g[x, y] = g
    def txt(s, x0, y0, L, g):
        """Dibujo a mano. g: grosor (número) o función de la letra."""
        for y, f in enumerate(L):
            for x, c in enumerate(f): s.pon(x0 + x, y0 + y, c, g(c) if callable(g) else g)
        return s
    def contorno(s, c='K', g=1):
        b = dict(s.p)
        for (x, y) in b:
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                if (x + dx, y + dy) not in b: s.pon(x + dx, y + dy, c, g)
        return s
def rampa(R_, v): return R_[max(0, min(len(R_) - 1, int(v * len(R_))))]
def ruido(x, y=0, s=0): n = (x * 374761393 + y * 668265263 + s * 974711) & 0xffffffff; n = ((n ^ (n >> 13)) * 1274126177) & 0xffffffff; return ((n ^ (n >> 16)) & 1023) / 1023

def pistola():
    """La que se ve en la mano: 22 cuadritos de largo."""
    gr = lambda c: 1 if c == 'K' else 3 if c in 'abcdef' else 3
    cu = Hoja(23, 15).txt(0, 0, [
        "......................",
        "......................",
        "......................",
        "K33222222222222222211K",
        ".K22cddccKK1111111KKK.",
        "..KcdeccbK2.3.K2K.....",
        "..KdeedcbK..3..K2K....",
        "..KcdydcbK.3...K2K....",
        ".KbcdccbKK2222222K....",
        ".KbdcdcbK.KKKKKKK.....",
        "KbcdcdbK..............",
        "KbdydcbK..............",
        "K3222221K.............",
        ".KKKKKKK..............",
    ], gr)
    co = Hoja(23, 15).txt(0, 0, [
        ".K4KKKKKKKKKKKKKKK.K4K",
        "K66566666666666666K65K",
        "K43241435444433344433K",
        ".KKKKKKKKKKKKKKKKKKKK.",
    ], lambda c: 1 if c == 'K' else 3)
    for x in range(1, 21): co.p.pop((x, 3), None); co.g.pop((x, 3), None)
    ca = Hoja(8, 11).txt(0, 0, [
        "..KyzK..", "..KoooK.", "..K1o2K.", ".K1o2K..", ".K1y2K..", ".K1o2K..", "K1y2K...", "K1o2K...", "K1o2K...", "K33332K.", ".KKKKK..",
    ], lambda c: 1 if c == 'K' else 2)
    return {'cuerpo': cu, 'corredera': co, 'cargador': ca}, dict(mano=[8, 7], boca=[21, 2], izq=[5, 9], mag=[2, 4])

def pistola_hud():
    """La de la tarjeta de la pantalla, del doble de grande y con todo su detalle."""
    W, H = 50, 31
    cu, co = Hoja(W, H), Hoja(W, H)
    # Corredera: arriba la luz, ranuras atrás, ventanilla de expulsión y el punto de mira.
    for x in range(3, 47):
        corta = x > 32
        for y in range(3, 10 if not corta else 7):
            if x < 6 and y < 3 + (6 - x): continue
            v = (y - 3) / (6 if not corta else 3.4); c = rampa('665443322' if not corta else '65421', v)
            if corta and y == 3: c = '6' if x % 9 else '5'
            co.pon(x, y, c, 4 if not corta else 3)
    for x in range(8, 16, 2):
        for y in range(5, 9): co.pon(x, y, '2', 4); co.pon(x + 1, y, '5' if y < 7 else '4', 4)
    for x in range(20, 29):
        for y in range(4, 7): co.pon(x, y, {4: '1', 5: 'x' if x > 22 else 'n', 6: 'y' if x > 22 else '1'}[y], 4)
    for x, y, c in [(5, 2, '4'), (6, 2, '3'), (43, 2, '4'), (44, 2, '5'), (44, 1, 'z'), (17, 7, '6'), (18, 7, '5'), (30, 8, '2'), (31, 8, '2')]: co.pon(x, y, c, 2)
    co.contorno()
    # Armazón, guardamonte, gatillo y seguro.
    for x in range(3, 34):
        for y in range(10, 13 if x > 13 else 12): cu.pon(x, y, '4' if y == 10 else '3' if y == 11 else '2', 4)
    for x, y in [(26, 13), (27, 14), (28, 15), (28, 16), (28, 17), (27, 18), (26, 19), (25, 20), (24, 20), (23, 20), (22, 20), (21, 20), (20, 20), (19, 19)]: cu.pon(x, y, '4' if y < 16 else '3', 2)
    for x, y, c in [(22, 13, '5'), (22, 14, '5'), (21, 15, '4'), (21, 16, '4'), (22, 17, '3')]: cu.pon(x, y, c, 1)
    for x, y, c in [(15, 11, '6'), (16, 11, '1'), (30, 11, '6'), (30, 12, '1')]: cu.pon(x, y, c, 4)
    # Cachas de madera con su veta, su picado y sus dos tornillos.
    for y in range(12, 28):
        t = (y - 12) / 15; x0 = round(7.4 - 5.4 * t ** .9 + (1.4 if y < 15 else 0)); x1 = round(18.4 - 5.2 * t - (1.5 if y > 15 else 0) + (1 if y < 14 else 0))
        for x in range(x0, x1 + 1):
            u = (x - x0) / max(1, x1 - x0); c = '5' if x == x0 else '3' if x == x0 + 1 else rampa('deeddccbba', (u - .1) / .9)
            if 2 < x - x0 < x1 - x0 - 1 and c in 'decb':
                if 16 < y < 25 and (x + y) % 3 == 0: c = {'e': 'd', 'd': 'c', 'c': 'b', 'b': 'a'}[c]
                elif 16 < y < 25 and (x - y) % 3 == 0 and c == 'd': c = 'e'
                elif ruido(x // 3, y, 3) > .8: c = {'e': 'f', 'd': 'e', 'c': 'd', 'b': 'c'}[c]
            cu.pon(x, y, c, 4 if c in 'abcdef' else 3)
    for x in range(1, 15): cu.pon(x, 28, '4' if x < 5 else '3' if x < 11 else '2', 4)
    for x, y in [(12, 14), (6, 25)]: cu.pon(x, y, 'z', 4); cu.pon(x + 1, y, 'y', 4); cu.pon(x, y + 1, 'x', 4)
    cu.contorno()
    for k in [k for k, c in cu.p.items() if c == 'K' and k[1] <= 9]: del cu.p[k], cu.g[k]
    ca = Hoja(16, 24)
    for y in range(3, 20):
        x0 = round(7 - (y - 3) * .32)
        for x in range(x0, x0 + 7): ca.pon(x, y, '4' if x == x0 else '3' if x == x0 + 1 else '1' if x == x0 + 6 else '2', 2)
        if y % 3 == 1 and y > 4: ca.pon(x0 + 3, y, 'y', 2); ca.pon(x0 + 4, y, 'x', 2)
    for x in range(1, 12): ca.pon(x, 20, '4', 3); ca.pon(x, 21, '2', 3)
    for x, c in zip(range(7, 14), 'xyyzyRS'): ca.pon(x, 2, c, 2)
    for x, c in zip(range(8, 13), 'yzzyR'): ca.pon(x, 1, c, 2)
    ca.contorno(); return {'cuerpo': cu, 'corredera': co, 'cargador': ca}, dict(mag=[1, 10])

def escopeta():
    """De bomba: cañón pavonado, tubo de cartuchos, bomba de madera con canales, culata con veta y su cantonera roja."""
    W, H = 66, 19; cu, bo = Hoja(W, H), Hoja(W, H)
    # Culata: baja hacia atrás, con curva arriba (la mejilla) y abajo.
    for x in range(1, 20):
        t = (19 - x) / 18; ya = 4.6 + 3.6 * t ** .85; yb = 9.2 + 6.6 * t ** .72 - (1.1 if 11 < x < 17 else 0)
        for y in range(round(ya), round(yb) + 1):
            v = (y - ya) / max(1, yb - ya); c = rampa('feeddcccbba', v)
            n = ruido(x // 4, y, 5)
            if 0.18 < v < .9 and n > .72: c = {'f': 'g', 'e': 'f', 'd': 'e', 'c': 'd', 'b': 'c', 'a': 'b'}[c]
            elif 0.18 < v < .9 and n < .2: c = {'f': 'e', 'e': 'd', 'd': 'c', 'c': 'b', 'b': 'a', 'a': 'a'}[c]
            if 13 <= x <= 17 and .25 < v < .85 and (x + y) % 2 == 0: c = 'b'
            if x < 3: c = 'R' if v < .55 else 'r'
            if x == 3: c = 'n'
            cu.pon(x, y, c, 4 if .1 < v < .92 else 3)
    cu.pon(1, 9, 'S', 3); cu.pon(2, 9, 'S', 3)
    for x, y, c in [(7, 15, '5'), (7, 16, '4'), (8, 16, '3')]: cu.pon(x, y, c, 1)
    # Caja de mecanismos: acero, ventanilla con un cartucho asomado, grabado, pernos.
    for x in range(19, 33):
        for y in range(4, 11):
            if (x == 19 and y in (4, 10)) or (x == 32 and y == 10): continue
            c = '65443322'[y - 4]
            if x == 19: c = '4'
            if x == 32: c = '2'
            cu.pon(x, y, c, 4)
    for x in range(24, 31):
        for y in (5, 6): cu.pon(x, y, 'n' if x < 25 else ('S' if y == 5 else 'R') if x < 29 else ('z' if y == 5 else 'y'), 4)
    for x, y, c in [(21, 8, '6'), (22, 8, '2'), (30, 9, '6'), (31, 9, '1'), (25, 8, '5'), (26, 9, '4'), (27, 8, '5'), (28, 9, '4')]: cu.pon(x, y, c, 4)
    for x, y in [(21, 11), (21, 12), (22, 13), (23, 14), (24, 14), (25, 14), (26, 14), (27, 13), (28, 12), (28, 11)]: cu.pon(x, y, '4' if x < 24 else '3', 1)
    for x, y, c in [(24, 11, '5'), (24, 12, '4'), (25, 13, '3')]: cu.pon(x, y, c, 1)
    # Cañón, costilla, punto de latón; tubo con su tapa y su argolla.
    for x in range(33, 64):
        cu.pon(x, 3, '5' if x % 4 else '3', 1); cu.pon(x, 4, '6' if x % 11 else '5', 3); cu.pon(x, 5, '4', 3); cu.pon(x, 6, '2', 3)
        if x < 57: cu.pon(x, 7, '1', 1); cu.pon(x, 8, '5' if x % 9 else '4', 3); cu.pon(x, 9, '3', 3); cu.pon(x, 10, '1', 3)
    for y, c in [(8, '6'), (9, '4'), (10, '2')]: cu.pon(57, y, c, 3); cu.pon(58, y, '3' if y < 10 else '1', 3)
    for y in range(4, 11): cu.pon(54, y, '654321' [min(5, y - 4)], 3)
    cu.pon(62, 2, 'z', 1); cu.pon(63, 2, 'y', 1); cu.pon(63, 4, '4', 3); cu.pon(63, 5, 'n', 3)
    for x, y, c in [(55, 11, '5'), (54, 12, '4'), (56, 12, '3'), (55, 13, '3')]: cu.pon(x, y, c, 1)
    cu.contorno()
    # La bomba corre sobre el tubo.
    for x in range(38, 51):
        for y in range(7, 12):
            if x in (38, 50) and y in (7, 11): continue
            c = 'feddb'[y - 7] if (x - 38) % 3 else 'dcbba'[y - 7]
            bo.pon(x, y, c, 5 if y < 11 else 4)
    bo.contorno()
    ct = Hoja(9, 6)
    for x in range(1, 8):
        for y, f in ((1, 'zSSSSSR'), (2, 'yRRRRRr'), (3, 'xrrrrrr')): ct.pon(x, y, f[x - 1], 2)
    ct.contorno(); return {'cuerpo': cu, 'bomba': bo, 'cartucho': ct}, dict(mano=[23, 9], boca=[64, 5], izq=[44, 10], carga=[27, 11])

def bate():
    """Fresno barnizado con veta, sello quemado, cinta negra en el mango y raspones de tanto jugar."""
    W, H = 60, 11; b = Hoja(W, H); cy = 5.0
    for x in range(1, 59):
        r = 1.9 if x < 3 else 1.15 if x < 19 else 1.15 + (x - 19) / 20 * 1.75 if x < 39 else 2.95 if x < 56 else 2.5 if x == 56 else 1.9 if x == 57 else 1.1
        for y in range(round(cy - r), round(cy + r) + 1):
            v = (y - (cy - r)) / (2 * r); g = 2 * max(1, round((r * r - (y - cy) ** 2) ** .5)) - (0 if r > 2 else 1) if abs(y - cy) < r else 1
            if x < 3: c = rampa('edcb', v)
            elif x < 17: c = rampa('4oomn', v); c = 'n' if (x + y * 2) % 4 == 0 else c
            elif x < 19: c = 'S' if v < .4 else 'R' if v < .8 else 'r'
            else:
                c = rampa('ggffeedd', v); n = ruido(x // 6, y, 9); 
                if n > .7 and v > .2: c = {'g': 'f', 'f': 'e', 'e': 'd', 'd': 'c'}[c]
            b.pon(x, y, c, max(1, min(6, g)))
    for x, y in [(42, 4), (43, 3), (44, 3), (45, 3), (46, 3), (47, 4), (47, 5), (46, 6), (45, 6), (44, 6), (43, 6), (42, 5)]: b.pon(x, y, 'b', 6)
    for x, y in [(44, 4), (44, 5), (45, 5), (46, 4)]: b.pon(x, y, 'c', 6)
    for x, y, c in [(51, 3, 'e'), (52, 4, 'd'), (53, 4, 'd'), (50, 6, 'c'), (54, 6, 'c'), (36, 4, 'g'), (37, 4, 'g')]: b.pon(x, y, c, 6)
    b.contorno(); return {'cuerpo': b}, dict(mano=[9, 5], boca=[57, 5])

def macana():
    """La de los policías: negra, con su mango de goma y su correa."""
    b = Hoja(34, 9)
    for x in range(1, 33):
        for y in range(3, 6):
            if x in (1, 32) and y != 4: continue
            c = '4o1'[y - 3] if x > 11 else ('onn' if x % 3 else '3om')[y - 3]; b.pon(x, y, c, 3)
    for x in (12, 13): [b.pon(x, y, '54321'[y - 2], 4) for y in range(2, 7)]
    for x in range(20, 27): b.pon(x, 3, '5', 3)
    b.contorno(); return {'cuerpo': b}, dict(mano=[8, 4], boca=[32, 4])

def chispazo():
    """Los fogonazos (dos cuadros para la pistola y dos para la escopeta) y el casquillo de latón."""
    def flor(w, h, pu, s=0):
        b = Hoja(w, h); cy = h // 2
        for x in range(w):
            for y in range(h):
                v = x / (w - 1); d = abs(y - cy); m = (1 - v) * .55 + .12 if x > 1 else .35
                pico = any(abs((y - cy) - k * x) < .75 - v * .3 and x < L for k, L in pu); r = d / (h / 2)
                if r < m * .45 or (d < 1 and v < .97): b.pon(x, y, '7' if v < .45 else 'g')
                elif r < m: b.pon(x, y, 'z' if (x + y + s) % 3 else 'g')
                elif pico: b.pon(x, y, 'f' if x < w * .45 else 'S')
        return b
    c = Hoja(6, 4).txt(1, 1, ["zyyx", "yxx."], 2); c.contorno()
    return {'p0': flor(13, 9, [(.5, 8), (-.5, 8), (1.1, 4), (-1.1, 4)]), 'p1': flor(8, 7, [(.7, 6), (-.7, 6)], 1), 'e0': flor(19, 15, [(.45, 14), (-.45, 14), (.95, 8), (-.95, 8), (1.8, 4), (-1.8, 4)]), 'e1': flor(12, 11, [(.6, 9), (-.6, 9)], 1), 'casquillo': c}, dict(mano=[0, 0])

def junta(vista=None):
    A = {'pistola': pistola(), 'pistolaG': pistola_hud(), 'escopeta': escopeta(), 'bate': bate(), 'macana': macana(), 'fuego': chispazo()}; L = []; W = 128; x = y = al = 0; J = {}
    for k, (pz, info) in A.items():
        J[k] = {**info, 'p': {}}
        for n, h in pz.items():
            if x + h.w > W: x = 0; y += al + 1; al = 0
            J[k]['p'][n] = [x, y, h.w, h.h]; L.append((h, x, y)); x += h.w + 1; al = max(al, h.h)
    H = y + al + 1; im = Image.new('RGBA', (W, H * 2), (0, 0, 0, 0))
    for h, a, b in L:
        for (u, v), c in h.p.items(): im.putpixel((a + u, b + v), (*hex3(P[c]), 255)); g = h.g[u, v] * 20; im.putpixel((a + u, H + b + v), (g, g, g, 255))
    J['_'] = {'h': H}; im.save(os.path.join(R, 'armas.png'), optimize=True); json.dump(J, open(os.path.join(R, 'armas.json'), 'w'), separators=(',', ':'))
    print(im.size, os.path.getsize(os.path.join(R, 'armas.png')), 'bytes')
    if vista: v = im.crop((0, 0, W, H)).resize((W * 11, H * 11), 0); f = Image.new('RGB', v.size, (116, 158, 104)); f.paste(v, (0, 0), v); f.save(vista)
if __name__ == '__main__': junta(sys.argv[1] if len(sys.argv) > 1 else None)

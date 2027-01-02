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

def revolver():
    """Seis tiros, pavonado, con su tambor acanalado, el martillo suelto y cachas de mezquite."""
    W, H = 25, 15; cu, ta, ma = Hoja(W, H), Hoja(W, H), Hoja(W, H)
    for x in range(12, 24):
        cu.pon(x, 3, '6' if x % 6 else '5', 3); cu.pon(x, 4, '4', 3); cu.pon(x, 5, '2', 3)
        if x < 21: cu.pon(x, 6, '3' if x % 5 else '5', 2); cu.pon(x, 7, '1', 2)
    cu.pon(22, 2, 'z', 1); cu.pon(21, 2, 'y', 1); cu.pon(23, 4, 'n', 3)
    for x in range(5, 13): cu.pon(x, 2, '5' if x < 11 else '4', 3); cu.pon(x, 8, '3' if x < 10 else '2', 3)
    for y in range(3, 8): cu.pon(5, y, '43322'[y - 3], 3); cu.pon(12, y, '54321'[y - 3], 3); [cu.pon(x, y, 'n', 2) for x in range(6, 12)]
    for x, y, c in [(8, 9, '4'), (8, 10, '3'), (9, 11, '3'), (10, 11, '3'), (11, 11, '3'), (12, 10, '3'), (12, 9, '4')]: cu.pon(x, y, c, 1)
    cu.pon(10, 9, '5', 1); cu.pon(10, 10, '4', 1)
    for y, f in enumerate(['cdd.', 'bedd', 'beed', 'cded', 'bdec', 'cddc', 'bccb']):
        for i, c in enumerate(f): cu.pon(4 - y // 2 + i, 7 + y, c, 3)
    cu.pon(4, 10, 'z', 3); cu.contorno()
    for x in range(6, 12):
        for y in range(3, 8): ta.pon(x, y, ('56432' if x % 2 else '34221')[y - 3], 5 if 3 < y < 7 else 3)
    for x in (6, 11): ta.pon(x, 5, '5', 5)
    for x, y, c in [(3, 1, '5'), (4, 1, '4'), (4, 2, '3'), (2, 1, 'K'), (3, 0, 'K'), (4, 0, 'K'), (3, 2, 'K'), (5, 1, 'K')]: ma.pon(x, y, c, 1)
    return {'cuerpo': cu, 'tambor': ta, 'martillo': ma}, dict(mano=[8, 7], boca=[23, 4], izq=[5, 9], mag=[8, 5])

def revolver_hud():
    """El mismo, para la tarjeta: con el grabado del armazón, las estrías del tambor y la veta de las cachas."""
    W, H = 52, 31; cu, ta, ma = Hoja(W, H), Hoja(W, H), Hoja(W, H)
    for x in range(26, 50):
        for y in range(6, 12): cu.pon(x, y, '665432'[y - 6] if x % 13 else '554321'[y - 6], 4)
        cu.pon(x, 5, '4' if x % 3 else '2', 2)
        if x < 44:
            for y in range(12, 16): cu.pon(x, y, '1443'[y - 12] if x < 43 else '1332'[y - 12], 3)
    for x, y, c in [(45, 4, '4'), (46, 3, '5'), (47, 3, 'z'), (47, 4, '4'), (46, 4, '5'), (48, 4, '3')]: cu.pon(x, y, c, 1)
    for y in range(7, 11): cu.pon(49, y, 'n' if 7 < y < 10 else '3', 4)
    for x in range(11, 27):
        for y in range(4, 7): cu.pon(x, y, '654'[y - 4], 4)
        for y in range(17, 20): cu.pon(x, y, '432'[y - 17], 4)
    for y in range(7, 17):
        for x in range(9, 13): cu.pon(x, y, rampa('5443322', (y - 7) / 10), 4)
        for x in range(25, 28): cu.pon(x, y, rampa('6543321', (y - 7) / 10), 4)
        for x in range(13, 25): cu.pon(x, y, 'n', 2)
    for x, y, c in [(10, 9, '6'), (11, 12, '5'), (10, 14, '5'), (11, 10, '2'), (10, 12, '2'), (14, 18, '5'), (17, 18, '5'), (20, 18, '5')]: cu.pon(x, y, c, 4)
    for x, y in [(16, 20), (16, 21), (17, 22), (18, 23), (19, 24), (20, 24), (21, 24), (22, 24), (23, 24), (24, 23), (25, 22), (26, 21), (26, 20), (26, 19)]: cu.pon(x, y, '5' if y < 21 else '4' if y < 24 else '3', 2)
    for x, y, c in [(21, 20, '6'), (21, 21, '5'), (20, 22, '4')]: cu.pon(x, y, c, 1)
    for y in range(13, 29):
        t = (y - 13) / 15; x0 = round(7.5 - 6.2 * t ** .8 + 2 * max(0, t - .7)); x1 = round(14.6 - 4.6 * t ** 1.1 + 2.4 * max(0, t - .6))
        for x in range(x0, x1 + 1):
            u = (x - x0) / max(1, x1 - x0); c = '4' if x == x0 else rampa('efeddcccbba', (u - .08) / .92); n = ruido(x // 3, y, 8)
            if x > x0 and n > .76 and c in 'edcb': c = {'e': 'f', 'd': 'e', 'c': 'd', 'b': 'c'}[c]
            elif x > x0 and 15 < y < 26 and 0 < x - x0 < x1 - x0 and (x * 2 + y) % 4 == 0 and c in 'edcb': c = {'e': 'd', 'd': 'c', 'c': 'b', 'b': 'a'}[c]
            cu.pon(x, y, c, 4)
    for x, y in [(7, 18), (5, 25)]: cu.pon(x, y, 'z', 4); cu.pon(x + 1, y, 'y', 4); cu.pon(x, y + 1, 'x', 4)
    cu.contorno()
    for x in range(13, 25):
        for y in range(6, 18):
            if x in (13, 24) and y in (6, 17): continue
            c = rampa('5664433221', (y - 6) / 12); e = 15 <= x <= 20 and y in (8, 9, 12, 13, 15); ta.pon(x, y, {'5': '3', '6': '3', '4': '1', '3': '1', '2': 'n', '1': 'n'}[c] if e else c, 5)
    for y in (7, 11, 16): ta.pon(22, y, 'n', 5); ta.pon(23, y, '6', 5)
    for x, y, c in [(7, 1, '5'), (6, 1, '6'), (5, 2, '5'), (6, 2, '4'), (7, 2, '4'), (8, 2, '3'), (7, 3, '4'), (8, 3, '3'), (8, 4, '3'), (9, 4, '2'), (9, 5, '2'), (8, 5, '3')]: ma.pon(x, y, c, 2)
    ma.contorno(); return {'cuerpo': cu, 'tambor': ta, 'martillo': ma}, dict(mag=[1, 10])

def rifle():
    """La treinta-treinta: culata y guardamano de nogal, caja de latón grabada, cañón largo y su palanca."""
    W, H = 68, 18; cu, pa = Hoja(W, H), Hoja(W, H)
    for x in range(1, 20):
        t = (19 - x) / 18; ya = 4.2 + 3.4 * t ** .9; yb = 7.8 + 6.4 * t ** .85
        for y in range(round(ya), round(yb) + 1):
            v = (y - ya) / max(1, yb - ya); c = rampa('edddccbbaa', v); n = ruido(x // 5, y, 12)
            if .15 < v < .9 and n > .7: c = {'e': 'f', 'd': 'e', 'c': 'd', 'b': 'c', 'a': 'b'}[c]
            elif .15 < v < .9 and n < .2: c = {'e': 'd', 'd': 'c', 'c': 'b', 'b': 'a', 'a': 'a'}[c]
            if x < 3: c = 'z' if v < .25 else 'y' if v < .7 else 'x'
            cu.pon(x, y, c, 3 if .1 < v < .92 else 2)
    for x in range(18, 32):
        for y in range(3, 10):
            if x == 18 and y in (3, 9): continue
            c = 'gzzyyxx'[y - 3] if x not in (18, 31) else 'zyyxxxb'[y - 3]; cu.pon(x, y, c, 4)
    for x, y, c in [(21, 5, 'x'), (22, 6, 'x'), (23, 5, 'x'), (24, 6, 'x'), (25, 5, 'x'), (22, 5, 'g'), (24, 5, 'g'), (20, 8, 'g'), (29, 8, 'g'), (20, 9, 'b'), (27, 5, 'n'), (28, 5, 'n'), (29, 5, '1'), (27, 6, 'y'), (28, 6, 'z'), (29, 6, 'n')]: cu.pon(x, y, c, 4)
    for x, y, c in [(19, 2, '4'), (18, 1, '5'), (17, 1, '4'), (19, 1, '3')]: cu.pon(x, y, c, 1)
    for x in range(32, 66):
        cu.pon(x, 3, '6' if x % 13 else '5', 2); cu.pon(x, 4, '4', 3); cu.pon(x, 5, '2', 3)
        if x < 62 and x > 46: cu.pon(x, 6, '5' if x % 7 else '4', 2); cu.pon(x, 7, '2', 2)
    for x in range(32, 47):
        for y in range(5, 10):
            if x == 46 and y == 9: continue
            c = 'fedcb'[y - 5]; n = ruido(x // 4, y, 21); c = {'f': 'f', 'e': 'f', 'd': 'e', 'c': 'd', 'b': 'c'}[c] if n > .72 else c; cu.pon(x, y, c, 4)
    for y in range(3, 9): cu.pon(47, y, 'zzyyxx'[y - 3], 4); cu.pon(59, y, 'zyyxxx'[y - 3], 3)
    for x, y, c in [(64, 2, 'z'), (63, 2, 'y'), (36, 2, '4'), (37, 2, '5'), (37, 1, '3'), (65, 4, 'n'), (62, 6, '3'), (62, 7, '1')]: cu.pon(x, y, c, 1)
    cu.contorno()
    for x, y in [(27, 10), (27, 11), (26, 12), (25, 13), (24, 13), (23, 13), (22, 12), (21, 12), (20, 13), (18, 14), (19, 14), (17, 14), (16, 14), (15, 13), (14, 12), (15, 11), (16, 11), (17, 11), (18, 11), (19, 11), (20, 11), (21, 10), (28, 10)]: pa.pon(x, y, 'z' if y < 12 else 'y' if y < 14 else 'x', 2)
    cu.pon(24, 10, '5', 1); cu.pon(24, 11, '4', 1); cu.pon(23, 12, '3', 1)
    pa.contorno(); ba = Hoja(9, 5).txt(1, 1, ['zzzzy65', 'yyyyx43', 'xxxxx32'], 2); ba.contorno()
    return {'cuerpo': cu, 'palanca': pa, 'cartucho': ba}, dict(mano=[22, 8], boca=[66, 4], izq=[40, 9], carga=[26, 9])

def subfusil():
    """La metralleta corta: lámina negra, cargador largo, culata doblada y boca con ranuras."""
    W, H = 42, 24; cu, ce = Hoja(W, H), Hoja(W, H)
    for x in range(5, 31):
        for y in range(3, 10):
            if x == 5 and y in (3, 9): continue
            c = '5433221'[y - 3]
            if y == 6 and x % 2 == 0 and 7 < x < 28: c = '1'
            cu.pon(x, y, c, 4)
    for x in range(8, 20): cu.pon(x, 4, '6' if x % 4 else '5', 4)
    for x in range(20, 27): cu.pon(x, 5, 'n', 4); cu.pon(x, 4, '1', 4)
    for x in range(31, 40):
        for y in range(4, 8): cu.pon(x, y, ('5431' if x % 3 else '2nn1')[y - 4], 3)
    for x, y, c in [(30, 1, '4'), (30, 2, '3'), (31, 2, '5'), (29, 2, '5'), (7, 2, '4'), (8, 1, '5'), (9, 2, '4'), (39, 5, 'n'), (6, 5, 'R'), (28, 8, '5'), (11, 8, '5'), (11, 9, 'n')]: cu.pon(x, y, c, 2)
    for x in range(1, 6): cu.pon(x, 4, '4', 1); cu.pon(x, 8, '3', 1)
    for y in range(5, 15): cu.pon(1, y, '4' if y < 10 else '3', 2); cu.pon(0 if y > 12 else 1, y, '3', 2)
    for y in range(10, 19):
        x0 = 8 - (y - 10) // 3
        for x in range(x0, x0 + 6): cu.pon(x, y, ('o' if x - x0 < 2 else 'm') if (x + y) % 3 else ('3' if x - x0 < 3 else 'n'), 3)
    for x, y in [(14, 10), (15, 11), (16, 12), (17, 12), (18, 12), (19, 11), (19, 10)]: cu.pon(x, y, '4' if y < 12 else '3', 1)
    cu.pon(16, 10, '5', 1); cu.pon(16, 11, '4', 1); cu.contorno()
    for x, y, c in [(22, 4, '6'), (23, 4, '5'), (22, 5, '4'), (23, 5, '3'), (24, 5, '2')]: ce.pon(x, y, c, 6)
    ca = Hoja(9, 17)
    for y in range(1, 15):
        x0 = 2 + y // 5
        for x in range(x0, x0 + 5): ca.pon(x, y, '4321n'[x - x0] if y % 3 else '5432n'[x - x0], 2)
    for x in range(4, 8): ca.pon(x, 15, '4', 2)
    ca.pon(3, 1, 'z', 2); ca.pon(4, 1, 'y', 2); ca.contorno()
    return {'cuerpo': cu, 'cerrojo': ce, 'cargador': ca}, dict(mano=[13, 12], boca=[40, 5], izq=[26, 9], mag=[20, 9])

def machete():
    """De campo: hoja ancha con su filo brillante, tantita herrumbre, cachas con tres remaches y su correa de cuero."""
    W, H = 50, 14; b = Hoja(W, H)
    for x in range(14, 48):
        t = (x - 14) / 33; ya = 3.6 + max(0, (t - .7) / .3) ** 2 * 4.6; yb = 6.7 + 2.7 * t ** 1.4 - max(0, (t - .86) / .14) ** 2 * .9
        for y in range(round(ya), round(yb) + 1):
            v = (y - ya) / max(1, yb - ya); c = '3' if v < .12 else '4' if v < .3 else '5' if v < .72 else '7' if x % 7 else '6'; n = ruido(x // 2, y, 4)
            if .2 < v < .7 and n > .86: c = '4'
            if .1 < v < .5 and n < .07: c = 'e'
            b.pon(x, y, c, 1 if v > .7 else 2)
    for x in range(20, 38): b.pon(x, 5, '4' if x % 2 else '5', 2)
    for x in range(2, 14):
        for y in range(4, 8 if x > 3 else 9):
            b.pon(x, y, 'edcb'[min(3, y - 4)] if ruido(x // 2, y, 6) < .7 else 'dcba'[min(3, y - 4)], 3)
    for x in (5, 8, 11): b.pon(x, 5, 'z', 4); b.pon(x, 6, 'x', 4)
    for y in range(3, 9): b.pon(13, y, '432211'[y - 3], 3)
    for x, y, c in [(1, 8, 'S'), (1, 9, 'R'), (2, 10, 'R'), (1, 11, 'S'), (3, 11, 'r'), (2, 12, 'R')]: b.pon(x, y, c, 1)
    b.contorno(); return {'cuerpo': b}, dict(mano=[8, 6], boca=[47, 6])

def resortera():
    """Horqueta de guayabo con la corteza a medias, ligas de cámara de bici y su cuerito."""
    W, H = 30, 24; cu, l0, l1 = Hoja(W, H), Hoja(W, H), Hoja(W, H)
    for y in range(11, 23):
        for x in range(19, 23): cu.pon(x, y, ('edcb' if y < 14 or y > 20 else 'cbba')[x - 19] if ruido(x, y // 2, 3) < .8 else 'd', 4)
    for x0, L in ((16, [(18, 10), (17, 9), (16, 8), (16, 7), (15, 6), (15, 5), (15, 4), (15, 3)]), (25, [(21, 10), (22, 9), (23, 8), (23, 7), (24, 6), (24, 5), (24, 4), (24, 3)])):
        for x, y in L: cu.pon(x, y, 'f', 3); cu.pon(x + 1, y, 'd', 3); cu.pon(x + 2, y, 'b', 3) if y > 6 else None
    for x in (15, 24): cu.pon(x, 4, 'R', 3); cu.pon(x + 1, 4, 'r', 3)
    for y in (15, 17, 19): [cu.pon(x, y, 'n' if x % 2 else 'o', 4) for x in range(19, 23)]
    cu.contorno()
    for x, y in [(16, 5), (17, 6), (18, 7), (19, 8), (24, 5), (23, 6), (22, 7), (21, 8)]: l0.pon(x, y, 'S' if y < 7 else 'R', 1)
    for x in range(19, 22): l0.pon(x, 9, 'c', 2); l0.pon(x, 10, 'b', 2)
    for i in range(20):
        x = 24 - i; l1.pon(x, round(4 + i * .2), 'S' if i % 5 else 'f', 1)
        if x < 16: l1.pon(x, round(5 + (16 - x) * .25), 'R', 1)
    for x, y, c in [(3, 7, 'c'), (4, 7, 'd'), (3, 8, 'b'), (4, 8, 'c'), (3, 9, 'a'), (5, 8, '4'), (6, 8, '5'), (5, 7, '5'), (6, 7, '6'), (5, 9, '3')]: l1.pon(x, y, c, 2)
    pi = Hoja(5, 5).txt(1, 1, ['54.', '543', '.32'], 2); pi.contorno()
    return {'cuerpo': cu, 'liga0': l0, 'liga1': l1, 'piedra': pi}, dict(mano=[21, 15], boca=[24, 4])

def punos():
    """Para el cinturón de armas: un puño cerrado."""
    f = Hoja(20, 16).txt(1, 1, ["....gg.gg.gg......", "...gffgffgffgg....", "..gffeffeffeffg...", "..gfeefeefeefefx..", ".gffefeefeefeeex..", ".gfffffeeeeeeeex..", "gffggffffeeeeexx..", "gfffffffeeeeeex...", ".gffffffeeeeexx...", "..xffeeeeeeexx....", "...xxeeeeeexx.....", "....SRRRRRRr......", "....RRRRRRRr......"], 3); f.contorno(); return {'cuerpo': f}, dict(mano=[9, 7])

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
    A = {'pistola': pistola(), 'pistolaG': pistola_hud(), 'escopeta': escopeta(), 'bate': bate(), 'macana': macana(), 'fuego': chispazo(), 'revolver': revolver(), 'revolverG': revolver_hud(), 'rifle': rifle(), 'subfusil': subfusil(), 'machete': machete(), 'resortera': resortera(), 'punos': punos()}; L = []; W = 128; x = y = al = 0; J = {}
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

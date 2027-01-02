#!/usr/bin/env python3
"""(Fase 135) LOS ADORNOS DE LOS INTERIORES, CUADRITO POR CUADRITO.
Dibuja EditorDev/assets/mundo/px/adornos.png y adornos.json: tapetes, cuadros, platos de talavera, papel picado, lámparas, plantas y las cositas de
cada negocio. 45 cuadritos = 1 metro. Los tapetes ya van dibujados como se ven desde la cámara de siempre. Todo es dibujo propio.
Uso: python3 herramientas/adornos-pixel.py [vista.png]"""
import json, math, os, sys
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'EditorDev', 'assets', 'mundo', 'px')
K = '#2a1a2a'
C = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
def mez(a, b, t): a, b = (C(a) if isinstance(a, str) else a), (C(b) if isinstance(b, str) else b); return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))
def osc(c, t=.3): return mez(c, '#2c1236', t)
def cla(c, t=.3): return mez(c, '#fff0cf', t)
def rui(x, y=0, s=0): n = (x * 374761393 + y * 668265263 + s * 974711) & 0xffffffff; n = ((n ^ (n >> 13)) * 1274126177) & 0xffffffff; return ((n ^ (n >> 16)) & 1023) / 1023
class L:
    def __init__(s, w, h): s.w, s.h, s.p = w, h, {}
    def px(s, x, y, c):
        x, y = int(x), int(y)
        if 0 <= x < s.w and 0 <= y < s.h: s.p[x, y] = C(c) if isinstance(c, str) else tuple(c)
    def re(s, x, y, w, h, c):
        for j in range(h):
            for i in range(w): s.px(x + i, y + j, c(i, j) if callable(c) else c)
    def li(s, x0, y0, x1, y1, c, g=1):
        n = max(abs(x1 - x0), abs(y1 - y0), 1)
        for i in range(int(n) + 1):
            x, y = x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n
            for a in range(g): s.px(round(x) + a, round(y), c)
    def bo(s, cx, cy, rx, ry, c, luz=(-.5, -.6), d=.35):
        """Una bola (o lo que sea redondo) con luz y sombra en cuatro tonos."""
        for y in range(int(cy - ry), int(cy + ry) + 1):
            for x in range(int(cx - rx), int(cx + rx) + 1):
                u, v = (x + .5 - cx) / rx, (y + .5 - cy) / ry
                if u * u + v * v > 1: continue
                l = -(u * luz[0] + v * luz[1]) * -1; t = u * -luz[0] + v * -luz[1] + (rui(x, y, 3) - .5) * .16
                s.px(x, y, cla(c, d) if t < -.5 else c if t < .2 else osc(c, d * .6) if t < .58 else osc(c, d * 1.25))
    def tx(s, x, y, F, pal):
        for j, f in enumerate(F):
            for i, c in enumerate(f):
                if c in pal: s.px(x + i, y + j, pal[c])
    def co(s, c=K):
        for (x, y) in list(s.p):
            for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                if (x + a, y + b) not in s.p: s.px(x + a, y + b, c)
        return s
    def som(s, t=.28):
        """Sombra de abajo y de la derecha por dentro del contorno."""
        q = dict(s.p)
        for (x, y), c in q.items():
            if (x, y + 1) not in q or (x + 1, y) not in q: s.p[x, y] = osc(c, t)
        return s
A = {}
def pieza(n, w, h, luz=None):
    def f(g): l = L(w, h); r = g(l); A[n] = (r or l, luz); return g
    return f

# ── Tapetes (ya en perspectiva: 1 m de fondo = 25 cuadritos) ──
def flecos(l, c, x0, x1, y0, y1):
    for y in range(y0, y1, 2): l.px(x0 - 1, y, c); l.px(x0 - 2, y, osc(c, .2)); l.px(x1, y, c); l.px(x1 + 1, y, osc(c, .2))
def tejido(l):
    for (x, y), c in list(l.p.items()):
        if (x + y * 2) % 4 == 0: l.p[x, y] = osc(c, .1)
        elif (x * 3 + y) % 7 == 0: l.p[x, y] = cla(c, .07)
@pieza('sarape', 126, 46)
def _(l):
    F = [('#b5273c', 7), ('#f0e2c2', 1), ('#e0762f', 4), ('#f2bd4b', 3), ('#1e6f6a', 5), ('#f0e2c2', 1), ('#5b2a63', 6), ('#d6477e', 3)]; B = []
    for c, n in F: B += [c] * n
    M = B + B[::-1]; 
    for x in range(3, 123):
        c = M[(x - 3) % len(M)]
        for y in range(1, 45): l.px(x, y, c)
    for cx in (33, 93):
        for k, c in ((15, '#f0e2c2'), (13, '#5b2a63'), (10, '#f2bd4b'), (7, '#b5273c'), (4, '#1e6f6a'), (2, '#f0e2c2')):
            for y in range(1, 45):
                a = (1 - abs(y - 22.5) / (k * 1.35)) * k
                for x in range(int(cx - a), int(cx + a) + 1) if a > 0 else []: l.px(x, y, c)
    for x in range(3, 123): l.px(x, 1, '#f0e2c2'); l.px(x, 44, '#c9b692')
    flecos(l, '#f0e2c2', 3, 123, 2, 44); tejido(l)
@pieza('persa', 130, 54)
def _(l):
    v, o, a, cr = '#8c2436', '#d2a04a', '#28405e', '#eeddb8'
    l.re(3, 1, 124, 52, v)
    for k, c in ((0, osc(v, .4)), (1, o), (2, a), (5, a), (6, o), (7, v)): 
        for x in range(3 + k * 2, 127 - k * 2): l.px(x, 1 + k, c); l.px(x, 52 - k, c)
        for y in range(1 + k, 53 - k): 
            for q in (0, 1): l.px(3 + k * 2 + q, y, c); l.px(126 - k * 2 - q, y, c)
    for k in (3, 4):
        for x in range(9, 121): c = cr if (x // 3) % 3 == 0 else a; l.px(x, 1 + k, c); l.px(x, 52 - k, c)
        for y in range(5, 49): c = cr if (y // 2) % 3 == 0 else a; l.px(3 + k * 2, y, c); l.px(4 + k * 2, y, c); l.px(126 - k * 2, y, c); l.px(125 - k * 2, y, c)
    for (rx, ry, c) in ((32, 15, o), (30, 14, a), (24, 11, cr), (21, 9.5, v), (13, 6, o), (11, 5, a), (5, 2.5, cr)):
        for y in range(54):
            for x in range(130):
                u, w = (x + .5 - 65) / rx, (y + .5 - 27) / ry; 
                if abs(u) ** 1.35 + abs(w) ** 1.35 < 1: l.px(x, y, c)
    for sx in (26, 104):
        for sy in (14, 40):
            for dx, dy, c in ((0, 0, o), (-3, 0, cr), (3, 0, cr), (0, -2, cr), (0, 2, cr), (-6, 1, o), (6, 1, o), (-4, -3, o), (4, 3, o), (4, -3, o), (-4, 3, o), (-1, 0, o), (1, 0, o)): l.px(sx + dx, sy + dy, c)
    flecos(l, cr, 3, 127, 2, 52); tejido(l)
@pieza('otomi', 112, 46)
def _(l):
    cr = '#efe3ca'; l.re(2, 1, 108, 44, cr); col = ['#cf3b4e', '#2f7f86', '#e08b2e', '#7c4a92', '#3f8a52']
    for x in range(2, 110): l.px(x, 1, col[(x // 4) % 5]); l.px(x, 2, col[(x // 4) % 5]); l.px(x, 43, col[(x // 4 + 2) % 5]); l.px(x, 44, osc(col[(x // 4 + 2) % 5], .2))
    ave = ["....aaa.....", "...aabaa..c.", "..caaaa..cc.", "....aaaaacc.", "...aadadaa..", "..aadadada..", "...aaaaaa...", "....a..a....", "...bb..bb..."]; flor = ["..a.a..", ".aabaa.", "..bcb..", ".aabaa.", "..ada..", "...d...", ".d.d.d.", "..ddd..", "...d..."]; cone = [".a.a....", ".a.a....", ".aaaa...", ".abaa...", "..aaaaa.", "..adaaaa", "..aaadac", "..a...a."]
    for i, (S, x, y) in enumerate(((ave, 9, 8), (flor, 27, 6), (cone, 40, 9), (ave, 54, 7), (flor, 72, 8), (cone, 84, 7), (flor, 98, 9), (flor, 10, 26), (cone, 22, 27), (ave, 36, 28), (flor, 54, 26), (cone, 66, 28), (ave, 80, 27), (flor, 98, 28))): l.tx(x, y, S, {'a': col[i % 5], 'b': cr if S is not flor else col[(i + 2) % 5], 'c': col[(i + 1) % 5], 'd': col[(i + 3) % 5]})
    tejido(l)
@pieza('felpudo', 52, 17)
def _(l):
    l.re(1, 1, 50, 15, lambda i, j: mez('#a87443', '#8a5a33', rui(i, j, 9)))
    for x in range(3, 49): l.px(x, 3, '#5d3722'); l.px(x, 13, '#5d3722')
    for y in range(3, 14): l.px(3, y, '#5d3722'); l.px(48, y, '#5d3722')
    l.tx(21, 5, [".aa.aa.", "aaaaaaa", "aaaaaaa", ".aaaaa.", "..aaa..", "...a..."], {'a': '#7a1f2c'}); l.som(.2)

# ── De la pared ──
def marco(l, x, y, w, h, c='#b98337', g=3):
    for k in range(g):
        t = (cla(c, .35), c, osc(c, .35))[min(k, 2)]
        for i in range(x + k, x + w - k): l.px(i, y + k, t); l.px(i, y + h - 1 - k, osc(t, .22))
        for j in range(y + k, y + h - k): l.px(x + k, j, t); l.px(x + w - 1 - k, j, osc(t, .22))
@pieza('boda', 30, 36)
def _(l):
    l.re(1, 1, 28, 34, lambda i, j: mez('#d9c3a0', '#a98a72', j / 34)); marco(l, 1, 1, 28, 34, '#8d5c34', 4)
    l.bo(11.5, 13, 3, 3.4, '#c89373'); l.bo(18.5, 14, 3, 3.3, '#e2b592'); l.re(9, 9, 6, 3, '#33231f'); l.re(8, 17, 8, 13, '#3b3340'); l.re(11, 17, 2, 5, '#efe6d4'); l.px(12, 18, '#8c2436'); l.re(16, 10, 6, 3, '#4b2c20'); l.re(21, 12, 2, 12, '#f4ecdc'); l.re(15, 18, 8, 12, '#f4ecdc'); l.re(17, 21, 3, 3, '#cf5a72'); l.px(18, 20, '#5b8a50'); l.co()
@pieza('paisaje', 46, 32)
def _(l):
    l.re(1, 1, 44, 30, lambda i, j: mez('#f0b27a', '#8fb7c4', max(0, 1 - j / 15)))
    for x in range(44):
        h = max(0, 15 - abs(x - 24) * .85); 
        for y in range(int(20 - h), 24): l.px(1 + x, y, '#f3eee6' if y < 20 - h + 4 - (x % 3) and h > 9 else mez('#7a6688', '#5b4a70', (x - 14) / 24))
        q = 21 + round(1.5 * math.sin(x * .3)); 
        for y in range(q, 31): l.px(1 + x, y, mez('#8fa04e', '#4d6b3c', (y - q) / 9))
    for x, y in ((10, 27), (33, 28), (21, 25)):
        for a in (-3, -2, -1, 0, 1, 2, 3): l.li(x, y, x + a, y - 5 + abs(a), '#3f7f74' if a % 2 else '#6fae94')
    marco(l, 1, 1, 44, 30, '#c08a3a', 3); l.co()
@pieza('floral', 26, 32)
def _(l):
    l.re(1, 1, 24, 30, '#33414f'); l.re(10, 18, 6, 8, '#2d6f93'); l.re(10, 19, 6, 1, '#e9efe9'); l.px(12, 22, '#e9efe9'); l.px(14, 23, '#e9efe9')
    for x, y, c in ((8, 14, '#d5405a'), (13, 9, '#f0b93f'), (18, 13, '#e77fa0'), (12, 15, '#f2e8d4'), (17, 18, '#d5405a'), (8, 9, '#a86cc0')): l.bo(x, y, 2.7, 2.7, c); l.px(x, y, '#f6d57a')
    for x, y in ((6, 17), (20, 16), (15, 6), (10, 12)): l.px(x, y, '#5f9a5a'); l.px(x + 1, y, '#3f7444')
    marco(l, 1, 1, 24, 30, '#a04a36', 3); l.co()
def plato(n, a, b, c):
    @pieza(n, 19, 19)
    def _(l):
        l.bo(9.5, 9.5, 8.4, 8.4, '#f1ead9', d=.16)
        for i in range(16):
            t = i * math.pi / 8; l.px(9.5 + math.cos(t) * 7, 9.5 + math.sin(t) * 7, a); l.px(9.5 + math.cos(t + .2) * 5.6, 9.5 + math.sin(t + .2) * 5.6, b if i % 2 else a)
        for dx, dy in ((0, -2), (0, 2), (-2, 0), (2, 0), (-1, -1), (1, 1), (-1, 1), (1, -1)): l.px(9 + dx, 9 + dy, c)
        l.px(9, 9, '#f4c64e'); l.px(9, 5, b); l.px(9, 13, b); l.px(5, 9, b); l.px(13, 9, b); l.co()
plato('plato1', '#2a5f9e', '#e0a032', '#2a5f9e'); plato('plato2', '#b43a3a', '#2f7d5b', '#d9742e'); plato('plato3', '#2f7d6f', '#2a5f9e', '#b43a6a')
@pieza('picado', 132, 21)
def _(l):
    l.li(0, 1, 65, 4, '#e9dcc4'); l.li(65, 4, 131, 1, '#e9dcc4'); col = ['#d93a68', '#f0a12e', '#2f9c95', '#7d4fa8', '#e4572e', '#3f8fd0', '#8cba3c']
    for i in range(7):
        x, y = 3 + i * 18, 2 + round(3 * math.sin((i + .5) / 7 * math.pi)); c = col[i]
        for j in range(15):
            for k in range(15):
                if j > 12 and (k + j) % 4 in (0, 1): continue
                l.px(x + k, y + j, osc(c, .16) if k > 12 or j < 1 else c)
        for a, b in ((7, 4), (6, 4), (8, 4), (5, 5), (9, 5), (7, 6), (5, 8), (9, 8), (7, 9), (6, 10), (8, 10), (3, 3), (11, 3), (3, 10), (11, 10), (2, 6), (12, 6), (7, 2)): l.p.pop((x + a, y + b), None)
@pieza('espejo', 31, 33)
def _(l):
    for i in range(20):
        t = i * math.pi / 10; r = 15 if i % 2 else 12.5; l.li(15.5 + math.cos(t) * 8, 16.5 + math.sin(t) * 8, 15.5 + math.cos(t) * r, 16.5 + math.sin(t) * r, '#d7a545' if i % 2 else '#b8c0c6', 2)
    l.bo(15.5, 16.5, 10.5, 10.5, '#b9893a'); l.bo(15.5, 16.5, 8.4, 8.4, '#9fc0c9', d=.3)
    for i in range(5): l.px(11 + i, 15 - i, '#eef6f2'); l.px(12 + i, 16 - i, '#dcebea')
    l.co()
@pieza('calendario', 21, 31)
def _(l):
    l.re(2, 3, 17, 26, '#f3ead6'); l.re(2, 3, 17, 11, lambda i, j: mez('#e88a4a', '#4f7fa6', j / 11)); l.bo(13, 8, 2.6, 2.6, '#f7d873')
    for x in range(17): l.px(2 + x, 13 - int(2.5 + 2 * math.sin(x * .6)), '#4b6a49'); l.px(2 + x, 13, '#3c563e')
    for j in range(4):
        for i in range(6): l.px(4 + i * 2 + (i > 2), 17 + j * 3, '#b43a3a' if (i + j * 6) % 7 == 5 else '#7d6a72')
    l.re(2, 2, 17, 1, '#8c2436'); l.px(10, 1, '#8b94a0'); l.som(.14).co()
@pieza('ristra', 13, 34)
def _(l):
    l.li(6, 0, 6, 4, '#c9a86a')
    for i in range(24): x = 6 + (-1) ** i * (1 + i % 3) * (1 if i < 18 else .6); y = 4 + i; c = ('#a3202c', '#c93a30', '#7c1726')[i % 3]; l.li(x, y, x + (-1) ** i * 1.5, y + 4, c, 2); l.px(x, y, '#5f7a3a')
    l.co()
@pieza('repisa', 54, 31)
def _(l):
    for x, c, w, h in ((4, '#b5533a', 7, 9), (13, '#e8dcc0', 5, 12), (20, '#3f6f8f', 8, 8), (39, '#d2a04a', 6, 10)): 
        l.re(x, 24 - h, w, h, lambda i, j, c=c, w=w: cla(c, .28) if i < 2 else osc(c, .3) if i > w - 3 else c); l.re(x + 1, 23 - h, w - 2, 1, osc(c, .45)); l.re(x, 24 - h // 2, w, 1, cla(c, .5))
    l.re(31, 17, 6, 7, '#a9653e'); 
    for a, b in ((-4, 3), (-3, 7), (0, 0), (3, 4), (5, 8), (-5, 6), (2, 1), (4, 1), (-2, 2)): l.li(34, 17, 34 + a, 8 + b, '#4d8a4e' if a % 2 else '#79b262')
    for x, y in ((37, 18), (39, 21), (38, 19), (30, 20)): l.px(x, y, '#5f9a5a')
    l.re(47, 15, 4, 9, '#7a4a8c'); l.re(47, 17, 4, 1, '#e6bd5a'); l.re(1, 24, 52, 2, '#c98a4e'); l.re(1, 26, 52, 2, '#8a5530')
    for x in (7, 44): l.re(x, 28, 3, 2, '#5d3722')
    l.co()
@pieza('pared_reloj', 19, 19)
def _(l):
    l.bo(9.5, 9.5, 8.4, 8.4, '#8a5530'); l.bo(9.5, 9.5, 6.3, 6.3, '#f3ead6', d=.12)
    for i in range(12): t = i * math.pi / 6; l.px(9.5 + math.cos(t) * 5.2, 9.5 + math.sin(t) * 5.2, '#4a3346')
    l.li(9, 9, 9, 5, K); l.li(9, 9, 12, 11, '#8c2436'); l.co()
@pieza('guitarra', 21, 54)
def _(l):
    l.bo(10.5, 41, 8.6, 9.6, '#c9762e'); l.bo(10.5, 30, 6.8, 7, '#d4843a'); l.bo(10.5, 35, 3.2, 3.2, '#2b1a1c'); l.re(8, 45, 6, 2, '#4b2a1e'); l.re(9, 9, 3, 25, '#5a3322')
    for y in range(11, 32, 3): l.px(9, y, '#d9c9a0'); l.px(11, y, '#d9c9a0')
    l.re(8, 2, 5, 7, '#7b4025'); 
    for y in (3, 6): l.px(7, y, '#e6d6a8'); l.px(13, y, '#e6d6a8')
    l.li(10, 9, 10, 45, '#f0e2c2'); l.li(4, 25, 1, 17, '#b43a3a'); l.co()
@pieza('sombrero', 36, 16)
def _(l):
    l.bo(18, 11, 16.5, 3.6, '#d8b06a'); l.bo(18, 7.5, 7, 6, '#e3bf7c'); l.re(11, 9, 14, 2, '#8c2436')
    for x in range(3, 33, 3): l.px(x, 11 + (x % 2), '#a8743a')
    l.co()
@pieza('helecho', 31, 43)
def _(l):
    l.li(15, 0, 15, 12, '#e0cfa8'); l.li(15, 8, 10, 15, '#e0cfa8'); l.li(15, 8, 20, 15, '#e0cfa8')
    for i, (a, b) in enumerate(((-13, 15), (-10, 22), (-6, 27), (-12, 9), (0, 28), (5, 25), (9, 21), (13, 14), (12, 8), (-8, 4), (8, 4), (3, 20), (-3, 19))):
        for k in range(14): t = k / 13; x, y = 15 + a * t, 14 + b * t * t + (1 - t) * t * -9; c = ('#3c7a48', '#5f9f54', '#2f6242')[i % 3]; l.px(x, y, c); l.px(x + (1 if k % 2 else -1), y + 1, c)
    l.re(9, 14, 13, 8, lambda i, j: cla('#b5533a', .25) if i < 3 else osc('#b5533a', .3) if i > 9 else '#b5533a'); l.re(9, 16, 13, 1, '#e8c98e'); l.co()
@pieza('arbotante', 15, 23, [7, 7, 1.7])
def _(l):
    l.re(4, 2, 7, 9, lambda i, j: mez('#fff3c4', '#ffb64f', j / 9)); l.re(6, 4, 3, 5, '#fffbe6'); l.re(3, 1, 9, 1, '#6b4a2c'); l.re(3, 11, 9, 2, '#6b4a2c'); l.li(7, 13, 7, 18, '#4a3344'); l.re(5, 18, 5, 3, '#8a6a3a'); l.px(4, 15, '#4a3344'); l.px(10, 15, '#4a3344'); l.co()
@pieza('menu', 58, 42)
def _(l):
    l.re(1, 1, 56, 40, '#2c3a38'); t = ['#f1ead9', '#f0b93f', '#e77fa0', '#8fd0c0']
    for i in range(22): l.px(18 + i, 7, '#f0b93f'); 
    l.tx(8, 5, [".a.a...", "..a.a..", ".......", "bbbbbb.", "bbbbb.b", "bbbbbb.", ".bbb..."], {'a': '#f1ead9', 'b': '#e0762f'})
    for j in range(5):
        y = 16 + j * 5
        for i in range(8 + int(14 * rui(j, 1))): l.px(7 + i, y, t[0]) if (i * 7 + j) % 5 else None
        for i in range(33 - j % 3, 40): l.px(i, y, '#9db3ab') if i % 2 else None
        for i in range(4): l.px(45 + i, y, t[1 + j % 3])
    marco(l, 1, 1, 56, 40, '#8a5530', 2); l.co()
@pieza('mapa', 50, 34)
def _(l):
    l.re(2, 3, 46, 28, lambda i, j: mez('#ead8ae', '#cfae78', rui(i // 3, j // 3, 5)))
    for x in range(46): 
        h = int(8 + 5 * math.sin(x * .21) + 2 * math.sin(x * .7)); l.re(2 + x, 31 - h, 1, h, '#8fb6b4'); l.px(2 + x, 31 - h, '#4f7f86')
    for x, y in ((9, 8), (13, 10), (11, 12), (30, 7), (34, 9), (38, 6)): l.px(x, y, '#5b7a45'); l.px(x, y - 1, '#7d9a55'); l.px(x + 1, y, '#3f5a36')
    for i in range(20): l.px(10 + i, 15 + round(3 * math.sin(i * .5)), '#8c2436') if i % 3 else None
    l.px(30, 14, '#d5303a'); l.px(31, 15, '#d5303a'); l.px(32, 14, '#d5303a'); l.px(30, 16, '#d5303a'); l.px(32, 16, '#d5303a'); l.re(1, 1, 48, 2, '#8a5530'); l.re(1, 31, 48, 2, '#8a5530'); l.co()
@pieza('corcho', 50, 36)
def _(l):
    l.re(1, 1, 48, 34, lambda i, j: mez('#c79a62', '#a87843', rui(i, j, 2))); 
    for x, y, w, h, c in ((5, 6, 12, 9, '#f3ead6'), (20, 5, 9, 12, '#f2d27a'), (32, 7, 12, 9, '#dbe6ea'), (7, 18, 10, 12, '#f0c0c8'), (20, 20, 13, 9, '#f3ead6'), (36, 19, 8, 11, '#cfe0b8')):
        l.re(x, y, w, h, lambda i, j, c=c, w=w, h=h: osc(c, .18) if j == h - 1 or i == w - 1 else c)
        for j in range(2, h - 2, 2): l.re(x + 2, y + j, w - 4 - j % 3, 1, osc(c, .4))
        l.px(x + w // 2, y, '#d5303a'); l.px(x + w // 2, y + 1, '#8c2436')
    marco(l, 1, 1, 48, 34, '#7b4a2c', 2); l.co()
@pieza('herramientero', 70, 36)
def _(l):
    l.re(1, 1, 68, 34, lambda i, j: '#5d6673' if i % 5 == 2 and j % 5 == 2 else '#7f8a97'); m, s = '#d4dade', '#8a949e'
    for i, x in enumerate((7, 14, 20, 25)): h = 20 - i * 3; l.re(x, 7, 3, h, m); l.re(x + 2, 7, 1, h, s); l.re(x - 1, 5, 5, 3, m); l.px(x + 1, 5, '#7f8a97'); l.re(x - 1, 6 + h, 5, 3, s)
    l.re(33, 8, 4, 14, '#c0392b'); l.re(34, 22, 2, 8, m); l.re(41, 10, 3, 18, '#a8653a'); l.re(38, 6, 10, 5, s); l.re(38, 6, 10, 2, m); l.re(52, 8, 12, 2, '#a8653a'); 
    for i in range(12): l.re(52 + i, 10, 1, 9 - i // 2, m if i % 2 else s)
    l.re(52, 24, 12, 7, '#e0a032'); l.re(54, 26, 8, 3, '#3a3340'); l.som(.1).co()

# ── De pie, en el piso o encima de algo ──
@pieza('lampara', 27, 72, [13, 11, 3.2])
def _(l):
    for y in range(20):
        w = 7 + y * .3; 
        for x in range(int(13.5 - w), int(13.5 + w)): u = (x + .5 - 13.5) / w; l.px(x, 2 + y, mez(mez('#fff2c8', '#f2a952', abs(u) ** 1.5), '#d9763a', max(0, y - 15) / 9))
    for x in range(1, 26, 2): l.px(x, 21, '#a04a36'); l.px(x, 22, '#d9763a')
    l.re(12, 23, 3, 42, lambda i, j: ('#d2a04a', '#a87430', '#6b4a24')[i]); l.re(11, 40, 5, 3, '#c0913f'); l.bo(13.5, 67, 9, 3.4, '#8a6130'); l.co()
@pieza('monstera', 48, 62)
def _(l):
    for i, (x, y, r, a) in enumerate(((10, 22, 9, -.5), (37, 20, 9.5, .5), (23, 11, 10, 0), (7, 36, 7.5, -.8), (41, 35, 7.5, .8), (17, 30, 8, -.2), (31, 31, 8.5, .3))):
        l.li(24, 48, x, y, '#3f6f3c', 2); c = ('#3f8a4c', '#56a055', '#2f7044')[i % 3]
        for yy in range(-10, 11):
            for xx in range(-10, 11):
                u, v = xx * math.cos(a) + yy * math.sin(a), -xx * math.sin(a) + yy * math.cos(a); d = math.hypot(u, v * .86)
                if d < r and not (abs(u) > 3 and int(v + 20) % 4 == 0 and d > r * .5): l.px(x + xx, y + yy, cla(c, .35) if abs(u) < .7 else cla(c, .15) if u < 0 else osc(c, .15))
    l.re(15, 46, 19, 14, lambda i, j: cla('#2d6f93', .25) if i < 4 else osc('#2d6f93', .3) if i > 14 else '#2d6f93'); 
    for x in range(15, 34, 4): l.px(x + 1, 51, '#f1ead9'); l.px(x + 2, 52, '#f0b93f'); l.px(x + 1, 53, '#f1ead9'); l.px(x, 52, '#f1ead9')
    l.re(14, 45, 21, 2, '#8fc0d0'); l.co()
@pieza('cactus', 23, 43)
def _(l):
    g = '#4f9a63'; f = lambda w: (lambda i, j: cla(g, .3) if i == 1 else osc(g, .35) if i >= w - 2 else '#dff0c0' if (i + j * 2) % 7 == 0 else g)
    l.re(8, 4, 8, 26, f(8)); l.re(9, 3, 6, 1, g); l.re(2, 12, 4, 9, f(4)); l.re(2, 19, 7, 4, f(7)); l.re(18, 9, 4, 9, f(4)); l.re(15, 16, 7, 4, f(7)); l.bo(12, 3.5, 3, 2.4, '#e4577e'); l.px(12, 3, '#f7d873')
    l.re(4, 30, 15, 11, lambda i, j: cla('#c9653c', .25) if i < 3 else osc('#c9653c', .3) if i > 11 else '#c9653c'); l.re(3, 29, 17, 3, '#dd8452'); l.re(4, 35, 15, 1, '#f1d9a8'); l.co()
@pieza('perchero', 33, 82)
def _(l):
    l.re(15, 5, 3, 70, lambda i, j: ('#a86a3c', '#7b4a2c', '#553020')[i]); l.bo(16.5, 4, 2.6, 2.6, '#c98a4e'); 
    for a in (-1, 1): l.li(16, 14, 16 + a * 10, 10, '#7b4a2c', 2); l.li(16, 20, 16 + a * 8, 17, '#7b4a2c', 2); l.li(16, 73, 16 + a * 11, 79, '#7b4a2c', 2)
    l.re(3, 12, 10, 30, lambda i, j: cla('#3f5a7c', .2) if i < 3 else osc('#3f5a7c', .3) if i > 7 or (i == 5 and j > 6) else '#3f5a7c'); l.re(22, 11, 4, 22, '#b43a3a'); l.re(25, 13, 3, 24, '#d6604a'); l.bo(25, 9, 7.5, 2.4, '#d8b06a'); l.bo(25, 7, 4, 3, '#e3bf7c'); l.co()
@pieza('canasto', 34, 27)
def _(l):
    l.bo(12, 8, 9, 6, '#c8475e'); l.bo(22, 8, 9.5, 6.5, '#e8d6b0'); 
    for x in range(15, 30, 3): l.px(x, 8, '#2f7d86'); l.px(x + 1, 10, '#2f7d86')
    l.re(3, 11, 28, 14, lambda i, j: ('#d9a862', '#b98344', '#9a6632')[(i // 2 + j // 2) % 3]); l.re(2, 10, 30, 2, '#e6bd7c'); l.som(.3).co()
@pieza('gato', 32, 16)
def _(l):
    c = '#c98646'; l.bo(18, 9.5, 11.5, 5.6, c); l.bo(7.5, 9, 5.4, 4.8, c); l.re(3, 2, 3, 4, c); l.re(9, 2, 3, 4, c); l.px(4, 4, '#e8a0a0'); l.px(10, 4, '#e8a0a0'); l.li(5, 9, 6, 9, K); l.li(9, 9, 10, 9, K); l.px(7, 10, '#e07a80')
    for x in (15, 19, 23): l.li(x, 4, x + 1, 9, osc(c, .4))
    l.li(28, 12, 14, 14, osc(c, .15), 2); l.li(14, 13, 11, 13, '#f3e2c4'); l.co()
@pieza('radio', 27, 20)
def _(l):
    l.re(2, 4, 23, 14, lambda i, j: cla('#9a5a32', .2) if j < 2 else '#9a5a32'); l.re(4, 7, 10, 8, lambda i, j: '#e9d3a0' if i % 2 else '#b98a4c'); l.re(16, 7, 7, 4, '#f7dc8c'); l.px(18, 8, '#b43a3a'); l.li(18, 7, 18, 10, '#b43a3a'); l.bo(18, 14, 1.6, 1.6, '#e6d6a8'); l.bo(22, 14, 1.6, 1.6, '#e6d6a8'); l.li(20, 4, 25, 0, '#aab2ba'); l.som(.2).co()
def florero(n, j, F):
    @pieza(n, 23, 35)
    def _(l):
        for i, (x, y) in enumerate(((5, 8), (11, 4), (17, 8), (8, 13), (14, 12), (19, 14), (3, 14))): l.li(11, 22, x, y, '#4d8a4e'); 
        for i, (x, y) in enumerate(((5, 8), (11, 4), (17, 8), (8, 13), (14, 12), (19, 14), (3, 14))): l.bo(x + .5, y + .5, 2.9, 2.9, F[i % len(F)]); l.px(x, y, '#f7e0a0')
        l.bo(11.5, 26, 5.6, 6.6, j); l.re(9, 18, 5, 4, j); l.re(8, 17, 7, 1, cla(j, .3)); l.re(7, 26, 9, 1, '#f1ead9'); l.px(9, 28, '#f1ead9'); l.px(13, 28, '#f1ead9'); l.co()
florero('flores1', '#2d6f93', ['#d5405a', '#f0b93f', '#f2e8d4']); florero('flores2', '#a8553a', ['#8f63b8', '#c79be0', '#f2e8d4']); florero('flores3', '#3f7f6c', ['#f0a12e', '#e4572e', '#f7d873'])
@pieza('frutero', 29, 18)
def _(l):
    for x, y, c in ((7, 7, '#d9433a'), (13, 5, '#f09a2e'), (20, 7, '#8cba3c'), (16, 9, '#f2c53e'), (10, 9, '#c43a5a'), (23, 9, '#f09a2e')): l.bo(x, y, 3.6, 3.6, c)
    l.px(7, 3, '#5b3a22'); l.re(3, 10, 23, 3, '#2d6f93'); l.re(5, 13, 19, 2, '#23577a'); l.re(9, 15, 11, 2, '#1d4665'); 
    for x in range(4, 26, 3): l.px(x, 11, '#f1ead9')
    l.co()
@pieza('costales', 50, 38)
def _(l):
    for x, y, t in ((14, 24, '#d3b27c'), (36, 24, '#c9a56c'), (25, 15, '#dcbd88')):
        l.bo(x, y, 12.5, 11, t); l.re(x - 5, y - 12, 10, 3, t); l.re(x - 4, y - 10, 8, 1, '#8a5a33')
        for j in range(-6, 8, 3):
            for i in range(-9, 9, 3): l.px(x + i, y + j, osc(t, .2))
    l.tx(21, 13, ["a.a.a.a", "aaaaaaa", ".aaaaa.", "..aaa.."], {'a': '#8c2436'}); l.co()
@pieza('huacal', 44, 29)
def _(l):
    for i, (x, y) in enumerate(((7, 8), (14, 6), (21, 8), (28, 6), (35, 8), (11, 11), (18, 11), (25, 11), (32, 11), (39, 11))): l.bo(x, y, 4.2, 4.2, ('#f09a2e', '#e8842a', '#f5ae42')[i % 3]); l.px(x, y - 3, '#4d8a4e')
    for j in range(3): l.re(1, 12 + j * 5, 42, 4, lambda i, j2: ('#d3a566', '#c08f50', '#8a5c30')[min(2, j2)])
    for x in (2, 20, 39): l.re(x, 11, 3, 16, '#a5733e')
    l.co()
def cubeta(n, F):
    @pieza(n, 31, 50)
    def _(l):
        P = [(5, 11), (11, 6), (17, 4), (23, 8), (27, 13), (9, 16), (15, 13), (21, 16), (4, 19), (26, 21), (13, 21), (19, 22)]
        for x, y in P: l.li(15, 34, x, y, '#3f7a44'); l.px(x - 2, y + 5, '#5f9a5a'); l.px(x - 1, y + 6, '#4d8a4e')
        for i, (x, y) in enumerate(P): l.bo(x + .5, y + .5, 3.1, 3, F[i % len(F)]); l.px(x, y, cla(F[i % len(F)], .6)); l.px(x + 1, y + 1, osc(F[i % len(F)], .35))
        for j in range(17): w = 9 - j * .18; l.re(int(15.5 - w), 31 + j, int(w * 2), 1, lambda i, _, w=w: '#dfe6e8' if 1 < i < 5 else '#7f8b96' if i > w * 2 - 4 else '#aab5bd')
        l.re(6, 31, 19, 1, '#eef3f2'); l.re(7, 37, 17, 1, '#7f8b96'); l.co()
cubeta('ramo1', ['#d5405a', '#b52c48', '#e8697c']); cubeta('ramo2', ['#f0a12e', '#f7d873', '#e4572e']); cubeta('ramo3', ['#8f63b8', '#c79be0', '#f2e8d4']); cubeta('ramo4', ['#f4ecdc', '#f0c0c8', '#e77fa0'])
@pieza('charola', 40, 16)
def _(l):
    for i, (x, y, k) in enumerate(((7, 7, 0), (15, 6, 1), (23, 7, 2), (32, 6, 0), (11, 10, 1), (20, 10, 2), (28, 10, 0))): 
        l.bo(x, y, 4.3, 3.4, ('#d98f45', '#e8b06a', '#c8753a')[k]); 
        if k == 0: l.li(x - 2, y - 1, x + 2, y - 1, '#f4dfb0'); l.px(x, y - 2, '#f4dfb0')
        elif k == 1: l.px(x - 1, y - 1, '#f6e8c8'); l.px(x + 1, y, '#f6e8c8'); l.px(x + 2, y - 2, '#f6e8c8')
        else: l.li(x - 2, y, x + 1, y - 2, '#8a4a28')
    l.re(1, 12, 38, 2, '#c3ccd2'); l.re(2, 14, 36, 1, '#7f8b96'); l.co()
@pieza('caja', 29, 27)
def _(l):
    l.re(6, 1, 15, 6, '#2c3a38'); l.tx(8, 2, ["a.aa.aa", "a.a..a.", "a.aa.aa"], {'a': '#9be08a'}); l.re(4, 7, 20, 10, lambda i, j: cla('#8c2436', .2) if j < 2 else '#8c2436')
    for j in range(3):
        for i in range(5): l.re(7 + i * 3, 9 + j * 3, 2, 2, '#f1ead9' if i < 4 else '#f0b93f')
    l.re(2, 17, 25, 7, lambda i, j: cla('#a87430', .2) if j < 1 else '#a87430'); l.re(11, 20, 7, 2, '#e6d6a8'); l.li(25, 9, 27, 4, '#c3ccd2'); l.som(.25).co()
@pieza('pilalibros', 25, 21)
def _(l):
    y = 18
    for w, x, h, c in ((20, 2, 4, '#8c2436'), (17, 4, 3, '#2d5f7c'), (19, 2, 4, '#d2a04a'), (14, 6, 3, '#4d7a4e'), (16, 4, 3, '#7a4a8c')): y -= h; l.re(x, y + 1, w, h, lambda i, j, c=c, w=w, h=h: '#efe3ca' if i > w - 3 and 0 < j < h - 1 else cla(c, .25) if j == 0 else c); l.px(x + 3, y + 2, '#f4dfb0')
    l.co()
@pieza('olla', 27, 24)
def _(l):
    l.bo(13.5, 14, 11, 8.6, '#b5533a'); l.re(6, 4, 15, 3, '#c9653c'); l.re(5, 3, 17, 2, '#dd8452'); l.re(4, 12, 19, 1, '#f1d9a8'); 
    for x in range(5, 23, 3): l.px(x, 14, '#f1d9a8'); l.px(x + 1, 15, '#3a6f5b')
    l.co()
@pieza('te', 30, 15)
def _(l):
    l.bo(10, 8, 6, 5, '#e9efe9'); l.re(8, 1, 4, 2, '#2a5f9e'); l.li(16, 8, 20, 4, '#cfd9d6', 2); l.px(3, 7, '#cfd9d6'); l.px(2, 9, '#cfd9d6'); l.re(7, 8, 6, 1, '#2a5f9e'); l.px(9, 10, '#2a5f9e'); l.re(21, 8, 6, 4, '#e9efe9'); l.re(21, 8, 6, 1, '#7a3f22'); l.px(27, 9, '#cfd9d6'); l.re(20, 12, 9, 1, '#b9c6c6'); l.som(.12).co()
@pieza('cojines', 48, 18)
def _(l):
    for x, c, d in ((10, '#c8475e', '#f0b93f'), (38, '#2f7d86', '#f1ead9')):
        l.re(x - 7, 3, 15, 12, lambda i, j, c=c: cla(c, .2) if i + j < 6 else osc(c, .25) if i + j > 20 else c)
        for a in (-4, 0, 4): l.px(x + a, 9, d); l.px(x + a, 7, d); l.px(x + a - 1, 8, d); l.px(x + a + 1, 8, d)
        for a, b in ((-8, 2), (8, 2), (-8, 15), (8, 15)): l.px(x + a, b, c)
    l.co()

# ── Muebles: [alto de la tapa (ya en perspectiva), alto del respaldo que sobresale atrás] en TP ──
TP = {}
def veta(l, x, y, w, h, c, s=0, vert=False):
    """Madera: veta larga, dos o tres nudos y su luz arriba."""
    for j in range(h):
        for i in range(w):
            a, b = (j, i) if vert else (i, j); n = rui((a + int(4 * math.sin(b * .9 + s))) // 7, b, s); l.px(x + i, y + j, osc(c, .16) if n < .2 else cla(c, .12) if n > .86 else c)
def tabla(l, x, y, w, h, c, s=0, vert=False):
    veta(l, x, y, w, h, c, s, vert); l.re(x, y, w, 1, cla(c, .35)); l.re(x, y, 1, h, cla(c, .2)); l.re(x, y + h - 1, w, 1, osc(c, .4)); l.re(x + w - 1, y, 1, h, osc(c, .35))
def panel(l, x, y, w, h, c, s=0, jala=None, met='#e6bd5a'):
    """Puerta o cajón con su marco y su hundido."""
    tabla(l, x, y, w, h, c, s); l.re(x + 3, y + 3, w - 6, h - 6, osc(c, .18)); l.re(x + 3, y + 3, w - 6, 1, osc(c, .5)); l.re(x + 3, y + 3, 1, h - 6, osc(c, .42)); l.re(x + 3, y + h - 4, w - 6, 1, cla(c, .22)); l.re(x + w - 4, y + 3, 1, h - 6, cla(c, .14))
    if jala: jx, jy = x + jala[0], y + jala[1]; l.re(jx, jy, jala[2] if len(jala) > 2 else 2, 2, met); l.px(jx, jy, cla(met, .6)); l.re(jx, jy + 2, jala[2] if len(jala) > 2 else 2, 1, osc(c, .6))
def patas(l, x, w, y, h, c, g=4):
    for a in (x, x + w - g): tabla(l, a, y, g, h, c, 3, True)
def mueble(n, w, h, tapa, atras=0):
    def f(g): TP[n] = [tapa, atras]; return pieza(n, w, h)(g)
    return f
def loza(l, x, y, k):
    if k == 0: l.bo(x + 4, y - 4, 4, 4, '#f1ead9', d=.15); l.bo(x + 4, y - 4, 1.8, 1.8, '#2a5f9e')
    elif k == 1: l.re(x + 1, y - 5, 5, 5, '#d9742e'); l.re(x + 1, y - 5, 5, 1, '#f0a75e'); l.px(x + 6, y - 4, '#d9742e'); l.px(x + 6, y - 2, '#d9742e')
    elif k == 2: l.bo(x + 4, y - 3.5, 3.6, 3.6, '#2f7d86'); l.re(x + 2, y - 8, 4, 2, '#3f97a0'); l.px(x + 3, y - 5, '#bfe6e0')
    elif k == 3: 
        for j in range(3): l.re(x, y - 2 - j * 2, 8, 1, '#f1ead9'); l.re(x, y - 1 - j * 2, 8, 1, '#b9a88c')
    else: l.re(x + 2, y - 9, 3, 9, '#7fae6a'); l.re(x + 2, y - 9, 1, 9, '#b9dc9a'); l.re(x + 2, y - 11, 2, 2, '#c9a06a')
def alacena(n, c, v):
    @mueble(n, 60, 110, 12)
    def _(l):
        l.re(1, 1, 58, 11, lambda i, j: cla(c, .28 - j * .012)); l.re(1, 1, 58, 1, cla(c, .5)); tabla(l, 0, 11, 60, 4, c, 2); veta(l, 2, 15, 56, 90, c, 4, True); l.re(2, 15, 1, 90, cla(c, .2)); l.re(57, 15, 1, 90, osc(c, .4))
        for k, x in enumerate((4, 31)):
            tabla(l, x, 17, 25, 43, c, k + 5, True); l.re(x + 3, 20, 19, 37, '#33263a')
            for r in range(3):
                y = 31 + r * 12; l.re(x + 3, y, 19, 1, '#a8774a'); l.re(x + 3, y + 1, 19, 1, '#1e1526')
                for q in range(2): loza(l, x + 4 + q * 10, y, (r * 2 + q + k * 3 + v) % 5)
            for a in range(14): l.px(x + 5 + a // 2, 46 - a, mez(l.p.get((x + 5 + a // 2, 46 - a), C('#33263a')), '#dff0ff', .35)); l.px(x + 9 + a // 2, 50 - a, mez(l.p.get((x + 9 + a // 2, 50 - a), C('#33263a')), '#dff0ff', .22))
            l.re(x + (21 if k == 0 else 1), 38, 2, 5, '#e6bd5a')
        for k, x in enumerate((4, 31)): panel(l, x, 62, 25, 11, c, k, (9, 4, 7)); panel(l, x, 75, 25, 27, c, k + 7, (20 if k == 0 else 3, 10))
        l.re(2, 104, 56, 2, osc(c, .55)); l.re(4, 106, 6, 3, osc(c, .3)); l.re(50, 106, 6, 3, osc(c, .3)); l.co()
alacena('alacena', '#9a5d34', 0); alacena('alacena2', '#4f7f78', 2)
@mueble('estufa', 48, 92, 16, 32)
def _(l):
    b, s = '#d8d3cf', '#8d8791'; l.re(8, 1, 32, 18, lambda i, j: cla('#8a93a0', .25) if i < 3 else osc('#8a93a0', .2) if i > 26 else '#8a93a0'); 
    for j in range(8): l.re(8 - j, 17 + j, 32 + j * 2, 1, mez('#aab3bd', '#6f7884', j / 8))
    l.re(1, 25, 46, 3, '#5e6672'); l.re(2, 29, 44, 4, osc(b, .15))
    l.re(1, 33, 46, 15, lambda i, j: cla('#4a4653', .1) if j < 1 else '#3b3744')
    for x, y in ((13, 37), (34, 37), (13, 44), (34, 44)): l.bo(x, y, 7, 2.7, '#26222e', d=.2); l.bo(x, y, 4.4, 1.5, '#5d5866'); l.re(x - 1, y - 1, 2, 1, '#e8863a')
    l.re(1, 48, 46, 8, lambda i, j: cla(b, .3) if j < 1 else b); 
    for i in range(5): l.re(6 + i * 9, 50, 4, 4, '#3b3744'); l.px(7 + i * 9, 50, '#f1ead9')
    l.re(1, 56, 46, 33, lambda i, j: cla(b, .2) if i < 2 else osc(b, .25) if i > 43 else b); l.re(5, 59, 38, 2, s); l.re(5, 59, 38, 1, '#f4f1ec'); l.re(6, 63, 36, 18, '#2b2230'); l.re(8, 65, 32, 14, lambda i, j: mez('#f0913a', '#5b2a2a', min(1, abs(i - 16) / 17 + j / 30))); l.re(8, 73, 32, 1, '#2b2230'); l.re(13, 69, 10, 4, '#c8863e'); l.re(25, 70, 9, 3, '#d99a50'); 
    for a in range(8): l.px(10 + a, 72 - a, '#ffe0a8')
    l.re(1, 84, 46, 1, osc(b, .35)); l.re(3, 89, 5, 2, s); l.re(40, 89, 5, 2, s); l.co()
@mueble('mesada', 64, 72, 15, 14)
def _(l):
    c = '#4f7f78'; l.re(34, 3, 2, 12, '#aab5bd'); l.re(34, 3, 9, 2, '#dfe6e8'); l.re(41, 4, 2, 5, '#aab5bd'); l.re(31, 12, 2, 3, '#7f8b96'); l.re(37, 12, 2, 3, '#7f8b96')
    l.re(6, 4, 7, 11, '#c9653c'); l.re(6, 4, 7, 2, '#e88f5e'); 
    for a, b in ((-2, 0), (1, -3), (4, -1), (7, 1)): l.li(9, 5, 6 + a + 1, 1 + b, '#8a5a33', 1); l.px(6 + a + 1, max(1, 1 + b), '#dcbd88')
    l.re(1, 15, 62, 14, lambda i, j: cla('#e9dcc8', .3) if j < 1 else mez('#e9dcc8', '#cdbba6', rui(i // 2, j, 4) * .6)); l.re(26, 18, 26, 8, '#7f8b96'); l.re(27, 19, 24, 6, '#aab5bd'); l.re(27, 19, 24, 1, '#5e6672'); l.re(38, 22, 3, 1, '#3b3744'); l.re(5, 19, 15, 7, '#b98344'); l.re(5, 19, 15, 1, '#d9a862'); l.re(8, 21, 8, 2, '#d9433a'); l.px(9, 21, '#f3b0a0')
    l.re(0, 29, 64, 3, '#f1e6d6'); l.re(0, 31, 64, 1, '#a8988a'); veta(l, 2, 32, 60, 36, c, 3, True)
    for k, x in enumerate((3, 23, 43)): panel(l, x, 33, 18, 33, c, k, (14 if k == 0 else 2, 6))
    l.re(2, 68, 60, 3, osc(c, .55)); l.co()
@mueble('refri', 40, 98, 12)
def _(l):
    c = '#b9473f'; l.re(1, 1, 38, 12, lambda i, j: cla(c, .3 - j * .012)); l.re(1, 12, 38, 82, lambda i, j: cla(c, .32) if i < 2 else cla(c, .12) if i < 6 else osc(c, .32) if i > 35 else osc(c, .12) if i > 31 else c); l.re(1, 12, 38, 1, cla(c, .55)); l.re(1, 38, 38, 1, osc(c, .6)); l.re(1, 39, 38, 1, cla(c, .35)); l.re(5, 27, 2, 8, '#eef3f2'); l.re(5, 43, 2, 14, '#eef3f2'); l.re(7, 28, 1, 8, osc(c, .5)); l.re(7, 44, 1, 14, osc(c, .5))
    l.re(17, 45, 8, 10, '#f3ead6'); l.re(19, 48, 4, 3, '#cf5a72'); l.px(20, 45, '#2a5f9e'); l.re(27, 50, 6, 7, '#f2d27a'); l.re(28, 52, 4, 1, '#a87430'); l.re(28, 54, 3, 1, '#a87430'); l.re(14, 19, 12, 3, '#eef3f2'); l.re(3, 94, 6, 3, '#3b3744'); l.re(31, 94, 6, 3, '#3b3744'); l.co()
def cama(n, c, a, b):
    @mueble(n, 76, 118, 52, 36)
    def _(l):
        for x in range(76):
            t = abs(x - 37.5) / 38; h = int(3 + 9 * t ** 2.4); l.re(x, h, 1, 37 - h, lambda i, j, x=x, h=h: cla(c, .4) if j < 1 else cla(c, .16) if j < 3 else osc(c, .14) if x % 9 == 0 else c)
        for x in range(8, 70, 2): l.px(x, 13 + (x % 4 == 0), osc(c, .4))
        l.re(0, 3, 4, 33, osc(c, .15)); l.re(72, 3, 4, 33, osc(c, .3)); l.bo(2, 4, 2.6, 2.6, cla(c, .2)); l.bo(73.5, 4, 2.6, 2.6, cla(c, .1))
        l.re(2, 36, 72, 52, lambda i, j: '#f1e8dc' if j < 20 else b)
        for x in (6, 40): l.bo(x + 15, 42, 15, 7, '#fbf5ea', d=.2); l.bo(x + 15, 41, 11, 4.4, '#ffffff', d=.1); l.li(x + 4, 46, x + 9, 44, '#d9cdbd'); l.li(x + 26, 46, x + 21, 44, '#d9cdbd')
        for j in range(54, 110):
            for i in range(72):
                x, y = 2 + i, j; u, v = (i - 36) % 24 - 12, (j - 54) % 16 - 8; d = abs(u) / 12 + abs(v) / 8; k = a if d < .28 else '#f1e8dc' if d < .42 else b if d < .9 else osc(b, .2)
                if j < 58: k = '#f6efe2' if j % 2 else '#e4d8c8'
                if j >= 88: k = osc(k, .16 + (j - 88) * .008)
                if (i + 5) % 24 < 2 and j > 60: k = osc(k, .1)
                l.px(x, y, k)
        for i in range(72): h = 1 if (i // 3) % 2 else 0; l.px(2 + i, 109 + h, osc(b, .5))
        l.re(0, 101, 4, 16, c); l.re(72, 101, 4, 16, osc(c, .2)); l.re(4, 111, 68, 3, osc(c, .55)); l.co()
cama('cama', '#8a5030', '#f0b93f', '#a8354a'); cama('cama2', '#6b4a3a', '#e8b06a', '#35617c')
def comoda(n, c):
    @mueble(n, 56, 62, 12)
    def _(l):
        l.re(0, 1, 56, 11, lambda i, j: cla(c, .32 - j * .013)); l.re(14, 3, 28, 6, '#f1ead9'); 
        for x in range(14, 42, 4): l.px(x + 1, 9, '#f1ead9'); l.px(x + 2, 9, '#f1ead9'); l.px(x + 1, 10, '#e0d3bd')
        for x in range(17, 40, 5): l.px(x, 6, '#cf5a72'); l.px(x + 1, 5, '#5b8a50')
        tabla(l, 0, 12, 56, 3, c, 1); veta(l, 2, 15, 52, 40, c, 5); panel(l, 3, 16, 24, 11, c, 1, (9, 4, 6)); panel(l, 29, 16, 24, 11, c, 2, (9, 4, 6)); panel(l, 3, 28, 50, 12, c, 3, (9, 5, 6)); l.re(39, 33, 6, 2, '#e6bd5a'); panel(l, 3, 41, 50, 12, c, 4, (9, 5, 6)); l.re(39, 46, 6, 2, '#e6bd5a'); l.re(2, 54, 52, 2, osc(c, .5)); l.re(3, 56, 5, 5, osc(c, .2)); l.re(48, 56, 5, 5, osc(c, .3)); l.co()
comoda('comoda', '#8f4f33'); comoda('comoda2', '#b98353')
@mueble('relojP', 27, 104, 7)
def _(l):
    c = '#7b452a'
    for x in range(25): h = int(abs(x - 12) * .55); l.re(1 + x, 1 + h, 1, 9 - h, cla(c, .3)) if h < 9 else None
    l.bo(13.5, 3, 2, 2, '#e6bd5a'); tabla(l, 1, 9, 25, 24, c, 1); l.bo(13.5, 21, 9, 9, '#e6bd5a'); l.bo(13.5, 21, 7.6, 7.6, '#f6eed9', d=.1)
    for i in range(12): t = i * math.pi / 6; l.px(13.5 + math.cos(t) * 6, 21.5 + math.sin(t) * 6, '#4a3346')
    l.li(13, 21, 13, 16, K); l.li(13, 21, 17, 23, K); tabla(l, 4, 33, 19, 46, c, 2, True); l.re(7, 36, 13, 39, '#2b1b26'); l.re(13, 37, 1, 24, '#e6bd5a'); l.bo(13.5, 63, 4, 4, '#f0c95e'); l.re(9, 40, 2, 12, '#cf9a3c'); l.re(17, 44, 2, 12, '#cf9a3c')
    for a in range(10): l.px(8 + a // 3, 58 - a, '#8d7f92')
    tabla(l, 1, 79, 25, 21, c, 3); panel(l, 4, 82, 19, 15, c, 4); l.re(1, 100, 25, 3, osc(c, .5)); l.co()
@mueble('buro', 26, 42, 11)
def _(l):
    c = '#9a5d34'; l.re(0, 1, 26, 10, lambda i, j: cla(c, .34 - j * .014)); tabla(l, 0, 11, 26, 3, c); veta(l, 2, 14, 22, 20, c, 3); panel(l, 3, 15, 20, 9, c, 1, (8, 3, 4)); l.re(4, 26, 18, 8, '#33222c'); l.re(6, 29, 4, 5, '#8c2436'); l.re(10, 28, 3, 6, '#d2a04a'); l.re(13, 30, 5, 4, '#2d5f7c'); l.re(2, 34, 22, 2, osc(c, .4)); l.re(3, 36, 4, 5, c); l.re(19, 36, 4, 5, osc(c, .25)); l.co()
def librero(n, c, s):
    @mueble(n, 62, 104, 9)
    def _(l):
        l.re(0, 1, 62, 8, lambda i, j: cla(c, .3 - j * .015)); tabla(l, 0, 9, 62, 4, c); veta(l, 1, 13, 60, 87, c, s, True); l.re(1, 13, 1, 87, cla(c, .25)); col = ['#8c2436', '#2d5f7c', '#d2a04a', '#4d7a4e', '#7a4a8c', '#c9653c', '#e4d6b8', '#33415f', '#a8553a', '#2f7d6f']
        for r in range(5):
            y = 15 + r * 17; l.re(4, y, 54, 15, '#2b1b26'); l.re(4, y, 54, 1, '#1a1020'); x = 5; q = 0
            while x < 55:
                z = rui(x + r * 71, s * 13 + r, 8)
                if z < .09 and x < 46: 
                    if (r + s) % 3 == 0: l.bo(x + 4.5, y + 11, 4, 4, '#b5533a'); l.li(x + 4, y + 7, x + 2, y + 2, '#5f9a5a'); l.li(x + 4, y + 7, x + 7, y + 3, '#4d8a4e'); l.li(x + 4, y + 7, x + 4, y + 1, '#79b262')
                    elif (r + s) % 3 == 1: l.re(x, y + 5, 8, 10, '#d2a04a'); l.re(x + 1, y + 6, 6, 8, '#e9dcc8'); l.re(x + 3, y + 8, 3, 4, '#7a5a6a')
                    else: l.re(x, y + 12, 9, 3, '#4d7a4e'); l.re(x + 1, y + 9, 8, 3, '#c9653c'); l.re(x, y + 6, 7, 3, '#33415f')
                    x += 10; continue
                w = 2 + int(z * 31) % 3; h = 9 + int(z * 97) % 5; k = col[int(z * 211) % 10]; l.re(x, y + 15 - h, w, h, lambda i, j, k=k, w=w: cla(k, .28) if i == 0 else osc(k, .25) if i == w - 1 else k)
                if w > 2: l.re(x, y + 17 - h, w, 1, '#e6bd5a'); l.re(x, y + 12, w, 1, osc(k, .45))
                x += w
            l.re(3, y + 15, 56, 2, cla(c, .2)); l.re(3, y + 16, 56, 1, osc(c, .35))
        l.re(1, 100, 60, 3, osc(c, .5)); l.co()
librero('librero', '#8a5030', 1); librero('librero2', '#8a5030', 2); librero('librero3', '#8a5030', 3)
def anaquel(n, s):
    @mueble(n, 58, 96, 8)
    def _(l):
        c = '#b98353'; l.re(0, 1, 58, 7, lambda i, j: cla(c, .3 - j * .015)); tabla(l, 0, 8, 58, 3, c); l.re(1, 11, 56, 82, '#3a2a36'); l.re(1, 11, 3, 82, c); l.re(54, 11, 3, 82, osc(c, .25)); col = ['#c8393a', '#2f7d5b', '#e9b53f', '#2d5f9c', '#d9742e', '#7a4a8c', '#e9dcc8', '#3f97a0']
        for r in range(4):
            y = 13 + r * 20; x = 5; k = (r + s) % 4
            while x < 52:
                z = rui(x, r * 7 + s, 6); a = col[(int(z * 50) + (x // 16)) % 8]
                if k == 0: 
                    if x + 6 > 54: break
                    for q in (0, 8) if z > .35 else (0,): yy = y + 10 - q; l.re(x, yy, 6, 7, lambda i, j, a=a: '#dfe6e8' if j in (0, 6) else cla(a, .35) if i == 1 else osc(a, .3) if i > 4 else a); l.re(x + 1, yy + 3, 4, 1, '#f6eed9')
                    x += 7
                elif k == 1:
                    if x + 5 > 54: break
                    a = ['#4d8a4e', '#8a4a28', '#d9742e', '#b9dce0'][(x // 15) % 4]; l.re(x + 1, y + 2, 2, 5, a); l.re(x + 1, y + 1, 2, 1, '#e6bd5a'); l.re(x, y + 7, 4, 10, lambda i, j, a=a: cla(a, .45) if i == 0 else osc(a, .25) if i == 3 else a); l.re(x, y + 10, 4, 4, '#f1ead9'); l.px(x + 1, y + 12, '#c8393a'); l.px(x + 2, y + 11, '#c8393a'); x += 5
                elif k == 2:
                    w = 7 + int(z * 4); 
                    if x + w > 54: break
                    h = 11 + int(z * 23) % 6; l.re(x, y + 17 - h, w, h, lambda i, j, a=a, w=w: cla(a, .3) if i == 0 or j == 0 else osc(a, .28) if i == w - 1 else a); l.re(x + 2, y + 20 - h, w - 4, 3, '#f6eed9'); l.bo(x + w / 2, y + 13, 2, 2, '#f0c95e' if z > .5 else '#f6eed9'); x += w + 1
                else:
                    if x + 9 > 54: break
                    l.re(x, y + 7, 8, 10, lambda i, j: mez('#cfe3e6', '#8fa9b4', i / 9)); l.re(x + 1, y + 9, 6, 7, a); l.re(x + 1, y + 9, 2, 7, cla(a, .35)); l.re(x, y + 5, 8, 2, '#c9a06a'); x += 10
            l.re(4, y + 17, 50, 2, cla(c, .25)); l.re(4, y + 18, 50, 1, osc(c, .3)); 
            for x in range(8, 50, 14): l.re(x, y + 17, 6, 2, '#f6eed9'); l.px(x + 2, y + 18, '#c8393a')
        l.re(1, 93, 56, 2, osc(c, .5)); l.co()
anaquel('anaquel', 0); anaquel('anaquel2', 1); anaquel('anaquel3', 2)
@mueble('vitrina', 66, 74, 14)
def _(l):
    c = '#a8653a'; l.re(0, 1, 66, 13, lambda i, j: mez('#dff0f0', '#9fc0c9', j / 14)); l.re(0, 1, 66, 1, '#ffffff'); l.re(0, 13, 66, 2, '#e6bd5a'); l.re(1, 15, 64, 38, '#4a3038')
    for r in range(2):
        y = 32 + r * 19; l.re(2, y, 62, 2, '#cfe3e6'); l.re(2, y + 1, 62, 1, '#7f98a4')
        for i in range(6):
            x = 8 + i * 10; k = (i + r * 2) % 5
            if k == 0: l.bo(x, y - 4, 4.6, 4, '#d98f45'); l.li(x - 2, y - 6, x + 2, y - 6, '#f6e0b0'); l.li(x, y - 7, x, y - 3, '#f6e0b0')
            elif k == 1: l.bo(x, y - 3.5, 4.6, 3.4, '#e88fa4'); l.px(x, y - 7, '#f6efe0'); l.px(x - 2, y - 5, '#f9d6dc')
            elif k == 2: l.re(x - 4, y - 8, 9, 8, '#f6eed9'); l.re(x - 4, y - 8, 9, 2, '#c8475e'); l.px(x, y - 10, '#d5303a'); l.px(x, y - 9, '#d5303a'); l.re(x - 4, y - 4, 9, 1, '#d9a862')
            elif k == 3: l.bo(x, y - 3.5, 5, 3.2, '#b9662e'); l.li(x - 3, y - 4, x - 1, y - 6, '#f0c07a'); l.li(x, y - 4, x + 2, y - 6, '#f0c07a')
            else: l.bo(x - 2, y - 3, 3, 3, '#f0c878'); l.bo(x + 3, y - 3, 3, 3, '#8a4a28'); l.bo(x, y - 7, 3, 3, '#e8b06a')
    for a in range(30): 
        for q in (8, 11, 40): X_, Y_ = q + a // 2, 48 - a; l.px(X_, Y_, mez(l.p.get((X_, Y_), C('#4a3038')), '#ffffff', .3)) if Y_ > 15 else None
    l.re(0, 15, 2, 38, '#e6bd5a'); l.re(64, 15, 2, 38, '#a87430'); l.re(0, 53, 66, 2, '#e6bd5a'); veta(l, 1, 55, 64, 16, c, 2); 
    for x in (3, 24, 45): panel(l, x, 56, 18, 13, c, x)
    l.re(1, 71, 64, 2, osc(c, .55)); l.co()
@mueble('casillero', 82, 112, 10)
def _(l):
    c = '#b98353'; l.re(0, 1, 82, 9, lambda i, j: cla(c, .3 - j * .015)); tabla(l, 0, 10, 82, 4, c); veta(l, 1, 14, 80, 94, c, 2, True)
    for r in range(5):
        for q in range(5):
            x, y = 4 + q * 15, 17 + r * 15; l.re(x, y, 13, 12, '#2b1b26'); l.re(x, y, 13, 1, '#1a1020'); l.re(x, y + 12, 13, 1, cla(c, .35)); z = rui(q, r, 5)
            if z < .75:
                for a in range(1 + int(z * 5)): k = ['#f3ead6', '#e9dcc8', '#dbe6ea', '#f0c0c8'][(q + a + r) % 4]; l.re(x + 1 + a % 2, y + 10 - a * 2, 10, 2, k); l.re(x + 1 + a % 2, y + 11 - a * 2, 10, 1, osc(k, .25))
                if z > .3: l.px(x + 9, y + 10, '#c8393a')
            l.re(x + 5, y + 13, 3, 1, '#e6bd5a')
    for q in range(3): panel(l, 4 + q * 25, 93, 23, 14, c, q, (9, 5, 5))
    l.re(1, 108, 80, 3, osc(c, .5)); l.co()
@mueble('mesaH', 76, 66, 18, 6)
def _(l):
    c = '#a8743f'; l.re(8, 2, 10, 5, '#b9473f'); l.re(8, 2, 10, 1, '#e08070'); l.re(0, 6, 76, 18, lambda i, j: cla(c, .25) if j < 1 else osc(c, .2) if j % 6 == 5 else cla(c, .1) if rui(i // 6, j, 3) > .7 else c)
    l.re(6, 7, 16, 5, '#b9473f'); l.re(6, 11, 16, 1, '#7c2a2c'); l.re(12, 5, 4, 1, '#dfe6e8'); l.re(30, 10, 14, 2, '#c3ccd2'); l.re(42, 8, 4, 6, '#8a949e'); l.re(52, 9, 9, 7, '#3b3744'); l.re(54, 10, 5, 4, '#8a949e'); l.re(28, 17, 10, 2, '#e9b53f'); l.re(38, 17, 7, 2, '#c3ccd2'); l.re(64, 15, 8, 5, '#4f7fa6'); l.re(64, 15, 8, 1, '#9cc0d8')
    tabla(l, 0, 24, 76, 5, c); patas(l, 3, 70, 29, 36, osc(c, .1), 6); tabla(l, 6, 50, 64, 4, osc(c, .15)); l.re(12, 40, 14, 10, '#4f6f5a'); l.re(12, 40, 14, 2, '#7fa58a'); l.re(30, 43, 10, 7, '#8a949e'); l.re(30, 43, 10, 2, '#c3ccd2'); l.re(46, 38, 9, 12, '#d9742e'); l.re(46, 38, 9, 2, '#f0a75e'); l.co()
def mesaL(n, c, a, b):
    @mueble(n, 92, 64, 24)
    def _(l):
        l.re(0, 1, 92, 23, lambda i, j: cla(c, .32) if j < 1 else osc(c, .16) if j % 6 == 5 else cla(c, .14) if rui(i // 7, j, 4) > .72 else c); l.re(8, 1, 76, 23, a); 
        for x in range(8, 84): l.px(x, 3, b); l.px(x, 21, b); (l.px(x, 5, b), l.px(x, 19, b)) if x % 4 < 2 else None
        for x in range(16, 80, 15):
            for dx, dy in ((0, -3), (0, 3), (-3, 0), (3, 0), (-1, -1), (1, 1), (-1, 1), (1, -1), (0, 0), (-5, 0), (5, 0)): l.px(x + dx, 12 + dy, b if dx or dy else '#f0c95e')
        tabla(l, 0, 24, 92, 5, c); l.re(8, 24, 76, 9, osc(a, .1)); 
        for x in range(8, 84): l.px(x, 31, b); l.px(x, 33, osc(a, .15)) if x % 3 else None; l.px(x, 34, osc(a, .2)) if x % 3 == 1 else None
        patas(l, 3, 86, 29, 34, osc(c, .08), 6); l.co()
mesaL('mesaL', '#9a5d34', '#f1e8dc', '#b5273c'); mesaL('mesaL2', '#8a5030', '#2f6f78', '#f0e2c2')

def puesto(n, F, toldo):
    """La mesa inclinada de la fruta: cuatro cajones llenos y su letrerito de precio."""
    @mueble(n, 92, 58, 32)
    def _(l):
        l.re(0, 0, 92, 32, lambda i, j: '#5a3620' if rui(i // 3, j // 2, 5) > .5 else '#4a2c1c')
        for q, (c, hoja, rx, ry) in enumerate(F):
            x0 = 2 + q * 22
            for j in range(5):
                for i in range(4): l.bo(x0 + 3.6 + i * 5 + (j & 1) * 1.4, 5 + j * 5.6, rx, ry, c if rui(i + q * 5, j, 9) > .3 else cla(c, .14) if rui(i, j, 4) > .5 else osc(c, .12)); hoja and rui(i, j, q) > .45 and l.px(x0 + 3 + i * 5 + (j & 1) * 1.4, 3 + j * 5.6, hoja)
        for x in (0, 22, 44, 66, 89): l.re(x, 0, 3, 32, lambda i, j: ('#d3a566', '#b98548', '#7c5230')[i])
        l.re(0, 0, 92, 2, '#b98548'); tabla(l, 0, 31, 92, 5, '#c08f50'); l.re(2, 36, 88, 16, lambda i, j: osc(toldo, .3) if i % 11 == 0 else cla(toldo, .22) if i % 11 == 1 else osc(toldo, .12) if rui(i // 11, j // 2, 7) > .7 else toldo)
        for q in range(4): x0 = 7 + q * 22; l.re(x0, 38, 13, 8, '#f6ecd2'); l.re(x0, 45, 13, 1, '#c9b48a'); l.re(x0 + 2, 40, 2, 4, '#a32a22'); l.re(x0 + 6, 40, 1, 4, '#5a3620'); l.re(x0 + 8, 40, 3, 1, '#5a3620'); l.re(x0 + 8, 43, 3, 1, '#5a3620')
        l.re(2, 51, 88, 2, osc(toldo, .4)); patas(l, 4, 84, 52, 6, '#7c5230', 6); l.co()
man, agu, lim, nar, jit, pap, cam, chi = ('#d0343c', '#4d8a4e', 2.9, 2.9), ('#3f6a3c', None, 2.5, 3.3), ('#8fbf3a', '#5f9a3a', 2.5, 2.5), ('#f0922e', '#4d8a4e', 3, 3), ('#e0452e', '#3f7a44', 2.9, 2.6), ('#c79a5e', None, 3.1, 2.5), ('#b5583c', None, 3.3, 2.3), ('#f2cf4a', '#8a6a2a', 2.6, 3)
puesto('puesto1', [man, agu, lim, nar], '#3f7a5c'); puesto('puesto2', [jit, chi, cam, pap], '#a8483c')

X = Y = H = 0; W = 256; J = {}; I = Image.new('RGBA', (W, 1024), (0, 0, 0, 0))
for n, (l, luz) in sorted(A.items(), key=lambda q: -q[1][0].h):
    if X + l.w > W: X, Y, H = 0, Y + H + 1, 0
    for (x, y), c in l.p.items(): I.putpixel((X + x, Y + y), c + (255,))
    J[n] = [X, Y, l.w, l.h] + ([TP[n]] if n in TP else [luz] if luz else []); X += l.w + 1; H = max(H, l.h)
T = Y + H; T += -T % 4; I = I.crop((0, 0, W, T)); J['_'] = [W, T]
I.quantize(255, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(os.path.join(R, 'adornos.png'), optimize=True)
json.dump(J, open(os.path.join(R, 'adornos.json'), 'w'), separators=(',', ':')); print(W, T, os.path.getsize(os.path.join(R, 'adornos.png')), len(A))
if len(sys.argv) > 1: V = Image.new('RGBA', I.size, (150, 138, 142, 255)); V.alpha_composite(I); V.resize((W * 4, T * 4), 0).convert('RGB').save(sys.argv[1])

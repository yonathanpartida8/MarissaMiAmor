#!/usr/bin/env python3
"""(Fase 135) Dibuja, cuadrito por cuadrito, la mano y la palanca de «Cómo mueves a tu monito» → EditorDev/assets/mover/{mano,palanca,perilla}.png"""
import os
from PIL import Image
AQUI = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "EditorDev", "assets", "mover"); os.makedirs(AQUI, exist_ok=True)
P = {".": None, "k": (74, 51, 70), "a": (255, 232, 214), "b": (250, 208, 182), "c": (226, 168, 146), "d": (196, 128, 118), "u": (255, 246, 240), "p": (255, 156, 190), "q": (224, 104, 152), "r": (176, 68, 124), "w": (255, 252, 248)}
MANO = """
......kk............
.....kuak...........
.....kaabk..........
.....kaabk..........
.....kaabk..........
.....kaabk..........
.....kaabkkk........
.....kaabkaakkk.....
.....kaabkaabkaakk..
.kkk.kaabkaabkaabkk.
kuaakkaaabaabkaabkak
kaaabkaaaabbaabbkaak
.kaabaaaaaaaaaaaaabk
..kaaaaaaaaaaaaaaabk
..kbaaaaaaaaaaaaaabk
...kbaaaaaaaaaaaaack
....kbaaaaaaaaaaabck
.....kbbaaaaaaabbck.
......kcbbbbbbbcck..
.......kddccccddk...
.......kqppppppqk...
.......kqpwppppqk...
.......krqqqqqqrk...
........kkkkkkkk....
"""
def pinta(t, n):
    F = t.strip("\n").split("\n"); W = max(map(len, F)); im = Image.new("RGBA", (W, len(F)))
    for y, f in enumerate(F):
        for x, c in enumerate(f):
            if P.get(c): im.putpixel((x, y), P[c] + (255,))
    im.save(os.path.join(AQUI, n), optimize=True)
def disco(n, r, tonos, borde, brillo=None, flechas=None):
    L = r * 2 + 3; im = Image.new("RGBA", (L, L)); c = r + 1
    for y in range(L):
        for x in range(L):
            dx, dy = x - c, y - c; d = (dx * dx + dy * dy) ** 0.5
            if d > r + 0.35: continue
            if d > r - 0.75: im.putpixel((x, y), borde); continue
            l = (-dx * 0.5 - dy * 0.85) / r + ((x + y) % 2) * 0.09; k = 0 if l > 0.5 else 1 if l > 0.0 else 2 if l > -0.5 else 3
            if d > r - 1.8: k = 0 if dy < -r * 0.2 else 3
            im.putpixel((x, y), tonos[k])
    for x, y, t in brillo or []: im.putpixel((c + x, c + y), t)
    if flechas:
        for s in range(4):
            for i in range(3):
                for q in range(-i, i + 1):
                    a, b = q, -(r - 4) + i
                    for _ in range(s): a, b = -b, a
                    im.putpixel((c + a, c + b), flechas if i < 2 else flechas[:3] + (150,))
    im.save(os.path.join(AQUI, n), optimize=True)
pinta(MANO, "mano.png")
w, h, g = (255, 252, 248), (150, 50, 104, 255), (176, 68, 124, 255)
disco("palanca.png", 25, [(255, 252, 248, 96), (255, 246, 244, 78), (236, 214, 226, 78), (120, 86, 112, 100)], (74, 51, 70, 210), None, (255, 252, 248, 235))
CORAZON = [(-2, -1, h), (-1, -1, h), (1, -1, h), (2, -1, h), (-2, 0, h), (-1, 0, g), (0, 0, g), (1, 0, g), (2, 0, h), (-1, 1, h), (0, 1, g), (1, 1, h), (0, 2, h)]
disco("perilla.png", 11, [(255, 214, 228, 255), (255, 172, 200, 255), (240, 130, 172, 255), (202, 92, 142, 255)], (74, 51, 70, 255), [(-5, -6, w + (255,)), (-4, -6, w + (255,)), (-6, -5, w + (255,)), (-5, -5, w + (255,)), (-3, -7, w + (220,)), (-7, -3, w + (190,))] + CORAZON)

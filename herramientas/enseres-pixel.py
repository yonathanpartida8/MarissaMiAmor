#!/usr/bin/env python3
"""(Fase 135) LO QUE LA GENTE TRAE EN LA MANO, CUADRITO POR CUADRITO: azadón, escoba, canasta, ramo, celular, café, bolsa del mandado…
Mismo modo que armas-pixel.py (dibujo arriba, grosor abajo): EditorDev/assets/mundo/px/enseres.png y enseres.json.
mano = el cuadrito que agarran. Hacia la derecha es hacia adelante. También van los avisos que salen sobre la cabeza.
Uso: python3 herramientas/enseres-pixel.py [vista.png]"""
import importlib.util, json, math, os, sys
from PIL import Image
AQ = os.path.dirname(os.path.abspath(__file__)); e_ = importlib.util.spec_from_file_location('armas', os.path.join(AQ, 'armas-pixel.py')); sys.dont_write_bytecode = True; A_ = importlib.util.module_from_spec(e_); e_.loader.exec_module(A_)
Hoja, P, hex3, ruido = A_.Hoja, A_.P, A_.hex3, A_.ruido; R = A_.R
P.update({'h': '#24452a', 'H': '#3f7a38', 'j': '#7fb84e', 'J': '#c3df7c', 'p': '#8c2f5f', 'q': '#d9648f', 'Q': '#f7b3c6', 'u': '#22385c', 'U': '#3a6a9c', 'l': '#8cc3dc', 'L': '#d8f0f2', 'O': '#d9772c', 'M': '#6d4a86', 'N': '#a988c4'})

def palo(h, x, y0, y1, g=2, cols='edc', veta=True):
    """Un mango de madera de 3 de ancho, con su luz, su sombra y sus vetas."""
    for y in range(y0, y1):
        for i, c in enumerate(cols):
            if veta and ruido(x + i, y // 3, 4) > .86: c = {'e': 'd', 'd': 'c', 'c': 'b', 'f': 'e'}.get(c, c)
            h.pon(x + i, y, c, g)

def azadon():
    h = Hoja(18, 58); palo(h, 3, 4, 57)
    h.txt(1, 1, ["..344443......", ".34455544.....", "K3455665544...", ".233.K3455654.", "..K....K234554", ".........K2344", "...........K23"], lambda c: 1 if c == 'K' else 5 if c in '56' else 4)
    for y in (22, 23): [h.pon(x, y, 'b', 2) for x in (3, 4, 5)]
    h.contorno(); return {'cuerpo': h}, dict(mano=[4, 42])

def escoba():
    h = Hoja(17, 60); palo(h, 7, 1, 40)
    for y in range(39, 58):
        a = min(6, 2 + (y - 39) // 2)
        for x in range(8 - a, 9 + a):
            v = ruido(x, 0, 7) * .6 + ruido(x, y // 4, 3) * .4; h.pon(x, y, 'x' if v < .3 or x == 8 + a else 'y' if v < .68 else 'z', max(2, 6 - abs(x - 8)))
    for y, c in ((41, 'R'), (42, 'r'), (46, 'R'), (47, 'r')):
        for x in range(8 - min(6, 2 + (y - 39) // 2), 9 + min(6, 2 + (y - 39) // 2)): h.pon(x, y, c, 6)
    for x in range(2, 15): # puntas disparejas
        for y in range(55 + int(ruido(x, 1, 9) * 4), 58): h.p.pop((x, y), None); h.g.pop((x, y), None)
    h.contorno(); return {'cuerpo': h}, dict(mano=[8, 22])

def tejido(h, x0, x1, y0, y1, g=8, cerrar=0):
    """Mimbre: tiras que pasan por arriba y por abajo."""
    for y in range(y0, y1):
        m = (y - y0) * cerrar
        for x in range(round(x0 + m), round(x1 - m)):
            a = ((x // 2) + (y // 2)) % 2; c = ('f' if y % 2 == 0 else 'e') if a else ('d' if x % 2 else 'c'); f = (x - x0) / (x1 - x0)
            if f > .8: c = {'f': 'e', 'e': 'd', 'd': 'c', 'c': 'b'}[c]
            h.pon(x, y, c, g)

def asa(h, cx, y0, rx, ry, c='d', c2='b', g=2):
    for i in range(0, 181, 3):
        a = math.radians(i); x, y = round(cx + rx * math.cos(a)), round(y0 - ry * math.sin(a)); h.pon(x, y, c if i > 70 else c2, g); h.pon(x, y + 1, c2, g)

def canasta(que='verdura'):
    h = Hoja(25, 24); asa(h, 12, 14, 9, 11)
    if que == 'verdura':
        for x, y, s in ((4, 10, ['.jJ.', 'jHjJ', 'HhHj', '.hH.']), (8, 9, ['.SS.', 'SRRS', 'RRRr', '.rr.']), (12, 9, ['.JJ.', 'jjJj', 'HjjH', '.HH.']), (16, 10, ['.fg.', 'ffgf', 'effe', '.ee.'])): h.txt(x, y, s, 5)
        for x, y in ((6, 8), (7, 7), (8, 8), (15, 8), (16, 7)): h.pon(x, y, 'H', 3)
    tejido(h, 2, 23, 13, 21, 10, .32)
    for x in range(1, 24): h.pon(x, 13, 'g' if x % 3 else 'f', 11); h.pon(x, 14, 'd' if x % 2 else 'c', 11)
    h.contorno(); return {'cuerpo': h}, dict(mano=[12, 3])

def hongos():
    h = canasta('')[0]['cuerpo']
    for x, y in ((5, 9), (11, 8), (16, 9)): h.txt(x, y, ['.SS.', 'SwRS', 'RRRr', '.wv.'], 5)
    tejido(h, 2, 23, 14, 20, 10, .32); h.contorno(); return {'cuerpo': h}, dict(mano=[12, 3])

def ramo():
    h = Hoja(19, 26)
    for i, (x, y) in enumerate(((9, 12), (7, 11), (11, 11), (6, 9), (12, 9))):
        for k in range(8): h.pon(round(9 + (x - 9) * (1 - k / 8)), y + k, 'H' if k % 2 else 'h', 2)
    F = (('p', 'q', 'Q'), ('O', 'y', 'z'), ('M', 'N', 'L'), ('r', 'R', 'S'))
    for i, (x, y) in enumerate(((2, 5), (6, 2), (11, 1), (14, 5), (8, 6), (4, 9), (12, 9))):
        a, b, c = F[i % 4]; h.txt(x - 1, y - 1, [f'.{b}{c}.', f'{b}{c}{c}{b}', f'{a}{b}{c}{b}', f'.{a}{b}.'], 5); h.pon(x + 1, y, 'z' if b != 'y' else 'x', 6)
    for x, y in ((1, 9), (17, 8), (9, 11), (3, 3), (16, 3)): h.pon(x, y, 'j', 2); h.pon(x, y + 1, 'H', 2)
    h.txt(5, 14, ["wwwwwwwww", "wvwwwwwvv", ".wvwwwvv.", ".wwvwvvb.", "..QqqqpQ.", "..qpQqpq.", "...wwvv..", "...wvwv..", "....wv..."], 5)
    h.contorno(); return {'cuerpo': h}, dict(mano=[9, 19])

def celular():
    h = Hoja(8, 13).txt(1, 1, ["322221", "3uuuu1", "3uULU1", "3uUUl1", "3UUlL1", "3uUUU1", "3LLlU1", "3uUuu1", "3uuuu1", "322421"], 2); h.contorno()
    return {'cuerpo': h}, dict(mano=[3, 9])

def cafe():
    h = Hoja(11, 14).txt(1, 1, [".ccccccc.", "wwwwwwwvv", ".wwwwwvv.", ".wwwwwvv.", ".edededc.", ".dedRdcb.", ".edRRRdc.", ".dedRdcb.", ".wwwwvvv.", "..wwwvv..", "..wwwvv.."], 6); h.contorno()
    return {'cuerpo': h}, dict(mano=[5, 7])

def bolsa():
    """La bolsa del mandado, de cuadritos."""
    h = Hoja(25, 32); asa(h, 12, 11, 5, 9, 'R', 'r', 2)
    for x, y, c, n in ((7, 9, 'H', 5), (8, 7, 'j', 4), (9, 8, 'H', 4), (6, 8, 'j', 3)): [h.pon(x, y + k, c if k else 'J', 3) for k in range(n)]
    h.txt(13, 8, ['.ee.', 'effe', 'efge', 'deed'], 4); h.txt(16, 9, ['ff', 'fe', 'ed'], 4)
    for y in range(11, 30):
        a = 10 if y < 27 else 9
        for x in range(12 - a, 13 + a):
            t, v = (x + 1) % 6, (y + 1) % 6; c = 'w' if t in (0, 1) and v in (0, 1) else 'S' if t in (0, 1) or v in (0, 1) else 'R'
            if t == 3 and v == 3: c = 'U'
            if x > 12 + a - 3: c = {'w': 'v', 'S': 'R', 'R': 'r', 'U': 'u'}[c]
            h.pon(x, y, c, 7 if 12 <= y < 28 else 5)
    for x in range(2, 23): h.pon(x, 11, 'u', 8); h.pon(x, 12, 'U' if x < 19 else 'u', 8)
    h.contorno(); return {'cuerpo': h}, dict(mano=[12, 2])

def cubeta():
    h = Hoja(19, 23); asa(h, 9, 10, 7, 8, '5', '3', 1)
    for y in range(10, 21):
        m = (y - 10) * .2
        for x in range(round(2 + m), round(17 - m)):
            f = (x - 2 - m) / (15 - 2 * m); c = 'l' if f < .14 else 'L' if f < .24 else 'U' if f < .78 else 'u'
            if y in (13, 18): c = {'l': 'U', 'L': 'l', 'U': 'u', 'u': 'u'}[c]
            h.pon(x, y, c, 10)
    for x in range(1, 18): h.pon(x, 10, 'L' if x < 11 else 'l', 11)
    for x, y, c in ((5, 9, 'Q'), (6, 9, 'w'), (7, 8, 'Q'), (8, 9, 'q'), (11, 9, 'f'), (12, 8, 'g'), (13, 9, 'e')): h.pon(x, y, c, 4)
    h.contorno(); return {'cuerpo': h}, dict(mano=[9, 2])

def lena():
    h = Hoja(36, 17)
    for y, x0, x1, s in ((10, 2, 31, 1), (6, 4, 34, 2), (2, 7, 30, 3), (13, 6, 33, 4)):
        for x in range(x0, x1):
            for k, c in enumerate('dcb'):
                if ruido(x // 2, k, s) > .72: c = {'d': 'e', 'c': 'b', 'b': 'a'}[c]
                h.pon(x, y + k, c, 5)
        for k, c in enumerate(('g', 'f', 'e')): h.pon(x1 - 1, y + k, c, 5); h.pon(x1 - 2, y + k, 'e' if k != 1 else 'd', 5)
        h.pon(x0 + 9 + s, y - 1, 'c', 2); h.pon(x0 + 10 + s, y - 2, 'H', 2)
    for x in (12, 25):
        for y in range(1, 17): h.pon(x, y, 'f' if y % 2 else 'e', 7)
    h.contorno(); return {'cuerpo': h}, dict(mano=[18, 9])

def cana():
    """La caña de pescar, con su carrete, su hilo y su corcho."""
    h = Hoja(64, 40)
    for i in range(56):
        x, y = 2 + i, round(34 - i * .56); g = 3 if i < 12 else 2 if i < 34 else 1; c = ('b' if i % 2 else 'c') if i < 12 else 'e' if i < 34 else 'f'; h.pon(x, y, c, g)
        if i < 34: h.pon(x, y + 1, 'a' if i < 12 else 'c', g)
        if i in (16, 27, 38, 48): h.pon(x, y + 2 if i < 34 else y + 1, '5', 1)
    h.txt(11, 31, [".454.", "45654", "35K53", ".232."], 4); h.contorno()
    for y in range(4, 33): h.pon(58, y, 'L' if y % 2 else 'l', 1)
    h.txt(57, 31, [".K.", "KSK", "KRK", "KwK", ".K."], 2); return {'cuerpo': h}, dict(mano=[7, 31])

def periodico():
    h = Hoja(23, 20).txt(1, 1, [
        "wwwwwwwwwwvwwwwwwwwww", "w222w2w22wvw22222222v", "w2w2w2w2wwvwwwwwwwwwv", "wwwwwwwwwwvw33w333w3v", "w222222w2wvwwwwwwwwwv", "wwwwwwwwwwvw3333w33wv", "w4444w333wvwwwwwwwwwv", "w4334wwwwwvw33w3333wv",
        "w4UU4w333wvwwwwwwwwwv", "w4jj4wwwwwvw444444w3v", "w4444w3w3wvw4SS4U4wwv", "wwwwwwwwwwvw4jjjj4w3v", "w33w3333wwvw444444wwv", "wwwwwwwwwwvwwwwwwwwwv", "w3333w33wwvw333w333wv", "wwwwwwwwwwvwwwwwwwwwv", "vvvvvvvvvvavvvvvvvvvv"], 2); h.contorno(); return {'cuerpo': h}, dict(mano=[11, 16])

def baston():
    h = Hoja(11, 46); palo(h, 3, 4, 42, 2, 'dcb'); h.txt(2, 1, [".dccb..", "dccbbb.", "dcb.cbb", ".....cb", ".....cb"], 2)
    for y in (42, 43, 44): [h.pon(x, y, 'm' if x < 5 else 'n', 2) for x in (3, 4, 5)]
    for y in (14, 27): [h.pon(x, y, 'y', 2) for x in (3, 4, 5)]
    h.contorno(); return {'cuerpo': h}, dict(mano=[6, 2])

def linterna():
    h = Hoja(18, 9).txt(1, 1, [".........3454..", "1121121234565z.", "2323232345655zz", "1212121234545z.", "1111111123334z.", ".........2222.."], 4); h.contorno(); return {'cuerpo': h}, dict(mano=[5, 4])

def camara():
    h = Hoja(15, 12).txt(1, 1, ["...2332...2..", "1222222221321", "3443444455R43", "1112344321221", "112344U4321o1", "11234UlU321o1", "112344U4321o1", "1111233211111", ".11111111111."], 4); h.contorno(); return {'cuerpo': h}, dict(mano=[6, 7])

def binoculares():
    h = Hoja(16, 11).txt(1, 1, ["..2332..2332..", ".222222222222.", ".1o212332o211.", "1o3321213321o1", "1o3321K13321o1", "1o3321.13321o1", "1l44l1.1l44l1.", ".1111...1111.."], 4); h.contorno(); return {'cuerpo': h}, dict(mano=[7, 5])

def red():
    h = Hoja(30, 26)
    for x in range(1, 29):
        for y in range(3, 24):
            f = abs(x - 14.5) / 14; fondo = 23 - (f * f * 9) - ruido(x // 3, 1, 5) * 2
            if y < 3 + f * 3 or y > fondo: continue
            if (x + y) % 5 == 0 or (x - y) % 5 == 0: h.pon(x, y, 'l' if y < 12 else 'U', 3)
            elif ruido(x, y, 8) > .9: h.pon(x, y, 'u', 2)
    for x in range(1, 29): h.pon(x, 3 + round(abs(x - 14.5) / 14 * 3), 'g' if x % 2 else 'f', 4)
    for x in (4, 10, 17, 24): h.txt(x, 2 + round(abs(x - 14.5) / 14 * 3), ["SS", "RR"], 5)
    return {'cuerpo': h}, dict(mano=[14, 4])

def elote():
    h = Hoja(9, 23).txt(1, 1, ["..wz..", ".zyzz.", ".wzyz.", "zyzwzy", "zzSzyz", "wzyzzy", "zyzwzy", "zzyzzx", ".ywzy.", ".zyzy.", "HjzyjH", "HjJjjH", ".HjjH.", "..HH..", "..ee..", "..ed..", "..ed..", "..dc..", "..ed..", "..dc.."], 4); h.contorno(); return {'cuerpo': h}, dict(mano=[4, 18])

def libro():
    h = Hoja(16, 14).txt(1, 1, [".UUUUUUUUUUUu.", "UUzzzzzzzzUUuw", "UUzUUUUUUzUUuv", "UUzUzzzzUzUUuw", "UUzUUzzUUzUUuv", "UUzUzzzzUzUUuw", "UUzUUUUUUzUUuv", "UUzzzzzzzzUUuw", "uUUUUUUUUUUUuv", ".wvwvwvwvwvwv.", ".uuuuuuuuuuuu."], 4); h.contorno(); return {'cuerpo': h}, dict(mano=[7, 9])

def taco():
    h = Hoja(14, 9).txt(1, 1, ["...jSJwjS...", "..jcSbjcwcj.", ".gfggfggfgf.", "gffgfffgffef", "fgffgfffeffe", ".eeffeefeee."], 3); h.contorno(); return {'cuerpo': h}, dict(mano=[6, 6])

def avisos():
    """Lo que sale sobre la cabeza: se dio cuenta, está marcando, y el botiquín."""
    G = lambda L: Hoja(len(L[0]) + 2, len(L) + 2).txt(1, 1, L, 1).contorno()
    return {'alerta': G(["RSSS", "RSSS", "RSSS", "RSSS", "rRSR", "rRSR", ".RS.", "....", "RSSR", "rRRr"]),
            'marca': G(["...3333...", "..344443..", ".34K22K43.", ".34K22K43.", "..2KKKK2..", "..3l44l3..", ".33444433.", ".34444443.", ".23333332."]),
            'cura': G(["...RR...", "...SR...", ".SSSSRR.", ".SSSSRR.", "...SR...", "...Rr..."])}, dict(mano=[0, 0])

def junta(vista=None):
    A = {k: globals()[k]() for k in 'azadon escoba canasta hongos ramo celular cafe bolsa cubeta lena cana periodico baston linterna camara binoculares red elote libro taco avisos'.split()}; L = []; W = 160; x = y = al = 0; J = {}
    for k, (pz, info) in sorted(A.items(), key=lambda q: -max(h.h for h in q[1][0].values())):
        J[k] = {**info, 'p': {}}
        for n, h in pz.items():
            if x + h.w > W: x = 0; y += al + 1; al = 0
            J[k]['p'][n] = [x, y, h.w, h.h]; L.append((h, x, y)); x += h.w + 1; al = max(al, h.h)
    H = y + al + 1; im = Image.new('RGBA', (W, H * 2), (0, 0, 0, 0))
    for h, a, b in L:
        for (u, v), c in h.p.items(): im.putpixel((a + u, b + v), (*hex3(P[c]), 255)); g = min(12, h.g[u, v]) * 20; im.putpixel((a + u, H + b + v), (g, g, g, 255))
    J['_'] = {'h': H}; im.save(os.path.join(R, 'enseres.png'), optimize=True); json.dump(J, open(os.path.join(R, 'enseres.json'), 'w'), separators=(',', ':'))
    print(im.size, os.path.getsize(os.path.join(R, 'enseres.png')), 'bytes')
    if vista: v = im.crop((0, 0, W, H)).resize((W * 10, H * 10), 0); f = Image.new('RGB', v.size, (116, 158, 104)); f.paste(v, (0, 0), v); f.save(vista)
if __name__ == '__main__': junta(sys.argv[1] if len(sys.argv) > 1 else None)

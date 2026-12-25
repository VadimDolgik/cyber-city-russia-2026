# -*- coding: utf-8 -*-
"""Генератор пиксель-арт иконок PWA (без внешних зависимостей: только stdlib + zlib).

Рисует эмблему 32x32 (боец ВДВ в синей беретке с красной звездой, кибер-визором
и оливковым воротником на тёмном фоне с неоновой рамкой) и масштабирует
методом ближайшего соседа в PNG: favicon-32, apple-touch-icon (180), icon-192, icon-512.
Запуск:  python tools/make_icons.py
"""
import os
import struct
import zlib

GRID = 32

# Палитра (совпадает с духом палитры игры)
BG_TOP = (12, 22, 40)
BG_BOT = (4, 7, 13)
PAL = {
    'D': (7, 11, 19),      # тёмный контур
    'n': (16, 30, 52),     # рамка
    'C': (37, 230, 255),   # голубой неон
    'c': (16, 110, 140),   # неон тёмный
    'B': (47, 111, 208),   # синяя беретка
    'b': (27, 64, 138),    # беретка тень
    'H': (104, 164, 255),  # блик беретки
    'R': (255, 46, 63),    # красная звезда
    'r': (150, 22, 36),    # звезда тень
    's': (219, 166, 126),  # кожа
    'k': (168, 114, 78),   # кожа тень
    'd': (104, 66, 44),    # кожа глубокая тень
    'O': (96, 114, 62),    # олива
    'o': (58, 70, 38),     # олива тень
    'W': (240, 248, 255),  # белый
}


def make_grid():
    g = [['.'] * GRID for _ in range(GRID)]

    def put(x, y, ch):
        if 0 <= x < GRID and 0 <= y < GRID:
            g[y][x] = ch

    def rect(x0, y0, w, h, ch):
        for y in range(y0, y0 + h):
            for x in range(x0, x0 + w):
                put(x, y, ch)

    def ellipse(cx, cy, rx, ry, ch, cond=None):
        for y in range(GRID):
            for x in range(GRID):
                dx = (x - cx) / rx
                dy = (y - cy) / ry
                if dx * dx + dy * dy <= 1.0 and (cond is None or cond(x, y)):
                    put(x, y, ch)

    # рамка
    for i in range(2, 30):
        put(i, 2, 'n'); put(i, 29, 'n'); put(2, i, 'n'); put(29, i, 'n')
    for (x, y) in [(2, 2), (3, 2), (2, 3), (29, 2), (28, 2), (29, 3),
                   (2, 29), (3, 29), (2, 28), (29, 29), (28, 29), (29, 28)]:
        put(x, y, 'C')

    # ---- беретка (слегка завалена вправо) ----
    ellipse(16.6, 10.3, 9.3, 5.9, 'D')                 # контур
    ellipse(23.2, 11.6, 3.7, 3.9, 'D')                 # правый «блин» беретки
    ellipse(16.4, 10.2, 8.4, 5.0, 'B')
    ellipse(23.0, 11.5, 3.0, 3.2, 'B')
    ellipse(13.8, 7.7, 4.6, 2.1, 'H', cond=lambda x, y: y <= 8)   # блик сверху слева
    # околыш (тёмно-синяя лента)
    for x in range(10, 25):
        put(x, 14, 'b')
    for x in range(11, 24):
        put(x, 13, 'b')
    put(9, 13, 'D'); put(9, 14, 'D'); put(10, 15, 'D'); put(25, 14, 'D'); put(24, 15, 'D')

    # ---- красная звезда ----
    star = [(16, 7), (15, 8), (16, 8), (17, 8), (14, 9), (15, 9), (16, 9), (17, 9), (18, 9),
            (15, 10), (16, 10), (17, 10), (16, 11)]
    for (x, y) in star:
        put(x, y, 'R')
    put(15, 9, 'W')   # блик на звезде
    put(17, 10, 'r'); put(16, 11, 'r'); put(18, 9, 'r')

    # ---- лицо ----
    rect(12, 15, 10, 8, 'D')
    rect(13, 15, 8, 7, 's')
    rect(12, 16, 1, 6, 's'); rect(21, 16, 1, 6, 's')
    put(11, 17, 'D'); put(11, 18, 'k'); put(11, 19, 'D')
    put(22, 17, 'D'); put(22, 18, 'k'); put(22, 19, 'D')
    # тени
    put(20, 19, 'k'); put(20, 20, 'k'); put(21, 20, 'k')
    put(14, 21, 'k'); put(15, 21, 'k'); put(16, 21, 'k'); put(17, 21, 'k'); put(18, 21, 'k'); put(19, 21, 'k')
    # бровь и обычный (левый) глаз
    put(13, 16, 'k'); put(14, 16, 'k'); put(15, 16, 'k')
    put(13, 17, 'D'); put(13, 18, 'k')
    # кибер-визор вместо правого глаза
    for x in range(16, 22):
        put(x, 16, 'D')
        put(x, 17, 'C')
        put(x, 18, 'D')
    put(18, 17, 'W'); put(19, 17, 'W'); put(21, 17, 'c'); put(16, 17, 'c')
    # имплант-линия по щеке
    put(19, 18, 'c'); put(19, 19, 'C'); put(19, 20, 'c')
    # нос и рот
    put(16, 19, 'k'); put(17, 19, 'k'); put(16, 20, 'k')
    put(14, 20, 'd'); put(15, 20, 'd'); put(17, 20, 'd'); put(18, 20, 'd')
    # шея
    put(14, 23, 'D'); put(15, 23, 'k'); put(16, 23, 'k'); put(17, 23, 'k'); put(18, 23, 'k'); put(19, 23, 'D')

    # ---- оливковый воротник / плечи ----
    rows = [(24, 11, 21), (25, 8, 24), (26, 6, 26), (27, 5, 27), (28, 5, 27)]
    for (y, x0, x1) in rows:
        for x in range(x0, x1 + 1):
            put(x, y, 'O')
        put(x0, y, 'D'); put(x1, y, 'D')
    for x in range(11, 22):
        put(x, 24, 'D')
    for x in range(6, 27):
        put(x, 28, 'o'); put(x, 29, 'D')
    put(5, 28, 'o'); put(27, 28, 'o')
    # тёмная V-образная вставка с неоновой нитью
    for y in range(24, 29):
        w = 1 + (y - 24) // 2
        for x in range(16 - w, 16 + w):
            put(x, y, 'D')
    put(16, 24, 'C'); put(16, 25, 'C'); put(17, 25, 'c'); put(16, 26, 'c'); put(17, 26, 'C')
    put(15, 25, 'C'); put(18, 25, 'C'); put(14, 26, 'c'); put(19, 26, 'c'); put(15, 27, 'C'); put(18, 27, 'C')
    # блики на плечах
    put(8, 25, 'k'); put(9, 25, 'o'); put(10, 25, 'o'); put(22, 25, 'k'); put(23, 25, 'o'); put(24, 25, 'o')
    return g


def render(grid, size):
    scale = size / float(GRID)
    out = []
    for y in range(size):
        sy = int(y / scale)
        row = []
        for x in range(size):
            sx = int(x / scale)
            ch = grid[sy][sx]
            if ch == '.':
                t = y / float(max(1, size - 1))
                r = int(round(BG_TOP[0] + (BG_BOT[0] - BG_TOP[0]) * t))
                g = int(round(BG_TOP[1] + (BG_BOT[1] - BG_TOP[1]) * t))
                b = int(round(BG_TOP[2] + (BG_BOT[2] - BG_TOP[2]) * t))
                # лёгкая пиксельная сетка фона (каждый 8-й пиксель сетки чуть светлее)
                if (sx % 8 == 0) or (sy % 8 == 0):
                    r = min(255, r + 5); g = min(255, g + 8); b = min(255, b + 12)
                row.append((r, g, b, 255))
            else:
                r, g, b = PAL[ch]
                row.append((r, g, b, 255))
        out.append(row)
    return out


def make_png(pixels, path):
    h = len(pixels)
    w = len(pixels[0])
    raw = bytearray()
    for y in range(h):
        raw.append(0)  # filter type 0
        for (r, g, b, a) in pixels[y]:
            raw += bytes((r, g, b, a))

    def chunk(tag, data):
        c = struct.pack('>I', len(data)) + tag + data
        c += struct.pack('>I', zlib.crc32(tag + data) & 0xFFFFFFFF)
        return c

    png = b'\x89PNG\r\n\x1a\n'
    png += chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 6, 0, 0, 0))
    png += chunk(b'IDAT', zlib.compress(bytes(raw), 9))
    png += chunk(b'IEND', b'')
    with open(path, 'wb') as f:
        f.write(png)
    return len(png)


def main():
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    out_dir = os.path.join(root, 'icons')
    os.makedirs(out_dir, exist_ok=True)
    grid = make_grid()
    # контроль ширины строк
    for y, row in enumerate(grid):
        assert len(row) == GRID, (y, len(row))
    targets = [
        (32, 'favicon-32.png'),
        (180, 'apple-touch-icon.png'),
        (192, 'icon-192.png'),
        (512, 'icon-512.png'),
    ]
    for size, name in targets:
        px = render(grid, size)
        n = make_png(px, os.path.join(out_dir, name))
        print('%-22s %4dx%-4d %6d bytes' % (name, size, size, n))
    # отладочный ASCII-предпросмотр
    if '--ascii' in os.sys.argv:
        for row in grid:
            print(''.join(row))


if __name__ == '__main__':
    main()

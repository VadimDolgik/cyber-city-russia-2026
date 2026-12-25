# -*- coding: utf-8 -*-
"""Генерирует _shot.html в корне проекта: копия index.html, где js/main.js заменён на tests/shot.js.

Нужно для скриншотов сцен в headless-браузере (см. tools/shot.ps1):
  python tools/make_shot.py
  powershell -ExecutionPolicy Bypass -File tools/shot.ps1 -Query "scene=play" -Out tests/shots/play.png
"""
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
old = '<script src="js/main.js"></script>'
assert src.count(old) == 1, 'в index.html должен быть ровно один <script src="js/main.js">'
out = src.replace(old, '<script src="tests/shot.js"></script>')
out = out.replace('<title>', '<title>[SHOT] ', 1)
path = os.path.join(ROOT, '_shot.html')
with open(path, 'w', encoding='utf-8') as f:
    f.write(out)
print('written', path, len(out), 'chars')

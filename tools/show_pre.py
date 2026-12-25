# -*- coding: utf-8 -*-
"""Извлекает текст <pre id="..."> из HTML-дампа headless-браузера.
Использование: python tools/show_pre.py tests/_measure.html measure
"""
import html
import re
import sys

path = sys.argv[1] if len(sys.argv) > 1 else 'tests/_out.html'
pid = sys.argv[2] if len(sys.argv) > 2 else 'out'
raw = open(path, encoding='utf-8', errors='replace').read()
m = re.search(r'<pre id="' + re.escape(pid) + r'"[^>]*>(.*?)</pre>', raw, re.S)
t = re.search(r'<title>(.*?)</title>', raw, re.S)
if t:
    print('TITLE:', t.group(1))
if not m:
    print('NO <pre id="%s"> in %s (len %d)' % (pid, path, len(raw)))
    sys.exit(1)
sys.stdout.reconfigure(encoding='utf-8')
print(html.unescape(m.group(1)))

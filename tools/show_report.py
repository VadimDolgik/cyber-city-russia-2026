# -*- coding: utf-8 -*-
"""Извлекает содержимое <pre id="out"> из tests/_out.html и печатает отчёт."""
import html
import re
import sys

raw = open('tests/_out.html', encoding='utf-8', errors='replace').read()
m = re.search(r'<pre id="out">(.*?)</pre>', raw, re.S)
if not m:
    print('NO <pre id="out"> in dump; dump length', len(raw))
    print(raw[:2000])
    sys.exit(1)
text = html.unescape(m.group(1))
title = re.search(r'<title>(.*?)</title>', raw, re.S)
print('TITLE:', title.group(1) if title else '?')
if '--all' in sys.argv:
    print(text)
else:
    lines = text.split('\n')
    fails = [l for l in lines if l.startswith('FAIL') or 'EXCEPTION' in l or 'ERROR' in l or 'FATAL' in l]
    for l in lines:
        if l.startswith('==') or l.startswith('FAIL') or 'EXCEPTION' in l or 'ERROR' in l or 'FATAL' in l or l.startswith('FAILURES') or l.startswith('Пройдено'):
            print(l)
    print('total lines:', len(lines), 'fails:', len(fails))
    if not fails:
        # показать хвост для контроля
        print('\n'.join(lines[-6:]))

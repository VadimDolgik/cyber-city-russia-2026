# -*- coding: utf-8 -*-
"""Проверка PWA и запуска без сервера через Chrome DevTools Protocol (только stdlib).

Что проверяет:
  1) service worker регистрируется и активируется;
  2) в кэше cc-russia-2026-v1 лежат ВСЕ файлы игры;
  3) при отключённой сети (Network.emulateNetworkConditions offline) страница
     открывается из кэша, игра стартует и работает (район запускается, кадры идут);
  4) файл index.html открывается напрямую по file:// и игра тоже стартует.

Запуск (нужен запущенный локальный сервер и установленный Chrome):
  python tools/cdp_offline.py [http://127.0.0.1:8080]
"""
import base64
import json
import os
import shutil
import socket
import struct
import subprocess
import sys
import tempfile
import time
import urllib.request

BASE = (sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8080').rstrip('/')
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 9333
CHROMES = [
    r'C:\Program Files (x86)\Google\Chrome\Application\chrome.exe',
    r'C:\Program Files\Google\Chrome\Application\chrome.exe',
    r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',
]
ASSETS = [
    '', 'index.html', 'manifest.webmanifest', 'css/style.css',
    'js/config.js', 'js/audio.js', 'js/px.js', 'js/sprites-hero.js', 'js/sprites-grunts.js',
    'js/sprites-bosses.js', 'js/sprites-props.js', 'js/backdrop.js', 'js/game.js',
    'js/combat.js', 'js/render.js', 'js/main.js', 'icons/favicon-32.png',
    'icons/apple-touch-icon.png', 'icons/icon-192.png', 'icons/icon-512.png',
]


def http_json(url):
    op = urllib.request.build_opener(urllib.request.ProxyHandler({}))
    with op.open(url, timeout=5) as r:
        return json.loads(r.read().decode('utf-8'))


class WS:
    """Минимальный websocket-клиент (текстовые кадры, маскирование, ping/pong)."""

    def __init__(self, url):
        rest = url[len('ws://'):]
        hostport, path = rest.split('/', 1)
        host, port = hostport.split(':')
        self.sock = socket.create_connection((host, int(port)), timeout=40)
        key = base64.b64encode(os.urandom(16)).decode()
        req = ('GET /%s HTTP/1.1\r\nHost: %s\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n'
               'Sec-WebSocket-Key: %s\r\nSec-WebSocket-Version: 13\r\n\r\n' % (path, hostport, key))
        self.sock.sendall(req.encode())
        buf = b''
        while b'\r\n\r\n' not in buf:
            chunk = self.sock.recv(4096)
            if not chunk:
                raise RuntimeError('websocket: соединение закрыто при handshake')
            buf += chunk
        head, self.buf = buf.split(b'\r\n\r\n', 1)
        if b' 101 ' not in head.split(b'\r\n')[0]:
            raise RuntimeError('websocket: handshake не удался: ' + head.decode('utf-8', 'replace'))

    def send(self, text):
        data = text.encode('utf-8')
        mask = os.urandom(4)
        hdr = bytes([0x81])
        n = len(data)
        if n < 126:
            hdr += bytes([0x80 | n])
        elif n < 65536:
            hdr += bytes([0x80 | 126]) + struct.pack('>H', n)
        else:
            hdr += bytes([0x80 | 127]) + struct.pack('>Q', n)
        self.sock.sendall(hdr + mask + bytes(b ^ mask[i % 4] for i, b in enumerate(data)))

    def _read(self, n):
        while len(self.buf) < n:
            chunk = self.sock.recv(65536)
            if not chunk:
                raise EOFError('websocket закрыт')
            self.buf += chunk
        out, self.buf = self.buf[:n], self.buf[n:]
        return out

    def recv(self):
        parts = []
        while True:
            h = self._read(2)
            fin, op = h[0] & 0x80, h[0] & 0x0f
            ln, masked = h[1] & 0x7f, h[1] & 0x80
            if ln == 126:
                ln = struct.unpack('>H', self._read(2))[0]
            elif ln == 127:
                ln = struct.unpack('>Q', self._read(8))[0]
            mask = self._read(4) if masked else None
            data = self._read(ln)
            if mask:
                data = bytes(b ^ mask[i % 4] for i, b in enumerate(data))
            if op == 9:      # ping -> pong (клиентские кадры маскируются)
                m = os.urandom(4)
                self.sock.sendall(bytes([0x8a, 0x80 | (len(data) & 0x7f)]) + m + bytes(b ^ m[i % 4] for i, b in enumerate(data)))
                continue
            if op == 8:
                raise EOFError('websocket закрыт сервером')
            parts.append(data)
            if fin:
                return b''.join(parts).decode('utf-8', 'replace')


class CDP:
    def __init__(self, ws):
        self.ws = ws
        self.i = 0

    def call(self, method, params=None):
        self.i += 1
        mid = self.i
        self.ws.send(json.dumps({'id': mid, 'method': method, 'params': params or {}}))
        while True:
            msg = json.loads(self.ws.recv())
            if msg.get('id') == mid:
                if 'error' in msg:
                    raise RuntimeError('%s: %s' % (method, json.dumps(msg['error'], ensure_ascii=False)))
                return msg.get('result', {})

    def eval(self, expr, await_promise=False):
        r = self.call('Runtime.evaluate', {'expression': expr, 'awaitPromise': await_promise, 'returnByValue': True})
        if 'exceptionDetails' in r:
            raise RuntimeError('JS exception: ' + json.dumps(r['exceptionDetails'], ensure_ascii=False)[:700])
        return r.get('result', {}).get('value')

    def wait_js(self, expr, timeout=25, interval=0.25, what=''):
        end = time.time() + timeout
        last = None
        while time.time() < end:
            try:
                v = self.eval(expr)
                if v:
                    return v
                last = v
            except Exception as e:      # во время навигации контекст может быть разрушен
                last = repr(e)
            time.sleep(interval)
        raise RuntimeError('таймаут ожидания %s: %s (последнее: %r)' % (what or 'условия', expr, last))


def main():
    chrome = next((p for p in CHROMES if os.path.exists(p)), None)
    if not chrome:
        print('SKIP: Chrome/Edge не найден')
        return 0
    prof = os.path.join(tempfile.gettempdir(), 'cc_prof_pwa')
    shutil.rmtree(prof, ignore_errors=True)
    args = [chrome, '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
            '--remote-debugging-port=%d' % PORT, '--remote-allow-origins=*',
            '--user-data-dir=' + prof, '--window-size=1300,800', 'about:blank']
    proc = subprocess.Popen(args, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    fails = []
    try:
        target = None
        for _ in range(60):
            try:
                tabs = http_json('http://127.0.0.1:%d/json/list' % PORT)
                target = next((t for t in tabs if t.get('type') == 'page'), None)
                if target:
                    break
            except Exception:
                pass
            time.sleep(0.25)
        if not target:
            raise RuntimeError('CDP не ответил на 127.0.0.1:%d' % PORT)
        cdp = CDP(WS(target['webSocketDebuggerUrl']))
        cdp.call('Page.enable')
        cdp.call('Runtime.enable')
        cdp.call('Network.enable')

        # ---------- 1. Онлайн: загрузка, SW, кэш ----------
        cdp.call('Page.navigate', {'url': BASE + '/index.html'})
        cdp.wait_js('location.pathname.endsWith("/index.html") && document.readyState === "complete" && window.CC && CC.G && CC.G.state === "title"',
                    what='онлайн-загрузки index.html')
        print('ONLINE: index.html загружен, состояние:', cdp.eval('CC.G.state'))
        scope = cdp.eval('navigator.serviceWorker.ready.then(function (r) { return r.active ? r.scope : ""; })', await_promise=True)
        print('SW active scope:', scope)
        ctrl = cdp.wait_js('navigator.serviceWorker.controller ? navigator.serviceWorker.controller.scriptURL : ""',
                           timeout=10, what='контроллера SW')
        print('SW controller:', ctrl)
        info = cdp.eval('''(async () => {
          const keys = await caches.keys();
          const name = keys.find(k => k.startsWith('cc-russia-2026'));
          const cache = name ? await caches.open(name) : null;
          const out = { keys, name, ok: [], bad: [] };
          const assets = %s;
          const base = new URL('./', location.href).href;
          for (const a of assets) {
            const r = cache ? await cache.match(new URL(a, base).href) : null;
            (r && r.ok ? out.ok : out.bad).push(a || './');
          }
          const mf = cache ? await cache.match(new URL('manifest.webmanifest', base).href) : null;
          out.manifest = mf ? await mf.json() : null;
          return JSON.stringify(out);
        })()''' % json.dumps(ASSETS), await_promise=True)
        info = json.loads(info)
        print('CACHES:', info['keys'], '| asset cached: %d/%d' % (len(info['ok']), len(ASSETS)),
              '| bad:', info['bad'])
        if info['bad']:
            fails.append('в кэше нет ассетов: %r' % info['bad'])
        if not info['name']:
            fails.append('кэш cc-russia-2026 не создан')
        mf = info.get('manifest') or {}
        if mf.get('short_name') != 'CYBER CITY 26' or mf.get('display') != 'fullscreen':
            fails.append('манифест из кэша не совпал: %r' % (mf.get('short_name'),))
        else:
            print('MANIFEST:', mf['name'], '|', mf['display'], '|', mf['orientation'], '| icons:', len(mf.get('icons', [])))

        # ---------- 2. Офлайн: перезагрузка из кэша и старт игры ----------
        cdp.call('Network.emulateNetworkConditions', {'offline': True, 'latency': 0, 'downloadThroughput': -1, 'uploadThroughput': -1})
        cdp.call('Network.setCacheDisabled', {'cacheDisabled': True})   # мимо HTTP-кэша, только SW
        cdp.call('Page.reload', {'ignoreCache': True})
        cdp.wait_js('document.readyState === "complete" && window.CC && CC.G && CC.G.state === "title"', what='офлайн-перезагрузки')
        off = json.loads(cdp.eval('''(async () => {
          const out = { ctrl: !!(navigator.serviceWorker && navigator.serviceWorker.controller),
                        scripts: document.scripts.length,
                        sheets: document.styleSheets.length,
                        errs: (window.CC && CC.Main && CC.Main.errors) ? CC.Main.errors.slice(0, 5) : ['нет CC.Main.errors'] };
          CC.Game.startNew(); CC.Game.dismissBriefing();
          out.state0 = CC.G.state;
          const t0 = performance.now();
          await new Promise(r => setTimeout(r, 1200));
          const G = CC.G, p = G.player;
          out.state = G.state; out.level = G.level && G.level.id; out.x = Math.round(p.x); out.hp = Math.round(p.hp);
          out.frames = G._frameCount || 0; out.t = Math.round((performance.now() - t0));
          return JSON.stringify(out);
        })()''', await_promise=True))
        print('OFFLINE reload:', json.dumps(off, ensure_ascii=False))
        if not off.get('ctrl'):
            fails.append('офлайн: страница не под контролем SW')
        if off.get('state') != 'playing' or off.get('level') != 'courtyards':
            fails.append('офлайн: игра не запустилась (state=%r level=%r)' % (off.get('state'), off.get('level')))
        if off.get('errs'):
            fails.append('офлайн: ошибки игры: %r' % (off.get('errs'),))
        if off.get('sheets', 0) < 1 or off.get('scripts', 0) < 12:
            fails.append('офлайн: не все ресурсы загрузились (scripts=%r sheets=%r)' % (off.get('scripts'), off.get('sheets')))
        # офлайн-кадр: снег/враги/рендер без исключений
        frames = json.loads(cdp.eval('''(async () => { const G = CC.G; const x0 = G.player.x; await new Promise(r => setTimeout(r, 500)); return JSON.stringify({ ok: window.CC && CC.Main.errors.length === 0, moved: G.player.x !== x0, errs: CC.Main.errors.slice(0, 3) }); })()''', await_promise=True))
        print('OFFLINE loop:', json.dumps(frames, ensure_ascii=False))
        if not frames.get('ok'):
            fails.append('офлайн: ошибки в цикле: %r' % (frames.get('errs'),))

        # ---------- 3. file:// (без сервера и SW) ----------
        cdp.call('Network.emulateNetworkConditions', {'offline': False, 'latency': 0, 'downloadThroughput': -1, 'uploadThroughput': -1})
        cdp.call('Network.setCacheDisabled', {'cacheDisabled': False})
        file_url = 'file:///' + os.path.join(ROOT, 'index.html').replace('\\', '/')
        cdp.call('Page.navigate', {'url': file_url})
        cdp.wait_js('location.protocol === "file:" && document.readyState === "complete" && window.CC && CC.G && CC.G.state === "title"', what='загрузки file://')
        loc = json.loads(cdp.eval('''(async () => {
          const out = { proto: location.protocol, titleShown: !document.getElementById('title-screen').classList.contains('hidden'),
                        scripts: document.scripts.length, sw: 'serviceWorker' in navigator && !!navigator.serviceWorker.controller,
                        errs: CC.Main.errors.slice(0, 5) };
          CC.Game.startNew(); CC.Game.dismissBriefing();
          await new Promise(r => setTimeout(r, 700));
          out.state = CC.G.state; out.level = CC.G.level && CC.G.level.id; out.hp = Math.round(CC.G.player.hp);
          CC.Game.pause();
          out.paused = CC.G.state; out.pauseShown = !document.getElementById('pause-screen').classList.contains('hidden');
          out.errs = CC.Main.errors.slice(0, 5);
          return JSON.stringify(out);
        })()''', await_promise=True))
        print('FILE://', json.dumps(loc, ensure_ascii=False))
        if loc.get('proto') != 'file:' or loc.get('state') != 'playing' or loc.get('paused') != 'paused' or not loc.get('titleShown'):
            fails.append('file://: игра не работает как ожидалось')
        if loc.get('errs'):
            fails.append('file://: ошибки игры: %r' % (loc.get('errs'),))
    except Exception as e:
        fails.append('исключение: %r' % (e,))
    finally:
        try:
            proc.terminate()
            proc.wait(timeout=8)
        except Exception:
            try:
                proc.kill()
            except Exception:
                pass
        time.sleep(0.4)
        shutil.rmtree(prof, ignore_errors=True)

    if fails:
        print('\nPWA CHECK: FAIL')
        for f in fails:
            print('  -', f)
        return 1
    print('\nPWA CHECK: ALL PASS')
    return 0


if __name__ == '__main__':
    sys.exit(main())

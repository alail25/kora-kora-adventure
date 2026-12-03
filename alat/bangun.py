# Membangun index.html: satu berkas berisi game, three.js r128, dan mesin dunia Rust sebagai WebAssembly.
# Pakai: npm install && python3 alat/bangun.py  (perlu: rustup target add wasm32-unknown-unknown)
import base64, pathlib, subprocess, sys
akar = pathlib.Path(__file__).resolve().parent.parent  # akar repo
# 1. mesin dunia Rust -> WebAssembly
rust = akar / 'rust' / 'medan'
if '--tanpa-cargo' not in sys.argv:
    subprocess.run(['cargo', 'build', '--release', '--target', 'wasm32-unknown-unknown', '--quiet'], cwd=rust, check=True)
wasm = (rust / 'target' / 'wasm32-unknown-unknown' / 'release' / 'medan.wasm').read_bytes()
# 2. satu berkas HTML: three.js dan WebAssembly disisipkan
src = (akar / 'src' / 'kora-kora.html').read_text()
lib = (akar / 'node_modules' / 'three' / 'build' / 'three.min.js').read_text()  # dari npm install (three 0.128.0)
tag = '<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>'
tanda = "var MEDAN_WASM = '';/*MEDAN_WASM*/"
assert src.count(tag) == 1 and '</script' not in lib and src.count(tanda) == 1
src = src.replace(tanda, "var MEDAN_WASM = '" + base64.b64encode(wasm).decode() + "';")
cut = src.index('<div id="app">')
head, body = src[:cut], src[cut:].replace(tag, '<script>\n' + lib + '\n</script>')
doc = ('<!doctype html>\n<html lang="id">\n<head>\n<meta charset="utf-8">\n'
 '<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">\n'
 '<style>[hidden]{display:none!important}:root{padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px);box-sizing:border-box}</style>\n'
 + head + '</head>\n<body>\n' + body + '</body>\n</html>\n')
(akar / 'index.html').write_text(doc)
print('index.html', len(doc)//1024, 'KB, WebAssembly', len(wasm)//1024, 'KB')

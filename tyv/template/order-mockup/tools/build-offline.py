#!/usr/bin/env python3
"""Tạo bản HTML độc lập bằng Python 3, không cần cài thêm gói."""
import base64
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TYPES = {'.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.ttf':'font/ttf'}

def encode(path):
    return base64.b64encode(path.read_bytes()).decode('ascii')

def stylesheet(match):
    path = ROOT / match[1]
    def replace_font(m):
        f = (path.parent / m[1]).resolve()
        return 'url("data:%s;base64,%s")' % (TYPES[f.suffix], encode(f))
    css = re.sub(r'url\("([^"]+)"\)',replace_font,path.read_text(encoding='utf8'))
    return '<style>\n' + css + '\n</style>'

def bundle():
    # Mỗi hình chỉ giải mã một lần kể cả khi mở lại menu hoặc đổi ngôn ngữ.
    images = {f.relative_to(ROOT).as_posix(): [TYPES[f.suffix], encode(f)]
              for f in sorted((ROOT/'assets').rglob('*')) if f.suffix in ('.png','.jpg','.svg')}
    loader = """'use strict';
const asset = (() => {
    const files = %s;
    const loaded = new Map();
    return path => {
        if (loaded.has(path)) return loaded.get(path);
        if (!(path in files)) throw new Error('Thiếu ảnh ' + path);
        const [type, base64] = files[path];
        const raw = atob(base64);
        const bytes = new Uint8Array(raw.length);
        for (let i=0; i<raw.length; i++) bytes[i] = raw.charCodeAt(i);
        const url = URL.createObjectURL(new Blob([bytes], {type}));
        loaded.set(path, url);
        delete files[path];
        return url;
    };
})();
""" % json.dumps(images,separators=(',',':'))
    html = (ROOT/'index.html').read_text(encoding='utf8')
    html = re.sub(r'(\.(?:css|js))\?v=[\w.-]+(?=")', r'\1', html)
    html = re.sub(r'<link rel="stylesheet" href="([^"]+)">',stylesheet,html)
    script = r'<script src="([^"]+)" defer></script>'
    scripts = [loader if name=='scripts/assets.js' else (ROOT/name).read_text(encoding='utf8')
               for name in re.findall(script,html)]
    html = re.sub(script, '',html)
    policy = """<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src blob: data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; font-src data:; connect-src 'none'; base-uri 'none'; form-action 'none'">"""
    html = html.replace('<title>',policy+'\n    <title>',1)
    license_text = "\n".join(p.read_text(encoding="utf8") for p in sorted((ROOT/"assets/fonts").glob("*OFL.txt")))
    html = html.replace('</head>', '<!--\n'+license_text.replace('--','- -')+'\n-->\n</head>')
    for js in scripts:
        assert '</script' not in js.lower()
    html = html.replace('</body>', '\n'.join('<script>\n'+js+'\n</script>' for js in scripts)+'\n</body>')
    assert '<script src=' not in html and 'href="styles/' not in html and '../assets/' not in html
    path = ROOT / 'Order-QR-Offline.html'
    path.write_text(html,encoding='utf8')
    print(path.name, path.stat().st_size, 'bytes,', len(images), 'ảnh')

if __name__ == '__main__':
    bundle()

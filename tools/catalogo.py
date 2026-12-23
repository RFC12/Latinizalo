#!/usr/bin/env python3
"""Rehace parches/indice.json con las huellas. Sube la revision si algo cambio. Uso: python3 tools/catalogo.py"""
import hashlib, json, pathlib
R = pathlib.Path(__file__).parent.parent / 'parches'
h = lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
f = R / 'indice.json'; old = json.loads(f.read_text('utf8')) if f.exists() else {'revision': 0, 'parches': []}
L = []
for p in sorted(R.glob('*.json')):
    if p.name in ('indice.json', 'ajustes.json', 'mods.json', 'rogue.json'): continue
    d = json.loads(p.read_text('utf8')); assert d['id'] == p.stem
    L.append((d.get('orden', 99), {'id': d['id'], 'nombre': d['nombre'], 'version': d['version'], 'novedad': d.get('novedad', ''), 'sha256': h(p), 'emblema': h(R / 'emblemas' / (p.stem + '.svg'))}))
L = [x for _, x in sorted(L, key=lambda t: (t[0], t[1]['id']))]
aj = h(R / 'ajustes.json'); mo = h(R / 'mods.json')
if L != old['parches'] or aj != old.get('ajustes') or mo != old.get('mods'):
    for x in L:
        a = next((y for y in old['parches'] if y['id'] == x['id']), None)
        if a and a['sha256'] != x['sha256'] and a['version'] == x['version']: raise SystemExit(f"{x['id']}: cambio sin subir su version")
    f.write_text(json.dumps({'revision': old['revision'] + 1, 'ajustes': aj, 'parches': L, 'mods': mo}, ensure_ascii=False, indent=1) + '\n', 'utf8')
print(json.loads(f.read_text('utf8'))['revision'], len(L))

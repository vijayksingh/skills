#!/usr/bin/env python3
"""Put a new icon next to the approved ones, frame for frame, so it is judged against the bar, not alone.

usage: python3 compare.py <workdir> <new icon> [approved icons…] [--frames 0,18,32,44,60] [--out compare.png]

Each icon's sheet (<workdir>/<name>-sheet.png, from sheet.sh) holds 25 fps frames from the moment the pointer
arrives, 10 a row. This takes the same frame numbers from every sheet (rest/hover, press, click, held, unselect by
default) into one grid: one row per icon, the new one on top, and a 24 px column so the rest pose is judged at
real size too.
"""
import sys
from PIL import Image

args = [a for a in sys.argv[1:] if not a.startswith('--')]
opts = dict(a.lstrip('-').split('=', 1) if '=' in a else (a.lstrip('-'), '') for a in sys.argv[1:] if a.startswith('--'))
work, names = args[0], args[1:] or []
if len(names) < 2:
    names += ['folder', 'play', 'copy', 'Sound']
frames = [int(f) for f in opts.get('frames', '0,18,32,44,60').split(',')]
CELL = 120
rows = []
for n in names:
    sheet = Image.open(f'{work}/{n}-sheet.png')
    cols, total = 10, (sheet.width // CELL) * (sheet.height // CELL)
    cells = []
    for f in frames:
        f = min(f, total - 1)
        x, y = (f % cols) * CELL, (f // cols) * CELL
        cells.append(sheet.crop((x, y, x + CELL, y + CELL)))
    small = cells[0].resize((24, 24), Image.LANCZOS).resize((CELL // 2, CELL // 2), Image.NEAREST)
    rows.append((cells, small))
W = CELL * len(frames) + CELL // 2 + 20
out = Image.new('RGB', (W, CELL * len(rows)), (228, 229, 233))
for i, (cells, small) in enumerate(rows):
    out.paste(small, (10, CELL * i + CELL // 4))
    for j, c in enumerate(cells):
        out.paste(c, (CELL // 2 + 20 + CELL * j, CELL * i))
dest = opts.get('out', f'{work}/compare.png')
out.save(dest)
print(dest)

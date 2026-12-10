"""TRI-097 authored Three Ice Teeth (Snow C); atlas snow-c source retained, no recovered pixels."""
from pathlib import Path
import base64
import json
import random
import sys
from PIL import Image, ImageDraw, ImageFilter

TERRAIN_ID = 'snow-ice-teeth'
OPTION_ID = 'snow-c'
DISPLAY_NAME = 'Three Ice Teeth'
SEED = 9702

BIT_REV = bytes(int(f'{b:08b}'[::-1], 2) for b in range(256))


def noisy_layer(base_rgb, noise_bytes):
    r0, g0, b0 = base_rgb
    lut = [
        bytes((
            max(0, min(255, r0 + (i % 11) - 5)),
            max(0, min(255, g0 + (i % 11) - 5)),
            max(0, min(255, b0 + (i % 11) - 5)),
        ))
        for i in range(256)
    ]
    return Image.frombytes('RGB', (1024, 768), b''.join(lut[b] for b in noise_bytes))


root = Path(__file__).resolve().parents[1]
atlas = json.loads((root / 'docs/design/world-map-atlas/geometry.json').read_text(encoding='utf-8'))
plan = next(o for w in atlas['worlds'] for o in w['options'] if o.get('id') == OPTION_ID)

out = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else root / 'assets/custom' / TERRAIN_ID
out.mkdir(parents=True, exist_ok=True)

mask = Image.new('1', (1024, 768), 1)
md = ImageDraw.Draw(mask)
for a, b in plan['edges']:
    md.line([tuple(plan['points'][a]), tuple(plan['points'][b])], fill=0, width=144)
for x, y in plan['points']:
    md.ellipse((x - 88, y - 88, x + 88, y + 88), fill=0)
md.rectangle((0, 0, 1023, 31), fill=1)

mpx = mask.load()
solid_l = mask.convert('L')
interior_3 = solid_l.filter(ImageFilter.MinFilter(7))
interior_7 = solid_l.filter(ImageFilter.MinFilter(15))
i3px = interior_3.load()
i7px = interior_7.load()

rng = random.Random(SEED)
noise_solid = rng.randbytes(1024 * 768)
noise_pass = rng.randbytes(1024 * 768)

solid_layer = Image.composite(
    noisy_layer((56, 86, 108), noise_solid),
    noisy_layer((84, 120, 144), noise_solid),
    interior_7,
)
solid_layer = Image.composite(
    solid_layer,
    noisy_layer((134, 174, 194), noise_solid),
    interior_3,
)
passable_layer = noisy_layer((206, 226, 235), noise_pass)

pd = ImageDraw.Draw(passable_layer)
for _ in range(280):
    x = rng.randrange(20, 960)
    y = rng.randrange(40, 748)
    length = rng.randrange(18, 44)
    dy = rng.randrange(-2, 3)
    if not mpx[x, y] and not mpx[min(x + length, 1023), max(32, min(y + dy, 767))]:
        pd.line((x, y, x + length, y + dy), fill=(193, 216, 226), width=2)

for x, y in plan['points']:
    pd.ellipse((x - 65, y - 65, x + 65, y + 65), outline=(172, 200, 214), width=2)
    pd.line((x - 38, y, x + 38, y), fill=(182, 210, 222), width=2)

sd = ImageDraw.Draw(solid_layer)
for y in range(46, 736, 32):
    for x in range((y // 32 % 2) * 28 + 12, 972, 56):
        w = rng.randrange(30, 46)
        h = rng.randrange(16, 24)
        skew = rng.randrange(6, 14)
        pts = [(x + skew, y), (x + w, y + rng.randrange(-2, 3)), (x + w - skew, y + h), (x, y + h)]
        cx_mid = (pts[0][0] + pts[2][0]) // 2
        cy_mid = (pts[0][1] + pts[2][1]) // 2
        if all(0 <= px_ < 1024 and 32 <= py_ < 768 and i3px[px_, py_] for px_, py_ in [*pts, (cx_mid, cy_mid)]):
            sd.polygon(pts, fill=rng.choice([(68, 102, 126), (76, 112, 136), (62, 94, 118)]), outline=(98, 138, 162))
            sd.line((pts[0][0] + 2, pts[0][1] + 2, pts[1][0] - 3, pts[1][1] + 2), fill=(144, 184, 204), width=2)
            if rng.random() < 0.35:
                sd.line((pts[0][0] + 3, pts[0][1] + 5, cx_mid, cy_mid, pts[2][0] - 2, pts[2][1] - 2), fill=(30, 52, 72), width=2)

# Crevasses start and step strictly inside deep solid interior (i7px), plus solid-mask compositing below.
for _ in range(42):
    cx = rng.randrange(40, 980)
    cy = rng.randrange(50, 720)
    if not i7px[cx, cy]:
        continue
    pts = [(cx, cy)]
    for _step in range(4):
        nx = cx + rng.randrange(-26, 28)
        ny = cy + rng.randrange(-14, 18)
        if not (10 <= nx < 1014 and 40 <= ny < 758):
            break
        if all(i7px[round(cx + (nx - cx) * t), round(cy + (ny - cy) * t)] for t in (0.25, 0.5, 0.75, 1.0)):
            pts.append((nx, ny))
            cx, cy = nx, ny
        else:
            break
    if len(pts) >= 3:
        sd.line(pts, fill=(28, 48, 68), width=3)
        sd.line([(px_ + 1, py_ - 1) for px_, py_ in pts], fill=(122, 162, 184), width=1)

im = Image.composite(solid_layer, passable_layer, mask)
ImageDraw.Draw(im).rectangle((0, 0, 1023, 31), fill=(30, 48, 64))

im.save(out / 'terrain.png')
solid_l.save(out / 'collision.png')
bits = mask.tobytes().translate(BIT_REV)

geometry = {
    'id': TERRAIN_ID,
    'width': 1024,
    'height': 768,
    'source': f'docs/design/world-map-atlas/geometry.json#{OPTION_ID}',
    'selectedOption': OPTION_ID,
    'points': plan['points'],
    'edges': plan['edges'],
    'corridorWidth': plan.get('corridorWidth', 144),
    'nodePadRadius': plan.get('nodePadRadius', 88),
    'collisionContract': 'Selected corridor union, 32px HUD solid; center movement plus 17px static visual envelope.',
}
(out / 'geometry.json').write_text(json.dumps(geometry, indent=2) + '\n', encoding='utf-8')

metadata = {
    'id': TERRAIN_ID,
    'name': DISPLAY_NAME,
    'width': 1024,
    'height': 768,
    'image': f'assets/custom/{TERRAIN_ID}/terrain.png',
    'mask': base64.b64encode(bits).decode(),
    'provenance': f'TRI-097 custom authored selected {OPTION_ID} three ice teeth, deterministic seed {SEED}; no recovered pixels.',
}
(out / 'terrain.js').write_text(
    "'use strict';\nwindow.TriumphTerrains=Object.freeze({...window.TriumphTerrains,'"
    + TERRAIN_ID
    + "':"
    + json.dumps(metadata, separators=(',', ':'))
    + '});\n',
    encoding='utf-8',
)
print(f'Built {TERRAIN_ID} terrain and collision.')

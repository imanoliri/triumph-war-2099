"""TRI-101 authored Landing Strip Pincer (Mercenary Frontier C); atlas mercenary-frontier-c source retained, no recovered pixels."""
from pathlib import Path
import base64
import json
import random
import sys
from PIL import Image, ImageDraw, ImageFilter

TERRAIN_ID = 'mercenary-landing-pincer'
OPTION_ID = 'mercenary-frontier-c'
DISPLAY_NAME = 'Landing Strip Pincer'
SEED = 10108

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
    noisy_layer((78, 44, 34), noise_solid),
    noisy_layer((108, 58, 42), noise_solid),
    interior_7,
)
solid_layer = Image.composite(
    solid_layer,
    noisy_layer((148, 90, 62), noise_solid),
    interior_3,
)
passable_layer = noisy_layer((190, 160, 120), noise_pass)

pd = ImageDraw.Draw(passable_layer)
for _ in range(260):
    x = rng.randrange(20, 960)
    y = rng.randrange(40, 748)
    length = rng.randrange(18, 42)
    dy = rng.randrange(-3, 4)
    if not mpx[x, y] and not mpx[min(x + length, 1023), max(32, min(y + dy, 767))]:
        pd.line((x, y, x + length, y + dy), fill=rng.choice([(176, 146, 108), (200, 172, 132)]), width=2)

# Subtle runway centerline dashes along the central airstrip [1 -> 4] if strictly passable
for sx in range(420, 840, 48):
    if not mpx[sx, 390] and not mpx[sx + 24, 390]:
        pd.line((sx, 390, sx + 24, 390), fill=(208, 180, 140), width=3)

for x, y in plan['points']:
    pd.ellipse((x - 65, y - 65, x + 65, y + 65), outline=(206, 178, 138), width=2)
    pd.line((x - 38, y, x + 38, y), fill=(166, 138, 102), width=2)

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
            sd.polygon(pts, fill=rng.choice([(88, 50, 38), (98, 56, 42), (72, 40, 30)]), outline=(118, 68, 50))
            sd.line((pts[0][0] + 2, pts[0][1] + 2, pts[1][0] - 3, pts[1][1] + 2), fill=(134, 80, 56), width=2)

for _ in range(40):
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
        sd.line(pts, fill=(48, 26, 20), width=3)
        sd.line([(px_ + 1, py_ - 1) for px_, py_ in pts], fill=(124, 72, 50), width=1)

im = Image.composite(solid_layer, passable_layer, mask)
ImageDraw.Draw(im).rectangle((0, 0, 1023, 31), fill=(42, 26, 20))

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
    'provenance': f'TRI-101 custom authored selected {OPTION_ID} landing strip pincer, deterministic seed {SEED}; no recovered pixels.',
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

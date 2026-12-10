"""TRI-097 authored Split Fissure Bridges (Volcanic B); atlas volcanic-b source retained, no recovered pixels."""
from pathlib import Path
import base64
import json
import random
import sys
from PIL import Image, ImageDraw, ImageFilter

TERRAIN_ID = 'volcanic-fissure-bridges'
OPTION_ID = 'volcanic-b'
DISPLAY_NAME = 'Split Fissure Bridges'
SEED = 9703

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
interior_2 = solid_l.filter(ImageFilter.MinFilter(5))
interior_4 = solid_l.filter(ImageFilter.MinFilter(9))
interior_7 = solid_l.filter(ImageFilter.MinFilter(15))
i4px = interior_4.load()

rng = random.Random(SEED)
noise_solid = rng.randbytes(1024 * 768)
noise_pass = rng.randbytes(1024 * 768)

solid_layer = Image.composite(
    noisy_layer((44, 28, 34), noise_solid),
    noisy_layer((68, 34, 38), noise_solid),
    interior_7,
)
solid_layer = Image.composite(
    solid_layer,
    noisy_layer((214, 88, 32), noise_solid),
    interior_4,
)
solid_layer = Image.composite(
    solid_layer,
    noisy_layer((86, 40, 34), noise_solid),
    interior_2,
)
passable_layer = noisy_layer((164, 118, 96), noise_pass)

pd = ImageDraw.Draw(passable_layer)
for _ in range(220):
    x = rng.randrange(20, 980)
    y = rng.randrange(40, 750)
    dx = rng.randrange(14, 34)
    dy = rng.randrange(-8, 9)
    if not mpx[x, y] and not mpx[min(x + dx, 1023), max(32, min(y + dy, 767))]:
        pd.line((x, y, x + dx, y + dy), fill=(146, 102, 82), width=2)

for x, y in plan['points']:
    pd.ellipse((x - 65, y - 65, x + 65, y + 65), outline=(190, 146, 124), width=2)
    pd.line((x - 38, y, x + 38, y), fill=(142, 100, 82), width=2)

sd = ImageDraw.Draw(solid_layer)
for y in range(46, 738, 26):
    for x in range((y // 26 % 2) * 24 + 8, 976, 48):
        x2 = x + 40
        y2 = y + 18
        if i4px[x, y] and i4px[x2, y] and i4px[x, y2] and i4px[x2, y2] and i4px[x + 20, y + 9]:
            sd.rectangle((x, y, x2, y2), fill=(54, 34, 42), outline=(30, 18, 24), width=2)
            if rng.random() < 0.28:
                sd.line((x + 4, y + 2, x + 18, y + 12, x + 32, y + 16), fill=(216, 86, 30), width=3)
                sd.line((x + 6, y + 3, x + 18, y + 12, x + 30, y + 15), fill=(246, 150, 50), width=1)

im = Image.composite(solid_layer, passable_layer, mask)
ImageDraw.Draw(im).rectangle((0, 0, 1023, 31), fill=(26, 16, 20))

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
    'provenance': f'TRI-097 custom authored selected {OPTION_ID} split fissure bridges, deterministic seed {SEED}; no recovered pixels.',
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

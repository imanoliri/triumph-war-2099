"""TRI-097 authored Three Clearings (Jungle C); atlas jungle-c source retained, no recovered pixels."""
from pathlib import Path
import base64
import json
import random
import sys
from PIL import Image, ImageDraw, ImageFilter

TERRAIN_ID = 'jungle-three-clearings'
OPTION_ID = 'jungle-c'
DISPLAY_NAME = 'Three Clearings'
SEED = 9706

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
interior_12 = solid_l.filter(ImageFilter.MinFilter(25))
i3px = interior_3.load()
i12px = interior_12.load()

rng = random.Random(SEED)
noise_solid = rng.randbytes(1024 * 768)
noise_pass = rng.randbytes(1024 * 768)

solid_layer = Image.composite(
    noisy_layer((28, 52, 42), noise_solid),
    noisy_layer((48, 82, 50), noise_solid),
    interior_7,
)
solid_layer = Image.composite(
    solid_layer,
    noisy_layer((20, 42, 32), noise_solid),
    interior_3,
)
passable_layer = noisy_layer((128, 152, 102), noise_pass)

pd = ImageDraw.Draw(passable_layer)
for y in range(56, 740, 48):
    for x in range((y // 48 % 2) * 24 + 20, 960, 48):
        if not mpx[x, y] and not mpx[x + 36, y] and not mpx[x, y + 20] and not mpx[x + 36, y + 20]:
            pd.rectangle((x, y, x + 36, y + 20), outline=(114, 138, 90), width=1)

for x, y in plan['points']:
    pd.ellipse((x - 65, y - 65, x + 65, y + 65), outline=(152, 174, 126), width=2)
    pd.line((x - 38, y, x + 38, y), fill=(108, 132, 86), width=2)

sd = ImageDraw.Draw(solid_layer)
for y in range(46, 738, 26):
    for x in range((y // 26 % 2) * 24 + 8, 976, 48):
        x2 = x + 40
        y2 = y + 18
        if i3px[x, y] and i3px[x2, y] and i3px[x, y2] and i3px[x2, y2] and i3px[x + 20, y + 9]:
            sd.rectangle((x, y, x2, y2), fill=(42, 68, 50), outline=(60, 92, 60), width=2)
            if rng.random() < 0.35:
                sd.line((x + 4, y + 2, x + 16, y + 14, x + 30, y + 16), fill=(76, 110, 58), width=3)

# Canopy clusters clamped to r <= 11 inside 12px interior margin (zero border bleed).
for _ in range(190):
    cx = rng.randrange(20, 1004)
    cy = rng.randrange(46, 748)
    r = rng.randrange(7, 12)
    if i12px[cx, cy]:
        sd.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(22, 44, 34))
        sd.ellipse((cx - r + 2, cy - r + 2, cx + r - 2, cy + r - 2), fill=(36, 68, 44))
        sd.ellipse((cx - r // 2, cy - r // 2, cx + r // 3, cy + r // 3), fill=(52, 90, 54))

im = Image.composite(solid_layer, passable_layer, mask)
ImageDraw.Draw(im).rectangle((0, 0, 1023, 31), fill=(18, 34, 28))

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
    'provenance': f'TRI-097 custom authored selected {OPTION_ID} three clearings, deterministic seed {SEED}; no recovered pixels.',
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

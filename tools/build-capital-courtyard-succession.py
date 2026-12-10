"""TRI-101 authored Courtyard Succession (Capital B); atlas capital-b source retained, no recovered pixels."""
from pathlib import Path
import base64
import json
import random
import sys
from PIL import Image, ImageDraw, ImageFilter

TERRAIN_ID = 'capital-courtyard-succession'
OPTION_ID = 'capital-b'
DISPLAY_NAME = 'Courtyard Succession'
SEED = 10103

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
    noisy_layer((56, 61, 70), noise_solid),
    noisy_layer((82, 88, 98), noise_solid),
    interior_7,
)
solid_layer = Image.composite(
    solid_layer,
    noisy_layer((118, 124, 134), noise_solid),
    interior_3,
)
passable_layer = noisy_layer((196, 188, 168), noise_pass)

pd = ImageDraw.Draw(passable_layer)
for y in range(48, 740, 32):
    for x in range((y // 32 % 2) * 22 + 18, 960, 44):
        x2 = x + 38
        y2 = y + 26
        if not mpx[x, y] and not mpx[x2, y] and not mpx[x, y2] and not mpx[x2, y2]:
            pd.rectangle((x, y, x2, y2), outline=(180, 172, 152), width=1)
            pd.line((x + 2, y + 2, x2 - 2, y + 2), fill=(206, 198, 178), width=1)

for x, y in plan['points']:
    pd.ellipse((x - 65, y - 65, x + 65, y + 65), outline=(212, 204, 184), width=2)
    pd.line((x - 38, y, x + 38, y), fill=(172, 164, 146), width=2)

sd = ImageDraw.Draw(solid_layer)
for y in range(44, 738, 30):
    for x in range((y // 30 % 2) * 28 + 10, 968, 56):
        x2 = x + 46
        y2 = y + 22
        if i3px[x, y] and i3px[x2, y] and i3px[x, y2] and i3px[x2, y2] and i3px[x + 23, y + 11]:
            sd.rectangle((x, y, x2, y2), fill=(64, 70, 80), outline=(88, 94, 104), width=2)
            if i7px[x + 8, y + 6] and i7px[x2 - 8, y2 - 6] and rng.random() < 0.35:
                sd.rectangle((x + 10, y + 6, x2 - 10, y2 - 6), fill=(44, 48, 56), outline=(76, 82, 92), width=1)

im = Image.composite(solid_layer, passable_layer, mask)
ImageDraw.Draw(im).rectangle((0, 0, 1023, 31), fill=(34, 38, 46))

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
    'provenance': f'TRI-101 custom authored selected {OPTION_ID} courtyard succession, deterministic seed {SEED}; no recovered pixels.',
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

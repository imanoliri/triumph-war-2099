"""TRI-101 authored Breakwater Crescent (Maritime B); atlas maritime-b source retained, no recovered pixels."""
from pathlib import Path
import base64
import json
import random
import sys
from PIL import Image, ImageDraw, ImageFilter

TERRAIN_ID = 'maritime-breakwater-crescent'
OPTION_ID = 'maritime-b'
DISPLAY_NAME = 'Breakwater Crescent'
SEED = 10101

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
    noisy_layer((22, 62, 89), noise_solid),
    noisy_layer((42, 88, 112), noise_solid),
    interior_7,
)
solid_layer = Image.composite(
    solid_layer,
    noisy_layer((110, 134, 140), noise_solid),
    interior_3,
)
passable_layer = noisy_layer((156, 176, 170), noise_pass)

pd = ImageDraw.Draw(passable_layer)
for y in range(48, 740, 48):
    for x in range(24, 960, 48):
        if not mpx[x, y] and not mpx[x + 44, y] and not mpx[x, y + 44] and not mpx[x + 44, y + 44]:
            pd.rectangle((x, y, x + 44, y + 44), outline=(140, 160, 154), width=1)
            pd.line((x + 2, y + 2, x + 42, y + 2), fill=(168, 188, 182), width=1)

for x, y in plan['points']:
    pd.ellipse((x - 65, y - 65, x + 65, y + 65), outline=(182, 200, 192), width=2)
    pd.line((x - 38, y, x + 38, y), fill=(136, 156, 150), width=2)

sd = ImageDraw.Draw(solid_layer)
for _ in range(320):
    wx = rng.randrange(20, 960)
    wy = rng.randrange(44, 748)
    wlen = rng.randrange(16, 40)
    if i7px[wx, wy] and i7px[min(wx + wlen, 1023), wy]:
        sd.line((wx, wy, wx + wlen, wy), fill=rng.choice([(34, 80, 108), (48, 98, 126)]), width=2)

for y in range(52, 728, 36):
    for x in range((y // 36 % 2) * 28 + 16, 970, 58):
        x2 = x + 36
        y2 = y + 20
        if i7px[x, y] and i7px[x2, y] and i7px[x, y2] and i7px[x2, y2] and i7px[x + 18, y + 10]:
            if rng.random() < 0.32:
                sd.rectangle((x, y, x2, y2), fill=(32, 74, 98), outline=(56, 104, 128), width=2)
                sd.line((x + 4, y + 3, x2 - 4, y + 3), fill=(72, 122, 144), width=1)

im = Image.composite(solid_layer, passable_layer, mask)
ImageDraw.Draw(im).rectangle((0, 0, 1023, 31), fill=(16, 40, 58))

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
    'provenance': f'TRI-101 custom authored selected {OPTION_ID} breakwater crescent, deterministic seed {SEED}; no recovered pixels.',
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

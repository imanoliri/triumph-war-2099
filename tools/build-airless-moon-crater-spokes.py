"""TRI-102 authored Crater Rim Spokes (Airless Moon A); atlas airless-moon-a source retained, no recovered pixels."""
from pathlib import Path
import base64
import json
import random
import sys
from PIL import Image, ImageDraw, ImageFilter

TERRAIN_ID = 'airless-moon-crater-spokes'
OPTION_ID = 'airless-moon-a'
DISPLAY_NAME = 'Crater Rim Spokes'
SEED = 10203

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
i7px = interior_7.load()
i12px = interior_12.load()

rng = random.Random(SEED)
noise_solid = rng.randbytes(1024 * 768)
noise_pass = rng.randbytes(1024 * 768)

# Deep crater shadow regolith vs lit lunar dust/dome pads
solid_layer = Image.composite(
    noisy_layer((38, 44, 54), noise_solid),
    noisy_layer((64, 72, 86), noise_solid),
    interior_7,
)
solid_layer = Image.composite(
    solid_layer,
    noisy_layer((110, 118, 132), noise_solid),
    interior_3,
)
passable_layer = noisy_layer((182, 188, 194), noise_pass)

pd = ImageDraw.Draw(passable_layer)
for _ in range(280):
    x = rng.randrange(20, 960)
    y = rng.randrange(40, 748)
    length = rng.randrange(18, 42)
    dy = rng.randrange(-2, 3)
    if not mpx[x, y] and not mpx[min(x + length, 1023), max(32, min(y + dy, 767))]:
        pd.line((x, y, x + length, y + dy), fill=rng.choice([(170, 176, 182), (192, 198, 204)]), width=2)

for x, y in plan['points']:
    pd.ellipse((x - 65, y - 65, x + 65, y + 65), outline=(202, 208, 214), width=2)
    pd.line((x - 38, y, x + 38, y), fill=(160, 166, 174), width=2)

sd = ImageDraw.Draw(solid_layer)
for _ in range(75):
    cx = rng.randrange(24, 1000)
    cy = rng.randrange(48, 744)
    r = rng.randrange(8, 13)
    if i12px[cx, cy]:
        sd.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(28, 33, 42), outline=(74, 82, 96), width=1)

for y in range(48, 732, 34):
    for x in range((y // 34 % 2) * 26 + 12, 968, 54):
        x2 = x + 40
        y2 = y + 20
        if i3px[x, y] and i3px[x2, y] and i3px[x, y2] and i3px[x2, y2] and i3px[x + 20, y + 10]:
            if rng.random() < 0.32:
                sd.rectangle((x, y, x2, y2), fill=(48, 55, 68), outline=(76, 84, 98), width=2)
                sd.line((x + 3, y + 3, x2 - 3, y + 3), fill=(90, 98, 114), width=1)

im = Image.composite(solid_layer, passable_layer, mask)
ImageDraw.Draw(im).rectangle((0, 0, 1023, 31), fill=(24, 28, 36))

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
    'provenance': f'TRI-102 custom authored selected {OPTION_ID} crater rim spokes, deterministic seed {SEED}; no recovered pixels.',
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

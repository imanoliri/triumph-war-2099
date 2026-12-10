"""TRI-097 authored Offset Service Ladder (Undercity B); atlas undercity-b source retained, no recovered pixels."""
from pathlib import Path
import base64
import json
import random
import sys
from PIL import Image, ImageDraw, ImageFilter

TERRAIN_ID = 'undercity-service-ladder'
OPTION_ID = 'undercity-b'
DISPLAY_NAME = 'Offset Service Ladder'
SEED = 9707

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
    noisy_layer((40, 44, 52), noise_solid),
    noisy_layer((52, 58, 68), noise_solid),
    interior_7,
)
solid_layer = Image.composite(
    solid_layer,
    noisy_layer((74, 80, 92), noise_solid),
    interior_3,
)
passable_layer = noisy_layer((146, 145, 138), noise_pass)

pd = ImageDraw.Draw(passable_layer)
for y in range(48, 740, 48):
    for x in range(24, 960, 48):
        if not mpx[x, y] and not mpx[x + 44, y] and not mpx[x, y + 44] and not mpx[x + 44, y + 44]:
            pd.rectangle((x, y, x + 44, y + 44), outline=(132, 131, 124), width=1)

for x, y in plan['points']:
    pd.ellipse((x - 65, y - 65, x + 65, y + 65), outline=(170, 168, 158), width=2)
    pd.line((x - 38, y, x + 38, y), fill=(124, 123, 116), width=2)

sd = ImageDraw.Draw(solid_layer)
for y in range(44, 738, 28):
    for x in range((y // 28 % 2) * 26 + 8, 970, 52):
        x2 = x + 44
        y2 = y + 20
        if i3px[x, y] and i3px[x2, y] and i3px[x, y2] and i3px[x2, y2] and i3px[x + 22, y + 10]:
            sd.rectangle((x, y, x2, y2), fill=(48, 53, 63), outline=(66, 73, 86), width=2)
            for rx, ry in [(x + 4, y + 4), (x2 - 4, y + 4), (x + 4, y2 - 4), (x2 - 4, y2 - 4)]:
                sd.point((rx, ry), fill=(98, 106, 122))
                sd.point((rx + 1, ry), fill=(98, 106, 122))

for py in range(72, 740, 120):
    x = 16
    while x < 980:
        if i7px[x, py] and i7px[x, py + 8]:
            sx = x
            while x < 1004 and i7px[x, py] and i7px[x, py + 8]:
                x += 4
            if x - sx >= 48:
                sd.rectangle((sx, py, x - 4, py + 7), fill=(64, 74, 84))
                sd.line((sx, py + 2, x - 4, py + 2), fill=(90, 102, 114), width=2)
                for cx in range(sx + 16, x - 12, 36):
                    sd.rectangle((cx, py - 1, cx + 4, py + 8), fill=(36, 40, 48))
        else:
            x += 8

im = Image.composite(solid_layer, passable_layer, mask)
ImageDraw.Draw(im).rectangle((0, 0, 1023, 31), fill=(24, 27, 33))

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
    'provenance': f'TRI-097 custom authored selected {OPTION_ID} offset service ladder, deterministic seed {SEED}; no recovered pixels.',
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

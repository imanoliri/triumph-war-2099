"""Shared deterministic builder for TRI-103 Orbital Scrapyard Atlas terrains."""
from pathlib import Path
import base64
import json
import random
from PIL import Image, ImageDraw, ImageFilter

WIDTH = 1024
HEIGHT = 768
HUD_HEIGHT = 32
CORRIDOR_WIDTH = 144
NODE_PAD_RADIUS = 88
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
    return Image.frombytes('RGB', (WIDTH, HEIGHT), b''.join(lut[b] for b in noise_bytes))


def build_orbital_atlas_terrain(
    *,
    terrain_id,
    option_id,
    display_name,
    seed,
    provenance_label,
    out_dir=None,
):
    root = Path(__file__).resolve().parents[1]
    atlas = json.loads((root / 'docs/design/world-map-atlas/geometry.json').read_text(encoding='utf-8'))
    plan = next(o for w in atlas['worlds'] for o in w['options'] if o.get('id') == option_id)

    out = Path(out_dir).resolve() if out_dir else root / 'assets/custom' / terrain_id
    out.mkdir(parents=True, exist_ok=True)

    corridor_width = plan.get('corridorWidth', CORRIDOR_WIDTH)
    node_pad_radius = plan.get('nodePadRadius', NODE_PAD_RADIUS)

    mask = Image.new('1', (WIDTH, HEIGHT), 1)
    md = ImageDraw.Draw(mask)
    for a, b in plan['edges']:
        md.line([tuple(plan['points'][a]), tuple(plan['points'][b])], fill=0, width=corridor_width)
    for x, y in plan['points']:
        md.ellipse((x - node_pad_radius, y - node_pad_radius, x + node_pad_radius, y + node_pad_radius), fill=0)
    md.rectangle((0, 0, WIDTH - 1, HUD_HEIGHT - 1), fill=1)

    mpx = mask.load()
    solid_l = mask.convert('L')
    interior_3 = solid_l.filter(ImageFilter.MinFilter(7))
    interior_7 = solid_l.filter(ImageFilter.MinFilter(15))
    i7px = interior_7.load()

    rng = random.Random(seed)
    noise_solid = rng.randbytes(WIDTH * HEIGHT)
    noise_pass = rng.randbytes(WIDTH * HEIGHT)

    # Deep space void/derelict hull solids (#333743 family) vs bright #b9a7a1 hull decks
    solid_layer = Image.composite(
        noisy_layer((24, 28, 39), noise_solid),
        noisy_layer((46, 51, 64), noise_solid),
        interior_7,
    )
    solid_layer = Image.composite(
        solid_layer,
        noisy_layer((84, 91, 108), noise_solid),
        interior_3,
    )
    passable_layer = noisy_layer((185, 167, 161), noise_pass)

    # Riveted metallic hull plating and circular pad decks strictly on passable layer
    pd = ImageDraw.Draw(passable_layer)
    for y in range(44, 736, 28):
        for x in range((y // 28 % 2) * 24 + 16, 964, 48):
            x2 = x + 42
            y2 = y + 22
            if not mpx[x, y] and not mpx[x2, y] and not mpx[x, y2] and not mpx[x2, y2]:
                pd.rectangle((x, y, x2, y2), outline=(163, 146, 140), width=1)
                pd.line((x + 2, y + 2, x2 - 2, y + 2), fill=(197, 180, 174), width=1)
                for rx, ry in ((x + 4, y + 4), (x2 - 4, y + 4), (x + 4, y2 - 4), (x2 - 4, y2 - 4)):
                    pd.point((rx, ry), fill=(150, 134, 128))

    for x, y in plan['points']:
        pd.ellipse((x - 65, y - 65, x + 65, y + 65), outline=(205, 188, 182), width=2)
        pd.ellipse((x - 62, y - 62, x + 62, y + 62), outline=(160, 144, 138), width=1)
        pd.line((x - 38, y, x + 38, y), fill=(152, 136, 130), width=2)

    # Subtle star specks and steel bulkheads inset >=7px from border strictly on solid layer
    sd = ImageDraw.Draw(solid_layer)
    for _ in range(180):
        sx = rng.randrange(12, WIDTH - 12)
        sy = rng.randrange(40, HEIGHT - 12)
        if i7px[sx, sy]:
            star_col = rng.choice([(132, 146, 174), (104, 118, 144), (156, 170, 196)])
            sd.point((sx, sy), fill=star_col)

    for y in range(48, 732, 32):
        for x in range((y // 32 % 2) * 26 + 14, 968, 52):
            x2 = x + 40
            y2 = y + 20
            if (
                i7px[x, y]
                and i7px[x2, y]
                and i7px[x, y2]
                and i7px[x2, y2]
                and i7px[x + 20, y + 10]
            ):
                if rng.random() < 0.48:
                    fill_col = rng.choice([(36, 41, 54), (42, 47, 62), (32, 37, 49)])
                    sd.rectangle((x, y, x2, y2), fill=fill_col, outline=(58, 65, 82), width=2)
                    sd.line((x + 3, y + 3, x2 - 3, y + 3), fill=(74, 82, 102), width=1)
                    if rng.random() < 0.24:
                        sd.line((x + 5, y + 4, x + 19, y + 15, x2 - 6, y2 - 3), fill=(80, 88, 104), width=2)

    # Strict mask compositing guarantees zero solid details bleed onto passable walkways
    im = Image.composite(solid_layer, passable_layer, mask)
    ImageDraw.Draw(im).rectangle((0, 0, WIDTH - 1, HUD_HEIGHT - 1), fill=(18, 22, 31))

    im.save(out / 'terrain.png')
    solid_l.save(out / 'collision.png')

    bits = mask.tobytes().translate(BIT_REV)
    mask_b64 = base64.b64encode(bits).decode()

    geometry = {
        'id': terrain_id,
        'width': WIDTH,
        'height': HEIGHT,
        'source': f'docs/design/world-map-atlas/geometry.json#{option_id}',
        'selectedOption': option_id,
        'points': plan['points'],
        'edges': plan['edges'],
        'corridorWidth': corridor_width,
        'nodePadRadius': node_pad_radius,
        'collisionContract': 'Selected corridor union, 32px HUD solid; center movement plus 17px static visual envelope.',
        'maskBase64': mask_b64,
    }
    (out / 'geometry.json').write_text(json.dumps(geometry, indent=2) + '\n', encoding='utf-8')

    metadata = {
        'id': terrain_id,
        'name': display_name,
        'width': WIDTH,
        'height': HEIGHT,
        'image': f'assets/custom/{terrain_id}/terrain.png',
        'mask': mask_b64,
        'provenance': f'TRI-103 custom authored selected {option_id} {provenance_label}, deterministic seed {seed}; no recovered pixels.',
    }
    (out / 'terrain.js').write_text(
        "'use strict';\nwindow.TriumphTerrains=Object.freeze({...window.TriumphTerrains,'"
        + terrain_id
        + "':"
        + json.dumps(metadata, separators=(',', ':'))
        + '});\n',
        encoding='utf-8',
    )
    print(f'Built {terrain_id} terrain and collision.')

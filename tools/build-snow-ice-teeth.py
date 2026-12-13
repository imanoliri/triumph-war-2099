"""TRI-123 authored Snow M3 Glacier Cryo-Citadel (snow-ice-teeth).

Replaces the legacy 144px tube-and-circle mask with a 3-zone cavern-to-sanctum
boss siege terrain (`arch-cavern-to-sanctum`, schemaVersion 2).
"""
from pathlib import Path
import base64
import json
import random
import sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter

TERRAIN_ID = 'snow-ice-teeth'
DISPLAY_NAME = 'Glacier Cryo-Citadel'
ARCHETYPE_ID = 'arch-cavern-to-sanctum'
LOOP_ID = 'loop-two-stage-boss-siege'
SEED = 12303

BIT_REV = bytes(int(f'{b:08b}'[::-1], 2) for b in range(256))


def noisy_layer_half(base_rgb, noise_bytes, amp=5):
    r0, g0, b0 = base_rgb
    span = amp * 2 + 1
    lut = [
        bytes((
            max(0, min(255, r0 + (i % span) - amp)),
            max(0, min(255, g0 + (i % span) - amp)),
            max(0, min(255, b0 + (i % span) - amp)),
        ))
        for i in range(256)
    ]
    half = Image.frombytes('RGB', (512, 384), b''.join(lut[b] for b in noise_bytes))
    return half.resize((1024, 768), Image.Resampling.NEAREST)


def build(out_dir: Path):
    out_dir.mkdir(parents=True, exist_ok=True)
    rng = random.Random(SEED)

    # 1. Exact 1024x768 binary collision mask (1=blocked, 0=clear)
    mask = Image.new('1', (1024, 768), 0)
    md = ImageDraw.Draw(mask)

    # Outer glacial cliffs & 48px north HUD/cliff rim + 68px bailey/sanctum perimeter
    outer_rects = [
        [0, 0, 1024, 48],
        [0, 720, 1024, 768],
        [0, 48, 32, 720],
        [960, 48, 1024, 720],
        [270, 48, 960, 68],
        [270, 700, 960, 720],
    ]

    # Zone 1 Gorge North & South Glacial Massifs (organic crag profiles strictly inside [32,48,270,196] & [32,572,270,720])
    gorge_north_poly = [
        (32, 48), (269, 48), (269, 174), (252, 195), (206, 195),
        (184, 182), (144, 195), (96, 186), (62, 195), (32, 195),
    ]
    gorge_south_poly = [
        (32, 572), (66, 572), (104, 582), (152, 572), (192, 584),
        (246, 572), (269, 594), (269, 719), (32, 719),
    ]

    # Zone 1 Ice-Fang Cover Boulder strictly inside [205, 366, 245, 406]
    ice_fang_poly = [
        (212, 366), (238, 368), (244, 384), (236, 405), (210, 404), (205, 386),
    ]

    # Zone 2 North Bastion Buttress (chamfered inside [270, 205, 405, 235])
    bastion_buttress_poly = [
        (270, 205), (397, 205), (404, 212), (404, 227), (397, 234), (270, 234),
    ]

    # Zone 3 Citadel Curtain Wall (x: 544..580)
    # Pierced by: North Breakable Wall 301 (y: 100..158) & Main Sanctum Laser Gate (y: 336..424)
    curtain_wall_rects = [
        [544, 68, 580, 100],
        [544, 158, 580, 336],
        [544, 424, 580, 700],
    ]

    # Zone 3 Sanctum Crystal Kite Pillars strictly inside [680, 210, 728, 260] & [680, 500, 728, 550]
    crystal_nw_poly = [(680, 216), (720, 210), (727, 252), (688, 259)]
    crystal_sw_poly = [(680, 506), (720, 500), (727, 542), (688, 549)]

    for x0, y0, x1, y1 in outer_rects + curtain_wall_rects:
        md.rectangle((x0, y0, x1 - 1, y1 - 1), fill=1)
    for poly in [gorge_north_poly, gorge_south_poly, ice_fang_poly, bastion_buttress_poly, crystal_nw_poly, crystal_sw_poly]:
        md.polygon(poly, fill=1)

    # Separate masks for natural ice cliffs, architectural bastion/curtain, and crystal pillars
    cliff_mask = Image.new('1', (1024, 768), 0)
    cd = ImageDraw.Draw(cliff_mask)
    for x0, y0, x1, y1 in outer_rects:
        cd.rectangle((x0, y0, x1 - 1, y1 - 1), fill=1)
    for poly in [gorge_north_poly, gorge_south_poly, ice_fang_poly]:
        cd.polygon(poly, fill=1)

    arch_mask = Image.new('1', (1024, 768), 0)
    ad = ImageDraw.Draw(arch_mask)
    for x0, y0, x1, y1 in curtain_wall_rects:
        ad.rectangle((x0, y0, x1 - 1, y1 - 1), fill=1)
    ad.polygon(bastion_buttress_poly, fill=1)

    crystal_mask = Image.new('1', (1024, 768), 0)
    xd = ImageDraw.Draw(crystal_mask)
    xd.polygon(crystal_nw_poly, fill=1)
    xd.polygon(crystal_sw_poly, fill=1)

    solid_l = mask.convert('L')
    cliff_l = cliff_mask.convert('L')
    arch_l = arch_mask.convert('L')

    cliff_i3 = cliff_l.filter(ImageFilter.MinFilter(7))
    cliff_i7 = cliff_l.filter(ImageFilter.MinFilter(15))
    arch_i3 = arch_l.filter(ImageFilter.MinFilter(7))
    arch_i7 = arch_l.filter(ImageFilter.MinFilter(15))

    mpx = mask.load()
    ci3px = cliff_i3.load()
    ci7px = cliff_i7.load()

    # 2. 512x384 x2 pixel-art texture base layers
    n_gorge = rng.randbytes(512 * 384)
    n_bailey = rng.randbytes(512 * 384)
    n_sanctum = rng.randbytes(512 * 384)
    n_cliff = rng.randbytes(512 * 384)
    n_arch = rng.randbytes(512 * 384)

    gorge_layer = noisy_layer_half((200, 224, 236), n_gorge, amp=4)
    bailey_layer = noisy_layer_half((150, 171, 186), n_bailey, amp=4)
    sanctum_layer = noisy_layer_half((94, 128, 152), n_sanctum, amp=4)

    passable = gorge_layer.copy()
    passable.paste(bailey_layer.crop((270, 68, 562, 700)), (270, 68))
    passable.paste(sanctum_layer.crop((562, 68, 960, 700)), (562, 68))
    pd = ImageDraw.Draw(passable)

    # Zone 1: Wind-swept snowdrifts in Gorge
    for _ in range(200):
        sx = rng.randrange(36, 266, 2)
        sy = rng.randrange(196, 570, 2)
        slen = rng.randrange(12, 34, 2)
        sdy = rng.choice([-2, 0, 0, 2])
        ex = min(268, sx + slen)
        ey = max(196, min(570, sy + sdy))
        if not mpx[sx, sy] and not mpx[ex, ey]:
            pd.line((sx, sy, ex, ey), fill=rng.choice([(184, 212, 226), (214, 236, 244)]), width=2)

    # Subtle staging apron markings in Gorge (x: 52..152, y: 296..474)
    pd.rectangle((50, 296, 152, 474), outline=(156, 186, 204), width=2)
    for bx, by in [(54, 300), (140, 300), (54, 462), (140, 462)]:
        pd.rectangle((bx, by, bx + 8, by + 8), fill=(144, 176, 196))

    # Zone 2: Armored Outer Bailey bunker floor decking (32x32 flagstones + bastion trim)
    for gx in range(272, 550, 32):
        pd.line((gx, 68, gx, 699), fill=(128, 149, 165), width=1)
        pd.line((gx + 1, 68, gx + 1, 699), fill=(166, 186, 200), width=1)
    for gy in range(68, 700, 32):
        pd.line((270, gy, 550, gy), fill=(128, 149, 165), width=1)
        pd.line((270, gy + 1, 550, gy + 1), fill=(166, 186, 200), width=1)
    for gx in range(276, 544, 32):
        for gy in range(72, 696, 32):
            pd.point((gx, gy), fill=(110, 132, 148))
            pd.point((gx + 24, gy), fill=(110, 132, 148))

    # North Bastion floor apron around citadel-gate terminal (345, 130)
    pd.rectangle((318, 104, 372, 156), fill=(136, 158, 174), outline=(104, 128, 146), width=2)

    # Turret firing embrasure floor decals at Cannon #1 (445, 290) and Cannon #2 (445, 480)
    for cx, cy in [(445, 290), (445, 480)]:
        pd.ellipse((cx - 26, cy - 26, cx + 26, cy + 26), fill=(130, 152, 168), outline=(104, 126, 144), width=2)
        pd.ellipse((cx - 16, cy - 16, cx + 16, cy + 16), outline=(172, 192, 204), width=1)
        # Subtle eastern firing-arc guide ticks toward the Curtain Wall breach
        pd.arc((cx - 48, cy - 48, cx + 48, cy + 48), 325, 35, fill=(112, 136, 154), width=2)
        pd.line((cx + 28, cy - 18, cx + 52, cy - 28), fill=(120, 144, 162), width=1)
        pd.line((cx + 28, cy + 18, cx + 52, cy + 28), fill=(120, 144, 162), width=1)

    # South Bailey pad frame at pad-bailey (325, 635)
    pd.rectangle((297, 607, 353, 663), fill=(128, 148, 164), outline=(100, 124, 142), width=2)

    # Zone 3: Cryo-Sanctum Ice-Cathedral Floor (40x40 deep frost-slate tiles + luminous frost veins)
    for gx in range(580, 960, 40):
        pd.line((gx, 68, gx, 699), fill=(76, 108, 132), width=1)
        pd.line((gx + 1, 68, gx + 1, 699), fill=(112, 146, 170), width=1)
    for gy in range(68, 700, 40):
        pd.line((580, gy, 959, gy), fill=(76, 108, 132), width=1)
        pd.line((580, gy + 1, 959, gy + 1), fill=(112, 146, 170), width=1)

    # Elevated Sniper Perch Platform (x: 590..720, y: 585..700, non-blocking raised stone-ice dais)
    pd.rectangle((590, 585, 720, 699), fill=(128, 158, 180), outline=(82, 114, 136), width=2)
    pd.line((592, 587, 718, 587), fill=(176, 208, 226), width=2)
    pd.line((592, 587, 592, 697), fill=(176, 208, 226), width=2)
    for gx in range(610, 715, 24):
        pd.line((gx, 590, gx, 696), fill=(114, 144, 166), width=1)
    for gy in range(605, 695, 24):
        pd.line((594, gy, 716, gy), fill=(114, 144, 166), width=1)
    # Recessed pad-perch bay at (655, 640)
    pd.rectangle((627, 612, 683, 668), fill=(108, 138, 160), outline=(168, 204, 224), width=2)

    # Eastern Matriarch Throne Dais & Cryo Fissure Floor Decals (low-contrast, non-blocking)
    tx, ty = 875, 384
    pd.ellipse((tx - 64, ty - 64, tx + 64, ty + 64), fill=(84, 120, 146), outline=(126, 174, 200), width=2)
    pd.ellipse((tx - 42, ty - 42, tx + 42, ty + 42), outline=(146, 198, 222), width=1)
    # Frost-vein fissure floor decals flanking throne at (805, 270) & (805, 500) (purely organic cracks, no ring outline)
    for fx, fy in [(805, 270), (805, 500)]:
        for ang_pts in [
            [(fx - 26, fy - 12), (fx - 8, fy - 4), (fx + 14, fy + 8), (fx + 28, fy + 16)],
            [(fx - 18, fy + 18), (fx - 2, fy + 4), (fx + 12, fy - 14), (fx + 22, fy - 24)],
            [(fx, fy - 28), (fx + 4, fy), (fx - 6, fy + 26)],
        ]:
            pd.line(ang_pts, fill=(122, 174, 200), width=2)

    # Radiant frost-vein cathedral floor geometry linking breach -> dais
    pd.line((584, 380, 810, 380), fill=(112, 152, 176), width=2)
    pd.line((760, 270, 840, 348), fill=(106, 146, 170), width=1)
    pd.line((760, 500, 840, 420), fill=(106, 146, 170), width=1)

    # Curtain Wall Breach Thresholds: Laser Gate (y: 336..424) & Breakable Wall 301 (y: 100..158)
    def draw_caution_strip(x0, y0, x1, y1, stripe_color=(216, 168, 52), bg_color=(42, 54, 66)):
        w, h = x1 - x0 + 1, y1 - y0 + 1
        strip = Image.new('RGB', (w, h), bg_color)
        sd_loc = ImageDraw.Draw(strip)
        for sy in range(-w, h + w, 12):
            sd_loc.polygon([(0, sy), (w, sy + 8), (w, sy + 14), (0, sy + 6)], fill=stripe_color)
        sd_loc.rectangle((0, 0, w - 1, h - 1), outline=(72, 92, 108), width=1)
        passable.paste(strip, (x0, y0))

    draw_caution_strip(544, 336, 579, 423)
    pd.rectangle((550, 342, 573, 417), fill=(120, 142, 158))
    draw_caution_strip(546, 100, 578, 157, stripe_color=(210, 126, 62), bg_color=(54, 64, 74))
    pd.rectangle((552, 104, 572, 153), fill=(128, 148, 164))

    # Non-blocking directional SE cast shadows on floor from cliffs, walls & crystal pillars
    shadow_src = ImageChops.offset(solid_l, 5, 5)
    shadow_mask = ImageChops.subtract(shadow_src, solid_l)
    ImageDraw.Draw(shadow_mask).rectangle((0, 0, 1023, 4), fill=0)
    ImageDraw.Draw(shadow_mask).rectangle((0, 0, 4, 767), fill=0)
    shaded_floor = Image.eval(passable, lambda c: max(0, int(c * 0.82)))
    passable = Image.composite(shaded_floor, passable, shadow_mask)

    # 3. Solid Glacial Ice-Crag Walls & Gorge Massifs Layer
    cliff_layer = Image.composite(
        noisy_layer_half((36, 60, 80), n_cliff, amp=4),
        noisy_layer_half((60, 94, 118), n_cliff, amp=4),
        cliff_i7,
    )
    cliff_layer = Image.composite(
        cliff_layer,
        noisy_layer_half((116, 156, 180), n_cliff, amp=4),
        cliff_i3,
    )
    cd_draw = ImageDraw.Draw(cliff_layer)
    # Organic irregular faceted glacial shards inside cliff i3
    for _ in range(420):
        px = rng.randrange(4, 1018)
        py = rng.randrange(36, 762)
        if not ci3px[px, py]:
            continue
        dx1, dy1 = rng.randrange(14, 38), rng.randrange(-8, 9)
        dx2, dy2 = rng.randrange(4, 26), rng.randrange(10, 24)
        dx3, dy3 = rng.randrange(-14, 6), rng.randrange(6, 20)
        pts = [(px, py), (px + dx1, py + dy1), (px + dx2, py + dy2), (px + dx3, py + dy3)]
        if all(0 <= qx < 1024 and 32 <= qy < 768 and ci3px[qx, qy] for qx, qy in pts):
            fill_c = rng.choice([(42, 70, 92), (54, 84, 108), (68, 102, 128), (34, 58, 78)])
            cd_draw.polygon(pts, fill=fill_c)
            cd_draw.line((pts[0][0], pts[0][1], pts[1][0], pts[1][1]), fill=(144, 186, 210), width=1)

    # Crisp icy rim highlights along outer cliff edges facing Bailey & Sanctum
    cd_draw.line((31, 195, 31, 572), fill=(160, 202, 224), width=2)
    cd_draw.line((270, 67, 960, 67), fill=(154, 196, 218), width=2)
    cd_draw.line((270, 700, 960, 700), fill=(116, 158, 182), width=2)
    cd_draw.line((960, 68, 960, 700), fill=(116, 158, 182), width=2)

    for _ in range(40):
        cx = rng.randrange(10, 1014)
        cy = rng.randrange(36, 760)
        if not ci7px[cx, cy]:
            continue
        pts = [(cx, cy)]
        for _step in range(3):
            nx = cx + rng.randrange(-20, 21)
            ny = cy + rng.randrange(-10, 11)
            if 6 <= nx < 1018 and 34 <= ny < 764 and ci7px[nx, ny]:
                pts.append((nx, ny))
                cx, cy = nx, ny
            else:
                break
        if len(pts) >= 2:
            cd_draw.line(pts, fill=(20, 36, 52), width=2)
            cd_draw.line([(px + 1, py - 1) for px, py in pts], fill=(124, 168, 192), width=1)

    # Crisp rim highlight along Gorge massifs and Ice-Fang Cover
    cd_draw.line(gorge_north_poly[2:], fill=(190, 224, 240), width=2)
    cd_draw.line(gorge_south_poly[:7], fill=(190, 224, 240), width=2)
    cx_f, cy_f = 225, 386
    cd_draw.polygon(ice_fang_poly, fill=(72, 110, 136), outline=(34, 56, 74))
    cd_draw.polygon([ice_fang_poly[0], ice_fang_poly[1], (cx_f, cy_f), ice_fang_poly[5]], fill=(154, 202, 224))
    cd_draw.polygon([ice_fang_poly[1], ice_fang_poly[2], ice_fang_poly[3], (cx_f, cy_f)], fill=(96, 142, 170))
    cd_draw.polygon([(cx_f, cy_f), ice_fang_poly[3], ice_fang_poly[4], ice_fang_poly[5]], fill=(48, 78, 100))
    cd_draw.line((ice_fang_poly[5][0], ice_fang_poly[5][1], ice_fang_poly[0][0], ice_fang_poly[0][1], ice_fang_poly[1][0], ice_fang_poly[1][1]), fill=(216, 242, 252), width=2)

    # 4. Solid Architectural Curtain Wall & Bastion Buttress Layer
    arch_layer = Image.composite(
        noisy_layer_half((46, 68, 86), n_arch, amp=3),
        noisy_layer_half((62, 88, 108), n_arch, amp=3),
        arch_i7,
    )
    arch_layer = Image.composite(
        arch_layer,
        noisy_layer_half((92, 121, 141), n_arch, amp=3),
        arch_i3,
    )
    ar_draw = ImageDraw.Draw(arch_layer)

    def paint_fortress_wall(x0, y0, x1, y1):
        rx1, ry1 = x1 - 1, y1 - 1
        ar_draw.rectangle((x0, y0, rx1, ry1), fill=(49, 70, 86), outline=(22, 34, 46))
        ar_draw.line((x0 + 1, y0 + 1, rx1 - 1, y0 + 1), fill=(104, 138, 160), width=2)
        ar_draw.line((x0 + 1, y0 + 1, x0 + 1, ry1 - 1), fill=(104, 138, 160), width=2)
        ar_draw.line((x0 + 2, ry1 - 1, rx1 - 1, ry1 - 1), fill=(28, 43, 56), width=2)
        ar_draw.line((rx1 - 1, y0 + 2, rx1 - 1, ry1 - 1), fill=(28, 43, 56), width=2)
        for sy in range(y0 + 24, ry1 - 8, 28):
            ar_draw.line((x0 + 3, sy, rx1 - 3, sy), fill=(36, 54, 68), width=2)
            ar_draw.line((x0 + 3, sy + 2, rx1 - 3, sy + 2), fill=(94, 126, 148), width=1)

    for r in curtain_wall_rects:
        paint_fortress_wall(*r)

    ar_draw.polygon(bastion_buttress_poly, fill=(52, 74, 92), outline=(22, 34, 46))
    ar_draw.line((271, 206, 396, 206), fill=(108, 142, 164), width=2)
    ar_draw.line((271, 233, 396, 233), fill=(28, 43, 56), width=2)
    for sx in range(296, 392, 30):
        ar_draw.line((sx, 208, sx, 231), fill=(36, 54, 68), width=2)

    # 5. Faceted Translucent-Looking Sanctum Crystal Pillars Layer
    crystal_layer = Image.new('RGB', (1024, 768), (58, 108, 142))
    cr_draw = ImageDraw.Draw(crystal_layer)
    for poly in [crystal_nw_poly, crystal_sw_poly]:
        cx = sum(p[0] for p in poly) // len(poly)
        cy = sum(p[1] for p in poly) // len(poly)
        cr_draw.polygon(poly, fill=(68, 128, 164), outline=(28, 58, 82))
        cr_draw.polygon([poly[0], poly[1], (cx, cy)], fill=(158, 224, 248))
        cr_draw.polygon([poly[1], poly[2], (cx, cy)], fill=(106, 174, 210))
        cr_draw.polygon([poly[2], poly[3], (cx, cy)], fill=(48, 92, 124))
        cr_draw.polygon([poly[3], poly[0], (cx, cy)], fill=(86, 148, 184))
        cr_draw.line((poly[3][0], poly[3][1], poly[0][0], poly[0][1], poly[1][0], poly[1][1]), fill=(216, 246, 255), width=2)

    # 6. Composite all layers + quiet top 32px HUD strip
    im = Image.composite(cliff_layer, passable, cliff_mask)
    im = Image.composite(arch_layer, im, arch_mask)
    im = Image.composite(crystal_layer, im, crystal_mask)
    im_draw = ImageDraw.Draw(im)
    im_draw.rectangle((0, 0, 1023, 31), fill=(18, 30, 44))
    im_draw.line((0, 31, 1023, 31), fill=(40, 64, 84), width=1)

    im.save(out_dir / 'terrain.png')
    solid_l.save(out_dir / 'collision.png')
    bits = mask.tobytes().translate(BIT_REV)

    clear_checkpoints = [
        {'label': 'commander-1', 'x': 68, 'y': 330, 'radius': 18},
        {'label': 'commander-2', 'x': 68, 'y': 365, 'radius': 18},
        {'label': 'commander-3', 'x': 68, 'y': 400, 'radius': 18},
        {'label': 'commander-4', 'x': 68, 'y': 435, 'radius': 18},
        {'label': 'soldier-1', 'x': 102, 'y': 315, 'radius': 18},
        {'label': 'soldier-2', 'x': 102, 'y': 350, 'radius': 18},
        {'label': 'soldier-3', 'x': 102, 'y': 385, 'radius': 18},
        {'label': 'soldier-4', 'x': 102, 'y': 420, 'radius': 18},
        {'label': 'soldier-5', 'x': 102, 'y': 455, 'radius': 18},
        {'label': 'soldier-6', 'x': 134, 'y': 385, 'radius': 18},
        {'label': 'sniper-1', 'x': 134, 'y': 315, 'radius': 18},
        {'label': 'sniper-2', 'x': 134, 'y': 455, 'radius': 18},
        {'label': 'gunner-1', 'x': 134, 'y': 350, 'radius': 18},
        {'label': 'gunner-2', 'x': 134, 'y': 420, 'radius': 18},
        {'label': 'gorge-north-lane', 'x': 225, 'y': 280, 'radius': 18},
        {'label': 'gorge-south-lane', 'x': 225, 'y': 490, 'radius': 18},
        {'label': 'support-troops-1', 'x': 325, 'y': 295, 'radius': 18},
        {'label': 'support-troops-2', 'x': 325, 'y': 505, 'radius': 18},
        {'label': 'pickup-plasma', 'x': 375, 'y': 385, 'radius': 18},
        {'label': 'terminal-citadel-gate', 'x': 345, 'y': 130, 'radius': 18},
        {'label': 'cannon-1', 'x': 445, 'y': 290, 'radius': 18},
        {'label': 'cannon-2', 'x': 445, 'y': 480, 'radius': 18},
        {'label': 'breach-wall-301-center', 'x': 562, 'y': 129, 'radius': 18},
        {'label': 'breach-wall-301-west', 'x': 520, 'y': 129, 'radius': 18},
        {'label': 'breach-wall-301-east', 'x': 604, 'y': 129, 'radius': 18},
        {'label': 'breach-laser-gate-center', 'x': 562, 'y': 380, 'radius': 18},
        {'label': 'breach-laser-gate-west', 'x': 520, 'y': 380, 'radius': 18},
        {'label': 'breach-laser-gate-east', 'x': 604, 'y': 380, 'radius': 18},
        {'label': 'telepad-bailey', 'x': 325, 'y': 635, 'radius': 18},
        {'label': 'telepad-perch', 'x': 655, 'y': 640, 'radius': 18},
        {'label': 'cryo-hazard-north', 'x': 805, 'y': 270, 'radius': 18},
        {'label': 'cryo-hazard-south', 'x': 805, 'y': 500, 'radius': 18},
        {'label': 'prop-canister-1', 'x': 505, 'y': 315, 'radius': 18},
        {'label': 'prop-canister-2', 'x': 440, 'y': 155, 'radius': 18},
        {'label': 'prop-drum-1', 'x': 505, 'y': 455, 'radius': 18},
        {'label': 'prop-drum-2', 'x': 760, 'y': 384, 'radius': 18},
        {'label': 'nest-1', 'x': 895, 'y': 145, 'radius': 18},
        {'label': 'nest-2', 'x': 895, 'y': 625, 'radius': 18},
        {'label': 'brace-beetle', 'x': 490, 'y': 385, 'radius': 18},
        {'label': 'brood-courier-pad-1', 'x': 895, 'y': 245, 'radius': 18},
        {'label': 'brood-courier-pad-2', 'x': 895, 'y': 525, 'radius': 18},
        {'label': 'brood-courier-pad-3', 'x': 755, 'y': 384, 'radius': 18},
        {'label': 'bug-1', 'x': 385, 'y': 265, 'radius': 18},
        {'label': 'bug-2', 'x': 465, 'y': 175, 'radius': 18},
        {'label': 'bug-3', 'x': 460, 'y': 595, 'radius': 18},
        {'label': 'bug-4', 'x': 630, 'y': 384, 'radius': 18},
        {'label': 'bug-5', 'x': 775, 'y': 165, 'radius': 18},
        {'label': 'bug-6', 'x': 775, 'y': 600, 'radius': 18},
        {'label': 'boss-cryo-matriarch', 'x': 875, 'y': 384, 'radius': 18},
    ]

    geometry = {
        'schemaVersion': 2,
        'id': TERRAIN_ID,
        'name': DISPLAY_NAME,
        'archetypeId': ARCHETYPE_ID,
        'loopId': LOOP_ID,
        'width': 1024,
        'height': 768,
        'seed': SEED,
        'hudExclusionHeight': 32,
        'playableBounds': [32, 48, 960, 720],
        'zones': [
            {
                'id': 'zone-1-ice-crag-gorge',
                'name': 'West Ice-Crag Staging Gorge',
                'bounds': [32, 48, 270, 720],
                'material': 'glacial-crags-and-snow-gorge',
            },
            {
                'id': 'zone-2-outer-bailey',
                'name': 'Central Fortified Outer Bailey',
                'bounds': [270, 68, 580, 700],
                'material': 'fortress-stone-and-gun-deck',
            },
            {
                'id': 'zone-3-cryo-sanctum',
                'name': 'East Cryo-Sanctum Boss Arena',
                'bounds': [580, 68, 960, 700],
                'material': 'subterranean-ice-cathedral',
            },
        ],
        'solidRects': outer_rects + curtain_wall_rects,
        'solidPolygons': [
            gorge_north_poly,
            gorge_south_poly,
            ice_fang_poly,
            bastion_buttress_poly,
            crystal_nw_poly,
            crystal_sw_poly,
        ],
        'breaches': [
            {'id': 'north-curtain-wall-301', 'kind': 'breakable-wall', 'object': 301, 'at': [554, 99], 'bounds': [544, 100, 580, 158], 'widthPx': 58},
            {'id': 'sanctum-laser-gate', 'kind': 'laser-gate', 'terminalKey': 'citadel-gate', 'bounds': [554, 336, 570, 424], 'widthPx': 88},
        ],
        'sniperPerchBounds': [590, 585, 720, 700],
        'clearCheckpoints': clear_checkpoints,
        'collisionContract': '1024x768 binary mask (0 clear, 255 blocked), y < 32 HUD solid, >=18px clear disk on every clearCheckpoints entry.',
    }
    (out_dir / 'geometry.json').write_text(json.dumps(geometry, indent=2) + '\n', encoding='utf-8')

    metadata = {
        'id': TERRAIN_ID,
        'name': DISPLAY_NAME,
        'width': 1024,
        'height': 768,
        'image': f'assets/custom/{TERRAIN_ID}/terrain.png',
        'mask': base64.b64encode(bits).decode(),
        'provenance': f'TRI-123 custom authored {TERRAIN_ID} ({ARCHETYPE_ID}), deterministic seed {SEED}; no recovered pixels.',
    }
    (out_dir / 'terrain.js').write_text(
        "'use strict';\nwindow.TriumphTerrains=Object.freeze({...window.TriumphTerrains,'"
        + TERRAIN_ID
        + "':"
        + json.dumps(metadata, separators=(',', ':'))
        + '});\n',
        encoding='utf-8',
    )
    print(f'Built {TERRAIN_ID} ({ARCHETYPE_ID}) in {out_dir}')


if __name__ == '__main__':
    root = Path(__file__).resolve().parents[1]
    out = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else root / 'assets/custom' / TERRAIN_ID
    build(out)

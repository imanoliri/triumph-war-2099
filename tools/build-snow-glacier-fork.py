"""TRI-123 authored Snow M2 Polar Research Compound (snow-glacier-fork).

Replaces the legacy 144px tube-and-circle mask with an architectural
multi-zone compound breach terrain (`arch-compound-breach`, schemaVersion 2).
"""
from pathlib import Path
import base64
import json
import random
import sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter

TERRAIN_ID = 'snow-glacier-fork'
DISPLAY_NAME = 'Polar Research Compound'
ARCHETYPE_ID = 'arch-compound-breach'
LOOP_ID = 'loop-vault-heist'
SEED = 12302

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


def chamfer_polygon(x0, y0, x1, y1, c=6):
    # Inscribed strictly inside [x0, y0, x1, y1) using inclusive pixel bounds
    rx1 = x1 - 1
    ry1 = y1 - 1
    return [
        (x0 + c, y0), (rx1 - c, y0),
        (rx1, y0 + c), (rx1, ry1 - c),
        (rx1 - c, ry1), (x0 + c, ry1),
        (x0, ry1 - c), (x0, y0 + c),
    ]


def build(out_dir: Path):
    out_dir.mkdir(parents=True, exist_ok=True)
    rng = random.Random(SEED)

    # 1. Exact 1024x768 binary collision mask (1=blocked, 0=clear)
    mask = Image.new('1', (1024, 768), 0)
    md = ImageDraw.Draw(mask)

    # Outer perimeter cliffs + 48px north HUD/glacier rim (y < 32 always solid)
    outer_rects = [
        [0, 0, 1024, 48],
        [0, 720, 1024, 768],
        [0, 48, 32, 720],
        [992, 48, 1024, 720],
    ]

    # Zone 2 West Exterior Armored Bulkhead (x: 300..336)
    # Pierced by: North Bio-Lab Breach (96..204), Door 427 (360..408), Wall 301 (556..614)
    west_bulkhead = [
        [300, 48, 336, 96],
        [300, 204, 336, 360],
        [300, 408, 336, 556],
        [300, 614, 336, 720],
    ]

    # Zone 2 Interior Partitions (y: 248..272 & 484..508, 104px pass at x: 496..600)
    interior_partitions = [
        [336, 248, 496, 272],
        [600, 248, 694, 272],
        [336, 484, 496, 508],
        [600, 484, 694, 508],
    ]

    # Zone 2 Interior Islands
    interior_islands = [
        [446, 138, 478, 172],  # Bio-Lab cryo research console island
        [432, 362, 468, 394],  # Central Security Hall structural pillar
    ]

    # Zone 3 East Security Bulkhead (x: 694..730, central 88px laserGate breach y: 336..424)
    east_bulkhead = [
        [694, 48, 730, 336],
        [694, 424, 730, 720],
    ]

    # Zone 3 Interior Vault Baffles (x: 730..864, leaving 128px East Glacier Ridge x: 864..992)
    vault_baffles = [
        [730, 232, 864, 256],
        [730, 500, 864, 524],
    ]

    # Zone 1 Ice-Spire Cover Boulders inscribed strictly in [162,210,204,258] & [162,502,204,550]
    spire_polys = [
        chamfer_polygon(162, 210, 204, 258, c=6),
        chamfer_polygon(162, 502, 204, 550, c=6),
    ]

    all_structural_rects = (
        west_bulkhead + interior_partitions + interior_islands + east_bulkhead + vault_baffles
    )
    for x0, y0, x1, y1 in outer_rects + all_structural_rects:
        md.rectangle((x0, y0, x1 - 1, y1 - 1), fill=1)
    for poly in spire_polys:
        md.polygon(poly, fill=1)

    # Separate masks for natural glacier cliffs/spires vs architectural steel bulkheads
    cliff_mask = Image.new('1', (1024, 768), 0)
    cd = ImageDraw.Draw(cliff_mask)
    for x0, y0, x1, y1 in outer_rects:
        cd.rectangle((x0, y0, x1 - 1, y1 - 1), fill=1)
    for poly in spire_polys:
        cd.polygon(poly, fill=1)

    arch_mask = Image.new('1', (1024, 768), 0)
    ad = ImageDraw.Draw(arch_mask)
    for x0, y0, x1, y1 in all_structural_rects:
        ad.rectangle((x0, y0, x1 - 1, y1 - 1), fill=1)

    solid_l = mask.convert('L')
    cliff_l = cliff_mask.convert('L')
    arch_l = arch_mask.convert('L')

    interior_3 = solid_l.filter(ImageFilter.MinFilter(7))
    interior_7 = solid_l.filter(ImageFilter.MinFilter(15))
    cliff_i3 = cliff_l.filter(ImageFilter.MinFilter(7))
    cliff_i7 = cliff_l.filter(ImageFilter.MinFilter(15))
    arch_i3 = arch_l.filter(ImageFilter.MinFilter(7))
    arch_i7 = arch_l.filter(ImageFilter.MinFilter(15))

    mpx = mask.load()
    ci3px = cliff_i3.load()
    ci7px = cliff_i7.load()

    # 2. 512x384 x2 pixel-art texture base layers
    n_snow = rng.randbytes(512 * 384)
    n_metal = rng.randbytes(512 * 384)
    n_vault = rng.randbytes(512 * 384)
    n_cliff = rng.randbytes(512 * 384)
    n_arch = rng.randbytes(512 * 384)

    snow_layer = noisy_layer_half((212, 232, 241), n_snow, amp=4)
    metal_layer = noisy_layer_half((182, 200, 212), n_metal, amp=4)
    vault_layer = noisy_layer_half((158, 179, 194), n_vault, amp=4)
    ridge_layer = noisy_layer_half((192, 216, 228), n_snow, amp=5)

    passable = snow_layer.copy()
    passable.paste(metal_layer.crop((316, 48, 712, 720)), (316, 48))
    passable.paste(vault_layer.crop((712, 48, 868, 720)), (712, 48))
    passable.paste(ridge_layer.crop((868, 48, 992, 720)), (868, 48))

    pd = ImageDraw.Draw(passable)

    # Zone 1: Wind-swept snowdrift streaks (x2 pixel cadence) & subtle staging helipad/beacon marks
    for _ in range(260):
        sx = rng.randrange(36, 290, 2)
        sy = rng.randrange(54, 712, 2)
        slen = rng.randrange(14, 42, 2)
        sdy = rng.choice([-2, 0, 0, 2])
        ex = min(296, sx + slen)
        ey = max(50, min(716, sy + sdy))
        if not mpx[sx, sy] and not mpx[ex, ey]:
            col = rng.choice([(198, 222, 234), (222, 240, 247), (188, 214, 228)])
            pd.line((sx, sy, ex, ey), fill=col, width=2)

    # Subtle snow drift ripples near East Glacier Ridge (x: 874..986)
    for _ in range(110):
        sx = rng.randrange(874, 976, 2)
        sy = rng.randrange(54, 712, 2)
        slen = rng.randrange(10, 28, 2)
        ex = min(988, sx + slen)
        if not mpx[sx, sy] and not mpx[ex, sy]:
            pd.line((sx, sy, ex, sy), fill=rng.choice([(176, 203, 218), (206, 228, 238)]), width=2)

    # Subtle staging apron markings in Zone 1 (around squad spawn x: 52..150, y: 296..474)
    pd.rectangle((50, 296, 152, 474), outline=(168, 196, 212), width=2)
    for bx, by in [(54, 300), (140, 300), (54, 462), (140, 462)]:
        pd.rectangle((bx, by, bx + 8, by + 8), fill=(156, 186, 204))
    # Faint staging guide lines toward the 3 compound breaches
    for ty in [150, 384, 585]:
        for x in range(158, 296, 14):
            if not mpx[x, ty] and not mpx[min(298, x + 6), ty]:
                pd.line((x, ty, x + 6, ty), fill=(184, 210, 224), width=2)

    # Zone 2: Metal/concrete grid plating (32x32 panels with subtle seams and corner rivets)
    for gx in range(320, 704, 32):
        pd.line((gx, 48, gx, 719), fill=(158, 178, 192), width=1)
        pd.line((gx + 1, 48, gx + 1, 719), fill=(196, 214, 224), width=1)
    for gy in range(48, 720, 32):
        pd.line((318, gy, 708, gy), fill=(158, 178, 192), width=1)
        pd.line((318, gy + 1, 708, gy + 1), fill=(196, 214, 224), width=1)
    for gx in range(324, 694, 32):
        for gy in range(52, 716, 32):
            pd.point((gx, gy), fill=(134, 156, 172))
            pd.point((gx + 24, gy), fill=(134, 156, 172))

    # Bio-Lab floor vents & low-contrast coolant pipe decals (Zone 2 North Wing: y 64..238)
    for vx in [372, 512, 608]:
        pd.rectangle((vx, 72, vx + 44, 96), fill=(156, 178, 192), outline=(130, 152, 168), width=1)
        for rx in range(vx + 6, vx + 42, 6):
            pd.line((rx, 76, rx, 92), fill=(122, 144, 160), width=2)
    # Recessed Bio-Lab pipe conduit (low contrast, clearly walkable)
    pd.line((356, 220, 672, 220), fill=(144, 166, 182), width=4)
    pd.line((356, 220, 672, 220), fill=(172, 194, 208), width=1)

    # Central Security Hall floor lane markings
    pd.rectangle((348, 290, 682, 466), outline=(154, 175, 190), width=2)
    pd.line((350, 384, 682, 384), fill=(166, 186, 200), width=2)

    # South Maintenance Armory floor grates & recessed pad bay at (400, 650)
    for vx in [496, 560]:
        pd.rectangle((vx, 526, vx + 42, 548), fill=(152, 173, 188), outline=(126, 148, 164), width=1)
        for rx in range(vx + 6, vx + 40, 6):
            pd.line((rx, 530, rx, 544), fill=(118, 140, 156), width=2)
    pd.rectangle((372, 622, 428, 678), fill=(154, 172, 186), outline=(118, 142, 160), width=2)

    # Zone 3: Comms Vault floor grates & recessed pad bay at (800, 635) + terminal apron at (805, 140)
    for gx in range(730, 868, 32):
        pd.line((gx, 48, gx, 719), fill=(134, 156, 172), width=1)
    for gy in range(48, 720, 32):
        pd.line((728, gy, 868, gy), fill=(134, 156, 172), width=1)
    # Recessed server floor grates in NE Vault & Central Vault
    for gy in [92, 180, 316, 434]:
        pd.rectangle((748, gy, 848, gy + 20), fill=(132, 154, 170), outline=(108, 130, 148), width=1)
        for rx in range(754, 844, 8):
            pd.line((rx, gy + 4, rx, gy + 16), fill=(104, 126, 144), width=2)
    pd.rectangle((780, 118, 830, 162), outline=(122, 148, 168), width=2)
    pd.rectangle((772, 607, 828, 663), fill=(136, 156, 172), outline=(106, 132, 152), width=2)

    # Ridge overlook rim stone edge transition at x=866..874
    pd.line((868, 48, 868, 719), fill=(118, 144, 162), width=3)
    pd.line((871, 48, 871, 719), fill=(214, 232, 242), width=2)

    # Caution-striped yellow/black airlock, loading breach, breakable seam, & laser-gate thresholds
    def draw_caution_strip(x0, y0, x1, y1, stripe_color=(216, 168, 52), bg_color=(42, 54, 66)):
        w, h = x1 - x0 + 1, y1 - y0 + 1
        strip = Image.new('RGB', (w, h), bg_color)
        sd_loc = ImageDraw.Draw(strip)
        for sy in range(-w, h + w, 12):
            sd_loc.polygon([(0, sy), (w, sy + 8), (w, sy + 14), (0, sy + 6)], fill=stripe_color)
        sd_loc.rectangle((0, 0, w - 1, h - 1), outline=(72, 92, 108), width=1)
        passable.paste(strip, (x0, y0))

    # Threshold aprons strictly inside open breach gaps (low-profile, non-blocking)
    # 1. North Bio-Lab Breach apron edges (y: 96..104 and 196..204)
    draw_caution_strip(302, 96, 334, 104)
    draw_caution_strip(302, 196, 334, 204)
    # 2. Central Door 427 Airlock threshold (x: 300..336, y: 360..408)
    draw_caution_strip(300, 360, 335, 407)
    pd.rectangle((306, 366, 329, 401), fill=(158, 176, 190))
    # 3. South Breakable Wall 301 weak-point hazard seam (x: 300..336, y: 556..614)
    draw_caution_strip(302, 556, 334, 613, stripe_color=(210, 126, 62), bg_color=(56, 66, 76))
    pd.rectangle((308, 560, 328, 609), fill=(142, 158, 170))
    # 4. East Laser Gate threshold (x: 694..730, y: 336..424)
    draw_caution_strip(694, 336, 729, 423)
    pd.rectangle((700, 342, 723, 417), fill=(142, 162, 176))

    # Non-blocking directional SE cast shadows on floor from walls & spires
    shadow_src = ImageChops.offset(solid_l, 5, 5)
    shadow_mask = ImageChops.subtract(shadow_src, solid_l)
    # Zero out wrapped pixels on top/left
    ImageDraw.Draw(shadow_mask).rectangle((0, 0, 1023, 4), fill=0)
    ImageDraw.Draw(shadow_mask).rectangle((0, 0, 4, 767), fill=0)
    shaded_floor = Image.eval(passable, lambda c: max(0, int(c * 0.84)))
    passable = Image.composite(shaded_floor, passable, shadow_mask)

    # 3. Solid Glacial Cliffs & Spires Layer (i3px / i7px strata + faceted polygon cliffs + crevasses)
    cliff_layer = Image.composite(
        noisy_layer_half((38, 62, 82), n_cliff, amp=4),
        noisy_layer_half((62, 95, 118), n_cliff, amp=4),
        cliff_i7,
    )
    cliff_layer = Image.composite(
        cliff_layer,
        noisy_layer_half((112, 150, 174), n_cliff, amp=4),
        cliff_i3,
    )
    cd_draw = ImageDraw.Draw(cliff_layer)
    # Organic faceted glacial shards inside cliff i3 (varied irregular ice strata)
    for _ in range(260):
        px = rng.randrange(4, 1018)
        py = rng.randrange(36, 762)
        if not ci3px[px, py]:
            continue
        dx1, dy1 = rng.randrange(12, 34), rng.randrange(-6, 7)
        dx2, dy2 = rng.randrange(4, 24), rng.randrange(8, 22)
        dx3, dy3 = rng.randrange(-12, 6), rng.randrange(6, 18)
        pts = [(px, py), (px + dx1, py + dy1), (px + dx2, py + dy2), (px + dx3, py + dy3)]
        if all(0 <= qx < 1024 and 32 <= qy < 768 and ci3px[qx, qy] for qx, qy in pts):
            fill_c = rng.choice([(44, 72, 94), (56, 86, 110), (70, 104, 128), (36, 60, 80)])
            cd_draw.polygon(pts, fill=fill_c)
            cd_draw.line((pts[0][0], pts[0][1], pts[1][0], pts[1][1]), fill=(138, 180, 204), width=1)

    # Crisp icy rim highlights along outer cliff edges facing Zone 1 & East Ridge
    cd_draw.line((31, 48, 31, 719), fill=(158, 198, 220), width=2)
    cd_draw.line((992, 48, 992, 719), fill=(120, 160, 184), width=2)
    cd_draw.line((32, 47, 299, 47), fill=(158, 198, 220), width=2)
    cd_draw.line((730, 47, 991, 47), fill=(158, 198, 220), width=2)
    cd_draw.line((32, 720, 299, 720), fill=(120, 160, 184), width=2)
    cd_draw.line((730, 720, 991, 720), fill=(120, 160, 184), width=2)

    # Crevasses strictly inside i7px of glacial cliffs
    for _ in range(36):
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
            cd_draw.line(pts, fill=(22, 38, 54), width=2)
            cd_draw.line([(px + 1, py - 1) for px, py in pts], fill=(120, 162, 186), width=1)

    # Crisp faceted ice-spire highlights for the two Zone 1 boulders
    for x0, y0, x1, y1 in [(162, 210, 204, 258), (162, 502, 204, 550)]:
        cx = (x0 + x1) // 2
        cy = (y0 + y1) // 2
        poly = chamfer_polygon(x0, y0, x1, y1, c=6)
        cd_draw.polygon(poly, fill=(68, 104, 130), outline=(34, 56, 74))
        cd_draw.polygon([poly[0], poly[1], (cx, cy), poly[7]], fill=(148, 194, 218))
        cd_draw.polygon([poly[1], poly[2], poly[3], (cx, cy)], fill=(96, 140, 168))
        cd_draw.polygon([(cx, cy), poly[3], poly[4], poly[5]], fill=(44, 72, 94))
        cd_draw.polygon([poly[7], (cx, cy), poly[5], poly[6]], fill=(84, 124, 150))
        cd_draw.line((poly[7][0], poly[7][1], poly[0][0], poly[0][1], poly[1][0], poly[1][1]), fill=(212, 240, 250), width=2)

    # 4. Solid Architectural Steel/Concrete Bulkheads Layer (#354b5c core, #5e7b8f bevel, #1e2d3b shadow)
    arch_layer = Image.composite(
        noisy_layer_half((48, 70, 88), n_arch, amp=3),
        noisy_layer_half((64, 90, 110), n_arch, amp=3),
        arch_i7,
    )
    arch_layer = Image.composite(
        arch_layer,
        noisy_layer_half((94, 123, 143), n_arch, amp=3),
        arch_i3,
    )
    ar_draw = ImageDraw.Draw(arch_layer)

    def paint_bulkhead(x0, y0, x1, y1, is_heavy=True):
        rx1, ry1 = x1 - 1, y1 - 1
        core = (53, 75, 92) if is_heavy else (64, 88, 106)
        top_bev = (108, 140, 162) if is_heavy else (118, 152, 174)
        bot_bev = (30, 45, 59)
        seam = (38, 56, 70)
        ar_draw.rectangle((x0, y0, rx1, ry1), fill=core, outline=(24, 36, 48))
        # Top/Left highlight bevel + Bottom/Right dark bevel
        ar_draw.line((x0 + 1, y0 + 1, rx1 - 1, y0 + 1), fill=top_bev, width=2)
        ar_draw.line((x0 + 1, y0 + 1, x0 + 1, ry1 - 1), fill=top_bev, width=2)
        ar_draw.line((x0 + 2, ry1 - 1, rx1 - 1, ry1 - 1), fill=bot_bev, width=2)
        ar_draw.line((rx1 - 1, y0 + 2, rx1 - 1, ry1 - 1), fill=bot_bev, width=2)
        # Expansion seams & rivets
        if (x1 - x0) >= (y1 - y0):
            for sx in range(x0 + 24, rx1 - 8, 28):
                ar_draw.line((sx, y0 + 3, sx, ry1 - 3), fill=seam, width=2)
                ar_draw.line((sx + 2, y0 + 3, sx + 2, ry1 - 3), fill=top_bev, width=1)
        else:
            for sy in range(y0 + 24, ry1 - 8, 28):
                ar_draw.line((x0 + 3, sy, rx1 - 3, sy), fill=seam, width=2)
                ar_draw.line((x0 + 3, sy + 2, rx1 - 3, sy + 2), fill=top_bev, width=1)

    for r in west_bulkhead + east_bulkhead:
        paint_bulkhead(*r, is_heavy=True)
    for r in interior_partitions + vault_baffles:
        paint_bulkhead(*r, is_heavy=False)

    # Console Island [446, 138, 478, 172] & Structural Pillar [432, 362, 468, 394]
    paint_bulkhead(446, 138, 478, 172, is_heavy=True)
    ar_draw.rectangle((452, 144, 471, 165), fill=(36, 54, 68), outline=(120, 166, 190), width=1)
    ar_draw.rectangle((455, 147, 468, 152), fill=(82, 148, 174))
    paint_bulkhead(432, 362, 468, 394, is_heavy=True)
    ar_draw.rectangle((439, 369, 460, 386), fill=(42, 60, 75), outline=(92, 124, 144), width=1)

    # 5. Composite: passable floor + cliff_mask + arch_mask + quiet top 32px HUD bar
    im = Image.composite(cliff_layer, passable, cliff_mask)
    im = Image.composite(arch_layer, im, arch_mask)
    im_draw = ImageDraw.Draw(im)
    im_draw.rectangle((0, 0, 1023, 31), fill=(20, 34, 46))
    im_draw.line((0, 31, 1023, 31), fill=(42, 66, 86), width=1)

    # Save images & pack 98,304-byte LSB-first mask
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
        {'label': 'support-troops-1', 'x': 248, 'y': 120, 'radius': 18},
        {'label': 'support-troops-2', 'x': 548, 'y': 380, 'radius': 18},
        {'label': 'pickup-plasma', 'x': 248, 'y': 170, 'radius': 18},
        {'label': 'pickup-grenade', 'x': 405, 'y': 565, 'radius': 18},
        {'label': 'pickup-flame', 'x': 465, 'y': 650, 'radius': 18},
        {'label': 'pickup-blitz', 'x': 805, 'y': 380, 'radius': 18},
        {'label': 'breach-north-loading', 'x': 318, 'y': 150, 'radius': 18},
        {'label': 'breach-door-427-center', 'x': 318, 'y': 384, 'radius': 18},
        {'label': 'breach-door-427-west', 'x': 276, 'y': 384, 'radius': 18},
        {'label': 'breach-door-427-east', 'x': 360, 'y': 384, 'radius': 18},
        {'label': 'breach-wall-301-center', 'x': 318, 'y': 585, 'radius': 18},
        {'label': 'breach-wall-301-west', 'x': 276, 'y': 585, 'radius': 18},
        {'label': 'breach-wall-301-east', 'x': 360, 'y': 585, 'radius': 18},
        {'label': 'pass-north-interior', 'x': 548, 'y': 260, 'radius': 18},
        {'label': 'pass-south-interior', 'x': 548, 'y': 496, 'radius': 18},
        {'label': 'breach-laser-gate-center', 'x': 712, 'y': 380, 'radius': 18},
        {'label': 'breach-laser-gate-west', 'x': 670, 'y': 380, 'radius': 18},
        {'label': 'breach-laser-gate-east', 'x': 754, 'y': 380, 'radius': 18},
        {'label': 'telepad-armory', 'x': 400, 'y': 650, 'radius': 18},
        {'label': 'telepad-vault-flank', 'x': 800, 'y': 635, 'radius': 18},
        {'label': 'terminal-sec-override', 'x': 640, 'y': 110, 'radius': 18},
        {'label': 'terminal-vault-core', 'x': 805, 'y': 140, 'radius': 18},
        {'label': 'flower-1', 'x': 405, 'y': 195, 'radius': 18},
        {'label': 'flower-2', 'x': 565, 'y': 115, 'radius': 18},
        {'label': 'prop-canister-1', 'x': 490, 'y': 210, 'radius': 18},
        {'label': 'prop-canister-2', 'x': 520, 'y': 565, 'radius': 18},
        {'label': 'prop-drum-1', 'x': 585, 'y': 160, 'radius': 18},
        {'label': 'prop-drum-2', 'x': 590, 'y': 320, 'radius': 18},
        {'label': 'prop-drum-3', 'x': 875, 'y': 210, 'radius': 18},
        {'label': 'nest-1', 'x': 640, 'y': 645, 'radius': 18},
        {'label': 'nest-2', 'x': 925, 'y': 145, 'radius': 18},
        {'label': 'nest-3', 'x': 925, 'y': 625, 'radius': 18},
        {'label': 'brace-beetle-1', 'x': 540, 'y': 205, 'radius': 18},
        {'label': 'brace-beetle-2', 'x': 635, 'y': 380, 'radius': 18},
        {'label': 'brood-courier-pad-1', 'x': 920, 'y': 380, 'radius': 18},
        {'label': 'brood-courier-pad-2', 'x': 920, 'y': 195, 'radius': 18},
        {'label': 'brood-courier-pad-3', 'x': 920, 'y': 575, 'radius': 18},
        {'label': 'bug-1', 'x': 395, 'y': 130, 'radius': 18},
        {'label': 'bug-2', 'x': 625, 'y': 185, 'radius': 18},
        {'label': 'bug-3', 'x': 385, 'y': 325, 'radius': 18},
        {'label': 'bug-4', 'x': 615, 'y': 435, 'radius': 18},
        {'label': 'bug-5', 'x': 565, 'y': 625, 'radius': 18},
        {'label': 'bug-6', 'x': 820, 'y': 440, 'radius': 18},
        {'label': 'bug-7', 'x': 915, 'y': 290, 'radius': 18},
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
        'playableBounds': [32, 48, 992, 720],
        'zones': [
            {
                'id': 'zone-1-glacier-approach',
                'name': 'West Exterior Glacier Approach',
                'bounds': [32, 48, 300, 720],
                'material': 'glacier-snowfield',
            },
            {
                'id': 'zone-2-polar-research-facility',
                'name': 'Central Multi-Room Polar Research Facility',
                'bounds': [300, 48, 730, 720],
                'material': 'metal-concrete-grid-plating',
            },
            {
                'id': 'zone-3-comms-vault-ridge',
                'name': 'East Comms Vault & Glacier Ridge',
                'bounds': [730, 48, 992, 720],
                'material': 'vault-grates-and-ice-ridge',
            },
        ],
        'solidRects': outer_rects + all_structural_rects,
        'solidPolygons': spire_polys,
        'breaches': [
            {'id': 'north-loading-breach', 'kind': 'open', 'bounds': [300, 96, 336, 204], 'widthPx': 108},
            {'id': 'central-airlock-door-427', 'kind': 'door', 'object': 427, 'at': [314, 408], 'bounds': [300, 360, 336, 408], 'widthPx': 48},
            {'id': 'south-maintenance-wall-301', 'kind': 'breakable-wall', 'object': 301, 'at': [310, 555], 'bounds': [300, 556, 336, 614], 'widthPx': 58},
            {'id': 'east-vault-laser-gate', 'kind': 'laser-gate', 'terminalKey': 'sec-override', 'bounds': [704, 336, 720, 424], 'widthPx': 88},
        ],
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

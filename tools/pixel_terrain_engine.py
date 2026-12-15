"""Deterministic 16-bit / MMF 2.5D Pixel-Art Terrain Engine for Triumph War 2099.

Authors at 512x384 (matching original Triumph War 2099 maps 5..21) and scales
nearest-neighbor x2 to 1024x768, preserving quiet top 16px (=32px) HUD bar
and clean separation between walkable floors and blocking walls/cliffs/pits.
"""
from pathlib import Path
import base64
import json
import math
import random
from PIL import Image, ImageDraw, ImageFilter

W, H = 512, 384
OUT_W, OUT_H = 1024, 768
BIT_REV = bytes(int(f'{b:08b}'[::-1], 2) for b in range(256))


def clamp_rgb(r, g, b):
    return (max(0, min(255, int(r))), max(0, min(255, int(g))), max(0, min(255, int(b))))


def shade(rgb, delta):
    return clamp_rgb(rgb[0] + delta, rgb[1] + delta, rgb[2] + delta)


def blend(c1, c2, t):
    return clamp_rgb(
        c1[0] + (c2[0] - c1[0]) * t,
        c1[1] + (c2[1] - c1[1]) * t,
        c1[2] + (c2[2] - c1[2]) * t,
    )


BIOMES = {
    "volcanic": {
        "name": "Ignis (Volcanic)",
        "ground": (92, 68, 56),
        "ground_hi": (112, 84, 68),
        "ground_lo": (70, 50, 42),
        "ground_alt": (76, 62, 58),
        "plateau": (74, 58, 52),
        "cliff_hi": (146, 98, 72),
        "cliff_mid": (108, 68, 50),
        "cliff_lo": (58, 34, 28),
        "cliff_rim": (176, 122, 88),
        "tile": (98, 94, 96),
        "tile_hi": (122, 118, 122),
        "tile_lo": (68, 64, 68),
        "tile_alt": (78, 86, 92),
        "wall_trim": (162, 152, 138),
        "facade": (118, 98, 84),
        "facade_hi": (148, 124, 106),
        "facade_lo": (72, 58, 52),
        "liquid": (228, 76, 22),
        "liquid_hot": (255, 198, 64),
        "liquid_crust": (54, 34, 30),
        "creep": (184, 64, 28),
        "vine": (220, 92, 34),
        "flora": (255, 178, 68),
        "accent": (255, 148, 64),
    },
    "jungle": {
        "name": "Verdantia (Jungle)",
        "ground": (78, 108, 64),
        "ground_hi": (98, 132, 78),
        "ground_lo": (56, 82, 46),
        "ground_alt": (112, 116, 78),
        "plateau": (72, 92, 58),
        "cliff_hi": (128, 132, 88),
        "cliff_mid": (92, 96, 62),
        "cliff_lo": (46, 54, 36),
        "cliff_rim": (158, 166, 112),
        "tile": (148, 142, 118),
        "tile_hi": (174, 168, 142),
        "tile_lo": (108, 102, 84),
        "tile_alt": (106, 128, 120),
        "wall_trim": (186, 184, 154),
        "facade": (132, 126, 104),
        "facade_hi": (162, 156, 130),
        "facade_lo": (82, 78, 64),
        "liquid": (46, 174, 164),
        "liquid_hot": (148, 246, 228),
        "liquid_crust": (26, 76, 78),
        "creep": (64, 146, 124),
        "vine": (82, 132, 54),
        "flora": (196, 98, 188),
        "accent": (124, 232, 128),
    },
    "snow": {
        "name": "Cryon (Snow)",
        "ground": (192, 214, 226),
        "ground_hi": (218, 234, 244),
        "ground_lo": (160, 186, 202),
        "ground_alt": (152, 182, 204),
        "plateau": (138, 168, 188),
        "cliff_hi": (164, 198, 218),
        "cliff_mid": (108, 146, 172),
        "cliff_lo": (54, 84, 108),
        "cliff_rim": (224, 242, 252),
        "tile": (154, 172, 184),
        "tile_hi": (184, 202, 214),
        "tile_lo": (116, 134, 148),
        "tile_alt": (126, 148, 166),
        "wall_trim": (198, 222, 236),
        "facade": (128, 152, 168),
        "facade_hi": (162, 188, 206),
        "facade_lo": (76, 98, 114),
        "liquid": (42, 118, 162),
        "liquid_hot": (138, 236, 255),
        "liquid_crust": (28, 56, 78),
        "creep": (92, 174, 208),
        "vine": (94, 158, 186),
        "flora": (136, 236, 255),
        "accent": (110, 231, 255),
    },
    "capital": {
        "name": "Aurelia (Capital)",
        "ground": (186, 168, 126),
        "ground_hi": (204, 186, 142),
        "ground_lo": (158, 140, 102),
        "ground_alt": (146, 132, 106),
        "plateau": (136, 124, 98),
        "cliff_hi": (176, 146, 96),
        "cliff_mid": (142, 114, 70),
        "cliff_lo": (84, 66, 42),
        "cliff_rim": (206, 178, 126),
        "tile": (136, 142, 148),
        "tile_hi": (166, 172, 178),
        "tile_lo": (96, 102, 108),
        "tile_alt": (114, 106, 96),
        "wall_trim": (194, 202, 208),
        "facade": (148, 152, 156),
        "facade_hi": (182, 186, 190),
        "facade_lo": (94, 98, 104),
        "liquid": (44, 146, 188),
        "liquid_hot": (146, 234, 255),
        "liquid_crust": (28, 58, 76),
        "creep": (112, 174, 146),
        "vine": (136, 96, 148),
        "flora": (214, 118, 204),
        "accent": (104, 201, 245),
    },
    "maritime": {
        "name": "Pelagos (Maritime)",
        "ground": (118, 134, 142),
        "ground_hi": (142, 158, 166),
        "ground_lo": (88, 104, 112),
        "ground_alt": (96, 118, 124),
        "plateau": (94, 112, 120),
        "cliff_hi": (138, 154, 160),
        "cliff_mid": (96, 112, 120),
        "cliff_lo": (46, 58, 68),
        "cliff_rim": (182, 198, 204),
        "tile": (132, 144, 150),
        "tile_hi": (162, 174, 180),
        "tile_lo": (88, 98, 106),
        "tile_alt": (106, 122, 126),
        "wall_trim": (198, 176, 102),
        "facade": (114, 128, 136),
        "facade_hi": (148, 162, 170),
        "facade_lo": (68, 78, 86),
        "liquid": (26, 86, 132),
        "liquid_hot": (92, 184, 218),
        "liquid_crust": (18, 54, 88),
        "creep": (62, 128, 122),
        "vine": (54, 118, 96),
        "flora": (98, 224, 214),
        "accent": (72, 214, 232),
    },
    "undercity": {
        "name": "Umbra (Undercity)",
        "ground": (74, 80, 92),
        "ground_hi": (94, 102, 116),
        "ground_lo": (52, 58, 68),
        "ground_alt": (64, 78, 82),
        "plateau": (58, 64, 76),
        "cliff_hi": (112, 118, 132),
        "cliff_mid": (78, 84, 96),
        "cliff_lo": (36, 40, 48),
        "cliff_rim": (146, 156, 172),
        "tile": (92, 98, 108),
        "tile_hi": (122, 128, 140),
        "tile_lo": (60, 66, 74),
        "tile_alt": (82, 96, 94),
        "wall_trim": (152, 168, 180),
        "facade": (104, 100, 108),
        "facade_hi": (136, 132, 140),
        "facade_lo": (62, 58, 66),
        "liquid": (34, 132, 128),
        "liquid_hot": (94, 238, 212),
        "liquid_crust": (22, 62, 64),
        "creep": (68, 126, 104),
        "vine": (58, 146, 136),
        "flora": (104, 242, 222),
        "accent": (96, 230, 218),
    },
    "industrial": {
        "name": "Ferrum (Industrial)",
        "ground": (84, 82, 80),
        "ground_hi": (104, 102, 98),
        "ground_lo": (60, 58, 56),
        "ground_alt": (98, 84, 68),
        "plateau": (66, 68, 72),
        "cliff_hi": (124, 118, 110),
        "cliff_mid": (88, 84, 78),
        "cliff_lo": (42, 40, 38),
        "cliff_rim": (162, 154, 142),
        "tile": (104, 108, 114),
        "tile_hi": (134, 138, 146),
        "tile_lo": (70, 74, 80),
        "tile_alt": (118, 102, 78),
        "wall_trim": (212, 176, 72),
        "facade": (112, 114, 118),
        "facade_hi": (146, 148, 152),
        "facade_lo": (66, 68, 72),
        "liquid": (224, 108, 28),
        "liquid_hot": (255, 216, 78),
        "liquid_crust": (64, 38, 28),
        "creep": (142, 92, 48),
        "vine": (196, 134, 48),
        "flora": (255, 194, 74),
        "accent": (244, 184, 68),
    },
    "mercenary": {
        "name": "Vanguard (Mercenary)",
        "ground": (152, 108, 76),
        "ground_hi": (176, 128, 92),
        "ground_lo": (122, 84, 58),
        "ground_alt": (134, 96, 72),
        "plateau": (116, 76, 54),
        "cliff_hi": (178, 114, 78),
        "cliff_mid": (134, 80, 54),
        "cliff_lo": (74, 42, 30),
        "cliff_rim": (208, 144, 102),
        "tile": (122, 118, 110),
        "tile_hi": (152, 148, 138),
        "tile_lo": (84, 80, 74),
        "tile_alt": (108, 96, 86),
        "wall_trim": (196, 178, 132),
        "facade": (136, 124, 108),
        "facade_hi": (168, 154, 136),
        "facade_lo": (84, 74, 64),
        "liquid": (192, 94, 34),
        "liquid_hot": (248, 188, 78),
        "liquid_crust": (68, 40, 28),
        "creep": (154, 88, 52),
        "vine": (166, 108, 56),
        "flora": (246, 174, 82),
        "accent": (242, 182, 88),
    },
    "toxic-marsh": {
        "name": "Vex-Mire (Toxic Marsh)",
        "ground": (88, 98, 62),
        "ground_hi": (110, 122, 78),
        "ground_lo": (62, 72, 44),
        "ground_alt": (98, 118, 66),
        "plateau": (72, 82, 54),
        "cliff_hi": (118, 128, 84),
        "cliff_mid": (82, 90, 58),
        "cliff_lo": (42, 48, 30),
        "cliff_rim": (154, 168, 104),
        "tile": (118, 116, 94),
        "tile_hi": (148, 146, 118),
        "tile_lo": (82, 80, 64),
        "tile_alt": (94, 112, 86),
        "wall_trim": (176, 186, 122),
        "facade": (108, 110, 88),
        "facade_hi": (140, 142, 116),
        "facade_lo": (66, 68, 54),
        "liquid": (122, 198, 44),
        "liquid_hot": (208, 255, 98),
        "liquid_crust": (48, 86, 28),
        "creep": (112, 166, 56),
        "vine": (132, 184, 52),
        "flora": (212, 255, 92),
        "accent": (176, 246, 78),
    },
    "airless-moon": {
        "name": "Luna-IX (Airless Moon)",
        "ground": (126, 130, 138),
        "ground_hi": (150, 154, 164),
        "ground_lo": (96, 100, 108),
        "ground_alt": (108, 114, 126),
        "plateau": (94, 98, 108),
        "cliff_hi": (158, 162, 172),
        "cliff_mid": (108, 112, 122),
        "cliff_lo": (46, 48, 56),
        "cliff_rim": (202, 206, 216),
        "tile": (162, 168, 176),
        "tile_hi": (196, 202, 210),
        "tile_lo": (118, 124, 132),
        "tile_alt": (132, 146, 164),
        "wall_trim": (218, 228, 238),
        "facade": (146, 152, 162),
        "facade_hi": (182, 188, 198),
        "facade_lo": (84, 88, 98),
        "liquid": (34, 42, 58),
        "liquid_hot": (108, 196, 248),
        "liquid_crust": (18, 22, 32),
        "creep": (92, 128, 154),
        "vine": (116, 178, 224),
        "flora": (148, 228, 255),
        "accent": (126, 214, 255),
    },
    "floating-habitats": {
        "name": "Aetheris (Floating Habitats)",
        "ground": (24, 38, 62),
        "ground_hi": (36, 54, 84),
        "ground_lo": (16, 24, 42),
        "ground_alt": (44, 66, 98),
        "plateau": (112, 128, 146),
        "cliff_hi": (168, 184, 202),
        "cliff_mid": (118, 134, 152),
        "cliff_lo": (56, 68, 84),
        "cliff_rim": (216, 230, 244),
        "tile": (158, 170, 184),
        "tile_hi": (192, 204, 218),
        "tile_lo": (112, 124, 138),
        "tile_alt": (126, 150, 176),
        "wall_trim": (224, 204, 134),
        "facade": (136, 150, 166),
        "facade_hi": (172, 186, 202),
        "facade_lo": (78, 90, 106),
        "liquid": (46, 118, 176),
        "liquid_hot": (156, 228, 255),
        "liquid_crust": (26, 54, 92),
        "creep": (98, 162, 192),
        "vine": (132, 198, 236),
        "flora": (166, 238, 255),
        "accent": (124, 222, 255),
    },
    "abandoned": {
        "name": "Ashen (Abandoned)",
        "ground": (122, 118, 112),
        "ground_hi": (146, 140, 134),
        "ground_lo": (92, 88, 84),
        "ground_alt": (104, 108, 96),
        "plateau": (94, 90, 86),
        "cliff_hi": (142, 134, 126),
        "cliff_mid": (104, 98, 92),
        "cliff_lo": (54, 50, 46),
        "cliff_rim": (178, 170, 160),
        "tile": (134, 130, 124),
        "tile_hi": (164, 160, 152),
        "tile_lo": (94, 90, 86),
        "tile_alt": (124, 106, 98),
        "wall_trim": (182, 142, 128),
        "facade": (124, 118, 114),
        "facade_hi": (156, 150, 144),
        "facade_lo": (74, 70, 68),
        "liquid": (184, 72, 44),
        "liquid_hot": (244, 164, 82),
        "liquid_crust": (58, 36, 32),
        "creep": (118, 126, 86),
        "vine": (108, 134, 74),
        "flora": (224, 134, 98),
        "accent": (232, 148, 98),
    },
    "orbital": {
        "name": "Station-Sigma (Orbital)",
        "ground": (24, 28, 38),
        "ground_hi": (36, 42, 56),
        "ground_lo": (14, 16, 24),
        "ground_alt": (44, 48, 60),
        "plateau": (62, 60, 72),
        "cliff_hi": (118, 112, 124),
        "cliff_mid": (82, 76, 88),
        "cliff_lo": (38, 34, 44),
        "cliff_rim": (158, 152, 164),
        "tile": (116, 112, 124),
        "tile_hi": (146, 142, 156),
        "tile_lo": (78, 74, 86),
        "tile_alt": (132, 112, 98),
        "wall_trim": (188, 180, 174),
        "facade": (128, 118, 122),
        "facade_hi": (162, 150, 152),
        "facade_lo": (74, 66, 72),
        "liquid": (212, 102, 34),
        "liquid_hot": (255, 214, 96),
        "liquid_crust": (48, 34, 34),
        "creep": (88, 146, 134),
        "vine": (176, 122, 64),
        "flora": (118, 238, 224),
        "accent": (246, 174, 110),
    },
    "desert": {
        "name": "Khora Prime (Desert)",
        "ground": (196, 170, 122),
        "ground_hi": (218, 192, 142),
        "ground_lo": (166, 140, 96),
        "ground_alt": (172, 142, 100),
        "plateau": (144, 112, 76),
        "cliff_hi": (184, 142, 92),
        "cliff_mid": (142, 104, 64),
        "cliff_lo": (84, 58, 34),
        "cliff_rim": (218, 178, 124),
        "tile": (148, 138, 118),
        "tile_hi": (178, 168, 144),
        "tile_lo": (106, 98, 82),
        "tile_alt": (134, 116, 96),
        "wall_trim": (208, 186, 138),
        "facade": (146, 128, 102),
        "facade_hi": (178, 158, 128),
        "facade_lo": (92, 78, 60),
        "liquid": (186, 112, 42),
        "liquid_hot": (244, 194, 92),
        "liquid_crust": (92, 62, 36),
        "creep": (142, 122, 74),
        "vine": (146, 132, 74),
        "flora": (236, 196, 92),
        "accent": (238, 192, 96),
    },
}


class PixelCanvas:
    """512x384 authentic 16-bit terrain canvas with parallel collision mask."""

    def __init__(self, biome_key="volcanic", seed=1001, base_solid=False):
        if biome_key not in BIOMES:
            raise KeyError(f"Unknown biome palette: {biome_key}")
        self.biome = BIOMES[biome_key]
        self.biome_key = biome_key
        self.seed = seed
        self.rng = random.Random(seed)
        self.im = Image.new("RGB", (W, H), self.biome["ground"])
        self.mask = Image.new("L", (W, H), 255 if base_solid else 0)
        self.d = ImageDraw.Draw(self.im)
        self.md = ImageDraw.Draw(self.mask)
        if base_solid and biome_key in ("orbital", "floating-habitats"):
            self._paint_star_or_cloud_void()
        else:
            self._paint_organic_ground()

    def _paint_star_or_cloud_void(self):
        b = self.biome
        px = self.im.load()
        rng = self.rng
        base, hi, lo = b["ground"], b["ground_hi"], b["ground_lo"]
        for y in range(H):
            for x in range(W):
                r = rng.random()
                if r < 0.08:
                    px[x, y] = hi
                elif r < 0.20:
                    px[x, y] = lo
                elif self.biome_key == "floating-habitats":
                    w = math.sin(x * 0.03 + y * 0.05) + math.cos(y * 0.04)
                    if w > 0.7:
                        px[x, y] = b["ground_alt"]
        # Stars for orbital void or cloud wisps for floating habitats
        if self.biome_key == "orbital":
            for _ in range(180):
                sx = rng.randrange(2, W - 2)
                sy = rng.randrange(18, H - 2)
                px[sx, sy] = (224, 232, 248) if rng.random() < 0.4 else (138, 152, 184)
        else:
            for _ in range(42):
                cx = rng.randrange(20, W - 20)
                cy = rng.randrange(24, H - 20)
                rx, ry = rng.randint(16, 40), rng.randint(6, 14)
                self.d.ellipse((cx - rx, cy - ry, cx + rx, cy + ry), fill=shade(b["ground_alt"], 8))

    def _paint_organic_ground(self):
        b = self.biome
        px = self.im.load()
        rng = self.rng
        base, hi, lo = b["ground"], b["ground_hi"], b["ground_lo"]
        for y in range(H):
            for x in range(W):
                r = rng.random()
                if r < 0.14:
                    px[x, y] = hi
                elif r < 0.28:
                    px[x, y] = lo
                elif r < 0.34:
                    px[x, y] = shade(base, rng.randint(-6, 6))
        for _ in range(420):
            x = rng.randrange(4, W - 4)
            y = rng.randrange(18, H - 4)
            px[x, y] = hi
            px[x + 1, y] = hi
            px[x, y + 1] = lo
            px[x + 1, y + 1] = lo

    def paint_ground_patch(self, poly_pts, alt_rgb=None, edge_jitter=16, clear_mask=False):
        """Dithered organic terrain patch with soft noise falloff (walkable)."""
        b = self.biome
        col = alt_rgb or b["ground_alt"]
        hi = shade(col, 14)
        lo = shade(col, -16)
        pmask = Image.new("L", (W, H), 0)
        ImageDraw.Draw(pmask).polygon(poly_pts, fill=255)
        if clear_mask:
            self.md.polygon(poly_pts, fill=0)
        blurred = pmask.filter(ImageFilter.BoxBlur(9))
        ppx = blurred.load()
        px = self.im.load()
        rng = self.rng
        xs = [p[0] for p in poly_pts]
        ys = [p[1] for p in poly_pts]
        x0, x1 = max(0, int(min(xs)) - edge_jitter), min(W - 1, int(max(xs)) + edge_jitter)
        y0, y1 = max(16, int(min(ys)) - edge_jitter), min(H - 1, int(max(ys)) + edge_jitter)
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                v = ppx[x, y]
                if v > 20 and rng.random() * 255 < v:
                    r = rng.random()
                    px[x, y] = hi if r < 0.18 else (lo if r < 0.36 else col)

    def carve_organic_floor_polygon(self, poly_pts, use_alt=False):
        """Carve a clear walkable natural/rocky chamber from a base_solid=True canvas."""
        b = self.biome
        col = b["ground_alt"] if use_alt else b["ground"]
        hi = shade(col, 14)
        lo = shade(col, -14)
        self.md.polygon(poly_pts, fill=0)
        fmask = Image.new("L", (W, H), 0)
        ImageDraw.Draw(fmask).polygon(poly_pts, fill=255)
        fpx = fmask.load()
        px = self.im.load()
        rng = self.rng
        xs = [p[0] for p in poly_pts]
        ys = [p[1] for p in poly_pts]
        x0, x1 = max(0, int(min(xs))), min(W - 1, int(max(xs)))
        y0, y1 = max(16, int(min(ys))), min(H - 1, int(max(ys)))
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                if fpx[x, y]:
                    r = rng.random()
                    px[x, y] = hi if r < 0.15 else (lo if r < 0.30 else col)

    def draw_tiled_floor(self, rect, tile_size=16, variant="concrete", border_caution=False, clear_mask=True):
        """2.5D beveled 16x16 floor tileset matching 11.png / 15.png / 21.png."""
        x0, y0, x1, y1 = [int(v) for v in rect]
        b = self.biome
        base = b["tile_alt"] if variant == "alt" else b["tile"]
        hi = shade(base, 24)
        lo = shade(base, -26)
        seam = shade(base, -40)
        if clear_mask:
            self.md.rectangle((x0, y0, x1, y1), fill=0)

        self.d.rectangle((x0, y0, x1, y1), fill=base)
        rng = self.rng
        for ty in range(y0, y1, tile_size):
            for tx in range(x0, x1, tile_size):
                tx2 = min(x1, tx + tile_size - 1)
                ty2 = min(y1, ty + tile_size - 1)
                tint = shade(base, rng.randint(-6, 6))
                self.d.rectangle((tx, ty, tx2, ty2), fill=tint)
                self.d.line((tx, ty, tx2, ty), fill=hi)
                self.d.line((tx, ty, tx, ty2), fill=hi)
                self.d.line((tx, ty2, tx2, ty2), fill=seam)
                self.d.line((tx2, ty, tx2, ty2), fill=seam)
                if tx2 - tx >= 10 and ty2 - ty >= 10:
                    self.d.point((tx + 2, ty + 2), fill=lo)
                    self.d.point((tx2 - 2, ty + 2), fill=lo)
                    self.d.point((tx + 2, ty2 - 2), fill=lo)
                    self.d.point((tx2 - 2, ty2 - 2), fill=lo)
                    if rng.random() < 0.25:
                        cx = tx + rng.randint(4, max(4, tx2 - tx - 3))
                        cy = ty + rng.randint(4, max(4, ty2 - ty - 3))
                        self.d.point((cx, cy), fill=lo)

        if border_caution:
            self.draw_caution_strip((x0, y0, x1, min(y1, y0 + 4)))
            self.draw_caution_strip((x0, max(y0, y1 - 4), x1, y1))

    def draw_tiled_polygon(self, poly_pts, tile_size=16, variant="concrete", clear_mask=True):
        """Beveled 16x16 floor tileset clipped strictly to an irregular/chamfered polygon."""
        b = self.biome
        base = b["tile_alt"] if variant == "alt" else b["tile"]
        hi = shade(base, 24)
        lo = shade(base, -26)
        seam = shade(base, -40)
        if clear_mask:
            self.md.polygon(poly_pts, fill=0)
        tmask = Image.new("L", (W, H), 0)
        ImageDraw.Draw(tmask).polygon(poly_pts, fill=255)
        tmp = self.im.copy()
        td = ImageDraw.Draw(tmp)
        xs = [p[0] for p in poly_pts]
        ys = [p[1] for p in poly_pts]
        x0, y0, x1, y1 = int(min(xs)), int(min(ys)), int(max(xs)), int(max(ys))
        td.rectangle((x0, y0, x1, y1), fill=base)
        rng = self.rng
        for ty in range(y0, y1, tile_size):
            for tx in range(x0, x1, tile_size):
                tx2 = min(x1, tx + tile_size - 1)
                ty2 = min(y1, ty + tile_size - 1)
                tint = shade(base, rng.randint(-6, 6))
                td.rectangle((tx, ty, tx2, ty2), fill=tint)
                td.line((tx, ty, tx2, ty), fill=hi)
                td.line((tx, ty, tx, ty2), fill=hi)
                td.line((tx, ty2, tx2, ty2), fill=seam)
                td.line((tx2, ty, tx2, ty2), fill=seam)
                if tx2 - tx >= 10 and ty2 - ty >= 10:
                    td.point((tx + 2, ty + 2), fill=lo)
                    td.point((tx2 - 2, ty + 2), fill=lo)
                    td.point((tx + 2, ty2 - 2), fill=lo)
                    td.point((tx2 - 2, ty2 - 2), fill=lo)
        self.im.paste(tmp, (0, 0), tmask)
        self.d.polygon(poly_pts, outline=b["wall_trim"])

    def draw_grate_bay(self, rect):
        """Slatted industrial metal grate floor (15.png / 17.png)."""
        x0, y0, x1, y1 = [int(v) for v in rect]
        b = self.biome
        dark = shade(b["tile"], -46)
        rib = shade(b["tile"], 18)
        rim = shade(b["tile"], -20)
        self.d.rectangle((x0, y0, x1, y1), fill=dark, outline=rim)
        for y in range(y0, y1, 16):
            for x in range(x0 + 2, x1 - 1, 4):
                self.d.line((x, min(y + 1, y1), x, min(y + 14, y1 - 1)), fill=rib, width=1)
                self.d.line((x + 1, min(y + 1, y1), x + 1, min(y + 14, y1 - 1)), fill=shade(rib, -28), width=1)
            self.d.line((x0, y, x1, y), fill=rim)

    def draw_conveyor_belt(self, rect, horizontal=True):
        """Factory conveyor belt with rollers & directional hazard chevrons (walkable)."""
        x0, y0, x1, y1 = [int(v) for v in rect]
        self.d.rectangle((x0, y0, x1, y1), fill=(44, 48, 54), outline=(112, 118, 126))
        if horizontal:
            for x in range(x0 + 4, x1 - 3, 6):
                self.d.line((x, y0 + 2, x, y1 - 2), fill=(76, 82, 90), width=2)
                self.d.point((x + 2, (y0 + y1) // 2), fill=(224, 178, 62))
        else:
            for y in range(y0 + 4, y1 - 3, 6):
                self.d.line((x0 + 2, y, x1 - 2, y), fill=(76, 82, 90), width=2)
                self.d.point(((x0 + x1) // 2, y + 2), fill=(224, 178, 62))

    def draw_caution_strip(self, rect):
        """Diagonal black/yellow hazard stripe matching 15.png / 21.png."""
        x0, y0, x1, y1 = [int(v) for v in rect]
        px = self.im.load()
        for y in range(max(0, y0), min(H, y1 + 1)):
            for x in range(max(0, x0), min(W, x1 + 1)):
                px[x, y] = (206, 174, 42) if ((x + y) // 4) % 2 == 0 else (28, 28, 26)

    def draw_stairs(self, rect, horizontal=True):
        """Recessed 3D stairwell treads matching 11.png / 13.png."""
        x0, y0, x1, y1 = [int(v) for v in rect]
        b = self.biome
        self.d.rectangle((x0, y0, x1, y1), fill=shade(b["tile"], -38), outline=shade(b["tile"], 12))
        if horizontal:
            for i, y in enumerate(range(y0 + 2, y1 - 2, 4)):
                col = shade(b["tile"], 14 - i * 3)
                self.d.rectangle((x0 + 2, y, x1 - 2, min(y1 - 2, y + 2)), fill=col)
                self.d.line((x0 + 2, min(y1 - 1, y + 3), x1 - 2, min(y1 - 1, y + 3)), fill=(26, 26, 28))
        else:
            for i, x in enumerate(range(x0 + 2, x1 - 2, 4)):
                col = shade(b["tile"], 14 - i * 3)
                self.d.rectangle((x, y0 + 2, min(x1 - 2, x + 2), y1 - 2), fill=col)
                self.d.line((min(x1 - 1, x + 3), y0 + 2, min(x1 - 1, x + 3), y1 - 2), fill=(26, 26, 28))

    def draw_wall_segment(self, rect, door_gaps=(), solid=True):
        """2.5D MMF wall: jet-black cap + metallic trim + textured front masonry facade + drop shadow."""
        x0, y0, x1, y1 = [int(v) for v in rect]
        b = self.biome
        is_horiz = (x1 - x0) >= (y1 - y0)

        segs = [(x0, y0, x1, y1)]
        for gx0, gy0, gx1, gy1 in door_gaps:
            next_segs = []
            for sx0, sy0, sx1, sy1 in segs:
                if is_horiz and gy0 <= sy1 and gy1 >= sy0 and gx1 > sx0 and gx0 < sx1:
                    if gx0 > sx0 + 2:
                        next_segs.append((sx0, sy0, gx0, sy1))
                    if gx1 < sx1 - 2:
                        next_segs.append((gx1, sy0, sx1, sy1))
                elif (not is_horiz) and gx0 <= sx1 and gx1 >= sx0 and gy1 > sy0 and gy0 < sy1:
                    if gy0 > sy0 + 2:
                        next_segs.append((sx0, sy0, sx1, gy0))
                    if gy1 < sy1 - 2:
                        next_segs.append((sx0, gy1, sx1, sy1))
                else:
                    next_segs.append((sx0, sy0, sx1, sy1))
            segs = next_segs

        for sx0, sy0, sx1, sy1 in segs:
            if solid:
                self.md.rectangle((sx0, sy0, sx1, sy1), fill=255)
            if sy1 + 1 < H:
                self.d.rectangle((sx0 + 2, sy1 + 1, min(W - 1, sx1 + 2), min(H - 1, sy1 + 8)), fill=shade(b["tile_lo"], -18))
            if is_horiz:
                cap_h = max(4, min(7, (sy1 - sy0) // 2))
                self.d.rectangle((sx0, sy0, sx1, sy0 + cap_h), fill=(12, 14, 18), outline=b["wall_trim"])
                fy0, fy1 = sy0 + cap_h + 1, sy1
                if fy1 > fy0:
                    self.d.rectangle((sx0, fy0, sx1, fy1), fill=b["facade"], outline=b["facade_lo"])
                    self.d.line((sx0 + 1, fy0, sx1 - 1, fy0), fill=b["facade_hi"])
                    for bx in range(sx0 + 6, sx1 - 2, 8):
                        self.d.line((bx, fy0 + 1, bx, fy1 - 1), fill=b["facade_lo"])
                        self.d.point((min(sx1 - 1, bx + 2), fy0 + 2), fill=b["facade_hi"])
                    self.d.line((sx0, fy1, sx1, fy1), fill=b["facade_lo"])
            else:
                self.d.rectangle((sx0, sy0, sx1, max(sy0, sy1 - 4)), fill=(12, 14, 18), outline=b["wall_trim"])
                self.d.rectangle((sx0, max(sy0, sy1 - 4), sx1, sy1), fill=b["facade"], outline=b["facade_lo"])
                self.d.line((sx0 + 1, sy0 + 1, sx0 + 1, max(sy0 + 1, sy1 - 5)), fill=shade(b["wall_trim"], -40))

    def draw_cliff_mass(self, poly_pts, face_h=18, solid=True, add_vines=False):
        """Sculpted 3/4 rocky plateau + multi-row cobblestone cliff face + boulders."""
        b = self.biome
        rng = self.rng
        if solid:
            self.md.polygon(poly_pts, fill=255)
            face_poly = [(x, min(H - 1, y + face_h)) for x, y in poly_pts]
            self.md.polygon(face_poly, fill=255)

        xs = [p[0] for p in poly_pts]
        ys = [p[1] for p in poly_pts]
        x0, x1 = max(0, int(min(xs)) - 2), min(W - 1, int(max(xs)) + 2)
        y0, y1 = max(0, int(min(ys)) - 2), min(H - 1, int(max(ys)) + face_h + 4)

        top_mask = Image.new("L", (W, H), 0)
        ImageDraw.Draw(top_mask).polygon(poly_pts, fill=255)
        tpx = top_mask.load()

        px = self.im.load()
        south_y = {}
        for x in range(x0, x1 + 1):
            last_y = None
            for y in range(max(0, y0), min(H - 1, int(max(ys)) + 1)):
                if tpx[x, y]:
                    last_y = y
            if last_y is not None:
                south_y[x] = last_y

        for x, sy in south_y.items():
            if sy + 2 < H and tpx[x, min(H - 1, sy + 3)] == 0:
                fh = face_h + int(math.sin(x * 0.19) * 2)
                for dy in range(1, fh + 5):
                    yy = sy + dy
                    if yy >= H:
                        break
                    if dy > fh:
                        px[x, yy] = shade(px[x, yy], -26)
                    else:
                        px[x, yy] = b["cliff_lo"]

        cols_sorted = sorted(south_y.keys())
        if cols_sorted:
            band_step = 4
            for row_off in range(2, max(3, face_h - 1), band_step):
                x_cur = cols_sorted[0] + rng.randint(0, 3)
                while x_cur <= cols_sorted[-1]:
                    sy = south_y.get(x_cur)
                    if sy is not None and sy + 2 < H and tpx[x_cur, min(H - 1, sy + 3)] == 0:
                        fh = face_h + int(math.sin(x_cur * 0.19) * 2)
                        if row_off < fh - 1:
                            rw = rng.randint(3, 5)
                            rh = rng.randint(3, 5)
                            cy_rock = sy + row_off
                            t_band = row_off / max(1, fh)
                            base_c = (
                                b["cliff_hi"]
                                if t_band < 0.38
                                else (b["cliff_mid"] if t_band < 0.72 else shade(b["cliff_mid"], -16))
                            )
                            base_c = shade(base_c, rng.randint(-10, 10))
                            self.d.ellipse(
                                (x_cur - rw, cy_rock - rh // 2, x_cur + rw, cy_rock + rh),
                                fill=base_c,
                                outline=b["cliff_lo"],
                            )
                            self.d.arc(
                                (x_cur - rw + 1, cy_rock - rh // 2 + 1, x_cur + rw - 1, cy_rock + rh - 1),
                                195,
                                345,
                                fill=b["cliff_rim"],
                            )
                    x_cur += rng.randint(4, 7)

            for x, sy in south_y.items():
                if sy + 2 < H and tpx[x, min(H - 1, sy + 3)] == 0:
                    px[x, sy] = b["cliff_rim"]
                    if sy + 1 < H:
                        px[x, sy + 1] = b["cliff_hi"]

        p_base = b["plateau"]
        p_hi = shade(p_base, 14)
        p_lo = shade(p_base, -14)
        for y in range(max(0, y0), min(H, int(max(ys)) + 1)):
            for x in range(max(0, x0), min(W, x1 + 1)):
                if tpx[x, y]:
                    edge = (y > 0 and tpx[x, y - 1] == 0) or (y + 1 < H and tpx[x, y + 1] == 0)
                    if edge:
                        px[x, y] = b["cliff_rim"]
                    else:
                        r = rng.random()
                        px[x, y] = p_hi if r < 0.16 else (p_lo if r < 0.34 else p_base)

        if cols_sorted:
            for _ in range(max(4, (x1 - x0) // 24)):
                bx = rng.choice(cols_sorted)
                by = min(H - 5, south_y[bx] + face_h + rng.randint(0, 4))
                self.draw_boulder_cluster(bx, by, count=rng.randint(2, 4), solid=False)

        if add_vines:
            for _ in range(max(3, (x1 - x0) // 32)):
                vx = rng.randint(x0 + 8, max(x0 + 9, x1 - 8))
                vy = rng.randint(max(18, y0 + 6), max(20, int(max(ys)) - 6))
                if vy < H and tpx[vx, vy]:
                    self.draw_vine_flora(vx, vy)

    def draw_crater_rim(self, cx, cy, rx, ry, thickness=12, solid=True):
        """Lunar / volcanic circular crater rim wall with sunlit & shadowed arcs."""
        b = self.biome
        if solid:
            self.md.ellipse((cx - rx, cy - ry, cx + rx, cy + ry), fill=255)
            self.md.ellipse((cx - rx + thickness, cy - ry + thickness, cx + rx - thickness, cy + ry - thickness), fill=0)
        self.d.ellipse((cx - rx, cy - ry, cx + rx, cy + ry), fill=b["cliff_mid"], outline=b["cliff_lo"])
        self.d.arc((cx - rx + 1, cy - ry + 1, cx + rx - 1, cy + ry - 1), 195, 345, fill=b["cliff_rim"], width=2)
        self.d.ellipse(
            (cx - rx + thickness, cy - ry + thickness, cx + rx - thickness, cy + ry - thickness),
            fill=b["ground_lo"],
            outline=b["cliff_lo"],
        )

    def draw_boulder_cluster(self, cx, cy, count=3, solid=False):
        b = self.biome
        rng = self.rng
        for _ in range(count):
            rx = cx + rng.randint(-6, 6)
            ry = cy + rng.randint(-3, 3)
            rad = rng.randint(2, 4)
            self.d.ellipse((rx - rad, ry - rad + 1, rx + rad, ry + rad + 1), fill=b["cliff_lo"])
            self.d.ellipse((rx - rad, ry - rad, rx + rad, ry + rad), fill=b["cliff_mid"], outline=b["cliff_lo"])
            self.d.arc((rx - rad + 1, ry - rad + 1, rx + rad - 1, ry + rad - 1), 190, 340, fill=b["cliff_hi"])
            if solid:
                self.md.ellipse((rx - rad, ry - rad, rx + rad, ry + rad), fill=255)

    def draw_vine_flora(self, cx, cy):
        b = self.biome
        rng = self.rng
        pts = [(cx, cy)]
        for _ in range(5):
            nx = max(4, min(W - 4, pts[-1][0] + rng.randint(-9, 9)))
            ny = max(18, min(H - 4, pts[-1][1] + rng.randint(-6, 6)))
            pts.append((nx, ny))
        for i in range(len(pts) - 1):
            self.d.line((pts[i], pts[i + 1]), fill=b["vine"], width=1)
        self.d.ellipse((cx - 3, cy - 3, cx + 3, cy + 3), fill=b["flora"], outline=shade(b["flora"], -55))
        self.d.point((cx - 1, cy - 1), fill=(255, 255, 255))

    def draw_liquid_chasm(self, poly_pts, crust_islands=(), solid=True):
        """Glowing magma river, harbor water, acid bog, or turquoise energy pool."""
        b = self.biome
        rng = self.rng
        if solid:
            self.md.polygon(poly_pts, fill=255)
        lmask = Image.new("L", (W, H), 0)
        ImageDraw.Draw(lmask).polygon(poly_pts, fill=255)
        lpx = lmask.load()
        px = self.im.load()
        xs = [p[0] for p in poly_pts]
        ys = [p[1] for p in poly_pts]
        for y in range(max(16, int(min(ys))), min(H, int(max(ys)) + 1)):
            for x in range(max(0, int(min(xs))), min(W, int(max(xs)) + 1)):
                if lpx[x, y]:
                    near_edge = (
                        lpx[max(0, x - 2), y] == 0
                        or lpx[min(W - 1, x + 2), y] == 0
                        or lpx[x, max(0, y - 2)] == 0
                        or lpx[x, min(H - 1, y + 2)] == 0
                    )
                    if near_edge:
                        px[x, y] = b["liquid_crust"]
                    else:
                        wave = math.sin(x * 0.12 + y * 0.08) + math.cos(y * 0.16 - x * 0.05)
                        px[x, y] = b["liquid_hot"] if wave > 1.15 else (shade(b["liquid"], 20) if wave > 0.2 else b["liquid"])
                        if rng.random() < 0.08:
                            px[x, y] = b["liquid_hot"]
        for isl in crust_islands:
            self.d.polygon(isl, fill=b["liquid_crust"], outline=shade(b["cliff_hi"], -20))

    def draw_bridge_abutment(self, rect_1024, clear_if_walkable=False):
        """Concrete/steel bridgeheads & hazard trim framing a runtime dynamic `bridges` span."""
        x0, y0, x1, y1 = [int(v // 2) for v in rect_1024]
        horiz = (x1 - x0) >= (y1 - y0)
        if clear_if_walkable:
            self.md.rectangle((x0, y0, x1, y1), fill=0)
        if horiz:
            self.draw_caution_strip((max(0, x0 - 4), y0, x0, y1))
            self.draw_caution_strip((x1, y0, min(W - 1, x1 + 4), y1))
        else:
            self.draw_caution_strip((x0, max(16, y0 - 4), x1, y0))
            self.draw_caution_strip((x0, y1, x1, min(H - 1, y1 + 4)))

    def draw_turret_pad(self, x_1024, y_1024):
        """Recessed octagonal floor pad visually anchoring a runtime `powerTurrets` node."""
        cx, cy = int(x_1024 // 2), int(y_1024 // 2)
        b = self.biome
        r = 10
        self.d.rectangle((cx - r, cy - r, cx + r, cy + r), fill=shade(b["tile"], -20), outline=b["accent"])
        self.d.rectangle((cx - r + 3, cy - r + 3, cx + r - 3, cy + r - 3), fill=(26, 32, 38), outline=b["tile_hi"])

    def draw_creep_breach(self, cx, cy, rx, ry, vines=True):
        b = self.biome
        rng = self.rng
        pts = []
        for i in range(14):
            a = (i / 14.0) * math.tau
            rad_x = rx * (0.72 + rng.random() * 0.38)
            rad_y = ry * (0.72 + rng.random() * 0.38)
            pts.append((int(cx + math.cos(a) * rad_x), int(cy + math.sin(a) * rad_y)))
        self.d.polygon(pts, fill=b["creep"], outline=shade(b["creep"], -38))
        for _ in range(12):
            fx = cx + rng.randint(-max(2, rx // 2), max(2, rx // 2))
            fy = cy + rng.randint(-max(2, ry // 2), max(2, ry // 2))
            self.d.ellipse((fx - 2, fy - 2, fx + 2, fy + 2), fill=shade(b["creep"], 28))
        if vines:
            self.draw_vine_flora(cx, cy)

    def draw_helipad(self, cx, cy, r=20):
        b = self.biome
        col = shade(b["tile_hi"], 18)
        self.d.rectangle((cx - r, cy - r, cx + r, cy + r), fill=shade(b["tile"], -12), outline=col)
        self.d.ellipse((cx - r + 4, cy - r + 4, cx + r - 4, cy + r - 4), outline=col, width=2)
        self.d.line((cx - 7, cy - 8, cx - 7, cy + 8), fill=col, width=2)
        self.d.line((cx + 7, cy - 8, cx + 7, cy + 8), fill=col, width=2)
        self.d.line((cx - 7, cy, cx + 7, cy), fill=col, width=2)

    def draw_parked_apc(self, cx, cy, solid=True):
        self.d.rectangle((cx - 10, cy - 7, cx + 11, cy + 8), fill=(32, 34, 30))
        self.d.rectangle((cx - 9, cy - 7, cx + 9, cy + 6), fill=(154, 146, 118), outline=(74, 68, 52))
        self.d.rectangle((cx - 5, cy - 5, cx + 4, cy + 4), fill=(184, 176, 146), outline=(104, 96, 76))
        self.d.rectangle((cx + 4, cy - 3, cx + 8, cy + 3), fill=(48, 54, 58))
        if solid:
            self.md.rectangle((cx - 10, cy - 8, cx + 10, cy + 7), fill=255)

    def draw_conduit_line(self, pts, glowing=True):
        b = self.biome
        for i in range(len(pts) - 1):
            self.d.line((pts[i], pts[i + 1]), fill=(36, 42, 48), width=3)
            if glowing:
                self.d.line((pts[i], pts[i + 1]), fill=b["accent"], width=1)

    def finalize(self, hud_solid=True):
        if hud_solid:
            self.d.rectangle((0, 0, W - 1, 15), fill=(18, 26, 22))
            self.d.line((0, 15, W - 1, 15), fill=shade(self.biome["accent"], -40))
            self.md.rectangle((0, 0, W - 1, 15), fill=255)
        return (
            self.im.resize((OUT_W, OUT_H), Image.Resampling.NEAREST),
            self.mask.resize((OUT_W, OUT_H), Image.Resampling.NEAREST),
        )


def pack_mask_lsb(mask_1024):
    """Pack 1024x768 grayscale/binary Image into exact 98,304 LSB-first bytes."""
    bin_mask = mask_1024.convert("1")
    raw = bin_mask.tobytes()
    bits = raw.translate(BIT_REV)
    assert len(bits) == 98304, f"Expected 98304 bytes, got {len(bits)}"
    return bits


def validate_mask(mask_l, clear_checkpoints):
    """Verify binary values, solid y<32 HUD band, and >=18px clear checkpoint disks."""
    px = mask_l.load()
    for y in range(32):
        for x in range(OUT_W):
            if px[x, y] != 255:
                raise AssertionError(f"HUD row y={y} x={x} is not solid (got {px[x, y]})")
    for idx, cp in enumerate(clear_checkpoints):
        cx, cy = int(cp["x"]), int(cp["y"])
        r = int(cp.get("radius", 18))
        r2 = r * r
        label = cp.get("label", idx)
        for dy in range(-r, r + 1):
            for dx in range(-r, r + 1):
                if dx * dx + dy * dy > r2:
                    continue
                x, y = cx + dx, cy + dy
                if not (0 <= x < OUT_W and 0 <= y < OUT_H):
                    raise AssertionError(f"Checkpoint {label} out of bounds at ({x}, {y})")
                if px[x, y] != 0:
                    raise AssertionError(
                        f"Checkpoint {label} ({cx},{cy}) r={r} blocked at ({x},{y})"
                    )


def export_terrain(
    out_dir,
    terrain_id,
    display_name,
    biome_key,
    archetype_id,
    loop_id,
    flow_id,
    seed,
    canvas,
    zones,
    clear_checkpoints,
    breaches=(),
    override_mask_1024=None,
    notes="",
):
    """Render, verify, and deterministically export terrain.png, collision.png, geometry.json, terrain.js."""
    out_dir = Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    img_1024, mask_1024 = canvas.finalize(hud_solid=True)
    if override_mask_1024 is not None:
        mask_l = override_mask_1024.convert("L").point(lambda p: 255 if p >= 128 else 0, mode="L")
        # Ensure HUD top 32px always forced solid
        ImageDraw.Draw(mask_l).rectangle((0, 0, OUT_W - 1, 31), fill=255)
    else:
        mask_l = mask_1024.convert("L").point(lambda p: 255 if p >= 128 else 0, mode="L")

    validate_mask(mask_l, clear_checkpoints)
    bits = pack_mask_lsb(mask_l)

    img_1024.save(out_dir / "terrain.png", format="PNG", optimize=False)
    mask_l.save(out_dir / "collision.png", format="PNG", optimize=False)

    geometry = {
        "schemaVersion": 2,
        "id": terrain_id,
        "name": display_name,
        "biome": biome_key,
        "archetypeId": archetype_id,
        "loopId": loop_id,
        "flowId": flow_id,
        "width": OUT_W,
        "height": OUT_H,
        "seed": seed,
        "hudExclusionHeight": 32,
        "zones": zones,
        "breaches": list(breaches),
        "clearCheckpoints": clear_checkpoints,
        "collisionContract": "1024x768 binary mask (0 clear, 255 blocked), y < 32 HUD solid, >=18px clear disk on every clearCheckpoints entry.",
    }
    if notes:
        geometry["notes"] = notes

    (out_dir / "geometry.json").write_text(json.dumps(geometry, indent=2) + "\n", encoding="utf-8")

    metadata = {
        "id": terrain_id,
        "name": display_name,
        "width": OUT_W,
        "height": OUT_H,
        "image": f"assets/custom/{terrain_id}/terrain.png",
        "mask": base64.b64encode(bits).decode("ascii"),
        "provenance": f"v2 2.5D pixel-art engine ({biome_key}, {archetype_id}, {flow_id}), deterministic seed {seed}; no recovered pixels.",
    }
    (out_dir / "terrain.js").write_text(
        "'use strict';\nwindow.TriumphTerrains=Object.freeze({...window.TriumphTerrains,'"
        + terrain_id
        + "':"
        + json.dumps(metadata, separators=(",", ":"))
        + "});\n",
        encoding="utf-8",
    )
    return geometry

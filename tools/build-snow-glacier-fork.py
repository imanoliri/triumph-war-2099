"""Snow M2 Polar Research Compound (snow-glacier-fork) — v2 2.5D Pixel-Art Upgrade.

Renders authentic 16-bit 512x384 -> 1024x768 2.5D pixel-art via
tools/pixel_terrain_engine.py (`snow` biome) while preserving the exact verified
TRI-123 collision mask, breach widths, and clearCheckpoints.
"""
from pathlib import Path
import sys
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT / "tools") not in sys.path:
    sys.path.insert(0, str(ROOT / "tools"))

import pixel_terrain_engine as pe

TERRAIN_ID = "snow-glacier-fork"
DISPLAY_NAME = "Polar Research Compound"
ARCHETYPE_ID = "arch-compound-breach"
LOOP_ID = "loop-vault-heist"
FLOW_ID = "flow-diagonal-sw-ne"
SEED = 12302


def chamfer_polygon(x0, y0, x1, y1, c=6):
    rx1, ry1 = x1 - 1, y1 - 1
    return [
        (x0 + c, y0), (rx1 - c, y0),
        (rx1, y0 + c), (rx1, ry1 - c),
        (rx1 - c, ry1), (x0 + c, ry1),
        (x0, ry1 - c), (x0, y0 + c),
    ]


def build(out_dir: Path):
    # 1. Preserve exact verified 1024x768 binary collision mask
    mask = Image.new("1", (1024, 768), 0)
    md = ImageDraw.Draw(mask)

    outer_rects = [
        [0, 0, 1024, 48],
        [0, 720, 1024, 768],
        [0, 48, 32, 720],
        [992, 48, 1024, 720],
    ]
    west_bulkhead = [
        [300, 48, 336, 96],
        [300, 204, 336, 360],
        [300, 408, 336, 556],
        [300, 614, 336, 720],
    ]
    interior_partitions = [
        [336, 248, 496, 272],
        [600, 248, 694, 272],
        [336, 484, 496, 508],
        [600, 484, 694, 508],
    ]
    interior_islands = [
        [446, 138, 478, 172],
        [432, 362, 468, 394],
    ]
    east_bulkhead = [
        [694, 48, 730, 336],
        [694, 424, 730, 720],
    ]
    vault_baffles = [
        [730, 232, 864, 256],
        [730, 500, 864, 524],
    ]
    spire_polys = [
        chamfer_polygon(162, 210, 204, 258, c=6),
        chamfer_polygon(162, 502, 204, 550, c=6),
    ]

    all_structural_rects = west_bulkhead + interior_partitions + interior_islands + east_bulkhead + vault_baffles
    for x0, y0, x1, y1 in outer_rects + all_structural_rects:
        md.rectangle((x0, y0, x1 - 1, y1 - 1), fill=1)
    for poly in spire_polys:
        md.polygon(poly, fill=1)

    # 2. Paint 512x384 2.5D Pixel-Art Compound & Glacier Cliffs aligned 1:2 with collision mask
    pc = pe.PixelCanvas("snow", seed=SEED)
    pc.paint_ground_patch([(22, 44), (144, 40), (148, 340), (22, 344)], alt_rgb=(176, 202, 218))
    pc.draw_helipad(48, 190, r=18)

    # Central Research Facility tiled decking (x: 158..356 -> 316..712)
    pc.draw_tiled_floor((158, 24, 356, 360), tile_size=16, variant="concrete", clear_mask=False)
    pc.draw_tiled_floor((170, 128, 346, 244), tile_size=16, variant="alt", clear_mask=False)
    pc.draw_grate_bay((184, 36, 224, 72))
    pc.draw_grate_bay((244, 270, 326, 330))
    pc.draw_stairs((150, 180, 168, 204), horizontal=False)
    pc.draw_caution_strip((150, 48, 168, 52))
    pc.draw_caution_strip((150, 102, 168, 106))
    pc.draw_caution_strip((150, 278, 168, 282))
    pc.draw_caution_strip((150, 307, 168, 311))

    # East Vault Deck (x: 356..432 -> 712..864) + East Glacier Ridge (432..496)
    pc.draw_tiled_floor((356, 24, 432, 360), tile_size=16, variant="alt", clear_mask=False)
    pc.draw_grate_bay((376, 152, 424, 228))
    pc.draw_caution_strip((347, 168, 365, 172))
    pc.draw_caution_strip((347, 208, 365, 212))
    pc.paint_ground_patch([(434, 40), (496, 40), (496, 348), (434, 348)], alt_rgb=(168, 196, 214))

    # Exterior perimeter glaciers (top/bottom/sides visual cliffs inside outer_rects)
    pc.draw_wall_segment((0, 0, 511, 23), solid=False)
    pc.draw_wall_segment((0, 360, 511, 383), solid=False)
    pc.draw_wall_segment((0, 24, 15, 359), solid=False)
    pc.draw_wall_segment((496, 24, 511, 359), solid=False)

    # Zone 1 ice spires
    for poly in spire_polys:
        pc.draw_cliff_mass([(p[0] // 2, p[1] // 2) for p in poly], face_h=8, solid=False, add_vines=False)

    # 2.5D Structural Masonry Walls + Vault Console
    for x0, y0, x1, y1 in all_structural_rects:
        pc.draw_wall_segment((x0 // 2, y0 // 2, x1 // 2 - 1, y1 // 2 - 1), solid=False)

    pc.draw_conduit_line([(320, 55), (355, 55), (355, 190)], glowing=True)
    pc.draw_creep_breach(300, 74, 14, 10, vines=False)

    clear_checkpoints = [
        {"label": "commander-1", "x": 68, "y": 330, "radius": 18},
        {"label": "commander-2", "x": 68, "y": 365, "radius": 18},
        {"label": "commander-3", "x": 68, "y": 400, "radius": 18},
        {"label": "commander-4", "x": 68, "y": 435, "radius": 18},
        {"label": "soldier-1", "x": 102, "y": 315, "radius": 18},
        {"label": "soldier-2", "x": 102, "y": 350, "radius": 18},
        {"label": "soldier-3", "x": 102, "y": 385, "radius": 18},
        {"label": "soldier-4", "x": 102, "y": 420, "radius": 18},
        {"label": "soldier-5", "x": 102, "y": 455, "radius": 18},
        {"label": "soldier-6", "x": 134, "y": 385, "radius": 18},
        {"label": "sniper-1", "x": 134, "y": 315, "radius": 18},
        {"label": "sniper-2", "x": 134, "y": 455, "radius": 18},
        {"label": "gunner-1", "x": 134, "y": 350, "radius": 18},
        {"label": "gunner-2", "x": 134, "y": 420, "radius": 18},
        {"label": "support-troops-1", "x": 248, "y": 120, "radius": 18},
        {"label": "support-troops-2", "x": 548, "y": 380, "radius": 18},
        {"label": "pickup-plasma", "x": 248, "y": 170, "radius": 18},
        {"label": "pickup-grenade", "x": 405, "y": 565, "radius": 18},
        {"label": "pickup-flame", "x": 465, "y": 650, "radius": 18},
        {"label": "pickup-blitz", "x": 805, "y": 380, "radius": 18},
        {"label": "breach-north-loading", "x": 318, "y": 150, "radius": 18},
        {"label": "breach-door-427-center", "x": 318, "y": 384, "radius": 18},
        {"label": "breach-door-427-west", "x": 276, "y": 384, "radius": 18},
        {"label": "breach-door-427-east", "x": 360, "y": 384, "radius": 18},
        {"label": "breach-wall-301-center", "x": 318, "y": 585, "radius": 18},
        {"label": "breach-wall-301-west", "x": 276, "y": 585, "radius": 18},
        {"label": "breach-wall-301-east", "x": 360, "y": 585, "radius": 18},
        {"label": "pass-north-interior", "x": 548, "y": 260, "radius": 18},
        {"label": "pass-south-interior", "x": 548, "y": 496, "radius": 18},
        {"label": "breach-laser-gate-center", "x": 712, "y": 380, "radius": 18},
        {"label": "breach-laser-gate-west", "x": 670, "y": 380, "radius": 18},
        {"label": "breach-laser-gate-east", "x": 754, "y": 380, "radius": 18},
        {"label": "telepad-armory", "x": 400, "y": 650, "radius": 18},
        {"label": "telepad-vault-flank", "x": 800, "y": 635, "radius": 18},
        {"label": "terminal-sec-override", "x": 640, "y": 110, "radius": 18},
        {"label": "terminal-vault-core", "x": 805, "y": 140, "radius": 18},
        {"label": "flower-1", "x": 405, "y": 195, "radius": 18},
        {"label": "flower-2", "x": 565, "y": 115, "radius": 18},
        {"label": "prop-canister-1", "x": 490, "y": 210, "radius": 18},
        {"label": "prop-canister-2", "x": 520, "y": 565, "radius": 18},
        {"label": "prop-drum-1", "x": 585, "y": 160, "radius": 18},
        {"label": "prop-drum-2", "x": 590, "y": 320, "radius": 18},
        {"label": "prop-drum-3", "x": 875, "y": 210, "radius": 18},
        {"label": "nest-1", "x": 640, "y": 645, "radius": 18},
        {"label": "nest-2", "x": 925, "y": 145, "radius": 18},
        {"label": "nest-3", "x": 925, "y": 625, "radius": 18},
        {"label": "brace-beetle-1", "x": 540, "y": 205, "radius": 18},
        {"label": "brace-beetle-2", "x": 635, "y": 380, "radius": 18},
        {"label": "brood-courier-pad-1", "x": 920, "y": 380, "radius": 18},
        {"label": "brood-courier-pad-2", "x": 920, "y": 195, "radius": 18},
        {"label": "brood-courier-pad-3", "x": 920, "y": 575, "radius": 18},
        {"label": "bug-1", "x": 395, "y": 130, "radius": 18},
        {"label": "bug-2", "x": 625, "y": 185, "radius": 18},
        {"label": "bug-3", "x": 385, "y": 325, "radius": 18},
        {"label": "bug-4", "x": 615, "y": 435, "radius": 18},
        {"label": "bug-5", "x": 565, "y": 625, "radius": 18},
        {"label": "bug-6", "x": 820, "y": 440, "radius": 18},
        {"label": "bug-7", "x": 915, "y": 290, "radius": 18},
    ]

    zones = [
        {"id": "zone-1-glacier-approach", "name": "West Exterior Glacier Approach", "bounds": [32, 48, 300, 720], "material": "glacier-snowfield"},
        {"id": "zone-2-polar-research-facility", "name": "Central Multi-Room Polar Research Facility", "bounds": [300, 48, 730, 720], "material": "metal-concrete-grid-plating"},
        {"id": "zone-3-comms-vault-ridge", "name": "East Comms Vault & Glacier Ridge", "bounds": [730, 48, 992, 720], "material": "vault-grates-and-ice-ridge"},
    ]
    breaches = [
        {"id": "north-loading-breach", "kind": "open", "bounds": [300, 96, 336, 204], "widthPx": 108},
        {"id": "central-airlock-door-427", "kind": "door", "object": 427, "at": [314, 408], "bounds": [300, 360, 336, 408], "widthPx": 48},
        {"id": "south-maintenance-wall-301", "kind": "breakable-wall", "object": 301, "at": [310, 555], "bounds": [300, 556, 336, 614], "widthPx": 58},
        {"id": "east-vault-laser-gate", "kind": "laser-gate", "terminalKey": "sec-override", "bounds": [704, 336, 720, 424], "widthPx": 88},
    ]

    pe.export_terrain(
        out_dir,
        TERRAIN_ID,
        DISPLAY_NAME,
        "snow",
        ARCHETYPE_ID,
        LOOP_ID,
        FLOW_ID,
        SEED,
        pc,
        zones,
        clear_checkpoints,
        breaches=breaches,
        override_mask_1024=mask,
        notes="Snow M2 upgraded onto 2.5D pixel-art engine while preserving TRI-123 collision geometry.",
    )
    print(f"Built {TERRAIN_ID} ({ARCHETYPE_ID}) in {out_dir}")


if __name__ == "__main__":
    out = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else ROOT / "assets/custom" / TERRAIN_ID
    build(out)

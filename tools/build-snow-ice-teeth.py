"""Snow M3 Glacier Cryo-Citadel (snow-ice-teeth) — v2 2.5D Pixel-Art Upgrade.

Renders authentic 16-bit 512x384 -> 1024x768 2.5D pixel-art via
tools/pixel_terrain_engine.py (`snow` biome) while preserving the exact verified
TRI-123 collision mask, curtain wall breaches, and clearCheckpoints.
"""
from pathlib import Path
import sys
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT / "tools") not in sys.path:
    sys.path.insert(0, str(ROOT / "tools"))

import pixel_terrain_engine as pe

TERRAIN_ID = "snow-ice-teeth"
DISPLAY_NAME = "Glacier Cryo-Citadel"
ARCHETYPE_ID = "arch-cavern-to-sanctum"
LOOP_ID = "loop-two-stage-boss-siege"
FLOW_ID = "flow-south-north"
SEED = 12303


def build(out_dir: Path):
    mask = Image.new("1", (1024, 768), 0)
    md = ImageDraw.Draw(mask)

    outer_rects = [
        [0, 0, 1024, 48],
        [0, 720, 1024, 768],
        [0, 48, 32, 720],
        [960, 48, 1024, 720],
        [270, 48, 960, 68],
        [270, 700, 960, 720],
    ]
    gorge_north_poly = [
        (32, 48), (269, 48), (269, 174), (252, 195), (206, 195),
        (184, 182), (144, 195), (96, 186), (62, 195), (32, 195),
    ]
    gorge_south_poly = [
        (32, 572), (66, 572), (104, 582), (152, 572), (192, 584),
        (246, 572), (269, 594), (269, 719), (32, 719),
    ]
    ice_fang_poly = [
        (212, 366), (238, 368), (244, 384), (236, 405), (210, 404), (205, 386),
    ]
    bastion_buttress_poly = [
        (270, 205), (397, 205), (404, 212), (404, 227), (397, 234), (270, 234),
    ]
    curtain_wall_rects = [
        [544, 68, 580, 100],
        [544, 158, 580, 336],
        [544, 424, 580, 700],
    ]
    crystal_nw_poly = [(680, 216), (720, 210), (727, 252), (688, 259)]
    crystal_sw_poly = [(680, 506), (720, 500), (727, 542), (688, 549)]

    for x0, y0, x1, y1 in outer_rects + curtain_wall_rects:
        md.rectangle((x0, y0, x1 - 1, y1 - 1), fill=1)
    for poly in [gorge_north_poly, gorge_south_poly, ice_fang_poly, bastion_buttress_poly, crystal_nw_poly, crystal_sw_poly]:
        md.polygon(poly, fill=1)

    # 2. Paint 512x384 2.5D Pixel-Art Gorge, Outer Bailey & Cryo Sanctum
    pc = pe.PixelCanvas("snow", seed=SEED)
    pc.paint_ground_patch([(22, 100), (132, 100), (132, 280), (22, 280)], alt_rgb=(176, 204, 220))
    pc.draw_helipad(44, 190, r=18)

    # Zone 2: Outer Bailey (x: 135..280, y: 34..349)
    pc.draw_tiled_floor((135, 34, 280, 349), tile_size=16, variant="concrete", clear_mask=False)
    pc.draw_grate_bay((156, 132, 210, 248))
    pc.draw_stairs((135, 178, 150, 206), horizontal=False)
    pc.draw_caution_strip((270, 168, 292, 172))
    pc.draw_caution_strip((270, 208, 292, 212))

    # Zone 3: Cryo-Sanctum Boss Arena (x: 280..480, y: 34..349)
    pc.draw_tiled_floor((280, 34, 480, 349), tile_size=16, variant="alt", clear_mask=False)
    pc.paint_ground_patch([(336, 70), (470, 70), (470, 314), (336, 314)], alt_rgb=(110, 146, 172))
    pc.draw_creep_breach(436, 192, 26, 22, vines=False)

    # Natural glacial cliffs
    for x0, y0, x1, y1 in outer_rects:
        pc.draw_wall_segment((x0 // 2, y0 // 2, max(x0 // 2, x1 // 2 - 1), max(y0 // 2, y1 // 2 - 1)), solid=False)
    for poly, fh in [(gorge_north_poly, 10), (gorge_south_poly, 10), (ice_fang_poly, 6)]:
        pc.draw_cliff_mass([(p[0] // 2, p[1] // 2) for p in poly], face_h=fh, solid=False)

    # Architectural Curtain Walls + Bastion
    for x0, y0, x1, y1 in curtain_wall_rects:
        pc.draw_wall_segment((x0 // 2, y0 // 2, x1 // 2 - 1, y1 // 2 - 1), solid=False)
    pc.draw_wall_segment((135, 102, 201, 117), solid=False)

    # Faceted Sanctum Ice Crystal Pillars
    for poly in [crystal_nw_poly, crystal_sw_poly]:
        pts2 = [(p[0] // 2, p[1] // 2) for p in poly]
        pc.draw_cliff_mass(pts2, face_h=6, solid=False)
        pc.d.polygon(pts2, fill=(96, 182, 222), outline=(216, 246, 255))

    pc.draw_conduit_line([(172, 65), (281, 65), (281, 190)], glowing=True)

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
        {"label": "gorge-north-lane", "x": 225, "y": 280, "radius": 18},
        {"label": "gorge-south-lane", "x": 225, "y": 490, "radius": 18},
        {"label": "support-troops-1", "x": 325, "y": 295, "radius": 18},
        {"label": "support-troops-2", "x": 325, "y": 505, "radius": 18},
        {"label": "pickup-plasma", "x": 375, "y": 385, "radius": 18},
        {"label": "terminal-citadel-gate", "x": 345, "y": 130, "radius": 18},
        {"label": "cannon-1", "x": 445, "y": 290, "radius": 18},
        {"label": "cannon-2", "x": 445, "y": 480, "radius": 18},
        {"label": "breach-wall-301-center", "x": 562, "y": 129, "radius": 18},
        {"label": "breach-wall-301-west", "x": 520, "y": 129, "radius": 18},
        {"label": "breach-wall-301-east", "x": 604, "y": 129, "radius": 18},
        {"label": "breach-laser-gate-center", "x": 562, "y": 380, "radius": 18},
        {"label": "breach-laser-gate-west", "x": 520, "y": 380, "radius": 18},
        {"label": "breach-laser-gate-east", "x": 604, "y": 380, "radius": 18},
        {"label": "telepad-bailey", "x": 325, "y": 635, "radius": 18},
        {"label": "telepad-perch", "x": 655, "y": 640, "radius": 18},
        {"label": "cryo-hazard-north", "x": 805, "y": 270, "radius": 18},
        {"label": "cryo-hazard-south", "x": 805, "y": 500, "radius": 18},
        {"label": "prop-canister-1", "x": 505, "y": 315, "radius": 18},
        {"label": "prop-canister-2", "x": 440, "y": 155, "radius": 18},
        {"label": "prop-drum-1", "x": 505, "y": 455, "radius": 18},
        {"label": "prop-drum-2", "x": 760, "y": 384, "radius": 18},
        {"label": "nest-1", "x": 895, "y": 145, "radius": 18},
        {"label": "nest-2", "x": 895, "y": 625, "radius": 18},
        {"label": "brace-beetle", "x": 490, "y": 385, "radius": 18},
        {"label": "brood-courier-pad-1", "x": 895, "y": 245, "radius": 18},
        {"label": "brood-courier-pad-2", "x": 895, "y": 525, "radius": 18},
        {"label": "brood-courier-pad-3", "x": 755, "y": 384, "radius": 18},
        {"label": "bug-1", "x": 385, "y": 265, "radius": 18},
        {"label": "bug-2", "x": 465, "y": 175, "radius": 18},
        {"label": "bug-3", "x": 460, "y": 595, "radius": 18},
        {"label": "bug-4", "x": 630, "y": 384, "radius": 18},
        {"label": "bug-5", "x": 775, "y": 165, "radius": 18},
        {"label": "bug-6", "x": 775, "y": 600, "radius": 18},
        {"label": "boss-cryo-matriarch", "x": 875, "y": 384, "radius": 18},
    ]

    zones = [
        {"id": "zone-1-ice-crag-gorge", "name": "West Ice-Crag Staging Gorge", "bounds": [32, 48, 270, 720], "material": "glacial-crags-and-snow-gorge"},
        {"id": "zone-2-outer-bailey", "name": "Central Fortified Outer Bailey", "bounds": [270, 68, 580, 700], "material": "fortress-stone-and-gun-deck"},
        {"id": "zone-3-cryo-sanctum", "name": "East Cryo-Sanctum Boss Arena", "bounds": [580, 68, 960, 700], "material": "subterranean-ice-cathedral"},
    ]
    breaches = [
        {"id": "north-curtain-wall-301", "kind": "breakable-wall", "object": 301, "at": [554, 99], "bounds": [544, 100, 580, 158], "widthPx": 58},
        {"id": "sanctum-laser-gate", "kind": "laser-gate", "terminalKey": "citadel-gate", "bounds": [554, 336, 570, 424], "widthPx": 88},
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
        notes="Snow M3 upgraded onto 2.5D pixel-art engine while preserving TRI-123 collision geometry.",
    )
    print(f"Built {TERRAIN_ID} ({ARCHETYPE_ID}) in {out_dir}")


if __name__ == "__main__":
    out = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else ROOT / "assets/custom" / TERRAIN_ID
    build(out)

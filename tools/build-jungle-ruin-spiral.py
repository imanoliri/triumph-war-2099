"""Verdantia M2 Sunken Ziggurat (jungle-ruin-spiral) — v2 2.5D Pixel-Art Overhaul.

Archetype: arch-concentric-citadel | Flow: flow-uturn-escape | Loop: loop-vault-heist
U-Turn Temple Heist: enter SW -> ascend West stairs -> sweep North gallery & East chamber ->
unlock Sanctum Laser Gate -> activate spiral-core triggering Core-Grab Alarm Reversal
(unlocks direct South escape door + spawns pursuit wave).
"""
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT / "tools") not in sys.path:
    sys.path.insert(0, str(ROOT / "tools"))

import pixel_terrain_engine as pe

TERRAIN_ID = "jungle-ruin-spiral"
DISPLAY_NAME = "Sunken Ziggurat Vault"
ARCHETYPE_ID = "arch-concentric-citadel"
LOOP_ID = "loop-compound-infiltration"
FLOW_ID = "flow-uturn-escape"
SEED = 25055


def build(out_dir: Path):
    pc = pe.PixelCanvas("jungle", seed=SEED)
    pc.draw_wall_segment((0, 0, 511, 20))
    pc.draw_wall_segment((0, 368, 511, 383))
    pc.draw_wall_segment((0, 20, 12, 368))
    pc.draw_wall_segment((500, 20, 511, 368))

    # Glowing turquoise temple energy moats framing West & East flanks
    pc.draw_liquid_chasm([(14, 138), (92, 138), (92, 232), (14, 232)], crust_islands=[[(34, 164), (72, 160), (74, 202), (32, 204)]])
    pc.draw_liquid_chasm([(420, 120), (498, 120), (498, 250), (420, 250)], crust_islands=[[(438, 162), (474, 158), (478, 204), (440, 208)]])

    # Outer Ziggurat Stepped Sandstone Platform
    pc.draw_tiled_floor((104, 34, 408, 350), tile_size=16, variant="concrete")
    pc.draw_stairs((106, 72, 132, 118), horizontal=False)
    pc.draw_stairs((232, 326, 280, 348), horizontal=True)

    # Inner Sanctuary Court (elevated altar floor)
    pc.draw_tiled_floor((176, 108, 336, 266), tile_size=16, variant="alt")
    pc.draw_caution_strip((176, 108, 336, 113))
    pc.draw_wall_segment((102, 32, 410, 44))
    pc.draw_wall_segment((102, 44, 112, 352), door_gaps=[(100, 74, 114, 116), (100, 276, 114, 316)])
    pc.draw_wall_segment((400, 44, 410, 352))
    pc.draw_wall_segment((102, 342, 410, 354), door_gaps=[(236, 340, 276, 356)])
    # Inner sanctuary walls: North open mouth (covered by laser gate?), East locked door, South escape door
    pc.draw_wall_segment((172, 104, 340, 116), door_gaps=[(236, 102, 276, 118)])
    pc.draw_wall_segment((172, 116, 182, 270))
    pc.draw_wall_segment((330, 116, 340, 270), door_gaps=[(328, 168, 342, 210)])
    pc.draw_wall_segment((172, 260, 340, 272), door_gaps=[(242, 258, 270, 274)])

    # Mossy temple cliff overhangs
    pc.draw_cliff_mass([(12, 20), (86, 20), (90, 68), (12, 74)], face_h=14, add_vines=True)
    pc.draw_cliff_mass([(422, 286), (500, 282), (500, 368), (422, 368)], face_h=14, add_vines=True)

    clear_checkpoints = [
        # SW Staging Apron
        {"label": "commander-1", "x": 88, "y": 544, "radius": 18},
        {"label": "commander-2", "x": 88, "y": 584, "radius": 18},
        {"label": "commander-3", "x": 88, "y": 624, "radius": 18},
        {"label": "commander-4", "x": 124, "y": 544, "radius": 18},
        {"label": "soldier-1", "x": 124, "y": 584, "radius": 18},
        {"label": "soldier-2", "x": 124, "y": 624, "radius": 18},
        {"label": "soldier-3", "x": 160, "y": 544, "radius": 18},
        {"label": "soldier-4", "x": 160, "y": 584, "radius": 18},
        {"label": "soldier-5", "x": 160, "y": 624, "radius": 18},
        {"label": "soldier-6", "x": 160, "y": 664, "radius": 18},
        {"label": "recon-1", "x": 124, "y": 664, "radius": 18},
        {"label": "recon-2", "x": 88, "y": 664, "radius": 18},
        {"label": "medic-1", "x": 160, "y": 504, "radius": 18},
        {"label": "medic-2", "x": 124, "y": 504, "radius": 18},
        # Ziggurat Perimeter Loop + Inner Sanctuary
        {"label": "west-south-entry", "x": 212, "y": 592, "radius": 18},
        {"label": "west-north-stairs", "x": 212, "y": 190, "radius": 18},
        {"label": "north-gallery-w", "x": 380, "y": 148, "radius": 18},
        {"label": "north-gallery-e", "x": 640, "y": 148, "radius": 18},
        {"label": "east-corridor-n", "x": 740, "y": 190, "radius": 18},
        {"label": "east-corridor-m", "x": 740, "y": 380, "radius": 18},
        {"label": "east-corridor-s", "x": 740, "y": 580, "radius": 18},
        {"label": "south-escape-door", "x": 512, "y": 532, "radius": 18},
        {"label": "south-outer-stairs", "x": 512, "y": 694, "radius": 18},
        {"label": "sanctuary-east-gate", "x": 670, "y": 380, "radius": 18},
        {"label": "sanctuary-north-arch", "x": 512, "y": 220, "radius": 18},
        # Pre-gate support & Outer terminal
        {"label": "support-troops-nw", "x": 276, "y": 190, "radius": 18},
        {"label": "support-troops-e", "x": 740, "y": 300, "radius": 18},
        {"label": "pickup-plasma", "x": 288, "y": 360, "radius": 18},
        {"label": "pickup-grenade", "x": 740, "y": 460, "radius": 18},
        {"label": "terminal-spiral-outer", "x": 740, "y": 380, "radius": 18},
        # Inside Sanctuary (unlocked by spiral-outer)
        {"label": "terminal-spiral-core", "x": 512, "y": 376, "radius": 18},
        {"label": "pickup-blitz", "x": 436, "y": 376, "radius": 18},
        {"label": "growplant-1", "x": 456, "y": 148, "radius": 18},
        {"label": "growplant-2", "x": 568, "y": 148, "radius": 18},
        {"label": "telepad-sw", "x": 290, "y": 612, "radius": 18},
        {"label": "telepad-se", "x": 736, "y": 612, "radius": 18},
        {"label": "nest-ne", "x": 736, "y": 136, "radius": 18},
        {"label": "nest-se", "x": 736, "y": 636, "radius": 18},
        {"label": "nest-mid", "x": 288, "y": 368, "radius": 18},
        {"label": "moth-1", "x": 640, "y": 148, "radius": 18},
        {"label": "moth-2", "x": 680, "y": 612, "radius": 18},
        {"label": "hunter-1", "x": 560, "y": 376, "radius": 18},
        {"label": "bug-1", "x": 412, "y": 148, "radius": 18},
        {"label": "bug-2", "x": 740, "y": 240, "radius": 18},
        {"label": "bug-3", "x": 740, "y": 500, "radius": 18},
        {"label": "bug-4", "x": 420, "y": 612, "radius": 18},
    ]

    zones = [
        {"id": "zone-1-sw-moat-entry", "name": "SW Moat Staging & Stairway", "bounds": [32, 48, 224, 704], "material": "jungle-floor-and-turquoise-moat"},
        {"id": "zone-2-outer-ziggurat-ring", "name": "Outer Stepped Ziggurat Concourse", "bounds": [208, 68, 816, 704], "material": "stepped-sandstone-flagstones"},
        {"id": "zone-3-inner-sanctuary", "name": "Inner Temple Relic Sanctum", "bounds": [352, 216, 672, 532], "material": "elevated-temple-altar"},
    ]
    breaches = [
        {"id": "sanctuary-east-laser-gate", "kind": "laser-gate", "terminalKey": "spiral-outer", "bounds": [660, 336, 680, 420], "widthPx": 84},
        {"id": "sanctuary-north-door", "kind": "door", "object": 244, "at": [512, 220], "bounds": [472, 204, 552, 236], "widthPx": 80},
        {"id": "south-escape-door", "kind": "locked-alarm-door", "object": 272, "at": [482, 544], "bounds": [484, 516, 540, 548], "widthPx": 56},
    ]

    pe.export_terrain(
        out_dir,
        TERRAIN_ID,
        DISPLAY_NAME,
        "jungle",
        ARCHETYPE_ID,
        LOOP_ID,
        FLOW_ID,
        SEED,
        pc,
        zones,
        clear_checkpoints,
        breaches=breaches,
        notes="Jungle M2 U-Turn Ziggurat Heist with Core-Grab Alarm Reversal opening South Escape chute.",
    )
    print(f"Built {TERRAIN_ID} ({FLOW_ID}) in {out_dir}")


if __name__ == "__main__":
    out = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else ROOT / "assets/custom" / TERRAIN_ID
    build(out)

"""Ignis M3 Obsidian Sanctum / Quarry Trident (volcanic-quarry-trident) — v2 2.5D Pixel-Art Overhaul.

Archetype: arch-cavern-to-sanctum | Flow: flow-south-north | Loop: loop-two-stage-boss-siege
Vertical South-to-North industrial bunker climb through volcanic trident mesas (2 mounted cannons,
West LaserGate terminal, flank telepad) into North Obsidian Temple Boss Sanctum.
"""
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT / "tools") not in sys.path:
    sys.path.insert(0, str(ROOT / "tools"))

import pixel_terrain_engine as pe

TERRAIN_ID = "volcanic-quarry-trident"
DISPLAY_NAME = "Obsidian Sanctum"
ARCHETYPE_ID = "arch-cavern-to-sanctum"
LOOP_ID = "loop-two-stage-boss-siege"
FLOW_ID = "flow-south-north"
SEED = 23033


def build(out_dir: Path):
    pc = pe.PixelCanvas("volcanic", seed=SEED)
    pc.draw_wall_segment((0, 0, 511, 20))
    pc.draw_wall_segment((0, 368, 511, 383))
    pc.draw_wall_segment((0, 20, 12, 368))
    pc.draw_wall_segment((500, 20, 511, 368))

    # Zone 1 (South): Ruined mining bunker (y=266..364 -> 532..728)
    pc.draw_tiled_floor((44, 274, 468, 364), tile_size=16, variant="alt")
    pc.draw_grate_bay((88, 294, 152, 346))
    pc.draw_grate_bay((360, 294, 424, 346))
    pc.draw_wall_segment((40, 268, 472, 280), door_gaps=[(86, 266, 114, 282), (222, 266, 290, 282)])
    pc.draw_wall_segment((40, 280, 50, 368))
    pc.draw_wall_segment((462, 280, 472, 368))
    pc.draw_parked_apc(186, 322, solid=False)

    # Zone 2 (Middle): Jagged volcanic caldera with glowing lava pits & obsidian trident mesas
    # Leave West reinforcement trail (x=12..54 -> 24..108) connecting NW carrier drop (92,200) to Caldera
    pc.draw_liquid_chasm([(56, 150), (124, 154), (114, 212), (56, 222)], crust_islands=[[(72, 172), (102, 168), (104, 192), (74, 194)]])
    pc.draw_liquid_chasm([(402, 142), (498, 138), (498, 232), (394, 220)], crust_islands=[[(428, 166), (464, 162), (466, 194), (428, 196)]])
    pc.draw_cliff_mass([(164, 176), (212, 172), (218, 204), (168, 208)], face_h=12, add_vines=True)
    pc.draw_cliff_mass([(300, 176), (348, 172), (352, 206), (296, 208)], face_h=12, add_vines=True)

    # Zone 3 (North): Ancient Volcanic Temple Sanctum + recessed Stairs + Boss Arena (y=24..142)
    pc.draw_tiled_floor((86, 24, 426, 142), tile_size=16, variant="concrete")
    pc.draw_caution_strip((224, 136, 288, 142))
    pc.draw_stairs((232, 116, 280, 136), horizontal=True)
    pc.draw_wall_segment((82, 20, 430, 32))
    pc.draw_wall_segment((82, 32, 92, 146))
    pc.draw_wall_segment((420, 32, 430, 146))
    pc.draw_wall_segment((82, 136, 430, 148), door_gaps=[(224, 134, 288, 150)])
    # Obsidian kite pillars inside Boss Sanctum
    pc.draw_cliff_mass([(154, 62), (186, 60), (188, 86), (152, 88)], face_h=10)
    pc.draw_cliff_mass([(324, 62), (358, 60), (360, 86), (326, 88)], face_h=10)
    pc.draw_creep_breach(256, 70, 24, 16, vines=False)

    clear_checkpoints = [
        {"label": "commander-1", "x": 456, "y": 620, "radius": 18},
        {"label": "commander-2", "x": 490, "y": 620, "radius": 18},
        {"label": "commander-3", "x": 524, "y": 620, "radius": 18},
        {"label": "commander-4", "x": 558, "y": 620, "radius": 18},
        {"label": "soldier-1", "x": 440, "y": 660, "radius": 18},
        {"label": "soldier-2", "x": 474, "y": 660, "radius": 18},
        {"label": "soldier-3", "x": 508, "y": 660, "radius": 18},
        {"label": "soldier-4", "x": 542, "y": 660, "radius": 18},
        {"label": "soldier-5", "x": 576, "y": 660, "radius": 18},
        {"label": "soldier-6", "x": 610, "y": 660, "radius": 18},
        {"label": "demolition-1", "x": 456, "y": 696, "radius": 18},
        {"label": "demolition-2", "x": 490, "y": 696, "radius": 18},
        {"label": "cooler-1", "x": 524, "y": 696, "radius": 18},
        {"label": "cooler-2", "x": 558, "y": 696, "radius": 18},
        # Pre-gate South bunker + Mid caldera
        {"label": "support-troops-west", "x": 220, "y": 640, "radius": 18},
        {"label": "support-troops-east", "x": 790, "y": 640, "radius": 18},
        {"label": "pickup-plasma", "x": 512, "y": 584, "radius": 18},
        {"label": "south-door-center", "x": 512, "y": 548, "radius": 18},
        {"label": "south-wall-west", "x": 200, "y": 548, "radius": 18},
        {"label": "cannon-west", "x": 272, "y": 484, "radius": 18},
        {"label": "cannon-east", "x": 748, "y": 484, "radius": 18},
        {"label": "terminal-obsidian-gate", "x": 208, "y": 496, "radius": 18},
        {"label": "telepad-south", "x": 824, "y": 640, "radius": 18},
        {"label": "telepad-sanctum", "x": 772, "y": 224, "radius": 18},
        {"label": "sanctum-gate-south", "x": 512, "y": 324, "radius": 18},
        {"label": "sanctum-gate-center", "x": 512, "y": 284, "radius": 18},
        {"label": "sanctum-gate-north", "x": 512, "y": 244, "radius": 18},
        # North Boss Sanctum (post-gate)
        {"label": "nw-carrier-drop", "x": 92, "y": 200, "radius": 18},
        {"label": "west-reinforcement-trail", "x": 64, "y": 380, "radius": 18},
        {"label": "boss-colossus", "x": 512, "y": 144, "radius": 18},
        {"label": "nest-nw", "x": 244, "y": 130, "radius": 18},
        {"label": "nest-ne", "x": 776, "y": 130, "radius": 18},
        {"label": "hazard-west", "x": 408, "y": 204, "radius": 18},
        {"label": "hazard-east", "x": 616, "y": 204, "radius": 18},
        {"label": "drum-mid", "x": 512, "y": 448, "radius": 18},
        {"label": "canister-w", "x": 200, "y": 504, "radius": 18},
        {"label": "bug-1", "x": 264, "y": 440, "radius": 18},
        {"label": "bug-2", "x": 756, "y": 440, "radius": 18},
        {"label": "bug-3", "x": 512, "y": 484, "radius": 18},
        {"label": "bug-4", "x": 400, "y": 224, "radius": 18},
        {"label": "bug-5", "x": 624, "y": 224, "radius": 18},
        {"label": "beetle-sanctum", "x": 252, "y": 224, "radius": 18},
        {"label": "spitter-sanctum", "x": 740, "y": 180, "radius": 18},
    ]

    zones = [
        {"id": "zone-1-south-mining-bunker", "name": "South Mining Bunker", "bounds": [88, 536, 936, 728], "material": "riveted-mining-steel"},
        {"id": "zone-2-caldera-trident", "name": "Volcanic Caldera & Obsidian Mesas", "bounds": [32, 288, 992, 536], "material": "lava-chasms-and-basalt"},
        {"id": "zone-3-obsidian-sanctum", "name": "North Ancient Temple Sanctum", "bounds": [168, 48, 856, 288], "material": "temple-stone-and-magma-arena"},
    ]
    breaches = [
        {"id": "bunker-west-breach-301", "kind": "breakable-wall", "object": 301, "at": [170, 520], "bounds": [172, 532, 228, 564], "widthPx": 56},
        {"id": "sanctum-laser-gate", "kind": "laser-gate", "terminalKey": "obsidian-gate", "bounds": [448, 276, 576, 292], "widthPx": 128},
    ]

    pe.export_terrain(
        out_dir,
        TERRAIN_ID,
        DISPLAY_NAME,
        "volcanic",
        ARCHETYPE_ID,
        LOOP_ID,
        FLOW_ID,
        SEED,
        pc,
        zones,
        clear_checkpoints,
        breaches=breaches,
        notes="Volcanic M3 South-to-North biome transition climb into North Obsidian Boss Sanctum.",
    )
    print(f"Built {TERRAIN_ID} ({FLOW_ID}) in {out_dir}")


if __name__ == "__main__":
    out = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else ROOT / "assets/custom" / TERRAIN_ID
    build(out)

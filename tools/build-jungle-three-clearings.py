"""Verdantia M3 Canopy Bio-Lab Breach (jungle-three-clearings) — v2 2.5D Pixel-Art Overhaul.

Archetype: arch-tiered-bastion | Flow: flow-north-cqb-south | Loop: loop-two-stage-boss-siege
North-to-South CQB-to-Glade: insert inside North multi-room Bio-Lab Complex (with vent shadows
& alien creep roots), breach twin south blast doors or drop center LaserGate energizing a
Glade Auto-Turret, and hunt Apex Canopy Weaver across the Southern Jungle Glade.
"""
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT / "tools") not in sys.path:
    sys.path.insert(0, str(ROOT / "tools"))

import pixel_terrain_engine as pe

TERRAIN_ID = "jungle-three-clearings"
DISPLAY_NAME = "Canopy Bio-Lab & Boss Glade"
ARCHETYPE_ID = "arch-tiered-bastion"
LOOP_ID = "loop-two-stage-boss-siege"
FLOW_ID = "flow-north-cqb-south"
SEED = 26066


def build(out_dir: Path):
    pc = pe.PixelCanvas("jungle", seed=SEED)
    pc.draw_wall_segment((0, 0, 511, 20))
    pc.draw_wall_segment((0, 368, 511, 383))
    pc.draw_wall_segment((0, 20, 12, 368))
    pc.draw_wall_segment((500, 20, 511, 368))

    # Zone 1 & 2 (North half, y=22..184): Tight CQB Research Facility
    pc.draw_tiled_floor((48, 26, 464, 180), tile_size=16, variant="alt")
    pc.draw_grate_bay((86, 46, 162, 92))
    pc.draw_grate_bay((350, 46, 426, 92))
    pc.draw_caution_strip((228, 174, 284, 180))
    pc.draw_wall_segment((44, 22, 468, 34))
    pc.draw_wall_segment((44, 34, 54, 184))
    pc.draw_wall_segment((458, 34, 468, 184))
    # Interior CQB partitions & twin south blast doors + center gate
    pc.draw_wall_segment((176, 34, 186, 174), door_gaps=[(174, 104, 188, 142)])
    pc.draw_wall_segment((326, 34, 336, 174), door_gaps=[(324, 104, 338, 142)])
    pc.draw_wall_segment((44, 174, 468, 186), door_gaps=[(102, 172, 148, 188), (234, 172, 278, 188), (364, 172, 410, 188)])
    pc.draw_creep_breach(418, 136, 22, 16, vines=True)
    pc.draw_creep_breach(96, 136, 20, 15, vines=True)

    # Zone 3 (South half, y=186..368): Open Jungle Boss Glade with mossy cliffs & monolith kite pillars
    pc.paint_ground_patch([(112, 208), (400, 208), (420, 346), (92, 346)], alt_rgb=(96, 122, 72))
    pc.draw_turret_pad(512, 420)
    pc.draw_cliff_mass([(16, 212), (80, 208), (90, 344), (16, 348)], face_h=14, add_vines=True)
    pc.draw_cliff_mass([(430, 208), (496, 204), (496, 352), (420, 348)], face_h=14, add_vines=True)
    # 3 mossy monolith cover pillars in Boss Glade (with generous kiting corridors)
    pc.draw_cliff_mass([(154, 246), (184, 244), (186, 268), (152, 270)], face_h=10, add_vines=True)
    pc.draw_cliff_mass([(328, 246), (358, 244), (360, 268), (326, 270)], face_h=10, add_vines=True)
    pc.draw_cliff_mass([(238, 316), (274, 314), (276, 336), (236, 338)], face_h=10, add_vines=True)

    clear_checkpoints = [
        # North Central CQB Bay Squad Insertion
        {"label": "commander-1", "x": 456, "y": 100, "radius": 18},
        {"label": "commander-2", "x": 490, "y": 100, "radius": 18},
        {"label": "commander-3", "x": 524, "y": 100, "radius": 18},
        {"label": "commander-4", "x": 558, "y": 100, "radius": 18},
        {"label": "soldier-1", "x": 440, "y": 138, "radius": 18},
        {"label": "soldier-2", "x": 474, "y": 138, "radius": 18},
        {"label": "soldier-3", "x": 508, "y": 138, "radius": 18},
        {"label": "soldier-4", "x": 542, "y": 138, "radius": 18},
        {"label": "soldier-5", "x": 576, "y": 138, "radius": 18},
        {"label": "soldier-6", "x": 610, "y": 138, "radius": 18},
        {"label": "recon-1", "x": 456, "y": 176, "radius": 18},
        {"label": "recon-2", "x": 558, "y": 176, "radius": 18},
        {"label": "medic-1", "x": 490, "y": 176, "radius": 18},
        {"label": "medic-2", "x": 524, "y": 176, "radius": 18},
        # West & East CQB Rooms + Doors + Pre-gate Support
        {"label": "west-cqb-door", "x": 360, "y": 246, "radius": 18},
        {"label": "east-cqb-door", "x": 660, "y": 246, "radius": 18},
        {"label": "support-troops-w", "x": 250, "y": 246, "radius": 18},
        {"label": "support-troops-e", "x": 774, "y": 246, "radius": 18},
        {"label": "pickup-plasma", "x": 512, "y": 218, "radius": 18},
        {"label": "terminal-glade-lock", "x": 512, "y": 284, "radius": 18},
        {"label": "south-door-w", "x": 250, "y": 360, "radius": 18},
        {"label": "south-door-center-gate", "x": 512, "y": 360, "radius": 18},
        {"label": "south-door-e", "x": 774, "y": 360, "radius": 18},
        # South Boss Glade Amphitheater
        {"label": "turret-glade", "x": 512, "y": 420, "radius": 18},
        {"label": "growplant-w", "x": 250, "y": 444, "radius": 18},
        {"label": "growplant-e", "x": 774, "y": 444, "radius": 18},
        {"label": "drum-w", "x": 424, "y": 520, "radius": 18},
        {"label": "drum-e", "x": 600, "y": 520, "radius": 18},
        {"label": "boss-weaver", "x": 512, "y": 548, "radius": 18},
        {"label": "nest-sw", "x": 256, "y": 644, "radius": 18},
        {"label": "nest-se", "x": 768, "y": 644, "radius": 18},
        {"label": "bug-1", "x": 240, "y": 144, "radius": 18},
        {"label": "bug-2", "x": 780, "y": 144, "radius": 18},
        {"label": "bug-3", "x": 512, "y": 470, "radius": 18},
        {"label": "bug-4", "x": 256, "y": 556, "radius": 18},
        {"label": "bug-5", "x": 768, "y": 556, "radius": 18},
        {"label": "moth-glade", "x": 380, "y": 600, "radius": 18},
        {"label": "hunter-glade", "x": 644, "y": 600, "radius": 18},
    ]

    zones = [
        {"id": "zone-1-north-cqb-complex", "name": "North Multi-Room Bio-Lab Complex", "bounds": [96, 52, 928, 360], "material": "cqb-grates-and-security-doors"},
        {"id": "zone-2-blast-threshold", "name": "Bio-Lab Airlock & Power-Turret Causeway", "bounds": [160, 344, 864, 432], "material": "caution-threshold-and-turret"},
        {"id": "zone-3-south-boss-glade", "name": "Southern Sunlit Jungle Boss Glade", "bounds": [180, 408, 844, 720], "material": "sunken-glade-and-monolith-pillars"},
    ]
    breaches = [
        {"id": "south-west-door", "kind": "door", "object": 244, "at": [250, 360], "bounds": [204, 344, 296, 376], "widthPx": 92},
        {"id": "south-east-door", "kind": "door", "object": 244, "at": [774, 360], "bounds": [728, 344, 820, 376], "widthPx": 92},
        {"id": "glade-laser-gate", "kind": "laser-gate", "terminalKey": "glade-lock", "bounds": [468, 352, 556, 368], "widthPx": 88},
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
        notes="Jungle M3 North-to-South CQB-to-Glade with glade auto-turret power relay and monolith pillars.",
    )
    print(f"Built {TERRAIN_ID} ({FLOW_ID}) in {out_dir}")


if __name__ == "__main__":
    out = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else ROOT / "assets/custom" / TERRAIN_ID
    build(out)

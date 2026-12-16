"""Ferrum (Industrial) M1 Assembly Foundry (industrial-assembly) — v2 2.5D Pixel-Art.

Archetype: arch-compound-breach | Flow: flow-south-north | Loop: loop-outbreak-purge
South->North compound breach: deploy on South Foundry Apron (keeping NW West Gantry (72,136) & (92,200)
open for tank/troops drops), push North through twin conveyor machinery bays, flip assembly-power-alpha
to energize the Center Plaza auto-turret, blast the East 301 bulkhead + drum shortcut, and hit beta.
"""
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT / "tools") not in sys.path:
    sys.path.insert(0, str(ROOT / "tools"))

import pixel_terrain_engine as pe

TERRAIN_ID = "industrial-assembly"
DISPLAY_NAME = "Ferrum Assembly Foundry"
ARCHETYPE_ID = "arch-compound-breach"
LOOP_ID = "loop-outbreak-purge"
FLOW_ID = "flow-south-north"
SEED = 34011


def build(out_dir: Path):
    pc = pe.PixelCanvas("industrial", seed=SEED)
    pc.draw_wall_segment((0, 0, 511, 20))
    pc.draw_wall_segment((0, 368, 511, 383))
    pc.draw_wall_segment((0, 20, 12, 368))
    pc.draw_wall_segment((500, 20, 511, 368))

    # Center Assembly Machinery Floor & Conveyor Belts
    pc.draw_tiled_floor((104, 140, 494, 256), tile_size=16, variant="alt")
    pc.draw_liquid_chasm([(118, 184), (178, 184), (178, 228), (118, 228)])
    pc.draw_liquid_chasm([(330, 184), (390, 184), (390, 228), (330, 228)])
    pc.draw_conveyor_belt((198, 160, 312, 182), horizontal=True)
    pc.draw_turret_pad(512, 396)
    pc.draw_conduit_line([(140, 74), (256, 74), (256, 198)], glowing=True)

    # North Fabrication & Conveyor Vault
    pc.draw_tiled_floor((104, 28, 494, 128), tile_size=16, variant="concrete")
    pc.draw_grate_bay((226, 56, 290, 110))
    pc.draw_creep_breach(340, 78, 18, 14, vines=False)

    # Interior Compound Dividers:
    # - West Gantry divider (open NW/Mid/South)
    pc.draw_wall_segment((98, 20, 108, 368), door_gaps=[(96, 62, 110, 106), (96, 182, 110, 222), (96, 294, 110, 336)])
    # - South->Mid bulkhead: Center open arch (232..280) + 56px East breachable gap (398..426 -> 796..852px)
    pc.draw_wall_segment((104, 254, 500, 264), door_gaps=[(232, 252, 280, 266), (398, 252, 426, 266)])
    # - Mid->North bulkhead: West unlocked loading door (140..182) + East unlocked loading door (330..372)
    pc.draw_wall_segment((104, 126, 500, 136), door_gaps=[(140, 124, 182, 138), (330, 124, 372, 138)])

    clear_checkpoints = [
        {"label": "nw-tank-drop", "x": 72, "y": 136, "radius": 18},
        {"label": "nw-carrier-drop", "x": 92, "y": 200, "radius": 18},
        {"label": "west-gantry-s", "x": 120, "y": 630, "radius": 18},
        # South Foundry Staging Squad
        {"label": "commander-1", "x": 380, "y": 584, "radius": 18},
        {"label": "commander-2", "x": 380, "y": 624, "radius": 18},
        {"label": "commander-3", "x": 380, "y": 664, "radius": 18},
        {"label": "commander-4", "x": 420, "y": 584, "radius": 18},
        {"label": "soldier-1", "x": 420, "y": 624, "radius": 18},
        {"label": "soldier-2", "x": 420, "y": 664, "radius": 18},
        {"label": "soldier-3", "x": 460, "y": 584, "radius": 18},
        {"label": "soldier-4", "x": 460, "y": 624, "radius": 18},
        {"label": "soldier-5", "x": 460, "y": 664, "radius": 18},
        {"label": "soldier-6", "x": 500, "y": 624, "radius": 18},
        # Mid & North Fabrication Bays
        {"label": "south-center-arch", "x": 512, "y": 516, "radius": 18},
        {"label": "mid-center", "x": 512, "y": 430, "radius": 18},
        {"label": "north-door-w", "x": 322, "y": 262, "radius": 18},
        {"label": "north-door-e", "x": 702, "y": 262, "radius": 18},
        {"label": "terminal-alpha", "x": 280, "y": 148, "radius": 18},
        {"label": "terminal-beta", "x": 870, "y": 148, "radius": 18},
        {"label": "support-troops", "x": 240, "y": 630, "radius": 18},
        {"label": "support-tank", "x": 660, "y": 630, "radius": 18},
        {"label": "east-breach-mouth", "x": 824, "y": 516, "radius": 18},
    ]

    zones = [
        {"id": "west-gantry", "kind": "staging", "rect": [36, 56, 200, 716]},
        {"id": "south-apron", "kind": "staging", "rect": [208, 532, 988, 716]},
        {"id": "mid-conveyors", "kind": "hub", "rect": [208, 280, 988, 508]},
        {"id": "north-vault", "kind": "objective", "rect": [208, 56, 988, 252]},
    ]

    pe.export_terrain(
        out_dir=out_dir,
        terrain_id=TERRAIN_ID,
        display_name=DISPLAY_NAME,
        biome_key="industrial",
        archetype_id=ARCHETYPE_ID,
        loop_id=LOOP_ID,
        flow_id=FLOW_ID,
        seed=SEED,
        canvas=pc,
        zones=zones,
        clear_checkpoints=clear_checkpoints,
        notes="Ferrum M1 v2: South->North Assembly Foundry with East 301 drum breach, plasma turret, & twin conveyor bays.",
    )


if __name__ == "__main__":
    default_out = ROOT / "assets" / "custom" / TERRAIN_ID
    build(Path(sys.argv[1]) if len(sys.argv) > 1 else default_out)

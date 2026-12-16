"""Vanguard (Mercenary) M1 Frontier Canyon Compound (mercenary-outpost) — v2 2.5D Pixel-Art.

Archetype: arch-canyon-outpost | Flow: flow-center-siege | Loop: loop-outbreak-purge
Deploy inside Fortified Center Mercenary Compound armed with a Mountable Plasma Cannon & Auto-Turret
(energized by outpost-comm-alpha), keep West Canyon Apron (72,136) & (92,200) connected for tank & troops drops,
and purge 4 frontier canyon nests + secure alpha & outpost-vault-beta.
"""
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT / "tools") not in sys.path:
    sys.path.insert(0, str(ROOT / "tools"))

import pixel_terrain_engine as pe

TERRAIN_ID = "mercenary-outpost"
DISPLAY_NAME = "Vanguard Canyon Redoubt"
ARCHETYPE_ID = "arch-canyon-outpost"
LOOP_ID = "loop-outbreak-purge"
FLOW_ID = "flow-center-siege"
SEED = 35011


def build(out_dir: Path):
    pc = pe.PixelCanvas("mercenary", seed=SEED)
    pc.draw_wall_segment((0, 0, 511, 20))
    pc.draw_wall_segment((0, 368, 511, 383))
    pc.draw_wall_segment((0, 20, 12, 368))
    pc.draw_wall_segment((500, 20, 511, 368))

    # Rocky Frontier Canyon Ridge Masses (leaving (72, 136) & (92, 200) NW Drop Apron completely open)
    pc.draw_cliff_mass([(108, 20), (176, 20), (184, 74), (112, 78)], face_h=14, add_vines=False)
    pc.draw_cliff_mass([(336, 20), (412, 20), (416, 72), (340, 76)], face_h=14, add_vines=False)
    pc.draw_cliff_mass([(108, 304), (186, 300), (192, 368), (112, 368)], face_h=14, add_vines=False)
    pc.draw_cliff_mass([(336, 304), (414, 300), (416, 368), (340, 368)], face_h=14, add_vines=False)
    pc.draw_boulder_cluster(468, 192, count=3, solid=False)

    # Central Fortified Mercenary Compound (x=184..332, y=120..264 -> 368..664, 240..528)
    pc.draw_tiled_floor((184, 120, 332, 264), tile_size=16, variant="concrete")
    pc.draw_turret_pad(512, 330)
    pc.draw_conduit_line([(72, 194), (256, 194), (256, 165)], glowing=True)

    # Compound Perimeter Walls with 4 Cardinal Canyon Entrances (unlocked doors on West & East)
    pc.draw_wall_segment((180, 116, 336, 126), door_gaps=[(236, 114, 280, 128)])
    pc.draw_wall_segment((180, 258, 336, 268), door_gaps=[(236, 256, 280, 270)])
    pc.draw_wall_segment((180, 126, 190, 258), door_gaps=[(178, 174, 192, 214)])
    pc.draw_wall_segment((326, 126, 336, 258), door_gaps=[(324, 174, 338, 214)])

    # NW Helipad for Tank / Carrier Drops
    pc.draw_helipad(44, 84, r=22)

    clear_checkpoints = [
        {"label": "nw-tank-drop", "x": 72, "y": 136, "radius": 18},
        {"label": "nw-carrier-drop", "x": 92, "y": 200, "radius": 18},
        # Center Compound Deployment (flow-center-siege)
        {"label": "commander-1", "x": 456, "y": 360, "radius": 18},
        {"label": "commander-2", "x": 456, "y": 400, "radius": 18},
        {"label": "commander-3", "x": 496, "y": 360, "radius": 18},
        {"label": "commander-4", "x": 496, "y": 400, "radius": 18},
        {"label": "soldier-1", "x": 536, "y": 360, "radius": 18},
        {"label": "soldier-2", "x": 536, "y": 400, "radius": 18},
        {"label": "soldier-3", "x": 576, "y": 360, "radius": 18},
        {"label": "soldier-4", "x": 576, "y": 400, "radius": 18},
        {"label": "soldier-5", "x": 516, "y": 292, "radius": 18},
        {"label": "soldier-6", "x": 516, "y": 468, "radius": 18},
        # Canyon Sectors, Support & Terminals
        {"label": "west-approach", "x": 240, "y": 388, "radius": 18},
        {"label": "east-approach", "x": 780, "y": 388, "radius": 18},
        {"label": "terminal-alpha", "x": 144, "y": 388, "radius": 18},
        {"label": "terminal-beta", "x": 864, "y": 560, "radius": 18},
        {"label": "support-troops", "x": 160, "y": 540, "radius": 18},
        {"label": "support-tank", "x": 512, "y": 640, "radius": 18},
    ]

    zones = [
        {"id": "center-compound", "kind": "staging", "rect": [368, 240, 664, 528]},
        {"id": "west-canyon", "kind": "canyon", "rect": [36, 56, 356, 712]},
        {"id": "east-canyon", "kind": "objective", "rect": [676, 56, 988, 712]},
    ]

    pe.export_terrain(
        out_dir=out_dir,
        terrain_id=TERRAIN_ID,
        display_name=DISPLAY_NAME,
        biome_key="mercenary",
        archetype_id=ARCHETYPE_ID,
        loop_id=LOOP_ID,
        flow_id=FLOW_ID,
        seed=SEED,
        canvas=pc,
        zones=zones,
        clear_checkpoints=clear_checkpoints,
        notes="Vanguard M1 v2: Center-Siege Frontier Canyon Compound with Cannon + Power Turret + West/East canyon wings.",
    )


if __name__ == "__main__":
    default_out = ROOT / "assets" / "custom" / TERRAIN_ID
    build(Path(sys.argv[1]) if len(sys.argv) > 1 else default_out)

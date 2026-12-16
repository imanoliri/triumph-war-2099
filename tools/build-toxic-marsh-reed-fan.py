"""Vex-Mire (Toxic Marsh) M2 Reed Sluice Warren (toxic-marsh-reed-fan) — v2 2.5D Pixel-Art.

Archetype: arch-warren-atrium | Flow: flow-north-cqb-south | Loop: loop-split-front-assault
North CQB containment chambers descending into organic reed-island warrens: flip reed-north
to unlock SW Containment Sluice Armory (door 272), blast the 56px SE Reed-Dam breakable 301 wall + drum,
and activate reed-south.
"""
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT / "tools") not in sys.path:
    sys.path.insert(0, str(ROOT / "tools"))

import pixel_terrain_engine as pe

TERRAIN_ID = "toxic-marsh-reed-fan"
DISPLAY_NAME = "Reed Sluice Warren"
ARCHETYPE_ID = "arch-warren-atrium"
LOOP_ID = "loop-split-front-assault"
FLOW_ID = "flow-north-cqb-south"
SEED = 36022


def build(out_dir: Path):
    pc = pe.PixelCanvas("toxic-marsh", seed=SEED)
    pc.draw_wall_segment((0, 0, 511, 20))
    pc.draw_wall_segment((0, 368, 511, 383))
    pc.draw_wall_segment((0, 20, 12, 368))
    pc.draw_wall_segment((500, 20, 511, 368))

    # Organic Marsh Reed Pools & West Sluice Apron (keeps (92,200) cleanly connected to North CQB & South Atrium)
    pc.draw_tiled_floor((16, 24, 102, 362), tile_size=16, variant="concrete")
    pc.paint_ground_patch([(104, 158), (202, 158), (202, 266), (104, 266)], alt_rgb=(54, 72, 48))
    pc.paint_ground_patch([(304, 158), (492, 158), (492, 266), (304, 266)], alt_rgb=(54, 72, 48))
    pc.draw_liquid_chasm([(208, 178), (298, 178), (298, 248), (208, 248)], crust_islands=[[(236, 198), (270, 198), (270, 228), (236, 228)]])
    pc.draw_vine_flora(154, 212)
    pc.draw_vine_flora(354, 212)

    # North CQB Reed Containment Chambers
    pc.draw_tiled_floor((104, 24, 494, 152), tile_size=16, variant="concrete")
    pc.draw_grate_bay((228, 44, 286, 86))
    pc.draw_wall_segment((102, 20, 112, 158), door_gaps=[(100, 74, 114, 118)])
    pc.draw_wall_segment((196, 20, 206, 152), door_gaps=[(194, 58, 208, 102)])
    pc.draw_wall_segment((304, 20, 314, 152), door_gaps=[(302, 58, 316, 102)])
    pc.draw_wall_segment((102, 146, 500, 156), door_gaps=[(136, 144, 180, 158), (340, 144, 384, 158)])

    # SW Locked Sluice Armory (56px north doorway at x=146..174 -> 292..348px)
    pc.draw_tiled_floor((108, 274, 200, 356), tile_size=16, variant="alt")
    pc.draw_caution_strip((144, 268, 176, 276))
    pc.draw_wall_segment((104, 266, 204, 276), door_gaps=[(146, 264, 174, 278)])
    pc.draw_wall_segment((198, 276, 208, 368))

    # SE Reed-Dam Reservoir (56px breakable gap x=396..424 -> 792..848px sealed by 4x 301 + open west flank 340,294..334)
    pc.draw_tiled_floor((346, 274, 492, 356), tile_size=16, variant="alt")
    pc.draw_wall_segment((342, 266, 500, 276), door_gaps=[(396, 264, 424, 278)])
    pc.draw_wall_segment((342, 276, 352, 368), door_gaps=[(340, 294, 354, 334)])

    clear_checkpoints = [
        {"label": "nw-carrier-drop", "x": 92, "y": 200, "radius": 18},
        {"label": "west-apron-s", "x": 116, "y": 620, "radius": 18},
        # North CQB Squad Staging
        {"label": "commander-1", "x": 266, "y": 112, "radius": 18},
        {"label": "commander-2", "x": 266, "y": 152, "radius": 18},
        {"label": "commander-3", "x": 266, "y": 192, "radius": 18},
        {"label": "commander-4", "x": 306, "y": 112, "radius": 18},
        {"label": "soldier-1", "x": 306, "y": 152, "radius": 18},
        {"label": "soldier-2", "x": 306, "y": 192, "radius": 18},
        {"label": "soldier-3", "x": 346, "y": 112, "radius": 18},
        {"label": "soldier-4", "x": 346, "y": 152, "radius": 18},
        {"label": "soldier-5", "x": 346, "y": 192, "radius": 18},
        {"label": "soldier-6", "x": 346, "y": 232, "radius": 18},
        {"label": "tracker-1", "x": 456, "y": 116, "radius": 18},
        {"label": "tracker-2", "x": 456, "y": 156, "radius": 18},
        {"label": "chemical-1", "x": 496, "y": 116, "radius": 18},
        {"label": "chemical-2", "x": 496, "y": 156, "radius": 18},
        # Warren, Terminals & Vaults
        {"label": "terminal-north", "x": 850, "y": 150, "radius": 18},
        {"label": "support-w", "x": 280, "y": 460, "radius": 18},
        {"label": "support-e", "x": 760, "y": 430, "radius": 18},
        {"label": "armory-vault", "x": 320, "y": 640, "radius": 18},
        {"label": "se-dam-breach", "x": 820, "y": 540, "radius": 18},
        {"label": "terminal-south", "x": 860, "y": 640, "radius": 18},
    ]

    zones = [
        {"id": "north-cqb", "kind": "staging", "rect": [208, 48, 988, 292]},
        {"id": "reed-atrium", "kind": "atrium", "rect": [208, 316, 988, 532]},
        {"id": "sw-armory", "kind": "vault", "rect": [216, 548, 396, 712]},
        {"id": "se-dam", "kind": "objective", "rect": [704, 552, 984, 712]},
    ]

    pe.export_terrain(
        out_dir=out_dir,
        terrain_id=TERRAIN_ID,
        display_name=DISPLAY_NAME,
        biome_key="toxic-marsh",
        archetype_id=ARCHETYPE_ID,
        loop_id=LOOP_ID,
        flow_id=FLOW_ID,
        seed=SEED,
        canvas=pc,
        zones=zones,
        clear_checkpoints=clear_checkpoints,
        notes="Vex-Mire M2 v2: North CQB -> Organic Reed Warren -> SW Locked Sluice Armory & SE 301 Breakable Dam.",
    )


if __name__ == "__main__":
    default_out = ROOT / "assets" / "custom" / TERRAIN_ID
    build(Path(sys.argv[1]) if len(sys.argv) > 1 else default_out)

"""Aurelia (Capital) M2 Chancellery Courtyards (capital-courtyard-succession) — v2 2.5D Pixel-Art.

Archetype: arch-quadrant-vault | Flow: flow-north-cqb-south | Loop: loop-vault-heist
Deploy in North CQB Guardrooms, descend past ornamental civic canal into West Armory
and East Laser-Gated Transit Vault, activate courtyard-north to drop barrier and unlock armory.
"""
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT / "tools") not in sys.path:
    sys.path.insert(0, str(ROOT / "tools"))

import pixel_terrain_engine as pe

TERRAIN_ID = "capital-courtyard-succession"
DISPLAY_NAME = "Chancellery Courtyards"
ARCHETYPE_ID = "arch-quadrant-vault"
LOOP_ID = "loop-vault-heist"
FLOW_ID = "flow-north-cqb-south"
SEED = 31011


def build(out_dir: Path):
    pc = pe.PixelCanvas("capital", seed=SEED)
    pc.draw_wall_segment((0, 0, 511, 20))
    pc.draw_wall_segment((0, 368, 511, 383))
    pc.draw_wall_segment((0, 20, 12, 368))
    pc.draw_wall_segment((500, 20, 511, 368))

    # Ornamental civic water basin separating West & East south plazas
    pc.draw_liquid_chasm(
        [(208, 178), (298, 178), (298, 256), (208, 256)],
        crust_islands=[[(236, 198), (270, 198), (270, 236), (236, 236)]],
    )

    # West Apron & SW Plaza (keeps NW carrier drop (92, 200) open down to SW plaza)
    pc.draw_tiled_floor((16, 24, 102, 362), tile_size=16, variant="alt")

    # North CQB Chancellery Guardrooms + East Chancellery Overlook
    pc.draw_tiled_floor((104, 24, 496, 162), tile_size=16, variant="concrete")
    pc.draw_grate_bay((228, 44, 286, 86))
    pc.draw_stairs((132, 144, 172, 166), horizontal=True)
    pc.draw_stairs((338, 144, 378, 166), horizontal=True)

    # South West Plaza + Locked SW Armory (y=268..362)
    pc.draw_tiled_floor((104, 166, 204, 362), tile_size=16, variant="concrete")
    pc.draw_tiled_floor((112, 276, 200, 356), tile_size=16, variant="alt")
    pc.draw_caution_strip((144, 272, 176, 278))

    # South East Courtyard + Laser-Gated SE Transit Vault
    pc.draw_tiled_floor((302, 166, 496, 362), tile_size=16, variant="concrete")
    pc.draw_tiled_floor((352, 274, 492, 358), tile_size=16, variant="alt")
    pc.draw_caution_strip((408, 268, 456, 276))
    pc.draw_conduit_line([(442, 102), (442, 272)], glowing=True)

    # Interior Walls & Doorways
    # North Wing West partition (gap lets NW carrier (92,200) enter North CQB cleanly)
    pc.draw_wall_segment((102, 20, 112, 164), door_gaps=[(100, 74, 114, 118)])
    # North Wing CQB room dividers
    pc.draw_wall_segment((196, 20, 206, 158), door_gaps=[(194, 58, 208, 102)])
    pc.draw_wall_segment((304, 20, 314, 158), door_gaps=[(302, 58, 316, 102)])
    pc.draw_wall_segment((400, 20, 410, 158), door_gaps=[(398, 70, 412, 116)])
    # North-to-South terrace wall with twin descending stair arches
    pc.draw_wall_segment((102, 154, 500, 166), door_gaps=[(130, 152, 174, 168), (336, 152, 380, 168)])

    # SW Locked Armory enclosure (56px north doorway at x=146..174 -> 292..348px)
    pc.draw_wall_segment((104, 266, 204, 276), door_gaps=[(146, 264, 174, 278)])
    pc.draw_wall_segment((198, 276, 208, 368))

    # SE Transit Vault enclosure (44px north gate mouth at x=410..454 -> 820..908px covered by laserGate)
    pc.draw_wall_segment((342, 266, 500, 276), door_gaps=[(410, 264, 454, 278)])
    pc.draw_wall_segment((342, 276, 352, 368))

    clear_checkpoints = [
        # NW Carrier Staging + Connector
        {"label": "nw-carrier-drop", "x": 92, "y": 200, "radius": 18},
        {"label": "west-apron-n", "x": 140, "y": 192, "radius": 18},
        {"label": "west-apron-m", "x": 116, "y": 390, "radius": 18},
        {"label": "west-apron-s", "x": 116, "y": 620, "radius": 18},
        # North CQB Squad Deployment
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
        {"label": "shield-1", "x": 456, "y": 116, "radius": 18},
        {"label": "shield-2", "x": 456, "y": 156, "radius": 18},
        {"label": "laser-1", "x": 496, "y": 116, "radius": 18},
        {"label": "laser-2", "x": 496, "y": 156, "radius": 18},
        # North Wing Doors + East Overlook (courtyard-north)
        {"label": "cqb-door-w", "x": 402, "y": 160, "radius": 18},
        {"label": "cqb-door-e", "x": 618, "y": 160, "radius": 18},
        {"label": "east-overlook-gate", "x": 810, "y": 184, "radius": 18},
        {"label": "terminal-north", "x": 896, "y": 184, "radius": 18},
        # West & East South Courtyards
        {"label": "sw-arch", "x": 304, "y": 320, "radius": 18},
        {"label": "sw-plaza-mid", "x": 304, "y": 430, "radius": 18},
        {"label": "support-w", "x": 280, "y": 470, "radius": 18},
        {"label": "armory-door", "x": 320, "y": 544, "radius": 18},
        {"label": "armory-interior", "x": 320, "y": 640, "radius": 18},
        {"label": "se-arch", "x": 716, "y": 320, "radius": 18},
        {"label": "se-plaza-mid", "x": 760, "y": 430, "radius": 18},
        {"label": "support-e", "x": 656, "y": 410, "radius": 18},
        {"label": "vault-gate", "x": 864, "y": 544, "radius": 18},
        {"label": "terminal-south", "x": 864, "y": 648, "radius": 18},
    ]

    zones = [
        {"id": "west-apron", "kind": "staging", "rect": [28, 48, 204, 724]},
        {"id": "north-cqb", "kind": "cqb", "rect": [208, 48, 992, 324]},
        {"id": "sw-armory", "kind": "vault", "rect": [224, 552, 400, 712]},
        {"id": "se-vault", "kind": "vault", "rect": [704, 548, 984, 716]},
    ]

    pe.export_terrain(
        out_dir=out_dir,
        terrain_id=TERRAIN_ID,
        display_name=DISPLAY_NAME,
        biome_key="capital",
        archetype_id=ARCHETYPE_ID,
        loop_id=LOOP_ID,
        flow_id=FLOW_ID,
        seed=SEED,
        canvas=pc,
        zones=zones,
        clear_checkpoints=clear_checkpoints,
        notes="Aurelia M2 v2: North CQB guardrooms -> Ornamental Basin -> Locked SW Armory + Laser-gated SE Transit Vault.",
    )


if __name__ == "__main__":
    default_out = ROOT / "assets" / "custom" / TERRAIN_ID
    build(Path(sys.argv[1]) if len(sys.argv) > 1 else default_out)

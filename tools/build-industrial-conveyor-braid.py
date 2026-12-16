"""Ferrum (Industrial) M2 Fabrication Quadrants (industrial-conveyor-braid) — v2 2.5D Pixel-Art.

Archetype: arch-quadrant-vault | Flow: flow-split-pincer | Loop: loop-vault-heist
Split pincer fabrication bays: deploy SW & Center-East Promenade, fight up West Gantry to hit
conveyor-south (disarms press hazards, drops NE Conveyor Vault laserGate & unlocks SE Armory door 272),
and secure conveyor-north inside NE Fabrication Vault.
"""
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT / "tools") not in sys.path:
    sys.path.insert(0, str(ROOT / "tools"))

import pixel_terrain_engine as pe

TERRAIN_ID = "industrial-conveyor-braid"
DISPLAY_NAME = "Fabrication Quadrants"
ARCHETYPE_ID = "arch-quadrant-vault"
LOOP_ID = "loop-vault-heist"
FLOW_ID = "flow-split-pincer"
SEED = 34022


def build(out_dir: Path):
    pc = pe.PixelCanvas("industrial", seed=SEED)
    pc.draw_wall_segment((0, 0, 511, 20))
    pc.draw_wall_segment((0, 368, 511, 383))
    pc.draw_wall_segment((0, 20, 12, 368))
    pc.draw_wall_segment((500, 20, 511, 368))

    # Central Press-Slag Coolant Pits separating NW/NE/SW/SE quadrants
    pc.draw_liquid_chasm([(176, 154), (234, 154), (234, 214), (176, 214)])
    pc.draw_liquid_chasm([(278, 154), (336, 154), (336, 214), (278, 214)])

    # West Gantry + South Pincer Promenade (keeps (92, 200) connected to both pincer squads)
    pc.draw_tiled_floor((18, 28, 102, 358), tile_size=16, variant="concrete")
    pc.draw_tiled_floor((102, 256, 494, 358), tile_size=16, variant="concrete")
    # Center Cross-Conveyor Causeway
    pc.draw_tiled_floor((236, 146, 276, 258), tile_size=16, variant="alt")
    pc.draw_conveyor_belt((242, 152, 270, 248), horizontal=False)

    # North Gated Fabrication Bay + NE Vault (x=104..494, y=28..146)
    pc.draw_tiled_floor((104, 28, 494, 146), tile_size=16, variant="concrete")
    pc.draw_conveyor_belt((148, 62, 284, 88), horizontal=True)
    pc.draw_grate_bay((370, 54, 446, 118))
    pc.draw_caution_strip((358, 134, 412, 144))
    pc.draw_caution_strip((418, 268, 456, 276))

    # SE Locked Tool Armory (x=384..492, y=274..358) with 56px North doorway (x=422..450 -> 844..900px)
    pc.draw_tiled_floor((388, 276, 490, 354), tile_size=16, variant="alt")
    pc.draw_wall_segment((382, 268, 500, 278), door_gaps=[(422, 266, 450, 280)])
    pc.draw_wall_segment((382, 278, 392, 368))

    # North Bay Divider (only NE Laser Gate mouth 358..412 open, keeping North Fabrication Bay gated until conveyor-south!)
    pc.draw_wall_segment((98, 20, 108, 152))
    pc.draw_wall_segment((98, 140, 500, 150), door_gaps=[(358, 138, 412, 152)])
    pc.draw_conduit_line([(64, 224), (384, 224), (384, 146)], glowing=True)

    clear_checkpoints = [
        {"label": "nw-carrier-drop", "x": 92, "y": 200, "radius": 18},
        {"label": "west-gantry-m", "x": 116, "y": 420, "radius": 18},
        {"label": "terminal-south", "x": 116, "y": 456, "radius": 18},
        # Pincer Alpha (SW Bay)
        {"label": "commander-1", "x": 200, "y": 584, "radius": 18},
        {"label": "commander-2", "x": 200, "y": 624, "radius": 18},
        {"label": "soldier-1", "x": 236, "y": 584, "radius": 18},
        {"label": "soldier-2", "x": 236, "y": 624, "radius": 18},
        {"label": "soldier-3", "x": 236, "y": 664, "radius": 18},
        {"label": "riveter-1", "x": 272, "y": 604, "radius": 18},
        {"label": "tech-1", "x": 272, "y": 644, "radius": 18},
        # Pincer Beta (Center-East Bay)
        {"label": "commander-3", "x": 580, "y": 584, "radius": 18},
        {"label": "commander-4", "x": 580, "y": 624, "radius": 18},
        {"label": "soldier-4", "x": 616, "y": 584, "radius": 18},
        {"label": "soldier-5", "x": 616, "y": 624, "radius": 18},
        {"label": "soldier-6", "x": 616, "y": 664, "radius": 18},
        {"label": "riveter-2", "x": 652, "y": 604, "radius": 18},
        {"label": "tech-2", "x": 652, "y": 644, "radius": 18},
        # Pre-gate support, Causeway, Laser Gate & Vault
        {"label": "support-sw", "x": 120, "y": 624, "radius": 18},
        {"label": "support-c", "x": 512, "y": 470, "radius": 18},
        {"label": "causeway-m", "x": 512, "y": 370, "radius": 18},
        {"label": "ne-gate-mouth", "x": 770, "y": 292, "radius": 18},
        {"label": "terminal-north", "x": 860, "y": 170, "radius": 18},
        {"label": "nw-bay", "x": 340, "y": 170, "radius": 18},
        {"label": "armory-vault", "x": 872, "y": 636, "radius": 18},
    ]

    zones = [
        {"id": "west-control", "kind": "relay", "rect": [36, 56, 192, 716]},
        {"id": "south-pincers", "kind": "staging", "rect": [200, 512, 988, 716]},
        {"id": "se-armory", "kind": "vault", "rect": [776, 556, 980, 712]},
        {"id": "north-vault", "kind": "objective", "rect": [216, 56, 988, 280]},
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
        notes="Ferrum M2 v2: Split Pincer Fabrication Quadrants + conveyor-south laserGate & SE Tool Armory unlock.",
    )


if __name__ == "__main__":
    default_out = ROOT / "assets" / "custom" / TERRAIN_ID
    build(Path(sys.argv[1]) if len(sys.argv) > 1 else default_out)

"""Vanguard (Mercenary) M2 Tiered Escarpment Redoubts (mercenary-broken-escarpment) — v2 2.5D Pixel-Art.

Archetype: arch-tiered-bastion | Flow: flow-diagonal-sw-ne | Loop: loop-split-front-assault
SW->NE diagonal ascent across terraced sandstone escarpments: deploy SW Foothills, fight East to flip
escarpment-south (unlocking SE Locked Supply Armory door 272), blast 56px NE Ridge breakable 301 wall + drum
flank shortcut, and capture escarpment-north atop NE Command Bastion.
"""
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT / "tools") not in sys.path:
    sys.path.insert(0, str(ROOT / "tools"))

import pixel_terrain_engine as pe

TERRAIN_ID = "mercenary-broken-escarpment"
DISPLAY_NAME = "Broken Escarpment Redoubts"
ARCHETYPE_ID = "arch-tiered-bastion"
LOOP_ID = "loop-split-front-assault"
FLOW_ID = "flow-diagonal-sw-ne"
SEED = 35022


def build(out_dir: Path):
    pc = pe.PixelCanvas("mercenary", seed=SEED)
    pc.draw_wall_segment((0, 0, 511, 20))
    pc.draw_wall_segment((0, 368, 511, 383))
    pc.draw_wall_segment((0, 20, 12, 368))
    pc.draw_wall_segment((500, 20, 511, 368))

    # Sandstone Escarpment Cliffs shaping SW -> Center -> NE Tiers (leaving NW (92,200) shelf open!)
    pc.draw_cliff_mass([(108, 28), (206, 26), (212, 82), (112, 86)], face_h=14, add_vines=False)
    pc.draw_cliff_mass([(288, 280), (356, 276), (360, 356), (292, 360)], face_h=14, add_vines=False)

    # West Ridge Ramp & SW Foothills Camp
    pc.draw_tiled_floor((18, 28, 102, 240), tile_size=16, variant="concrete")
    pc.draw_tiled_floor((28, 240, 204, 358), tile_size=16, variant="concrete")
    pc.draw_helipad(112, 304, r=24)

    # Center Escarpment Terrace + SE Locked Armory (x=384..492, y=250..356)
    pc.draw_tiled_floor((208, 134, 364, 268), tile_size=16, variant="alt")
    pc.draw_tiled_floor((388, 258, 492, 354), tile_size=16, variant="alt")
    pc.draw_caution_strip((422, 248, 456, 256))
    pc.draw_wall_segment((382, 248, 494, 258), door_gaps=[(422, 246, 450, 260)])
    pc.draw_wall_segment((382, 258, 392, 360))

    # NE Redoubt Bastion (escarpment-north) with 56px South-West Breachable 301 Wall (x=330..358, y=126..140 -> 660..716px)
    pc.draw_tiled_floor((298, 28, 494, 132), tile_size=16, variant="concrete")
    pc.draw_stairs((416, 120, 464, 140), horizontal=True)
    pc.draw_wall_segment((296, 126, 496, 136), door_gaps=[(330, 124, 358, 138), (416, 124, 464, 138)])

    clear_checkpoints = [
        {"label": "nw-carrier-drop", "x": 92, "y": 200, "radius": 18},
        {"label": "west-ramp-m", "x": 116, "y": 400, "radius": 18},
        # SW Foothills Squad Deployment
        {"label": "commander-1", "x": 130, "y": 564, "radius": 18},
        {"label": "commander-2", "x": 130, "y": 604, "radius": 18},
        {"label": "commander-3", "x": 130, "y": 644, "radius": 18},
        {"label": "commander-4", "x": 168, "y": 564, "radius": 18},
        {"label": "soldier-1", "x": 168, "y": 604, "radius": 18},
        {"label": "soldier-2", "x": 168, "y": 644, "radius": 18},
        {"label": "soldier-3", "x": 206, "y": 564, "radius": 18},
        {"label": "soldier-4", "x": 206, "y": 604, "radius": 18},
        {"label": "soldier-5", "x": 206, "y": 644, "radius": 18},
        {"label": "soldier-6", "x": 244, "y": 604, "radius": 18},
        {"label": "wspec-1", "x": 244, "y": 564, "radius": 18},
        {"label": "wspec-2", "x": 244, "y": 644, "radius": 18},
        {"label": "bhunter-1", "x": 282, "y": 564, "radius": 18},
        {"label": "bhunter-2", "x": 282, "y": 604, "radius": 18},
        # Escarpment Terraces, Terminals, Armory & NE Bastion
        {"label": "center-terrace", "x": 512, "y": 390, "radius": 18},
        {"label": "terminal-south", "x": 660, "y": 460, "radius": 18},
        {"label": "ne-east-stairs", "x": 880, "y": 262, "radius": 18},
        {"label": "terminal-north", "x": 860, "y": 150, "radius": 18},
        {"label": "armory-vault", "x": 872, "y": 620, "radius": 18},
        {"label": "support-w", "x": 140, "y": 320, "radius": 18},
        {"label": "support-sw", "x": 380, "y": 620, "radius": 18},
    ]

    zones = [
        {"id": "sw-foothills", "kind": "staging", "rect": [44, 480, 408, 716]},
        {"id": "mid-escarpment", "kind": "gallery", "rect": [416, 268, 728, 536]},
        {"id": "se-armory", "kind": "vault", "rect": [776, 516, 984, 712]},
        {"id": "ne-redoubt", "kind": "objective", "rect": [596, 56, 988, 256]},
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
        notes="Vanguard M2 v2: SW->NE Tiered Escarpment Redoubts with SE Locked Armory + NE 301 breakable ridge wall.",
    )


if __name__ == "__main__":
    default_out = ROOT / "assets" / "custom" / TERRAIN_ID
    build(Path(sys.argv[1]) if len(sys.argv) > 1 else default_out)

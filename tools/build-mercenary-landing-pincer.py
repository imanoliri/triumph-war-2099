"""Vanguard (Mercenary) M3 Armored Runway Piers (mercenary-landing-pincer) — v2 2.5D Pixel-Art.

Archetype: arch-pier-grid | Flow: flow-east-west-counter | Loop: loop-two-stage-boss-siege
East->West counter-assault across three armored frontier runway piers separated by rocky ravine chasms:
deploy East Landing Apron, charge West past turbine-wash hazards & canister traps (or ride East->West dock telepads),
and shatter Dune Dreadnought on the fortified West Spire Pier (keeping NW (92,200) connected pre-gate).
"""
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT / "tools") not in sys.path:
    sys.path.insert(0, str(ROOT / "tools"))

import pixel_terrain_engine as pe

TERRAIN_ID = "mercenary-landing-pincer"
DISPLAY_NAME = "Armored Runway Piers"
ARCHETYPE_ID = "arch-pier-grid"
LOOP_ID = "loop-two-stage-boss-siege"
FLOW_ID = "flow-east-west-counter"
SEED = 35033


def build(out_dir: Path):
    pc = pe.PixelCanvas("mercenary", seed=SEED)
    pc.draw_wall_segment((0, 0, 511, 20))
    pc.draw_wall_segment((0, 368, 511, 383))
    pc.draw_wall_segment((0, 20, 12, 368))
    pc.draw_wall_segment((500, 20, 511, 368))

    # Rocky Canyon Ravine Dividers separating the 3 parallel E->W Runway Piers (drawn between piers!)
    pc.draw_cliff_mass([(164, 114), (344, 112), (346, 152), (166, 154)], face_h=12, add_vines=False)
    pc.draw_cliff_mass([(164, 232), (344, 230), (346, 270), (166, 272)], face_h=12, add_vines=False)

    # West Boss Spire Pier (x=20..158, y=30..358, keeps NW carrier (92, 200) open!)
    pc.draw_tiled_floor((20, 30, 158, 358), tile_size=16, variant="alt")
    pc.draw_grate_bay((56, 156, 126, 230))
    pc.draw_creep_breach(108, 192, 20, 18, vines=False)

    # Three Parallel Runway Piers spanning Center
    pc.draw_tiled_floor((158, 34, 380, 108), tile_size=16, variant="concrete")
    pc.draw_tiled_floor((158, 160, 380, 224), tile_size=16, variant="concrete")
    pc.draw_tiled_floor((158, 278, 380, 354), tile_size=16, variant="concrete")
    pc.draw_caution_strip((160, 160, 378, 165))
    pc.draw_caution_strip((160, 219, 378, 224))

    # East Landing Staging Apron (x=380..494, y=30..358)
    pc.draw_tiled_floor((380, 30, 494, 358), tile_size=16, variant="concrete")
    pc.draw_helipad(444, 192, r=26)

    clear_checkpoints = [
        {"label": "nw-carrier-drop", "x": 92, "y": 200, "radius": 18},
        # East Landing Staging Squad
        {"label": "commander-1", "x": 816, "y": 330, "radius": 18},
        {"label": "commander-2", "x": 816, "y": 370, "radius": 18},
        {"label": "commander-3", "x": 816, "y": 410, "radius": 18},
        {"label": "commander-4", "x": 816, "y": 450, "radius": 18},
        {"label": "soldier-1", "x": 856, "y": 310, "radius": 18},
        {"label": "soldier-2", "x": 856, "y": 350, "radius": 18},
        {"label": "soldier-3", "x": 856, "y": 390, "radius": 18},
        {"label": "soldier-4", "x": 856, "y": 430, "radius": 18},
        {"label": "soldier-5", "x": 856, "y": 470, "radius": 18},
        {"label": "soldier-6", "x": 896, "y": 350, "radius": 18},
        {"label": "wspec-1", "x": 896, "y": 390, "radius": 18},
        {"label": "wspec-2", "x": 896, "y": 430, "radius": 18},
        {"label": "bhunter-1", "x": 936, "y": 360, "radius": 18},
        {"label": "bhunter-2", "x": 936, "y": 400, "radius": 18},
        # Three Runway Piers + West Boss Spire
        {"label": "north-pier-m", "x": 512, "y": 144, "radius": 18},
        {"label": "mid-pier-m", "x": 512, "y": 384, "radius": 18},
        {"label": "south-pier-m", "x": 512, "y": 632, "radius": 18},
        {"label": "boss-spire", "x": 220, "y": 384, "radius": 18},
        {"label": "west-nest-n", "x": 160, "y": 144, "radius": 18},
        {"label": "west-nest-s", "x": 160, "y": 632, "radius": 18},
        {"label": "pad-se", "x": 816, "y": 632, "radius": 18},
        {"label": "support-e-n", "x": 816, "y": 144, "radius": 18},
        {"label": "support-e-s", "x": 740, "y": 632, "radius": 18},
    ]

    zones = [
        {"id": "east-landing", "kind": "staging", "rect": [760, 60, 988, 716]},
        {"id": "north-pier", "kind": "pier", "rect": [316, 68, 760, 216]},
        {"id": "mid-pier", "kind": "pier", "rect": [316, 320, 760, 448]},
        {"id": "south-pier", "kind": "pier", "rect": [316, 556, 760, 708]},
        {"id": "west-spire", "kind": "boss", "rect": [40, 60, 316, 716]},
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
        notes="Vanguard M3 v2: East->West Armored Runway Piers converging on Dune Dreadnought West Spire + Telepad Pincers.",
    )


if __name__ == "__main__":
    default_out = ROOT / "assets" / "custom" / TERRAIN_ID
    build(Path(sys.argv[1]) if len(sys.argv) > 1 else default_out)

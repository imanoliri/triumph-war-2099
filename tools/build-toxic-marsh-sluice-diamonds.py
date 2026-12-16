"""Vex-Mire (Toxic Marsh) M3 Floodgate Quadrants (toxic-marsh-sluice-diamonds) — v2 2.5D Pixel-Art.

Archetype: arch-quadrant-vault | Flow: flow-split-pincer | Loop: loop-two-stage-boss-siege
Split Pincer West Floodgate Quadrants armed with a Plasma Cannon: advance NW & SW Dike Quadrants
to hit sluice-floodgate (dropping East Mire Sanctum Laser Gate + cooling caustic acid spillways),
then defeat Mire Hydra inside the East Sluice Hub.
"""
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT / "tools") not in sys.path:
    sys.path.insert(0, str(ROOT / "tools"))

import pixel_terrain_engine as pe

TERRAIN_ID = "toxic-marsh-sluice-diamonds"
DISPLAY_NAME = "Floodgate Mire Quadrants"
ARCHETYPE_ID = "arch-quadrant-vault"
LOOP_ID = "loop-two-stage-boss-siege"
FLOW_ID = "flow-split-pincer"
SEED = 36033


def build(out_dir: Path):
    pc = pe.PixelCanvas("toxic-marsh", seed=SEED)
    pc.draw_wall_segment((0, 0, 511, 20))
    pc.draw_wall_segment((0, 368, 511, 383))
    pc.draw_wall_segment((0, 20, 12, 368))
    pc.draw_wall_segment((500, 20, 511, 368))

    # Acid Sluice Basins framing Central Causeway
    pc.draw_liquid_chasm([(142, 108), (214, 108), (214, 152), (142, 152)])
    pc.draw_liquid_chasm([(142, 232), (214, 232), (214, 276), (142, 276)])

    # West Promenade + NW & SW Pincer Quadrants (keeps (92,200) cleanly connected across West Dike)
    pc.draw_tiled_floor((18, 28, 134, 358), tile_size=16, variant="concrete")
    # Center Floodgate Causeway & Plasma Cannon Overlook
    pc.draw_tiled_floor((134, 156, 332, 228), tile_size=16, variant="concrete")
    pc.draw_tiled_floor((218, 34, 328, 354), tile_size=16, variant="alt")
    pc.draw_turret_pad(512, 330)
    pc.draw_caution_strip((326, 170, 336, 214))

    # East Mire Hydra Sanctum (gated by Sanctum Laser Gate)
    pc.draw_tiled_floor((336, 34, 494, 354), tile_size=16, variant="alt")
    pc.draw_grate_bay((384, 150, 462, 236))
    pc.draw_creep_breach(434, 192, 24, 22, vines=True)
    pc.draw_conduit_line([(96, 192), (336, 192)], glowing=True)

    # Interior Sluice Bulkhead separating East Mire Hydra Sanctum (gap 170..214 -> 340..428px)
    pc.draw_wall_segment((328, 20, 338, 368), door_gaps=[(326, 170, 340, 214)])

    clear_checkpoints = [
        {"label": "nw-carrier-drop", "x": 92, "y": 200, "radius": 18},
        {"label": "west-terminal", "x": 192, "y": 384, "radius": 18},
        # NW Pincer Staging
        {"label": "commander-1", "x": 110, "y": 116, "radius": 18},
        {"label": "commander-2", "x": 110, "y": 156, "radius": 18},
        {"label": "soldier-1", "x": 146, "y": 116, "radius": 18},
        {"label": "soldier-2", "x": 146, "y": 156, "radius": 18},
        {"label": "soldier-3", "x": 182, "y": 116, "radius": 18},
        {"label": "tracker-1", "x": 182, "y": 156, "radius": 18},
        {"label": "chemical-1", "x": 218, "y": 116, "radius": 18},
        # SW Pincer Staging
        {"label": "commander-3", "x": 110, "y": 584, "radius": 18},
        {"label": "commander-4", "x": 110, "y": 624, "radius": 18},
        {"label": "soldier-4", "x": 146, "y": 584, "radius": 18},
        {"label": "soldier-5", "x": 146, "y": 624, "radius": 18},
        {"label": "soldier-6", "x": 182, "y": 584, "radius": 18},
        {"label": "tracker-2", "x": 182, "y": 624, "radius": 18},
        {"label": "chemical-2", "x": 218, "y": 624, "radius": 18},
        # Center Dike, Support & East Boss Sanctum
        {"label": "center-cannon", "x": 512, "y": 384, "radius": 18},
        {"label": "support-n", "x": 512, "y": 150, "radius": 18},
        {"label": "support-s", "x": 512, "y": 620, "radius": 18},
        {"label": "sanctum-gate", "x": 666, "y": 384, "radius": 18},
        {"label": "boss-arena", "x": 850, "y": 384, "radius": 18},
        {"label": "sanctum-n", "x": 850, "y": 150, "radius": 18},
        {"label": "sanctum-s", "x": 850, "y": 620, "radius": 18},
    ]

    zones = [
        {"id": "west-pincers", "kind": "staging", "rect": [36, 56, 268, 716]},
        {"id": "center-sluice", "kind": "relay", "rect": [436, 68, 656, 708]},
        {"id": "hydra-sanctum", "kind": "boss", "rect": [676, 68, 988, 708]},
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
        notes="Vex-Mire M3 v2: Split-Pincer Floodgate Quadrants + Plasma Cannon + Laser Floodgate + Mire Hydra Sanctum.",
    )


if __name__ == "__main__":
    default_out = ROOT / "assets" / "custom" / TERRAIN_ID
    build(Path(sys.argv[1]) if len(sys.argv) > 1 else default_out)

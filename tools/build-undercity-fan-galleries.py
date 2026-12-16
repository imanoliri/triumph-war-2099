"""Umbra (Undercity) M3 Turbine Queen Sanctum (undercity-fan-galleries) — v2 2.5D Pixel-Art.

Archetype: arch-cavern-to-sanctum | Flow: flow-center-siege | Loop: loop-two-stage-boss-siege
Center Siege intake Plaza surrounded by converging ventilation fan ducts, SW Exhaust Relay
(fan-turbine-power energizing center plaza powerTurret, dropping Sanctum Laser Gate, and cooling exhaust slag),
and East Chitin Stalker Queen Turbine Sanctum.
"""
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT / "tools") not in sys.path:
    sys.path.insert(0, str(ROOT / "tools"))

import pixel_terrain_engine as pe

TERRAIN_ID = "undercity-fan-galleries"
DISPLAY_NAME = "Turbine Queen Sanctum"
ARCHETYPE_ID = "arch-cavern-to-sanctum"
LOOP_ID = "loop-two-stage-boss-siege"
FLOW_ID = "flow-center-siege"
SEED = 33033


def build(out_dir: Path):
    pc = pe.PixelCanvas("undercity", seed=SEED)
    pc.draw_wall_segment((0, 0, 511, 20))
    pc.draw_wall_segment((0, 368, 511, 383))
    pc.draw_wall_segment((0, 20, 12, 368))
    pc.draw_wall_segment((500, 20, 511, 368))

    # Cooling Sump Basins separating North/South outer fan ducts from Central Intake Plaza
    pc.draw_liquid_chasm([(140, 108), (210, 108), (210, 152), (140, 152)])
    pc.draw_liquid_chasm([(140, 232), (210, 232), (210, 276), (140, 276)])

    # West Intake Gallery + NW Carrier Vestibule (keeps (92, 200) cleanly connected into Center Plaza)
    pc.draw_tiled_floor((18, 28, 128, 358), tile_size=16, variant="concrete")

    # Central Turbine Intake Plaza (flow-center-siege squad deploy + center powerTurret pad)
    pc.draw_tiled_floor((130, 156, 336, 228), tile_size=16, variant="concrete")
    pc.draw_tiled_floor((214, 34, 334, 354), tile_size=16, variant="alt")
    pc.draw_grate_bay((228, 162, 286, 222))
    pc.draw_turret_pad(512, 330)
    pc.draw_caution_strip((330, 170, 340, 214))

    # East Queen Turbine Sanctum (y=36..354, x=340..496), gated by center Sanctum Laser Gate
    pc.draw_tiled_floor((340, 34, 496, 354), tile_size=16, variant="alt")
    pc.draw_grate_bay((386, 150, 464, 236))
    pc.draw_creep_breach(436, 192, 24, 22, vines=False)
    pc.draw_conduit_line([(64, 304), (256, 304), (256, 192), (340, 192)], glowing=True)

    # Interior Ventilation Bulkheads separating East Boss Sanctum (only Center gate gap 332..344, y=170..214)
    pc.draw_wall_segment((332, 20, 342, 368), door_gaps=[(330, 170, 344, 214)])

    clear_checkpoints = [
        # NW Carrier Drop + West Turbine Intake
        {"label": "nw-carrier-drop", "x": 92, "y": 200, "radius": 18},
        {"label": "west-intake-s", "x": 120, "y": 580, "radius": 18},
        {"label": "terminal-turbine-power", "x": 144, "y": 616, "radius": 18},
        # Center Siege Squad Staging
        {"label": "commander-1", "x": 460, "y": 360, "radius": 18},
        {"label": "commander-2", "x": 460, "y": 400, "radius": 18},
        {"label": "commander-3", "x": 496, "y": 360, "radius": 18},
        {"label": "commander-4", "x": 496, "y": 400, "radius": 18},
        {"label": "soldier-1", "x": 532, "y": 360, "radius": 18},
        {"label": "soldier-2", "x": 532, "y": 400, "radius": 18},
        {"label": "soldier-3", "x": 568, "y": 360, "radius": 18},
        {"label": "soldier-4", "x": 568, "y": 400, "radius": 18},
        {"label": "soldier-5", "x": 532, "y": 290, "radius": 18},
        {"label": "soldier-6", "x": 532, "y": 470, "radius": 18},
        {"label": "ambusher-1", "x": 496, "y": 290, "radius": 18},
        {"label": "ambusher-2", "x": 496, "y": 470, "radius": 18},
        {"label": "flamer-1", "x": 460, "y": 290, "radius": 18},
        {"label": "flamer-2", "x": 460, "y": 470, "radius": 18},
        # Ducts, Pre-Gate Support, Laser Gate & Queen Sanctum
        {"label": "north-fan-duct", "x": 512, "y": 150, "radius": 18},
        {"label": "south-fan-duct", "x": 512, "y": 616, "radius": 18},
        {"label": "support-nw", "x": 144, "y": 150, "radius": 18},
        {"label": "support-center-s", "x": 512, "y": 540, "radius": 18},
        {"label": "sanctum-gate", "x": 674, "y": 384, "radius": 18},
        {"label": "boss-arena", "x": 850, "y": 384, "radius": 18},
        {"label": "sanctum-ne", "x": 850, "y": 150, "radius": 18},
        {"label": "sanctum-se", "x": 850, "y": 620, "radius": 18},
    ]

    zones = [
        {"id": "west-intake", "kind": "relay", "rect": [36, 56, 256, 716]},
        {"id": "center-plaza", "kind": "staging", "rect": [260, 68, 664, 708]},
        {"id": "queen-sanctum", "kind": "boss", "rect": [680, 68, 992, 708]},
    ]

    pe.export_terrain(
        out_dir=out_dir,
        terrain_id=TERRAIN_ID,
        display_name=DISPLAY_NAME,
        biome_key="undercity",
        archetype_id=ARCHETYPE_ID,
        loop_id=LOOP_ID,
        flow_id=FLOW_ID,
        seed=SEED,
        canvas=pc,
        zones=zones,
        clear_checkpoints=clear_checkpoints,
        notes="Umbra M3 v2: Center-Siege Turbine Plaza -> fan-turbine-power laserGate & center turret -> Chitin Stalker Queen.",
    )


if __name__ == "__main__":
    default_out = ROOT / "assets" / "custom" / TERRAIN_ID
    build(Path(sys.argv[1]) if len(sys.argv) > 1 else default_out)

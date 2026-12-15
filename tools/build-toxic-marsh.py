"""Vex-Mire (Toxic Marsh) M1 Spore Dyke Archipelago (toxic-marsh) — v2 2.5D Pixel-Art.

Archetype: arch-archipelago-bridges | Flow: flow-diagonal-nw-se | Loop: loop-outbreak-purge
NW->SE bio-vat island raid: deploy NW Dyke Staging (preserving (72,136) & (92,200) for tank & carrier drops),
push South past growplant clusters & spore hazards to flip bio-containment-alpha (activating the Central
Energy Dyke Bridge over the acid channel), and purge East Marsh Islands to capture bio-containment-beta.
"""
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT / "tools") not in sys.path:
    sys.path.insert(0, str(ROOT / "tools"))

import pixel_terrain_engine as pe

TERRAIN_ID = "toxic-marsh"
DISPLAY_NAME = "Spore Dyke Archipelago"
ARCHETYPE_ID = "arch-archipelago-bridges"
LOOP_ID = "loop-outbreak-purge"
FLOW_ID = "flow-diagonal-nw-se"
SEED = 36011


def build(out_dir: Path):
    pc = pe.PixelCanvas("toxic-marsh", seed=SEED)
    pc.draw_wall_segment((0, 0, 511, 20))
    pc.draw_wall_segment((0, 368, 511, 383))
    pc.draw_wall_segment((0, 20, 12, 368))
    pc.draw_wall_segment((500, 20, 511, 368))

    # Central Acid Marsh Channel separating West Bio-Dykes from East Mire Islands
    pc.draw_liquid_chasm(
        [(214, 20), (304, 20), (296, 368), (204, 368)],
        crust_islands=[[(240, 70), (276, 68), (278, 108), (238, 112)], [(236, 272), (272, 268), (276, 308), (234, 310)]],
    )

    # Walkable Central Energy Dyke Bridge across Acid Channel (y=166..206 -> 332..412px, gated by `bridges`)
    pc.draw_bridge_abutment((396, 332, 620, 412), clear_if_walkable=True)
    pc.draw_tiled_floor((198, 168, 310, 204), tile_size=16, variant="alt", clear_mask=True)
    pc.draw_caution_strip((198, 168, 310, 172))
    pc.draw_caution_strip((198, 200, 310, 204))

    # NW Dyke Compound & SW Spore Vat Island (keeps (72,136) & (92,200) open)
    pc.paint_ground_patch([(22, 32), (200, 32), (200, 358), (22, 358)], alt_rgb=(54, 72, 48))
    pc.draw_tiled_floor((28, 36, 192, 176), tile_size=16, variant="concrete")
    pc.draw_helipad(54, 76, r=22)
    pc.draw_tiled_floor((48, 232, 188, 354), tile_size=16, variant="alt")
    pc.draw_vine_flora(110, 204)
    pc.draw_conduit_line([(120, 308), (196, 308), (196, 186), (214, 186)], glowing=True)

    # East Marsh Bio-Vat Islands (NE Containment Lab + SE Alpha/Beta Spire)
    pc.paint_ground_patch([(312, 32), (492, 32), (492, 358), (312, 358)], alt_rgb=(54, 72, 48))
    pc.draw_tiled_floor((318, 38, 488, 186), tile_size=16, variant="concrete")
    pc.draw_tiled_floor((318, 214, 488, 354), tile_size=16, variant="alt")
    pc.draw_creep_breach(432, 112, 20, 16, vines=True)
    pc.draw_vine_flora(410, 280)

    clear_checkpoints = [
        {"label": "nw-tank-drop", "x": 72, "y": 136, "radius": 18},
        {"label": "nw-carrier-drop", "x": 92, "y": 200, "radius": 18},
        # NW Dyke Staging Squad
        {"label": "commander-1", "x": 120, "y": 116, "radius": 18},
        {"label": "commander-2", "x": 120, "y": 156, "radius": 18},
        {"label": "commander-3", "x": 120, "y": 196, "radius": 18},
        {"label": "commander-4", "x": 156, "y": 116, "radius": 18},
        {"label": "soldier-1", "x": 156, "y": 156, "radius": 18},
        {"label": "soldier-2", "x": 156, "y": 196, "radius": 18},
        {"label": "soldier-3", "x": 192, "y": 116, "radius": 18},
        {"label": "soldier-4", "x": 192, "y": 156, "radius": 18},
        {"label": "soldier-5", "x": 192, "y": 196, "radius": 18},
        {"label": "soldier-6", "x": 228, "y": 156, "radius": 18},
        # Pre-bridge SW Vat, Support, Bridge, East Vat Islands & Beta Terminal
        {"label": "sw-vat", "x": 220, "y": 580, "radius": 18},
        {"label": "terminal-alpha", "x": 240, "y": 620, "radius": 18},
        {"label": "support-troops", "x": 120, "y": 440, "radius": 18},
        {"label": "support-tank", "x": 320, "y": 620, "radius": 18},
        {"label": "bridge-west", "x": 370, "y": 372, "radius": 18},
        {"label": "bridge-mid", "x": 512, "y": 372, "radius": 18},
        {"label": "bridge-east", "x": 654, "y": 372, "radius": 18},
        {"label": "ne-bio-vat", "x": 760, "y": 200, "radius": 18},
        {"label": "se-bio-vat", "x": 850, "y": 600, "radius": 18},
        {"label": "terminal-beta", "x": 860, "y": 620, "radius": 18},
    ]

    zones = [
        {"id": "nw-dyke", "kind": "staging", "rect": [44, 64, 396, 360]},
        {"id": "sw-vat", "kind": "relay", "rect": [96, 464, 376, 708]},
        {"id": "east-islands", "kind": "objective", "rect": [624, 64, 984, 712]},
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
        notes="Vex-Mire M1 v2: NW->SE Spore Dyke Archipelago with Central Energy Dyke Bridge + Acid Channel + Growplants.",
    )


if __name__ == "__main__":
    default_out = ROOT / "assets" / "custom" / TERRAIN_ID
    build(Path(sys.argv[1]) if len(sys.argv) > 1 else default_out)

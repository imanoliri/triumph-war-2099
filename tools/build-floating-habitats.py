"""Wave 4 v2 builder: Aetheris M1 - Floating Habitats Station Strike (arch-archipelago-bridges / flow-south-north)."""
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))

from pixel_terrain_engine import PixelCanvas, export_terrain


def build(out_dir):
    # Sky & drifting cloud abyss solid; carve suspended islands & varied-width skybridges
    c = PixelCanvas(biome_key="floating-habitats", seed=4201, base_solid=True)

    # Structural sky-dock islands (512x384 -> 2x 1024x768)
    # 1. West Carrier Landing & Support Spine (connects (72,136)/(92,200), (210,200), SW spawn & (285,680))
    c.draw_tiled_polygon([(24, 50), (156, 50), (156, 356), (24, 356)], tile_size=14, variant="concrete", clear_mask=True)
    # 2. South Hangar & Deployment Island (staging y=520..700 in 1024)
    c.draw_tiled_polygon([(140, 256), (344, 256), (366, 290), (344, 354), (140, 354)], tile_size=16, variant="steel", clear_mask=True)
    # 3. East Climate Vault Island (SE terminal (850, 590) + SE bridgehead)
    c.draw_tiled_polygon([(360, 232), (474, 232), (484, 290), (474, 346), (360, 346), (348, 290)], tile_size=14, variant="concrete", clear_mask=True)
    # 4. Central Overwatch Island (Platform Defender 300px perch + plasma cannon)
    c.draw_tiled_polygon([(192, 146), (318, 146), (330, 192), (318, 236), (192, 236), (180, 192)], tile_size=14, variant="industrial", clear_mask=True)
    # 5. North Stabilizer Island Group (NW (450,170), Mid (670,170), NE (850,170) terminal)
    c.draw_tiled_polygon([(190, 42), (474, 42), (484, 92), (474, 134), (190, 134), (176, 92)], tile_size=14, variant="steel", clear_mask=True)

    # Permanent Skybridges (varied widths) linking Archipelago
    c.draw_tiled_floor((144, 72, 206, 118), tile_size=12, variant="metal", clear_mask=True)    # NW carrier <-> North Stabilizer
    c.draw_tiled_floor((232, 128, 282, 154), tile_size=12, variant="metal", clear_mask=True)   # Center Spire <-> North Island
    c.draw_tiled_floor((232, 228, 282, 264), tile_size=12, variant="metal", clear_mask=True)   # South Staging <-> Center Spire
    c.draw_tiled_floor((326, 268, 372, 326), tile_size=12, variant="metal", clear_mask=True)   # South Staging <-> SE Climate Island
    c.draw_tiled_floor((404, 126, 450, 244), tile_size=12, variant="metal", clear_mask=True)   # NE <-> SE East Skybridge

    # Bridge deck + abutment for East-Center dynamic `bridges` energy shortcut (1024: x=654..812, y=344..424 spanning Spire -> East Spine)
    c.draw_tiled_floor((327, 174, 406, 210), tile_size=12, variant="metal", clear_mask=True)
    c.draw_caution_strip((327, 172, 406, 176))
    c.draw_caution_strip((327, 208, 406, 212))
    c.draw_bridge_abutment((654, 344, 812, 424), clear_if_walkable=True)

    # Island habitat cover bulkheads & airlock thresholds
    c.draw_wall_segment((292, 46, 304, 132), door_gaps=[(290, 74, 306, 108)], solid=True)
    c.draw_helipad(46, 100, r=14)
    c.draw_helipad(215, 306, r=18)
    c.draw_caution_strip((144, 74, 160, 116))
    c.draw_caution_strip((236, 130, 278, 148))
    c.draw_conduit_line([(96, 100), (256, 192), (425, 85), (425, 295)], glowing=True)
    c.draw_boulder_cluster(100, 250, count=3, solid=False)

    clear_checkpoints = [
        {"x": x, "y": y, "radius": 20, "label": f"float-m1-{i}"}
        for i, (x, y) in enumerate([
            (72, 136), (92, 200), (210, 200), (285, 680), (430, 610),
            (512, 384), (250, 175), (450, 170), (670, 170), (850, 170),
            (450, 600), (696, 600), (850, 590), (850, 384), (670, 110), (850, 640),
        ])
    ]
    zones = [
        {"id": "west-carrier-spine", "kind": "sky-pier", "rect": [48, 100, 312, 712]},
        {"id": "south-launch-deck", "kind": "staging-island", "rect": [280, 512, 710, 708]},
        {"id": "central-overwatch-spire", "kind": "turret-island", "rect": [368, 292, 648, 472]},
        {"id": "north-stabilizer-deck", "kind": "terminal-island", "rect": [360, 96, 956, 268]},
        {"id": "se-climate-vault", "kind": "terminal-island", "rect": [704, 464, 956, 692]},
    ]
    breaches = [
        {"id": "east-center-energy-span", "kind": "energy-bridge", "center": [692, 384]},
    ]

    export_terrain(
        out_dir=out_dir,
        terrain_id="floating-habitats",
        display_name="Floating Habitats Station Strike",
        biome_key="floating-habitats",
        archetype_id="arch-archipelago-bridges",
        loop_id="loop-outbreak-purge",
        flow_id="flow-south-north",
        seed=4201,
        canvas=c,
        zones=zones,
        clear_checkpoints=clear_checkpoints,
        breaches=breaches,
        notes="Wave 4 v2 pixel-art rebuild: S->N floating archipelago decks linked by varied-width skybridges, East-Center energy span & 300px overwatch spire.",
    )


if __name__ == "__main__":
    target = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else ROOT / "assets/custom/floating-habitats"
    build(target)

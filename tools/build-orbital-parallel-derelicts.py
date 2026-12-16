"""Wave 5 v2 builder: Station-Sigma M3 Boss - Parallel Derelicts (arch-archipelago-bridges / flow-split-pincer)."""
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))

from pixel_terrain_engine import PixelCanvas, export_terrain


def build(out_dir):
    c = PixelCanvas(biome_key="orbital", seed=5103, base_solid=True)

    # Twin jagged derelict hull wrecks floating in deep starfield + East Dreadnought Core island (512x384 space)
    # 1. West Cryo Tether Spine (connects (72,136)/(92,200), North Split Squad & South Split Squad)
    c.draw_tiled_polygon([(24, 52), (124, 52), (124, 346), (24, 346)], tile_size=14, variant="concrete", clear_mask=True)
    # 2. North Derelict Hull Wreck (wide orbital salvage platform y=96..296 in 1024)
    c.draw_tiled_polygon([(114, 48), (382, 48), (446, 78), (446, 134), (358, 148), (114, 146)], tile_size=14, variant="steel", clear_mask=True)
    # 3. South Derelict Hull Wreck (y=488..692 in 1024)
    c.draw_tiled_polygon([(114, 244), (358, 244), (446, 258), (446, 314), (382, 346), (114, 346)], tile_size=14, variant="industrial", clear_mask=True)
    # 4. East Dreadnought Core Island (houses Void Hull Behemoth at (810, 390) => 405, 195 in 512)
    c.draw_tiled_polygon([(334, 146), (464, 146), (476, 195), (464, 248), (334, 248), (324, 195)], tile_size=14, variant="steel", clear_mask=True)

    # East Docking Links joining North Wreck & South Wreck into East Dreadnought Core
    c.draw_tiled_floor((392, 124, 444, 160), tile_size=12, variant="metal", clear_mask=True)
    c.draw_tiled_floor((392, 236, 444, 272), tile_size=12, variant="metal", clear_mask=True)

    # Central Umbilical Energy Bridge (`bridges`) spanning mid-chasm (1024: x=460..540, y=292..488, N-S bridge!)
    c.draw_tiled_floor((220, 128, 280, 152), tile_size=12, variant="concrete", clear_mask=True)  # North abutment collar
    c.draw_tiled_floor((220, 238, 280, 260), tile_size=12, variant="concrete", clear_mask=True)  # South abutment collar
    c.draw_tiled_floor((232, 148, 268, 242), tile_size=12, variant="metal", clear_mask=True)
    c.draw_caution_strip((230, 148, 234, 242))
    c.draw_caution_strip((266, 148, 270, 242))
    c.draw_bridge_abutment((460, 292, 540, 488), clear_if_walkable=True)

    # Derelict bulkhead cover ribs along North & South hulls
    c.draw_wall_segment((286, 44, 298, 150), door_gaps=[(284, 74, 300, 108)], solid=True)
    c.draw_wall_segment((286, 240, 298, 350), door_gaps=[(284, 286, 300, 320)], solid=True)

    c.draw_helipad(46, 100, r=14)
    c.draw_helipad(88, 92, r=15)
    c.draw_helipad(88, 294, r=15)
    c.draw_turret_pad(810, 390)
    c.draw_conduit_line([(96, 100), (418, 100), (418, 294), (96, 294)], glowing=True)
    c.draw_boulder_cluster(372, 195, count=3, solid=False)

    clear_checkpoints = [
        {"x": x, "y": y, "radius": 20, "label": f"orbital-m3-{i}"}
        for i, (x, y) in enumerate([
            (72, 136), (92, 200), (160, 180), (160, 390), (160, 600),
            (320, 170), (320, 610), (500, 170), (500, 610), (740, 180),
            (740, 610), (835, 220), (835, 560), (810, 390), (700, 390),
        ])
    ]
    zones = [
        {"id": "west-tether-spine", "kind": "split-staging", "rect": [48, 104, 248, 692]},
        {"id": "north-derelict-hull", "kind": "hull-wreck", "rect": [228, 96, 892, 296]},
        {"id": "south-derelict-hull", "kind": "hull-wreck", "rect": [228, 488, 892, 692]},
        {"id": "east-dreadnought-core", "kind": "boss-core", "rect": [648, 292, 952, 496]},
    ]
    breaches = [
        {"id": "central-umbilical-bridge", "kind": "energy-bridge", "center": [500, 390]},
    ]

    export_terrain(
        out_dir=out_dir,
        terrain_id="orbital-parallel-derelicts",
        display_name="Orbital M3 Boss · Parallel Derelicts",
        biome_key="orbital",
        archetype_id="arch-archipelago-bridges",
        loop_id="loop-two-stage-boss-siege",
        flow_id="flow-split-pincer",
        seed=5103,
        canvas=c,
        zones=zones,
        clear_checkpoints=clear_checkpoints,
        breaches=breaches,
        notes="Wave 5 v2 pixel-art rebuild: twin jagged hull wrecks with central umbilical energy bridge, hull telepads & East Dreadnought Core.",
    )


if __name__ == "__main__":
    target = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else ROOT / "assets/custom/orbital-parallel-derelicts"
    build(target)

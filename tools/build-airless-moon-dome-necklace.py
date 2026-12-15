"""Wave 4 v2 builder: Luna-IX M3 Boss - Dome Necklace (arch-cavern-to-sanctum / flow-diagonal-sw-ne)."""
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))

from pixel_terrain_engine import PixelCanvas, export_terrain


def build(out_dir):
    # Base solid vacuum caldera; carve natural SW->NE stepped lunar caverns & interconnected polygonal domes
    c = PixelCanvas(biome_key="airless-moon", seed=4103, base_solid=True)

    # Paint solid crater-cliff backdrop on rock areas so solid cliffs have rich lunar texture
    c.paint_ground_patch([(0, 16), (511, 16), (511, 383), (0, 383)], alt_rgb=(54, 58, 68), edge_jitter=10, clear_mask=False)

    # 1. NW Carrier pad & West Crater Rim Spine leading into SW Deployment Cavern
    c.carve_organic_floor_polygon([(22, 54), (42, 46), (98, 48), (112, 86), (114, 224), (24, 224)], use_alt=True)
    # 2. SW Staging Dome / Landing Cavern (x=60..300, y=440..700 in 1024)
    c.carve_organic_floor_polygon([(24, 222), (168, 220), (194, 272), (186, 336), (150, 350), (36, 348), (22, 300)], use_alt=True)
    c.draw_tiled_polygon([(46, 250), (146, 250), (162, 290), (146, 336), (46, 336), (32, 290)], tile_size=14, variant="concrete", clear_mask=True)

    # 3. NW Crystal Terrace Spur (connected both to NW carrier and Central Dome)
    c.carve_organic_floor_polygon([(108, 66), (196, 60), (222, 108), (218, 158), (108, 162)], use_alt=True)
    c.draw_tiled_polygon([(120, 74), (202, 74), (212, 114), (202, 150), (120, 150), (110, 114)], tile_size=14, variant="steel", clear_mask=True)

    # 4. Central Polygonal Pressurized Dome Plaza (rising NE from SW staging)
    c.carve_organic_floor_polygon([(176, 172), (245, 134), (324, 130), (344, 238), (280, 266), (188, 286)], use_alt=False)
    c.draw_tiled_polygon([(205, 160), (295, 152), (325, 192), (295, 238), (205, 238), (182, 198)], tile_size=14, variant="industrial", clear_mask=True)

    # 5. SE Auxiliary Airlock Dome (low flank approach into NE Sanctum)
    c.carve_organic_floor_polygon([(216, 272), (345, 254), (448, 248), (464, 304), (446, 344), (228, 344)], use_alt=True)

    # 6. NE Crater Tyrant Vacuum Sanctum (x=568..952, y=96..548 in 1024)
    c.carve_organic_floor_polygon([(284, 58), (340, 44), (460, 48), (484, 138), (476, 258), (314, 258), (288, 148)], use_alt=False)
    c.draw_tiled_polygon([(316, 62), (456, 62), (472, 140), (456, 224), (316, 224), (298, 140)], tile_size=14, variant="steel", clear_mask=True)

    # Architectural framing walls & crater-rim borders (purely surrounding carved corridors)
    c.draw_wall_segment((286, 134, 338, 146), door_gaps=[(300, 132, 326, 148)], solid=True)
    c.draw_conduit_line([(96, 290), (248, 195), (410, 150)], glowing=True)
    c.draw_conduit_line([(160, 110), (248, 195), (360, 300), (415, 220)], glowing=True)
    c.draw_helipad(46, 100, r=14)
    c.draw_helipad(96, 294, r=18)
    c.draw_crater_rim(252, 86, 14, 10, thickness=4, solid=True)
    c.draw_crater_rim(196, 318, 16, 12, thickness=5, solid=True)
    c.draw_boulder_cluster(412, 296, count=3, solid=False)

    clear_checkpoints = [
        {"x": x, "y": y, "radius": 20, "label": f"moon-m3-{i}"}
        for i, (x, y) in enumerate([
            (72, 136), (92, 200), (160, 600), (240, 580), (320, 220), (500, 390),
            (610, 384), (740, 240), (840, 240), (840, 390), (600, 170), (720, 580),
            (840, 580), (490, 590),
        ])
    ]
    zones = [
        {"id": "nw-carrier-pad", "kind": "airlock-pad", "rect": [56, 96, 218, 430]},
        {"id": "sw-staging-dome", "kind": "biodome-plaza", "rect": [64, 480, 340, 680]},
        {"id": "nw-crystal-terrace", "kind": "relic-terrace", "rect": [220, 140, 424, 308]},
        {"id": "central-biodome-hub", "kind": "biodome-plaza", "rect": [364, 304, 650, 476]},
        {"id": "ne-tyrant-sanctum", "kind": "boss-sanctum", "rect": [656, 112, 944, 460]},
    ]

    export_terrain(
        out_dir=out_dir,
        terrain_id="airless-moon-dome-necklace",
        display_name="Moon M3 Boss · Dome Necklace",
        biome_key="airless-moon",
        archetype_id="arch-cavern-to-sanctum",
        loop_id="loop-two-stage-boss-siege",
        flow_id="flow-diagonal-sw-ne",
        seed=4103,
        canvas=c,
        zones=zones,
        clear_checkpoints=clear_checkpoints,
        breaches=[],
        notes="Wave 4 v2 pixel-art rebuild: SW staging rising NE through polygonal biodome plazas and NW crystal spur into Crater Tyrant vacuum sanctum.",
    )


if __name__ == "__main__":
    target = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else ROOT / "assets/custom/airless-moon-dome-necklace"
    build(target)

"""Wave 4 v2 builder: Ashen M3 Boss - Enclave Spokes (arch-cavern-to-sanctum / flow-north-cqb-south)."""
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))

from pixel_terrain_engine import PixelCanvas, export_terrain


def build(out_dir):
    # Solid ash bedrock carved into North CQB Temple Chambers -> Ash Warden Southern Sanctum
    c = PixelCanvas(biome_key="abandoned", seed=4303, base_solid=True)
    c.paint_ground_patch([(0, 16), (511, 16), (511, 383), (0, 383)], alt_rgb=(70, 66, 62), edge_jitter=10, clear_mask=False)

    # 1. NW Carrier pad & North Enclave CQB Chambers (y=96..256 in 1024)
    c.carve_organic_floor_polygon([(24, 52), (464, 52), (470, 134), (24, 134)], use_alt=True)
    c.draw_tiled_floor((130, 56, 360, 124), tile_size=14, variant="steel", clear_mask=True)

    # 2. West Reliquary Corridor & South-West Crystal Shrine (x=140..360, y=240..660 in 1024)
    c.carve_organic_floor_polygon([(70, 130), (176, 130), (190, 344), (66, 344)], use_alt=True)
    # 3. East Ash Spoke Approach (x=660..880, y=240..660 in 1024)
    c.carve_organic_floor_polygon([(322, 130), (454, 130), (462, 344), (318, 344)], use_alt=True)
    # 4. Central Canyon Overlook & Cannon Bridge
    c.carve_organic_floor_polygon([(210, 128), (298, 128), (304, 240), (206, 240)], use_alt=False)

    # 5. Southern Obsidian Sanctum (Ash Warden Boss Arena y=480..688 in 1024)
    c.carve_organic_floor_polygon([(76, 232), (462, 232), (472, 346), (68, 346)], use_alt=False)
    c.draw_tiled_polygon([(130, 244), (390, 244), (428, 294), (390, 340), (130, 340), (92, 294)], tile_size=16, variant="industrial", clear_mask=True)

    # Volcanic ash glow chasm tucked inside mid-pillars
    c.draw_liquid_chasm([(186, 152), (208, 152), (208, 212), (186, 212)], solid=True)
    c.draw_liquid_chasm([(302, 152), (324, 152), (324, 212), (302, 212)], solid=True)

    # North CQB partition wall with 2 door gaps leading South
    c.draw_wall_segment((144, 120, 360, 130), door_gaps=[(148, 118, 174, 132), (322, 118, 354, 132)], solid=True)

    c.draw_helipad(46, 100, r=14)
    c.draw_helipad(254, 88, r=18)
    c.draw_turret_pad(512, 396)
    c.draw_conduit_line([(160, 90), (254, 90), (338, 90)], glowing=True)
    c.draw_conduit_line([(160, 126), (126, 210), (126, 294), (390, 294), (390, 210), (338, 126)], glowing=True)
    c.draw_vine_flora(96, 190)
    c.draw_vine_flora(422, 184)

    clear_checkpoints = [
        {"x": x, "y": y, "radius": 24, "label": f"abandoned-m3-{i}"}
        for i, (x, y) in enumerate([
            (72, 136), (92, 200), (240, 180), (508, 176), (760, 180),
            (250, 380), (512, 396), (760, 380), (250, 560), (420, 590),
            (540, 590), (740, 590), (840, 590), (840, 380),
        ])
    ]
    zones = [
        {"id": "north-cqb-nave", "kind": "temple-nave", "rect": [48, 104, 940, 268]},
        {"id": "west-reliquary-lane", "kind": "ash-corridor", "rect": [140, 260, 364, 688]},
        {"id": "center-cannon-perch", "kind": "overwatch-perch", "rect": [412, 256, 608, 480]},
        {"id": "east-spoke-lane", "kind": "ash-corridor", "rect": [644, 260, 910, 688]},
        {"id": "south-warden-sanctum", "kind": "boss-sanctum", "rect": [152, 464, 944, 692]},
    ]

    export_terrain(
        out_dir=out_dir,
        terrain_id="abandoned-enclave-spokes",
        display_name="Abandoned M3 Boss · Enclave Spokes",
        biome_key="abandoned",
        archetype_id="arch-cavern-to-sanctum",
        loop_id="loop-two-stage-boss-siege",
        flow_id="flow-north-cqb-south",
        seed=4303,
        canvas=c,
        zones=zones,
        clear_checkpoints=clear_checkpoints,
        breaches=[],
        notes="Wave 4 v2 pixel-art rebuild: North CQB temple chambers descending via dual ash corridors to Ash Warden south sanctum with relic crystal & cannon.",
    )


if __name__ == "__main__":
    target = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else ROOT / "assets/custom/abandoned-enclave-spokes"
    build(target)

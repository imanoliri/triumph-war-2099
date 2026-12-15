"""Wave 4 v2 builder: Luna-IX M2 - Crater Spokes (arch-concentric-citadel / flow-split-pincer)."""
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))

from pixel_terrain_engine import PixelCanvas, export_terrain


def build(out_dir):
    c = PixelCanvas(biome_key="airless-moon", seed=4102, base_solid=False)

    # South Bailey regolith & West/East pincer terraces
    c.paint_ground_patch([(34, 52), (482, 52), (482, 352), (34, 352)], edge_jitter=16)

    # Outer vacuum caldera cliffs (HUD top + South ridge + outer E/W flanks)
    c.draw_cliff_mass([(0, 0), (511, 0), (511, 26), (360, 32), (180, 30), (0, 26)], face_h=8, solid=True)
    c.draw_cliff_mass([(0, 356), (511, 356), (511, 383), (0, 383)], face_h=8, solid=True)
    c.draw_cliff_mass([(0, 28), (18, 28), (18, 358), (0, 358)], face_h=8, solid=True)
    c.draw_cliff_mass([(482, 28), (511, 28), (511, 358), (482, 358)], face_h=8, solid=True)

    # Stepped concentric bastion walls & cryo-vacuum chasm isolating East Crater Relay & Central Sanctum
    # Deep cryo-vacuum fissure dividing North-Center hub & East Flank (bridged on east spoke by dynamic `bridges`)
    c.draw_liquid_chasm([(326, 134), (478, 134), (478, 174), (326, 174)], crust_islands=[[(348, 148), (376, 146), (372, 162), (344, 160)]], solid=True)
    # West cryo chasm separating SW Bailey from West Relay spoke except wide West Rim Causeway & Bridge/Telepad
    c.draw_liquid_chasm([(140, 140), (192, 140), (192, 240), (140, 240)], solid=True)

    # Pressurized Sector Floors: West Crater Hub, East Crater Hub, Central Core Citadel, South Bailey Staging
    c.draw_tiled_floor((54, 48, 138, 138), tile_size=14, variant="concrete", border_caution=True, clear_mask=True)
    c.draw_tiled_floor((368, 48, 466, 132), tile_size=14, variant="concrete", border_caution=True, clear_mask=True)
    c.draw_tiled_floor((212, 152, 302, 242), tile_size=14, variant="steel", border_caution=True, clear_mask=True)
    c.draw_tiled_floor((156, 268, 360, 344), tile_size=16, variant="industrial", border_caution=False, clear_mask=True)

    # Bridge deck + abutment over Eastern Vacuum Fissure (`bridges` span at 1024: x=760..840, y=268..352 N-S vertical crossing)
    c.draw_tiled_floor((382, 134, 418, 176), tile_size=12, variant="metal", clear_mask=True)
    c.draw_caution_strip((380, 134, 384, 176))
    c.draw_caution_strip((416, 134, 420, 176))
    c.draw_bridge_abutment((760, 268, 840, 352), clear_if_walkable=True)

    # Concentric citadel walls:
    # North Ridge Shield dividing North Rim (190,170)->(670,200)->(850,170) from mid sector with central 301 bulkhead gap
    c.draw_wall_segment((144, 114, 232, 128), door_gaps=[], solid=True)
    c.draw_wall_segment((286, 114, 366, 128), door_gaps=[], solid=True)
    # Citadel central South Shield separating Bailey from Core Hub (Central Laser Gate sits at x=468..556, y=492)
    c.draw_wall_segment((194, 244, 234, 258), door_gaps=[], solid=True)
    c.draw_wall_segment((278, 244, 318, 258), door_gaps=[], solid=True)
    # West/East spoke flank ribs leaving open rim roads at x=60..136 and x=384..468
    c.draw_wall_segment((194, 150, 206, 244), door_gaps=[], solid=True)
    c.draw_wall_segment((306, 150, 318, 244), door_gaps=[], solid=True)

    c.draw_helipad(46, 100, r=14)
    c.draw_helipad(255, 308, r=18)
    c.draw_caution_strip((240, 74, 272, 92))
    c.draw_conduit_line([(96, 95), (255, 195), (420, 95)], glowing=True)
    c.draw_conduit_line([(255, 308), (110, 308), (96, 95)], glowing=True)
    c.draw_crater_rim(102, 200, 14, 11, thickness=4, solid=False)
    c.draw_boulder_cluster(425, 290, count=3, solid=False)

    clear_checkpoints = [
        {"x": x, "y": y, "radius": 20, "label": f"moon-m2-{i}"}
        for i, (x, y) in enumerate([
            (72, 136), (92, 200), (510, 620), (210, 620), (760, 620), (510, 505),
            (190, 170), (190, 395), (510, 170), (510, 390), (850, 170), (850, 620),
            (800, 396), (670, 200), (350, 620), (512, 168),
        ])
    ]
    zones = [
        {"id": "nw-carrier-link", "kind": "west-rim-road", "rect": [64, 96, 250, 670]},
        {"id": "south-bailey", "kind": "staged-bailey", "rect": [140, 530, 880, 690]},
        {"id": "central-core-citadel", "kind": "concentric-hub", "rect": [420, 296, 610, 488]},
        {"id": "west-crater-hub", "kind": "terminal-vault", "rect": [108, 96, 276, 276]},
        {"id": "east-crater-hub", "kind": "terminal-vault", "rect": [736, 96, 932, 264]},
    ]
    breaches = [
        {"id": "north-bulkhead-301", "kind": "breakable-wall-301", "center": [512, 172]},
        {"id": "east-energy-bridge", "kind": "energy-bridge", "center": [800, 308]},
    ]

    export_terrain(
        out_dir=out_dir,
        terrain_id="airless-moon-crater-spokes",
        display_name="Moon M2 · Crater Spokes",
        biome_key="airless-moon",
        archetype_id="arch-concentric-citadel",
        loop_id="loop-split-front-assault",
        flow_id="flow-split-pincer",
        seed=4102,
        canvas=c,
        zones=zones,
        clear_checkpoints=clear_checkpoints,
        breaches=breaches,
        notes="Wave 4 v2 pixel-art rebuild: stepped crater citadel with East dynamic bridge, Central Laser Gate, paired telepads & North 301 breach.",
    )


if __name__ == "__main__":
    target = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else ROOT / "assets/custom/airless-moon-crater-spokes"
    build(target)

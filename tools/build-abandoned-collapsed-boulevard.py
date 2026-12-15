"""Wave 4 v2 builder: Ashen M2 - Collapsed Boulevard (arch-compound-breach / flow-diagonal-nw-se)."""
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))

from pixel_terrain_engine import PixelCanvas, export_terrain


def build(out_dir):
    c = PixelCanvas(biome_key="abandoned", seed=4302, base_solid=False)

    # Diagonal NW->SE ash civic boulevard textures
    c.paint_ground_patch([(24, 52), (240, 48), (475, 290), (475, 354), (240, 354), (24, 195)], edge_jitter=18)

    # Perimeter ash cliffs (HUD y<32, outer walls leaving wide NW (72,136)/(92,200) & boulevard clear)
    c.draw_cliff_mass([(0, 0), (511, 0), (511, 26), (340, 32), (160, 28), (0, 26)], face_h=8, solid=True)
    c.draw_cliff_mass([(0, 356), (511, 356), (511, 383), (0, 383)], face_h=8, solid=True)
    c.draw_cliff_mass([(0, 28), (18, 28), (18, 358), (0, 358)], face_h=8, solid=True)
    c.draw_cliff_mass([(486, 28), (511, 28), (511, 358), (486, 358)], face_h=8, solid=True)

    # Diagonal Civic Boulevard tiles + Flanking NE Archive Compound & SW Depot Ruin (wide >=48px robot lanes!)
    c.draw_tiled_floor((48, 52, 225, 146), tile_size=14, variant="concrete", clear_mask=True)       # NW Staging Boulevard
    c.draw_tiled_floor((185, 138, 330, 245), tile_size=14, variant="industrial", clear_mask=True)   # Central Boulevard Plaza
    c.draw_tiled_floor((290, 240, 468, 344), tile_size=14, variant="concrete", clear_mask=True)     # SE Civic Relay Square
    c.draw_tiled_floor((345, 52, 468, 175), tile_size=14, variant="steel", border_caution=True, clear_mask=True)   # NE Archive Compound
    c.draw_tiled_floor((44, 246, 210, 344), tile_size=14, variant="concrete", border_caution=True, clear_mask=True)# SW Armory Ruin

    # Ruined Masonry Compound Walls (preserving clean wide >=56px doors/streets so 7 HP Robot moves smoothly)
    # NE Archive south wall with 272 door gap at (405..442 in 512 => 810..884 in 1024)
    c.draw_wall_segment((345, 166, 468, 178), door_gaps=[(404, 164, 444, 180)], solid=True)
    # NE Archive west partition with breach/flank opening
    c.draw_wall_segment((338, 60, 350, 174), door_gaps=[(336, 92, 352, 132)], solid=True)
    # SW Ruin wing partition separating SW Staging flank from Central Boulevard
    c.draw_wall_segment((204, 248, 216, 342), door_gaps=[(202, 284, 218, 326)], solid=True)
    # Center Boulevard dividing median pillars (creating flanking alleys around (512, 384))
    c.draw_wall_segment((162, 152, 178, 210), door_gaps=[], solid=True)
    c.draw_wall_segment((298, 200, 314, 250), door_gaps=[], solid=True)

    # Ash ember fissure & overgrowth
    c.draw_liquid_chasm([(252, 54), (294, 54), (294, 96), (252, 96)], solid=True)
    c.draw_helipad(46, 100, r=14)
    c.draw_helipad(84, 86, r=16)
    c.draw_caution_strip((408, 170, 440, 182))
    c.draw_conduit_line([(84, 86), (256, 192), (400, 300)], glowing=True)
    c.draw_vine_flora(136, 205)
    c.draw_vine_flora(372, 118)
    c.draw_boulder_cluster(264, 322, count=4, solid=False)

    clear_checkpoints = [
        {"x": x, "y": y, "radius": 24, "label": f"abandoned-m2-{i}"}
        for i, (x, y) in enumerate([
            (72, 136), (92, 200), (150, 170), (280, 170), (430, 170), (430, 384),
            (530, 384), (740, 424), (780, 580), (860, 580), (850, 180), (850, 270),
            (150, 590), (280, 590), (540, 590), (650, 260),
        ])
    ]
    zones = [
        {"id": "nw-boulevard-entry", "kind": "civic-street", "rect": [96, 104, 450, 292]},
        {"id": "central-ash-plaza", "kind": "ruined-plaza", "rect": [370, 276, 660, 490]},
        {"id": "ne-archive-compound", "kind": "compound-vault", "rect": [690, 104, 936, 350]},
        {"id": "sw-armory-ruin", "kind": "compound-wing", "rect": [88, 492, 420, 688]},
        {"id": "se-relay-square", "kind": "civic-square", "rect": [580, 480, 936, 688]},
    ]
    breaches = [
        {"id": "ne-archive-locked-door", "kind": "locked-door", "center": [848, 356]},
    ]

    export_terrain(
        out_dir=out_dir,
        terrain_id="abandoned-collapsed-boulevard",
        display_name="Abandoned M2 · Collapsed Boulevard",
        biome_key="abandoned",
        archetype_id="arch-compound-breach",
        loop_id="loop-compound-infiltration",
        flow_id="flow-diagonal-nw-se",
        seed=4302,
        canvas=c,
        zones=zones,
        clear_checkpoints=clear_checkpoints,
        breaches=breaches,
        notes="Wave 4 v2 pixel-art rebuild: NW->SE ruined civic boulevard with 24px+ Robot-clear lanes, NE locked archive & SW breach flank.",
    )


if __name__ == "__main__":
    target = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else ROOT / "assets/custom/abandoned-collapsed-boulevard"
    build(target)

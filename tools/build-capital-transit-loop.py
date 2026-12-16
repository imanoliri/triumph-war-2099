"""Aurelia (Capital) M3 Relay Concourse (capital-transit-loop) — v2 2.5D Pixel-Art.

Archetype: arch-concentric-citadel | Flow: flow-uturn-escape | Loop: loop-boss-fortress-defense
Concentric metropolitan transit concourse: enter NW, loop West->South->East or breach North wall 301,
touch Central Relay Crystal to trigger alarmReversal (unlocks East Sanctum escape bulkhead + psionic wave),
and defeat Spire Overmind in the East Citadel Hub.
"""
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT / "tools") not in sys.path:
    sys.path.insert(0, str(ROOT / "tools"))

import pixel_terrain_engine as pe

TERRAIN_ID = "capital-transit-loop"
DISPLAY_NAME = "Relay Concourse Citadel"
ARCHETYPE_ID = "arch-concentric-citadel"
LOOP_ID = "loop-boss-fortress-defense"
FLOW_ID = "flow-uturn-escape"
SEED = 31022


def build(out_dir: Path):
    pc = pe.PixelCanvas("capital", seed=SEED)
    pc.draw_wall_segment((0, 0, 511, 20))
    pc.draw_wall_segment((0, 368, 511, 383))
    pc.draw_wall_segment((0, 20, 12, 368))
    pc.draw_wall_segment((500, 20, 511, 368))

    # Ornamental moats flanking the outer transit ring NW/SW? No, keep NW (92,200) completely clear!
    pc.draw_liquid_chasm([(14, 240), (76, 240), (76, 360), (14, 360)], crust_islands=[[(30, 280), (60, 276), (62, 316), (28, 320)]])
    pc.draw_liquid_chasm([(436, 26), (496, 26), (496, 98), (436, 98)], crust_islands=[[(452, 48), (480, 46), (482, 76), (450, 78)]])

    # Outer Concentric Transit Concourse
    pc.draw_tiled_floor((18, 28, 424, 114), tile_size=16, variant="concrete")
    pc.draw_tiled_floor((82, 114, 168, 356), tile_size=16, variant="concrete")
    pc.draw_tiled_floor((168, 264, 492, 356), tile_size=16, variant="concrete")
    # East Boss Sanctum Arena (x=344..496, y=104..356)
    pc.draw_tiled_floor((344, 106, 496, 266), tile_size=16, variant="alt")
    pc.draw_grate_bay((394, 152, 462, 232))
    pc.draw_creep_breach(432, 194, 22, 18, vines=False)

    # Central Relay Crystal Dais (x=180..332, y=124..258)
    pc.draw_tiled_floor((180, 124, 332, 258), tile_size=16, variant="alt")
    pc.draw_turret_pad(512, 384)
    pc.draw_caution_strip((240, 120, 272, 126))
    pc.draw_caution_strip((326, 174, 334, 212))
    pc.draw_conduit_line([(256, 192), (344, 192)], glowing=True)

    # Inner Dais Walls:
    # - North wall has 56px breach gap (242..270 -> 484..540) sealed by 4x wall 301 props
    # - West wall has open double-doorway (176, 174, 190, 214)
    # - East wall has 54px doorway gap (324, 178, 340, 206 -> y=356..412) sealed by locked alarm door 563
    # - South wall is solid structural bulkhead separating U-turn south leg from dais
    pc.draw_wall_segment((174, 118, 338, 128), door_gaps=[(242, 116, 270, 130)])
    pc.draw_wall_segment((174, 128, 184, 260), door_gaps=[(172, 174, 186, 214)])
    pc.draw_wall_segment((328, 128, 338, 260), door_gaps=[(326, 178, 340, 206)])
    pc.draw_wall_segment((174, 250, 338, 262))

    # Divider between NE Outer Ring and East Boss Sanctum (allows looping South->East into Sanctum, plus alarm door East exit!)
    pc.draw_wall_segment((330, 102, 500, 112), door_gaps=[(368, 100, 412, 114)])

    clear_checkpoints = [
        # NW Insertion & Carrier Drop
        {"label": "nw-carrier-drop", "x": 92, "y": 200, "radius": 18},
        {"label": "commander-1", "x": 120, "y": 110, "radius": 18},
        {"label": "commander-2", "x": 120, "y": 150, "radius": 18},
        {"label": "commander-3", "x": 120, "y": 190, "radius": 18},
        {"label": "commander-4", "x": 156, "y": 110, "radius": 18},
        {"label": "soldier-1", "x": 156, "y": 150, "radius": 18},
        {"label": "soldier-2", "x": 156, "y": 190, "radius": 18},
        {"label": "soldier-3", "x": 192, "y": 110, "radius": 18},
        {"label": "soldier-4", "x": 192, "y": 150, "radius": 18},
        {"label": "soldier-5", "x": 192, "y": 190, "radius": 18},
        {"label": "soldier-6", "x": 228, "y": 150, "radius": 18},
        {"label": "shield-1", "x": 228, "y": 110, "radius": 18},
        {"label": "shield-2", "x": 228, "y": 190, "radius": 18},
        {"label": "laser-1", "x": 264, "y": 110, "radius": 18},
        {"label": "laser-2", "x": 264, "y": 150, "radius": 18},
        # Concentric Concourse Loop + Central Crystal Dais + Boss Sanctum
        {"label": "west-concourse-m", "x": 250, "y": 388, "radius": 18},
        {"label": "sw-corner", "x": 250, "y": 620, "radius": 18},
        {"label": "south-concourse-m", "x": 512, "y": 620, "radius": 18},
        {"label": "se-corner", "x": 850, "y": 620, "radius": 18},
        {"label": "north-concourse-m", "x": 512, "y": 148, "radius": 18},
        {"label": "ne-corner", "x": 760, "y": 148, "radius": 18},
        {"label": "dais-west-door", "x": 360, "y": 388, "radius": 18},
        {"label": "crystal-center", "x": 512, "y": 384, "radius": 18},
        {"label": "dais-east-door", "x": 664, "y": 384, "radius": 18},
        {"label": "boss-arena", "x": 850, "y": 390, "radius": 18},
        {"label": "support-n", "x": 512, "y": 116, "radius": 18},
        {"label": "support-s", "x": 380, "y": 620, "radius": 18},
    ]

    zones = [
        {"id": "nw-concourse", "kind": "staging", "rect": [36, 56, 848, 228]},
        {"id": "central-dais", "kind": "objective", "rect": [360, 248, 664, 516]},
        {"id": "east-sanctum", "kind": "boss", "rect": [688, 212, 992, 712]},
    ]

    pe.export_terrain(
        out_dir=out_dir,
        terrain_id=TERRAIN_ID,
        display_name=DISPLAY_NAME,
        biome_key="capital",
        archetype_id=ARCHETYPE_ID,
        loop_id=LOOP_ID,
        flow_id=FLOW_ID,
        seed=SEED,
        canvas=pc,
        zones=zones,
        clear_checkpoints=clear_checkpoints,
        notes="Aurelia M3 v2: Concentric Transit Ring enclosing Relay Crystal (alarmReversal) + Spire Overmind East Sanctum.",
    )


if __name__ == "__main__":
    default_out = ROOT / "assets" / "custom" / TERRAIN_ID
    build(Path(sys.argv[1]) if len(sys.argv) > 1 else default_out)

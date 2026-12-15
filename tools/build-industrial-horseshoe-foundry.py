"""Ferrum (Industrial) M3 Concentric Smelter Foundry (industrial-horseshoe-foundry) — v2 2.5D Pixel-Art.

Archetype: arch-concentric-citadel | Flow: flow-uturn-escape | Loop: loop-two-stage-boss-siege
Concentric smelter gantry ring around a central Kiln Island (housing Plasma Cannon & Maintenance Telepad
to East Boss Spire): proximity alarmReversal unlocks direct East Smelter Gate (door 563) into Foundry Juggernaut.
"""
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT / "tools") not in sys.path:
    sys.path.insert(0, str(ROOT / "tools"))

import pixel_terrain_engine as pe

TERRAIN_ID = "industrial-horseshoe-foundry"
DISPLAY_NAME = "Concentric Smelter Ring"
ARCHETYPE_ID = "arch-concentric-citadel"
LOOP_ID = "loop-two-stage-boss-siege"
FLOW_ID = "flow-uturn-escape"
SEED = 34033


def build(out_dir: Path):
    pc = pe.PixelCanvas("industrial", seed=SEED)
    pc.draw_wall_segment((0, 0, 511, 20))
    pc.draw_wall_segment((0, 368, 511, 383))
    pc.draw_wall_segment((0, 20, 12, 368))
    pc.draw_wall_segment((500, 20, 511, 368))

    # Molten Slag Reservoirs framing Outer Ring
    pc.draw_liquid_chasm([(14, 240), (76, 240), (76, 360), (14, 360)])
    pc.draw_liquid_chasm([(436, 26), (496, 26), (496, 98), (436, 98)])

    # Outer Concentric Smelter Ring (NW carrier (92,200) open through NW->South->SE->East Sanctum)
    pc.draw_tiled_floor((18, 28, 424, 114), tile_size=16, variant="concrete")
    pc.draw_tiled_floor((82, 114, 168, 356), tile_size=16, variant="concrete")
    pc.draw_tiled_floor((168, 264, 492, 356), tile_size=16, variant="concrete")
    pc.draw_conveyor_belt((208, 44, 368, 66), horizontal=True)

    # Central Kiln Maintenance Island (Plasma Cannon + Maintenance Telepad + Alarm Reversal Trigger)
    pc.draw_tiled_floor((180, 124, 332, 258), tile_size=16, variant="alt")
    pc.draw_turret_pad(512, 384)
    pc.draw_caution_strip((326, 174, 334, 212))
    pc.draw_conduit_line([(256, 192), (344, 192)], glowing=True)

    # East Foundry Juggernaut Slag Bay
    pc.draw_tiled_floor((344, 106, 496, 266), tile_size=16, variant="alt")
    pc.draw_grate_bay((394, 152, 462, 232))
    pc.draw_creep_breach(432, 194, 22, 18, vines=False)

    # Kiln Island Walls: Open West entrance (174..214) + East Alarm Door 563 (326..340, y=178..206 -> 356..412px)
    pc.draw_wall_segment((174, 118, 338, 128))
    pc.draw_wall_segment((174, 128, 184, 260), door_gaps=[(172, 174, 186, 214)])
    pc.draw_wall_segment((328, 128, 338, 260), door_gaps=[(326, 178, 340, 206)])
    pc.draw_wall_segment((174, 250, 338, 262))
    # NE Ring->Boss divider
    pc.draw_wall_segment((330, 102, 498, 112), door_gaps=[(368, 100, 412, 114)])

    clear_checkpoints = [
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
        {"label": "riveter-1", "x": 228, "y": 110, "radius": 18},
        {"label": "riveter-2", "x": 228, "y": 190, "radius": 18},
        {"label": "tech-1", "x": 264, "y": 110, "radius": 18},
        {"label": "tech-2", "x": 264, "y": 150, "radius": 18},
        {"label": "west-ring", "x": 250, "y": 388, "radius": 18},
        {"label": "sw-ring", "x": 250, "y": 620, "radius": 18},
        {"label": "south-ring", "x": 512, "y": 620, "radius": 18},
        {"label": "se-ring", "x": 850, "y": 620, "radius": 18},
        {"label": "north-ring", "x": 512, "y": 148, "radius": 18},
        {"label": "ne-ring", "x": 760, "y": 148, "radius": 18},
        {"label": "kiln-hub", "x": 512, "y": 384, "radius": 18},
        {"label": "boss-arena", "x": 850, "y": 390, "radius": 18},
        {"label": "support-n", "x": 420, "y": 148, "radius": 18},
        {"label": "support-s", "x": 380, "y": 620, "radius": 18},
    ]

    zones = [
        {"id": "nw-ring", "kind": "staging", "rect": [36, 56, 848, 228]},
        {"id": "kiln-hub", "kind": "relay", "rect": [360, 248, 664, 516]},
        {"id": "slag-sanctum", "kind": "boss", "rect": [688, 212, 992, 712]},
    ]

    pe.export_terrain(
        out_dir=out_dir,
        terrain_id=TERRAIN_ID,
        display_name=DISPLAY_NAME,
        biome_key="industrial",
        archetype_id=ARCHETYPE_ID,
        loop_id=LOOP_ID,
        flow_id=FLOW_ID,
        seed=SEED,
        canvas=pc,
        zones=zones,
        clear_checkpoints=clear_checkpoints,
        notes="Ferrum M3 v2: Concentric Smelter Ring enclosing Kiln Telepad/Cannon + Alarm Reversal East Sanctum Gate.",
    )


if __name__ == "__main__":
    default_out = ROOT / "assets" / "custom" / TERRAIN_ID
    build(Path(sys.argv[1]) if len(sys.argv) > 1 else default_out)

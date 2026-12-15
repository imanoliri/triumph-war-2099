"""Ignis M2 Smelter Catacombs (volcanic-fissure-bridges) — v2 2.5D Pixel-Art Overhaul.

Archetype: arch-archipelago-bridges | Flow: flow-split-pincer | Loop: loop-split-front-assault
Split insertion across NW CQB Smelter & SW Lava Gorge connected by West basalt shelf;
fissure-west Power Relay energizes the Central Energy Bridge (`bridges`) across the magma chasm
to storm East Core Citadel.
"""
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT / "tools") not in sys.path:
    sys.path.insert(0, str(ROOT / "tools"))

import pixel_terrain_engine as pe

TERRAIN_ID = "volcanic-fissure-bridges"
DISPLAY_NAME = "Smelter Catacombs"
ARCHETYPE_ID = "arch-archipelago-bridges"
LOOP_ID = "loop-split-front-assault"
FLOW_ID = "flow-split-pincer"
SEED = 22022


def build(out_dir: Path):
    pc = pe.PixelCanvas("volcanic", seed=SEED)
    pc.draw_wall_segment((0, 0, 511, 20))
    pc.draw_wall_segment((0, 368, 511, 383))
    pc.draw_wall_segment((0, 20, 12, 368))
    pc.draw_wall_segment((500, 20, 511, 368))

    # Glowing magma chasm slicing down center (x=218..296 -> 436..592) separating West wings from East Core
    pc.draw_liquid_chasm(
        [(224, 20), (294, 20), (304, 136), (290, 232), (302, 368), (218, 368), (230, 240), (214, 140)],
        crust_islands=[[(244, 72), (274, 68), (278, 96), (242, 98)], [(242, 276), (276, 270), (280, 304), (244, 306)]],
    )
    # Walkable energy-bridge corridor over chasm at y=164..208 (blocked at runtime by inactive `bridges` until fissure-west activates!)
    pc.draw_bridge_abutment((432, 332, 608, 412), clear_if_walkable=True)
    pc.draw_tiled_floor((214, 166, 304, 206), tile_size=16, variant="alt", clear_mask=True)
    pc.draw_caution_strip((214, 166, 304, 170))
    pc.draw_caution_strip((214, 202, 304, 206))
    pc.draw_conduit_line([(152, 64), (206, 64), (206, 186), (222, 186)], glowing=True)

    # NW Smelter CQB Compound (Squad Alpha insertion)
    pc.draw_tiled_floor((28, 28, 204, 162), tile_size=16, variant="concrete")
    pc.draw_grate_bay((130, 42, 186, 86))
    pc.draw_wall_segment((24, 24, 208, 36))
    pc.draw_wall_segment((24, 36, 34, 164), door_gaps=[(22, 86, 36, 122)])
    pc.draw_wall_segment((196, 36, 206, 164), door_gaps=[(194, 90, 208, 128)])
    pc.draw_wall_segment((24, 154, 208, 166), door_gaps=[(48, 152, 86, 168), (118, 152, 156, 168)])
    pc.draw_wall_segment((98, 36, 108, 154), door_gaps=[(96, 62, 110, 98)])

    # SW Lava Gorge & Ruins (Squad Beta insertion + west connecting ramp x=18..76 so pre-gate support stays reachable)
    pc.paint_ground_patch([(22, 208), (204, 208), (210, 358), (22, 358)], alt_rgb=(82, 62, 52))
    pc.draw_cliff_mass([(74, 212), (166, 208), (176, 242), (82, 246)], face_h=16, add_vines=True)
    pc.draw_tiled_floor((124, 294, 204, 356), tile_size=16, variant="alt")
    pc.draw_wall_segment((120, 290, 208, 300), door_gaps=[(144, 288, 182, 302)])
    pc.draw_wall_segment((120, 300, 128, 358))

    # East Fissure Core Citadel (across central energy bridge)
    pc.draw_tiled_floor((308, 36, 492, 354), tile_size=16, variant="concrete")
    pc.draw_grate_bay((364, 144, 434, 232))
    pc.draw_caution_strip((308, 164, 314, 208))
    pc.draw_wall_segment((306, 32, 494, 44))
    pc.draw_wall_segment((306, 44, 316, 356), door_gaps=[(304, 166, 318, 206)])
    pc.draw_wall_segment((484, 44, 494, 356))
    pc.draw_wall_segment((306, 344, 494, 356))
    pc.draw_wall_segment((384, 44, 394, 138), door_gaps=[(382, 80, 396, 118)])
    pc.draw_wall_segment((384, 238, 394, 344), door_gaps=[(382, 268, 396, 306)])
    pc.draw_creep_breach(448, 186, 24, 20, vines=True)

    clear_checkpoints = [
        # NW Squad Alpha
        {"label": "commander-1", "x": 100, "y": 124, "radius": 18},
        {"label": "commander-2", "x": 100, "y": 164, "radius": 18},
        {"label": "soldier-1", "x": 134, "y": 110, "radius": 18},
        {"label": "soldier-2", "x": 134, "y": 150, "radius": 18},
        {"label": "soldier-3", "x": 134, "y": 190, "radius": 18},
        {"label": "demolition-1", "x": 168, "y": 244, "radius": 18},
        {"label": "demolition-2", "x": 134, "y": 244, "radius": 18},
        # SW Squad Beta (connected via West shelf x=84..148)
        {"label": "commander-3", "x": 100, "y": 584, "radius": 18},
        {"label": "commander-4", "x": 100, "y": 624, "radius": 18},
        {"label": "soldier-4", "x": 136, "y": 584, "radius": 18},
        {"label": "soldier-5", "x": 136, "y": 624, "radius": 18},
        {"label": "soldier-6", "x": 136, "y": 664, "radius": 18},
        {"label": "cooler-1", "x": 172, "y": 604, "radius": 18},
        {"label": "cooler-2", "x": 172, "y": 644, "radius": 18},
        # Pre-bridge west targets, support eagles & terminal
        {"label": "west-shelf-mid", "x": 100, "y": 380, "radius": 18},
        {"label": "nw-cqb-door", "x": 206, "y": 160, "radius": 18},
        {"label": "terminal-fissure-west", "x": 312, "y": 128, "radius": 18},
        {"label": "support-troops-nw", "x": 274, "y": 244, "radius": 18},
        {"label": "support-troops-sw", "x": 332, "y": 664, "radius": 18},
        {"label": "pickup-plasma", "x": 360, "y": 244, "radius": 18},
        {"label": "sw-ruin-door", "x": 326, "y": 590, "radius": 18},
        {"label": "bridge-west", "x": 400, "y": 372, "radius": 18},
        {"label": "bridge-mid", "x": 516, "y": 372, "radius": 18},
        {"label": "bridge-east", "x": 624, "y": 372, "radius": 18},
        # East Core Citadel (post-bridge)
        {"label": "citadel-hub", "x": 700, "y": 372, "radius": 18},
        {"label": "terminal-fissure-east", "x": 868, "y": 372, "radius": 18},
        {"label": "pickup-grenade", "x": 700, "y": 160, "radius": 18},
        {"label": "pickup-flame", "x": 700, "y": 584, "radius": 18},
        {"label": "nest-sw", "x": 340, "y": 650, "radius": 18},
        {"label": "nest-ne", "x": 900, "y": 160, "radius": 18},
        {"label": "nest-se", "x": 900, "y": 584, "radius": 18},
        {"label": "spitter-ne", "x": 844, "y": 160, "radius": 18},
        {"label": "spitter-se", "x": 844, "y": 584, "radius": 18},
        {"label": "beetle-west", "x": 340, "y": 544, "radius": 18},
        {"label": "beetle-east", "x": 716, "y": 264, "radius": 18},
    ]

    zones = [
        {"id": "zone-1-nw-smelter-and-sw-gorge", "name": "NW CQB Smelter & SW Lava Gorge", "bounds": [28, 56, 412, 712], "material": "split-smelter-and-basalt"},
        {"id": "zone-2-magma-chasm-bridge", "name": "Magma Chasm & Energy Bridge Span", "bounds": [428, 40, 608, 728], "material": "glowing-magma-and-hardlight-bridge"},
        {"id": "zone-3-east-core-citadel", "name": "East Fissure Core Citadel", "bounds": [616, 72, 984, 708], "material": "citadel-grates-and-vault"},
    ]
    breaches = [
        {"id": "nw-south-cqb-door", "kind": "door", "object": 427, "at": [206, 160], "bounds": [196, 124, 216, 196], "widthPx": 72},
        {"id": "central-energy-bridge", "kind": "energy-bridge", "terminalKey": "fissure-west", "bounds": [432, 332, 608, 412], "widthPx": 80},
    ]

    pe.export_terrain(
        out_dir,
        TERRAIN_ID,
        DISPLAY_NAME,
        "volcanic",
        ARCHETYPE_ID,
        LOOP_ID,
        FLOW_ID,
        SEED,
        pc,
        zones,
        clear_checkpoints,
        breaches=breaches,
        notes="Volcanic M2 Split Pincer with NW Power Relay extending Energy Bridge over magma chasm.",
    )
    print(f"Built {TERRAIN_ID} ({FLOW_ID}) in {out_dir}")


if __name__ == "__main__":
    out = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else ROOT / "assets/custom" / TERRAIN_ID
    build(out)

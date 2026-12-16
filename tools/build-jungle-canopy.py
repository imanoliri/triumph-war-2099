"""Verdantia M1 Overgrown Station / Canopy Recon (jungle-canopy) — v2 2.5D Pixel-Art Overhaul.

Archetype: arch-warren-atrium | Flow: flow-diagonal-sw-ne | Loop: loop-survivor-extraction
Diagonal SW->NE raid across 3 sunken stone temple labs over mossy sunlit jungle:
SW Landing Helipad -> Central Breached Bio-Dome (growplants) -> NE Comms Bunker (survivors)
-> Breakable SE escape shortcut + drum killbox -> Return extract to SW Helipad.
"""
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT / "tools") not in sys.path:
    sys.path.insert(0, str(ROOT / "tools"))

import pixel_terrain_engine as pe

TERRAIN_ID = "jungle-canopy"
DISPLAY_NAME = "Overgrown Temple Station"
ARCHETYPE_ID = "arch-warren-atrium"
LOOP_ID = "loop-survivor-extraction"
FLOW_ID = "flow-diagonal-sw-ne"
SEED = 24044


def build(out_dir: Path):
    pc = pe.PixelCanvas("jungle", seed=SEED)
    pc.paint_ground_patch([(120, 120), (380, 90), (420, 280), (140, 300)], alt_rgb=(98, 112, 74))

    pc.draw_wall_segment((0, 0, 511, 20))
    pc.draw_wall_segment((0, 368, 511, 383))
    pc.draw_wall_segment((0, 20, 12, 368))
    pc.draw_wall_segment((500, 20, 511, 368))

    # 3/4 Mossy Cliffs with alien vines
    pc.draw_cliff_mass([(12, 20), (160, 20), (176, 76), (88, 104), (12, 92)], face_h=16, add_vines=True)
    pc.draw_cliff_mass([(340, 268), (500, 256), (500, 368), (356, 368), (324, 316)], face_h=16, add_vines=True)
    pc.draw_cliff_mass([(176, 284), (250, 280), (258, 326), (172, 330)], face_h=14, add_vines=True)

    # Lab 1 (SW Landing Helipad & Bunker, x=34..136, y=248..354 -> 68..272, 496..708)
    pc.draw_tiled_floor((34, 248, 134, 354), tile_size=16, variant="concrete")
    pc.draw_helipad(84, 302, r=20)
    pc.draw_wall_segment((30, 242, 138, 254), door_gaps=[(64, 240, 106, 256)])
    pc.draw_wall_segment((130, 254, 138, 356), door_gaps=[(128, 282, 140, 324)])

    # Lab 2 (Central Bio-Dome breached by alien creep & growplants)
    pc.draw_tiled_floor((198, 136, 316, 238), tile_size=16, variant="alt")
    pc.draw_grate_bay((228, 162, 286, 212))
    pc.draw_wall_segment((194, 130, 320, 142), door_gaps=[(238, 128, 276, 144)])
    pc.draw_wall_segment((194, 142, 202, 242), door_gaps=[(192, 170, 204, 210)])
    pc.draw_wall_segment((312, 142, 320, 242), door_gaps=[(310, 170, 322, 210)])
    pc.draw_wall_segment((194, 232, 320, 244), door_gaps=[(238, 230, 276, 246)])
    pc.draw_creep_breach(290, 162, 20, 16, vines=True)

    # Lab 3 (NE Comms Bunker holding stranded survivors)
    pc.draw_tiled_floor((352, 34, 486, 136), tile_size=16, variant="concrete")
    pc.draw_caution_strip((352, 34, 358, 136))
    pc.draw_stairs((352, 86, 376, 126), horizontal=False)
    pc.draw_wall_segment((348, 20, 500, 40))
    pc.draw_wall_segment((348, 40, 358, 140), door_gaps=[(346, 54, 360, 94)])
    pc.draw_wall_segment((484, 40, 500, 140))
    pc.draw_wall_segment((348, 130, 500, 142), door_gaps=[(408, 128, 436, 144)])
    pc.draw_parked_apc(444, 182, solid=False)

    clear_checkpoints = [
        # SW Helipad Squad insertion + Extraction center (168, 604)
        {"label": "commander-1", "x": 144, "y": 564, "radius": 18},
        {"label": "commander-2", "x": 144, "y": 604, "radius": 18},
        {"label": "commander-3", "x": 144, "y": 644, "radius": 18},
        {"label": "commander-4", "x": 184, "y": 564, "radius": 18},
        {"label": "soldier-1", "x": 184, "y": 604, "radius": 18},
        {"label": "soldier-2", "x": 184, "y": 644, "radius": 18},
        {"label": "soldier-3", "x": 224, "y": 564, "radius": 18},
        {"label": "soldier-4", "x": 224, "y": 604, "radius": 18},
        {"label": "soldier-5", "x": 224, "y": 644, "radius": 18},
        {"label": "soldier-6", "x": 106, "y": 564, "radius": 18},
        {"label": "soldier-7", "x": 106, "y": 604, "radius": 18},
        {"label": "soldier-8", "x": 106, "y": 644, "radius": 18},
        # Doors & breach shortcuts
        {"label": "sw-bunker-north-door", "x": 168, "y": 496, "radius": 18},
        {"label": "sw-bunker-east-door", "x": 268, "y": 604, "radius": 18},
        {"label": "biodome-west-door", "x": 396, "y": 380, "radius": 18},
        {"label": "biodome-east-door", "x": 632, "y": 380, "radius": 18},
        {"label": "biodome-north-door", "x": 514, "y": 272, "radius": 18},
        {"label": "biodome-south-door", "x": 514, "y": 476, "radius": 18},
        {"label": "ne-bunker-west-door", "x": 706, "y": 148, "radius": 18},
        {"label": "ne-bunker-south-wall-301", "x": 844, "y": 272, "radius": 18},
        # Support eagles, pickups, elements
        {"label": "support-troops-sw", "x": 168, "y": 440, "radius": 18},
        {"label": "support-troops-mid", "x": 456, "y": 380, "radius": 18},
        {"label": "support-troops-east", "x": 672, "y": 440, "radius": 18},
        {"label": "pickup-plasma", "x": 514, "y": 380, "radius": 18},
        {"label": "pickup-grenade", "x": 576, "y": 380, "radius": 18},
        {"label": "growplant-1", "x": 484, "y": 326, "radius": 18},
        {"label": "growplant-2", "x": 548, "y": 424, "radius": 18},
        {"label": "prop-canister-dom", "x": 664, "y": 380, "radius": 18},
        {"label": "prop-canister-ne", "x": 844, "y": 314, "radius": 18},
        # NE Research Terminal & Rescue Party
        {"label": "terminal-canopy", "x": 864, "y": 148, "radius": 18},
        {"label": "rescue-1", "x": 820, "y": 184, "radius": 18},
        {"label": "rescue-2", "x": 860, "y": 184, "radius": 18},
        {"label": "rescue-3", "x": 900, "y": 184, "radius": 18},
        # 4 Nests & Spider Ambushes
        {"label": "nest-nw", "x": 468, "y": 116, "radius": 18},
        {"label": "nest-mid-w", "x": 284, "y": 324, "radius": 18},
        {"label": "nest-se", "x": 584, "y": 592, "radius": 18},
        {"label": "nest-east", "x": 920, "y": 420, "radius": 18},
        {"label": "ambush-1", "x": 380, "y": 240, "radius": 18},
        {"label": "ambush-2", "x": 600, "y": 216, "radius": 18},
        {"label": "ambush-3", "x": 620, "y": 544, "radius": 18},
        {"label": "ambush-4", "x": 384, "y": 520, "radius": 18},
    ]

    zones = [
        {"id": "zone-1-sw-helipad", "name": "SW Landing Helipad Bunker", "bounds": [68, 496, 272, 708], "material": "temple-landing-concrete"},
        {"id": "zone-2-central-biodome", "name": "Central Breached Bio-Dome Warren", "bounds": [396, 272, 632, 476], "material": "overgrown-stone-grates"},
        {"id": "zone-3-ne-comms-bunker", "name": "NE Comms Survivor Bunker", "bounds": [704, 68, 972, 272], "material": "fortified-temple-slab"},
    ]
    breaches = [
        {"id": "biodome-west-door", "kind": "door", "object": 427, "at": [396, 380], "bounds": [388, 340, 404, 420], "widthPx": 80},
        {"id": "ne-bunker-south-301", "kind": "breakable-wall", "object": 301, "at": [814, 242], "bounds": [816, 256, 872, 288], "widthPx": 56},
    ]

    pe.export_terrain(
        out_dir,
        TERRAIN_ID,
        DISPLAY_NAME,
        "jungle",
        ARCHETYPE_ID,
        LOOP_ID,
        FLOW_ID,
        SEED,
        pc,
        zones,
        clear_checkpoints,
        breaches=breaches,
        notes="Jungle M1 Diagonal SW->NE raid across overgrown station labs with survivor return.",
    )
    print(f"Built {TERRAIN_ID} ({FLOW_ID}) in {out_dir}")


if __name__ == "__main__":
    out = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else ROOT / "assets/custom" / TERRAIN_ID
    build(out)

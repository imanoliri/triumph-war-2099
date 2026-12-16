"""Umbra (Undercity) M2 Stepped Drainage Galleries (undercity-service-ladder) — v2 2.5D Pixel-Art.

Archetype: arch-tiered-bastion | Flow: flow-south-north | Loop: loop-split-front-assault
South->North stepped drainage tiers with Corner-Ambusher/Flamer elbows, breakable 301
maintenance bulkhead + canister on East Ladder, unlocked doors, and twin ladder-north/south terminals.
"""
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT / "tools") not in sys.path:
    sys.path.insert(0, str(ROOT / "tools"))

import pixel_terrain_engine as pe

TERRAIN_ID = "undercity-service-ladder"
DISPLAY_NAME = "Stepped Drainage Galleries"
ARCHETYPE_ID = "arch-tiered-bastion"
LOOP_ID = "loop-split-front-assault"
FLOW_ID = "flow-south-north"
SEED = 33022


def build(out_dir: Path):
    pc = pe.PixelCanvas("undercity", seed=SEED)
    pc.draw_wall_segment((0, 0, 511, 20))
    pc.draw_wall_segment((0, 368, 511, 383))
    pc.draw_wall_segment((0, 20, 12, 368))
    pc.draw_wall_segment((500, 20, 511, 368))

    # West Connecting Service Ladder Shaft (keeps NW carrier drop (92, 200) open to South Tier & North Tier)
    pc.draw_tiled_floor((18, 28, 102, 358), tile_size=16, variant="concrete")
    # South Drainage Basin (Squad Staging + ladder-south Vault East)
    pc.draw_tiled_floor((104, 266, 494, 358), tile_size=16, variant="concrete")
    pc.draw_stairs((240, 252, 284, 272), horizontal=True)
    # Mid Stepped Cross-Gallery (Flamer elbows + Grates)
    pc.draw_tiled_floor((104, 140, 494, 252), tile_size=16, variant="alt")
    pc.draw_grate_bay((226, 168, 290, 224))
    # Subterranean Sewer Sumps inside Mid Gallery (drawn after floor tiles, clear of route/support checkpoints)
    pc.draw_liquid_chasm([(156, 154), (206, 154), (206, 198), (156, 198)])
    pc.draw_liquid_chasm([(326, 154), (376, 154), (376, 198), (326, 198)])
    # North Pipe Gallery (ladder-north + CQB alcoves)
    pc.draw_tiled_floor((104, 28, 494, 126), tile_size=16, variant="concrete")
    pc.draw_stairs((416, 114, 458, 134), horizontal=True)
    pc.draw_creep_breach(256, 74, 18, 14, vines=False)

    # Stepped Bulkhead Dividers:
    # - South->Mid divider: Center open stair gap (242..282 -> 484..564) + 56px East breakable gap (392..420 -> 784..840 sealed by 4x 301)
    pc.draw_wall_segment((102, 252, 500, 262), door_gaps=[(242, 250, 282, 264), (392, 250, 420, 264)])
    # - Mid->North divider: West elbow gap (194..228 -> 388..456) + East stair gap (416..458 -> 832..916)
    pc.draw_wall_segment((102, 126, 500, 136), door_gaps=[(194, 124, 228, 138), (416, 124, 458, 138)])
    # - West Service Shaft divider (open at NW (92,200) -> Mid and South)
    pc.draw_wall_segment((98, 20, 108, 368), door_gaps=[(96, 62, 110, 102), (96, 182, 110, 222), (96, 294, 110, 336)])

    clear_checkpoints = [
        # NW Carrier Drop + West Shaft
        {"label": "nw-carrier-drop", "x": 92, "y": 200, "radius": 18},
        {"label": "west-shaft-n", "x": 120, "y": 164, "radius": 18},
        {"label": "west-shaft-m", "x": 120, "y": 404, "radius": 18},
        {"label": "west-shaft-s", "x": 120, "y": 630, "radius": 18},
        # South Basin Squad Staging
        {"label": "commander-1", "x": 270, "y": 590, "radius": 18},
        {"label": "commander-2", "x": 270, "y": 630, "radius": 18},
        {"label": "commander-3", "x": 270, "y": 670, "radius": 18},
        {"label": "commander-4", "x": 308, "y": 590, "radius": 18},
        {"label": "soldier-1", "x": 308, "y": 630, "radius": 18},
        {"label": "soldier-2", "x": 308, "y": 670, "radius": 18},
        {"label": "soldier-3", "x": 346, "y": 590, "radius": 18},
        {"label": "soldier-4", "x": 346, "y": 630, "radius": 18},
        {"label": "soldier-5", "x": 346, "y": 670, "radius": 18},
        {"label": "soldier-6", "x": 384, "y": 630, "radius": 18},
        {"label": "ambusher-1", "x": 384, "y": 590, "radius": 18},
        {"label": "ambusher-2", "x": 384, "y": 670, "radius": 18},
        {"label": "flamer-1", "x": 422, "y": 590, "radius": 18},
        {"label": "flamer-2", "x": 422, "y": 630, "radius": 18},
        # Terminals, Stairs, Mid Gallery, North Gallery & Support
        {"label": "south-stair", "x": 524, "y": 514, "radius": 18},
        {"label": "east-breach-mouth", "x": 812, "y": 514, "radius": 18},
        {"label": "mid-center", "x": 516, "y": 390, "radius": 18},
        {"label": "mid-west-stair", "x": 422, "y": 262, "radius": 18},
        {"label": "mid-east-stair", "x": 874, "y": 262, "radius": 18},
        {"label": "terminal-north", "x": 870, "y": 150, "radius": 18},
        {"label": "terminal-south", "x": 870, "y": 630, "radius": 18},
        {"label": "support-w-s", "x": 164, "y": 630, "radius": 18},
        {"label": "support-mid", "x": 270, "y": 390, "radius": 18},
    ]

    zones = [
        {"id": "west-shaft", "kind": "flank", "rect": [36, 56, 204, 716]},
        {"id": "south-basin", "kind": "staging", "rect": [208, 532, 988, 716]},
        {"id": "mid-gallery", "kind": "gallery", "rect": [208, 280, 988, 504]},
        {"id": "north-gallery", "kind": "objective", "rect": [208, 56, 988, 252]},
    ]

    pe.export_terrain(
        out_dir=out_dir,
        terrain_id=TERRAIN_ID,
        display_name=DISPLAY_NAME,
        biome_key="undercity",
        archetype_id=ARCHETYPE_ID,
        loop_id=LOOP_ID,
        flow_id=FLOW_ID,
        seed=SEED,
        canvas=pc,
        zones=zones,
        clear_checkpoints=clear_checkpoints,
        notes="Umbra M2 v2: South->North stepped drainage tiers with 301 East Ladder bulkhead + Corner-Ambusher elbows.",
    )


if __name__ == "__main__":
    default_out = ROOT / "assets" / "custom" / TERRAIN_ID
    build(Path(sys.argv[1]) if len(sys.argv) > 1 else default_out)

"""Umbra (Undercity) M1 Warren Cisterns (undercity-tunnels) — v2 2.5D Pixel-Art.

Archetype: arch-warren-atrium | Flow: flow-east-west-counter | Loop: loop-compound-infiltration
Deploy East Counter-Breach Staging, push West through subterranean North/South sewer galleries
and the Central Cistern Atrium (dodging ceiling vents & detonating canisters), hack tunnel-hack-alpha
to unlock SW Sluice Armory + hack tunnel-hack-beta, and extract to the West Exit Bulkhead (92, 200..380).
"""
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT / "tools") not in sys.path:
    sys.path.insert(0, str(ROOT / "tools"))

import pixel_terrain_engine as pe

TERRAIN_ID = "undercity-tunnels"
DISPLAY_NAME = "Warren Cistern Atrium"
ARCHETYPE_ID = "arch-warren-atrium"
LOOP_ID = "loop-compound-infiltration"
FLOW_ID = "flow-east-west-counter"
SEED = 33011


def build(out_dir: Path):
    pc = pe.PixelCanvas("undercity", seed=SEED)
    pc.draw_wall_segment((0, 0, 511, 20))
    pc.draw_wall_segment((0, 368, 511, 383))
    pc.draw_wall_segment((0, 20, 12, 368))
    pc.draw_wall_segment((500, 20, 511, 368))

    # Central Cistern Pools flanking the Central Bridge Atrium
    pc.draw_liquid_chasm([(196, 118), (242, 118), (242, 166), (196, 166)])
    pc.draw_liquid_chasm([(270, 222), (316, 222), (316, 270), (270, 270)])

    # West Extraction Apron (keeps NW carrier drop (92, 200) & extraction zone clean and connected!)
    pc.draw_tiled_floor((18, 28, 122, 358), tile_size=16, variant="concrete")
    pc.draw_helipad(52, 192, r=24)

    # North & South Subterranean Flanking Sewer Tunnels
    pc.draw_tiled_floor((122, 30, 404, 108), tile_size=16, variant="concrete")
    pc.draw_tiled_floor((122, 278, 404, 358), tile_size=16, variant="concrete")

    # Central Cistern Atrium
    pc.draw_tiled_floor((126, 112, 398, 276), tile_size=16, variant="alt")
    pc.draw_grate_bay((228, 174, 284, 214))

    # East Counter-Breach Staging Chamber (Squad spawn)
    pc.draw_tiled_floor((404, 32, 494, 356), tile_size=16, variant="concrete")
    pc.draw_creep_breach(208, 240, 18, 16, vines=False)

    # Interior Sewer Walls with elbows + SW Locked Sluice Armory (x=130..216, y=286..356)
    pc.draw_wall_segment((116, 20, 126, 368), door_gaps=[(114, 52, 128, 92), (114, 170, 128, 216), (114, 294, 128, 336)])
    pc.draw_wall_segment((396, 20, 406, 368), door_gaps=[(394, 52, 408, 92), (394, 168, 408, 216), (394, 296, 408, 338)])
    pc.draw_wall_segment((126, 102, 396, 112), door_gaps=[(160, 100, 194, 114), (242, 100, 280, 114), (324, 100, 360, 114)])
    pc.draw_wall_segment((126, 274, 396, 284), door_gaps=[(158, 272, 186, 286), (242, 272, 280, 286), (324, 272, 360, 286)])

    # SW Locked Sluice Chamber divider (seals off west tunnel south leg until alpha unlocks north door!)
    pc.draw_wall_segment((212, 284, 222, 368))

    clear_checkpoints = [
        # West Extraction & NW Carrier Drop
        {"label": "nw-carrier-drop", "x": 92, "y": 200, "radius": 18},
        {"label": "extract-hub", "x": 104, "y": 384, "radius": 18},
        {"label": "west-south-door", "x": 160, "y": 630, "radius": 18},
        {"label": "west-north-door", "x": 160, "y": 144, "radius": 18},
        # East Counter-Breach Staging Squad
        {"label": "commander-1", "x": 850, "y": 310, "radius": 18},
        {"label": "commander-2", "x": 850, "y": 350, "radius": 18},
        {"label": "commander-3", "x": 850, "y": 390, "radius": 18},
        {"label": "commander-4", "x": 850, "y": 430, "radius": 18},
        {"label": "soldier-1", "x": 890, "y": 290, "radius": 18},
        {"label": "soldier-2", "x": 890, "y": 330, "radius": 18},
        {"label": "soldier-3", "x": 890, "y": 370, "radius": 18},
        {"label": "soldier-4", "x": 890, "y": 410, "radius": 18},
        {"label": "soldier-5", "x": 890, "y": 450, "radius": 18},
        {"label": "soldier-6", "x": 930, "y": 330, "radius": 18},
        {"label": "soldier-7", "x": 930, "y": 370, "radius": 18},
        {"label": "soldier-8", "x": 930, "y": 410, "radius": 18},
        # Atrium, Flanking Tunnels, Terminals & Support
        {"label": "atrium-center", "x": 512, "y": 388, "radius": 18},
        {"label": "north-tunnel-m", "x": 512, "y": 144, "radius": 18},
        {"label": "south-tunnel-m", "x": 512, "y": 630, "radius": 18},
        {"label": "terminal-alpha", "x": 344, "y": 144, "radius": 18},
        {"label": "terminal-beta", "x": 524, "y": 630, "radius": 18},
        {"label": "support-e-n", "x": 850, "y": 144, "radius": 18},
        {"label": "support-e-s", "x": 850, "y": 630, "radius": 18},
        {"label": "armory-door", "x": 344, "y": 558, "radius": 18},
        {"label": "armory-cache", "x": 344, "y": 630, "radius": 18},
    ]

    zones = [
        {"id": "east-staging", "kind": "staging", "rect": [808, 64, 988, 712]},
        {"id": "central-atrium", "kind": "atrium", "rect": [252, 224, 796, 552]},
        {"id": "sw-sluice-armory", "kind": "vault", "rect": [252, 568, 424, 712]},
        {"id": "west-extraction", "kind": "extract", "rect": [36, 56, 244, 716]},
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
        notes="Umbra M1 v2: East->West Warren Cistern Atrium + locked SW Sluice Armory + West extraction.",
    )


if __name__ == "__main__":
    default_out = ROOT / "assets" / "custom" / TERRAIN_ID
    build(Path(sys.argv[1]) if len(sys.argv) > 1 else default_out)

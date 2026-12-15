"""Pelagos (Maritime) M2 Tidal Breakwater (maritime-breakwater-crescent) — v2 2.5D Pixel-Art.

Archetype: arch-archipelago-bridges | Flow: flow-diagonal-nw-se | Loop: loop-split-front-assault
Diagonal NW->SE amphibious breakwater islands: deploy on NW Atoll, fight South to SW Tide-Lock Jetty
to flip breakwater-north (engaging the Central Energy Causeway `bridges`), breach wall 301 warehouse
or flank via dock telepads onto SE Breakwater Bastion to hit breakwater-south.
"""
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT / "tools") not in sys.path:
    sys.path.insert(0, str(ROOT / "tools"))

import pixel_terrain_engine as pe

TERRAIN_ID = "maritime-breakwater-crescent"
DISPLAY_NAME = "Tidal Breakwater Archipelago"
ARCHETYPE_ID = "arch-archipelago-bridges"
LOOP_ID = "loop-split-front-assault"
FLOW_ID = "flow-diagonal-nw-se"
SEED = 32011


def build(out_dir: Path):
    pc = pe.PixelCanvas("maritime", seed=SEED)
    pc.draw_wall_segment((0, 0, 511, 20))
    pc.draw_wall_segment((0, 368, 511, 383))
    pc.draw_wall_segment((0, 20, 12, 368))
    pc.draw_wall_segment((500, 20, 511, 368))

    # Deep Tidal Sea Channel dividing West Breakwaters from East Breakwater Docks
    pc.draw_liquid_chasm(
        [(214, 20), (308, 20), (296, 368), (202, 368)],
        crust_islands=[[(244, 74), (278, 70), (280, 108), (242, 112)], [(236, 276), (272, 272), (276, 312), (234, 314)]],
    )

    # Walkable Central Energy Causeway Bridge over sea channel (y=166..206 -> 332..412px, gated by `bridges`)
    pc.draw_bridge_abutment((396, 332, 620, 412), clear_if_walkable=True)
    pc.draw_tiled_floor((198, 168, 310, 204), tile_size=16, variant="alt", clear_mask=True)
    pc.draw_caution_strip((198, 168, 310, 172))
    pc.draw_caution_strip((198, 200, 310, 204))
    pc.draw_conduit_line([(144, 304), (196, 304), (196, 186), (214, 186)], glowing=True)

    # NW Breakwater Atoll (Squad staging + NW carrier drop (92, 200) cleanly connected down to SW Jetty)
    pc.draw_tiled_floor((22, 32, 198, 212), tile_size=16, variant="concrete")
    pc.draw_cliff_mass([(164, 32), (202, 32), (204, 72), (168, 76)], face_h=12, add_vines=False)

    # SW Tide-Lock Jetty & Breached Warehouse (56px east wall gap at y=224..252 -> 448..504? Make north gap 56px x=92..120 -> 184..240)
    pc.draw_tiled_floor((28, 228, 186, 356), tile_size=16, variant="alt")
    pc.draw_wall_segment((26, 222, 188, 232), door_gaps=[(52, 220, 88, 234), (118, 220, 146, 234)])

    # NE Breakwater Reef & Telepad Landing (east side of channel, y=34..220)
    pc.draw_tiled_floor((312, 34, 492, 224), tile_size=16, variant="concrete")
    pc.draw_grate_bay((364, 72, 434, 134))
    pc.draw_creep_breach(456, 76, 18, 16, vines=False)

    # SE Breakwater Bastion (breakwater-south terminal & boss/nest docks)
    pc.draw_tiled_floor((312, 236, 492, 356), tile_size=16, variant="concrete")
    pc.draw_caution_strip((358, 226, 408, 234))
    pc.draw_wall_segment((310, 226, 494, 236), door_gaps=[(358, 224, 410, 238)])
    pc.draw_turret_pad(760, 580)

    clear_checkpoints = [
        # NW Insertion & Carrier Drop
        {"label": "nw-carrier-drop", "x": 92, "y": 200, "radius": 18},
        {"label": "commander-1", "x": 110, "y": 116, "radius": 18},
        {"label": "commander-2", "x": 110, "y": 156, "radius": 18},
        {"label": "commander-3", "x": 110, "y": 196, "radius": 18},
        {"label": "commander-4", "x": 146, "y": 116, "radius": 18},
        {"label": "soldier-1", "x": 146, "y": 156, "radius": 18},
        {"label": "soldier-2", "x": 146, "y": 196, "radius": 18},
        {"label": "soldier-3", "x": 182, "y": 116, "radius": 18},
        {"label": "soldier-4", "x": 182, "y": 156, "radius": 18},
        {"label": "soldier-5", "x": 182, "y": 196, "radius": 18},
        {"label": "soldier-6", "x": 182, "y": 236, "radius": 18},
        {"label": "suppressor-1", "x": 218, "y": 156, "radius": 18},
        {"label": "suppressor-2", "x": 218, "y": 196, "radius": 18},
        {"label": "grenadier-1", "x": 254, "y": 156, "radius": 18},
        {"label": "grenadier-2", "x": 254, "y": 196, "radius": 18},
        # SW Jetty + Support + Bridge + East Islands + SE Bastion
        {"label": "sw-open-arch", "x": 140, "y": 454, "radius": 18},
        {"label": "sw-jetty", "x": 160, "y": 580, "radius": 18},
        {"label": "terminal-north", "x": 280, "y": 608, "radius": 18},
        {"label": "support-nw", "x": 310, "y": 340, "radius": 18},
        {"label": "support-sw", "x": 340, "y": 620, "radius": 18},
        {"label": "bridge-west", "x": 370, "y": 372, "radius": 18},
        {"label": "bridge-mid", "x": 512, "y": 372, "radius": 18},
        {"label": "bridge-east", "x": 654, "y": 372, "radius": 18},
        {"label": "ne-dock", "x": 760, "y": 220, "radius": 18},
        {"label": "ne-pad", "x": 860, "y": 320, "radius": 18},
        {"label": "se-arch", "x": 768, "y": 460, "radius": 18},
        {"label": "se-bastion", "x": 864, "y": 600, "radius": 18},
    ]

    zones = [
        {"id": "nw-atoll", "kind": "staging", "rect": [44, 64, 396, 424]},
        {"id": "sw-jetty", "kind": "relay", "rect": [56, 456, 372, 712]},
        {"id": "ne-docks", "kind": "island", "rect": [624, 68, 984, 448]},
        {"id": "se-bastion", "kind": "objective", "rect": [624, 472, 984, 712]},
    ]

    pe.export_terrain(
        out_dir=out_dir,
        terrain_id=TERRAIN_ID,
        display_name=DISPLAY_NAME,
        biome_key="maritime",
        archetype_id=ARCHETYPE_ID,
        loop_id=LOOP_ID,
        flow_id=FLOW_ID,
        seed=SEED,
        canvas=pc,
        zones=zones,
        clear_checkpoints=clear_checkpoints,
        notes="Pelagos M2 v2: NW->SE Breakwater Archipelago joined by Energy Bridge + tidal surge hazards + dock telepads.",
    )


if __name__ == "__main__":
    default_out = ROOT / "assets" / "custom" / TERRAIN_ID
    build(Path(sys.argv[1]) if len(sys.argv) > 1 else default_out)

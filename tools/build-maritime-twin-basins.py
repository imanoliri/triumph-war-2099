"""Pelagos (Maritime) M3 Twin Sea-Lock Basins (maritime-twin-basins) — v2 2.5D Pixel-Art.

Archetype: arch-quadrant-vault | Flow: flow-split-pincer | Loop: loop-two-stage-boss-siege
Split pincer seawall quadrants converging north onto Abyssal Leviathan Deep Basin:
West Carrier Wharf + SW/SE Promenade Pincers, floodgate laserGate dropped by basin-floodgate,
locked SE ordnance bulkhead, and two-stage Abyssal Leviathan deep-basin arena.
"""
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT / "tools") not in sys.path:
    sys.path.insert(0, str(ROOT / "tools"))

import pixel_terrain_engine as pe

TERRAIN_ID = "maritime-twin-basins"
DISPLAY_NAME = "Twin Sea-Lock Basins"
ARCHETYPE_ID = "arch-quadrant-vault"
LOOP_ID = "loop-two-stage-boss-siege"
FLOW_ID = "flow-split-pincer"
SEED = 32022


def build(out_dir: Path):
    pc = pe.PixelCanvas("maritime", seed=SEED)
    pc.draw_wall_segment((0, 0, 511, 20))
    pc.draw_wall_segment((0, 368, 511, 383))
    pc.draw_wall_segment((0, 20, 12, 368))
    pc.draw_wall_segment((500, 20, 511, 368))

    # Central Sea-Lock Channel & Twin Decorative Lock Basins separating West/East seawall piers
    pc.draw_liquid_chasm([(148, 174), (218, 174), (218, 258), (148, 258)])
    pc.draw_liquid_chasm([(294, 174), (364, 174), (364, 258), (294, 258)])

    # West & East Seawall Promenade + NW Carrier Drop Apron (keeps (92, 200) cleanly connected)
    pc.draw_tiled_floor((18, 32, 92, 358), tile_size=16, variant="concrete")
    # Central South Pincer Pier & South Causeway Promenade connecting West <-> Center <-> East
    pc.draw_tiled_floor((92, 266, 494, 358), tile_size=16, variant="concrete")
    # Center Twin-Basin Causeway Bridge
    pc.draw_tiled_floor((224, 172, 288, 266), tile_size=16, variant="alt")
    # Locked SE Ordnance Vault (x=384..488, y=282..354) with 56px North doorway (x=422..450 -> 844..900px)
    pc.draw_tiled_floor((388, 284, 488, 354), tile_size=16, variant="alt")
    pc.draw_wall_segment((382, 276, 500, 286), door_gaps=[(422, 274, 450, 288)])
    pc.draw_wall_segment((382, 286, 392, 368))

    # Northern Abyssal Leviathan Deep-Basin Sanctum (y=32..162, x=94..492)
    pc.draw_tiled_floor((96, 34, 492, 162), tile_size=16, variant="alt")
    pc.draw_grate_bay((214, 54, 298, 126))
    pc.draw_caution_strip((230, 158, 282, 166))
    # Floodgate seawall separating South Lock Quadrants from North Abyssal Sanctum (only Center gate open to laserGate)
    pc.draw_wall_segment((92, 156, 500, 168), door_gaps=[(230, 154, 282, 170)])
    # Also wall separating NW Carrier Apron from North Abyssal Sanctum so Sanctum only enters through center Floodgate!
    pc.draw_wall_segment((88, 20, 98, 168))
    pc.draw_conduit_line([(56, 230), (56, 300), (256, 300), (256, 164)], glowing=True)

    clear_checkpoints = [
        # NW Carrier Apron (strictly outside Sanctum, connected down West seawall to South Promenade)
        {"label": "nw-carrier-drop", "x": 92, "y": 200, "radius": 18},
        {"label": "west-seawall-m", "x": 110, "y": 430, "radius": 18},
        # Split Pincer Alpha (SW Lock Pier)
        {"label": "commander-1", "x": 200, "y": 584, "radius": 18},
        {"label": "commander-2", "x": 200, "y": 624, "radius": 18},
        {"label": "soldier-1", "x": 236, "y": 584, "radius": 18},
        {"label": "soldier-2", "x": 236, "y": 624, "radius": 18},
        {"label": "soldier-3", "x": 236, "y": 664, "radius": 18},
        {"label": "suppressor-1", "x": 272, "y": 604, "radius": 18},
        {"label": "grenadier-1", "x": 272, "y": 644, "radius": 18},
        # Split Pincer Beta (Center-East Promenade Pier)
        {"label": "commander-3", "x": 580, "y": 584, "radius": 18},
        {"label": "commander-4", "x": 580, "y": 624, "radius": 18},
        {"label": "soldier-4", "x": 616, "y": 584, "radius": 18},
        {"label": "soldier-5", "x": 616, "y": 624, "radius": 18},
        {"label": "soldier-6", "x": 616, "y": 664, "radius": 18},
        {"label": "suppressor-2", "x": 652, "y": 604, "radius": 18},
        {"label": "grenadier-2", "x": 652, "y": 644, "radius": 18},
        # Pre-gate Control, Support, Causeway, Floodgate & Abyssal Basin Arena
        {"label": "terminal-floodgate", "x": 112, "y": 460, "radius": 18},
        {"label": "support-w", "x": 112, "y": 620, "radius": 18},
        {"label": "support-c", "x": 512, "y": 470, "radius": 18},
        {"label": "causeway-s", "x": 512, "y": 580, "radius": 18},
        {"label": "causeway-n", "x": 512, "y": 380, "radius": 18},
        {"label": "floodgate-mouth", "x": 512, "y": 324, "radius": 18},
        {"label": "boss-arena", "x": 512, "y": 170, "radius": 18},
        {"label": "sanctum-w", "x": 260, "y": 170, "radius": 18},
        {"label": "sanctum-e", "x": 800, "y": 170, "radius": 18},
        {"label": "east-promenade", "x": 872, "y": 450, "radius": 18},
        {"label": "ordnance-door", "x": 872, "y": 560, "radius": 18},
        {"label": "ordnance-vault", "x": 872, "y": 640, "radius": 18},
    ]

    zones = [
        {"id": "west-apron", "kind": "staging", "rect": [36, 64, 184, 716]},
        {"id": "south-promenade", "kind": "pincer", "rect": [184, 532, 988, 716]},
        {"id": "se-ordnance-vault", "kind": "vault", "rect": [776, 568, 976, 708]},
        {"id": "abyssal-sanctum", "kind": "boss", "rect": [192, 68, 984, 324]},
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
        notes="Pelagos M3 v2: Split Pincer seawall quadrants -> basin-floodgate laserGate -> Abyssal Leviathan Deep Basin.",
    )


if __name__ == "__main__":
    default_out = ROOT / "assets" / "custom" / TERRAIN_ID
    build(Path(sys.argv[1]) if len(sys.argv) > 1 else default_out)

"""Wave 5 v2 builder: Station-Sigma M2 - Boarding Zigzag (arch-quadrant-vault / flow-uturn-escape)."""
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))

from pixel_terrain_engine import PixelCanvas, export_terrain


def build(out_dir):
    c = PixelCanvas(biome_key="orbital", seed=5102, base_solid=True)

    # U-turn pressurized salvage hull compartments in orbital vacuum (512x384 space)
    # 1. West Salvage Spine + SW Boarding Lock (connects (72,136)/(92,200), SW Staging & NW Hull)
    c.draw_tiled_polygon([(24, 52), (124, 52), (124, 346), (24, 346)], tile_size=14, variant="concrete", clear_mask=True)
    # 2. SW Staging & Return Cargo Quadrant (y=490..690 in 1024)
    c.draw_tiled_floor((116, 248, 304, 346), tile_size=14, variant="steel", border_caution=True, clear_mask=True)
    # 3. NW Salvage Relay Quadrant
    c.draw_tiled_floor((116, 52, 294, 152), tile_size=14, variant="industrial", border_caution=True, clear_mask=True)
    # 4. NE Laser-Guarded Comm Vault (houses zigzag-north at (850, 170))
    c.draw_tiled_floor((306, 52, 476, 174), tile_size=14, variant="steel", border_caution=True, clear_mask=True)
    # 5. SE Reactor & Vent Escape Quadrant (houses zigzag-south at (850, 620))
    c.draw_tiled_floor((312, 224, 476, 346), tile_size=14, variant="industrial", border_caution=True, clear_mask=True)
    # 6. Central Vent Crossroads & Airlock Transfer Bay (capped x <= 294 so NE Vault is strictly gated)
    c.draw_tiled_floor((174, 150, 294, 240), tile_size=14, variant="concrete", clear_mask=True)

    # Hull bulkheads & docking neck transitions:
    # NE Laser Airlock Gap connecting NE Vault (y=174) -> SE Bay (y=224)
    c.draw_tiled_floor((384, 166, 444, 232), tile_size=12, variant="metal", clear_mask=True)
    # Airlock doorway floor sills (bridging quadrant plates inside door gaps before drawing solid bulkhead walls)
    c.draw_tiled_floor((288, 82, 314, 118), tile_size=12, variant="metal", clear_mask=True)
    c.draw_tiled_floor((300, 266, 328, 306), tile_size=12, variant="metal", clear_mask=True)
    # NW -> NE Airlock partition (vertical 427 door at x=298 in 512 => 596 in 1024; extends to y=178 sealing SW corner)
    c.draw_wall_segment((292, 52, 308, 178), door_gaps=[(290, 82, 310, 118)], solid=True)
    # Center -> SE partition with unlocked door (427 at x=316, y=248..294)
    c.draw_wall_segment((310, 224, 324, 346), door_gaps=[(308, 266, 326, 306)], solid=True)
    # North/Center internal bulkhead separating NW bay & Center transfer bay
    c.draw_wall_segment((124, 146, 292, 158), door_gaps=[(206, 144, 244, 160)], solid=True)

    c.draw_helipad(46, 100, r=14)
    c.draw_helipad(152, 302, r=18)
    c.draw_caution_strip((294, 84, 306, 116))
    c.draw_caution_strip((394, 188, 434, 204))
    c.draw_conduit_line([(152, 302), (96, 302), (96, 100), (425, 100), (425, 302), (245, 298)], glowing=True)
    c.draw_boulder_cluster(188, 102, count=3, solid=False)

    clear_checkpoints = [
        {"x": x, "y": y, "radius": 20, "label": f"orbital-m2-{i}"}
        for i, (x, y) in enumerate([
            (72, 136), (92, 200), (150, 600), (170, 380), (170, 170),
            (420, 610), (450, 384), (390, 170), (690, 170), (850, 170),
            (850, 290), (830, 500), (850, 620), (690, 620),
        ])
    ]
    zones = [
        {"id": "west-boarding-spine", "kind": "airlock-spine", "rect": [48, 104, 248, 692]},
        {"id": "sw-cargo-quadrant", "kind": "staging-vault", "rect": [232, 496, 608, 692]},
        {"id": "nw-salvage-quadrant", "kind": "relay-quadrant", "rect": [232, 104, 588, 304]},
        {"id": "ne-comm-vault", "kind": "locked-vault", "rect": [612, 104, 952, 348]},
        {"id": "se-escape-quadrant", "kind": "escape-vault", "rect": [624, 448, 952, 692]},
    ]
    breaches = [
        {"id": "ne-vault-airlock", "kind": "locked-door", "center": [600, 200]},
        {"id": "se-laser-barrier", "kind": "laser-gate", "center": [828, 396]},
    ]

    export_terrain(
        out_dir=out_dir,
        terrain_id="orbital-boarding-zigzag",
        display_name="Orbital M2 · Boarding Zigzag",
        biome_key="orbital",
        archetype_id="arch-quadrant-vault",
        loop_id="loop-vault-heist",
        flow_id="flow-uturn-escape",
        seed=5102,
        canvas=c,
        zones=zones,
        clear_checkpoints=clear_checkpoints,
        breaches=breaches,
        notes="Wave 5 v2 pixel-art rebuild: U-turn pressurized salvage quadrants with locked bulkhead airlocks, SE laser barrier & central vent bays.",
    )


if __name__ == "__main__":
    target = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else ROOT / "assets/custom/orbital-boarding-zigzag"
    build(target)

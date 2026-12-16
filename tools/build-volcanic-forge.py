"""Ignis M1 Volcanic Forge Strike (volcanic-forge) — v2 2.5D Pixel-Art Overhaul.

Archetype: arch-compound-breach | Flow: flow-center-siege | Loop: loop-outbreak-purge
Center-outward L-shaped refinery compound with North Power Station (energizing central
auto-turret), East Cooling Vault (breakable 301 wall + chained drum flank & south door),
South Fuel Depot, West Helipad, 3/4 basalt cliffs, and glowing lava caldera rim.
"""
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT / "tools") not in sys.path:
    sys.path.insert(0, str(ROOT / "tools"))

import pixel_terrain_engine as pe

TERRAIN_ID = "volcanic-forge"
DISPLAY_NAME = "Caldera Outpost Forge"
ARCHETYPE_ID = "arch-compound-breach"
LOOP_ID = "loop-outbreak-purge"
FLOW_ID = "flow-center-siege"
SEED = 21011


def build(out_dir: Path):
    pc = pe.PixelCanvas("volcanic", seed=SEED)
    pc.paint_ground_patch([(18, 28), (150, 40), (168, 130), (36, 136)], alt_rgb=(70, 56, 52))
    pc.paint_ground_patch([(336, 256), (492, 240), (496, 366), (318, 362)], alt_rgb=(72, 54, 48))

    # Perimeter basalt walls keeping actors safely inside playable canyon
    pc.draw_wall_segment((0, 0, 511, 20))
    pc.draw_wall_segment((0, 368, 511, 383))
    pc.draw_wall_segment((0, 20, 12, 368))
    pc.draw_wall_segment((500, 20, 511, 368))

    # Zone 1 (Center): Fortified L-shaped steel refinery (squad center siege spawn)
    pc.draw_tiled_floor((184, 132, 316, 260), tile_size=16, variant="concrete")
    pc.draw_tiled_floor((136, 132, 184, 212), tile_size=16, variant="alt")
    pc.draw_grate_bay((204, 152, 236, 184))
    pc.draw_caution_strip((240, 132, 316, 137))
    pc.draw_stairs((184, 246, 216, 260), horizontal=True)
    pc.draw_turret_pad(496, 336)

    # Doors: N (x=250..286 -> 500..572), W (y=160..196 -> 320..392), S (x=236..272 -> 472..544), E (y=180..216 -> 360..432)
    pc.draw_wall_segment((132, 126, 320, 138), door_gaps=[(250, 124, 286, 142)])
    pc.draw_wall_segment((132, 138, 142, 216), door_gaps=[(130, 160, 144, 196)])
    pc.draw_wall_segment((132, 210, 186, 222))
    pc.draw_wall_segment((180, 222, 190, 266))
    pc.draw_wall_segment((186, 256, 320, 268), door_gaps=[(236, 254, 272, 270)])
    pc.draw_wall_segment((312, 138, 322, 260), door_gaps=[(310, 180, 324, 216)])

    # Outer Compound 1 (North Power Station -> forge-pressure-alpha powers central auto-turret)
    pc.draw_tiled_floor((190, 28, 318, 86), tile_size=16, variant="alt")
    pc.draw_grate_bay((222, 42, 286, 72))
    pc.draw_wall_segment((186, 20, 322, 36))
    pc.draw_wall_segment((186, 36, 194, 88))
    pc.draw_wall_segment((314, 36, 322, 88))
    pc.draw_wall_segment((194, 80, 314, 90), door_gaps=[(236, 78, 272, 92)])
    pc.draw_conduit_line([(254, 86), (254, 152)], glowing=True)

    # Outer Compound 2 (East Cooling Vault -> West 301 breakable breach + wide South open doorway)
    pc.draw_tiled_floor((384, 138, 492, 250), tile_size=16, variant="concrete")
    pc.draw_caution_strip((384, 138, 390, 250))
    pc.draw_wall_segment((380, 132, 500, 144))
    pc.draw_wall_segment((380, 144, 390, 252), door_gaps=[(378, 174, 392, 210)])
    pc.draw_wall_segment((488, 144, 500, 252))
    pc.draw_wall_segment((380, 244, 500, 256), door_gaps=[(420, 242, 456, 258)])
    pc.draw_creep_breach(452, 212, 20, 16, vines=False)

    # Outer Compound 3 (South Fuel Depot)
    pc.draw_tiled_floor((176, 304, 332, 364), tile_size=16, variant="alt")
    pc.draw_wall_segment((172, 298, 336, 310), door_gaps=[(236, 296, 272, 312)])
    pc.draw_wall_segment((172, 310, 180, 368))
    pc.draw_wall_segment((328, 310, 336, 368))

    # Sculpted 3/4 volcanic basalt cliffs & glowing lava caldera rim (kept clear of nests/spawn lanes)
    pc.draw_cliff_mass([(12, 20), (104, 20), (110, 62), (76, 82), (12, 78)], face_h=14, add_vines=True)
    pc.draw_cliff_mass([(394, 20), (500, 20), (500, 66), (434, 72), (388, 56)], face_h=14, add_vines=True)
    pc.draw_cliff_mass([(12, 286), (92, 282), (104, 332), (76, 368), (12, 368)], face_h=14, add_vines=False)
    pc.draw_liquid_chasm(
        [(412, 314), (498, 298), (498, 366), (392, 366)],
        crust_islands=[[(438, 330), (464, 326), (468, 346), (442, 348)]],
    )
    pc.draw_helipad(68, 178, r=18)
    pc.draw_parked_apc(156, 152, solid=False)

    clear_checkpoints = [
        {"label": "commander-1", "x": 456, "y": 390, "radius": 18},
        {"label": "commander-2", "x": 456, "y": 424, "radius": 18},
        {"label": "commander-3", "x": 490, "y": 390, "radius": 18},
        {"label": "commander-4", "x": 490, "y": 424, "radius": 18},
        {"label": "soldier-1", "x": 524, "y": 384, "radius": 18},
        {"label": "soldier-2", "x": 524, "y": 418, "radius": 18},
        {"label": "soldier-3", "x": 524, "y": 452, "radius": 18},
        {"label": "soldier-4", "x": 558, "y": 384, "radius": 18},
        {"label": "soldier-5", "x": 558, "y": 418, "radius": 18},
        {"label": "soldier-6", "x": 558, "y": 452, "radius": 18},
        {"label": "soldier-7", "x": 422, "y": 390, "radius": 18},
        {"label": "soldier-8", "x": 422, "y": 424, "radius": 18},
        {"label": "turret-center", "x": 496, "y": 336, "radius": 18},
        {"label": "cannon-east", "x": 594, "y": 336, "radius": 18},
        {"label": "door-north", "x": 536, "y": 268, "radius": 18},
        {"label": "door-west", "x": 272, "y": 356, "radius": 18},
        {"label": "door-south", "x": 508, "y": 524, "radius": 18},
        {"label": "door-east", "x": 634, "y": 396, "radius": 18},
        {"label": "north-station-door", "x": 508, "y": 170, "radius": 18},
        {"label": "terminal-alpha", "x": 508, "y": 114, "radius": 18},
        {"label": "east-vault-wall-301", "x": 768, "y": 380, "radius": 18},
        {"label": "east-vault-south-door", "x": 876, "y": 498, "radius": 18},
        {"label": "terminal-beta", "x": 864, "y": 380, "radius": 18},
        {"label": "south-depot-gate", "x": 508, "y": 608, "radius": 18},
        {"label": "support-troops", "x": 216, "y": 356, "radius": 18},
        {"label": "support-tank", "x": 136, "y": 356, "radius": 18},
        {"label": "pickup-plasma", "x": 388, "y": 356, "radius": 18},
        {"label": "pickup-grenade", "x": 508, "y": 686, "radius": 18},
        {"label": "pickup-flame", "x": 590, "y": 686, "radius": 18},
        {"label": "prop-drum-chain", "x": 736, "y": 380, "radius": 18},
        {"label": "prop-drum-s1", "x": 440, "y": 672, "radius": 18},
        {"label": "prop-drum-s2", "x": 576, "y": 672, "radius": 18},
        {"label": "prop-canister-nw", "x": 324, "y": 210, "radius": 18},
        {"label": "hazard-slag-east", "x": 692, "y": 340, "radius": 18},
        {"label": "hazard-slag-se", "x": 692, "y": 566, "radius": 18},
        {"label": "nest-nw", "x": 144, "y": 236, "radius": 18},
        {"label": "nest-ne", "x": 860, "y": 200, "radius": 18},
        {"label": "nest-sw", "x": 252, "y": 632, "radius": 18},
        {"label": "nest-se", "x": 740, "y": 644, "radius": 18},
    ]

    zones = [
        {"id": "zone-1-central-refinery", "name": "Central L-Shaped Forge Refinery", "bounds": [272, 264, 632, 520], "material": "riveted-steel-grates"},
        {"id": "zone-2-outer-compounds", "name": "North Power Station & South Fuel Depot", "bounds": [344, 56, 672, 728], "material": "concrete-bulkheads-and-drums"},
        {"id": "zone-3-cooling-vault-caldera", "name": "East Cooling Vault & Basalt Caldera Flanks", "bounds": [760, 120, 984, 680], "material": "slag-basalt-and-vault-plates"},
    ]
    breaches = [
        {"id": "refinery-west-door", "kind": "door", "object": 427, "at": [274, 356], "bounds": [264, 320, 284, 392], "widthPx": 72},
        {"id": "east-vault-wall-301", "kind": "breakable-wall", "object": 301, "at": [764, 350], "bounds": [760, 348, 780, 420], "widthPx": 72},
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
        notes="Volcanic M1 Center Siege overhaul with North Power Station turret link & chained East Vault breach.",
    )
    print(f"Built {TERRAIN_ID} ({FLOW_ID}) in {out_dir}")


if __name__ == "__main__":
    out = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else ROOT / "assets/custom" / TERRAIN_ID
    build(out)

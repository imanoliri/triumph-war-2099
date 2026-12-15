"""Wave 4 v2 builder: Aetheris M3 Boss - Platform Rings (arch-concentric-citadel / flow-uturn-escape)."""
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))

from pixel_terrain_engine import PixelCanvas, export_terrain


def build(out_dir):
    c = PixelCanvas(biome_key="floating-habitats", seed=4203, base_solid=True)

    # Asymmetric orbital habitat ring bastions supporting flow-uturn-escape + Sky Sovereign 3-anchor loop:
    # Preserves open passable anchors at [[630, 390], [870, 170], [870, 620]] in 1024 space!
    # 1. West Bailey + NW Carrier Spine (connects (72,136)/(92,200), West Support & SW Launch Dock)
    c.draw_tiled_polygon([(24, 52), (128, 52), (128, 344), (24, 344)], tile_size=14, variant="concrete", clear_mask=True)
    # 2. Outer U-Turn Sky-Ring Arc: North Promenade -> NE Anchor Bastion (870, 170)
    c.draw_tiled_floor((120, 48, 476, 128), tile_size=14, variant="steel", border_caution=True, clear_mask=True)
    # 3. East Orbital Spine (linking NE Anchor (870, 170) to SE Anchor (870, 620))
    c.draw_tiled_floor((388, 120, 476, 346), tile_size=14, variant="steel", border_caution=True, clear_mask=True)
    # 4. South Return Skybridge (SE Anchor (870, 620) -> Center -> SW Escape Dock)
    c.draw_tiled_floor((120, 272, 476, 346), tile_size=14, variant="concrete", border_caution=True, clear_mask=True)
    # 5. Central Sovereign Citadel Island (houses Center Anchor (630, 390) => 315, 195 in 512)
    c.draw_tiled_polygon([(264, 152), (382, 152), (394, 195), (382, 240), (264, 240), (252, 195)], tile_size=14, variant="industrial", clear_mask=True)

    # Links into Central Citadel: East Causeway + North Wind-Baffle (301 breakable wall gap!) + West Laser Gate Bridge
    c.draw_tiled_floor((352, 172, 398, 218), tile_size=12, variant="metal", clear_mask=True)  # East -> Citadel
    c.draw_tiled_floor((292, 118, 338, 160), tile_size=12, variant="metal", clear_mask=True)  # North -> Citadel (301 wind-baffle!)
    c.draw_tiled_floor((120, 172, 268, 218), tile_size=12, variant="metal", clear_mask=True)  # West Laser Bridge -> Citadel
    # South Citadel return bridge
    c.draw_tiled_floor((182, 232, 224, 282), tile_size=12, variant="metal", clear_mask=True)

    # Guard rail baffles around wind-baffle flank & Sanctum Laser Gate
    c.draw_wall_segment((256, 154, 272, 176), door_gaps=[], solid=True)
    c.draw_wall_segment((256, 214, 272, 238), door_gaps=[], solid=True)
    c.draw_wall_segment((202, 54, 214, 126), door_gaps=[(200, 74, 216, 108)], solid=True)

    c.draw_helipad(46, 100, r=14)
    c.draw_helipad(76, 308, r=18)
    c.draw_caution_strip((296, 126, 334, 140))
    c.draw_caution_strip((256, 178, 270, 212))
    c.draw_conduit_line([(76, 308), (76, 90), (432, 90), (432, 308), (200, 308)], glowing=True)

    # Exact checkpoints keeping Sky Sovereign anchors (630,390), (870,170), (870,620) & all U-turn nodes clear
    clear_checkpoints = [
        {"x": x, "y": y, "radius": 20, "label": f"float-m3-{i}"}
        for i, (x, y) in enumerate([
            (72, 136), (92, 200), (150, 610), (160, 380), (160, 180),
            (390, 170), (630, 170), (870, 170), (870, 390), (870, 620),
            (630, 620), (390, 620), (630, 390), (740, 390), (490, 390),
        ])
    ]
    zones = [
        {"id": "west-escape-bailey", "kind": "staging-deck", "rect": [48, 104, 256, 688]},
        {"id": "north-ring-promenade", "kind": "orbital-ring", "rect": [240, 96, 952, 256]},
        {"id": "east-anchor-spine", "kind": "boss-ring", "rect": [776, 240, 952, 692]},
        {"id": "south-escape-causeway", "kind": "return-deck", "rect": [240, 544, 952, 692]},
        {"id": "central-sovereign-citadel", "kind": "boss-citadel", "rect": [504, 304, 788, 480]},
    ]
    breaches = [
        {"id": "wind-baffle-301", "kind": "breakable-wall-301", "center": [630, 272]},
        {"id": "sanctum-laser-airlock", "kind": "laser-gate", "center": [530, 390]},
    ]

    export_terrain(
        out_dir=out_dir,
        terrain_id="floating-habitats-platform-rings",
        display_name="Floating Habitats M3 Boss · Platform Rings",
        biome_key="floating-habitats",
        archetype_id="arch-concentric-citadel",
        loop_id="loop-boss-fortress-defense",
        flow_id="flow-uturn-escape",
        seed=4203,
        canvas=c,
        zones=zones,
        clear_checkpoints=clear_checkpoints,
        breaches=breaches,
        notes="Wave 4 v2 pixel-art rebuild: U-turn orbital ring bastions with laser airlock, 301 wind-baffle & Sky Sovereign 3-anchor arena.",
    )


if __name__ == "__main__":
    target = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else ROOT / "assets/custom/floating-habitats-platform-rings"
    build(target)

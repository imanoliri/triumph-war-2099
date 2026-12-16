"""Wave 4 v2 builder: Aetheris M2 - Dock Chain (arch-pier-grid / flow-east-west-counter)."""
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))

from pixel_terrain_engine import PixelCanvas, export_terrain


def build(out_dir):
    c = PixelCanvas(biome_key="floating-habitats", seed=4202, base_solid=True)

    # Moored East->West sky-dock pier grid (512x384 space)
    # 1. West Vault & Carrier Spine (connects (72,136)/(92,200) to West Dock Pier & NW Terminal Pier)
    c.draw_tiled_polygon([(24, 52), (126, 52), (126, 344), (24, 344)], tile_size=14, variant="concrete", clear_mask=True)
    # 2. East Deployment Pier (SE & East insertion fighting West)
    c.draw_tiled_polygon([(396, 52), (480, 52), (480, 344), (396, 344)], tile_size=14, variant="steel", clear_mask=True)
    # 3. Three Transverse Sky-Dock Piers (North Harbor, Central Vent Deck, South Cargo Pier)
    c.draw_tiled_floor((120, 52, 404, 126), tile_size=14, variant="steel", border_caution=True, clear_mask=True)
    c.draw_tiled_floor((120, 156, 404, 228), tile_size=14, variant="industrial", border_caution=True, clear_mask=True)
    c.draw_tiled_floor((120, 260, 404, 336), tile_size=14, variant="concrete", border_caution=True, clear_mask=True)

    # Mooring cross-bridges connecting the piers N-to-S at West, Mid-West, East
    c.draw_tiled_floor((212, 118, 256, 166), tile_size=12, variant="metal", clear_mask=True)
    c.draw_tiled_floor((310, 220, 356, 268), tile_size=12, variant="metal", clear_mask=True)

    # Docking bulkhead partition walls & airlock doors
    c.draw_wall_segment((282, 48, 294, 130), door_gaps=[(280, 74, 296, 108)], solid=True)
    c.draw_wall_segment((196, 152, 208, 232), door_gaps=[(194, 176, 210, 208)], solid=True)
    # NW Vault bulkhead around (150, 170) guarded by locked airlock door (east approach at x=300 in 1024 -> 150 in 512)
    c.draw_wall_segment((144, 48, 156, 130), door_gaps=[(142, 74, 158, 108)], solid=True)

    c.draw_helipad(46, 100, r=14)
    c.draw_helipad(438, 296, r=18)
    c.draw_conduit_line([(80, 90), (235, 90), (235, 192), (333, 192), (333, 298), (438, 298)], glowing=True)

    clear_checkpoints = [
        {"x": x, "y": y, "radius": 20, "label": f"float-m2-{i}"}
        for i, (x, y) in enumerate([
            (72, 136), (92, 200), (860, 590), (860, 180), (860, 384),
            (660, 600), (500, 600), (150, 600), (660, 384), (470, 384),
            (150, 384), (470, 180), (150, 180), (740, 180),
        ])
    ]
    zones = [
        {"id": "east-staging-pier", "kind": "moored-pier", "rect": [792, 104, 960, 688]},
        {"id": "north-harbor-pier", "kind": "pier-deck", "rect": [240, 104, 808, 252]},
        {"id": "central-vent-deck", "kind": "pier-deck", "rect": [240, 312, 808, 456]},
        {"id": "south-cargo-pier", "kind": "pier-deck", "rect": [240, 520, 808, 672]},
        {"id": "west-vault-spine", "kind": "terminal-pier", "rect": [48, 104, 252, 688]},
    ]
    breaches = [
        {"id": "nw-airlock-vault", "kind": "locked-airlock", "center": [300, 182]},
    ]

    export_terrain(
        out_dir=out_dir,
        terrain_id="floating-habitats-dock-chain",
        display_name="Floating Habitats M2 · Dock Chain",
        biome_key="floating-habitats",
        archetype_id="arch-pier-grid",
        loop_id="loop-vault-heist",
        flow_id="flow-east-west-counter",
        seed=4202,
        canvas=c,
        zones=zones,
        clear_checkpoints=clear_checkpoints,
        breaches=breaches,
        notes="Wave 4 v2 pixel-art rebuild: East->West moored sky-dock piers with airlock doors, cross-pier telepads & vent hangar drops.",
    )


if __name__ == "__main__":
    target = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else ROOT / "assets/custom/floating-habitats-dock-chain"
    build(target)

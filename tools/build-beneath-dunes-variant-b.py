"""Wave 5 v2 builder: Khora Prime Desert Variant B (Broken Wells) matching Proposal B 49px crawler routes."""
from pathlib import Path
import json
import math
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))

from pixel_terrain_engine import PixelCanvas, export_terrain


def _seg_dist_sq(px, py, ax, ay, bx, by):
    vx, vy = bx - ax, by - ay
    denom = vx * vx + vy * vy
    if denom == 0:
        return (px - ax) ** 2 + (py - ay) ** 2
    t = max(0.0, min(1.0, ((px - ax) * vx + (py - ay) * vy) / denom))
    cx, cy = ax + t * vx, ay + t * vy
    return (px - cx) ** 2 + (py - cy) ** 2


def build(out_dir):
    g = json.loads((ROOT / "docs/planning/campaigns/maps/beneath-dunes/geometry.json").read_text(encoding="utf-8"))["maps"][1]
    c = PixelCanvas(biome_key="desert", seed=5202, base_solid=False)

    # Rich wind-scoured desert wadis & ancient broken sandstone flagstones (512x384 space)
    c.paint_ground_patch([(18, 42), (496, 42), (496, 366), (18, 366)], edge_jitter=18)
    c.paint_ground_patch([(110, 56), (180, 120), (170, 320), (105, 310)], alt_rgb=(172, 142, 100), edge_jitter=14)
    c.paint_ground_patch([(370, 44), (446, 54), (452, 336), (370, 336)], alt_rgb=(172, 142, 100), edge_jitter=14)

    # Sandstone derrick well-head aprons (passable tile bays under crawlers & extraction!)
    c.draw_tiled_polygon([(205, 42), (288, 42), (296, 92), (205, 92)], tile_size=14, variant="concrete", clear_mask=True)
    c.draw_tiled_polygon([(216, 312), (294, 312), (308, 362), (202, 362)], tile_size=14, variant="steel", clear_mask=True)

    # Top HUD y < 32 is sealed cleanly at finalize(); south canyon border keeps all worms/routes open
    c.draw_cliff_mass([(0, 368), (511, 368), (511, 383), (0, 383)], face_h=4, solid=True)

    # Four sculpted 2.5D sandstone mesas inside exact Proposal B `rocks` boxes (512x384 space -> /2!)
    # Inset by 2px visually/maskwise while preserving crisp shadows so 49px crawler routes stay >52px clear!
    for idx, (x0, y0, x1, y1) in enumerate(g["rocks"]):
        lx0, ly0, lx1, ly1 = x0 // 2 + 2, y0 // 2 + 2, x1 // 2 - 2, max(y0 // 2 + 16, y1 // 2 - 12)
        poly = [
            (lx0 + 6, ly0),
            (lx1 - 6, ly0),
            (lx1, ly0 + 6),
            (lx1, ly1 - 4),
            (lx1 - 6, ly1),
            (lx0 + 6, ly1),
            (lx0, ly1 - 4),
            (lx0, ly0 + 6),
        ]
        c.draw_cliff_mass(poly, face_h=10, solid=True)
        # Decorative desert aqueduct trim / boulder cluster atop each mesa visual
        c.draw_boulder_cluster((lx0 + lx1) // 2, (ly0 + ly1) // 2, count=3, solid=False)

    # Ancient broken pipeline conduits & desert boulders along safe margins (solid=False)
    c.draw_helipad(235, 82, r=14)
    c.draw_helipad(255, 338, r=16)
    c.draw_conduit_line([(235, 82), (140, 120), (140, 305), (255, 338)], glowing=False)
    c.draw_conduit_line([(260, 50), (410, 50), (410, 315), (255, 338)], glowing=False)
    c.draw_crater_rim(160, 195, 14, 10, thickness=4, solid=False)
    c.draw_crater_rim(320, 210, 14, 10, thickness=4, solid=False)

    # Build checkpoints covering every route point, midpoint, crawler, deployment, worms, support, extraction
    pts_1024 = [
        (72, 136), (92, 200), (200, 200),
        *g["deployment"], *g["crawlers"], tuple(g["extraction"]),
        *[(w[0], w[1]) for w in g["worms"]],
        (280, 420), (820, 370), (360, 60), (465, 90),
    ]
    for route in g["routes"]:
        for j in range(1, len(route)):
            a, b = route[j - 1], route[j]
            for frac in (0.0, 0.25, 0.5, 0.75, 1.0):
                pts_1024.append((int(round(a[0] + (b[0] - a[0]) * frac)), int(round(a[1] + (b[1] - a[1]) * frac))))

    clear_checkpoints = [
        {"x": int(x), "y": int(y), "radius": 20, "label": f"dunes-b-{i}"}
        for i, (x, y) in enumerate(pts_1024)
    ]
    zones = [
        {"id": "broken-wells-staging", "kind": "wellhead-pad", "rect": [350, 54, 570, 195]},
        {"id": "west-aqueduct-wadi", "kind": "escort-canyon", "rect": [120, 160, 340, 640]},
        {"id": "east-derrick-flank", "kind": "escort-canyon", "rect": [730, 80, 920, 660]},
        {"id": "southern-extraction-well", "kind": "extraction-pad", "rect": [400, 610, 620, 728]},
    ]
    breaches = [
        {"id": "sandstone-spur-canister", "kind": "optional-canister-flank", "center": [535, 420]},
    ]

    export_terrain(
        out_dir=out_dir,
        terrain_id="beneath-dunes-variant-b",
        display_name="Beneath the Dunes (Broken Wells)",
        biome_key="desert",
        archetype_id="arch-canyon-outpost",
        loop_id="loop-convoy-escort",
        flow_id="flow-north-cqb-south",
        seed=5202,
        canvas=c,
        zones=zones,
        clear_checkpoints=clear_checkpoints,
        breaches=breaches,
        notes="Wave 5 v2 pixel-art rebuild for Proposal B Broken Wells; 2.5D sandstone mesas preserve exact 49px crawler routes and north-to-south wells.",
    )

    # Also verify exact 49px Proposal B route envelope clearance directly at build time
    from PIL import Image
    mask_px = Image.open(Path(out_dir) / "collision.png").load()
    for route in g["routes"]:
        for j in range(1, len(route)):
            ax, ay = route[j - 1]
            bx, by = route[j]
            steps = max(1, int(math.ceil(math.hypot(bx - ax, by - ay) / 2)))
            for k in range(steps + 1):
                cx = int(round(ax + (bx - ax) * k / steps))
                cy = int(round(ay + (by - ay) * k / steps))
                for dy in range(-49, 50):
                    for dx in range(-49, 50):
                        if dx * dx + dy * dy > 49 * 49:
                            continue
                        if mask_px[cx + dx, cy + dy]:
                            raise AssertionError(f"Proposal B 49px envelope blocked at ({cx+dx},{cy+dy})")


if __name__ == "__main__":
    target = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else ROOT / "assets/custom/beneath-dunes-variant-b"
    build(target)

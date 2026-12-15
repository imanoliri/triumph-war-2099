"""Wave 4 v2 builder: Luna-IX M1 - Lunar Outpost Strike (arch-canyon-outpost / flow-center-siege)."""
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))

from pixel_terrain_engine import PixelCanvas, export_terrain


def build(out_dir):
    c = PixelCanvas(biome_key="airless-moon", seed=4101, base_solid=False)

    # Regolith surface relief & dust flats
    c.paint_ground_patch([(35, 60), (200, 48), (225, 190), (140, 345), (30, 348)], edge_jitter=18)
    c.paint_ground_patch([(225, 42), (485, 42), (490, 352), (215, 348)], edge_jitter=20)

    # Canyon perimeter & crater-rim ridge clusters (512x384 space; y < 16 HUD solid at finalize)
    # North canyon rim leaving NW carrier & upper rim pass open (y >= 46 in 512 => y >= 92 in 1024)
    c.draw_cliff_mass([(0, 0), (511, 0), (511, 26), (390, 34), (240, 28), (110, 34), (0, 28)], face_h=8, solid=True)
    # South canyon rim leaving lower corridor & (285, 680) tank pickup open (y <= 355 in 512 => y <= 710 in 1024)
    c.draw_cliff_mass([(0, 356), (511, 356), (511, 383), (0, 383)], face_h=8, solid=True)
    # West framing crags (keeping x=44..260 open around NW (72,136)/(92,200) and staging)
    c.draw_cliff_mass([(0, 28), (18, 28), (18, 130), (0, 145)], face_h=8, solid=True)
    c.draw_cliff_mass([(0, 240), (20, 255), (20, 358), (0, 358)], face_h=8, solid=True)

    # Interior crater ridges dividing West Staging from Central Airlock Plaza
    c.draw_cliff_mass([(145, 40), (225, 40), (228, 60), (165, 64), (142, 54)], face_h=6, solid=True)
    c.draw_cliff_mass([(155, 226), (228, 224), (232, 268), (180, 274), (150, 252)], face_h=10, solid=True)
    # Eastern vacuum ridge behind terminal bays
    c.draw_cliff_mass([(476, 48), (511, 48), (511, 340), (476, 336), (468, 220)], face_h=10, solid=True)

    # Decorative impact craters (impassable crater walls on non-route corners, small dust bowls passable)
    c.draw_crater_rim(98, 275, 22, 16, thickness=6, solid=False)
    c.draw_crater_rim(275, 192, 18, 13, thickness=5, solid=False)
    c.draw_crater_rim(460, 192, 16, 12, thickness=5, solid=True)

    # Pressurized Lunar Outpost tiled compound & Comm/Power Terminal Vaults
    # Central Reactor & Airlock Crossing + North Comm Wing + South Power Wing
    c.draw_tiled_floor((192, 54, 466, 134), tile_size=14, variant="steel", border_caution=True, clear_mask=True)
    c.draw_tiled_floor((192, 244, 466, 330), tile_size=14, variant="concrete", border_caution=True, clear_mask=True)
    c.draw_tiled_floor((235, 128, 375, 252), tile_size=16, variant="industrial", border_caution=False, clear_mask=True)
    c.draw_tiled_floor((388, 134, 464, 248), tile_size=14, variant="steel", border_caution=False, clear_mask=True)

    # Compound structural walls creating airlock bottlenecks + central comm wing
    # West airlock partition wall (x=236) with wide N/S threshold & center 244/427 door gaps
    c.draw_wall_segment((232, 126, 244, 232), door_gaps=[(230, 176, 246, 208)], solid=True)
    # Central Comm Vault partition separating North Comm Alpha approach & Reactor Core
    c.draw_wall_segment((268, 126, 386, 138), door_gaps=[(312, 124, 348, 140)], solid=True)
    # South Power Vault upper baffle
    c.draw_wall_segment((268, 244, 386, 256), door_gaps=[(312, 242, 348, 258)], solid=True)
    # East Comm-to-Power bulkhead (with breachable / laser or airlock lane at x=402)
    c.draw_wall_segment((394, 144, 406, 240), door_gaps=[(392, 176, 408, 208)], solid=True)

    # Caution hatches, helipad staging & power conduits linking hubs
    c.draw_helipad(46, 100, r=14)
    c.draw_helipad(105, 195, r=16)
    c.draw_caution_strip((246, 176, 260, 206))
    c.draw_caution_strip((314, 122, 346, 134))
    c.draw_caution_strip((314, 244, 346, 256))
    c.draw_conduit_line([(125, 195), (210, 195), (330, 192), (425, 90)], glowing=True)
    c.draw_conduit_line([(330, 192), (425, 290)], glowing=True)
    c.draw_boulder_cluster(122, 95, count=3, solid=False)
    c.draw_boulder_cluster(348, 340, count=4, solid=False)

    clear_checkpoints = [
        {"x": x, "y": y, "radius": 20, "label": f"moon-m1-{i}"}
        for i, (x, y) in enumerate([
            (72, 136), (92, 200), (96, 390), (160, 390), (210, 200), (210, 390), (285, 680),
            (450, 170), (670, 170), (850, 180), (450, 600), (670, 600), (850, 580),
            (520, 384), (660, 384), (850, 384), (670, 110), (850, 640), (380, 180), (380, 600),
        ])
    ]
    zones = [
        {"id": "nw-carrier-pad", "kind": "clear-regolith", "rect": [40, 96, 240, 250]},
        {"id": "west-staging-ridge", "kind": "canyon-staging", "rect": [55, 290, 260, 695]},
        {"id": "central-airlock-core", "kind": "tiled-compound", "rect": [470, 256, 750, 504]},
        {"id": "comm-vault-north", "kind": "tiled-vault", "rect": [384, 108, 932, 268]},
        {"id": "power-vault-south", "kind": "tiled-vault", "rect": [384, 488, 932, 660]},
    ]
    breaches = [
        {"id": "south-armory-airlock-breach", "kind": "canister-door-shortcut", "center": [660, 496]},
    ]

    export_terrain(
        out_dir=out_dir,
        terrain_id="airless-moon",
        display_name="Lunar Outpost Strike",
        biome_key="airless-moon",
        archetype_id="arch-canyon-outpost",
        loop_id="loop-compound-infiltration",
        flow_id="flow-center-siege",
        seed=4101,
        canvas=c,
        zones=zones,
        clear_checkpoints=clear_checkpoints,
        breaches=breaches,
        notes="Wave 4 v2 pixel-art rebuild: Luna-IX crater-rim canyon passes converging on pressurized central/east outpost vaults.",
    )


if __name__ == "__main__":
    target = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else ROOT / "assets/custom/airless-moon"
    build(target)

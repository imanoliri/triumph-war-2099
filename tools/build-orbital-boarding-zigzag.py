"""TRI-103 authored Boarding Zigzag (Orbital Scrapyard A); atlas orbital-scrapyard-a source retained, no recovered pixels."""
import sys
from orbital_atlas_builder import build_orbital_atlas_terrain

TERRAIN_ID = 'orbital-boarding-zigzag'
OPTION_ID = 'orbital-scrapyard-a'
DISPLAY_NAME = 'Boarding Zigzag'
SEED = 10301


def main():
    out_dir = sys.argv[1] if len(sys.argv) > 1 else None
    build_orbital_atlas_terrain(
        terrain_id=TERRAIN_ID,
        option_id=OPTION_ID,
        display_name=DISPLAY_NAME,
        seed=SEED,
        provenance_label='boarding zigzag',
        out_dir=out_dir,
    )


if __name__ == '__main__':
    main()

"""TRI-103 authored Parallel Derelicts (Orbital Scrapyard C); atlas orbital-scrapyard-c source retained, no recovered pixels."""
import sys
from orbital_atlas_builder import build_orbital_atlas_terrain

TERRAIN_ID = 'orbital-parallel-derelicts'
OPTION_ID = 'orbital-scrapyard-c'
DISPLAY_NAME = 'Parallel Derelicts'
SEED = 10302


def main():
    out_dir = sys.argv[1] if len(sys.argv) > 1 else None
    build_orbital_atlas_terrain(
        terrain_id=TERRAIN_ID,
        option_id=OPTION_ID,
        display_name=DISPLAY_NAME,
        seed=SEED,
        provenance_label='parallel derelicts',
        out_dir=out_dir,
    )


if __name__ == '__main__':
    main()

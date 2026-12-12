"""Build a single-file Windows desktop executable embedding the validated runtime."""
from pathlib import Path
import argparse
import hashlib
import json
import os
import re
import struct
import subprocess
import sys
import wave
import zipfile

ROOT = Path(__file__).resolve().parents[1]
ROOT_ALLOWLIST = ('index.html', 'style.css', 'game.js', 'navigation.js', 'music.js', 'support.js')
SRC_RE = re.compile(r'^src/[\w-]+\.js$')
ASSET_RE = re.compile(r'^assets/[\w./-]+\.(png|js|wav|mid)$')


def find_csc():
    windir = Path(os.environ.get('WINDIR', r'C:\Windows'))
    for rel in (
        Path('Microsoft.NET/Framework64/v4.0.30319/csc.exe'),
        Path('Microsoft.NET/Framework/v4.0.30319/csc.exe'),
    ):
        cand = windir / rel
        if cand.is_file():
            return cand
    raise FileNotFoundError('Could not locate .NET Framework 4 csc.exe')


def validate_assets():
    catalog = json.loads((ROOT / 'assets/audio/catalog.json').read_text(encoding='utf-8'))
    sounds = [item for item in catalog if item['kind'] == 'sound']
    for item in sounds:
        with wave.open(str(ROOT / 'assets/audio' / item['pcm'])) as audio:
            assert audio.getsampwidth() == 2 and audio.getnchannels() in (1, 2)
            assert audio.getnframes() > 0 and audio.getframerate() > 0
            assert abs(audio.getnframes() / audio.getframerate() - item['duration']) < 0.0001
    sprites = list((ROOT / 'assets/images').glob('*.png'))
    maps = list((ROOT / 'assets/maps').glob('*.png'))
    assert len(sprites) == 995, f'Expected 995 sprites, found {len(sprites)}'
    assert len(maps) == 9, f'Expected 9 maps, found {len(maps)}'
    return len(sounds)


def collect_runtime_files(include_local_bank=False):
    files = []
    for name in ROOT_ALLOWLIST:
        p = ROOT / name
        assert p.is_file(), f'Missing runtime file: {name}'
        files.append((name, p))
    for p in sorted((ROOT / 'src').rglob('*')):
        if not p.is_file():
            continue
        rel = p.relative_to(ROOT).as_posix()
        if SRC_RE.match(rel):
            files.append((rel, p))
    for p in sorted((ROOT / 'assets').rglob('*')):
        if not p.is_file():
            continue
        rel = p.relative_to(ROOT).as_posix()
        if rel == 'assets/audio/gm-bank.js' and not include_local_bank:
            continue
        if ASSET_RE.match(rel):
            files.append((rel, p))
    return files


def _point_in_triangle(px, py, a, b, c):
    v0x, v0y = c[0] - a[0], c[1] - a[1]
    v1x, v1y = b[0] - a[0], b[1] - a[1]
    v2x, v2y = px - a[0], py - a[1]
    dot00 = v0x * v0x + v0y * v0y
    dot01 = v0x * v1x + v0y * v1y
    dot02 = v0x * v2x + v0y * v2y
    dot11 = v1x * v1x + v1y * v1y
    dot12 = v1x * v2x + v1y * v2y
    denom = dot00 * dot11 - dot01 * dot01
    if abs(denom) < 1e-9:
        return False
    inv = 1.0 / denom
    u = (dot11 * dot02 - dot01 * dot12) * inv
    v = (dot00 * dot12 - dot01 * dot02) * inv
    return u >= 0.0 and v >= 0.0 and (u + v) <= 1.0


def _render_icon_dib(size):
    pixels = bytearray(size * size * 4)
    # Bottom-up BGRA scanlines as required by Win32 ICO DIB format
    for row in range(size):
        y = (size - 1 - row + 0.5) / size
        for col in range(size):
            x = (col + 0.5) / size
            edge = 0.06
            in_badge = edge <= x <= 1.0 - edge and edge <= y <= 1.0 - edge
            r, g, b, a = 0, 0, 0, 0
            if in_badge:
                border = (
                    x < edge + 0.07 or x > 1.0 - edge - 0.07
                    or y < edge + 0.07 or y > 1.0 - edge - 0.07
                )
                in_chevron = (
                    _point_in_triangle(x, y, (0.20, 0.72), (0.50, 0.20), (0.80, 0.72))
                    and not _point_in_triangle(x, y, (0.35, 0.74), (0.50, 0.44), (0.65, 0.74))
                )
                in_core = _point_in_triangle(x, y, (0.38, 0.78), (0.50, 0.56), (0.62, 0.78))
                a = 255
                if border:
                    r, g, b = 218, 174, 72
                elif in_chevron:
                    r, g, b = 235, 190, 82
                elif in_core:
                    r, g, b = 92, 196, 224
                else:
                    r, g, b = 24, 34, 46
            off = (row * size + col) * 4
            pixels[off:off + 4] = bytes((b, g, r, a))
    and_stride = ((size + 31) // 32) * 4
    and_mask = bytes(and_stride * size)
    header = struct.pack('<IiiHHIIiiII', 40, size, size * 2, 1, 32, 0, len(pixels) + len(and_mask), 0, 0, 0, 0)
    return header + pixels + and_mask


def build_programmatic_icon(icon_path):
    """Build a multi-size geometric emblem .ico using only Python stdlib (no Pillow)."""
    sizes = (16, 32, 48, 64)
    frames = [_render_icon_dib(sz) for sz in sizes]
    offset = 6 + 16 * len(sizes)
    header = struct.pack('<HHH', 0, 1, len(sizes))
    entries = []
    for sz, data in zip(sizes, frames):
        dim = 0 if sz >= 256 else sz
        entries.append(struct.pack('<BBBBHHII', dim, dim, 0, 0, 1, 32, len(data), offset))
        offset += len(data)
    icon_path.write_bytes(header + b''.join(entries) + b''.join(frames))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=Path, default=ROOT / 'dist' / 'TriumphWar2099.exe')
    parser.add_argument('--local-bank', action='store_true', help='Embed optional local assets/audio/gm-bank.js if present')
    args = parser.parse_args()

    if sys.platform != 'win32':
        raise SystemExit('tools/build-windows-exe.py requires Windows (.NET csc.exe).')

    sound_count = validate_assets()
    runtime_files = collect_runtime_files(include_local_bank=args.local_bank)
    output = args.output.resolve()
    output.parent.mkdir(parents=True, exist_ok=True)
    zip_path = output.parent / (output.stem + '._runtime.zip')
    icon_path = output.parent / (output.stem + '._icon.ico')
    csc = find_csc()
    ref_dir = csc.parent

    try:
        with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED, compresslevel=6) as zf:
            for rel, src in runtime_files:
                zf.write(src, rel)

        build_programmatic_icon(icon_path)

        cmd = [
            str(csc),
            '/nologo',
            '/target:winexe',
            '/optimize+',
            '/platform:anycpu',
            f'/out:{output}',
            f'/win32icon:{icon_path}',
            f'/r:{ref_dir / "System.IO.Compression.dll"}',
            f'/r:{ref_dir / "System.IO.Compression.FileSystem.dll"}',
            '/r:System.Windows.Forms.dll',
            '/r:System.Drawing.dll',
            f'/resource:{zip_path},TriumphRuntime.zip',
            str(ROOT / 'tools' / 'windows-launcher.cs'),
        ]
        subprocess.run(cmd, check=True)
    finally:
        for tmp in (zip_path, icon_path):
            if tmp.exists():
                tmp.unlink()

    sha256 = hashlib.sha256(output.read_bytes()).hexdigest()
    print(
        f'Validated {sound_count} WAVs, 995 sprites, 9 maps and {len(runtime_files)} embedded runtime files. '
        f'Built {output} ({output.stat().st_size:,} bytes, sha256={sha256}).'
    )


if __name__ == '__main__':
    main()

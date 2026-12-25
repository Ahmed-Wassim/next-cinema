"""Generate Lumiere app icons (PNG, stdlib only): gold 'L' mark on midnight."""
import math
import os
import struct
import zlib

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "icons")
BG = (8, 8, 12, 255)
GOLD = (232, 180, 74, 255)


def rounded_rect_mask(size, radius):
    mask = [[0.0] * size for _ in range(size)]
    c = radius
    for y in range(size):
        for x in range(size):
            dx = min(x, size - 1 - x)
            dy = min(y, size - 1 - y)
            if dx >= radius or dy >= radius:
                a = 1.0
            else:
                cx = radius - 1 - dx if x < radius else dx
                # distance from corner arc center
                ox = radius - 1 - x if x < radius else x - (size - radius)
                oy = radius - 1 - y if y < radius else y - (size - radius)
                d = math.hypot(ox, oy)
                a = max(0.0, min(1.0, radius - d + 0.5))
            mask[y][x] = a
    return mask


def draw(size, scale_mark=1.0, radius_ratio=0.22, border=False):
    px = [[BG for _ in range(size)] for _ in range(size)]
    mask = rounded_rect_mask(size, int(size * radius_ratio))
    # L mark geometry (fractions of size), centered
    bar_w = 0.11 * scale_mark
    top, bottom = 0.30, 0.72
    left = 0.5 - 0.13 * scale_mark
    foot_right = 0.5 + 0.16 * scale_mark
    foot_top = bottom - bar_w

    def inside_l(nx, ny):
        in_stem = left <= nx <= left + bar_w and top <= ny <= bottom
        in_foot = left <= nx <= foot_right and foot_top <= ny <= bottom
        return in_stem or in_foot

    for y in range(size):
        for x in range(size):
            a = mask[y][x]
            if a <= 0:
                px[y][x] = (0, 0, 0, 0)
                continue
            if inside_l(x / size, y / size):
                px[y][x] = GOLD
            elif border:
                # thin gold inner ring: near-edge band
                edge = min(x, y, size - 1 - x, size - 1 - y) / size
                if 0.035 <= edge <= 0.055:
                    px[y][x] = (232, 180, 74, 255)
    return px, mask


def write_png(path, px):
    size = len(px)
    raw = b"".join(
        b"\x00" + b"".join(struct.pack("BBBB", *p) for p in row) for row in px
    )
    def chunk(tag, data):
        c = struct.pack(">I", len(data)) + tag + data
        return c + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)
    ihdr = struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0)
    png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", zlib.compress(raw, 9)) + chunk(b"IEND", b"")
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "wb") as f:
        f.write(png)
    print("wrote", path, len(png), "bytes")


base = os.path.abspath(OUT)
px, _ = draw(512)
write_png(os.path.join(base, "icon-512.png"), px)
px, _ = draw(192)
write_png(os.path.join(base, "icon-192.png"), px)
px, _ = draw(180)
write_png(os.path.join(base, "apple-touch-icon.png"), px)
px, _ = draw(512, scale_mark=0.8)
write_png(os.path.join(base, "icon-512-maskable.png"), px)

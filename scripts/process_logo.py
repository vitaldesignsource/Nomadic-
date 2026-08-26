#!/usr/bin/env python3
"""
Brand-asset pipeline for the Nomadic Operator badge logo.

Takes the raw logo render (white background, baked transparency
checkerboard, or existing alpha) and produces web-ready assets with a
true transparent background:

    assets/img/logo-badge.png      1024px  hero / styleguide
    assets/img/logo-badge-sm.png    256px  nav / footer
    favicon.png                     256px  browser tab icon

Usage:
    python3 scripts/process_logo.py path/to/raw-logo.png

Requires Pillow:  pip install Pillow
"""
import sys
from pathlib import Path

from PIL import Image, ImageFilter

REPO = Path(__file__).resolve().parent.parent


def light_background_mask(img: Image.Image) -> Image.Image:
    """Alpha mask that clears light pixels (white OR gray checkerboard)
    connected to the border, leaving the badge untouched."""
    rgb = img.convert("RGB")
    w, h = rgb.size
    px = rgb.load()

    # Background = bright and unsaturated (white squares ~255, gray ~200).
    def is_light(x, y):
        r, g, b = px[x, y]
        return min(r, g, b) > 165 and (max(r, g, b) - min(r, g, b)) < 28

    # Flood fill from every border pixel across light pixels only, so
    # light *interior* details (silver text, glints) are never touched.
    seen = bytearray(w * h)
    stack = []
    for x in range(w):
        for y in (0, h - 1):
            if is_light(x, y):
                stack.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            if is_light(x, y):
                stack.append((x, y))

    while stack:
        x, y = stack.pop()
        i = y * w + x
        if seen[i]:
            continue
        seen[i] = 1
        if x > 0 and is_light(x - 1, y):
            stack.append((x - 1, y))
        if x < w - 1 and is_light(x + 1, y):
            stack.append((x + 1, y))
        if y > 0 and is_light(x, y - 1):
            stack.append((x, y - 1))
        if y < h - 1 and is_light(x, y + 1):
            stack.append((x, y + 1))

    mask = Image.frombytes("L", (w, h), bytes(255 - s * 255 for s in seen))
    # Feather one step so the rim edge stays smooth, then pull the halo in.
    return mask.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.1))


def process(src: Path) -> Image.Image:
    img = Image.open(src).convert("RGBA")

    corners = [img.getpixel(p)[3] for p in
               [(0, 0), (img.width - 1, 0), (0, img.height - 1),
                (img.width - 1, img.height - 1)]]
    if max(corners) == 0:
        print("source already has a transparent background — keeping it")
    else:
        img.putalpha(light_background_mask(img))
        print("background cleared via border flood fill")

    # Trim to the badge with a small safety margin.
    bbox = img.getchannel("A").getbbox()
    if bbox:
        pad = round(0.01 * max(img.size))
        img = img.crop((max(bbox[0] - pad, 0), max(bbox[1] - pad, 0),
                        min(bbox[2] + pad, img.width), min(bbox[3] + pad, img.height)))
    return img


def export(img: Image.Image, size: int, dest: Path) -> None:
    out = img.resize((size, round(size * img.height / img.width)), Image.LANCZOS)
    dest.parent.mkdir(parents=True, exist_ok=True)
    out.save(dest, "PNG", optimize=True)
    print(f"  {dest.relative_to(REPO)}  {size}px  {dest.stat().st_size // 1024} KB")


def main() -> None:
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    badge = process(Path(sys.argv[1]))
    export(badge, 1024, REPO / "assets/img/logo-badge.png")
    export(badge, 256, REPO / "assets/img/logo-badge-sm.png")
    export(badge, 256, REPO / "favicon.png")


if __name__ == "__main__":
    main()

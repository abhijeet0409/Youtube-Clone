"""Regenerate Cliproom's original silent WebM demos and poster images."""
import math
from pathlib import Path
import subprocess

from PIL import Image, ImageDraw, ImageFont

W, H, FPS, FRAMES = 480, 270, 20, 100
OUT = Path(__file__).resolve().parents[1] / "public" / "media"
CLIPS = [
    ("afterglow", "AFTERGLOW", "01 / MOTION", "#1e2038", "#ff956f", "#d85869"),
    ("grid-study", "GRID STUDY", "02 / DESIGN", "#24231c", "#f4da76", "#777e52"),
    ("green-hour", "GREEN HOUR", "03 / NATURE", "#102f28", "#a9e2a1", "#48836e"),
    ("blueprint", "BLUEPRINT", "04 / CODE", "#172842", "#8fd5fa", "#477ec0"),
    ("soft-edges", "SOFT EDGES", "05 / DESIGN", "#262439", "#e0b4ed", "#8b67a8"),
    ("signal", "SIGNAL", "06 / MOTION", "#222934", "#a8e9dd", "#47757c"),
]


def frame(index, title, label, bg, accent, mid, t):
    image = Image.new("RGB", (W, H), bg)
    draw = ImageDraw.Draw(image)
    draw.rounded_rectangle((15, 15, 464, 254), radius=15, outline=mid, width=1)
    for x in range(38, W - 18, 26):
        for y in range(39, H - 24, 26):
            draw.point((x, y), fill=mid)
    cx = int(344 + math.sin(t) * 24)
    cy = int(130 + math.cos(t) * 18)
    if index % 3 == 0:
        for i in range(5, 0, -1):
            radius = 16 + i * 15
            draw.ellipse((cx-radius, cy-radius, cx+radius, cy+radius), outline=mid if i % 2 else accent, width=3)
        draw.ellipse((cx-22, cy-22, cx+22, cy+22), fill=accent)
    elif index % 3 == 1:
        for i in range(6):
            x = cx - 86 + i * 21
            y = cy - 65 + int(24 * math.sin(t + i))
            draw.rounded_rectangle((x, y, x+52, y+105), radius=11, fill=mid if i % 2 else None, outline=accent, width=2)
    else:
        for i in range(5):
            y = cy + 23 * (i-2)
            off = int(27 * math.sin(t + .4 * i))
            draw.rounded_rectangle((cx-75+off, y-11, cx+75+off, y+11), radius=12, fill=accent if i % 2 else mid)
    draw.text((27, 79), label, font=ImageFont.load_default(size=13), fill=accent)
    draw.text((27, 107), title, font=ImageFont.load_default(size=28), fill="#f6f3ed")
    draw.text((27, 211), "CLIPROOM  /  ORIGINAL DEMO", font=ImageFont.load_default(size=12), fill=accent)
    return image


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    for index, (slug, *spec) in enumerate(CLIPS):
        frame(index, *spec, .35).save(OUT / (slug + ".jpg"), quality=88, optimize=True)
        command = ["ffmpeg", "-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24",
                   "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-an", "-c:v", "libvpx-vp9",
                   "-pix_fmt", "yuv420p", "-b:v", "0", "-crf", "37", "-threads", "2",
                   str(OUT / (slug + ".webm"))]
        with subprocess.Popen(command, stdin=subprocess.PIPE) as encoder:
            assert encoder.stdin is not None
            for n in range(FRAMES):
                encoder.stdin.write(frame(index, *spec, .35 + 2 * math.pi * n / FRAMES).tobytes())
            encoder.stdin.close()
            if encoder.wait():
                raise RuntimeError(f"FFmpeg failed for {slug}")

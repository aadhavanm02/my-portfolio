"""Slow scroll-through loops of the Social Feed brand prototypes.

Input per brand (exported from the Prototype page of each brand's Figma file):
  {b}-col.png  the Social Feed column, one 375x813 post after another
  {b}-t0.png   the first post without the app bars
  {b}-top.png / {b}-bot.png  the status bar with tabs, and the bottom bar
The bars stay fixed while the posts swipe up, and the last post swipes back to the first so it loops.
Usage: python3 scripts/brand-feed-scroll.py SRC_DIR OUT_DIR
"""
import subprocess
import sys

from PIL import Image

SRC, OUT = sys.argv[1], sys.argv[2]
W, H, TILE = 374, 812, 813
FPS, HOLD, SWIPE = 30, 2.6, 1.4


def ease(x):
    return 4 * x ** 3 if x < 0.5 else 1 - (-2 * x + 2) ** 3 / 2


for b in ["bigboom", "throwback", "onebone", "zerofoxtrot"]:
    col = Image.open(f"{SRC}/{b}-col.png").convert("RGB")
    n = col.height // TILE
    tiles = [Image.open(f"{SRC}/{b}-t0.png").convert("RGB")] + [col.crop((0, i * TILE, 375, (i + 1) * TILE)) for i in range(1, n)]
    strip = Image.new("RGB", (375, TILE * (n + 1)))
    for i, t in enumerate(tiles + tiles[:1]):
        strip.paste(t, (0, i * TILE))
    top = Image.open(f"{SRC}/{b}-top.png").convert("RGBA")
    bot = Image.open(f"{SRC}/{b}-bot.png").convert("RGBA")
    out = f"{OUT}/{b}-feed.mp4"
    p = subprocess.Popen(
        ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
         "-c:v", "libx264", "-crf", "25", "-preset", "slow", "-pix_fmt", "yuv420p", "-movflags", "+faststart", out],
        stdin=subprocess.PIPE,
    )
    per = int((HOLD + SWIPE) * FPS)
    for i in range(n):
        for f in range(per):
            t = f / FPS
            y = i * TILE + (ease((t - HOLD) / SWIPE) * TILE if t > HOLD else 0)
            fr = strip.crop((0, int(round(y)), 375, int(round(y)) + TILE)).convert("RGBA")
            fr.alpha_composite(top, (0, 0))
            fr.alpha_composite(bot, (0, TILE - bot.height + 1))
            p.stdin.write(fr.convert("RGB").crop((0, 0, W, H)).tobytes())
    p.stdin.close()
    p.wait()
    print(b, n, "posts")

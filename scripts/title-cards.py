# Redraws the opening and closing title cards of a finished walkthrough video on a plain gradient,
# with no screenshot behind them. The narrator's caption is drawn again on top, and the sound is kept.
# Usage: python3 scripts/title-cards.py scripts/dialogue/cart-abandonment.json IN.mp4 OUT.mp4 [--preview 2,86]
# The cards to redraw are in the JSON under "cards": each has a title, a subtitle, a time range,
# and how it meets the scene next to it ("out": fades into the next scene, "in": fades in from the last).
import importlib.util, json, math, os, subprocess, sys
from PIL import Image, ImageChops, ImageDraw, ImageFont, ImageStat

CFG, SRC, OUT = sys.argv[1:4]
preview = [float(x) for x in sys.argv[sys.argv.index("--preview") + 1].split(",")] if "--preview" in sys.argv else []
W, H, FPS = 1920, 1080, 30
cards = json.load(open(CFG))["cards"]

# The caption drawing from the dialogue overlay, so the narrator's line looks the same as before.
here = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("ov", os.path.join(here, "dialogue-overlay.py"))
argv = sys.argv
sys.argv = ["x", CFG, SRC, "/dev/null"]
ov = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ov)
sys.argv = argv


def font(size, weight):
    f = ImageFont.truetype("/System/Library/Fonts/SFNS.ttf", size)
    f.set_variation_by_name(weight)
    return f


F_TITLE, F_SUB = font(88, "Bold"), font(34, "Regular")


def gradient():
    # Dark, with a warm glow from the top left, the same look as ModernCart's opening card.
    base, glow = (13, 15, 17), (46, 26, 20)
    im = Image.new("RGB", (W // 4, H // 4))
    px = im.load()
    for y in range(H // 4):
        for x in range(W // 4):
            d = math.hypot(x * 4 - 120, (y * 4 - 60) * 1.25) / 1350
            k = max(0.0, 1 - d) ** 1.4
            px[x, y] = tuple(round(base[i] + (glow[i] - base[i]) * k) for i in range(3))
    return im.resize((W, H), Image.BICUBIC)


def dither(im, amount=3):
    # A fine grain over the gradient, so the dark shades don't show as rings.
    noise = Image.effect_noise(im.size, 64).point(lambda v: max(0, min(255, 128 + (v - 128) * amount // 64)))
    return Image.merge("RGB", [ImageChops.add(ch, noise, 1, -128) for ch in im.split()])


BG = dither(gradient())
_card = {}


def card(c):
    key = c["title"]
    if key not in _card:
        im = BG.copy()
        d = ImageDraw.Draw(im)
        for text, f, y, col in ((c["title"], F_TITLE, c.get("y", 480), (245, 244, 242)), (c["sub"], F_SUB, c.get("y", 480) + 92, (150, 150, 156))):
            bb = d.textbbox((0, 0), text, font=f)
            d.text(((W - (bb[2] - bb[0])) / 2 - bb[0], y - (bb[1] + bb[3]) / 2), text, font=f, fill=col)
        _card[key] = im
    return _card[key]


def with_caption(im, t):
    im = im.convert("RGBA")
    ln = ov.line_at(t)
    if ln:
        a = ov.box_alpha(t, ln)
        if a > 0:
            cap = ln["img"]
            if a < 1:
                cap = cap.copy()
                cap.putalpha(cap.getchannel("A").point(lambda v: int(v * a)))
            im.alpha_composite(cap, (int((W - cap.size[0]) / 2), ov.BOTTOM - cap.size[1]))
    return im.convert("RGB")


def ease(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)


def grab(t):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(t), "-i", SRC, "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
    return Image.frombytes("RGB", (W, H), raw)


def diff(a, b):
    return sum(ImageStat.Stat(ImageChops.difference(a.crop((0, 0, W, 380)), b.crop((0, 0, W, 380)))).mean) / 3


# For a card that fades out into a scene: the old card's last still frame and the scene's first frame,
# to measure how far along the crossfade each frame is.
_ref = {}
for i, c in enumerate(cards):
    if c["kind"] == "out":
        _ref[i] = (grab(c["end"] - 0.05), grab(c["end"] + c["fade"] + 0.1))


def process(frame, t):
    for i, c in enumerate(cards):
        if c["kind"] == "out":
            if t < c["end"]:
                # The opening title fades in over the plain gradient, as it did before.
                k = ease((t - 0.2) / 0.7)
                return with_caption(card(c) if k >= 1 else Image.blend(BG, card(c), k), t)
            if t < c["end"] + c["fade"] + 0.05:
                old, nxt = _ref[i]
                k = max(0.0, min(1.0, diff(frame, nxt) / max(1.0, diff(old, nxt))))  # how much card is left
                new = with_caption(card(c), c["end"] - 0.05)
                return ImageChops.add(ImageChops.subtract(frame, Image.eval(ImageChops.subtract(old, new), lambda v: int(v * k))),
                                      Image.eval(ImageChops.subtract(new, old), lambda v: int(v * k)))
        else:
            if t >= c["start"]:
                k = ease((t - c["start"]) / c["fade"])
                new = with_caption(card(c), t)
                return new if k >= 1 else Image.blend(frame, new, k)
    return frame


if __name__ == "__main__":
    if preview:
        for t in preview:
            process(grab(t), t).save(f"{OUT}-{t:05.1f}.jpg", quality=85)
        sys.exit()
    dec = subprocess.Popen(["ffmpeg", "-v", "error", "-i", SRC, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
    enc = subprocess.Popen(
        ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
         "-i", SRC, "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-preset", "slow", "-crf", "20", "-pix_fmt", "yuv420p",
         "-c:a", "copy", "-movflags", "+faststart", OUT],
        stdin=subprocess.PIPE,
    )
    n = 0
    while True:
        raw = dec.stdout.read(W * H * 3)
        if len(raw) < W * H * 3:
            break
        enc.stdin.write(process(Image.frombytes("RGB", (W, H), raw), n / FPS).tobytes())
        n += 1
    enc.stdin.close()
    enc.wait()
    print("frames", n)

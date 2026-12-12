# Redraws a walkthrough video's captions as character dialogue: a round profile picture, the
# speaker's name and the line they say, in a dark box that covers the old caption. It can also
# rename the side tag in the top left and the name in the opening title.
# Usage: python3 scripts/dialogue-overlay.py SCRIPT.json IN.mp4 OUT.mp4 [--preview 5,20,40]
import json, math, subprocess, sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont, ImageStat

cfg = json.load(open(sys.argv[1]))
SRC, OUT = sys.argv[2], sys.argv[3]
preview = []
if "--preview" in sys.argv:
    preview = [float(x) for x in sys.argv[sys.argv.index("--preview") + 1].split(",")]
W, H, FPS = 1920, 1080, 30
AV_DIR = cfg["avatars"]


def font(size, weight):
    f = ImageFont.truetype("/System/Library/Fonts/SFNS.ttf", size)
    f.set_variation_by_name(weight)
    return f


F_TEXT = font(36, "Medium")
F_NAME = font(22, "Semibold")
F_OLD = font(36, "Medium")
F_TAG = font(26, "Semibold")
ORANGE = (255, 122, 69)
BOX = (18, 17, 19)


def wrap(text, f, width):
    words, lines, cur = text.split(), [], ""
    for w in words:
        test = (cur + " " + w).strip()
        if f.getlength(test) <= width or not cur:
            cur = test
        else:
            lines.append(cur)
            cur = w
    lines.append(cur)
    return lines


avatars = {}


def avatar(name, size):
    key = (name, size)
    if key not in avatars:
        im = Image.open(f"{AV_DIR}/{name}.webp").convert("RGB").resize((size * 2, size * 2), Image.LANCZOS)
        mask = Image.new("L", (size * 2, size * 2), 0)
        ImageDraw.Draw(mask).ellipse((0, 0, size * 2 - 1, size * 2 - 1), fill=255)
        ring = Image.new("RGBA", (size * 2 + 12, size * 2 + 12), (0, 0, 0, 0))
        ImageDraw.Draw(ring).ellipse((0, 0, size * 2 + 11, size * 2 + 11), fill=(240, 232, 222, 255))
        ring.paste(im, (6, 6), mask)
        avatars[key] = ring.resize((size + 6, size + 6), Image.LANCZOS)
    return avatars[key]


# Pre-build each line's box as an RGBA image.
lines = []
for item in cfg["lines"]:
    start, end, who, text = item[:4]
    lines.append({"start": start, "end": end, "who": who, "text": text, "old": item[4] if len(item) > 4 else ""})

for i, ln in enumerate(lines):
    old = ln["old"]
    old_w = max([F_OLD.getlength(l) for l in wrap(old, F_OLD, 1480)] + [0]) + 150 if old else 0
    who = ln["who"]
    text_lines = wrap(ln["text"], F_TEXT, 1180 if who else 1400)
    text_w = max(F_TEXT.getlength(l) for l in text_lines)
    av = 84 if who else 0
    pad = 22
    inner_w = text_w + (av + 22 if who else 0)
    box_w = int(max(inner_w + pad * 2 + 8, old_w, 560))
    name_h = 30 if who else 0
    text_h = 44 * len(text_lines)
    box_h = int(max(av + pad * 2, name_h + text_h + pad * 2 - 4, 112))
    im = Image.new("RGBA", (box_w, box_h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, box_w - 1, box_h - 1), radius=26, fill=BOX + (250,))
    x0 = (box_w - inner_w) / 2
    if who:
        a = avatar(who, av)
        im.alpha_composite(a, (int(x0) - 3, int((box_h - a.size[1]) / 2)))
        tx = x0 + av + 22
        ty = (box_h - name_h - text_h) / 2
        d.text((tx, ty), cfg["names"][who].upper(), font=F_NAME, fill=ORANGE)
        ty += name_h
        for l in text_lines:
            d.text((tx, ty), l, font=F_TEXT, fill=(255, 255, 255))
            ty += 44
    else:
        ty = (box_h - text_h) / 2
        for l in text_lines:
            d.text(((box_w - F_TEXT.getlength(l)) / 2, ty), l, font=F_TEXT, fill=(255, 255, 255))
            ty += 44
    ln["img"] = im

BOTTOM = 1074


def line_at(t):
    best = None
    for ln in lines:
        if ln["start"] - 0.45 <= t <= ln["end"] + 0.55:
            if best is None or ln["start"] > best["start"]:
                best = ln
    return best


def box_alpha(t, ln):
    a = min(1.0, (t - (ln["start"] - 0.45)) / 0.2, ((ln["end"] + 0.55) - t) / 0.2)
    # Hold through short gaps so back-to-back lines don't flicker.
    for other in lines:
        if other is not ln and 0 < other["start"] - ln["end"] < 0.9 and t > ln["end"]:
            a = 1.0
    return max(0.0, min(1.0, a))


# ---------- side tag ----------
tag_cfg = cfg.get("tag")
tag_img = None
if tag_cfg:
    label = tag_cfg["text"]
    w = int(F_TAG.getlength(label)) + 86
    tag_img = Image.new("RGBA", (w, 50), (0, 0, 0, 0))
    d = ImageDraw.Draw(tag_img)
    d.rounded_rectangle((0, 0, w - 1, 49), radius=25, fill=(18, 16, 15, 255), outline=(60, 54, 50, 255), width=1)
    d.ellipse((20, 19, 32, 31), fill=(240, 98, 52))
    d.text((44, 10), label, font=F_TAG, fill=(255, 255, 255))


def tag_alpha(t):
    # The tag fades in and out with the scene changes at each end of its range.
    for start, end in tag_cfg["ranges"]:
        if start <= t <= end:
            return max(0.0, min(1.0, (t - start) / 0.3, (end - t) / 0.3))
    return 0.0


# ---------- opening title ----------
title_cfg = cfg.get("title")


_title = {}


def title_parts():
    # The old title's letters as a mask, fitted to where they sit in the video, and the new title.
    if not _title:
        tc = title_cfg
        x0, y0, x1, y1 = tc["oldbox"]
        size = 60
        while True:
            f = font(size, "Bold")
            bb = f.getbbox(tc["old"])
            if bb[2] - bb[0] >= x1 - x0 or size > 140:
                break
            size += 0.5
        mask = Image.new("L", (W, H), 0)
        ImageDraw.Draw(mask).text((x0 - bb[0], y0 - bb[1]), tc["old"], font=f, fill=255)
        mask = mask.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(2))
        nb = f.getbbox(tc["text"])
        _title.update(mask=mask, font=f, pos=((W - (nb[2] - nb[0])) / 2 - nb[0], y0 - bb[1]))
    return _title


def grab(t):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(t), "-i", SRC, "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
    return Image.frombytes("RGB", (W, H), raw)


def mean_diff(a, b, box):
    return sum(ImageStat.Stat(ImageChops.difference(a.crop(box), b.crop(box))).mean) / 3


def scale(img, k):
    return Image.eval(img, lambda v: int(v * k))


_intro = {}


def intro_parts():
    # The opening title card, rebuilt: the clean first frame, the old card's subtitle, and the new title.
    if not _intro:
        tc = title_cfg
        clean, static, final = grab(tc["clean"]), grab(tc["static"]), grab(tc["end"] + 0.1)
        x0, y0, x1, y1 = tc["oldbox"]
        card = static.copy()
        card.paste(clean.crop((x0 - 60, y0 - 20, x1 + 60, y1 + 24)), (x0 - 60, y0 - 20))
        card.paste(clean.crop((0, 860, W, H)), (0, 860))
        card = card.convert("RGBA")
        parts = title_parts()
        txt = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        ImageDraw.Draw(txt).text(parts["pos"], tc["text"], font=parts["font"], fill=(245, 244, 242, 255))
        card.alpha_composite(txt)
        card = card.convert("RGB")
        tb = (x0, y0, x1, y1)
        _intro.update(
            clean=clean, static=static, card=card, tb=tb,
            full=max(1.0, mean_diff(static, clean, tb)),
            kden=max(1.0, mean_diff(final, static, (0, 0, W, 380))),
            pos=ImageChops.subtract(card, static), neg=ImageChops.subtract(static, card),
        )
    return _intro


def fix_title(frame, t):
    tc = title_cfg
    if t > tc["end"]:
        return frame
    p = intro_parts()
    if t < tc["static"]:
        a = max(0.0, min(1.0, mean_diff(frame, p["clean"], p["tb"]) / p["full"]))
        return Image.blend(p["clean"], p["card"], a)
    # Crossfade into the first scene: take the old card out and put the new one in, in step.
    k = max(0.0, min(1.0, mean_diff(frame, p["static"], (0, 0, W, 380)) / p["kden"]))
    out = ImageChops.add(frame, scale(p["pos"], 1 - k))
    return ImageChops.subtract(out, scale(p["neg"], 1 - k))


def process(frame, t):
    if title_cfg:
        frame = fix_title(frame, t)
    frame = frame.convert("RGBA")
    if tag_img is not None:
        a = tag_alpha(t)
        if a > 0.01:
            layer = tag_img.copy()
            layer.putalpha(layer.getchannel("A").point(lambda v: int(v * a)))
            frame.alpha_composite(layer, (58, 39))
    ln = line_at(t)
    if ln:
        a = box_alpha(t, ln)
        if a > 0:
            im = ln["img"]
            if a < 1:
                im = im.copy()
                im.putalpha(im.getchannel("A").point(lambda v: int(v * a)))
            frame.alpha_composite(im, (int((W - im.size[0]) / 2), BOTTOM - im.size[1]))
    return frame.convert("RGB")


if preview:
    for t in preview:
        raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(t), "-i", SRC, "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
        process(Image.frombytes("RGB", (W, H), raw), t).save(f"{OUT}-{t:05.1f}.jpg", quality=85)
    sys.exit()

dec = subprocess.Popen(["ffmpeg", "-v", "error", "-i", SRC, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
enc = subprocess.Popen(
    ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
     "-c:v", "libx264", "-preset", "slow", "-crf", "20", "-pix_fmt", "yuv420p", "-movflags", "+faststart", OUT],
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

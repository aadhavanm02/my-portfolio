# Redraws a walkthrough video's captions as character dialogue: a round profile picture, the
# speaker's name and the line they say, in a dark box that covers the old caption. It can also
# rename the side tag in the top left and the name in the opening title.
# Usage: python3 scripts/dialogue-overlay.py SCRIPT.json IN.mp4 OUT.mp4 [--preview 5,20,40]
import json, math, subprocess, sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont, ImageMath, ImageStat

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


# Pre-build each line's box as an RGBA image, with the same padding on every side.
PAD = 22
AV = 84
GAP = 20
lines = []
for item in cfg["lines"]:
    start, end, who, text = item[:4]
    lines.append({"start": start, "end": end, "who": who, "text": text, "old": item[4] if len(item) > 4 else ""})

for ln in lines:
    who = ln["who"]
    text_lines = wrap(ln["text"], F_TEXT, 1120 if who else 1300)
    text_w = max(F_TEXT.getlength(l) for l in text_lines)
    # Ink heights, so the block is centred on what the eye sees rather than on the line boxes.
    name_h = 26 if who else 0
    text_h = 44 * (len(text_lines) - 1) + 28
    block_h = name_h + (8 if who else 0) + text_h
    av = AV + 6 if who else 0
    content_w = (av + GAP if who else 0) + text_w
    box_w = int(round(content_w + PAD * 2 + (6 if who else 4)))
    box_h = int(round(max(av, block_h) + PAD * 2))
    im = Image.new("RGBA", (box_w, box_h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, box_w - 1, box_h - 1), radius=min(28, box_h // 2), fill=BOX + (245,))
    if who:
        im.alpha_composite(avatar(who, AV), (PAD, (box_h - av) // 2))
        tx = PAD + av + GAP
        ty = (box_h - block_h) / 2
        d.text((tx, ty), cfg["names"][who].upper(), font=F_NAME, fill=ORANGE, anchor="lt")
        ty += name_h + 8
        for l in text_lines:
            d.text((tx, ty + 28), l, font=F_TEXT, fill=(255, 255, 255), anchor="ls")
            ty += 44
    else:
        ty = (box_h - text_h) / 2
        for l in text_lines:
            d.text((box_w / 2, ty + 28), l, font=F_TEXT, fill=(255, 255, 255), anchor="ms")
            ty += 44
    ln["img"] = im

BOTTOM = 1016


# ---------- removing the old burned-in captions ----------
# The old caption is a dark pill (about 80% opaque) with white text, centred, ending at y 1035.
# Behind the pill the picture can be recovered by undoing the blend; under the letters it is
# filled in from the pixels around them.
PILL_C = (9.0, 10.2, 12.6)
PILL_A = 0.806
PILL_BOTTOM = 1035
OLD_WRAP = 1300
_grabs = {}


def grab_gray(t):
    if t not in _grabs:
        raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{t:.3f}", "-i", SRC, "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", "gray", "-"], capture_output=True).stdout
        _grabs[t] = Image.frombytes("L", (W, H), raw)
    return _grabs[t]


def pill_for(ln):
    if "pill" in ln:
        return ln["pill"]
    # The old line break isn't known, so try each possible one and keep the one whose letters match the video.
    frames = [grab_gray(round(ln["start"] + (ln["end"] - ln["start"]) * k, 3)) for k in (0.3, 0.5, 0.7)]
    options = {}
    for wpx in range(900, 1560, 10):
        ls = wrap(ln["old"], F_OLD, wpx)
        if len(ls) <= 2:
            options[tuple(ls)] = 1
    best, old_lines = -1, None
    for ls in options:
        m = Image.new("L", (W, H), 0)
        md = ImageDraw.Draw(m)
        b0 = 1008 - 50 * (len(ls) - 1)
        for i, l in enumerate(ls):
            md.text((960, b0 + 50 * i), l, font=F_OLD, fill=255, anchor="ms")
        m = m.point(lambda v: 255 if v > 160 else 0)
        sc = sum(ImageStat.Stat(fr, m).mean[0] for fr in frames)
        if sc > best:
            best, old_lines = sc, list(ls)
    widest = max(F_OLD.getlength(l) for l in old_lines)
    hw = int(widest / 2 + 34)
    top = PILL_BOTTOM - 81 - 50 * (len(old_lines) - 1)
    box = (960 - hw, top, 960 + hw, PILL_BOTTOM)
    m = 16
    wb = (box[0] - m, box[1] - m, box[2] + m, min(H, box[3] + m))
    ww, wh = wb[2] - wb[0], wb[3] - wb[1]
    shape = Image.new("L", (ww, wh), 0)
    ImageDraw.Draw(shape).rounded_rectangle((m, m, m + box[2] - box[0], m + box[3] - box[1]), radius=22, fill=255)
    glyphs = Image.new("L", (ww, wh), 0)
    gd = ImageDraw.Draw(glyphs)
    base = 1008 - 50 * (len(old_lines) - 1)
    for i, l in enumerate(old_lines):
        gd.text((960 - wb[0], base + 50 * i - wb[1]), l, font=F_OLD, fill=255, anchor="ms")
    core = glyphs.point(lambda v: 255 if v > 128 else 0)
    # Measure the letters from the video itself too, in case they sit a pixel or two off.
    seen = Image.new("L", (ww, wh), 0)
    for fr in frames:
        g = fr.crop(wb)
        seen = ImageChops.lighter(seen, g.point(lambda v: 255 if v > 90 else 0))
    seen = ImageChops.multiply(seen, shape.filter(ImageFilter.MinFilter(9)))
    text = ImageChops.lighter(glyphs.point(lambda v: 255 if v > 0 else 0), seen).filter(ImageFilter.MaxFilter(3))
    ring = ImageChops.subtract(shape.filter(ImageFilter.MaxFilter(15)), shape.filter(ImageFilter.MinFilter(9)))
    holes = ImageChops.lighter(ImageChops.multiply(text, shape), ring)
    ln["pill"] = {"box": box, "wb": wb, "shape": shape, "text": text, "core": core, "holes": holes,
                  "cols": list(range(box[0] + 26, box[2] - 26, 3))}
    return ln["pill"]


def pill_alpha(frame_l, p):
    # How strongly the old pill shows in this frame: compare just inside its bottom edge with just below it.
    vals = []
    for x in p["cols"]:
        out = (frame_l.getpixel((x, PILL_BOTTOM + 4)) + frame_l.getpixel((x, PILL_BOTTOM + 6))) / 2
        if out > 90:
            inn = (frame_l.getpixel((x, PILL_BOTTOM - 4)) + frame_l.getpixel((x, PILL_BOTTOM - 6))) / 2
            vals.append((out - inn) / (PILL_A * (out - 12)))
    if len(vals) >= 25:
        vals.sort()
        return max(0.0, min(1.0, vals[len(vals) // 2]))
    # Mostly dark behind the pill: read the brightness of the letters instead.
    g = frame_l.crop(p["wb"])
    st = ImageStat.Stat(g, p["core"])
    if not st.count[0]:
        return 0.0
    return max(0.0, min(1.0, (st.mean[0] - 14) / 225))


def lut(a):
    k = PILL_A * a
    return sum(([max(0, min(255, int(round((v - k * c) / (1 - k))))) for v in range(256)] for c in PILL_C), [])


def remove_pill(frame, p, a):
    wb = p["wb"]
    crop = frame.crop(wb)
    rec = crop.point(lut(a))
    # Undoing the blend multiplies colour noise about five times; keep the brightness, soften the tint.
    y, cb, cr = rec.convert("YCbCr").split()
    soften = [128 + (v - 128) * 0.55 for v in range(256)]
    rec = Image.merge("YCbCr", (y, cb.point(soften), cr.point(soften))).convert("RGB")
    rec = Image.composite(rec, crop, p["shape"])
    # Where the pill sat over dark background, un-blending only shows noise, so fill it from around instead.
    dark = crop.convert("L").filter(ImageFilter.GaussianBlur(8)).point(lambda v: 255 if v < 24 else 0)
    holes_now = ImageChops.lighter(p["holes"], ImageChops.multiply(dark.filter(ImageFilter.MaxFilter(5)), p["shape"]))
    # Letters in this very frame: anything brighter than the picture under the pill could ever be.
    k = PILL_A * a
    thr = k * 10 + (1 - k) * 255 + 12
    over = crop.convert("L").point(lambda v: 255 if v > thr else 0)
    over = ImageChops.multiply(over.filter(ImageFilter.MaxFilter(3)), p["shape"])
    holes_now = ImageChops.lighter(holes_now, over)
    known = ImageChops.invert(holes_now)
    holes = Image.composite(Image.new("RGB", crop.size), rec, ImageChops.invert(known))
    fill = fill_ok = None
    for r in ((1, 5), (2, 12), (6, 26), (26, 26), (70, 70)):
        num = holes.filter(ImageFilter.GaussianBlur(r)).split()
        den = known.filter(ImageFilter.GaussianBlur(r))
        layer = Image.merge("RGB", [ImageMath.unsafe_eval("convert(a * 255 / max(b, 1), 'L')", a=n, b=den) for n in num])
        ok = den.point(lambda v: 255 if v > 8 else 0)
        if fill is None:
            fill, fill_ok = layer, ok
        else:
            fill = Image.composite(fill, layer, fill_ok)
            fill_ok = ImageChops.lighter(fill_ok, ok)
    out = Image.composite(fill, rec, holes_now)
    frame.paste(out, wb[:2])
    return frame


def remove_old_captions(frame, t):
    lum = frame.convert("L")
    found = []
    for ln in lines:
        if ln["old"] and ln["start"] - 3.5 <= t <= ln["end"] + 2.0:
            p = pill_for(ln)
            found.append((pill_alpha(lum, p), p))
    if not found:
        return frame
    found.sort(key=lambda f: -f[0])
    # The clearest caption is the one on screen; a second one only counts if it is plainly there too.
    for i, (a, p) in enumerate(found):
        if (i == 0 and a > 0.12) or a > 0.6:
            frame = remove_pill(frame, p, a)
    return frame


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
    if not (title_cfg and t < title_cfg["static"]):
        frame = remove_old_captions(frame, t)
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


if __name__ == "__main__":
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

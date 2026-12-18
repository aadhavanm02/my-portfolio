# Renders the Expenzo walkthrough video from the screenshots in public/assets/expenzo.
# It follows the prototype flow: scan, background scan, filled-in expense, new category, repeat bill, export.
# Built from scripts/superfans-video.py, with green colours and phone scenes only.
# Usage: python3 scripts/expenzo-video.py public/assets/expenzo OUT.mp4 --voice VOICE.m4a [--preview 2,40]
# --voice: the narration (the stand-in from add-voice, or a recorded voiceover); it drives the voice bars and becomes the soundtrack.
import os, json, sys, math, subprocess
from PIL import ImageChops, Image, ImageDraw, ImageFilter, ImageFont

A = sys.argv[1]
AVATARS = os.path.join(os.path.dirname(os.path.abspath(__file__)), "dialogue", "avatars")
OUT = sys.argv[2]
args = sys.argv[3:]
W, H, FPS = 1920, 1080, 30
XF = 0.55  # crossfade seconds between scenes

def font(size, weight="Semibold"):
    f = ImageFont.truetype("/System/Library/Fonts/SFNS.ttf", size)
    try:
        f.set_variation_by_name(weight)
    except Exception:
        pass
    return f

F_CAP = font(36, "Medium")
F_TAG = font(22, "Semibold")
F_TITLE = font(84, "Bold")
F_SUB = font(34, "Regular")

_cache = {}
def img(name):
    if name not in _cache:
        _cache[name] = Image.open(f"{A}/{name}.webp").convert("RGB")
    return _cache[name]

def ease(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)

def ease_io(x):
    x = max(0.0, min(1.0, x))
    return 0.5 - 0.5 * math.cos(math.pi * x)

def seg(t, a, b):
    return 0.0 if t <= a else 1.0 if t >= b else (t - a) / (b - a)

# ---------- background ----------
def make_bg():
    bg = Image.new("RGB", (W, H))
    px = bg.load()
    for y in range(H):
        for x in range(0, W, 4):
            dx, dy = (x - W * 0.5) / W, (y - H * 0.35) / H
            r = math.sqrt(dx * dx * 0.8 + dy * dy)
            k = max(0.0, 1 - r * 1.6)
            c = (int(12 + 18 * k), int(22 + 40 * k), int(16 + 26 * k))
            for i in range(4):
                if x + i < W:
                    px[x + i, y] = c
    return bg
def dither(im, amount=3):
    # A fine grain over the gradient, so the dark shades don't show as rings.
    noise = Image.effect_noise(im.size, 64).point(lambda v: max(0, min(255, 128 + (v - 128) * amount // 64)))
    return Image.merge("RGB", [ImageChops.add(ch, noise, 1, -128) for ch in im.split()])


BG = dither(make_bg())

# ---------- iPhone ----------
SH = 790                      # screen height on stage
SW = round(SH * 750 / 1626)   # screen width
BZ = 15                       # bezel
DW, DH = SW + 2 * BZ, SH + 2 * BZ
R_OUT, R_IN = 66, 52

def rounded_mask(size, r, ss=3):
    m = Image.new("L", (size[0] * ss, size[1] * ss), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, size[0] * ss - 1, size[1] * ss - 1), r * ss, fill=255)
    return m.resize(size, Image.LANCZOS)

SCREEN_MASK = rounded_mask((SW, SH), R_IN)
DEVICE = Image.new("RGBA", (DW, DH), (0, 0, 0, 0))
_dm = rounded_mask((DW, DH), R_OUT)
_body = Image.new("RGBA", (DW, DH), (17, 17, 20, 255)); DEVICE.paste(_body, (0, 0), _dm)
_ring = Image.new("RGBA", (DW * 3, DH * 3), (0, 0, 0, 0))
ImageDraw.Draw(_ring).rounded_rectangle((2, 2, DW * 3 - 3, DH * 3 - 3), R_OUT * 3, outline=(70, 70, 78, 255), width=6)
DEVICE.alpha_composite(_ring.resize((DW, DH), Image.LANCZOS))
ISLAND = (round(SW * 0.30), round(SW * 0.085))

def shadow(size, r, blur=34, alpha=150, grow=0):
    pad = blur * 3
    s = Image.new("RGBA", (size[0] + 2 * pad, size[1] + 2 * pad), (0, 0, 0, 0))
    ImageDraw.Draw(s).rounded_rectangle((pad - grow, pad - grow + 18, pad + size[0] + grow, pad + size[1] + grow + 18), r, fill=(0, 0, 0, alpha))
    return s.filter(ImageFilter.GaussianBlur(blur)), pad
PHONE_SHADOW = shadow((DW, DH), R_OUT)

# The phone and the narration sit side by side, centred together as one group.
NARR_W, NARR_GAP = 600, 100
GROUP_X = (W - (DW + NARR_GAP + NARR_W)) // 2
PHONE_CX = GROUP_X + DW // 2
NARR_X = GROUP_X + DW + NARR_GAP

def phone_frame(canvas, screen, cx=None, top=None):
    """screen: RGB SW x SH image of the screen contents."""
    cx = PHONE_CX if cx is None else cx
    top = (H - DH) // 2 if top is None else top
    x, y = cx - DW // 2, top
    sh, pad = PHONE_SHADOW
    canvas.alpha_composite(sh, (x - pad, y - pad))
    canvas.alpha_composite(DEVICE, (x, y))
    canvas.paste(screen, (x + BZ, y + BZ), SCREEN_MASK)
    d = ImageDraw.Draw(canvas)
    iw, ih = ISLAND
    ix, iy = x + BZ + (SW - iw) // 2, y + BZ + 13
    d.rounded_rectangle((ix, iy, ix + iw, iy + ih), ih // 2, fill=(4, 4, 4, 255))
    return x + BZ, y + BZ

_scaled = {}
def scr(name):
    """A 750-wide app screen scaled to the stage screen width."""
    if name not in _scaled:
        im = img(name)
        _scaled[name] = im.resize((SW, round(im.height * SW / im.width)), Image.LANCZOS)
    return _scaled[name]

def fit_screen(im):
    """Crop or pad a scaled screen to exactly SW x SH."""
    if im.height >= SH:
        return im.crop((0, 0, SW, SH))
    out = Image.new("RGB", (SW, SH), "white"); out.paste(im, (0, 0)); return out

# ---------- desktop ----------
DESK_H = 900
DESK_R = 16
_desk_shadow = {}
CARD_SS = 1.45  # cards are built this much larger than their resting size, so zooming in stays sharp

def desk_card(im):
    key = id(im)
    if key not in _desk_shadow:
        w = round(DESK_H * im.width / im.height)
        if w > 1640:
            w = 1640
        h = round(w * im.height / im.width)
        bw, bh = round(w * CARD_SS), round(h * CARD_SS)
        card = im.convert("RGB").resize((bw, bh), Image.LANCZOS).convert("RGBA")
        card.putalpha(rounded_mask((bw, bh), DESK_R * CARD_SS))
        sh, pad = shadow((w, h), DESK_R, 30, 160)
        _desk_shadow[key] = (w, h, card, sh, pad)
    return _desk_shadow[key]

def desk_frame(canvas, im, focus, t, dur):
    """Show a dashboard screenshot as a window, and move the camera in on a focus point:
    the whole window grows and slides so that point drifts toward the middle of the frame.
    focus = (cx0, cy0, z0, cx1, cy1, z1) in normalised coords."""
    w, h, card, sh, pad = desk_card(im)
    cx0, cy0, z0, cx1, cy1, z1 = focus
    k = ease_io(seg(t, 0.25, dur - 0.2))
    cx, cy, z = cx0 + (cx1 - cx0) * k, cy0 + (cy1 - cy0) * k, z0 + (z1 - z0) * k
    x, y = (W - w) / 2, max(36, (1000 - h) / 2)
    # The focus point where it sits at rest, and where the camera brings it.
    fx, fy = x + cx * w, y + cy * h
    zk = 0 if z1 == z0 else (z - min(z0, z1)) / abs(z1 - z0)
    tx, ty = fx + (W / 2 - fx) * 0.6 * zk, fy + (500 - fy) * 0.6 * zk
    nx, ny = tx - (fx - x) * z, ty - (fy - y) * z
    nw, nh = round(w * z), round(h * z)
    s2 = sh.resize((round(sh.width * z), round(sh.height * z)), Image.BILINEAR)
    layer = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    layer.paste(s2, (round(nx - pad * z), round(ny - pad * z)), s2)
    view = card.resize((nw, nh), Image.BILINEAR)
    layer.paste(view, (round(nx), round(ny)), view)
    canvas.alpha_composite(layer)

# ---------- overlays ----------
def tap(canvas, at, t, t0, origin):
    """A finger tap ripple at normalised screen coords."""
    if t < t0 - 0.15 or t > t0 + 0.75:
        return
    ox, oy = origin
    px, py = ox + at[0] * SW, oy + at[1] * SH
    layer = Image.new("RGBA", canvas.size, (0, 0, 0, 0)); d = ImageDraw.Draw(layer)
    k = seg(t, t0 - 0.15, t0)
    press = 1 - seg(t, t0 + 0.25, t0 + 0.55)
    r = 26 * (0.6 + 0.4 * k)
    d.ellipse((px - r, py - r, px + r, py + r), fill=(255, 255, 255, int(150 * k * press)), outline=(255, 255, 255, int(230 * k * press)), width=3)
    if t > t0:
        q = seg(t, t0, t0 + 0.7); rr = 26 + 46 * q
        d.ellipse((px - rr, py - rr, px + rr, py + rr), outline=(255, 255, 255, int(200 * (1 - q))), width=4)
    canvas.alpha_composite(layer)

F_NAME = font(22, "Semibold")
AV = {}

def avatar(who, size=84):
    if who not in AV:
        im = Image.open(f"{AVATARS}/{who.lower()}.webp").convert("RGB").resize((size * 2, size * 2), Image.LANCZOS)
        mask = Image.new("L", im.size, 0)
        ImageDraw.Draw(mask).ellipse((0, 0, size * 2 - 1, size * 2 - 1), fill=255)
        ring = Image.new("RGBA", (size * 2 + 12, size * 2 + 12), (0, 0, 0, 0))
        ImageDraw.Draw(ring).ellipse((0, 0, size * 2 + 11, size * 2 + 11), fill=(240, 232, 222, 255))
        ring.paste(im, (6, 6), mask)
        AV[who] = ring.resize((size + 6, size + 6), Image.LANCZOS)
    return AV[who]

def wrap(text, f, width):
    words, lines, cur = text.split(), [], ""
    for w in words:
        test = (cur + " " + w).strip()
        if f.getlength(test) <= width or not cur:
            cur = test
        else:
            lines.append(cur); cur = w
    lines.append(cur)
    return lines

_CAP = {}

def caption_box(text, who):
    # The same box as the other walkthroughs: even padding, picture, name, then the line.
    key = (text, who)
    if key in _CAP:
        return _CAP[key]
    PAD, AVS, GAP = 22, 84, 20
    lines = wrap(text, F_CAP, 1120 if who else 1300)
    text_w = max(F_CAP.getlength(l) for l in lines)
    name_h = 26 if who else 0
    text_h = 44 * (len(lines) - 1) + 28
    block_h = name_h + (8 if who else 0) + text_h
    av = AVS + 6 if who else 0
    bw = int(round((av + GAP if who else 0) + text_w + PAD * 2 + (6 if who else 4)))
    bh = int(round(max(av, block_h) + PAD * 2))
    im = Image.new("RGBA", (bw, bh), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, bw - 1, bh - 1), min(28, bh // 2), fill=(10, 20, 14, 240))
    if who:
        im.alpha_composite(avatar(who), (PAD, (bh - av) // 2))
        tx, ty = PAD + av + GAP, (bh - block_h) / 2
        d.text((tx, ty), who.upper(), font=F_NAME, fill=(150, 214, 168), anchor="lt")
        ty += name_h + 8
        for l in lines:
            d.text((tx, ty + 28), l, font=F_CAP, fill=(255, 255, 255), anchor="ls"); ty += 44
    else:
        ty = (bh - text_h) / 2
        for l in lines:
            d.text((bw / 2, ty + 28), l, font=F_CAP, fill=(255, 255, 255), anchor="ms"); ty += 44
    _CAP[key] = im
    return im

def caption(canvas, text, t, dur, who=""):
    if not text:
        return
    a = ease(seg(t, 0.15, 0.6)) * (1 - ease(seg(t, dur - 0.35, dur)))
    if a <= 0:
        return
    im = caption_box(text, who)
    if a < 1:
        im = im.copy(); im.putalpha(im.getchannel("A").point(lambda v: int(v * a)))
    canvas.alpha_composite(im, ((W - im.width) // 2, int(1016 - im.height + 6 * (1 - a))))

def side_tag(canvas, who):
    if not who:
        return
    layer = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    text = "FILING DAY"
    bb = d.textbbox((0, 0), text, font=F_TAG)
    x, y = 48, 40
    d.rounded_rectangle((x, y, x + bb[2] + 62, y + 48), 24, fill=(14, 28, 19, 255), outline=(52, 92, 64, 255), width=1)
    d.ellipse((x + 20, y + 18, x + 32, y + 30), fill=(120, 200, 140, 255))
    d.text((x + 44, y + 24 - (bb[1] + bb[3]) / 2), text, font=F_TAG, fill=(255, 255, 255, 235))
    canvas.alpha_composite(layer)

# ---------- phone screen builders (return RGB SW x SH) ----------
def s_static(name):
    return lambda t: fit_screen(scr(name))

def s_sequence(steps, xf=0.4):
    """steps: list of (start_time, name). Crossfades from one screen to the next."""
    def f(t):
        cur = steps[0][1]; nxt = None; k = 0
        for i, (st, name) in enumerate(steps):
            if t >= st:
                cur = name
                if i + 1 < len(steps) and t > steps[i + 1][0] - xf:
                    nxt = steps[i + 1][1]; k = ease(seg(t, steps[i + 1][0] - xf, steps[i + 1][0]))
        a = fit_screen(scr(cur))
        if nxt and k > 0:
            a = Image.blend(a, fit_screen(scr(nxt)), k)
        return a
    return f

def sheet_top(name):
    im = scr(name); px = im.load()
    for y in range(int(im.height * 0.25), int(im.height * 0.92)):
        if all(sum(px[4, y + j]) > 735 for j in range(0, 24, 3)):
            return y
    return int(im.height * 0.5)

def s_sheet(base, target, t0, dur=0.55):
    """Base screen, then target's dimmed top fades in while its bottom sheet slides up."""
    st = sheet_top(target)
    def f(t):
        b = fit_screen(scr(base)); tg = fit_screen(scr(target))
        k = ease(seg(t, t0, t0 + dur))
        if k <= 0:
            return b
        if k >= 1:
            return tg
        out = Image.blend(b, tg, k)
        out.paste(Image.blend(b.crop((0, st, SW, SH)), Image.new("RGB", (SW, SH - st), (20, 20, 20)), 0.55 * k), (0, st))
        y = st + round((SH - st) * (1 - k))
        if y < SH:
            out.paste(tg.crop((0, st, SW, st + SH - y)), (0, y))
        return out
    return f

STRIP = None
def s_feed_scroll(holds, move=1.5):
    """Scroll the feed strip post by post. holds: list of (time, post_index)."""
    global STRIP
    if STRIP is None:
        s = img("feed-strip")
        STRIP = s.resize((SW, round(s.height * SW / s.width)), Image.LANCZOS)
    post_h = STRIP.height / 7
    top = Image.open(f"{A}/feed-top.webp").convert("RGBA"); top = top.resize((SW, round(top.height * SW / top.width)), Image.LANCZOS)
    bar = Image.open(f"{A}/feed-bar.webp").convert("RGBA"); bar = bar.resize((SW, round(bar.height * SW / bar.width)), Image.LANCZOS)
    shade = Image.new("RGBA", (SW, bar.height))
    sp = shade.load()
    for y in range(bar.height):
        for x in range(SW):
            sp[x, y] = (0, 0, 0, int(97 * y / bar.height))
    def f(t):
        pos = holds[0][1]
        for i in range(1, len(holds)):
            ts, idx = holds[i]
            if t >= ts:
                pos = idx
            elif t > ts - move:
                pos = holds[i - 1][1] + (idx - holds[i - 1][1]) * ease_io(seg(t, ts - move, ts))
                break
            else:
                break
        y = pos * post_h * SH / (post_h * SH / SH)  # post height equals one screen
        y = pos * SH
        y = min(y, STRIP.height - SH)
        out = STRIP.crop((0, round(y), SW, round(y) + SH)).convert("RGBA")
        out.alpha_composite(top, (0, 0))
        out.alpha_composite(shade, (0, SH - bar.height))
        out.alpha_composite(bar, (0, SH - bar.height))
        return out.convert("RGB")
    return f

def s_pdp(t_tap, t_open=None, scroll=(3.4, 8.0, 0.62)):
    t_open = t_open or t_tap + 0.35
    pdp = scr("pdp-full")
    def f(t):
        base = fit_screen(scr("u-posted"))
        k = ease_io(seg(t, t_open, t_open + 0.8))
        if k <= 0:
            return base
        s0, s1, depth = scroll
        y = (pdp.height - SH) * depth * ease_io(seg(t, s0, s1))
        page = pdp.crop((0, round(y), SW, round(y) + SH))
        x = round(SW * (1 - k))
        out = base.copy()
        out.paste(Image.blend(base, Image.new("RGB", base.size, (0, 0, 0)), 0.3 * k).crop((0, 0, x, SH)), (0, 0)) if x > 0 else None
        out.paste(page.crop((0, 0, SW - x, SH)), (x, 0))
        return out
    return f

# ---------- scenes ----------
class Scene:
    def __init__(self, dur, draw, cap="", who="", taps=()):
        self.dur, self.draw, self.cap, self.who, self.taps = dur, draw, cap, who, taps
        self.tag = False

def phone_scene(dur, screen_fn, cap, who, taps=()):
    def draw(canvas, t):
        o = phone_frame(canvas, screen_fn(t))
        for at, t0 in taps:
            tap(canvas, at, t, t0, o)
    return Scene(dur, draw, cap, who)

def desk_scene(dur, name, focus, cap, who="Aditya"):
    def draw(canvas, t):
        desk_frame(canvas, img(name), focus, t, dur)
    return Scene(dur, draw, cap, who)

def title_scene(dur, title, sub, behind=None):
    # Title cards sit on the same brand gradient as the rest of the video, with no screenshot behind them.
    def draw(canvas, t):
        canvas.paste(BG, (0, 0))
        a = ease(seg(t, 0.2, 0.9)) * (1 - ease(seg(t, dur - 0.4, dur)))
        layer = Image.new("RGBA", canvas.size, (0, 0, 0, 0)); d = ImageDraw.Draw(layer)
        # No heading on screen: the video cover already carries it, so the card holds only the spoken line.
        for text, f, y, col in ():
            bb = d.textbbox((0, 0), text, font=f)
            d.text(((W - (bb[2] - bb[0])) / 2 - bb[0], y - 14 * (1 - a)), text, font=f, fill=(255, 255, 255, int(col * a)))
        canvas.alpha_composite(layer)
    return Scene(dur, draw)

S = []

# The camera screen in the file is an empty viewfinder; put the receipt from Record Expense in it.
def camera_with_receipt():
    cam = img("camera").copy()
    rec = img("record").crop((476, 298, 688, 506))
    rw = 640; rh = round(rec.height * rw / rec.width)
    rec = rec.resize((rw, rh), Image.BICUBIC).filter(ImageFilter.GaussianBlur(1.6))
    rec = rec.rotate(-3, expand=True, resample=Image.BICUBIC, fillcolor=(0, 0, 0))
    cam.paste(rec, ((cam.width - rec.width) // 2, 430))
    return cam
_cache["camera-receipt"] = camera_with_receipt()

def marks(base, items):
    """Draws the export choices being selected: items are (time, kind, (x, y)) in screen fractions."""
    def f(t):
        im = fit_screen(scr(base)).copy(); d = ImageDraw.Draw(im)
        for t0, kind, (x, y) in items:
            if t < t0 + 0.15:
                continue
            cx, cy = x * SW, y * SH
            if kind == "radio":
                d.ellipse((cx - 6.5, cy - 6.5, cx + 6.5, cy + 6.5), outline=(34, 34, 34), width=2)
                d.ellipse((cx - 3.2, cy - 3.2, cx + 3.2, cy + 3.2), fill=(34, 34, 34))
            else:
                d.rounded_rectangle((cx - 7, cy - 7, cx + 7, cy + 7), 2, fill=(34, 34, 34))
                d.line((cx - 3.6, cy, cx - 1, cy + 3, cx + 4, cy - 3.5), fill=(255, 255, 255), width=2)
        return im
    return f

def sheet_then(base, target, t0, after, t1):
    """Opens a bottom sheet, then crossfades to the screen after the choice."""
    sheet = s_sheet(base, target, t0)
    def f(t):
        a = sheet(t)
        k = ease(seg(t, t1 - 0.4, t1))
        return Image.blend(a, fit_screen(scr(after)), k) if k > 0 else a
    return f

# Told by the designer, about Ravi: one narrator, no character captions. add-voice reads every line in this voice.
NARRATOR_VOICE = "Rishi"

def ph(dur, screen, cap, taps=()):
    sc = phone_scene(dur, screen, cap, "", taps=taps)
    sc.tag = True
    return sc

S.append(title_scene(7.6, "Ravi's GST day.", "An Expenzo walkthrough", "home"))
S[-1].cap = "Meet Ravi. He runs a small printing business, and every month he has to send his expenses to his accountant for GST."
S.append(ph(8.4, s_static("reminder"), "Until now, that meant typing every receipt into a notebook and an Excel sheet. This month, Expenzo reminds him it's GST day.",
            taps=[((0.15, 0.703), 11.6)]))
S.append(ph(4.2, s_static("home"), "He opens Expenzo with the month's receipts beside him.", taps=[((0.5, 0.933), 3.4)]))
S.append(ph(5.0, s_static("camera-receipt"), "He taps scan in the middle of the bar and photographs the first receipt.", taps=[((0.5, 0.903), 4.0)]))
S.append(ph(5.6, s_static("scanning"), "He doesn't have to wait. He taps Wait for Autoscan and moves on to the next one.", taps=[((0.5, 0.558), 3.6)]))
S.append(ph(4.6, s_sequence([(0, "scan-status"), (1.7, "scan-done")]), "A notification tells him the receipt has been read.", taps=[((0.5, 0.11), 3.8)]))
S.append(ph(5.8, s_static("record"), "It opens the expense already filled in, from the invoice number to the GST details."))
S.append(ph(5.0, s_sheet("record", "record-category-sheet", 1.2), "Materials doesn't really fit his business, so he opens the categories,",
            taps=[((0.3, 0.776), 0.8), ((0.9, 0.505), 4.0)]))
S.append(ph(4.0, s_static("add-category"), "and adds his own, Printing Supply.", taps=[((0.5, 0.938), 3.2)]))
S.append(ph(3.8, s_static("record-category"), "He checks the details once and saves it.", taps=[((0.5, 0.938), 3.0)]))
S.append(ph(4.6, s_static("home-updated"), "It shows up right away, at the top of his latest transactions."))
S.append(ph(7.0, sheet_then("repeat-edit", "repeat-edit-sheet", 1.4, "repeat-set", 4.4),
            "His internet bill comes every month, so he sets it to repeat. Next month, it's already there.",
            taps=[((0.5, 0.88), 3.6), ((0.5, 0.938), 6.0)]))
S.append(ph(10.6, s_static("analytics"), "Before sending anything, he opens Analytics. The summary shows this month's income and expenses, and the chart breaks them down week by week, so anything unusual stands out."))
S.append(ph(3.8, s_static("analytics-export"), "When it all looks right, he taps export.", taps=[((0.925, 0.097), 2.8)]))
S.append(ph(6.6, marks("export", [(1.4, "radio", (0.07, 0.424)), (2.5, "check", (0.93, 0.546)), (3.4, "check", (0.93, 0.636))]),
            "He picks the dates, chooses his expenses, and exports one file for his accountant.",
            taps=[((0.07, 0.424), 1.4), ((0.93, 0.546), 2.5), ((0.93, 0.636), 3.4), ((0.5, 0.938), 5.4)]))
S.append(ph(4.0, s_static("exported"), "No notebook, and not a single bill typed by hand."))
S.append(title_scene(6.6, "Expenzo", "A concept app", "home"))
S[-1].cap = "From a pile of receipts to a GST-ready file. That's the GST day I designed Expenzo for."

# ---------- narration: the designer's picture and line ----------
# While a line is spoken the picture dims and five bars move with the voice; in the pauses the picture shows.
VOICE = args[args.index("--voice") + 1] if "--voice" in args else None
ENV, TALK = [], []
if VOICE:
    import array
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", VOICE, "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], capture_output=True).stdout
    pcm = array.array("h"); pcm.frombytes(raw)
    hop = 16000 // FPS
    for i in range(0, len(pcm) - hop, hop):
        seg_ = pcm[i:i + hop:4]
        ENV.append(math.sqrt(sum(x * x for x in seg_) / len(seg_)) / 32768)
    peak = sorted(ENV)[int(len(ENV) * 0.97)] or 1
    ENV = [min(1.0, e / peak) for e in ENV]
    hold, sm = 0, 0.0
    for e in ENV:
        hold = 8 if e > 0.08 else max(0, hold - 1)
        sm += ((1.0 if hold else 0.0) - sm) * 0.25
        TALK.append(sm)
NOW = [0.0]

def _at(arr, T):
    i = int(T * FPS)
    return arr[i] if 0 <= i < len(arr) else 0.0

F_NARR = font(44, "Medium")
F_ME = font(32, "Semibold")
ME_NAME = "Aadhavan M"
ME_SIZE = 64
_me = {}
def me_photo(size):
    if size not in _me:
        k = 3
        im = Image.open("public/assets/aadhavan.webp").convert("RGB").resize((size * k, size * k), Image.LANCZOS)
        m = Image.new("L", im.size, 0); ImageDraw.Draw(m).ellipse((0, 0, im.width - 1, im.height - 1), fill=255)
        out = Image.new("RGBA", im.size, (0, 0, 0, 0)); out.paste(im, (0, 0), m)
        _me[size] = (out.resize((size, size), Image.LANCZOS), m.resize((size, size), Image.LANCZOS))
    return _me[size]

def speaker(size, T):
    pic, mask = me_photo(size)
    out = pic.copy()
    k = _at(TALK, T)
    if k > 0.01:
        dark = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        dark.putalpha(mask.point(lambda a: int(a * 0.62 * k)))
        out.alpha_composite(dark)
        q = 4; s_ = size * q
        bars = Image.new("RGBA", (s_, s_), (0, 0, 0, 0)); d = ImageDraw.Draw(bars)
        e = _at(ENV, T)
        bw, gap = s_ * 0.095, s_ * 0.06
        x = (s_ - (5 * bw + 4 * gap)) / 2
        for j, sh in enumerate((0.42, 0.7, 1.0, 0.7, 0.42)):
            wob = 0.55 + 0.45 * abs(math.sin(T * (7.3 + j * 1.9) + j * 1.7))
            h = s_ * (0.12 + 0.46 * sh * min(1, 0.35 + e * 1.1) * wob)
            d.rounded_rectangle((x, s_ / 2 - h / 2, x + bw, s_ / 2 + h / 2), bw / 2, fill=(255, 255, 255, int(255 * k)))
            x += bw + gap
        out.alpha_composite(bars.resize((size, size), Image.LANCZOS))
    return out

def me_row(T):
    row = Image.new("RGBA", (ME_SIZE + 18 + int(F_ME.getlength(ME_NAME)) + 4, ME_SIZE), (0, 0, 0, 0))
    row.alpha_composite(speaker(ME_SIZE, T), (0, 0))
    ImageDraw.Draw(row).text((ME_SIZE + 18, ME_SIZE / 2), ME_NAME, font=F_ME, fill=(255, 255, 255), anchor="lm")
    return row

def wrap_even(text, f, width):
    # Wraps to the full column width, but never leaves one word alone on the last line.
    lines = wrap(text, f, width)
    if len(lines) > 1 and len(lines[-1].split()) == 1:
        prev = lines[-2].split()
        lines[-2], lines[-1] = " ".join(prev[:-1]), prev[-1] + " " + lines[-1]
    return lines

def narration(canvas, sc, lt):
    """Beside the phone: the picture and name, then the line. On title cards: under the title, centred."""
    if not sc.cap:
        return
    a = ease(seg(lt, 0.15, 0.6)) * (1 - ease(seg(lt, sc.dur - 0.35, sc.dur)))
    row = me_row(NOW[0])
    lines = wrap_even(sc.cap, F_NARR, NARR_W)
    lh = 58
    text_h = lh * (len(lines) - 1) + 32
    block_h = ME_SIZE + 30 + text_h
    layer = Image.new("RGBA", canvas.size, (0, 0, 0, 0)); d = ImageDraw.Draw(layer)
    if sc.tag:
        x, y = NARR_X, (H - block_h) // 2 - 13  # the line box sits a little low; this puts the words on the phone's middle
        layer.alpha_composite(row, (x, y))
        ty = y + ME_SIZE + 30
        for l in lines:
            d.text((x, ty + 34 + 6 * (1 - a)), l, font=F_NARR, fill=(255, 255, 255, int(255 * a)), anchor="ls"); ty += lh
    else:
        wl = wrap_even(sc.cap, F_NARR, 1300)
        y = (H - (ME_SIZE + 26 + lh * (len(wl) - 1) + 32)) // 2 - 13
        layer.alpha_composite(row, ((W - row.width) // 2, y))
        ty = y + ME_SIZE + 26
        for l in wl:
            d.text((W / 2, ty + 34 + 6 * (1 - a)), l, font=F_NARR, fill=(255, 255, 255, int(255 * a)), anchor="ms"); ty += lh
    canvas.alpha_composite(layer)

# ---------- timing for the recorded voiceover ----------
# scripts/dialogue/expenzo-timing.json holds each scene's length, fitted to the recording.
_tp = os.path.join(os.path.dirname(os.path.abspath(__file__)), "dialogue", "expenzo-timing.json")
if os.path.exists(_tp):
    for sc, d in zip(S, json.load(open(_tp))["durations"]):
        sc.dur = d

# ---------- centring ----------
# The phone and the text are centred as one group, on the width the text really takes.
_ws = [max(F_NARR.getlength(l) for l in wrap_even(sc.cap, F_NARR, NARR_W)) for sc in S if sc.tag and sc.cap]
_tw = (sum(_ws) / len(_ws) + max(_ws)) / 2  # between the average and the widest line, so every scene sits near the middle
GROUP_X = round((W - (DW + NARR_GAP + _tw)) / 2)
PHONE_CX = GROUP_X + DW // 2
NARR_X = GROUP_X + DW + NARR_GAP

# ---------- timeline ----------
starts, t = [], 0.0
for i, sc in enumerate(S):
    starts.append(t)
    t += sc.dur - (XF if i < len(S) - 1 else 0)
TOTAL = t

def scene_frame(i, lt):
    sc = S[i]
    c = BG.convert("RGBA")
    sc.draw(c, lt)
    narration(c, sc, lt)
    return c.convert("RGB")

def frame_at(T):
    NOW[0] = T
    act = [i for i in range(len(S)) if starts[i] <= T < starts[i] + S[i].dur]
    if not act:
        act = [len(S) - 1]
    if len(act) == 1:
        return scene_frame(act[0], T - starts[act[0]])
    a, b = act[0], act[1]
    k = ease((T - starts[b]) / XF)
    return Image.blend(scene_frame(a, T - starts[a]), scene_frame(b, T - starts[b]), k)

if __name__ == "__main__":
    if "--preview" in args:
        ts = [float(x) for x in args[args.index("--preview") + 1].split(",")]
        for x in ts:
            frame_at(x).save(OUT.replace(".mp4", f"-{x:05.1f}.jpg"), quality=85)
        print("total", round(TOTAL, 2), "scenes", [round(s, 1) for s in starts])
        sys.exit()
    n = int(round(TOTAL * FPS))
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                          *(["-i", VOICE, "-map", "0:v", "-map", "1:a"] if VOICE else ["-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo"]), "-shortest",
                          "-c:v", "libx264", "-preset", "slow", "-crf", "22", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "96k",
                          "-movflags", "+faststart", OUT], stdin=subprocess.PIPE)
    for f in range(n):
        p.stdin.write(frame_at(f / FPS).tobytes())
        if f % 300 == 0:
            print(f, "/", n, flush=True)
    p.stdin.close(); p.wait()
    print("done", TOTAL)

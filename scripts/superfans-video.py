# Renders the Social Feed walkthrough video from the screenshots in public/assets/superfans.
# Usage: python3 scripts/superfans-video.py public/assets/superfans public/assets/videos/superfans-walkthrough.mp4 [--preview 2,40]
import os, sys, math, subprocess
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
            c = (int(16 + 34 * k), int(12 + 18 * k), int(30 + 60 * k))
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
SH = 860                      # screen height on stage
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

def phone_frame(canvas, screen, cx=W // 2, top=48):
    """screen: RGB SW x SH image of the screen contents."""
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
    d.rounded_rectangle((0, 0, bw - 1, bh - 1), min(28, bh // 2), fill=(14, 11, 22, 240))
    if who:
        im.alpha_composite(avatar(who), (PAD, (bh - av) // 2))
        tx, ty = PAD + av + GAP, (bh - block_h) / 2
        d.text((tx, ty), who.upper(), font=F_NAME, fill=(186, 160, 255), anchor="lt")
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
    text = f"{who.upper()}'S SIDE"
    bb = d.textbbox((0, 0), text, font=F_TAG)
    x, y = 48, 40
    d.rounded_rectangle((x, y, x + bb[2] + 62, y + 48), 24, fill=(22, 16, 36, 255), outline=(70, 58, 100, 255), width=1)
    d.ellipse((x + 20, y + 18, x + 32, y + 30), fill=(160, 120, 255, 255))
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
        for text, f, y, col in ((title, F_TITLE, 470, 255), (sub, F_SUB, 590, 190)):
            bb = d.textbbox((0, 0), text, font=f)
            d.text(((W - (bb[2] - bb[0])) / 2 - bb[0], y - 14 * (1 - a)), text, font=f, fill=(255, 255, 255, int(col * a)))
        canvas.alpha_composite(layer)
    return Scene(dur, draw)

S = []
S.append(title_scene(4.0, "Aditya's feed. Karan's cart.", "A Social Feed walkthrough", "d-single"))
# Aditya, the dashboard
S.append(desk_scene(4.6, "d-link", (0.5, 0.5, 1.0, 0.56, 0.45, 1.18), "I'm Aditya. I run the shopping app for a scrubs brand on Superfans."))
S.append(desk_scene(5.0, "d-import", (0.5, 0.5, 1.0, 0.6, 0.4, 1.28), "I link Instagram and bring in two recent videos."))
S.append(desk_scene(5.6, "d-newpost", (0.5, 0.5, 1.0, 0.66, 0.42, 1.3), "Then I add a post of my own, tag the sweatshirt and check the preview."))
S.append(desk_scene(4.0, "d-grid", (0.5, 0.5, 1.0, 0.55, 0.4, 1.12), "Every post sits in one grid."))
S.append(desk_scene(4.6, "d-single", (0.5, 0.5, 1.0, 0.62, 0.42, 1.22), "Opening a post shows the video beside its comments."))
S.append(desk_scene(5.0, "ac-only", (0.5, 0.5, 1.0, 0.42, 0.33, 1.35), "I decide who can see the feed, post and comment."))
S.append(desk_scene(4.6, "m-settings", (0.5, 0.5, 1.0, 0.64, 0.26, 1.3), "And when reported content should hide on its own."))
# Karan, the app
S.append(phone_scene(4.2, s_static("p-feed"), "I'm Karan. I open the app and find a new Feed tab.", "Karan", taps=[((0.5, 0.965), 1.4)]))
S.append(phone_scene(3.4, s_static("o-swipe"), "A short hint shows I can swipe up for more.", "Karan"))
S.append(phone_scene(9.0, s_feed_scroll([(0, 0), (2.6, 1), (4.6, 2), (6.6, 3)], move=1.5), "I scroll through videos and answer a quick poll on the way.", "Karan", taps=[((0.3, 0.722), 7.6)]))
S.append(phone_scene(4.4, s_sequence([(0, "p-feed"), (2.1, "p-caption")]), "I like a post and open the full caption.", "Karan", taps=[((0.915, 0.69), 0.9), ((0.68, 0.887), 1.8)]))
S.append(phone_scene(9.2, s_pdp(1.8, scroll=(3.2, 8.4, 0.62)), "A video shows the sweatshirt I've been eyeing. One tap on the tag opens it.", "Karan", taps=[((0.35, 0.80), 1.8)]))
S.append(phone_scene(4.6, s_sheet("p-feed", "p-comments", 1.0), "I ask about sizing in the comments.", "Karan", taps=[((0.915, 0.765), 0.7)]))
S.append(phone_scene(4.0, s_static("p-highlight"), "Later, a notification brings me straight back to the reply.", "Karan"))
S.append(phone_scene(8.4, s_sequence([(0, "pdp-feed"), (1.6, "u-picker"), (3.6, "pdp-post"), (6.0, "u-review")]),
                     "A week later, I post my own video from the product page, already tagged.", "Karan",
                     taps=[((0.5, 0.66), 1.0), ((0.27, 0.62), 2.9), ((0.5, 0.87), 5.4)]))
S.append(phone_scene(4.0, s_static("u-posted"), "Once the brand approves it, my post goes live in the feed.", "Karan"))
S.append(phone_scene(4.2, s_sheet("u-v1", "u-rejected", 0.8), "If a post breaks the guidelines, I'm told it couldn't be published.", "Karan"))
S.append(phone_scene(6.0, s_sequence([(0, "p-report"), (3.2, "p-report2")]), "On a video I posted, I can report a comment and give a reason.", "Karan",
                     taps=[((0.1, 0.53), 1.0), ((0.5, 0.915), 2.5)]))
S.append(phone_scene(4.2, s_static("a-feed"), "If the brand ever restricts me, I see why instead of a blank screen.", "Karan"))
# Back to Aditya
S.append(desk_scene(5.4, "m-reported", (0.5, 0.5, 1.0, 0.56, 0.42, 1.22), "Vulgar or offensive comments hide at once. Milder ones wait for me."))
S.append(desk_scene(4.8, "m-review", (0.5, 0.5, 1.0, 0.52, 0.48, 1.3), "I open each one and decide whether it stays up or is hidden."))
S.append(desk_scene(4.0, "m-reviewed", (0.5, 0.5, 1.0, 0.5, 0.4, 1.15), "Decided items move to the Reviewed tab."))
S.append(title_scene(4.6, "Shopping that feels like scrolling", "Social Feed for Superfans", "d-single"))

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
    side_tag(c, sc.who)
    caption(c, sc.cap, lt, sc.dur, sc.who)
    return c.convert("RGB")

def frame_at(T):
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
                          "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo", "-shortest",
                          "-c:v", "libx264", "-preset", "slow", "-crf", "22", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "96k",
                          "-movflags", "+faststart", OUT], stdin=subprocess.PIPE)
    for f in range(n):
        p.stdin.write(frame_at(f / FPS).tobytes())
        if f % 300 == 0:
            print(f, "/", n, flush=True)
    p.stdin.close(); p.wait()
    print("done", TOTAL)

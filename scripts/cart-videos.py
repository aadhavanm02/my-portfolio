# Renders the Cart Abandonment Recovery and ModernCart walkthrough videos from the screenshots in public/assets.
# Same layout as the Social Feed and Expenzo videos: the designer tells the story, his picture and line beside the screens.
# Usage: python3 scripts/cart-videos.py <cart-abandonment|modern-cart> OUT.mp4 --voice VOICE.m4a [--preview 2,40]
#        python3 scripts/cart-videos.py <name> --fit     sets each scene's length to the stand-in voice
#        python3 scripts/cart-videos.py <name> --script  writes the voiceover script with start times
# --voice: the narration (the stand-in from add-voice, or a recorded voiceover); it drives the voice bars and becomes the soundtrack.
import os, sys, json, math, subprocess, tempfile
from PIL import ImageChops, Image, ImageDraw, ImageFilter, ImageFont

NAME = sys.argv[1]
args = sys.argv[2:]
OUT = args[0] if args else ""
A = f"public/assets/{NAME}"
DIALOGUE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "dialogue")
W, H, FPS = 1920, 1080, 30
XF = 0.55  # crossfade seconds between scenes

def font(size, weight="Semibold"):
    f = ImageFont.truetype("/System/Library/Fonts/SFNS.ttf", size)
    try:
        f.set_variation_by_name(weight)
    except Exception:
        pass
    return f

_cache = {}
def img(name):
    if name not in _cache:
        # "mock/x" is a mock-up from scripts/assets/cart-video (scripts/cart-mockups.html), the rest are product screenshots.
        path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "assets", "cart-video", name[5:]) if name.startswith("mock/") else f"{A}/{name}"
        _cache[name] = Image.open(f"{path}.webp").convert("RGB")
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
            c = (int(15 + 62 * k), int(13 + 20 * k), int(14 + 8 * k))
            for i in range(4):
                if x + i < W:
                    px[x + i, y] = c
    return bg
def dither(im, amount=3):
    # A fine grain over the gradient, so the dark shades don't show as rings.
    noise = Image.effect_noise(im.size, 64).point(lambda v: max(0, min(255, 128 + (v - 128) * amount // 64)))
    return Image.merge("RGB", [ImageChops.add(ch, noise, 1, -128) for ch in im.split()])


BG = dither(make_bg())

def rounded_mask(size, r, ss=3):
    m = Image.new("L", (size[0] * ss, size[1] * ss), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, size[0] * ss - 1, size[1] * ss - 1), r * ss, fill=255)
    return m.resize(size, Image.LANCZOS)

def shadow(size, r, blur=34, alpha=150, grow=0):
    pad = blur * 3
    s = Image.new("RGBA", (size[0] + 2 * pad, size[1] + 2 * pad), (0, 0, 0, 0))
    ImageDraw.Draw(s).rounded_rectangle((pad - grow, pad - grow + 18, pad + size[0] + grow, pad + size[1] + grow + 18), r, fill=(0, 0, 0, alpha))
    return s.filter(ImageFilter.GaussianBlur(blur)), pad
# ---------- the window beside the narration ----------
# A fixed window, and the camera moves inside it. Its shape follows the shortest screenshot of each product.
CW, CH, CGAP = 1040, {"cart-abandonment": 700, "modern-cart": 650}[NAME], 76
NARR_W = 560
RADIUS = 16

def window(canvas, view):
    w, h = view.size
    x, y = DESK_X + (CW - w) // 2, (H - h) // 2
    sh, pad = shadow_for((w, h))
    canvas.alpha_composite(sh, (max(0, x - pad), y - pad), (max(0, pad - x), 0))
    canvas.paste(view, (x, y), mask_for((w, h)))
    return x, y

_sh, _mk = {}, {}
def shadow_for(size):
    if size not in _sh: _sh[size] = shadow(size, RADIUS, 30, 160)
    return _sh[size]
def mask_for(size):
    if size not in _mk: _mk[size] = rounded_mask(size, RADIUS)
    return _mk[size]

def box_at(im, cam):
    """The part of the screenshot the camera sees. cam = (x, y, zoom), x and y in screenshot fractions of its width."""
    cx, cy, z = cam
    fw, fh = im.width / z, im.width * CH / CW / z
    x0 = min(max(cx * im.width - fw / 2, 0), im.width - fw)
    y0 = min(max(cy * im.width - fh / 2, 0), max(0, im.height - fh))
    return x0, y0, fw, fh

def move(cams, t):
    """cams: list of (time, (x, y, zoom)). Holds each one, and glides to the next over 1.4 seconds."""
    cur = cams[0][1]
    for t0, cam in cams[1:]:
        k = ease_io(seg(t, t0, t0 + 1.4))
        cur = tuple(a + (b - a) * k for a, b in zip(cur, cam))
    return cur

def tap(canvas, px, py, t, t0):
    if t < t0 - 0.15 or t > t0 + 0.75:
        return
    layer = Image.new("RGBA", canvas.size, (0, 0, 0, 0)); d = ImageDraw.Draw(layer)
    k, press = seg(t, t0 - 0.15, t0), 1 - seg(t, t0 + 0.25, t0 + 0.55)
    r = 24 * (0.6 + 0.4 * k)
    d.ellipse((px - r, py - r, px + r, py + r), fill=(240, 100, 52, int(110 * k * press)), outline=(240, 100, 52, int(230 * k * press)), width=3)
    if t > t0:
        q = seg(t, t0, t0 + 0.7); rr = 24 + 40 * q
        d.ellipse((px - rr, py - rr, px + rr, py + rr), outline=(240, 100, 52, int(220 * (1 - q))), width=4)
    canvas.alpha_composite(layer)

# ---------- scenes ----------
class Scene:
    def __init__(self, dur, draw, cap, tag=None):
        self.dur, self.draw, self.cap, self.who, self.tag = dur, draw, cap, "", tag

def card(cap):
    return Scene(8.0, lambda canvas, t: None, cap)

def screen(shots, cams, cap, taps=()):
    """shots: a name, or a list of (time, name) that crossfade. taps: (x, y, time), in screenshot fractions of its width."""
    if isinstance(shots, str):
        shots = [(0, shots)]
    def draw(canvas, t):
        cam = move(cams, t)
        view = None
        for t0, name in shots:
            k = 1 if view is None else ease(seg(t, t0, t0 + 0.35))
            if k <= 0:
                continue
            im = img(name)
            x0, y0, fw, fh = box_at(im, cam)
            v = im.resize((CW, CH), Image.LANCZOS, box=(x0, y0, min(x0 + fw, im.width), min(y0 + fh, im.height)))
            view = v if view is None else Image.blend(view, v, k)
        wx, wy = window(canvas, view)
        for tx, ty, t0 in taps:
            tap(canvas, wx + (tx * im.width - x0) / fw * CW, wy + (ty * im.width - y0) / fh * CH, t, t0)
    return Scene(6.0, draw, cap, "desk")

def popup(cap, taps=()):
    """The email popup on its own, the way a shopper sees it."""
    im = img("popup-preview").crop((20, 18, 805, 446))
    view = im.resize((900, round(900 * im.height / im.width)), Image.LANCZOS)
    def draw(canvas, t):
        wx, wy = window(canvas, view)
        for tx, ty, t0 in taps:
            tap(canvas, wx + tx * view.width, wy + ty * view.height, t, t0)
    return Scene(6.0, draw, cap, "desk")

# ---------- Rohan's phone ----------
# Mock-up screens of the made-up Leaf & Loom store, from scripts/cart-mockups.html (in Figtree), shown in an iPhone
# in the middle of the window's place, so the narration stays where it is.
MOCK = os.path.join(os.path.dirname(os.path.abspath(__file__)), "assets", "cart-video")
PSH = 820
PSW = round(PSH * 375 / 813)
PBZ = 14
PDW, PDH = PSW + 2 * PBZ, PSH + 2 * PBZ
_pm = {}
def phone_parts():
    if not _pm:
        _pm["screen"] = rounded_mask((PSW, PSH), 50)
        dev = Image.new("RGBA", (PDW, PDH), (0, 0, 0, 0))
        dev.paste(Image.new("RGBA", (PDW, PDH), (17, 17, 20, 255)), (0, 0), rounded_mask((PDW, PDH), 63))
        ring = Image.new("RGBA", (PDW * 3, PDH * 3), (0, 0, 0, 0))
        ImageDraw.Draw(ring).rounded_rectangle((2, 2, PDW * 3 - 3, PDH * 3 - 3), 63 * 3, outline=(70, 70, 78, 255), width=6)
        dev.alpha_composite(ring.resize((PDW, PDH), Image.LANCZOS))
        _pm["device"] = dev
        _pm["shadow"] = shadow((PDW, PDH), 63, 30, 160)
    return _pm

_mk_cache = {}
def mock(name, w=PSW):
    key = (name, w)
    if key not in _mk_cache:
        im = Image.open(f"{MOCK}/{name}.webp").convert("RGB")
        _mk_cache[key] = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    return _mk_cache[key]

def phone(steps, cap, taps=(), close_at=None, then=None):
    """steps: (time, mock name) crossfades. taps: (x, y, time) in screen fractions.
    close_at: the browser tab closes then. then: (time, mock name), a wide card that replaces the phone."""
    def draw(canvas, t):
        pa = phone_parts()
        cur, nxt, k = steps[0][1], None, 0.0
        for i, (st, name) in enumerate(steps):
            if t >= st:
                cur = name
                if i + 1 < len(steps) and t > steps[i + 1][0] - 0.35:
                    nxt, k = steps[i + 1][1], ease(seg(t, steps[i + 1][0] - 0.35, steps[i + 1][0]))
        scr = mock(cur)
        if nxt and k > 0:
            scr = Image.blend(scr, mock(nxt), k)
        if close_at is not None and t > close_at:
            # Closing the tab: the page, still full size, swipes away to the left, and Safari shows "No Tabs".
            sw = ease_io(seg(t, close_at, close_at + 0.55))
            base = Image.new("RGB", (PSW, PSH), (28, 28, 30))
            if sw > 0.4:
                ImageDraw.Draw(base).text((PSW / 2, PSH / 2), "No Tabs", font=font(26, "Semibold"), fill=(150, 150, 156), anchor="mm")
            if sw < 1:
                base.paste(scr, (-int(sw * PSW * 1.05), 0))
            scr = base
        fade = 1.0
        if then:
            fade = 1 - ease(seg(t, then[0], then[0] + 0.5))
        if fade > 0:
            cx = PHONE_CX
            x, y = cx - PDW // 2, (H - PDH) // 2
            layer = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
            sh, pad = pa["shadow"]
            layer.alpha_composite(sh, (x - pad, y - pad))
            layer.alpha_composite(pa["device"], (x, y))
            layer.paste(scr, (x + PBZ, y + PBZ), pa["screen"])
            d = ImageDraw.Draw(layer)
            iw, ih = round(PSW * 0.3), round(PSW * 0.085)
            ix, iy = x + PBZ + (PSW - iw) // 2, y + PBZ + 12
            d.rounded_rectangle((ix, iy, ix + iw, iy + ih), ih // 2, fill=(4, 4, 4, 255))
            for tx, ty, t0 in taps:
                tap(layer, x + PBZ + tx * PSW, y + PBZ + ty * PSH, t, t0)
            if fade < 1:
                layer.putalpha(layer.getchannel("A").point(lambda a: int(a * fade)))
            canvas.alpha_composite(layer)
        if then and t > then[0]:
            q = ease(seg(t, then[0] + 0.15, then[0] + 0.75))
            card_ = mock(then[1], CARD_W)
            sc = 0.94 + 0.06 * q
            v = card_.resize((int(card_.width * sc), int(card_.height * sc)), Image.LANCZOS)
            layer = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
            x, y = DESK_X + (CW - v.width) // 2, (H - v.height) // 2
            sh, pad = shadow_for(v.size)
            layer.alpha_composite(sh, (x - pad, y - pad))
            layer.paste(v, (x, y), mask_for(v.size))
            layer.putalpha(layer.getchannel("A").point(lambda a: int(a * q)))
            canvas.alpha_composite(layer)
    sc_ = Scene(6.0, draw, cap, "phone")
    sc_.then_at = then[0] if then else None
    return sc_

# Told by the designer: one narrator, no character captions. add-voice reads every line in this voice.
NARRATOR_VOICE = "Rishi"
FULL = (0.5, 0.0, 1.0)

def cart_abandonment():
    return [
        card("Meet Karthik. He runs Leaf & Loom, a home decor store on WooCommerce. Shoppers fill their carts, reach checkout and disappear."),
        screen("full/dashboard", [(0, FULL)],
               "So he opens the Dashboard. Six numbers show what's at risk and what came back."),
        screen("full/dashboard", [(0, FULL), (0.3, (0.5, 0.45, 1.0))],
               "Below them, one chart compares the two, day by day."),
        screen("full/email-list", [(0, FULL), (1.6, (0.655, 0.2, 1.45))],
               "Next, his follow-up emails. Each one shows how many were sent, opened and clicked, so he knows which one brings shoppers back.", [(0.924, 0.165, 6.4)]),
        screen("email-drawer", [(0, FULL), (1.8, (0.73, 0.25, 1.75))],
               "He opens the first email in a drawer, with the list still behind it."),
        screen("full/rule-engine", [(0, (0.73, 0.1, 1.75)), (2.0, (0.73, 0.22, 1.75))],
               "He sets it to go out after thirty minutes, and adds a rule so it only reaches the right shoppers.", [(0.954, 0.166, 4.0)]),
        screen("full/popups-list", [(0, FULL), (1.6, (0.63, 0.16, 1.4))],
               "Last, the email popup. He keeps it optional, and the list counts how many shoppers say no thanks."),
        phone([(0, "product"), (4.1, "popup")],
              "Now meet Rohan, who's shopping at Leaf & Loom. He adds a lamp to his cart, and the popup asks for his email.",
              [(0.5, 0.803, 3.7)]),
        phone([(0, "popup"), (2.6, "browse")],
              "He isn't ready to share it, so he closes the popup and keeps browsing.", [(0.889, 0.28, 2.1)]),
        phone([(0, "checkout-empty"), (2.2, "checkout-half"), (3.1, "checkout-typed")],
              "At checkout he types his email, then gets distracted and closes the tab. The plugin marks his cart as abandoned.",
              close_at=5.7, then=(7.0, "abandoned")),
        phone([(0, "lockscreen"), (4.6, "mail")],
              "Thirty minutes later, Karthik's email goes out with a link back to the cart.", [(0.5, 0.44, 4.2)]),
        phone([(0, "mail"), (1.7, "restored"), (4.1, "thanks")],
              "One click brings everything back, and this time Rohan buys the lamp.", [(0.35, 0.469, 1.2), (0.5, 0.74, 3.6)]),
        screen("full/email-report", [(0, FULL), (1.4, (0.677, 0.2, 1.55))],
               "Back in the admin, Karthik can search, filter and export every cart from one report.", [(0.69, 0.164, 3.0)]),
        screen("full/email-logs", [(0, FULL), (2.0, (0.5, 0.62, 1.0))],
               "Opening a cart shows the emails it got, the addresses and every item in it."),
        screen("full/dashboard", [(0, FULL), (1.0, (0.735, 0.12, 1.9))],
               "And on the Dashboard, every sale that came back adds to his recovered revenue."),
        card("Karthik can see which emails bring sales back, and Rohan got his lamp. That's the recovery plugin I designed."),
    ]

def modern_cart():
    panel_top, panel_mid, panel_low = (0.87, 0.16, 2.0), (0.87, 0.36, 2.0), (0.87, 0.5, 2.0)
    return [
        card("Meet Vikram. He runs DNK, a clothing store on WooCommerce. He wants a better cart, and he doesn't write code."),
        screen("full/general", [(0, FULL), (1.8, (0.3, 0.2, 1.5))],
               "He opens ModernCart's settings. Every tab has one job, so he knows where to look.", [(0.07, 0.133, 3.6)]),
        screen("full/general", [(0, (0.3, 0.2, 1.5)), (0.3, (0.6, 0.28, 1.5))],
               "In General, the choices that matter most come first, each with a line explaining it."),
        screen("full/text-label", [(0, (0.6, 0.25, 1.5)), (2.0, (0.6, 0.85, 1.5))],
               "In Text Label, every line shoppers read is already written. He only changes what doesn't sound like DNK."),
        screen("full/floating", [(0, FULL), (1.8, (0.6, 0.25, 1.5))],
               "The floating cart icon stays on screen around the store, so it gets a tab of its own. He keeps it at the bottom right.", [(0.83, 0.174, 5.6)]),
        screen("full/styling", [(0, FULL), (1.6, (0.6, 0.24, 1.5))],
               "In Styling, every colour has a reset button, so trying something bold never feels risky.", [(0.888, 0.204, 3.2)]),
        screen("full/cart-empty", [(0, FULL)],
               "Now meet Arjun, who's shopping at DNK. He opens the cart before adding anything."),
        screen("full/cart-empty", [(0, FULL), (0.3, panel_mid)],
               "It's empty, so it suggests a belt he might like. One click adds it.", [(0.868, 0.467, 4.0)]),
        screen("slideout-full", [(0, FULL), (0.8, panel_top)],
               "He adds one more item, and a bar shows how close he is to free shipping."),
        screen("slideout-full", [(0, panel_top), (0.3, panel_low)],
               "Below his items, a few suggestions keep him browsing."),
        screen("full/coupon-link", [(0, panel_low)],
               "Shipping, tax and savings are all listed before he pays, so nothing comes as a surprise."),
        screen([(0, "full/coupon-link"), (2.9, "full/coupon-field"), (5.0, "full/coupon-tag")], [(0, panel_low)],
               "Then he remembers a coupon. A quiet link opens into a field, and his code becomes a tag he can remove anytime.", [(0.79, 0.507, 2.4), (0.973, 0.5, 4.6)]),
        screen([(0, "full/coupon-tag"), (2.5, "mock/mc-checkout")], [(0, panel_low), (2.1, FULL)],
               "One clear button, and he's on his way to checkout.", [(0.868, 0.594, 1.6)]),
        screen("popup-full", [(0, FULL), (0.8, (0.503, 0.31, 1.2))],
               "And if Vikram ever wants the cart in the centre of the page, he can switch it to a popup."),
        card("Vikram set it all up without code, and Arjun filled his cart without leaving the page. That's the ModernCart I designed."),
    ]

S = {"cart-abandonment": cart_abandonment, "modern-cart": modern_cart}[NAME]()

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
    # The fewest lines the column allows, then as narrow as they go, so no line is left short.
    n = len(wrap(text, f, width))
    while width > 200 and len(wrap(text, f, width - 10)) == n and max(f.getlength(l) for l in wrap(text, f, width - 10)) <= width - 10:
        width -= 10
    return wrap(text, f, width)

def narration(canvas, sc, lt):
    """Beside the window: the picture and name, then the line. On the opening and closing cards: centred."""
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
        x = NARR_X
        if sc.tag == "phone":
            k = ease(seg(lt, sc.then_at, sc.then_at + 0.6)) if sc.then_at is not None else 0.0
            x = round(NARR_X_P + (NARR_X - NARR_X_P) * k)  # moves aside for the report card, which takes the dashboard's place
        y = (H - block_h) // 2 - 13  # the line box sits a little low; this puts the words on the window's middle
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

# ---------- timing ----------
# scripts/dialogue/<name>-timing.json holds each scene's length, fitted to the stand-in voice with --fit, or to the recording once there is one.
TIMING = os.path.join(DIALOGUE, f"{NAME}-timing.json")
if "--fit" in args:
    durs = []
    for sc in S:
        f = tempfile.mktemp(suffix=".aiff")
        subprocess.run(["say", "-v", NARRATOR_VOICE, "-r", "175", "-o", f, sc.cap], check=True)
        n = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]))
        durs.append(round(max(4.2, n + (1.9 if not sc.tag else 1.35)), 1))
    json.dump({"durations": durs}, open(TIMING, "w"))
if os.path.exists(TIMING):
    for sc, d in zip(S, json.load(open(TIMING))["durations"]):
        sc.dur = d

# The window and the text are centred as one group, on the width the text really takes.
_ws = [max(F_NARR.getlength(l) for l in wrap_even(sc.cap, F_NARR, NARR_W)) for sc in S if sc.tag]
_tw = (sum(_ws) / len(_ws) + max(_ws)) / 2
DESK_X = round((W - (CW + CGAP + _tw)) / 2)
NARR_X = DESK_X + CW + CGAP
# Rohan's phone and his lines are centred together the same way, on the phone's narrower width.
PGAP = 100
PHONE_X = round((W - (PDW + PGAP + _tw)) / 2)
PHONE_CX = PHONE_X + PDW // 2
NARR_X_P = PHONE_X + PDW + PGAP
CARD_W = CW  # the report card that replaces the phone fills the dashboard window's place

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
    if "--fit" in args:
        print("total", round(TOTAL, 1), [sc.dur for sc in S]); sys.exit()
    if "--script" in args:
        mm = lambda s: f"{int(s) // 60}:{int(s) % 60:02d}"
        rows = "\n".join(f"| {mm(a)} | {sc.cap} |" for a, sc in zip(starts, S))
        title = {"cart-abandonment": "Cart Abandonment Recovery", "modern-cart": "ModernCart"}[NAME]
        open(os.path.join(DIALOGUE, f"{NAME}-voiceover.md"), "w").write(f"""# {title} walkthrough, voiceover script

Read as yourself, the designer. Times are where each line starts in the video. Repeats and pauses are fine, the best take of each line is kept and the scenes are fitted to your recording.

| Starts | Line |
|---|---|
{rows}

Total length: {mm(TOTAL)}. The lines live in scripts/cart-videos.py; change them there, then run it with --fit and --script again.

To use a recording: put its scene lengths in scripts/dialogue/{NAME}-timing.json, then run
`python3 scripts/cart-videos.py {NAME} public/assets/videos/{NAME}-walkthrough.mp4 --voice RECORDING.m4a`.
""")
        sys.exit()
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

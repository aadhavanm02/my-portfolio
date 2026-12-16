# Draws the cover image shown on each Final Solution video before it plays: the logo on top,
# a two-line heading with the product name in the brand colour, and three phones, the middle one larger.
# Usage: python3 scripts/video-covers.py expenzo [OUT.webp], or "all" [OUTDIR]
import math, sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

W, H = 2560, 1440
K = W / 1920  # the layout below is written for 1920 x 1080
FONT = "public/fonts/figtree-latin.woff2"


def font(size, weight="ExtraBold"):
    f = ImageFont.truetype(FONT, round(size * K))
    f.set_variation_by_name(weight)
    return f


def background(base, glow):
    # Dark, with soft brand glows from the lower corners and a faint grid of small plus signs.
    small = Image.new("RGB", (W // 8, H // 8))
    px = small.load()
    for y in range(small.height):
        for x in range(small.width):
            u, v = x / small.width, y / small.height
            k = 0.0
            for cx, cy, r, a in ((0.04, 1.08, 0.55, 0.9), (0.97, 1.02, 0.58, 0.9), (0.5, 1.3, 0.5, 0.4)):
                d = math.hypot((u - cx) * 1.6, v - cy) / r
                k = max(k, a * max(0.0, 1 - d) ** 1.6)
            px[x, y] = tuple(round(base[i] + (glow[i] - base[i]) * k) for i in range(3))
    bg = small.resize((W, H), Image.BICUBIC).filter(ImageFilter.GaussianBlur(6))
    grid = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(grid)
    step, arm = round(46 * K), round(4 * K)
    for y in range(step // 2, H, step):
        for x in range(step // 2, W, step):
            d.line((x - arm, y, x + arm, y), fill=255, width=2)
            d.line((x, y - arm, x, y + arm), fill=255, width=2)
    fade = Image.new("L", (W, H))
    fp = fade.load()
    for y in range(H):
        for x in range(0, W, 8):
            r = math.hypot((x / W - 0.5) * 1.2, y / H - 0.3)
            val = round(255 * max(0.0, 1 - r * 1.5) * 0.06)
            for i in range(8):
                if x + i < W:
                    fp[x + i, y] = val
    bg = Image.composite(Image.new("RGB", (W, H), (255, 255, 255)), bg, ImageChops.multiply(grid, fade))
    noise = Image.effect_noise((W, H), 64).point(lambda v: max(0, min(255, 128 + (v - 128) * 3 // 64)))
    return Image.merge("RGB", [ImageChops.add(ch, noise, 1, -128) for ch in bg.split()]).convert("RGBA")


def phone(screen_path, width, bar=False):
    # An iPhone drawn around a screen image: a dark body with a thin rim, rounded screen, and the island.
    S = 2  # drawn at twice the size, then reduced, for smooth corners
    sw = round(width * S)
    scr = Image.open(screen_path).convert("RGB")
    if bar:
        # A screen cut from a page has no status bar: give it a white one with the time, so the island sits clear.
        top = round(scr.width * 0.13)
        padded = Image.new("RGB", (scr.width, scr.height + top), (255, 255, 255))
        padded.paste(scr, (0, top))
        f = ImageFont.truetype(FONT, round(scr.width * 0.042)); f.set_variation_by_name("SemiBold")
        ImageDraw.Draw(padded).text((scr.width * 0.13, top * 0.55), "9:41", font=f, fill=(20, 20, 20), anchor="lm")
        scr = padded
    if scr.height / scr.width > 2.17:
        scr = scr.crop((0, 0, scr.width, round(scr.width * 2.17)))
    sh = round(scr.height * sw / scr.width)
    scr = scr.resize((sw, sh), Image.LANCZOS)
    bz = round(sw * 0.035)
    pw, ph = sw + 2 * bz, sh + 2 * bz
    out = Image.new("RGBA", (pw, ph), (0, 0, 0, 0))
    d = ImageDraw.Draw(out)
    rad = round(pw * 0.15)
    d.rounded_rectangle((0, 0, pw - 1, ph - 1), rad, fill=(58, 60, 64))
    d.rounded_rectangle((3 * S, 3 * S, pw - 1 - 3 * S, ph - 1 - 3 * S), rad - 3 * S, fill=(12, 12, 14))
    mask = Image.new("L", (sw, sh), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, sw - 1, sh - 1), rad - bz, fill=255)
    out.paste(scr, (bz, bz), mask)
    iw, ih = round(sw * 0.26), round(sw * 0.072)
    d.rounded_rectangle(((pw - iw) // 2, bz + round(sw * 0.03), (pw + iw) // 2, bz + round(sw * 0.03) + ih), ih // 2, fill=(0, 0, 0))
    return out.resize((pw // S, ph // S), Image.LANCZOS)


def place(canvas, ph, cx, top, angle=0.0, soft=True):
    # Phones get a soft shadow; windows and cards only a thin, tight edge, so no dark haze spreads on the background.
    if angle:
        ph = ph.rotate(angle, expand=True, resample=Image.BICUBIC)
    x = round(cx - ph.width / 2)
    shadow = Image.new("RGBA", ph.size, (0, 0, 0, 0))
    if soft:
        shadow.putalpha(ph.getchannel("A").point(lambda v: v * 0.55))
        shadow = shadow.filter(ImageFilter.GaussianBlur(round(24 * K)))
        canvas.alpha_composite(shadow, (x, round(top + 18 * K)))
    else:
        pad = round(6 * K)
        big = Image.new("RGBA", (ph.width + 2 * pad, ph.height + 2 * pad), (0, 0, 0, 0))
        a = Image.new("L", big.size, 0)
        a.paste(ph.getchannel("A").point(lambda v: v * 0.35), (pad, pad))
        big.putalpha(a.filter(ImageFilter.GaussianBlur(round(4 * K))))
        canvas.alpha_composite(big, (x - pad, round(top) - pad + round(3 * K)))
    canvas.alpha_composite(ph, (x, round(top)))


def browser(screen_path, width, url):
    # A dark browser window: a top bar with three dots and the address, then the page.
    S = 2
    w = round(width * S)
    scr = Image.open(screen_path).convert("RGB")
    sh = round(scr.height * w / scr.width)
    scr = scr.resize((w, sh), Image.LANCZOS)
    bar = round(w * 0.034)
    out = Image.new("RGBA", (w, bar + sh), (0, 0, 0, 0))
    mask = Image.new("L", out.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, w - 1, out.height - 1), round(w * 0.012), fill=255)
    body = Image.new("RGBA", out.size, (32, 32, 36, 255))
    body.paste(scr, (0, bar))
    d = ImageDraw.Draw(body)
    r = round(bar * 0.16)
    for i, col in enumerate(((255, 95, 87), (254, 188, 46), (40, 200, 64))):
        cx = round(bar * 0.6 + i * bar * 0.5)
        d.ellipse((cx - r, bar / 2 - r, cx + r, bar / 2 + r), fill=col)
    pw = round(w * 0.36)
    d.rounded_rectangle(((w - pw) / 2, bar * 0.2, (w + pw) / 2, bar * 0.8), round(bar * 0.3), fill=(52, 52, 58))
    f = ImageFont.truetype(FONT, round(bar * 0.36)); f.set_variation_by_name("Medium")
    d.text((w / 2, bar / 2), url, font=f, fill=(176, 176, 184), anchor="mm")
    out.paste(body, (0, 0), mask)
    return out.resize((out.width // S, out.height // S), Image.LANCZOS)


def card(screen_path, width, crop=None):
    # A screenshot as a floating card with rounded corners.
    S = 2
    scr = Image.open(screen_path).convert("RGB")
    if crop:
        scr = scr.crop(crop)
    w = round(width * S)
    scr = scr.resize((w, round(scr.height * w / scr.width)), Image.LANCZOS)
    mask = Image.new("L", scr.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, scr.width - 1, scr.height - 1), round(w * 0.03), fill=255)
    out = Image.new("RGBA", scr.size, (0, 0, 0, 0))
    out.paste(scr, (0, 0), mask)
    return out.resize((scr.width // S, scr.height // S), Image.LANCZOS)


def logo_image(path, height):
    im = Image.open(path).convert("RGBA")
    return im.resize((round(im.width * height / im.height), height), Image.LANCZOS)


def centered(d, text_parts, y, f):
    # text_parts: [(text, colour)], drawn as one centred line.
    total = sum(f.getlength(t) for t, _ in text_parts)
    x = (W - total) / 2
    for t, col in text_parts:
        d.text((x, y), t, font=f, fill=col, anchor="ls")
        x += f.getlength(t)


def expenzo_mark(size):
    # A small "e" mark in a rounded square, in the brand green.
    S = 4
    s = size * S
    im = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, s - 1, s - 1), round(s * 0.28), fill=(63, 110, 78))
    f = ImageFont.truetype(FONT, round(s * 0.92))
    f.set_variation_by_name("Bold")
    # Centred by the letter's own outline, not the font's line box.
    bb = d.textbbox((0, 0), "e", font=f)
    d.text(((s - (bb[2] - bb[0])) / 2 - bb[0], (s - (bb[3] - bb[1])) / 2 - bb[1]), "e", font=f, fill=(255, 255, 255))
    return im.resize((size, size), Image.LANCZOS)


A = "public/assets/"
COVERS = {
    "expenzo": dict(
        base=(8, 13, 10), glow=(34, 78, 50), accent=(132, 206, 156),
        lines=[[("Turn Every Receipt Into a", None)], [("GST-Ready File With ", None), ("Expenzo", "accent")]],
        size=104, line_y=250, line_gap=114,
        brand="Expenzo", mark=expenzo_mark,
        items=[("phone", A + "expenzo/analytics.webp", 560, 452, 410, 7), ("phone", A + "expenzo/record.webp", 1360, 452, 410, -7),
               ("phone", A + "expenzo/home.webp", 960, 396, 470, 0)],
    ),
    "superfans": dict(
        base=(12, 8, 24), glow=(78, 38, 150), accent=(184, 150, 255),
        lines=[[("Let Fans Watch and Shop", None)], [("In One Feed With ", None), ("Superfans", "accent")]],
        logo=A + "../../scripts/cover-logos/superfans.png", logo_h=78,
        items=[("browser", A + "superfans/d-single.webp", 960, 446, 1240, 0, "superfans.io/dashboard"),
               ("phone", A + "superfans/p-feed.webp", 300, 560, 340, 6),
               ("phone", A + "superfans/pdp-full.webp", 1620, 560, 340, -6)],
    ),
    "cart-abandonment": dict(
        base=(14, 11, 10), glow=(92, 34, 14), accent=(255, 140, 96),
        lines=[[("Win Back Lost Sales With", None)], [("Cart Abandonment Recovery", "accent")]],
        logo=A + "../../scripts/cover-logos/cart-abandonment.png", logo_h=70,
        items=[("browser", A + "cart-abandonment/dashboard-overview.webp", 960, 446, 1240, 0, "leafandloom.com/wp-admin"),
               ("card", A + "cart-abandonment/popup-preview.webp", 470, 760, 520, 5),
               ("card", A + "cart-abandonment/email-report-top.webp", 1450, 800, 600, -4, (0, 0, 1240, 720))],
    ),
    "modern-cart": dict(
        base=(14, 11, 10), glow=(92, 34, 14), accent=(255, 140, 96),
        lines=[[("Help Shoppers Add More", None)], [("Before Checkout With ", None), ("ModernCart", "accent")]],
        logo=A + "../../scripts/cover-logos/modern-cart.png", logo_h=72,
        items=[("browser", A + "modern-cart/live-preview.webp", 960, 446, 1240, 0, "dnk-store.com/wp-admin"),
               ("card", A + "modern-cart/popup-items.webp", 440, 740, 500, 5),
               ("card", A + "modern-cart/styling-colors.webp", 1480, 820, 520, -4)],
    ),
}


def build(name, out=None):
    c = COVERS[name]
    im = background(c["base"], c["glow"])
    d = ImageDraw.Draw(im)
    # Logo on top.
    top = round(52 * K)
    if "mark" in c:
        mark = c["mark"](round(64 * K))
        fb = font(62, "Bold")
        gap = round(16 * K)
        total = mark.width + gap + fb.getlength(c["brand"])
        x = round((W - total) / 2)
        im.alpha_composite(mark, (x, top))
        d.text((x + mark.width + gap, top + mark.height / 2), c["brand"], font=fb, fill=(255, 255, 255), anchor="lm")
    else:
        lg = logo_image(c["logo"], round(c["logo_h"] * K))
        im.alpha_composite(lg, (round((W - lg.width) / 2), top + round((64 - c["logo_h"]) / 2 * K)))
    # Heading, shrunk if a line would run too wide.
    size = c.get("size", 118)
    while max(font(size).getlength("".join(t for t, _ in line)) for line in c["lines"]) > 1680 * K:
        size -= 2
    fh = font(size)
    for i, line in enumerate(c["lines"]):
        parts = [(t, c["accent"] if col == "accent" else (255, 255, 255)) for t, col in line]
        centered(d, parts, round((c.get("line_y", 262) + i * c.get("line_gap", 128)) * K), fh)
    # Mockups, back to front.
    for it in c["items"]:
        kind, src, cx, top_, width, angle = it[:6]
        if kind == "phone":
            el = phone(src, round(width * K), bar=len(it) > 6 and it[6] == "bar")
        elif kind == "browser":
            el = browser(src, round(width * K), it[6])
        else:
            el = card(src, round(width * K), it[6] if len(it) > 6 else None)
        place(im, el, round(cx * K), round(top_ * K), angle, soft=kind == "phone")
    path = out or "public/assets/videos/" + name + "-walkthrough.webp"
    im.convert("RGB").save(path, quality=88)
    print("saved", path)


if __name__ == "__main__":
    # python3 scripts/video-covers.py NAME [OUT]   or   all [OUTDIR]
    if sys.argv[1] == "all":
        for n in COVERS:
            build(n, (sys.argv[2] + "/" + n + ".webp") if len(sys.argv) > 2 else None)
    else:
        build(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None)

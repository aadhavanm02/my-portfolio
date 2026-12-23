# Renders the silent, looping overview animations at the top of the case studies from the screenshots in public/assets.
# Usage: python3 scripts/overview-tours.py <cart-abandonment|superfans|expenzo|dreamteam> OUT.mp4 [--sheet SHEET.png]
# Also saves the first frame next to the video as a .jpg poster. --sheet saves one frame a second and skips the video.
# cart-abandonment and superfans: a cursor clicks through the dashboard. expenzo: four phones tell one story, left to right.
import math, subprocess, sys
from PIL import Image, ImageDraw, ImageFilter

NAME, OUT = sys.argv[1], sys.argv[2]
SHEET = sys.argv[sys.argv.index("--sheet") + 1] if "--sheet" in sys.argv else None
FPS = 30
ASSETS = "public/assets/"

def ease(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)

def rounded(size, r, ss=3):
    m = Image.new("L", (size[0] * ss, size[1] * ss), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, size[0] * ss - 1, size[1] * ss - 1), r * ss, fill=255)
    return m.resize(size, Image.LANCZOS)

# ---------- output ----------
class Writer:
    def __init__(self, size):
        self.size, self.n, self.thumbs, self.p = size, 0, [], None
        if not SHEET:
            self.p = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "%dx%d" % size, "-r", str(FPS), "-i", "-",
                "-c:v", "libx264", "-preset", "slow", "-crf", "21", "-pix_fmt", "yuv420p", "-movflags", "+faststart", OUT], stdin=subprocess.PIPE)
    def add(self, im):
        if SHEET:
            if self.n % FPS == 0:
                self.thumbs.append(im().resize((self.size[0] * 2 // 5, self.size[1] * 2 // 5), Image.LANCZOS))
        else:
            im = im()
            if self.n == 0:
                im.save(OUT.rsplit(".", 1)[0] + ".jpg", quality=88)
            self.p.stdin.write(im.tobytes())
        self.n += 1
    def close(self):
        print("%.1f seconds" % (self.n / FPS))
        if SHEET:
            w, h = self.thumbs[0].size; cols = 4
            s = Image.new("RGB", (w * cols, h * math.ceil(len(self.thumbs) / cols)), "#888")
            for i, t in enumerate(self.thumbs):
                s.paste(t, (i % cols * w, i // cols * h))
            s.save(SHEET)
        else:
            self.p.stdin.close(); self.p.wait()

# ---------- dashboard with a cursor ----------
def make_cursor(k):
    pts = [(0, 0), (0, 17), (4, 13.4), (6.6, 19.4), (9.4, 18.2), (6.8, 12.4), (12, 12)]
    ss = 4; s = k * ss; pad = 6 * ss
    im = Image.new("RGBA", (round(13 * s) + pad * 2, round(21 * s) + pad * 2), (0, 0, 0, 0))
    p = [(x * s + pad, y * s + pad) for x, y in pts]
    sh = Image.new("RGBA", im.size, (0, 0, 0, 0)); ImageDraw.Draw(sh).polygon([(x, y + 1.5 * ss) for x, y in p], fill=(0, 0, 0, 90))
    im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(2 * ss)))
    d = ImageDraw.Draw(im); d.line(p + p[:2], fill=(255, 255, 255, 255), width=round(1.9 * s), joint="curve"); d.polygon(p, fill=(17, 17, 17, 255))
    return im.resize((im.width // ss, im.height // ss), Image.LANCZOS)

class Tour:
    """One browser window. base is the page, layers sit on top of it, and the cursor sits on top of everything."""
    def __init__(self, view, out, base, cursor, nav=0):
        self.view, self.out, self.base, self.nav = view, out, base, nav
        self.scroll, self.layers, self.cur, self.press = 0, [], list(cursor), 0
        self.w = Writer(out); self.cursor = make_cursor(1.5 * view[0] / 1546); self._page = None
    def page(self):
        key = (id(self.base), self.scroll, tuple((id(i), round(x, 1), round(y, 1), round(a, 3)) for i, x, y, a in self.layers))
        if self._page and self._page[0] == key:
            return self._page[1]
        W, H = self.view
        s = round(self.scroll)
        v = self.base.crop((0, s, W, s + H))
        if s and self.nav:
            v.paste(self.base.crop((0, 0, W, self.nav)), (0, 0))
        for im, x, y, a in self.layers:
            if a <= 0:
                continue
            m = im.getchannel("A")
            v.paste(im.convert("RGB"), (round(x), round(y)), m if a >= 1 else m.point(lambda p, a=a: round(p * a)))
        self._page = (key, v)
        return v
    def emit(self, page=None):
        def draw():
            v = (page or self.page()).copy()
            c = self.cursor
            if self.press:
                k = 1 - 0.14 * self.press
                c = c.resize((round(c.width * k), round(c.height * k)), Image.LANCZOS)
            v.paste(c, (round(self.cur[0]) - 6, round(self.cur[1]) - 6), c)
            return v.resize(self.out, Image.LANCZOS)
        self.w.add(draw)
    def hold(self, sec):
        for _ in range(round(sec * FPS)):
            self.emit()
    def move(self, x, y, sec=0.75):
        x0, y0 = self.cur; n = round(sec * FPS)
        bend = min(40, 0.06 * math.hypot(x - x0, y - y0))
        for i in range(1, n + 1):
            k = ease(i / n); b = math.sin(math.pi * k) * bend
            self.cur = [x0 + (x - x0) * k, y0 + (y - y0) * k + b]
            self.emit()
    def click(self):
        for p in (0.5, 1, 1, 0.6, 0.2, 0):
            self.press = p; self.emit()
    def to(self, base=None, layers=None, sec=0.2):
        """Crossfades to another page or set of layers."""
        old = self.page().copy()
        if base is not None:
            self.base, self.scroll, self.layers = base, 0, []
        if layers is not None:
            self.layers = layers
        n = round(sec * FPS)
        for i in range(1, n + 1):
            self.emit(Image.blend(old, self.page(), ease(i / n)))
    def scroll_to(self, y, sec):
        y0 = self.scroll; n = round(sec * FPS)
        for i in range(1, n + 1):
            self.scroll = y0 + (y - y0) * ease(i / n); self.emit()
    def animate(self, fn, sec):
        n = round(sec * FPS)
        for i in range(1, n + 1):
            self.layers = fn(ease(i / n)); self.emit()

def floating(im, box, r, blur=10, alpha=46, pad=28):
    """A menu, toast or popup cut out of a screenshot, with its own soft shadow. Returns a layer."""
    x0, y0, x1, y1 = box; w, h = x1 - x0, y1 - y0
    mask = rounded((w, h), r)
    a = Image.new("L", (w + pad * 2, h + pad * 2), 0); a.paste(mask, (pad, pad + 4))
    a = a.filter(ImageFilter.GaussianBlur(blur)).point(lambda v: v * alpha // 255)
    out = Image.new("RGBA", a.size, (16, 16, 24, 0)); out.putalpha(a)
    cut = im.crop(box).convert("RGBA"); cut.putalpha(mask)
    out.alpha_composite(cut, (pad, pad))
    return (out, x0 - pad, y0 - pad, 1)

def dim(size, alpha):
    return (Image.new("RGBA", size, (0, 0, 0, round(255 * alpha))), 0, 0, 1)

def lift(layer, k, dy=14):
    im, x, y, _ = layer
    return (im, x, y + dy * (1 - k), k)

# ---------- Cart Abandonment ----------
def cart_abandonment():
    A = ASSETS + "cart-abandonment/"
    def load(n):
        im = Image.open(A + n + ".webp").convert("RGB")
        return im if im.width == 2000 else im.resize((2000, round(im.height * 2000 / im.width)), Image.LANCZOS)
    dash, emails_raw, drawer_raw = load("full/dashboard"), load("full/email-list"), load("email-drawer")
    reports_raw, menu_raw = load("full/email-report"), load("full/topbar-live")
    hook, settings_raw = load("full/integrations-webhook"), load("full/settings-general")
    V = (2000, 1248)

    # The list without its Edit tooltip, which then shows on hover.
    emails = emails_raw.copy()
    emails.paste(emails_raw.getpixel((1800, 262)), (1812, 272, 1880, 295))
    emails.paste(emails_raw.crop((1780, 294, 1782, 320)).resize((68, 26)), (1812, 294))
    tip = (emails_raw.crop((1812, 272, 1880, 322)).convert("RGBA"), 1812, 272, 1)
    # The report without the open status filter.
    reports = menu_raw.copy(); reports.paste(reports_raw.crop((380, 94, 600, 240)), (380, 94))
    rep_menu = floating(menu_raw, (416, 98, 536, 189), 8)
    filt_menu = floating(reports_raw, (1250, 228, 1493, 395), 10)
    # Settings without the toast, which then slides in.
    settings = settings_raw.copy(); bg = settings_raw.getpixel((1300, 120))
    settings.paste(settings_raw.crop((1300, 100, 1302, 276)).resize((350, 176)), (1390, 100))
    settings.paste(bg, (1740, 100, 2000, 276))
    settings.paste(settings_raw.crop((603, 210, 632, 276)).transpose(Image.FLIP_LEFT_RIGHT), (1737, 210))
    toast = floating(settings_raw, (1442, 129, 1963, 235), 12)

    DX = 907
    drawer = (drawer_raw.crop((DX, 0, 2000, V[1])).convert("RGBA"), DX, 0, 1)
    def drawer_at(k):
        return [(dim(V, 0.64)[0], 0, 0, k), (drawer[0], DX + (2000 - DX) * (1 - k), 0, 1)]

    T = Tour(V, (1600, 998), dash, (1180, 640), nav=93)
    T.hold(1.4)
    T.scroll_to(dash.height - V[1], 1.9); T.hold(1.3)
    T.scroll_to(0, 1.2); T.hold(0.2)
    T.move(311, 50); T.click(); T.to(emails); T.hold(0.6)
    T.move(1848, 334, 0.9); T.to(layers=[tip], sec=0.1); T.hold(0.35); T.click()
    T.animate(drawer_at, 0.4); T.hold(1.5)
    T.move(1829, 52, 0.7); T.click(); T.animate(lambda k: drawer_at(1 - k), 0.35); T.layers = []; T.hold(0.3)
    T.move(462, 50, 1.0); T.animate(lambda k: [lift(rep_menu, k, -8)], 0.15); T.hold(0.35)
    T.move(480, 124, 0.35); T.hold(0.15); T.click(); T.to(reports); T.hold(0.9)
    T.move(1370, 194, 0.8); T.click(); T.animate(lambda k: [lift(filt_menu, k, -8)], 0.15); T.hold(0.4)
    T.move(1330, 291, 0.4); T.hold(0.5); T.click(); T.to(layers=[], sec=0.15); T.hold(0.5)
    T.move(610, 50, 0.9); T.click(); T.to(hook); T.hold(1.8)
    T.move(739, 50, 0.5); T.click(); T.to(settings); T.hold(0.8)
    T.move(1478, 440, 0.8); T.click(); T.hold(0.5)
    T.animate(lambda k: [(toast[0], toast[1] + 60 * (1 - k), toast[2], k)], 0.3); T.hold(1.9)
    T.move(149, 50, 0.9); T.click(); T.to(dash, sec=0.25)
    T.move(1180, 640, 0.8); T.hold(0.2)
    T.w.close()

# ---------- Social Feed ----------
def superfans():
    A = ASSETS + "superfans/"
    load = lambda n: Image.open(A + n + ".webp").convert("RGB")
    post, grid, linked, link_raw = load("d-header"), load("d-grid"), load("d-linked"), load("d-link")
    rep_raw, review_raw, import_raw, feed_settings = load("m-reported"), load("m-review"), load("d-import"), load("m-settings")
    V = (1920, 1428)
    post_menu = floating(load("d-single"), (1572, 342, 1802, 606), 12)
    # Connect Instagram, without the open Add new menu.
    link = link_raw.copy(); link.paste(linked.crop((1580, 130, 1880, 440)), (1580, 130))
    # The moderation table with every menu closed. Covered status chips are copied from rows with the same status.
    queue = rep_raw.copy()
    for row, src in ((2, 4), (3, 4), (7, 4), (6, 1)):
        y, s = 318 + 108 * (row - 1), 318 + 108 * (src - 1)
        queue.paste(rep_raw.crop((1625, s + 2, 1852, s + 110)), (1625, y + 2))
    row_menu = floating(rep_raw, (1635, 510, 1836, 629), 12)
    chip = (rep_raw.crop((1630, 452, 1840, 506)).convert("RGBA"), 1630, 452, 1)
    picker = floating(import_raw, (432, 92, 1476, 1300), 24, 30, 70, 80)
    review = floating(review_raw, (480, 282, 1440, 1146), 24, 30, 70, 80)
    def modal(m):
        return lambda k: [(dim(V, 0.56)[0], 0, 0, k), lift(m, k, 26)]

    T = Tour(V, (1600, 1190), post, (1120, 900))
    T.hold(1.5)
    T.move(1784, 316, 0.9); T.click(); T.animate(lambda k: [lift(post_menu, k, -8)], 0.15); T.hold(0.4)
    T.move(1690, 375, 0.35); T.move(1690, 508, 0.6); T.hold(0.4)
    T.move(1570, 178, 0.6); T.click(); T.to(grid); T.hold(1.3)
    T.move(735, 178, 0.8); T.click(); T.to(link); T.hold(0.9)
    T.move(1122, 934, 0.8); T.click(); T.to(linked); T.hold(0.8); T.click()
    T.animate(modal(picker), 0.25); T.hold(1.4)
    T.move(1302, 1236, 0.7); T.click(); T.animate(lambda k: modal(picker)(1 - k), 0.2); T.layers = []
    T.to(queue, sec=0.45); T.hold(0.9)
    T.move(1808, 482, 0.9); T.click(); T.animate(lambda k: [(chip[0], chip[1], chip[2], k), lift(row_menu, k, -8)], 0.15); T.hold(0.4)
    T.move(1752, 601, 0.4); T.hold(0.3); T.click(); T.to(layers=[], sec=0.15); T.hold(0.3)
    T.move(700, 372, 0.9); T.click(); T.animate(modal(review), 0.25); T.hold(1.8)
    T.move(1340, 1082, 0.7); T.hold(0.4); T.move(1398, 338, 0.6); T.click(); T.animate(lambda k: modal(review)(1 - k), 0.2); T.layers = []; T.hold(0.2)
    T.move(1752, 100, 0.6); T.click(); T.to(feed_settings); T.hold(0.6)
    T.move(1818, 286, 0.6); T.hold(1.2)
    T.move(190, 654, 0.9); T.click(); T.to(post, sec=0.25)
    T.move(1120, 900, 0.8); T.hold(0.2)
    T.w.close()

# ---------- Expenzo ----------
def expenzo():
    A = ASSETS + "expenzo/"
    hero = Image.open(A + "hero.webp").convert("RGB")
    SW, SH, TOP, LEFT, STEP = 484, 1049, 225, 94, 576
    raw = {}
    def scr(n):
        if n not in raw:
            im = Image.open(A + n + ".webp").convert("RGB")
            raw[n] = im.resize((SW, SH), Image.LANCZOS)
        return raw[n]
    import expenzo_receipt  # the bill, and the camera that scans it
    white = Image.new("RGB", (SW, SH), "white")

    def marked(ticks):
        im = scr("export").copy(); ss = 4
        for kind, x, y in ticks:
            cx, cy = x * SW, y * SH; R = 14
            t = Image.new("RGBA", (R * 2 * ss, R * 2 * ss), (0, 0, 0, 0)); d = ImageDraw.Draw(t); c = R * ss
            if kind == "radio":
                d.ellipse((c - 6 * ss, c - 6 * ss, c + 6 * ss, c + 6 * ss), fill=(34, 34, 34))
            else:
                d.rounded_rectangle((c - 12.5 * ss, c - 12.5 * ss, c + 12.5 * ss, c + 12.5 * ss), 2 * ss, fill=(34, 34, 34))
                d.line((c - 6 * ss, c, c - 1.5 * ss, c + 5 * ss, c + 7 * ss, c - 6 * ss), fill="white", width=round(2.6 * ss), joint="curve")
            t = t.resize((R * 2, R * 2), Image.LANCZOS); im.paste(t, (round(cx) - R, round(cy) - R), t)
        return im
    M = [("radio", 0.0655, 0.4245), ("check", 0.9395, 0.548), ("check", 0.9395, 0.6355)]
    for i in range(1, 4):
        raw["export%d" % i] = marked(M[:i])

    # Each phone: (time, screen, how it arrives). Only one phone is busy at a time, so the eye can follow.
    # fade: crossfades. flash: the camera shutter. push: slides in from the right. fill: wipes down, the fields filling in.
    LOOP = 24.4
    CAM = 2.0  # when the camera opens
    P = [
        [(0, "home", "fade"), (CAM, "camera", "fade"), (5.4, "home", "flash"), (16.5, "home-updated", "fade"), (LOOP - 0.7, "home", "fade")],
        [(0, "scan-status", "fade"), (5.9, "scanning", "fade"), (8.2, "scan-status", "fade"), (9.3, "scan-done", "fade"), (LOOP - 0.7, "scan-status", "fade")],
        [(0, "record-empty", "fade"), (10.6, "record", "fill"), (12.5, "record-category-sheet", "fade"), (13.7, "add-category", "push"), (15.0, "record-category", "fade"), (LOOP - 0.7, "record-empty", "fade")],
        [(0, "analytics", "fade"), (18.3, "export", "push"), (19.3, "export1", "fade"), (20.0, "export2", "fade"), (20.7, "export3", "fade"), (21.9, "exported", "fade"), (LOOP - 0.7, "analytics", "fade")],
    ]
    DUR = {"fade": 0.28, "flash": 0.45, "push": 0.35, "fill": 1.1}
    TAPS = [
        [(1.6, 0.5, 0.934), (5.0, 0.5, 0.903)],
        [(7.8, 0.5, 0.558), (10.2, 0.5, 0.115)],
        [(12.1, 0.3, 0.777), (13.4, 0.905, 0.505), (14.7, 0.5, 0.938), (16.0, 0.5, 0.938)],
        [(17.9, 0.925, 0.097), (19.3, 0.0655, 0.4245), (20.0, 0.9395, 0.548), (20.7, 0.9395, 0.6355), (21.6, 0.5, 0.938)],
    ]
    def at(n, t):
        return expenzo_receipt.camera(t - CAM).resize((SW, SH), Image.LANCZOS) if n == "camera" else scr(n)
    def screen(i, t):
        cur = scr(P[i][0][1])
        for t0, n, how in P[i][1:]:
            if t < t0:
                break
            k = min(1.0, (t - t0) / DUR[how])
            if n == "camera" and t > 6:
                continue
            new = at(n, t)
            if k >= 1:
                cur = new; continue
            e = ease(k)
            if how == "flash":
                cur = Image.blend(cur, white, min(1, k * 4)) if k < 0.25 else Image.blend(white, new, ease((k - 0.25) / 0.75))
            elif how == "push":
                im = Image.blend(cur, Image.new("RGB", cur.size), 0.18 * e); im.paste(new, (round(SW * (1 - e)), 0)); cur = im
            elif how == "fill":
                soft = 120; edge = round((SH + soft) * e)
                g = Image.new("L", (1, SH)); g.putdata([max(0, min(255, round((edge - y) / soft * 255))) for y in range(SH)])
                cur = Image.composite(new, cur, g.resize((SW, SH)))
            else:
                cur = Image.blend(cur, new, e)
        return cur

    mask = rounded((SW, SH), 61)
    island = Image.new("L", (SW, SH), 0); island.paste(rounded((147, 44), 22), (169, 14))
    def ripple(im, x, y, q):
        R = 70; ss = 2; cx, cy = x * SW, y * SH
        l = Image.new("L", (R * 2 * ss, R * 2 * ss), 0); d = ImageDraw.Draw(l)
        r = (16 + 34 * ease(q)) * ss; d.ellipse((R * ss - r, R * ss - r, R * ss + r, R * ss + r), fill=round(120 * (1 - q) * min(1, q * 8 + 0.2)))
        l = l.resize((R * 2, R * 2), Image.LANCZOS)
        im = im.copy(); im.paste((70, 120, 84), (round(cx) - R, round(cy) - R), l); return im

    w = Writer((1920, 1200)); last = [None, None]
    for f in range(round(LOOP * FPS)):
        t = f / FPS
        def draw():
            out = hero.copy()
            for i in range(4):
                s = screen(i, t)
                for t0, x, y in TAPS[i]:
                    if 0 <= t - t0 < 0.6:
                        s = ripple(s, x, y, (t - t0) / 0.6)
                s = s.copy(); s.paste((0, 0, 0), (0, 0), island)
                out.paste(s, (LEFT + STEP * i, TOP), mask)
            return out.resize((1920, 1200), Image.LANCZOS)
        w.add(draw)
    w.close()

# ---------- Dreamteam pitch ----------
def dreamteam():
    """Uses the captures from scripts/dreamteam-tour.mjs, in the folder named by the DREAMTEAM variable."""
    import json, os
    D = os.environ["DREAMTEAM"] + "/"
    shots = [Image.open(D + "s%d.png" % i).convert("RGB") for i in range(11)]
    k = shots[0].width / 1400
    at = [(x * k, y * k) for x, y in json.load(open(D + "clicks.json"))]
    start = (1000, 700)
    T = Tour(shots[0].size, (1600, 1000), shots[0], start)
    def go(i, sec, before=0.15, after=0.5):
        T.move(*at[i], sec); T.hold(before); T.click(); T.to(shots[i + 1]); T.hold(after)
    T.hold(1.8)
    go(0, 0.9, after=0.5)
    go(1, 0.6, after=1.5)
    go(2, 0.6, after=1.4)
    go(3, 0.7, after=0.6)
    go(4, 0.6, 0.1, 0.35); go(5, 0.35, 0.1, 0.35); go(6, 0.35, 0.1, 0.6)
    go(7, 0.9, after=2.2)
    go(8, 0.9, after=1.0)
    go(9, 1.0, after=2.8)
    T.to(shots[0], sec=0.35); T.move(*start, 0.7); T.hold(0.1)
    T.w.close()

{"dreamteam": dreamteam, "cart-abandonment": cart_abandonment, "superfans": superfans, "expenzo": expenzo}[NAME]()

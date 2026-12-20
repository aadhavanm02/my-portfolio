# The printed bill used in every Expenzo screen, and the camera view that scans it.
# The creased paper and the wooden desk are free photos from Unsplash (unsplash.com/photos/cGA88YXR2og and AD8nr59mr5c).
# The bill's details match what Expenzo fills in on Record Expense. Every name and number on it is made up.
# python3 scripts/expenzo_receipt.py   puts the bill into the screens in public/assets/expenzo (safe to run again)
import math, os
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
PHOTOS = os.path.join(HERE, "assets/expenzo/")
A = os.path.join(HERE, "../public/assets/expenzo/")
BW, BH = 1000, 1140  # the bill, in the same shape as the app's thumbnail
GREEN = (74, 222, 128)

def _f(size, bold=False):
    return ImageFont.truetype("/System/Library/Fonts/Supplemental/%s.ttf" % ("Arial Bold" if bold else "Arial"), size)

def ease(x):
    x = max(0.0, min(1.0, x)); return x * x * (3 - 2 * x)

def make_bill(merchant="SAKTHI COMPANY", date="05 Oct 2024", time="11:50 AM"):
    ink, soft, line = (28, 34, 60), (74, 82, 110), (120, 130, 160)
    p = Image.new("RGB", (BW, BH), "white"); d = ImageDraw.Draw(p)
    def t(x, y, s, size=30, bold=False, fill=ink, anchor="la"):
        d.text((x, y), s, font=_f(size, bold), fill=fill, anchor=anchor)
    L, R = 70, BW - 70
    t(BW / 2, 62, "TAX INVOICE", 26, True, soft, "ma")
    t(BW / 2, 102, merchant, 62 if len(merchant) < 18 else 52, True, ink, "ma")
    t(BW / 2, 180, "Paper and printing supplies", 30, False, soft, "ma")
    t(BW / 2, 222, "GSTIN  35BBJGA8257M2XK", 31, True, ink, "ma")
    d.line((L, 280, R, 280), fill=line, width=3)
    t(L, 304, "Invoice No.", 27, fill=soft); t(L, 338, "1453", 38, True)
    t(BW / 2, 304, "Billed to", 27, fill=soft, anchor="ma"); t(BW / 2, 338, "Ravi S", 38, True, anchor="ma")
    t(R, 304, "Date", 27, fill=soft, anchor="ra"); t(R, 338, date, 38, True, anchor="ra")
    d.rectangle((L, 412, R, 468), fill=(226, 231, 244))
    cols = (L + 18, 560, 735, R - 18)
    for x, s, a in zip(cols, ("Item", "Qty", "Rate", "Amount"), ("la", "ra", "ra", "ra")):
        t(x, 424, s, 29, True, anchor=a)
    rows = (("Art paper, A3 ream", "4", "1,450.00", "5,800.00"), ("Printing ink, black", "2", "1,250.00", "2,500.00"), ("Binding glue, 5 kg", "3", "510.17", "1,530.51"))
    for i, r in enumerate(rows):
        y = 492 + i * 66
        for x, s, a in zip(cols, r, ("la", "ra", "ra", "ra")):
            t(x, y, s, 31, anchor=a)
        d.line((L, y + 50, R, y + 50), fill=(200, 206, 222), width=2)
    for i, (k, v) in enumerate((("Taxable value", "9,830.51"), ("CGST 9%", "884.75"), ("SGST 9%", "884.74"))):
        t(730, 708 + i * 46, k, 29, fill=soft, anchor="ra"); t(R - 18, 708 + i * 46, v, 31, anchor="ra")
    d.rectangle((L, 862, R, 946), fill=(226, 231, 244))
    t(L + 18, 884, "TOTAL", 40, True); t(R - 18, 880, "Rs. 11,600.00", 46, True, anchor="ra")
    t(L, 978, "Paid in cash, " + time, 28, fill=soft); t(L, 1020, "Thank you, visit again", 28, fill=soft)
    # A round shop stamp.
    st = Image.new("RGBA", (190, 190), (0, 0, 0, 0)); s = ImageDraw.Draw(st); c = (86, 74, 176, 190)
    s.ellipse((6, 6, 184, 184), outline=c, width=6); s.ellipse((22, 22, 168, 168), outline=c, width=2)
    s.text((95, 95), "PAID", font=_f(50, True), fill=c, anchor="mm")
    st = st.rotate(14, resample=Image.BICUBIC); p.paste(st, (690, 954), st)
    # Printed on the creased paper, with the creases showing through.
    paper = Image.open(PHOTOS + "paper.webp").convert("RGB").crop((0, 130, 1000, 1270))
    paper = paper.point(lambda v: max(0, min(255, round(248 - (252 - v) * 1.7))))
    return ImageChops.multiply(p.filter(ImageFilter.GaussianBlur(0.6)), paper)

# ---------- camera ----------
_scene = {}
VW, VH = 784, 1700
# The bill as the camera sees it once it is lined up: centre and width on the screen.
CX, CY, BILL_W, TILT = 392, 720, 560, -2.2

def _desk():
    """The bill lying on the desk, larger than the screen so the camera can drift over it."""
    if "desk" not in _scene:
        W, H = 1100, 2060
        desk = Image.open(PHOTOS + "desk.webp").convert("RGB").resize((W * 5 // 4, H), Image.LANCZOS).crop((130, 0, 130 + W, H))
        desk = desk.point(lambda v: min(255, round(v * 1.5 + 8)))
        bill = make_bill().resize((BILL_W, round(BILL_W * BH / BW)), Image.LANCZOS).convert("RGBA")
        bill = bill.rotate(-TILT, expand=True, resample=Image.BICUBIC)
        x, y = (W - bill.width) // 2, CY + 180 - bill.height // 2
        sh = Image.new("L", (W, H), 0); sh.paste(bill.getchannel("A"), (x + 8, y + 18)); sh = sh.filter(ImageFilter.GaussianBlur(20)).point(lambda v: v * 170 // 255)
        desk.paste((0, 0, 0), (0, 0), sh); desk.paste(bill.convert("RGB"), (x, y), bill.getchannel("A"))
        _scene["desk"] = desk
        _scene["controls"] = Image.open(A + "camera.webp").convert("RGB")
        _scene["controls"].paste((0, 0, 0), (0, 1664, VW, VH))
        _scene["controls"].paste((0, 0, 0), (VW - 20, 200, VW, 500))  # a scroll handle left in the export
        g = Image.new("L", (1, VH)); g.putdata([max(round(150 * max(0, 1 - y / 260)), round(215 * ease((y - 1240) / 160))) for y in range(VH)])
        _scene["shade"] = g.resize((VW, VH))
    return _scene["desk"]

def _brackets(box, colour, r=34, arm=88, width=9, ss=2):
    """Four rounded corner marks. Returns a mask for the whole screen."""
    x0, y0, x1, y1 = [v * ss for v in box]; r, arm, w = r * ss, arm * ss, width * ss
    m = Image.new("L", (VW * ss, VH * ss), 0); d = ImageDraw.Draw(m)
    d.rounded_rectangle((x0, y0, x1, y1), r, outline=255, width=w)
    d.rectangle((x0 + arm, y0 - w, x1 - arm, y1 + w), fill=0); d.rectangle((x0 - w, y0 + arm, x1 + w, y1 - arm), fill=0)
    return m.resize((VW, VH), Image.LANCZOS)

def camera(t, scan=1.5):
    """The camera at t seconds: it drifts over the bill, the square finds it, then a line scans it. Lined up by 0.9s, scanned by 0.9 + scan."""
    desk = _desk()
    k = ease(t / 0.9)
    # A hand holding a phone: off to one side at first, then nearly still.
    dx = 46 * (1 - k) + 3 * math.sin(t * 1.9); dy = -60 * (1 - k) + 3 * math.cos(t * 1.5); z = 0.93 + 0.07 * k
    w, h = VW / z, VH / z
    x, y = 550 - w * CX / VW + dx, CY + 180 - h * CY / VH + dy
    v = desk.resize((VW, VH), Image.BICUBIC, box=(x, y, x + w, y + h))
    # The square: wide and white while it searches, green once it holds the bill.
    q = ease((t - 0.55) / 0.4)
    hw, hh = 318 + 34 * (1 - q), 356 + 50 * (1 - q)
    box = (CX - hw, CY - hh, CX + hw, CY + hh)
    if "dim" not in _scene or _scene["dim"][0] != box:
        m = Image.new("L", (VW, VH), 105); ImageDraw.Draw(m).rounded_rectangle(box, 34, fill=0)
        _scene["dim"] = (box, m, _brackets(box, None))
    v.paste((0, 0, 0), (0, 0), _scene["dim"][1])
    s = (t - 0.95) / scan
    if 0 <= s <= 1:
        yy = box[1] + 14 + (box[3] - box[1] - 28) * ease(s); fade = min(1, s * 8, (1 - s) * 8)
        g = Image.new("L", (1, VH)); g.putdata([round(fade * (120 * max(0, 1 - (yy - i) / 130) ** 2 if i <= yy else 0)) for i in range(VH)])
        glow = Image.new("L", (VW, VH), 0); glow.paste(g.resize((round(2 * hw) - 24, VH)), (round(box[0]) + 12, 0))
        glow.paste(0, (0, 0, VW, round(box[1]) + 6)); v.paste(GREEN, (0, 0), glow)
        ln = Image.new("L", (VW, VH), 0); ImageDraw.Draw(ln).rounded_rectangle((box[0] + 12, yy - 2.5, box[2] - 12, yy + 2.5), 3, fill=round(255 * fade)); v.paste((214, 255, 226), (0, 0), ln)
    c = tuple(round(255 + (g - 255) * q) for g in GREEN)
    v.paste(c, (0, 0), _scene["dim"][2])
    v.paste((0, 0, 0), (0, 0), _scene["shade"])
    return ImageChops.lighter(v, _scene["controls"])

# ---------- the bill inside the app's screens ----------
# screen: the thumbnail's box. The last two opened behind a sheet, so they are dimmed.
BOXES = {
    "record": (472, 284, 688, 531), "record-empty": (472, 284, 688, 531), "record-category": (472, 284, 688, 531),
    "scanning": (80, 674, 246, 862), "failed-popup": (72, 676, 232, 861), "first-scanning": (71, 580, 232, 765),
    "first-add": (472, 408, 688, 655), "first-being-scanned": (57, 294, 202, 459),
    "record-tax": (472, 284, 688, 531), "record-category-sheet": (472, 284, 688, 531),
}

def thumb(size, first=False):
    """The photo as the app shows it, the bill with a little of the desk around it."""
    w, h = size
    bill = make_bill("SAKTHI MURUGAN COMPANY", "29 Sep 2024", "08:54 AM") if first else make_bill()
    W, H = w * 4, h * 4
    desk = Image.open(PHOTOS + "desk.webp").convert("RGB").crop((100, 300, 100 + W, 300 + H)).point(lambda v: min(255, round(v * 1.7 + 14)))
    bh = round(H * 0.9); b = bill.resize((round(bh * BW / BH), bh), Image.LANCZOS).convert("RGBA").rotate(1.6, expand=True, resample=Image.BICUBIC)
    desk.paste(b.convert("RGB"), ((W - b.width) // 2, (H - b.height) // 2), b.getchannel("A"))
    return desk.resize(size, Image.LANCZOS)

def rounded(size, r, ss=4):
    m = Image.new("L", (size[0] * ss, size[1] * ss), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, size[0] * ss - 1, size[1] * ss - 1), r * ss, fill=255)
    return m.resize(size, Image.LANCZOS)

if __name__ == "__main__":
    for name, (x0, y0, x1, y1) in BOXES.items():
        im = Image.open(A + name + ".webp").convert("RGB")
        bg = im.getpixel((x0 - 5, (y0 + y1) // 2))
        im.paste(bg, (x0 - 4, y0 - 4, x1 + 4, y1 + 4))
        t = thumb((x1 - x0, y1 - y0), name.startswith("first"))
        if bg[0] < 200:
            t = t.point(lambda v: round(v * bg[0] / 248))
        im.paste(t, (x0, y0), rounded(t.size, 11))
        im.save(A + name + ".webp", quality=90, method=6)
        small = A + "card-screens/" + name + ".webp"
        if os.path.exists(small):
            im.resize((480, 1041), Image.LANCZOS).save(small, quality=86, method=6)
        print("updated", name)

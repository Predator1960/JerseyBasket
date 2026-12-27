"""'Same 8 cans, two prices' graphic (1080 x 1350), glossy 3D style. Shop names left off on purpose: the app gives the answer.

Prices: Pepsi Max 8 x 330ml, 3.75 (receipt 26 Dec 2026) and 5.60 (22 Dec 2026).
Usage:  python marketing-tools/make_same_cans_graphic.py [out.png]
"""
import os, sys
import qrcode
from PIL import Image, ImageDraw, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glossy as g

g.init()
d, W, H, font = g.d, g.W, g.H, g.font
M = 70
WHITE, CREAM, GOLDINK = (255, 255, 255), (225, 240, 232), (255, 214, 80)


def centred(y, text, face, size, fill=WHITE, x=W / 2):
    d.text((x, y), text, font=font(face, size), fill=fill, anchor="mm")


def make_can(w, h):
    """Plain blue drinks can, drawn at 3x."""
    S = 3
    w, h = w * S, h * S
    e = int(w * .13)
    m = Image.new("L", (w, h), 0); q = ImageDraw.Draw(m)
    q.rectangle([0, e * 2, w, h - e * 2], fill=255)
    q.polygon([(0, e * 2), (w * .09, e * .8), (w * .91, e * .8), (w, e * 2)], fill=255)
    q.ellipse([0, h - e * 3, w - 1, h - 1 - e * .4], fill=255)
    q.ellipse([w * .09, 0, w * .91, e * 1.6], fill=255)
    body = Image.new("RGB", (w, 1))
    for x in range(w):
        k = x / w
        light = max(0, 1 - abs(k - .28) / .2) * .75 + max(0, 1 - abs(k - .85) / .1) * .2
        shade = 1 - .55 * abs(k - .45) * 1.6
        body.putpixel((x, 0), tuple(int(min(255, c * shade + (255 - c * shade) * light)) for c in (24, 74, 190)))
    c = body.resize((w, h)).convert("RGBA")
    q = ImageDraw.Draw(c)
    q.polygon([(0, e * 2), (w * .09, e * .8), (w * .91, e * .8), (w, e * 2)], fill=(168, 180, 196))
    q.ellipse([w * .09, 0, w * .91, e * 1.6], fill=(226, 232, 240), outline=(130, 144, 160), width=S * 2)
    q.ellipse([w * .36, e * .45, w * .64, e * 1.15], fill=(150, 163, 180))
    c.putalpha(m)
    return c.resize((w // S, h // S), Image.LANCZOS)


def eight(cx, base):
    can = make_can(88, 152)
    for row, (dy, off) in enumerate([(-44, 20), (0, -20)]):
        for i in range(4):
            x, y = int(cx - 188 + i * 92 + off + 6), int(base - 152 + dy)
            sh = Image.new("L", (W, H), 0); sh.paste(can.getchannel("A"), (x + 4, y + 9))
            box = (x - 30, y - 30, x + 130, y + 200)
            blur = sh.crop(box).filter(ImageFilter.GaussianBlur(8)).point(lambda v: v * 110 // 255)
            g.img.paste((0, 20, 40), box[:2], blur)
            g.img.paste(can, (x, y), can)


centred(66, "JerseyBasket.je", "georgiab.ttf", 54)
centred(172, "Same 8 cans.", "georgiab.ttf", 92)
centred(276, "£1.85 apart.", "georgiab.ttf", 92, fill=GOLDINK)
centred(354, "Pepsi Max 8 x 330ml, in two Jersey shops", "segoeuib.ttf", 35, fill=CREAM)

gap = 30
cw = (W - 2 * M - gap) / 2
y = 404
for i, (name, price, col) in enumerate([("Shop A", "£5.60", ((239, 68, 68), (153, 27, 27))), ("Shop B", "£3.75", ((52, 211, 120), (6, 110, 62)))]):
    x0 = M + i * (cw + gap)
    g.card3d((x0, y, x0 + cw, y + 440), (255, 255, 255), (228, 238, 233), r=34, lift=1.1)
    centred(y + 46, name, "segoeuib.ttf", 42, fill=(12, 60, 42), x=x0 + cw / 2)
    eight(x0 + cw / 2, y + 290)
    g.card3d((x0 + 36, y + 316, x0 + cw - 36, y + 416), *col, r=28, lift=0.8)
    centred(y + 365, price, "georgiab.ttf", 74, x=x0 + cw / 2)

y = 880
g.card3d((M, y, W - M, y + 172), *g.GOLD, r=34, lift=1.0)
centred(y + 58, "Can you guess which shops?", "georgiab.ttf", 58, fill=g.INK_GOLD)
centred(y + 124, "Search “Pepsi Max 8” in the app to find out", "segoeuib.ttf", 37, fill=g.INK_GOLD)

y = 1088
qr = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M, box_size=10, border=1)
qr.add_data("https://jerseybasket.je"); qr.make(fit=True)
q = qr.make_image(fill_color=(10, 60, 40), back_color="white").convert("RGB").resize((132, 132), Image.NEAREST)
g.card3d((M, y, W - M, y + 158), (255, 255, 255), (236, 243, 239), r=30, lift=1.0)
g.img.paste(q, (W - M - 132 - 16, y + 13))
d.text((M + 36, y + 48), "Free, with no sign-up", font=font("segoeuib.ttf", 36), fill=(12, 60, 42), anchor="lm")
d.text((M + 36, y + 108), "jerseybasket.je", font=font("segoeuib.ttf", 58), fill=(29, 78, 216), anchor="lm")
centred(1296, "Prices seen 22 and 26 December 2026. Prices can change, so check in store.", "segoeuib.ttf", 25, fill=CREAM)

out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.expanduser("~"), "Downloads", "JerseyBasket Same 8 cans.png")
g.img.save(out)
print("saved", out)

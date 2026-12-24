"""Christmas thank-you graphic (1080 x 1350), glossy 3D style.

Usage:  python marketing-tools/make_christmas_thank_you_graphic.py [out.png]
Default output: Downloads/JerseyBasket Christmas thank you.png
"""
import math, os, random, sys
import qrcode
from PIL import Image, ImageDraw, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glossy as g

URL, SHOWN_URL = "https://jerseybasket.je", "jerseybasket.je"
USERS, PRODUCTS = "3,800+", "18,500+"
g.init()
d, W, H, font = g.d, g.W, g.H, g.font
M = 70
WHITE, CREAM, GOLDINK = (255, 255, 255), (225, 240, 232), (255, 214, 80)
RED = ((239, 68, 68), (153, 27, 27))

rnd = random.Random(24)
for _ in range(120):  # snow
    x, y, r = rnd.randint(0, W), rnd.randint(0, H), rnd.choice((2, 3, 3, 4, 6))
    d.ellipse([x - r, y - r, x + r, y + r], fill=(255, 255, 255, rnd.choice((60, 100, 150))))


def centred(y, text, face, size, fill=WHITE):
    d.text((W / 2, y), text, font=font(face, size), fill=fill, anchor="mm")


centred(66, "JerseyBasket.je", "georgiab.ttf", 54)
centred(166, "Merry Christmas, Jersey!", "georgiab.ttf", 70, fill=GOLDINK)

# ---- tree, drawn at 2x then shrunk for smooth edges
S = 2
TW, TH = 640, 520
t = Image.new("RGBA", (TW * S, TH * S), (0, 0, 0, 0))
cx = TW / 2


def grad_shape(draw_mask, box, top, bottom):
    m = Image.new("L", t.size, 0)
    draw_mask(ImageDraw.Draw(m))
    y0, y1 = box
    col = Image.new("RGB", (1, t.size[1]))
    for yy in range(t.size[1]):
        k = min(1, max(0, (yy / S - y0) / (y1 - y0)))
        col.putpixel((0, yy), tuple(int(top[i] + (bottom[i] - top[i]) * k) for i in range(3)))
    sh = Image.new("L", t.size, 0); sh.paste(m, (0, 10 * S))
    sh = sh.filter(ImageFilter.GaussianBlur(9 * S)).point(lambda v: v * 120 // 255)
    t.paste((0, 25, 15, 255), (0, 0), sh) if t.getbbox() else None
    layer = col.resize(t.size).convert("RGBA"); layer.putalpha(m)
    t.alpha_composite(layer)


grad_shape(lambda q: q.rounded_rectangle([(cx - 30) * S, 420 * S, (cx + 30) * S, 500 * S], 8 * S, fill=255), (420, 500), (150, 92, 48), (84, 46, 20))
tiers = [(270, 440, 250), (165, 335, 200), (62, 230, 148)]
for y0, y1, hw in tiers:
    def tier(q, y0=y0, y1=y1, hw=hw):
        q.polygon([(cx * S, y0 * S), ((cx + hw) * S, (y1 - 14) * S), ((cx - hw) * S, (y1 - 14) * S)], fill=255)
        n = 7
        for i in range(n):
            a = cx - hw + 2 * hw * i / n; b = cx - hw + 2 * hw * (i + 1) / n
            q.pieslice([a * S, (y1 - 36) * S, b * S, (y1 + 8) * S], 0, 180, fill=255)
    grad_shape(tier, (y0, y1), (74, 214, 128), (12, 104, 62))
td = ImageDraw.Draw(t)


def bauble(x, y, r, col):
    dark = tuple(int(c * .55) for c in col)
    for k in range(int(r * S), 0, -1):
        f = k / (r * S)
        c = tuple(int(col[i] + (dark[i] - col[i]) * f ** 2) for i in range(3)) + (255,)
        ox, oy = -r * .25 * (1 - f) * S, -r * .3 * (1 - f) * S
        td.ellipse([x * S + ox - k, y * S + oy - k, x * S + ox + k, y * S + oy + k], fill=c)
    td.ellipse([(x - r * .55) * S, (y - r * .6) * S, (x - r * .05) * S, (y - r * .2) * S], fill=(255, 255, 255, 190))
    td.rounded_rectangle([(x - 5) * S, (y - r - 6) * S, (x + 5) * S, (y - r + 2) * S], 2 * S, fill=(255, 214, 80, 255))


R, GO, BL, WH, PU, OR = (240, 60, 70), (255, 205, 60), (70, 150, 245), (240, 244, 250), (170, 100, 240), (255, 140, 50)
for x, y, r, c in [(320, 135, 15, R), (268, 190, 17, GO), (360, 192, 17, BL), (318, 252, 19, WH), (232, 292, 19, R), (405, 292, 19, PU),
                   (318, 330, 20, GO), (172, 392, 21, BL), (262, 385, 21, OR), (368, 392, 21, R), (462, 392, 21, GO)]:
    bauble(x, y, r, c)
star = [(cx * S + rr * S * math.sin(math.pi * i / 5), 52 * S - rr * S * math.cos(math.pi * i / 5)) for i in range(10) for rr in [44 if i % 2 == 0 else 19]]
glow = Image.new("RGBA", t.size, (0, 0, 0, 0)); ImageDraw.Draw(glow).polygon(star, fill=(255, 225, 110, 255))
t.alpha_composite(glow.filter(ImageFilter.GaussianBlur(14 * S)))
grad_shape(lambda q: q.polygon(star, fill=255), (10, 92), (255, 238, 140), (232, 160, 20))
t = t.resize((TW, TH), Image.LANCZOS)
halo = Image.new("L", (W, H), 0); ImageDraw.Draw(halo).ellipse([190, 230, 890, 780], fill=95)
g.img.paste(Image.new("RGB", (W, H), (120, 230, 160)), (0, 0), halo.filter(ImageFilter.GaussianBlur(90)))
g.img.paste(t, (int(W / 2 - cx), 222), t)
for x, y, s in [(150, 670, 104), (268, 684, 78), (W - 150, 670, 104), (W - 268, 684, 78)]:
    d.text((x, y), "🎁", font=g.emoji(s), embedded_color=True, anchor="mm")

# ---- thank you
y = 752
g.card3d((M, y, W - M, y + 150), *RED, r=34, lift=1.1, glow=(255, 90, 90))
centred(y + 52, "Thank you!", "georgiab.ttf", 62)
centred(y + 112, "For every visit, share and receipt this year", "segoeuib.ttf", 34)

# ---- three gold cards
y = 930
cw = (W - 2 * M - 2 * 24) / 3
for i, (big, small) in enumerate([(USERS, "users since launch"), (PRODUCTS, "products listed"), ("6", "supermarkets")]):
    x0 = M + i * (cw + 24)
    g.card3d((x0, y, x0 + cw, y + 150), *g.GOLD, r=28, lift=0.9)
    d.text((x0 + cw / 2, y + 58), big, font=font("georgiab.ttf", 58), fill=g.INK_GOLD, anchor="mm")
    d.text((x0 + cw / 2, y + 116), small, font=font("segoeuib.ttf", 28), fill=g.INK_GOLD, anchor="mm")

# ---- link + QR
y = 1108
qr = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M, box_size=10, border=1)
qr.add_data(URL); qr.make(fit=True)
q = qr.make_image(fill_color=(10, 60, 40), back_color="white").convert("RGB").resize((122, 122), Image.NEAREST)
g.card3d((M, y, W - M, y + 148), (255, 255, 255), (236, 243, 239), r=30, lift=1.0)
g.img.paste(q, (W - M - 122 - 16, y + 13))
d.text((M + 36, y + 46), "Free, with no sign-up", font=font("segoeuib.ttf", 34), fill=(12, 60, 42), anchor="lm")
d.text((M + 36, y + 102), SHOWN_URL, font=font("segoeuib.ttf", 54), fill=(29, 78, 216), anchor="lm")
centred(1302, "Have a lovely Christmas, from Eamonn at JerseyBasket", "segoeuib.ttf", 32, fill=CREAM)

out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.expanduser("~"), "Downloads", "JerseyBasket Christmas thank you.png")
g.img.save(out)
print("saved", out)

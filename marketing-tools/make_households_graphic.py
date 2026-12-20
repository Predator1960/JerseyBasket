"""Households milestone poster (4:5): "1 in 13 Jersey households", glossy 3D celebration style
(faint Jersey map behind, gold confetti and glow, green embossed number, glowing gold house, glassy stat cards).
Usage: python marketing-tools/make_households_graphic.py [out.png]   (edit the numbers below for the next marker)
Default output: C:/Users/eamon/Downloads/JerseyBasket 1 in N households.png
"""
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image, ImageDraw, ImageFilter
import glossy as g

N = 12                      # 1 in N households
USERS = "3,721"
WAS = "1 in 13"             # previous marker
WAS_WHEN = "7 Dec"
SINCE = "in under 2 weeks"
WORDS = {10: "ten", 11: "eleven", 12: "twelve", 13: "thirteen", 14: "fourteen", 15: "fifteen"}
out = sys.argv[1] if len(sys.argv) > 1 else f"C:/Users/eamon/Downloads/JerseyBasket 1 in {N} households.png"

g.init()
d, W, H = g.d, g.W, g.H
font, emoji = g.font, g.emoji
GOLD_T = (255, 214, 80)
DEEP_GREEN = (14, 92, 62)

# Jersey coastline, rough (lon, lat), clockwise from Grosnez. Only used as a faint background shape.
JERSEY = [
    (-2.247, 49.259), (-2.236, 49.262), (-2.225, 49.265), (-2.200, 49.262), (-2.170, 49.262), (-2.145, 49.258),
    (-2.120, 49.253), (-2.100, 49.250), (-2.080, 49.244), (-2.062, 49.244), (-2.048, 49.240), (-2.030, 49.232),
    (-2.016, 49.223), (-2.018, 49.210), (-2.022, 49.198), (-2.018, 49.185), (-2.024, 49.170), (-2.035, 49.162),
    (-2.055, 49.166), (-2.072, 49.168), (-2.090, 49.174), (-2.103, 49.178), (-2.112, 49.180), (-2.125, 49.186),
    (-2.140, 49.192), (-2.155, 49.196), (-2.166, 49.190), (-2.170, 49.180), (-2.170, 49.168), (-2.182, 49.172),
    (-2.192, 49.180), (-2.203, 49.184), (-2.212, 49.180), (-2.222, 49.176), (-2.236, 49.178), (-2.248, 49.180),
    (-2.244, 49.195), (-2.238, 49.212), (-2.241, 49.228), (-2.244, 49.243),
]


def jersey_map(cx, cy, width, fill=(255, 255, 255), alpha=22):
    lons = [p[0] for p in JERSEY]
    lats = [p[1] for p in JERSEY]
    k = math.cos(math.radians(49.21))
    w0 = (max(lons) - min(lons)) * k
    sc = width / w0
    mx, my = (max(lons) + min(lons)) / 2, (max(lats) + min(lats)) / 2
    pts = [(cx + (lo - mx) * k * sc, cy - (la - my) * sc) for lo, la in JERSEY]
    m = Image.new("L", (W, H), 0)
    ImageDraw.Draw(m).polygon(pts, fill=alpha)
    m = m.filter(ImageFilter.GaussianBlur(3))
    g.img.paste(Image.new("RGB", (W, H), fill), (0, 0), m)
    e = Image.new("L", (W, H), 0)          # soft lit coastline
    ImageDraw.Draw(e).line(pts + [pts[0]], fill=110, width=3)
    e = e.filter(ImageFilter.GaussianBlur(2))
    g.img.paste(Image.new("RGB", (W, H), (255, 230, 150)), (0, 0), e)


def bokeh(seed, n, area, rmin=2, rmax=6):
    """Small glowing gold dots."""
    rnd = random.Random(seed)
    m = Image.new("L", (W, H), 0)
    md = ImageDraw.Draw(m)
    for _ in range(n):
        x, y = rnd.randint(area[0], area[2]), rnd.randint(area[1], area[3])
        r = rnd.uniform(rmin, rmax)
        md.ellipse([x - r, y - r, x + r, y + r], fill=rnd.choice((150, 200, 255)))
    halo = m.filter(ImageFilter.GaussianBlur(6))
    g.img.paste(Image.new("RGB", (W, H), (255, 200, 60)), (0, 0), halo)
    g.img.paste(Image.new("RGB", (W, H), (255, 236, 160)), (0, 0), m.filter(ImageFilter.GaussianBlur(0.8)))


def confetti(seed, n, area):
    """Gold ribbon confetti: small rotated, shaded strips."""
    rnd = random.Random(seed)
    for _ in range(n):
        x, y = rnd.randint(area[0], area[2]), rnd.randint(area[1], area[3])
        lw, lh = rnd.randint(14, 26), rnd.randint(6, 10)
        tile = Image.new("RGBA", (lw, lh))
        td = ImageDraw.Draw(tile)
        for yy in range(lh):
            t = yy / max(1, lh - 1)
            c = tuple(int(g.GOLD[0][i] + (g.GOLD[1][i] - g.GOLD[0][i]) * t) for i in range(3))
            td.line([(0, yy), (lw, yy)], fill=c + (235,))
        tile = tile.rotate(rnd.uniform(0, 180), expand=True, resample=Image.BICUBIC)
        g.img.paste(tile, (x, y), tile)


def glow(box, color=(255, 200, 40), blur=28, strength=170, shape="round", r=40):
    m = Image.new("L", (W, H), 0)
    if shape == "ellipse":
        ImageDraw.Draw(m).ellipse(box, fill=255)
    else:
        ImageDraw.Draw(m).rounded_rectangle(box, radius=r, fill=255)
    m = m.filter(ImageFilter.GaussianBlur(blur)).point(lambda v: v * strength // 255)
    g.img.paste(Image.new("RGB", (W, H), color), (0, 0), m)


def glass_card(box, r=30):
    """Translucent glassy card with a gold rim and soft glow."""
    x0, y0, x1, y1 = box
    glow((x0, y0, x1, y1), blur=22, strength=90, r=r)
    m = Image.new("L", (W, H), 0)
    ImageDraw.Draw(m).rounded_rectangle(box, radius=r, fill=255)
    g.drop_shadow(m, offset=(0, 18), blur=24, strength=140)
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ld = ImageDraw.Draw(layer)
    ld.rounded_rectangle(box, radius=r, fill=(40, 140, 105, 150))
    g.img.paste(layer, (0, 0), layer)
    hi = Image.new("L", (W, H), 0)
    ImageDraw.Draw(hi).rounded_rectangle((x0 + 4, y0 + 4, x1 - 4, (y0 + y1) // 2), radius=r - 4, fill=34)
    g.img.paste(Image.new("RGB", (W, H), (255, 255, 255)), (0, 0), hi.filter(ImageFilter.GaussianBlur(5)))
    d.rounded_rectangle(box, radius=r, outline=(255, 214, 90, 210), width=3)
    d.rounded_rectangle((x0 + 3, y0 + 3, x1 - 3, y1 - 3), radius=r - 3, outline=(255, 255, 255, 60), width=1)


def emboss_text(xy, text, f, fill, dark, light, depth=6):
    """Raised letters: stacked dark layers below, light edge on top."""
    x, y = xy
    for i in range(depth, 0, -1):
        d.text((x + i * 0.5, y + i), text, font=f, fill=dark, anchor="mm")
    d.text((x - 1, y - 2), text, font=f, fill=light, anchor="mm")
    d.text((x, y), text, font=f, fill=fill, anchor="mm")


def house(cx, cy, s, top, bottom, lift, alpha=255):
    """Glossy 3D house: body plus roof as one shape."""
    x0, x1 = cx - s * 0.5, cx + s * 0.5
    ry, by = cy - s * 0.15, cy + s * 0.55
    pts = [(cx, cy - s * 0.62), (x1 + s * 0.12, ry), (x1, ry), (x1, by), (x0, by), (x0, ry), (x0 - s * 0.12, ry)]
    m = Image.new("L", (W, H), 0)
    ImageDraw.Draw(m).polygon(pts, fill=alpha)
    g.drop_shadow(m, offset=(0, int(10 * lift)), blur=int(10 * lift) + 3, strength=150)
    ys = [p[1] for p in pts]
    y0, y1 = int(min(ys)), int(max(ys)) + 1
    full = Image.new("RGB", (W, H))
    fd = ImageDraw.Draw(full)
    for yy in range(y0, y1):
        t = (yy - y0) / max(1, y1 - y0 - 1)
        fd.line([(0, yy), (W, yy)], fill=tuple(int(top[i] + (bottom[i] - top[i]) * t) for i in range(3)))
    g.img.paste(full, (0, 0), m)
    gloss = Image.new("L", (W, H), 0)
    ImageDraw.Draw(gloss).rectangle([0, 0, W, cy], fill=60 * alpha // 255)
    gloss = Image.composite(gloss.filter(ImageFilter.GaussianBlur(4)), Image.new("L", (W, H), 0), m.point(lambda v: 255 if v else 0))
    g.img.paste(Image.new("RGB", (W, H), (255, 255, 255)), (0, 0), gloss)
    d.polygon(pts, outline=(255, 255, 255, 140 * alpha // 255))
    dw = s * 0.13
    d.rounded_rectangle([cx - dw, by - s * 0.36, cx + dw, by], radius=4, fill=(0, 0, 0, 55 * alpha // 255))


# ---- Background: map, sparkles, bokeh, confetti (all drawn before the cards so cards sit on top)
jersey_map(560, 700, 1000, alpha=34)
g.sparkles(seed=11, n=12, area=(470, 20, 1060, 200))
g.sparkles(seed=5, n=8, area=(1022, 300, 1068, 1260))
g.sparkles(seed=3, n=8, area=(10, 300, 56, 1260))
bokeh(21, 40, (420, 20, 1070, 200))
bokeh(22, 30, (20, 560, 1060, 700), rmax=4)
bokeh(23, 24, (1015, 200, 1075, 1150), rmax=4)
bokeh(24, 18, (5, 200, 65, 1150), rmax=4)
confetti(31, 9, (640, 0, 1060, 170))
confetti(32, 6, (1010, 220, 1060, 640))
confetti(33, 6, (0, 250, 50, 640))

# ---- Header
d.text((70, 70), "JerseyBasket.je", font=font("georgiab.ttf", 44), fill="white", anchor="lm")
g.pill((70, 116, 330, 164), "MILESTONE", *g.GOLD, ink=g.INK_GOLD, size=24, lift=0.7, glow=(255, 200, 40))

# ---- Hero card: gold with a green embossed number
glow((60, 204, 1020, 650), blur=40, strength=150)
g.card3d((70, 214, 1010, 640), *g.GOLD, r=40, lift=1.9, glow=(255, 200, 40))
d.text((540, 296), "Now used by", font=font("georgiai.ttf", 46), fill=(95, 60, 0), anchor="mm")
emboss_text((540, 436), f"1 in {N}", font("georgiab.ttf", 190), fill=(24, 112, 76), dark=(8, 48, 32), light=(190, 240, 205))
d.text((540, 584), "Jersey households", font=font("georgiab.ttf", 56), fill=(70, 44, 0), anchor="mm")

# ---- Row of N houses: glowing gold first house, faded green rest, dashed line behind
s, gap = 52, 17
y = 742
total = N * s + (N - 1) * gap
xs = [540 - total / 2 + s / 2 + i * (s + gap) for i in range(N)]
for xx in range(int(xs[0]), int(xs[-1]), 18):
    d.line([(xx, y + s * 0.2), (xx + 9, y + s * 0.2)], fill=(255, 230, 150, 150), width=2)
glow((xs[0] - 60, y - 60, xs[0] + 60, y + 60), blur=22, strength=230, shape="ellipse")
for i, x in enumerate(xs):
    if i == 0:
        house(x, y, s * 1.12, *g.GOLD, lift=1.4)
    else:
        house(x, y, s, (70, 170, 132), (18, 92, 70), lift=0.7, alpha=150)
d.text((540, 834), f"One home in every {WORDS.get(N, N)} across the island!", font=font("georgiai.ttf", 30), fill=GOLD_T, anchor="mm")

# ---- Two glassy stat cards
for x in (70, 550):
    glass_card((x, 884, x + 460, 1060))
d.text((300, 948), USERS, font=font("georgiab.ttf", 58), fill=GOLD_T, anchor="mm")
d.text((300, 1012), "islanders and counting!", font=font("segoeui.ttf", 27), fill=(225, 242, 234), anchor="mm")
ax, ay = 462, 916                                     # small trend-up arrow
d.line([(ax - 26, ay + 20), (ax - 12, ay + 6), (ax - 2, ay + 14), (ax + 16, ay - 4)], fill=GOLD_T, width=5, joint="curve")
d.polygon([(ax + 22, ay - 10), (ax + 6, ay - 8), (ax + 20, ay + 6)], fill=GOLD_T)

fa, fb = font("georgiab.ttf", 50), font("segoeuib.ttf", 46)
a, b, arr = WAS, f"1 in {N}", "  \u2192  "
wa, wb, wc = d.textlength(a, font=fa), d.textlength(arr, font=fb), d.textlength(b, font=fa)
sx = 780 - (wa + wb + wc) / 2
d.text((sx, 948), a, font=fa, fill="white", anchor="lm")
d.text((sx + wa, 946), arr, font=fb, fill=GOLD_T, anchor="lm")
d.text((sx + wa + wb, 948), b, font=fa, fill=GOLD_T, anchor="lm")
d.text((780, 1012), f"since {WAS_WHEN}, {SINCE}!", font=font("segoeui.ttf", 27), fill=(225, 242, 234), anchor="mm")

# ---- Thank you + CTA
ty = font("georgiab.ttf", 46)
tw = d.textlength("Thank you, Jersey!", font=ty)
d.text((540 - 34, 1112), "Thank you, Jersey!", font=ty, fill="white", anchor="mm")
d.text((540 - 34 + tw / 2 + 42, 1110), "\U0001F389", font=emoji(46), embedded_color=True, anchor="mm")
glow((60, 1150, 1020, 1268), blur=30, strength=170, r=59)
g.card3d((70, 1160, 1010, 1258), *g.GOLD, r=49, lift=1.5, glow=(255, 200, 40))
f42 = font("segoeuib.ttf", 42)
p1, p2 = "Compare prices free:  ", "jerseybasket.je"
w1, w2 = d.textlength(p1, font=f42), d.textlength(p2, font=f42)
d.text((540 - (w1 + w2) / 2, 1209), p1, font=f42, fill=(50, 30, 0), anchor="lm")
d.text((540 - (w1 + w2) / 2 + w1, 1209), p2, font=f42, fill=(140, 40, 10), anchor="lm")
d.text((540, 1302), "18,000+ products  \u00b7  every major Jersey supermarket  \u00b7  no sign-up", font=font("segoeui.ttf", 25), fill=(215, 232, 224), anchor="mm")

g.img.save(out)
print("saved", out)

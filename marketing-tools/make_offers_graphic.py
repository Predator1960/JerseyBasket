"""Special Offers poster (4:5), glossy 3D style. Edit COUNT and ITEMS for the next one.
Usage: python marketing-tools/make_offers_graphic.py [out.png]
Only use offers with an end date, from the current list, and say the normal price at the same shop.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image, ImageDraw, ImageFilter
import glossy as g

COUNT = "2,600+"
ITEMS = [  # emoji, two name lines, offer, normal, until
    ("\U0001F36B", "Ferrero Rocher", "gift box, 24 pieces", "£7.30", "£12.60", "29 Dec"),
    ("\U0001F41F", "Smoked Scottish Salmon", "Co-op Irresistible, 100g", "£3.17", "£6.30", "3 Jan"),
    ("\U0001F96C", "Brussels Sprouts", "Co-op, 450g", "£1.05", "£1.95", "29 Dec"),
    ("\U0001F954", "Walkers Sensations", "Thai Sweet Chilli, 150g", "£1.32", "£2.65", "29 Dec"),
]
out = sys.argv[1] if len(sys.argv) > 1 else "C:/Users/eamon/Downloads/JerseyBasket Special Offers.png"
RED = ((248, 72, 104), (150, 14, 48))
GOLD_T = (255, 214, 80)

g.init()
d, W, H, font = g.d, g.W, g.H, g.font


def glow(box, color=(255, 200, 40), blur=30, strength=150, r=40):
    m = Image.new("L", (W, H), 0)
    ImageDraw.Draw(m).rounded_rectangle(box, radius=r, fill=255)
    m = m.filter(ImageFilter.GaussianBlur(blur)).point(lambda v: v * strength // 255)
    g.img.paste(Image.new("RGB", (W, H), color), (0, 0), m)


def fit(text, face, size, width):
    while d.textlength(text, font=font(face, size)) > width:
        size -= 1
    return font(face, size)


g.sparkles(seed=11, n=16, area=(470, 10, 1070, 190))
g.sparkles(seed=5, n=14, area=(0, 480, W, 1180))

# header
d.text((70, 72), "JerseyBasket.je", font=font("georgiab.ttf", 46), fill="white", anchor="lm")
g.pill((70, 116, 262, 164), "NEW", *g.GOLD, ink=g.INK_GOLD, size=25, lift=0.7, glow=(255, 200, 40))

# hero
glow((60, 200, 1020, 500), color=(255, 90, 120), strength=130)
g.card3d((70, 206, 1010, 498), *RED, r=40, lift=1.8)
for i in range(6, 0, -1):
    d.text((540 + i * .5, 312 + i), COUNT, font=font("georgiab.ttf", 150), fill=(90, 4, 26), anchor="mm")
d.text((540, 312), COUNT, font=font("georgiab.ttf", 150), fill=(255, 226, 120), anchor="mm")
d.text((540, 432), "special offers, all in one place", font=font("georgiab.ttf", 50), fill="white", anchor="mm")

d.text((540, 548), "A few from Co-op this week", font=font("georgiai.ttf", 34), fill=GOLD_T, anchor="mm")

# offers
for i, (em, a, b, now, was, until) in enumerate(ITEMS):
    x, y = 70 + (i % 2) * 480, 590 + (i // 2) * 262
    g.card3d((x, y, x + 460, y + 240), *g.GREEN, r=30, lift=1.2)
    d.text((x + 58, y + 62), em, font=g.emoji(56), embedded_color=True, anchor="mm")
    d.text((x + 102, y + 48), a, font=fit(a, "georgiab.ttf", 34, 340), fill="white", anchor="lm")
    d.text((x + 102, y + 86), b, font=fit(b, "segoeui.ttf", 24, 340), fill=(215, 236, 226), anchor="lm")
    d.text((x + 28, y + 164), now, font=font("georgiab.ttf", 64), fill=GOLD_T, anchor="lm")
    d.text((x + 436, y + 146), f"normally {was}", font=font("segoeuib.ttf", 26), fill="white", anchor="rm")
    d.text((x + 436, y + 184), f"until {until}", font=font("segoeui.ttf", 24), fill=(215, 236, 226), anchor="rm")

# call to action
glow((60, 1132, 1020, 1244), strength=160, r=59)
g.card3d((70, 1138, 1010, 1236), *g.GOLD, r=49, lift=1.4)
f = font("segoeuib.ttf", 40)
p1, p2 = "Tap Special Offers at  ", "jerseybasket.je"
w1, w2 = d.textlength(p1, font=f), d.textlength(p2, font=f)
d.text((540 - (w1 + w2) / 2, 1186), p1, font=f, fill=(50, 30, 0), anchor="lm")
d.text((540 - (w1 + w2) / 2 + w1, 1186), p2, font=f, fill=(140, 40, 10), anchor="lm")
d.text((540, 1276), "Free  ·  no sign-up  ·  19,000+ products", font=font("segoeuib.ttf", 27), fill="white", anchor="mm")
d.text((540, 1314), "Offers seen 22 December 2026. They can change or sell out, so check in store.", font=font("segoeui.ttf", 22), fill=(215, 232, 224), anchor="mm")
g.img.save(out)
print("saved", out)

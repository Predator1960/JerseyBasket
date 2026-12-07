"""'Used when we're not in the room' graphic (4:5, LinkedIn / Facebook), glossy 3D style.
Recreates a real Facebook group exchange (7 Dec 2026) without names or photos:
a shopper asks for ready-rolled icing, another answers with a JerseyBasket product card.
Usage: python marketing-tools/make_shopper_answer_graphic.py [out.png]
Default output: C:/Users/eamon/Downloads/JerseyBasket shopper answer.png
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image, ImageDraw, ImageFilter
import glossy as g

out = sys.argv[1] if len(sys.argv) > 1 else "C:/Users/eamon/Downloads/JerseyBasket shopper answer.png"

g.init()
g.sparkles(seed=11, n=10, area=(560, 20, 1060, 190))
g.sparkles(seed=5, n=8, area=(1022, 300, 1068, 1260))
g.sparkles(seed=3, n=8, area=(10, 300, 56, 1260))
d, W, H = g.d, g.W, g.H
font, emoji = g.font, g.emoji
GOLD_T = (255, 214, 80)


def avatar(cx, cy, r, col):
    g.card3d((cx - r, cy - r, cx + r, cy + r), *col, r=r, lift=0.6)
    d.ellipse([cx - r * 0.32, cy - r * 0.55, cx + r * 0.32, cy + r * 0.05], fill=(255, 255, 255, 200))
    d.pieslice([cx - r * 0.62, cy + r * 0.12, cx + r * 0.62, cy + r * 1.2], 180, 360, fill=(255, 255, 255, 200))


# Header
d.text((70, 70), "JerseyBasket.je", font=font("georgiab.ttf", 44), fill="white", anchor="lm")
g.pill((70, 116, 390, 164), "REAL SHOPPERS", *g.GOLD, ink=g.INK_GOLD, size=24, lift=0.7, glow=(255, 200, 40))
d.text((70, 240), "Used when we're not", font=font("georgiab.ttf", 64), fill="white", anchor="lm")
d.text((70, 310), "in the room", font=font("georgiab.ttf", 64), fill="white", anchor="lm")
d.text((70, 370), "A real question in a Jersey Facebook group, 7 Dec", font=font("georgiai.ttf", 31), fill=GOLD_T, anchor="lm")

# Question bubble
avatar(112, 470, 36, ((150, 165, 175), (90, 105, 115)))
g.card3d((170, 420, 1010, 568), (255, 255, 255), (232, 238, 236), r=30, lift=1.2)
d.text((204, 462), "Shopper asks:", font=font("segoeuib.ttf", 24), fill=(90, 100, 105), anchor="lm")
d.text((204, 504), "Anyone seen fondant icing ready rolled?", font=font("segoeuib.ttf", 31), fill=(25, 30, 35), anchor="lm")
qw = d.textlength("Anyone seen fondant icing ready rolled?", font=font("segoeuib.ttf", 31))
d.text((204 + qw + 26, 502), "\U0001F384", font=emoji(30), embedded_color=True, anchor="mm")
d.text((204, 540), "(the store I tried had none)", font=font("segoeui.ttf", 25), fill=(90, 100, 105), anchor="lm")

# Answer bubble with the JerseyBasket card
avatar(112, 650, 36, ((120, 190, 160), (40, 120, 90)))
g.card3d((170, 600, 1010, 1010), (255, 255, 255), (232, 238, 236), r=30, lift=1.6, glow=(255, 200, 40))
d.text((204, 640), "Another shopper replies:", font=font("segoeuib.ttf", 24), fill=(90, 100, 105), anchor="lm")
d.text((204, 682), "Co-op maybe", font=font("segoeuib.ttf", 34), fill=(25, 30, 35), anchor="lm")
# app card (as shown in JerseyBasket Easy view)
cx0, cy0, cx1, cy1 = 204, 720, 976, 980
g.card3d((cx0, cy0, cx1, cy1), (255, 255, 255), (246, 249, 248), r=24, lift=0.9)
d.rounded_rectangle([cx0, cy0, cx1, cy1], radius=24, outline=(205, 215, 212), width=2)
d.text((cx0 + 32, cy0 + 48), "Co-op Ready Rolled Icing Disc 450G", font=font("segoeuib.ttf", 34), fill=(20, 40, 60), anchor="lm")
d.rounded_rectangle([cx0 + 28, cy0 + 88, cx1 - 28, cy0 + 150], radius=14, fill=(228, 246, 236))
d.text((cx0 + 50, cy0 + 119), "Only at ", font=font("segoeui.ttf", 32), fill=(30, 110, 70), anchor="lm")
ow = d.textlength("Only at ", font=font("segoeui.ttf", 32))
d.text((cx0 + 50 + ow, cy0 + 119), "Co-op: \u00a34.85", font=font("segoeuib.ttf", 32), fill=(20, 60, 40), anchor="lm")
g.card3d((cx0 + 28, cy0 + 170, cx1 - 28, cy0 + 236), (40, 160, 90), (16, 110, 60), r=16, lift=0.6)
d.text(((cx0 + cx1) / 2, cy0 + 203), "+ Add to my list", font=font("segoeuib.ttf", 30), fill="white", anchor="mm")
# "screenshot from JerseyBasket" tag
g.pill((700, 586, 1000, 626), "JerseyBasket screenshot", *g.GOLD, ink=g.INK_GOLD, size=21, lift=0.5)

d.text((540, 1052), "Answered within the hour, no prompting from us", font=font("georgiai.ttf", 31), fill=GOLD_T, anchor="mm")

# Stat cards
stats = [("1 in 13", "Jersey households"), ("18,000+", "products tracked"), ("6", "supermarkets")]
for i, (a, b) in enumerate(stats):
    x0 = 70 + i * 320
    g.card3d((x0, 1090, x0 + 300, 1190), (46, 164, 124), (10, 70, 54), r=24, lift=1.1)
    d.text((x0 + 150, 1126), a, font=font("georgiab.ttf", 40), fill="white", anchor="mm")
    d.text((x0 + 150, 1166), b, font=font("segoeui.ttf", 22), fill=(205, 232, 222), anchor="mm")

# CTA
g.card3d((70, 1220, 1010, 1306), *g.GOLD, r=43, lift=1.4, glow=(255, 200, 40))
d.text((540, 1263), "Who has it, and how much?  jerseybasket.je", font=font("segoeuib.ttf", 38), fill=(50, 30, 0), anchor="mm")

g.img.save(out)
print("saved", out)

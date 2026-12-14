"""Christmas dinner cost graphic (4:5, Facebook / Instagram / LinkedIn), 14 Dec 2026.
Lists the app's "Christmas trimmings for 6" pack (MEAL_PACK_OFFERS xmas) at today's catalogue prices.
Usage: python marketing-tools/make_xmas_dinner_graphic.py [out.png]
Default output: C:/Users/eamon/Downloads/JerseyBasket Christmas dinner cost.png
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glossy as g

SHOPPERS = "3,600+"
out = sys.argv[1] if len(sys.argv) > 1 else "C:/Users/eamon/Downloads/JerseyBasket Christmas dinner cost.png"

# (label, qty, line total) from product-full-export.csv on 14 Dec 2026
ITEMS = [
    ("Jersey potatoes 2kg", 1, 1.99),
    ("Carrots 500g", 2, 1.30),
    ("Parsnips 500g", 2, 1.90),
    ("Brussels sprouts", 2, 3.90),
    ("Pigs in blankets", 2, 7.90),
    ("Sage & onion stuffing", 1, 0.79),
    ("Gravy granules", 1, 1.19),
    ("Cranberry sauce", 1, 1.70),
    ("Christmas pudding", 2, 5.30),
]
TOTAL = sum(t for _, _, t in ITEMS)
assert abs(TOTAL - 25.97) < 0.005, TOTAL

g.init()
g.sparkles(seed=31, n=10, area=(620, 20, 1060, 190))
g.sparkles(seed=4, n=7, area=(1022, 300, 1068, 1100))
d, W, H = g.d, g.W, g.H
font, emoji = g.font, g.emoji

# Header
d.text((60, 66), "JerseyBasket.je", font=font("georgiab.ttf", 42), fill="white", anchor="lm")
g.pill((60, 108, 400, 154), "CHRISTMAS DINNER", *g.GOLD, ink=g.INK_GOLD, size=23, lift=0.7, glow=(255, 200, 40))
d.text((60, 222), "What will the trimmings cost?", font=font("georgiab.ttf", 60), fill="white", anchor="lm")
d.text((60, 290), "Our ready-made list for 6: about \u00a326", font=font("georgiab.ttf", 34), fill=(255, 214, 80), anchor="lm")

# List card
lx0, ly0, lx1, ly1 = 50, 336, 520, 1084
g.card3d((lx0, ly0, lx1, ly1), (250, 250, 246), (226, 232, 226), r=40, lift=1.8, glow=(255, 200, 40))
d.text((lx0 + 74, ly0 + 52), "\U0001F384", font=emoji(36), embedded_color=True, anchor="mm")
d.text((lx0 + 104, ly0 + 52), "Trimmings for 6", font=font("segoeuib.ttf", 36), fill=(12, 70, 52), anchor="lm")
d.line([(lx0 + 30, ly0 + 96), (lx1 - 30, ly0 + 96)], fill=(190, 205, 198), width=2)
y = ly0 + 128
row = 54
for label, qty, tot in ITEMS:
    name = label + (f"  x{qty}" if qty > 1 else "")
    d.text((lx0 + 34, y), name, font=font("segoeui.ttf", 29), fill=(30, 30, 30), anchor="lm")
    d.text((lx1 - 34, y), f"\u00a3{tot:.2f}", font=font("segoeuib.ttf", 29), fill=(12, 70, 52), anchor="rm")
    y += row
# total band
ty0 = y - 18
g.card3d((lx0 + 22, ty0, lx1 - 22, ty0 + 96), (46, 164, 124), (10, 70, 54), r=24, lift=1.0)
d.text((lx0 + 48, ty0 + 48), "Total", font=font("segoeuib.ttf", 36), fill="white", anchor="lm")
d.text((lx1 - 48, ty0 + 48), f"\u00a3{TOTAL:.2f}", font=font("segoeuib.ttf", 44), fill=(255, 226, 110), anchor="rm")
d.text(((lx0 + lx1) / 2, ly1 - 40), "Turkey not included  \u00b7  prices checked 14 Dec", font=font("segoeui.ttf", 19),
       fill=(110, 110, 110), anchor="mm")

# Feature cards
feats = [
    ("\U0001F4CB", "Ready-made list", "all the trimmings for 6", True),
    ("\U0001F4B7", "About \u00a34.33 a head", "before the turkey", False),
    ("\u2705", "Cheapest price shown", "for every item on the list", False),
    ("\U0001F6D2", "One tap to your basket", "then add your own extras", True),
]
x0, x1 = 556, 1016
top, ch, gap = 334, 156, 20
for i, (ico, t1, t2, gold) in enumerate(feats):
    yy = top + i * (ch + gap)
    if gold:
        g.card3d((x0, yy, x1, yy + ch), *g.GOLD, r=30, lift=1.3, glow=(255, 200, 40))
        c1, c2 = (60, 38, 0), (95, 60, 0)
    else:
        g.card3d((x0, yy, x1, yy + ch), (46, 164, 124), (10, 70, 54), r=30, lift=1.2)
        c1, c2 = (255, 255, 255), (205, 232, 222)
    d.text((x0 + 62, yy + ch / 2), ico, font=emoji(62), embedded_color=True, anchor="mm")
    d.text((x0 + 120, yy + ch / 2 - 22), t1, font=font("segoeuib.ttf", 30), fill=c1, anchor="lm")
    d.text((x0 + 120, yy + ch / 2 + 24), t2, font=font("segoeui.ttf", 23), fill=c2, anchor="lm")

# CTA
g.card3d((60, 1110, 1020, 1206), *g.GOLD, r=51, lift=1.5, glow=(255, 200, 40))
d.text((540, 1158), "See the list:  jerseybasket.je/#xmas", font=font("segoeuib.ttf", 44), fill=(50, 30, 0), anchor="mm")
d.text((540, 1250), f"Free, no sign-up  \u00b7  Join {SHOPPERS} Jersey shoppers", font=font("segoeui.ttf", 25),
       fill=(215, 232, 224), anchor="mm")

g.img.save(out)
print("saved", out, "total", round(TOTAL, 2), "list bottom", ty0 + 96)

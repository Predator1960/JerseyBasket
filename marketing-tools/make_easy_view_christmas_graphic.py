"""Easy view 'doing the shop for someone else' graphic (4:5, Facebook / Instagram / LinkedIn), 14 Dec 2026.
Shows a drawn Easy view 'Find a price' result using real live figures (Tetley 40, 14 Dec 2026).
Usage: python marketing-tools/make_easy_view_christmas_graphic.py [out.png]
Default output: C:/Users/eamon/Downloads/JerseyBasket Easy view Christmas shop.png
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import ImageDraw
import glossy as g

SHOPPERS = "3,600+"
out = sys.argv[1] if len(sys.argv) > 1 else "C:/Users/eamon/Downloads/JerseyBasket Easy view Christmas shop.png"

g.init()
g.sparkles(seed=21, n=9, area=(600, 20, 1060, 190))
g.sparkles(seed=8, n=7, area=(1022, 300, 1068, 1100))
d, W, H = g.d, g.W, g.H
font, emoji = g.font, g.emoji

# Header
d.text((60, 66), "JerseyBasket.je", font=font("georgiab.ttf", 42), fill="white", anchor="lm")
g.pill((60, 108, 330, 154), "EASY VIEW", *g.GOLD, ink=g.INK_GOLD, size=23, lift=0.7, glow=(255, 200, 40))
d.text((60, 222), "Doing the shop for Mum?", font=font("georgiab.ttf", 64), fill="white", anchor="lm")
d.text((60, 290), "Big text, and the cheapest shop first", font=font("georgiab.ttf", 34), fill=(255, 214, 80), anchor="lm")

# Phone: drawn Easy view "Find a price" screen
px0, py0, px1, py1 = 50, 336, 520, 1124
g.card3d((px0, py0, px1, py1), (52, 60, 72), (14, 18, 26), r=46, lift=1.8, glow=(255, 200, 40))
sx0, sy0, sx1, sy1 = px0 + 16, py0 + 16, px1 - 16, py1 - 16
d.rounded_rectangle([sx0, sy0, sx1, sy1], radius=32, fill=(246, 248, 246))
cx = (sx0 + sx1) / 2
d.text((cx, sy0 + 44), "Find a price", font=font("segoeuib.ttf", 40), fill=(12, 70, 52), anchor="mm")
# search box
d.rounded_rectangle([sx0 + 22, sy0 + 84, sx1 - 22, sy0 + 156], radius=18, fill="white", outline=(12, 78, 60), width=4)
d.text((sx0 + 44, sy0 + 120), "tea bags", font=font("segoeui.ttf", 36), fill=(30, 30, 30), anchor="lm")
d.text((sx1 - 52, sy0 + 120), "\U0001F50D", font=emoji(32), embedded_color=True, anchor="mm")
# result card
ry0 = sy0 + 176
d.rounded_rectangle([sx0 + 18, ry0, sx1 - 18, ry0 + 400], radius=22, fill="white", outline=(210, 222, 216), width=2)
d.text((sx0 + 42, ry0 + 40), "Tetley 40 Original", font=font("segoeuib.ttf", 36), fill=(20, 20, 20), anchor="lm")
d.text((sx0 + 42, ry0 + 84), "Tea Bags 125g", font=font("segoeuib.ttf", 36), fill=(20, 20, 20), anchor="lm")
# cheapest band
g.card3d((sx0 + 36, ry0 + 118, sx1 - 36, ry0 + 232), (46, 164, 124), (10, 70, 54), r=20, lift=0.8)
d.text((sx0 + 60, ry0 + 152), "Cheapest at Co-op", font=font("segoeuib.ttf", 30), fill="white", anchor="lm")
d.text((sx0 + 60, ry0 + 200), "\u00a31.95", font=font("segoeuib.ttf", 46), fill=(255, 226, 110), anchor="lm")
# dearer rows
d.text((sx0 + 42, ry0 + 268), "Dearer at:", font=font("segoeui.ttf", 28), fill=(90, 90, 90), anchor="lm")
d.text((sx0 + 42, ry0 + 312), "Iceland  \u00a32.00", font=font("segoeuib.ttf", 32), fill=(60, 60, 60), anchor="lm")
d.text((sx0 + 42, ry0 + 356), "Alliance  \u00a32.10", font=font("segoeuib.ttf", 32), fill=(60, 60, 60), anchor="lm")
# add button
g.card3d((sx0 + 36, ry0 + 424, sx1 - 36, ry0 + 506), *g.GOLD, r=22, lift=1.0)
d.text((cx, ry0 + 465), "+ Add to my list", font=font("segoeuib.ttf", 34), fill=g.INK_GOLD, anchor="mm")
d.text((cx, sy1 - 34), "Prices are a guide. Please check in store.", font=font("segoeui.ttf", 20), fill=(120, 120, 120), anchor="mm")

# Feature cards
feats = [
    ("\U0001F453", "Bigger text", "easy to read, no squinting", True),
    ("\U0001F50E", "Type it, see the price", "cheapest Jersey shop first", False),
    ("\U0001F4F1", "One tap next time", "add it to their home screen", False),
    ("\U0001F381", "Free, no sign-up", "nothing to download", True),
]
x0, x1 = 556, 1016
top, ch, gap = 334, 162, 20
for i, (ico, t1, t2, gold) in enumerate(feats):
    y = top + i * (ch + gap)
    if gold:
        g.card3d((x0, y, x1, y + ch), *g.GOLD, r=30, lift=1.3, glow=(255, 200, 40))
        c1, c2 = (60, 38, 0), (95, 60, 0)
    else:
        g.card3d((x0, y, x1, y + ch), (46, 164, 124), (10, 70, 54), r=30, lift=1.2)
        c1, c2 = (255, 255, 255), (205, 232, 222)
    d.text((x0 + 62, y + ch / 2), ico, font=emoji(62), embedded_color=True, anchor="mm")
    d.text((x0 + 120, y + ch / 2 - 22), t1, font=font("segoeuib.ttf", 30), fill=c1, anchor="lm")
    d.text((x0 + 120, y + ch / 2 + 24), t2, font=font("segoeui.ttf", 23), fill=c2, anchor="lm")

# CTA
g.card3d((60, 1150, 1020, 1252), *g.GOLD, r=51, lift=1.5, glow=(255, 200, 40))
d.text((540, 1201), "Try it free:  jerseybasket.je/?easy", font=font("segoeuib.ttf", 44), fill=(50, 30, 0), anchor="mm")
d.text((540, 1300), f"Set it up on their phone this Christmas  \u00b7  Join {SHOPPERS} Jersey shoppers",
       font=font("segoeui.ttf", 25), fill=(215, 232, 224), anchor="mm")

g.img.save(out)
print("saved", out)

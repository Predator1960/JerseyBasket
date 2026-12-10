"""Easy view promo graphic (4:5, Facebook / Instagram / LinkedIn), drawn phone with a big-text tick list.
Usage: python marketing-tools/make_easy_view_graphic.py [out.png]
Default output: C:/Users/eamon/Downloads/JerseyBasket Easy view.png
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glossy as g

SHOPPERS = "3,500+"
out = sys.argv[1] if len(sys.argv) > 1 else "C:/Users/eamon/Downloads/JerseyBasket Easy view.png"

g.init()
g.sparkles(seed=11, n=9, area=(600, 20, 1060, 190))
g.sparkles(seed=5, n=7, area=(1022, 300, 1068, 1100))
d = g.d
font, emoji = g.font, g.emoji

# Header
d.text((60, 66), "JerseyBasket.je", font=font("georgiab.ttf", 42), fill="white", anchor="lm")
g.pill((60, 108, 330, 154), "EASY VIEW", *g.GOLD, ink=g.INK_GOLD, size=23, lift=0.7, glow=(255, 200, 40))
d.text((60, 222), "Shopping made simple", font=font("georgiab.ttf", 68), fill="white", anchor="lm")
d.text((60, 290), "Big text, big buttons, one simple list", font=font("georgiab.ttf", 34), fill=(255, 214, 80), anchor="lm")

# Drawn phone
px0, py0, pw, ph = 64, 350, 440, 760
g.card3d((px0 - 16, py0 - 16, px0 + pw + 16, py0 + ph + 16), (52, 60, 72), (14, 18, 26), r=46, lift=1.8, glow=(255, 200, 40))
d.rounded_rectangle([px0, py0, px0 + pw, py0 + ph], radius=32, fill=(14, 64, 46))
d.text((px0 + pw / 2, py0 + 52), "My list", font=font("segoeuib.ttf", 44), fill="white", anchor="mm")
items = [("Milk", True), ("Bread", True), ("Eggs", True), ("Teabags", False), ("Butter", False), ("Potatoes", False)]
iy, rh = py0 + 104, 106
big = font("segoeuib.ttf", 42)
for name, done in items:
    d.rounded_rectangle([px0 + 18, iy, px0 + pw - 18, iy + rh - 16], radius=18,
                        fill=(255, 255, 255, 40) if done else (255, 255, 255, 235))
    bx, by = px0 + 40, iy + (rh - 16) / 2
    if done:
        d.rounded_rectangle([bx, by - 26, bx + 52, by + 26], radius=10, fill=(34, 197, 94))
        d.line([(bx + 12, by), (bx + 23, by + 12), (bx + 42, by - 14)], fill="white", width=7, joint="curve")
        d.text((bx + 76, by), name, font=big, fill=(200, 230, 215), anchor="lm")
        tw = d.textlength(name, font=big)
        d.line([(bx + 76, by + 2), (bx + 76 + tw, by + 2)], fill=(200, 230, 215), width=4)
    else:
        d.rounded_rectangle([bx, by - 26, bx + 52, by + 26], radius=10, outline=(14, 64, 46), width=5)
        d.text((bx + 76, by), name, font=big, fill=(14, 40, 30), anchor="lm")
    iy += rh

# Feature cards
feats = [
    ("\U0001F453", "Bigger text", "easy to read, no squinting", True),
    ("\U0001F446", "Bigger buttons", "no fiddly little taps", False),
    ("\u2705", "Tick off as you shop", "one simple list", False),
    ("\U0001F6D2", "Same prices", "18,000+ products, every store", True),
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
d.text((540, 1300), f"Set it up for Mum, Dad or Gran this Christmas  \u00b7  Join {SHOPPERS} Jersey shoppers",
       font=font("segoeui.ttf", 25), fill=(215, 232, 224), anchor="mm")

g.img.save(out)
print("saved", out)

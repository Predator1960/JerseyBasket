"""'82 to go' countdown graphic, 1080 x 1350, glossy 3D style.
Usage: python marketing-tools/make_to_go_graphic.py 3918 4000 [phone-size preview.png]"""
import os, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glossy as g

NOW, GOAL = int(sys.argv[1]), int(sys.argv[2])
OUT = os.path.join(os.path.expanduser("~"), "Downloads", f"JerseyBasket {GOAL - NOW} to go.png")
WHITE, SOFT, YEL, GREEN = (255, 255, 255), (222, 242, 232), (255, 222, 90), (12, 78, 60)
g.init()
for s, n, area in [(3, 5, (0, 0, 340, 125)), (5, 5, (740, 0, 1080, 125)), (8, 5, (0, 150, 150, 420)), (9, 5, (930, 150, 1080, 420))]:
    g.sparkles(s, n, area)
d = g.d


def raised(xy, text, f, fill, side, depth=9):
    m = Image.new("L", (g.W, g.H), 0)
    ImageDraw.Draw(m).text(xy, text, font=f, fill=255, anchor="mm")
    g.drop_shadow(m, offset=(0, depth + 10), blur=14, strength=170)
    for k in range(depth, 0, -1): d.text((xy[0], xy[1] + k), text, font=f, fill=side, anchor="mm")
    d.text(xy, text, font=f, fill=fill, anchor="mm")


d.text((540, 62), "JerseyBasket", font=g.font("georgiab.ttf", 50), fill=WHITE, anchor="mm")
raised((540, 262), str(GOAL - NOW), g.font("seguibl.ttf", 330), YEL, (164, 92, 0), 16)
raised((540, 470), "TO GO!", g.font("seguibl.ttf", 116), WHITE, (120, 160, 142), 9)
d.text((540, 582), f"until {GOAL:,} people have used the app", font=g.font("segoeuib.ttf", 46), fill=WHITE, anchor="mm")

# progress bar
x0, y0, x1, y1 = 70, 640, 1010, 736
g.card3d((x0, y0, x1, y1), (8, 58, 42), (18, 92, 68), r=48, lift=.7)
end = x0 + 10 + int((x1 - x0 - 20) * NOW / GOAL)
g.card3d((x0 + 10, y0 + 10, end, y1 - 10), *g.GOLD, r=38, lift=.3)
d.text(((x0 + end) / 2, (y0 + y1) / 2 - 1), f"{NOW:,} so far", font=g.font("seguibl.ttf", 44), fill=g.INK_GOLD, anchor="mm")

d.text((540, 796), "Can we get there by New Year?", font=g.font("seguibl.ttf", 50), fill=YEL, anchor="mm")

for i, (t, a, b) in enumerate([("Search", "for something", "you buy weekly"), ("Compare", "Jersey's", "supermarkets"), ("Share", "it with", "one friend")]):
    x = 44 + i * 336; cx = x + 160
    g.card3d((x, 858, x + 320, 1090), (255, 255, 255), (206, 222, 214), r=34, lift=.9)
    d.text((cx, 912), f"{i + 1}. {t}", font=g.font("seguibl.ttf", 46), fill=GREEN, anchor="mm")
    d.text((cx, 984), a, font=g.font("segoeuib.ttf", 36), fill=(40, 70, 58), anchor="mm")
    d.text((cx, 1032), b, font=g.font("segoeuib.ttf", 36), fill=(40, 70, 58), anchor="mm")

g.pill((130, 1134, 950, 1246), "jerseybasket.je", *g.GOLD, ink=g.INK_GOLD, size=58, face="seguibl.ttf", lift=.9)
d.text((540, 1296), "Free. No sign-up. Nothing to download.", font=g.font("segoeuib.ttf", 36), fill=SOFT, anchor="mm")
g.img.save(OUT); print(OUT, g.img.size)
if len(sys.argv) > 3: g.img.resize((360, 450), Image.LANCZOS).save(sys.argv[3])

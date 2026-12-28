"""January Quiz launch graphic, 1080 x 1350, glossy 3D style. Usage: python marketing-tools/make_january_quiz_graphic.py"""
import os, sys
from PIL import Image, ImageDraw, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glossy as g

OUT = os.path.join(os.path.expanduser("~"), "Downloads", "JerseyBasket January Quiz launch.png")
WHITE, SOFT, YEL = (255, 255, 255), (222, 242, 232), (255, 222, 90)
PURPLE = ((158, 76, 240), (84, 24, 140))
g.init(); 
for s, n, area in [(3, 5, (0, 0, 340, 125)), (5, 5, (740, 0, 1080, 125)), (8, 4, (0, 340, 135, 520)), (9, 4, (945, 340, 1080, 520)), (4, 3, (0, 1070, 122, 1215)), (6, 3, (958, 1070, 1080, 1215))]:
    g.sparkles(s, n, area)   # kept clear of the writing
d = g.d


def raised(xy, text, f, fill, side, depth=9, anchor="mm"):
    """Chunky 3D lettering: soft shadow, solid side, bright face."""
    m = Image.new("L", (g.W, g.H), 0)
    ImageDraw.Draw(m).text(xy, text, font=f, fill=255, anchor=anchor)
    g.drop_shadow(m, offset=(0, depth + 10), blur=14, strength=170)
    for k in range(depth, 0, -1): d.text((xy[0], xy[1] + k), text, font=f, fill=side, anchor=anchor)
    d.text(xy, text, font=f, fill=fill, anchor=anchor)


def fit(text, face, size, width):
    while d.textlength(text, font=g.font(face, size)) > width: size -= 1
    return g.font(face, size)


d.text((540, 62), "JerseyBasket", font=g.font("georgiab.ttf", 50), fill=WHITE, anchor="mm")
raised((540, 180), "JANUARY QUIZ", fit("JANUARY QUIZ", "seguibl.ttf", 140, 960), YEL, (164, 92, 0), 11)
d.text((540, 292), "5 questions a week. Every answer is in the app.", font=fit("5 questions a week. Every answer is in the app.", "segoeuib.ttf", 42, 970), fill=WHITE, anchor="mm")

# five answer tiles: some found, some still to find
for i in range(5):
    x = 142 + i * 164; done = i < 3
    g.card3d((x, 344, x + 140, 484), *(((92, 220, 130), (16, 120, 62)) if done else ((255, 255, 255), (206, 222, 214))), r=30, lift=.8)
    d.text((x + 70, 412), "✓" if done else "?", font=g.font("seguisym.ttf" if done else "seguibl.ttf", 92), fill=WHITE if done else (20, 83, 45), anchor="mm", stroke_width=3 if done else 0, stroke_fill=WHITE)


def prizes(box, cols, ink, sub, title, note, first, draw):
    x0, y0, x1, y1 = box; cx = (x0 + x1) / 2
    g.card3d(box, *cols, r=38, lift=1.1)
    d.text((cx, y0 + 52), title, font=g.font("seguibl.ttf", 46), fill=ink, anchor="mm")
    d.text((cx, y0 + 100), note, font=g.font("segoeuib.ttf", 29), fill=sub, anchor="mm")
    d.text((cx, y0 + 206), first, font=g.font("seguibl.ttf", 150), fill=ink, anchor="mm")
    d.text((cx, y0 + 304), "voucher for the top score", font=g.font("segoeuib.ttf", 31), fill=ink, anchor="mm")
    d.line([x0 + 50, y0 + 342, x1 - 50, y0 + 342], fill=(*sub, 110), width=2)
    d.text((cx, y0 + 380), f"{draw} voucher", font=g.font("seguibl.ttf", 42), fill=ink, anchor="mm")
    d.text((cx, y0 + 424), "drawn from other players", font=g.font("segoeuib.ttf", 29), fill=sub, anchor="mm")


prizes((44, 530, 526, 986), g.GOLD, g.INK_GOLD, (96, 62, 0), "Main quiz", "in the full app", "£25", "£10")
prizes((554, 530, 1036, 986), PURPLE, WHITE, (236, 220, 255), "Easier quiz", "in Easy view, big text", "£10", "£5")

d.text((540, 1040), "New questions every Monday in January", font=g.font("segoeuib.ttf", 40), fill=WHITE, anchor="mm")
g.pill((130, 1084, 950, 1194), "Play free at jerseybasket.je", (255, 255, 255), (214, 230, 222), ink=(12, 78, 60), size=50, face="seguibl.ttf", lift=.9)
d.text((540, 1246), "Jersey residents aged 18+. Enter one quiz or the other.", font=g.font("segoeuib.ttf", 31), fill=SOFT, anchor="mm")
d.text((540, 1290), "Winners choose the supermarket. Full rules in the app.", font=g.font("segoeuib.ttf", 31), fill=SOFT, anchor="mm")
g.img.save(OUT); print(OUT, g.img.size)
g.img.resize((360, 450), Image.LANCZOS).save(sys.argv[1]) if len(sys.argv) > 1 else None

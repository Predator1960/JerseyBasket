"""Lotty storybook pages as 1080 x 1350 pictures: artwork on top, words underneath, glossy 3D style.

Usage:  python marketing-tools/make_lotty_story_pictures.py <folder with a00.img .. a10.img> [out folder]
"""
import os, sys
from PIL import Image, ImageDraw, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glossy as g

SRC = sys.argv[1]
OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.expanduser("~"), "Downloads", "JerseyBasket Lotty story")
os.makedirs(OUT, exist_ok=True)
INK = (28, 44, 38)
PAGES = [
    "Managing a household budget in Jersey could be a tricky puzzle. Sitting at her kitchen table with her monthly expenses, Lotty frowned gently at a stack of grocery receipts. Beside her chair, her loyal black-and-tan dog Gizmo tilted his head in sympathy. There had to be a smarter way to handle the weekly shop.",
    "Lotty picked up her phone and opened JerseyBasket.je. Built specifically for island residents, the site allowed users to build a complete grocery list and instantly compare total basket prices across Jersey’s major supermarkets.",
    "She started by adding her weekly basics: fresh milk, whole-grain bread, and free-range eggs. As each item dropped into her digital basket, JerseyBasket.je dynamically calculated which local store would offer the best overall deal.",
    "Next came the produce aisle. Lotty added local Jersey Royal potatoes, crisp carrots, and fresh apples. Comparing overall basket totals meant she didn’t have to guess which supermarket had the best value for money.",
    "She added cleaning supplies, pantry essentials, and couldn’t forget a bag of crunchy treats for Gizmo. With her entire shopping list complete, JerseyBasket.je clearly highlighted the supermarket offering the lowest total bill.",
    "Looking at the screen, Lotty beamed. One supermarket came out cheapest for her basket. She had found her store without leaving the sofa.",
    "With a good idea of where to find the best prices on the island, Lotty preferred to do her shopping in person. She grabbed her reusable tote bags and car keys, ready to go.",
    "Arriving at her chosen supermarket in Jersey, Lotty pushed a trolley into the bright, cheerful store aisles. Guided by her JerseyBasket.je list on her phone, she walked right to the shelves with complete confidence.",
    "She picked out her fresh produce, dairy, and household goods, enjoying the hands-on satisfaction of selecting her own items while knowing she’d checked the prices before she left home. Also marking the items off as she put them in the basket.",
    "Back home in her sunlit kitchen, Lotty unpacked her smart haul. As her little Gizmo happily enjoyed his treat, Lotty felt a deep sense of accomplishment. Try it free at JerseyBasket.je. No sign-up needed. Prices can change, so check in store.",
]


def place_art(n, box, r=34):
    x0, y0, x1, y1 = box
    w, h = x1 - x0, y1 - y0
    a = Image.open(os.path.join(SRC, f"a{n:02d}.img")).convert("RGB")
    s = w / a.width
    a = a.resize((w, round(a.height * s)), Image.LANCZOS)
    top = max(0, round((a.height - h) * .35))
    a = a.crop((0, top, w, top + h))
    g.card3d((x0 - 12, y0 - 12, x1 + 12, y1 + 12), (255, 255, 255), (228, 238, 233), r=r + 10, lift=1.1)
    m = Image.new("L", (w * 2, h * 2), 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, w * 2 - 1, h * 2 - 1], r * 2, fill=255)
    g.img.paste(a, (x0, y0), m.resize((w, h), Image.LANCZOS))


def wrap(text, f, width):
    out, line = [], ""
    for word in text.split():
        t = (line + " " + word).strip()
        if g.d.textlength(t, font=f) <= width: line = t
        else: out.append(line); line = word
    return out + [line]


# covers: one for posts, one for the video
for name, line in [("00 Cover.png", "Swipe to read Lotty’s story  ›"), ("00 Video cover.png", "Listen to Lotty and Gizmo’s story")]:
    g.init()
    place_art(0, (70, 44, 1010, 1130))
    g.card3d((44, 1040, 1036, 1256), *g.GOLD, r=36, lift=1.1)
    g.d.text((540, 1110), "Smart Shopping", font=g.font("georgiab.ttf", 76), fill=g.INK_GOLD, anchor="mm")
    g.d.text((540, 1196), "with JerseyBasket", font=g.font("georgiab.ttf", 62), fill=g.INK_GOLD, anchor="mm")
    g.d.text((540, 1304), line, font=g.font("segoeuib.ttf", 36), fill=(255, 255, 255), anchor="mm")
    g.img.save(os.path.join(OUT, name))

for i, text in enumerate(PAGES, 1):
    g.init()
    place_art(i, (152, 36, 928, 926))
    box = (44, 958, 1036, 1270)
    g.card3d(box, (255, 255, 255), (238, 244, 241), r=32, lift=1.0)
    for size in range(42, 25, -1):
        f = g.font("georgia.ttf", size); lines = wrap(text, f, 912); lh = round(size * 1.36)
        if len(lines) * lh <= 268: break
    y = (box[1] + box[3]) / 2 - (len(lines) - 1) * lh / 2
    for k, l in enumerate(lines):
        g.d.text((84, y + k * lh), l, font=f, fill=INK, anchor="lm")
    g.d.text((64, 1310), "jerseybasket.je", font=g.font("segoeuib.ttf", 36), fill=(255, 214, 80), anchor="lm")
    g.d.text((1016, 1310), f"{i} of 10", font=g.font("segoeuib.ttf", 32), fill=(225, 240, 232), anchor="rm")
    g.img.save(os.path.join(OUT, f"{i:02d} Page {i}.png"))
    print(i, "text size", size, "lines", len(lines))


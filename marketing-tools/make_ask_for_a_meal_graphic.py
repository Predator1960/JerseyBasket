"""Social post graphic (1080 x 1350) for "Ask for a meal" in My meals, glossy 3D style.

Usage:  python marketing-tools/make_ask_for_a_meal_graphic.py [out.png]
Default output: Downloads/JerseyBasket Ask for a meal.png
No prices and no real request counts are shown, so nothing on the image goes out of date.
"""
import os, sys
import qrcode
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
import glossy as g

URL = "https://jerseybasket.je"
SHOWN_URL = "jerseybasket.je"

g.init()
g.sparkles(seed=61, n=8, area=(0, 0, 190, 420))
g.sparkles(seed=62, n=8, area=(g.W - 190, 0, g.W, 420))
d, W, H, font = g.d, g.W, g.H, g.font
M = 70
WHITE, CREAM, GOLDINK = (255, 255, 255), (225, 240, 232), (255, 214, 80)
ORANGE = ((251, 146, 60), (194, 65, 12))
DARK, MUTED, OR_INK = (17, 24, 39), (90, 100, 115), (194, 65, 12)


def centred(y, text, face, size, fill=WHITE):
    d.text((W / 2, y), text, font=font(face, size), fill=fill, anchor="mm")


# Header
centred(70, "JerseyBasket.je", "georgiab.ttf", 56)
g.pill((W / 2 - 230, 106, W / 2 + 230, 166), "MY MEALS: YOU CHOOSE", *g.GOLD, ink=g.INK_GOLD, size=36, lift=0.9, glow=(255, 200, 40))
centred(236, "Can't see your meal?", "georgiab.ttf", 76)
centred(318, "Ask for it!", "georgiab.ttf", 84, fill=GOLDINK)
centred(386, "When 5 people ask, we add it for everyone.", "segoeui.ttf", 38, fill=CREAM)

# Mock "Ask for a meal" panel (white card)
cx0, cy0, cx1, cy1 = M + 40, 430, W - M - 40, 806
g.card3d((cx0, cy0, cx1, cy1), (255, 255, 255), (236, 243, 239), r=40, lift=1.2, glow=(255, 214, 80))
d.text((cx0 + 36, cy0 + 42), "🙋", font=g.emoji(40), embedded_color=True, anchor="lm")
d.text((cx0 + 92, cy0 + 42), "Can't see your meal? Ask for it", font=font("segoeuib.ttf", 34), fill=OR_INK, anchor="lm")
d.text((cx0 + 36, cy0 + 92), "Others are asking for:", font=font("segoeuib.ttf", 28), fill=MUTED, anchor="lm")
asks = [("Chicken fajitas", 4, False), ("Shepherd's pie", 3, True), ("Beef stew", 2, False)]
ry = cy0 + 112
for name, n, mine in asks:
    rx0, rx1 = cx0 + 30, cx1 - 30
    d.rounded_rectangle([rx0, ry, rx1, ry + 52], radius=14, fill=(255, 247, 237), outline=(253, 186, 116), width=2)
    d.text((rx0 + 22, ry + 26), name, font=font("segoeuib.ttf", 32), fill=DARK, anchor="lm")
    # progress dots: n of 5
    dx = rx1 - 380
    for i in range(5):
        x = dx + i * 30
        d.ellipse([x, ry + 16, x + 20, ry + 36], fill=(234, 88, 12) if i < n else (229, 231, 235))
    d.text((dx + 154, ry + 26), f"{n} of 5", font=font("segoeui.ttf", 26), fill=MUTED, anchor="lm")
    bx0 = rx1 - 104
    if mine:
        d.text((bx0 + 2, ry + 26), "✅", font=g.emoji(24), embedded_color=True, anchor="lm")
        d.text((rx1 - 16, ry + 26), "You", font=font("segoeuib.ttf", 24), fill=(21, 128, 61), anchor="rm")
    else:
        d.rounded_rectangle([bx0, ry + 9, rx1 - 12, ry + 43], radius=17, outline=(251, 146, 60), width=2)
        d.text(((bx0 + rx1 - 12) / 2, ry + 26), "Ask too", font=font("segoeuib.ttf", 22), fill=OR_INK, anchor="mm")
    ry += 60
g.pill((cx0 + 30, ry + 6, cx1 - 30, ry + 58), "5 of 5  =  added for everyone", *ORANGE, size=30, lift=0.4)

# Three steps
steps = [("1", "Open My meals", "find it in  ♥ Saved  >  My meals"),
         ("2", "Tap \"Ask for it\"", "type your meal, or tap Ask too"),
         ("3", "5 asks and it's added", "ingredients + cheapest shop for each")]
y, row_h, gap = 824, 76, 8
for i, (n, big, small) in enumerate(steps):
    top = y + i * (row_h + gap)
    g.card3d((M, top, W - M, top + row_h), *g.GREEN, r=30, lift=0.8)
    cx, cyy = M + 66, top + row_h / 2
    g.card3d((cx - 34, cyy - 34, cx + 34, cyy + 34), *g.GOLD, r=34, lift=0.3)
    d.text((cx, cyy), n, font=font("georgiab.ttf", 44), fill=g.INK_GOLD, anchor="mm")
    d.text((M + 130, cyy - 17), big, font=font("segoeuib.ttf", 38), fill=WHITE, anchor="lm")
    d.text((M + 130, cyy + 22), small, font=font("segoeui.ttf", 28), fill=CREAM, anchor="lm")
y += 3 * (row_h + gap) + 8

# Link + QR
qr = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M, box_size=10, border=1)
qr.add_data(URL); qr.make(fit=True)
QS = 106
q = qr.make_image(fill_color=(10, 60, 40), back_color="white").convert("RGB").resize((QS, QS), Image.NEAREST)
g.card3d((M, y, W - M, y + 132), (255, 255, 255), (236, 243, 239), r=30, lift=1.0)
g.img.paste(q, (W - M - QS - 14, y + 14))
d.text((M + 36, y + 40), "What's for dinner? You decide.", font=font("segoeuib.ttf", 34), fill=(12, 60, 42), anchor="lm")
d.text((M + 36, y + 92), SHOWN_URL, font=font("segoeuib.ttf", 52), fill=(29, 78, 216), anchor="lm")
y += 150

g.pill((M + 40, y, W - M - 40, y + 64), "Free  ·  No sign-up  ·  Ingredient lists", *g.GOLD, ink=g.INK_GOLD, size=31, lift=0.7)
centred(H - 30, "Which meal would you ask for?", "segoeui.ttf", 28, fill=CREAM)

out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.expanduser("~"), "Downloads", "JerseyBasket Ask for a meal.png")
g.img.save(out)
print("saved", out, "| bottom pill ends at", y + 64, "of", H)

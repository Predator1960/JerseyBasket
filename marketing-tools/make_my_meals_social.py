"""Social post graphic (1080 x 1350) for the JerseyBasket My meals launch, glossy 3D style.

Usage:  python marketing-tools/make_my_meals_social.py [out.png]
Default output: Downloads/JerseyBasket My Meals post.png
No prices are shown, so nothing on the image can go out of date.
"""
import os, sys
import qrcode
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
import glossy as g

URL = "https://jerseybasket.je"
SHOWN_URL = "jerseybasket.je"

g.init()
g.sparkles(seed=51, n=8, area=(0, 0, 190, 420))
g.sparkles(seed=52, n=8, area=(g.W - 190, 0, g.W, 420))
d, W, H, font = g.d, g.W, g.H, g.font
M = 70
WHITE, CREAM, GOLDINK = (255, 255, 255), (225, 240, 232), (255, 214, 80)
ORANGE = ((251, 146, 60), (194, 65, 12))
DARK, MUTED = (17, 24, 39), (90, 100, 115)


def centred(y, text, face, size, fill=WHITE):
    d.text((W / 2, y), text, font=font(face, size), fill=fill, anchor="mm")


# Header
centred(70, "JerseyBasket.je", "georgiab.ttf", 56)
g.pill((W / 2 - 220, 106, W / 2 + 220, 166), "NEW: MY MEALS", *g.GOLD, ink=g.INK_GOLD, size=38, lift=0.9, glow=(255, 200, 40))
centred(236, "Plan your meals,", "georgiab.ttf", 78)
centred(318, "shop in one tap", "georgiab.ttf", 78, fill=GOLDINK)
centred(386, "Save a meal once. Tick it each week. Done.", "segoeui.ttf", 38, fill=CREAM)

# Mock My meals screen (white card)
cx0, cy0, cx1, cy1 = M + 40, 430, W - M - 40, 772
g.card3d((cx0, cy0, cx1, cy1), (255, 255, 255), (236, 243, 239), r=40, lift=1.2, glow=(255, 214, 80))
d.text((cx0 + 36, cy0 + 40), "My meals", font=font("georgiab.ttf", 40), fill=(154, 52, 18), anchor="lm")
d.text((cx1 - 36, cy0 + 40), "this week", font=font("segoeui.ttf", 28), fill=MUTED, anchor="rm")
meals = [(True, "Spaghetti Bolognese", "6 ingredients"),
         (True, "Chicken curry", "8 ingredients"),
         (False, "Fish pie", "7 ingredients")]
ry = cy0 + 74
for ticked, name, sub in meals:
    rx0, rx1 = cx0 + 30, cx1 - 30
    d.rounded_rectangle([rx0, ry, rx1, ry + 52], radius=14,
                        fill=(255, 237, 213) if ticked else (246, 248, 250),
                        outline=(251, 146, 60) if ticked else (215, 222, 230), width=3)
    bx, by = rx0 + 16, ry + 10
    if ticked:
        d.rounded_rectangle([bx, by, bx + 32, by + 32], radius=8, fill=(234, 88, 12))
        d.line([(bx + 7, by + 17), (bx + 14, by + 24), (bx + 26, by + 9)], fill=WHITE, width=5, joint="curve")
    else:
        d.rounded_rectangle([bx, by, bx + 32, by + 32], radius=8, outline=(251, 146, 60), width=3)
    d.text((rx0 + 66, ry + 26), name, font=font("segoeuib.ttf", 32), fill=DARK, anchor="lm")
    d.text((rx1 - 18, ry + 26), sub, font=font("segoeui.ttf", 26), fill=MUTED, anchor="rm")
    ry += 62
g.pill((cx0 + 30, ry + 6, cx1 - 30, ry + 60), "Add 2 ticked meals to basket", *ORANGE, size=30, lift=0.4)

# Three steps
steps = [("1", "Save a meal once", "name it, add the ingredients"),
         ("2", "Tick this week's meals", "Bolognese, curry, fish pie..."),
         ("3", "One tap adds the lot", "every ingredient, cheapest store shown")]
y, row_h, gap = 796, 80, 8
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
d.text((M + 36, y + 40), "Find it in  ♥ Saved  >  My meals", font=font("segoeuib.ttf", 34), fill=(12, 60, 42), anchor="lm")
d.text((M + 36, y + 92), SHOWN_URL, font=font("segoeuib.ttf", 52), fill=(29, 78, 216), anchor="lm")
y += 150

g.pill((M + 40, y, W - M - 40, y + 64), "Free  ·  Kept on your phone  ·  No sign-up", *g.GOLD, ink=g.INK_GOLD, size=31, lift=0.7)
centred(H - 30, "What meal will you save first?", "segoeui.ttf", 28, fill=CREAM)

out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.expanduser("~"), "Downloads", "JerseyBasket My Meals post.png")
g.img.save(out)
print("saved", out, "| bottom pill ends at", y + 64, "of", H)

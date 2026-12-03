"""Social post graphic (1080 x 1350) for the Christmas trimmings meal link (jerseybasket.je/#xmas), glossy 3D style.

Usage:  python marketing-tools/make_xmas_trimmings_social.py [out.png]
Default output: Downloads/JerseyBasket Christmas trimmings post.png
No prices are shown (verify-first rule), so nothing on the image can go out of date.
The QR code opens the #xmas link, which offers the meal straight away.
"""
import os, sys
import qrcode
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
import glossy as g

URL = "https://jerseybasket.je/#xmas"
SHOWN_URL = "jerseybasket.je/#xmas"

g.init()
g.sparkles(seed=61, n=9, area=(0, 0, 190, 440))
g.sparkles(seed=62, n=9, area=(g.W - 190, 0, g.W, 440))
d, W, H, font = g.d, g.W, g.H, g.font
M = 70
WHITE, CREAM, GOLDINK = (255, 255, 255), (225, 240, 232), (255, 214, 80)
RED = ((239, 68, 68), (153, 27, 27))
DARK, MUTED = (17, 24, 39), (90, 100, 115)


def centred(y, text, face, size, fill=WHITE):
    d.text((W / 2, y), text, font=font(face, size), fill=fill, anchor="mm")


# Header
centred(70, "JerseyBasket.je", "georgiab.ttf", 56)
g.pill((W / 2 - 250, 106, W / 2 + 250, 166), "CHRISTMAS DINNER FOR 6", *RED, size=36, lift=0.9, glow=(255, 90, 90))
centred(236, "Your shopping list,", "georgiab.ttf", 78)
centred(318, "done in one tap", "georgiab.ttf", 78, fill=GOLDINK)
centred(386, "All the trimmings, ready to drop into My meals", "segoeui.ttf", 36, fill=CREAM)

# Ingredient card (white)
cx0, cy0, cx1, cy1 = M + 20, 432, W - M - 20, 820
g.card3d((cx0, cy0, cx1, cy1), (255, 255, 255), (236, 243, 239), r=40, lift=1.2, glow=(255, 214, 80))
d.text((cx0 + 36, cy0 + 42), "Christmas trimmings for 6", font=font("georgiab.ttf", 38), fill=(153, 27, 27), anchor="lm")
d.text((cx1 - 36, cy0 + 42), "9 items", font=font("segoeui.ttf", 28), fill=MUTED, anchor="rm")
left = ["Potatoes 2.5kg", "Carrots", "Parsnips", "Brussels sprouts", "Pigs in blankets"]
right = ["Sage & onion stuffing", "Gravy", "Cranberry sauce", "Christmas pudding"]
colx = [cx0 + 40, (cx0 + cx1) / 2 + 10]
for c, items in enumerate((left, right)):
    yy = cy0 + 96
    for it in items:
        bx, by = colx[c], yy - 15
        d.rounded_rectangle([bx, by, bx + 30, by + 30], radius=8, fill=(22, 128, 61))
        d.line([(bx + 6, by + 16), (bx + 13, by + 23), (bx + 24, by + 8)], fill=WHITE, width=5, joint="curve")
        d.text((bx + 44, yy), it, font=font("segoeuib.ttf", 30), fill=DARK, anchor="lm")
        yy += 48
d.line([(cx0 + 36, cy1 - 62), (cx1 - 36, cy1 - 62)], fill=(220, 228, 235), width=2)
d.text(((cx0 + cx1) / 2, cy1 - 30), "The turkey's up to you!  Change anything you like.", font=font("segoeui.ttf", 29), fill=MUTED, anchor="mm")

# Three steps
steps = [("1", "Open jerseybasket.je/#xmas", "or scan the code below"),
         ("2", "Tap \"Yes, add it\"", "it's saved in My meals"),
         ("3", "See what it costs", "at every Jersey supermarket")]
y, row_h, gap = 842, 78, 8
for i, (n, big, small) in enumerate(steps):
    top = y + i * (row_h + gap)
    g.card3d((M, top, W - M, top + row_h), *g.GREEN, r=30, lift=0.8)
    cx, cyy = M + 66, top + row_h / 2
    g.card3d((cx - 33, cyy - 33, cx + 33, cyy + 33), *g.GOLD, r=33, lift=0.3)
    d.text((cx, cyy), n, font=font("georgiab.ttf", 42), fill=g.INK_GOLD, anchor="mm")
    d.text((M + 130, cyy - 16), big, font=font("segoeuib.ttf", 36), fill=WHITE, anchor="lm")
    d.text((M + 130, cyy + 21), small, font=font("segoeui.ttf", 27), fill=CREAM, anchor="lm")
y += 3 * (row_h + gap) + 6

# Link + QR (QR opens the #xmas link)
qr = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M, box_size=10, border=1)
qr.add_data(URL); qr.make(fit=True)
QS = 106
q = qr.make_image(fill_color=(10, 60, 40), back_color="white").convert("RGB").resize((QS, QS), Image.NEAREST)
g.card3d((M, y, W - M, y + 132), (255, 255, 255), (236, 243, 239), r=30, lift=1.0)
g.img.paste(q, (W - M - QS - 14, y + 13))
d.text((M + 36, y + 40), "Scan or type the link:", font=font("segoeuib.ttf", 32), fill=(12, 60, 42), anchor="lm")
d.text((M + 36, y + 92), SHOWN_URL, font=font("segoeuib.ttf", 50), fill=(29, 78, 216), anchor="lm")
y += 148

g.pill((M + 40, y, W - M - 40, y + 60), "Free  ·  No sign-up  ·  Share it with the family", *g.GOLD, ink=g.INK_GOLD, size=30, lift=0.7)

out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.expanduser("~"), "Downloads", "JerseyBasket Christmas trimmings post.png")
g.img.save(out)
print("saved", out, "| bottom pill ends at", y + 60, "of", H)

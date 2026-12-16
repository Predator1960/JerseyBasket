"""Social post graphic (1080 x 1350) for Christmas Draw day (17 Dec 2026), glossy 3D style.

Usage:  python marketing-tools/make_draw_day_graphic.py [out.png]
Default output: Downloads/JerseyBasket Draw day.png
No names and no ticket numbers are shown.
"""
import os, sys
import qrcode
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
import glossy as g

URL = "https://jerseybasket.je"
SHOWN_URL = "jerseybasket.je"

g.init()
g.sparkles(seed=71, n=14, area=(0, 0, 230, 560))
g.sparkles(seed=72, n=14, area=(g.W - 230, 0, g.W, 560))
d, W, H, font = g.d, g.W, g.H, g.font
M = 70
WHITE, CREAM, GOLDINK = (255, 255, 255), (225, 240, 232), (255, 214, 80)
RED = ((239, 68, 68), (153, 27, 27))
DARK, MUTED = (17, 24, 39), (90, 100, 115)


def centred(y, text, face, size, fill=WHITE):
    d.text((W / 2, y), text, font=font(face, size), fill=fill, anchor="mm")


# Header
centred(70, "JerseyBasket.je", "georgiab.ttf", 56)
g.pill((W / 2 - 240, 106, W / 2 + 240, 166), "THURSDAY 17 DECEMBER", *g.GOLD, ink=g.INK_GOLD, size=36, lift=0.9, glow=(255, 200, 40))
d.text((W / 2, 262), "🤞", font=g.emoji(96), embedded_color=True, anchor="mm")
centred(380, "It's draw day!", "georgiab.ttf", 96, fill=GOLDINK)
centred(458, "Good luck to our November", "georgiab.ttf", 54)
centred(522, "Price Hunt winners", "georgiab.ttf", 54)

# Ticket card
tx0, ty0, tx1, ty1 = M + 30, 580, W - M - 30, 860
g.card3d((tx0, ty0, tx1, ty1), (255, 255, 255), (245, 240, 228), r=34, lift=1.2, glow=(255, 214, 80))
# ticket notches + perforation
bg = g.img.getpixel((5, (ty0 + ty1) // 2))
for nx in (tx0, tx1):
    d.ellipse([nx - 26, (ty0 + ty1) / 2 - 26, nx + 26, (ty0 + ty1) / 2 + 26], fill=bg)
px = tx0 + 300
for yy in range(ty0 + 24, ty1 - 24, 22):
    d.line([(px, yy), (px, yy + 11)], fill=(214, 200, 170), width=4)
# left stub: big numbers
d.text(((tx0 + px) / 2, ty0 + 100), "15", font=font("georgiab.ttf", 120), fill=(153, 27, 27), anchor="mm")
d.text(((tx0 + px) / 2, ty0 + 190), "TICKETS", font=font("segoeuib.ttf", 36), fill=DARK, anchor="mm")
d.text(((tx0 + px) / 2, ty0 + 234), "5 winners", font=font("segoeui.ttf", 30), fill=MUTED, anchor="mm")
# right: draw name
rx = (px + tx1) / 2
d.text((rx, ty0 + 62), "Channel Islands", font=font("georgiab.ttf", 44), fill=(12, 60, 42), anchor="mm")
d.text((rx, ty0 + 118), "Charity", font=font("georgiab.ttf", 44), fill=(12, 60, 42), anchor="mm")
d.text((rx, ty0 + 174), "Christmas Draw", font=font("georgiab.ttf", 44), fill=(12, 60, 42), anchor="mm")
d.text((rx - 70, ty0 + 236), "🎄", font=g.emoji(40), embedded_color=True, anchor="mm")
d.text((rx, ty0 + 236), "🎁", font=g.emoji(40), embedded_color=True, anchor="mm")
d.text((rx + 70, ty0 + 236), "⭐", font=g.emoji(40), embedded_color=True, anchor="mm")

# Thank-you strip
y = 896
g.card3d((M, y, W - M, y + 132), *g.GREEN, r=30, lift=0.8)
centred(y + 44, "Thank you for every receipt!", "segoeuib.ttf", 42)
centred(y + 94, "They help keep prices up to date for 3,600+ islanders", "segoeui.ttf", 30, fill=CREAM)
y += 150

# Link + QR
qr = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M, box_size=10, border=1)
qr.add_data(URL); qr.make(fit=True)
QS = 106
q = qr.make_image(fill_color=(10, 60, 40), back_color="white").convert("RGB").resize((QS, QS), Image.NEAREST)
g.card3d((M, y, W - M, y + 132), (255, 255, 255), (236, 243, 239), r=30, lift=1.0)
g.img.paste(q, (W - M - QS - 14, y + 14))
d.text((M + 36, y + 40), "Compare your Christmas shop", font=font("segoeuib.ttf", 34), fill=(12, 60, 42), anchor="lm")
d.text((M + 36, y + 92), SHOWN_URL, font=font("segoeuib.ttf", 52), fill=(29, 78, 216), anchor="lm")
y += 150

g.pill((M + 40, y, W - M - 40, y + 64), "Fingers crossed for a Jersey winner!", *RED, size=32, lift=0.7)
centred(H - 30, "Merry Christmas from JerseyBasket", "segoeui.ttf", 28, fill=CREAM)

out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.expanduser("~"), "Downloads", "JerseyBasket Draw day.png")
g.img.save(out)
print("saved", out, "| bottom pill ends at", y + 64, "of", H)

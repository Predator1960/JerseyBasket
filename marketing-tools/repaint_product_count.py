"""Repaint the product and user counts on the two bitmap adverts (no source files exist for them).
Edit PRODUCTS / USERS and the output names, then: python marketing-tools/repaint_product_count.py
Always starts from the November originals, so nothing gets blurrier each time.
"""
from PIL import Image, ImageDraw, ImageFont

ROOT = "C:/JerseyBasket/JERSEYBASKET/"
PRODUCTS, USERS = "18,500+", "3,700+"
JOBS = [  # source, output, [(text, box to clear, box for the number, clean background sample point)]
    ("Facebook Cover Photo - 17000 products + 3000 users.jpg", "Facebook Cover Photo - 18500 products + 3700 users.jpg",
     [(PRODUCTS, (155, 122, 200, 138), (156.7, 124.2, 197.3, 136.6), (208, 130)),
      (USERS, (572, 286, 682, 326), (575, 289, 680, 323.4), (690, 291))]),
    ("Advert fb instagram Tracy Lee 15-11-26.jpg", "Advert fb instagram Tracy Lee 22-12-26.jpg",
     [(PRODUCTS, (114, 203, 226, 239), (116.9, 206.3, 221.3, 237.2), (232, 220)),
      (USERS, (361, 212, 462, 249), (363.7, 214.7, 459, 246), (468, 225))]),
]
K = 8
for src, out, parts in JOBS:
    im = Image.open(ROOT + src).convert("RGB")
    dpi = im.info.get("dpi", (72, 72))
    for text, clear, box, bgp in parts:
        # number colour = the brightest typical pixel inside the old number
        px = sorted((im.getpixel((x, y)) for x in range(int(box[0]), int(box[2])) for y in range(int(box[1]), int(box[3]))), key=sum)
        ink, bg = px[int(len(px) * 0.93)], im.getpixel(bgp)
        ImageDraw.Draw(im).rectangle(clear, fill=bg)
        f = ImageFont.truetype("C:/Windows/Fonts/impact.ttf", 400)
        l, t, r, b = f.getbbox(text)
        m = Image.new("L", (r - l, b - t), 0)
        ImageDraw.Draw(m).text((-l, -t), text, font=f, fill=255)
        x0, y0, x1, y1 = [round(v * K) for v in box]
        big = Image.new("L", (im.width * K, (int(box[3]) + 4) * K), 0)
        big.paste(m.resize((x1 - x0, y1 - y0), Image.LANCZOS), (x0, y0))
        small = big.resize((im.width, int(box[3]) + 4), Image.BOX)
        im.paste(Image.new("RGB", small.size, ink), (0, 0), small)
        print(out, text, ink, bg)
    im.save(ROOT + out, quality=95, subsampling=0, dpi=dpi)

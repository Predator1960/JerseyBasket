"""Vertical video: three price gaps, one item per screen, same style as make_price_video.py (silent: add music when posting).

Usage:  python marketing-tools/make_three_prices_video.py <folder from capture_price_video.mjs> <out.mp4>
"""
import make_price_video as v
from make_price_video import text, show, put, ease, smooth, WHITE, SOFT, GOLD, GREEN, CX

ITEMS = [  # name lines, lowest, highest (normal prices, same product, shop names left out: the app has the answer)
    (["Plenty Ultrasorb", "kitchen roll, 2 pack"], 2.98, 5.25),              # Waitrose receipt 2 Dec, Co-op receipt 23 Dec
    (["Ben & Jerry's", "Chocolate Fudge Brownie"], 3.75, 6.00),              # Waitrose receipt 20 Nov, Co-op 22 Dec
    (["Tate & Lyle Fairtrade", "caster sugar, 1kg"], 2.35, 3.48),            # Co-op 22 Dec, Waitrose receipt 21 Nov
]
NOTES = ["Normal prices, seen 20 November to 23 December 2026.", "They can change, so check in store."]
HOOK, EACH = 2.3, 5.0
light = "segoeui.ttf"


def pill(s):
    f = v.font("seguisb.ttf", 200); w = int(f.getlength(s)) + 150; S = 2
    im = v.Image.new("RGBA", (w, 340), GOLD + (0,)); d = v.ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, w - 1, 339], 170, fill=GOLD + (255,)); d.text((w / 2, 158), s, font=f, fill=(6, 40, 28), anchor="mm")
    return im.resize((w // S, 340 // S), v.Image.LANCZOS)


H1, H2 = text("Same item.", 185), text("Different price.", 138, GOLD); H3 = text("Three from Jersey shops", 58, SOFT, light)
SC = []
for n, (name, lo, hi) in enumerate(ITEMS, 1):
    SC.append(dict(no=text(f"{n} of {len(ITEMS)}", 46, SOFT, light), a=text(name[0], 88), b=text(name[1], 72, WHITE, light),
                   l1=text("One shop", 52, SOFT, light), p1=text(f"£{lo:.2f}", 230, GREEN), l2=text("Another shop", 52, SOFT, light), p2=text(f"£{hi:.2f}", 230),
                   gap=pill(f"£{hi - lo:.2f} apart")))
total = sum(round((hi - lo) * 100) for _, lo, hi in ITEMS)
COUNT = [text(f"£{c / 100:.2f}", 320, GOLD) for c in range(total % 5, total + 1, 5)]
R1, R2 = text("difference on", 92), text("just three items.", 92)
N1, N2 = text("And no single shop", 100), text("was cheapest for all three.", 72, SOFT, light)
Q, Q2 = text("So which shops?", 92), text("Search and see.", 56, SOFT, light)
SM = [text(s, 34, SOFT, light) for s in NOTES]

T_SUM = HOOK + EACH * len(ITEMS); T_NO = T_SUM + 2.8; T_PH = T_NO + 2.6; T_END = T_PH + 4.6; SECS = T_END + 3.2


def frame(t):
    fr = v.bg(t)
    show(fr, H1, t + .5, 0, HOOK + .5, 740); show(fr, H2, t + .5, 0, HOOK + .5, 930); show(fr, H3, t + .5, 0, HOOK + .5, 1085)
    for i, s in enumerate(SC):
        a = HOOK + i * EACH; b = a + EACH
        show(fr, s["no"], t, a, b, 300); show(fr, s["a"], t, a + .05, b, 400); show(fr, s["b"], t, a + .1, b, 500)
        show(fr, s["l1"], t, a + .8, b, 660); show(fr, s["p1"], t, a + .85, b, 800)
        show(fr, s["l2"], t, a + 1.7, b, 985); show(fr, s["p2"], t, a + 1.75, b, 1125)
        show(fr, s["gap"], t, a + 2.7, b, 1350)
    show(fr, COUNT[round(ease((t - T_SUM) / .9) * (len(COUNT) - 1))], t, T_SUM, T_NO, 730)
    show(fr, R1, t, T_SUM + .15, T_NO, 970); show(fr, R2, t, T_SUM + .2, T_NO, 1085)
    show(fr, N1, t, T_NO, T_PH, 850); show(fr, N2, t, T_NO + .15, T_PH, 980)
    if T_PH <= t < T_END:
        u = t - T_PH; n = len(v.TYPED); done = .55 + .08 * n + .25
        show(fr, Q, t, T_PH, T_PH + done + .35, 300); show(fr, Q2, t, T_PH + .1, T_PH + done + .35, 400)
        im = v.FINAL if u > done else v.TYPED[min(n - 1, int((u - .55) / .08) + 1)] if u > .55 else v.TYPED[0]
        z = 1 + .1 * smooth((u - done - .15) / 1.2); k = ease(u / .7)
        top = 500 + (1 - k) * 700 - 430 * smooth((u - done - .15) / .8)
        put(fr, im, CX, top + im.height * z / 2, min(1, k * 1.5) * smooth((T_END - t) / .22), z)
    if t >= T_END:
        show(fr, v.E1, t, T_END, 999, 600); show(fr, v.E2, t, T_END + .08, 999, 770); show(fr, v.E3, t, T_END + .3, 999, 1010)
        show(fr, v.E4, t, T_END + .45, 999, 1180)
        for i, s in enumerate(SM): show(fr, s, t, T_END + .6, 999, 1320 + i * 48, rise=0)
    return fr


if __name__ == "__main__":
    print("seconds", round(SECS, 1), "total", total / 100); v.sys.exit(v.render(frame, SECS, v.OUT))

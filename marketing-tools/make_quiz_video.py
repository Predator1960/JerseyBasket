"""15-second vertical video for the January Quiz countdown, same style as make_price_video.py (silent: add music when posting).

Usage:  python marketing-tools/make_quiz_video.py <folder from capture_quiz_video.mjs> <out.mp4> [stills]
"""
import json, os, subprocess, sys
from multiprocessing import Pool
import make_price_video as v
from make_price_video import text, show, put, ease, smooth, Image, ImageDraw, WHITE, SOFT, GOLD, GREEN, CX, PW, PH, K

light = "segoeui.ttf"
def phone(name):   # the normal app is dark, so the strip behind the camera is dark too
    sc = Image.open(os.path.join(v.SRC, name + ".png")).convert("RGB").resize((PW, PH), Image.LANCZOS)
    im = v.phone(sc); strip = Image.new("RGB", (PW, 46), sc.getpixel((PW // 2, 2)))
    r = Image.new("L", (PW, 200), 0); ImageDraw.Draw(r).rounded_rectangle([0, 0, PW - 1, 260], 70, fill=255)
    im.paste(strip, (16, 16), r.crop((0, 0, PW, 46)))
    ImageDraw.Draw(im).rounded_rectangle([im.width / 2 - 90, 30, im.width / 2 + 90, 52], 11, fill=(40, 46, 52, 255))
    return im
HOME, QUIZ = [phone(f"h{i}") for i in range(4)], [phone(f"m{i}") for i in range(4)]
tile = json.load(open(os.path.join(v.SRC, "tile.json"))); TX, TY = 16 + tile["x"] * K, 62 + tile["y"] * K   # the quiz tile inside the phone picture

A1, A2, A3 = text("January", 220, GOLD), text("Quiz", 260, GOLD), text("Starts tomorrow", 104)
C = text("The clock is ticking.", 92)
B1, B2, B3 = text("5 questions", 170), text("a week.", 170), text("Every answer is in the app.", 66, GREEN)
P0, P1, P2 = text("Top score in January", 72, SOFT, light), text("£25", 360, GREEN), text("shopping voucher", 92)
P3 = text("Easier quiz: £10 voucher", 68, GOLD)
E1, E2 = text("Starts Monday", 138), text("4 January", 138); E4 = text("Free to enter.", 62, WHITE, light)
SM = [text(s, 35, SOFT, light) for s in ("Jersey residents aged 18+. Enter one quiz or the other.", "Full rules in the app. Not run by or connected with", "any social media site or supermarket.")]
T1, T2, T3, T4, SECS = 1.9, 7.9, 9.7, 12.0, 15


def frame(t):
    fr = v.bg(t)
    show(fr, A1, t + .5, 0, T1 + .5, 690); show(fr, A2, t + .5, 0, T1 + .5, 930); show(fr, A3, t + .5, 0, T1 + .5, 1150)
    if T1 <= t < T2:
        u = t - T1; show(fr, C, t, T1, T1 + 1.6, 320)
        k = ease(u / .7); a = min(1, k * 1.5) * smooth((T2 - t) / .22)
        if u < 4:
            im = HOME[int(u)]; q = smooth((u - 1.35) / .8); z = 1 + .75 * q
            x = CX + (im.width / 2 - TX) * z * q; y = (460 + (1 - k) * 700 + im.height / 2) * (1 - q) + (930 + (im.height / 2 - TY) * z) * q
            put(fr, im, x, y, a, z)
            if u > 3.35:   # a tap on the tile
                g = (u - 3.35) / .65; R = round(60 + 110 * ease(g)); o = Image.new("RGBA", (R * 2, R * 2), (255, 255, 255, 0))
                ImageDraw.Draw(o).ellipse([0, 0, R * 2 - 1, R * 2 - 1], fill=(255, 255, 255, int(150 * (1 - g))), outline=(20, 83, 45, int(255 * (1 - g))), width=6)
                fr.paste(o, (CX - R, 790 - R), o)
        else:
            im = QUIZ[min(3, int(u - 4))]; z = 1.12 + .05 * smooth((u - 4) / 2)
            put(fr, im, CX, 130 + im.height * z / 2 + (1 - ease((u - 4) / .4)) * 120, a, z)
    show(fr, B1, t, T2, T3, 740); show(fr, B2, t, T2 + .08, T3, 930); show(fr, B3, t, T2 + .4, T3, 1110)
    show(fr, P0, t, T3, T4, 560); show(fr, P1, t, T3 + .05, T4, 790); show(fr, P2, t, T3 + .12, T4, 1030); show(fr, P3, t, T3 + .75, T4, 1220)
    if t >= T4:
        show(fr, E1, t, T4, 99, 590); show(fr, E2, t, T4 + .08, 99, 755); show(fr, v.E3, t, T4 + .25, 99, 990); show(fr, E4, t, T4 + .4, 99, 1160)
        for i, s in enumerate(SM): show(fr, s, t, T4 + .5, 99, 1290 + i * 48, rise=0)
    return fr


def raw(i): return frame(i / v.FPS).tobytes()

if __name__ == "__main__":
    if len(sys.argv) > 3:
        ts = [0, 1.2, 2.9, 4.5, 5.5, 6.2, 7.3, 9, 11.3, 14.5]; c = Image.new("RGB", (1500, 1066))
        for i, t in enumerate(ts): c.paste(frame(t).resize((300, 533)), (i % 5 * 300, i // 5 * 533))
        c.save(v.OUT); sys.exit()
    ff = subprocess.Popen([v.imageio_ffmpeg.get_ffmpeg_exe(), "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{v.W}x{v.H}", "-r", str(v.FPS), "-i", "-",
        "-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo", "-shortest", "-c:v", "libx264", "-preset", "fast", "-crf", "17", "-pix_fmt", "yuv420p", "-threads", "4",
        "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", v.OUT], stdin=subprocess.PIPE)
    with Pool(4) as p:
        for b in p.imap(raw, range(v.FPS * SECS), chunksize=3): ff.stdin.write(b)
    ff.stdin.close(); sys.exit(ff.wait())

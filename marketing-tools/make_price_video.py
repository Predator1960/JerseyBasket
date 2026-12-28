"""15-second vertical price video (1080 x 1920, 30 fps, silent: add music in Instagram or Facebook when posting).

Big words on dark green, then the real app (Easy view) on a phone, then the web address.
Usage:  python marketing-tools/make_price_video.py <folder with e00.png .. e11.png and final.png> <out.mp4>
"""
import glob, os, sys, subprocess
import numpy as np
import imageio_ffmpeg
from PIL import Image, ImageDraw, ImageFilter, ImageFont

SRC, OUT = sys.argv[1], sys.argv[2]
ITEM, LOW, HIGH = "Pepsi Max 8 x 330ml", 3.75, 5.60
SMALL = ["Prices seen 22 and 26 December 2026.", "They can change, so check in store."]
W, H, FPS, SECS = 1080, 1920, 30, 15
WHITE, SOFT, GOLD, GREEN = (255, 255, 255), (178, 205, 192), (245, 200, 92), (96, 226, 152)
CX = W // 2


def font(face, size): return ImageFont.truetype("C:/Windows/Fonts/" + face, size)


def text(s, size, fill=WHITE, face="seguisb.ttf"):
    f = font(face, size)
    x0, y0, x1, y1 = f.getbbox(s, anchor="ls")
    im = Image.new("RGBA", (int(x1 - x0) + 20, int(size * 1.4)), fill + (0,))
    ImageDraw.Draw(im).text((10 - x0, size * 1.05), s, font=f, fill=fill + (255,), anchor="ls")
    return im


def ease(t): t = min(1, max(0, t)); return 1 - (1 - t) ** 4
def smooth(t): t = min(1, max(0, t)); return t * t * (3 - 2 * t)


def put(fr, im, cx, cy, alpha=1.0, scale=1.0):
    if alpha <= 0.01: return
    if abs(scale - 1) > .002: im = im.resize((max(1, round(im.width * scale)), max(1, round(im.height * scale))), Image.BICUBIC)
    if alpha < .995:
        im = im.copy(); im.putalpha(im.getchannel("A").point(lambda v: int(v * alpha)))
    fr.paste(im, (round(cx - im.width / 2), round(cy - im.height / 2)), im)


def show(fr, im, t, start, end, cy, rise=70, out=.22):
    """Slide up and fade in at start; fade out just before end."""
    if start <= t < end:
        k = ease((t - start) / .5)
        put(fr, im, CX, cy + (1 - k) * rise, min(k, smooth((end - t) / out)), .96 + .04 * k)


# ---- background: deep green with a soft slow light, dithered so it does not band
yy, xx = np.mgrid[0:H // 4, 0:W // 4].astype(np.float32)
noise = np.random.default_rng(1).uniform(-.5, .5, (H, W, 1)).astype(np.float32)
def background(t):
    cx, cy = W / 8 + 60 * np.sin(t * .5), H / 8 - 40 + 30 * np.cos(t * .4)
    g = np.exp(-(((xx - cx) / 190) ** 2 + ((yy - cy) / 250) ** 2))[..., None]
    a = np.array([3, 22, 17]) * (1 - g) + np.array([10, 74, 52]) * g
    chans = [np.asarray(Image.fromarray(a[..., c].astype(np.float32), "F").resize((W, H), Image.BILINEAR)) for c in range(3)]
    return Image.fromarray(np.clip(np.stack(chans, -1) + noise + .5, 0, 255).astype(np.uint8))
BGS = [background(i * .5) for i in range(SECS * 2 + 1)]
def bg(t):
    t = t % (2 * SECS); t = min(t, 2 * SECS - t)   # drift there and back in longer videos
    i = min(len(BGS) - 2, int(t * 2)); return Image.blend(BGS[i], BGS[i + 1], t * 2 - i)


# ---- phone
PW = 800; K = PW / 390; PH = round(844 * K)
def screen(name, blur=0):
    im = Image.open(os.path.join(SRC, name + ".png")).convert("RGB").resize((PW, PH), Image.LANCZOS)
    if blur:
        y = round(blur * K); im.paste(im.crop((0, y, PW, PH)).filter(ImageFilter.GaussianBlur(30)), (0, y))
    return im
def phone(sc):
    B, S, R = 16, 2, 70
    im = Image.new("RGBA", ((PW + 2 * B) * S, (PH + 2 * B + 46) * S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, im.width - 1, im.height - 1], (R + B) * S, fill=(12, 14, 16, 255), outline=(120, 140, 132, 255), width=4)
    im = im.resize((im.width // S, im.height // S), Image.LANCZOS)
    m = Image.new("L", (PW * S, (PH + 46) * S), 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, m.width - 1, m.height - 1], R * S, fill=255)
    m = m.resize((PW, PH + 46), Image.LANCZOS)
    full = Image.new("RGB", (PW, PH + 46), (255, 255, 255)); full.paste(sc, (0, 46))
    im.paste(full, (B, B), m)
    ImageDraw.Draw(im).rounded_rectangle([im.width / 2 - 90, 30, im.width / 2 + 90, 52], 11, fill=(12, 14, 16, 255))
    return im
TYPED = [phone(screen(f"e{i:02d}", blur=262 if i else 0)) for i in range(len(glob.glob(os.path.join(SRC, "e[0-9][0-9].png"))))]
FINAL = phone(screen("final", blur=float(open(os.path.join(SRC, "cut.txt")).read())))   # only the first result stays sharp

# ---- words
A1, A2 = text("Same", 210), text("8 cans.", 210); A3 = text(ITEM, 54, SOFT, "segoeui.ttf")
B1, B2 = text("Two Jersey", 180), text("shops.", 180)
P1, P2 = text(f"£{LOW:.2f}", 300, GREEN), text(f"£{HIGH:.2f}", 300, WHITE)
L1, L2 = text("One shop", 60, SOFT, "segoeui.ttf"), text("Another shop", 60, SOFT, "segoeui.ttf")
D = [text(f"£{v / 100:.2f}", 330, GOLD) for v in range(0, round((HIGH - LOW) * 100) + 1, 5)]; D2 = text("apart.", 180)
Q = text("Which shop is it?", 92); Q2 = text("Search it and see.", 56, SOFT, "segoeui.ttf")
E1, E2 = text("Check before", 150), text("you shop.", 150); E4 = text("Free. No sign-up.", 62, WHITE, "segoeui.ttf")
SM = [text(s, 36, SOFT, "segoeui.ttf") for s in SMALL]
def pill():
    S = 2; im = Image.new("RGBA", (860 * S, 170 * S), GOLD + (0,)); d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, im.width - 1, im.height - 1], 85 * S, fill=GOLD + (255,))
    d.text((im.width / 2, im.height / 2 - 6), "jerseybasket.je", font=font("seguisb.ttf", 92 * S), fill=(6, 40, 28), anchor="mm")
    return im.resize((860, 170), Image.LANCZOS)
E3 = pill()

T1, T2, T3, T4, T5 = 1.9, 3.7, 6.6, 8.5, 12.3   # scene changes


def frame(t):
    fr = bg(t)
    # first frame is already readable, so it works as the thumbnail
    show(fr, A1, t + .5, 0, T1 + .5, 740); show(fr, A2, t + .5, 0, T1 + .5, 970); show(fr, A3, t + .5, .0, T1 + .5, 1160)
    show(fr, B1, t, T1, T2, 790); show(fr, B2, t, T1 + .12, T2, 1000)
    show(fr, L1, t, T2, T3, 520); show(fr, P1, t, T2 + .05, T3, 700)
    show(fr, L2, t, T2 + 1.1, T3, 1000); show(fr, P2, t, T2 + 1.15, T3, 1180)
    show(fr, D[round(ease((t - T3) / .9) * (len(D) - 1))], t, T3, T4, 780); show(fr, D2, t, T3 + .12, T4, 1050)
    if T4 <= t < T5:
        u = t - T4
        show(fr, Q, t, T4, T4 + 2.1, 300); show(fr, Q2, t, T4 + .1, T4 + 2.1, 400)
        im = FINAL if u > 1.75 else TYPED[min(len(TYPED) - 1, max(0, int((u - .55) / .095) + 1))] if u > .55 else TYPED[0]
        z = 1 + .1 * smooth((u - 1.9) / 1.2)
        k = ease(u / .7); top = 500 + (1 - k) * 700 - 430 * smooth((u - 1.9) / .8)   # lift the answer clear of Instagram's caption
        put(fr, im, CX, top + im.height * z / 2, min(1, k * 1.5) * smooth((T5 - t) / .22), z)
    if t >= T5:
        show(fr, E1, t, T5, 99, 600); show(fr, E2, t, T5 + .08, 99, 770); show(fr, E3, t, T5 + .3, 99, 1010)
        show(fr, E4, t, T5 + .45, 99, 1180)
        for i, s in enumerate(SM): show(fr, s, t, T5 + .6, 99, 1320 + i * 50, rise=0)
    return fr


def render(frame, secs, out):
    ff = subprocess.Popen([imageio_ffmpeg.get_ffmpeg_exe(), "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
        "-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo", "-shortest", "-c:v", "libx264", "-preset", "fast", "-crf", "17", "-pix_fmt", "yuv420p", "-threads", "4",
        "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", out], stdin=subprocess.PIPE)
    for i in range(round(FPS * secs)): ff.stdin.write(frame(i / FPS).tobytes())
    ff.stdin.close(); return ff.wait()


if __name__ == "__main__": sys.exit(render(frame, SECS, OUT))

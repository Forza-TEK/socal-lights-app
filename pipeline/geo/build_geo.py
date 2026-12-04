import json, math, subprocess, numpy as np, soundfile as sf
from PIL import Image, ImageDraw, ImageFont
from geomap import USMap
W, H, FPS = 1080, 1920, 30
CFG = json.load(open("cfg.json"))
T = json.load(open("timings.json"))
T_END = T[-1][1] + CFG.get("tail", 2.6)
FONT = "/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf"; FONTM = "/usr/share/fonts/truetype/google-fonts/Poppins-Medium.ttf"
F = lambda s: ImageFont.truetype(FONT, s); FM = lambda s: ImageFont.truetype(FONTM, s)
M = USMap("us-10m.json")
bx0, by0, bx1, by1 = M.bounds
FULL = ((bx0 + bx1) / 2, (by0 + by1) / 2, 1000 / (bx1 - bx0))
fx, fy = M.point(*CFG["focus"])
ZOOM = (fx, fy, FULL[2] * CFG["zoom"])
ease = lambda x: x * x * (3 - 2 * x)
def lerp(a, b, k): return a + (b - a) * k
def view(t):
    z0, z1 = CFG["zoom_window"]; k = ease(min(1, max(0, (t - z0) / (z1 - z0))))
    ls = lambda a, b: a * (b / a) ** k   # log-scale interpolation for zoom
    return (lerp(FULL[0], ZOOM[0], k), lerp(FULL[1], ZOOM[1], k), ls(FULL[2], ZOOM[2]))
BG = Image.new("RGB", (W, H)); d0 = ImageDraw.Draw(BG)
for y in range(H):
    c = y / H; d0.line((0, y, W, y), fill=(int(16 + 14 * c), int(18 + 12 * c), int(40 + 30 * c)))
def wrap_center(d, text, y, font, fill, maxw=940, lh=1.2):
    words = text.split(); lines = []; cur = ""
    for w in words:
        if d.textlength((cur + " " + w).strip(), font=font) <= maxw: cur = (cur + " " + w).strip()
        else: lines.append(cur); cur = w
    lines.append(cur)
    for ln in lines:
        w = d.textlength(ln, font=font); d.text(((W - w) / 2 + 3, y + 3), ln, font=font, fill=(0, 0, 0, 150)); d.text(((W - w) / 2, y), ln, font=font, fill=fill)
        y += int(font.size * lh)
def frame(t):
    img = BG.copy(); lay = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(lay, "RGBA")
    fills = {}
    for h in CFG["highlights"]:
        a = min(1, max(0, (t - h["t"]) / 0.5))
        if a > 0: fills[h["fips"]] = tuple(int(lerp(c0, c1, a)) for c0, c1 in zip((52, 58, 82), h["rgb"]))
    cx, cy, s = view(t)
    M.draw(ImageDraw.Draw(img), (cx, cy, s), (W, H + 240), fills, outline=(14, 16, 34), width=2)
    d = ImageDraw.Draw(img, "RGBA")
    # state labels
    for h in CFG["highlights"]:
        a = min(1, max(0, (t - h["t"] - 0.3) / 0.5)); k = ease(min(1, max(0, (t - CFG["zoom_window"][0]) / (CFG["zoom_window"][1] - CFG["zoom_window"][0]))))
        if a > 0 and k > 0.5:
            lx, ly = M.point(*h["label"]); px = (lx - cx) * s + W / 2; py = (ly - cy) * s + H / 2 + 120
            f = FM(40); w = d.textlength(h["name"], font=f)
            d.text((px - w / 2 + 2, py + 2), h["name"], font=f, fill=(0, 0, 0, int(160 * a))); d.text((px - w / 2, py), h["name"], font=f, fill=(255, 255, 255, int(255 * a)))
    # focus marker
    mk = CFG["marker"]
    if t >= mk["t"]:
        a = min(1, (t - mk["t"]) / 0.4); px = (fx - cx) * s + W / 2; py = (fy - cy) * s + H / 2 + 120
        pr = ((t - mk["t"]) % 1.4) / 1.4
        r = 18 + 70 * pr; d.ellipse((px - r, py - r, px + r, py + r), outline=(255, 214, 102, int(220 * (1 - pr) * a)), width=6)
        d.ellipse((px - 14, py - 14, px + 14, py + 14), fill=(255, 214, 102, int(255 * a)), outline=(255, 255, 255, int(255 * a)), width=4)
        f = F(38); w = d.textlength(mk["label"], font=f); bx = px - w / 2 - 22
        d.rounded_rectangle((bx, py + 60, bx + w + 44, py + 120), 28, fill=(255, 214, 102, int(240 * a))); d.text((bx + 22, py + 64), mk["label"], font=f, fill=(30, 20, 0, int(255 * a)))
    # title
    ta = min(1, t / 0.5); wrap_center(d, CFG["title"], 90, F(74), (255, 255, 255, int(255 * ta)))
    # captions per sentence
    for (a0, a1), c in zip(T, CFG["captions"]):
        if a0 - 0.1 <= t <= a1 + 0.25:
            ca = min(1, (t - a0 + 0.1) / 0.3, (a1 + 0.25 - t) / 0.25)
            d.rounded_rectangle((70, 1570, W - 70, 1570 + 60 * (1 + c.count("\n")) + 80), 36, fill=(10, 12, 28, int(190 * ca)))
            y = 1595
            for ln in c.split("\n"):
                w = d.textlength(ln, font=F(50)); d.text(((W - w) / 2, y), ln, font=F(50), fill=(255, 255, 255, int(255 * ca))); y += 66
    # end card
    e0 = T[-1][1] + 0.3
    if t >= e0:
        a = min(1, (t - e0) / 0.4); ov = Image.new("RGBA", (W, H), (14, 16, 36, int(255 * a))); img.paste(ov, (0, 0), ov); d = ImageDraw.Draw(img, "RGBA")
        wrap_center(d, CFG["endcard"][0], 760, F(84), (255, 255, 255, int(255 * a))); wrap_center(d, CFG["endcard"][1], 1010, FM(52), (255, 214, 102, int(255 * a)))
        wrap_center(d, CFG["endcard"][2], 1130, FM(40), (200, 205, 230, int(255 * a)))
    return img
nar, sr = sf.read("narr.wav"); N = int(T_END * sr); aud = np.zeros(N); aud[:len(nar)] += nar * 0.95
n = np.arange(N) / sr; mus = np.zeros(N)
for f0, g in ((110.0, 1.0), (164.81, 0.7), (220.0, 0.5), (277.18, 0.35)):
    mus += g * np.sin(2 * np.pi * f0 * n + 0.6 * np.sin(2 * np.pi * 0.11 * n))
mus *= 0.6 + 0.4 * np.sin(2 * np.pi * 0.07 * n); mus /= np.abs(mus).max()
fade = np.minimum(1, np.minimum(n / 1.5, (T_END - n) / 1.5)); aud = aud + mus * 0.07 * fade; aud /= max(1, np.abs(aud).max() / 0.95)
sf.write("mix.wav", aud, sr)
cmd = ["/usr/local/bin/ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-i", "mix.wav",
       "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", "-t", f"{T_END:.2f}", "-movflags", "+faststart", CFG["out"]]
p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
for i in range(int(T_END * FPS)): p.stdin.write(frame(i / FPS).tobytes())
p.stdin.close(); p.wait(); print("done", T_END)

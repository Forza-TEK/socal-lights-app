# Landscape (1920x1080) multi-scene US map video. usage: python3 build_geo_long.py scenes.json
# scenes.json: {title, out, endcard:[l1,l2,l3], scenes:[{view:{focus:[lon,lat],zoom:z}, hl:[{fips,rgb,name,label:[lon,lat]}], clear:bool, caption:str, marker:{lonlat,label}}]}
# a marker repeated on consecutive scenes stays solid (no re-fade). one scene per narration sentence (timings.json from narr_timed.py). Camera eases between scene views; highlights persist until clear.
import json, subprocess, sys, numpy as np, soundfile as sf
from PIL import Image, ImageDraw, ImageFont
from geomap import USMap
W, H, FPS = 1920, 1080, 30
CFG = json.load(open(sys.argv[1])); T = json.load(open("timings.json")); SC = CFG["scenes"]
T_END = T[-1][1] + 3.2
P = "/usr/share/fonts/truetype/google-fonts/Poppins-"
F = lambda s: ImageFont.truetype(P + "Bold.ttf", s); FM = lambda s: ImageFont.truetype(P + "Medium.ttf", s)
M = USMap("us-10m.json"); bx0, by0, bx1, by1 = M.bounds
BASE = (H - 260) / (by1 - by0)  # full US fits height
ease = lambda x: x * x * (3 - 2 * x)
lerp = lambda a, b, k: a + (b - a) * k
def vscene(i):
    v = SC[i].get("view") or {"focus": [-96, 38], "zoom": 1.0}
    if v["zoom"] == 1.0 and "focus" in v and v["focus"] == [-96, 38]: x, y = (bx0 + bx1) / 2, (by0 + by1) / 2
    else: x, y = M.point(*v["focus"])
    return (x, y, BASE * v["zoom"])
VIEWS = [vscene(i) for i in range(len(SC))]
def cam(t):
    i = max([j for j in range(len(SC)) if t >= T[j][0] - 0.3] or [0])
    if i == 0: return VIEWS[0]
    k = ease(min(1, max(0, (t - (T[i][0] - 0.3)) / 1.4))); a, b = VIEWS[i - 1], VIEWS[i]
    return (lerp(a[0], b[0], k), lerp(a[1], b[1], k), a[2] * (b[2] / a[2]) ** k)
BG = Image.new("RGB", (W, H)); d0 = ImageDraw.Draw(BG)
for y in range(H): c = y / H; d0.line((0, y, W, y), fill=(int(16 + 14 * c), int(18 + 12 * c), int(40 + 30 * c)))
def wrap(d, text, cx, y, font, fill, maxw, lh=1.2):
    words, lines, cur = text.split(), [], ""
    for w in words:
        if d.textlength((cur + " " + w).strip(), font=font) <= maxw: cur = (cur + " " + w).strip()
        else: lines.append(cur); cur = w
    lines.append(cur)
    for ln in lines:
        w = d.textlength(ln, font=font); d.text((cx - w / 2 + 3, y + 3), ln, font=font, fill=(0, 0, 0, 150)); d.text((cx - w / 2, y), ln, font=font, fill=fill); y += int(font.size * lh)
def state_at(t):
    fills, labels = {}, []
    for i, s in enumerate(SC):
        if T[i][0] - 0.3 > t: break
        if s.get("clear"): fills, labels = {}, []
        for h in s.get("hl", []):
            a = min(1, max(0, (t - T[i][0] - 0.2) / 0.6)); fills[h["fips"]] = (tuple(int(lerp(c0, c1, a)) for c0, c1 in zip((52, 58, 82), h["rgb"])), h, a)
    return fills
def frame(t):
    img = BG.copy(); cx, cy, s = cam(t); fl = state_at(t)
    M.draw(ImageDraw.Draw(img), (cx, cy, s), (W, H - 120), {k: v[0] for k, v in fl.items()}, outline=(14, 16, 34), width=2)
    d = ImageDraw.Draw(img, "RGBA")
    for k, (col, h, a) in fl.items():
        if a > 0.2 and s > BASE * 1.3:
            lx, ly = M.point(*h["label"]); px = (lx - cx) * s + W / 2; py = (ly - cy) * s + (H - 120) / 2
            f = FM(40); w = d.textlength(h["name"], font=f)
            d.text((px - w / 2 + 2, py + 2), h["name"], font=f, fill=(0, 0, 0, int(160 * a))); d.text((px - w / 2, py), h["name"], font=f, fill=(255, 255, 255, int(255 * a)))
    for i, sc in enumerate(SC):
        mk = sc.get("marker")
        if mk and T[i][0] <= t <= T[i][1] + 0.8:
            a = 1 if (i and SC[i - 1].get("marker") == mk) else min(1, (t - T[i][0]) / 0.4); mx, my = M.point(*mk["lonlat"]); px = (mx - cx) * s + W / 2; py = (my - cy) * s + (H - 120) / 2
            pr = ((t - T[i][0]) % 1.4) / 1.4; r = 14 + 60 * pr
            d.ellipse((px - r, py - r, px + r, py + r), outline=(255, 214, 102, int(220 * (1 - pr) * a)), width=5)
            d.ellipse((px - 12, py - 12, px + 12, py + 12), fill=(255, 214, 102, int(255 * a)), outline=(255, 255, 255, int(255 * a)), width=3)
            f = F(34); w = d.textlength(mk["label"], font=f); bx = px - w / 2 - 20
            d.rounded_rectangle((bx, py + 50, bx + w + 40, py + 104), 26, fill=(255, 214, 102, int(240 * a))); d.text((bx + 20, py + 54), mk["label"], font=f, fill=(30, 20, 0, int(255 * a)))
    d.text((60, 36), CFG["title"], font=F(44), fill=(255, 255, 255, 235)); d.text((62, 92), "Why America Is Shaped", font=FM(26), fill=(255, 214, 102, 220))
    for i, sc in enumerate(SC):
        a0, a1 = T[i]
        if a0 - 0.1 <= t <= a1 + 0.25 and sc.get("caption"):
            ca = min(1, (t - a0 + 0.1) / 0.3, (a1 + 0.25 - t) / 0.25); c = sc["caption"]
            d.rounded_rectangle((300, H - 150, W - 300, H - 40), 30, fill=(10, 12, 28, int(200 * ca)))
            lines = c.split("\n"); y = H - 150 + (110 - 52 * len(lines)) // 2
            for ln in lines:
                w = d.textlength(ln, font=F(44)); d.text(((W - w) / 2, y), ln, font=F(44), fill=(255, 255, 255, int(255 * ca))); y += 52
    e0 = T[-1][1] + 0.4
    if t >= e0:
        a = min(1, (t - e0) / 0.5); ov = Image.new("RGBA", (W, H), (14, 16, 36, int(255 * a))); img.paste(ov, (0, 0), ov); d = ImageDraw.Draw(img, "RGBA")
        wrap(d, CFG["endcard"][0], W / 2, 380, F(96), (255, 255, 255, int(255 * a)), 1500); wrap(d, CFG["endcard"][1], W / 2, 560, FM(56), (255, 214, 102, int(255 * a)), 1500)
        wrap(d, CFG["endcard"][2], W / 2, 700, FM(40), (200, 205, 230, int(255 * a)), 1500)
    return img
nar, sr = sf.read("narr.wav"); N = int(T_END * sr); aud = np.zeros(N); aud[:len(nar)] += nar * 0.95
n = np.arange(N) / sr; mus = np.zeros(N)
for f0, g in ((110.0, 1.0), (164.81, 0.7), (220.0, 0.5), (277.18, 0.35)): mus += g * np.sin(2 * np.pi * f0 * n + 0.6 * np.sin(2 * np.pi * 0.11 * n))
mus *= 0.6 + 0.4 * np.sin(2 * np.pi * 0.07 * n); mus /= np.abs(mus).max()
fade = np.minimum(1, np.minimum(n / 2, (T_END - n) / 2)); aud = aud + mus * 0.06 * fade; aud /= max(1, np.abs(aud).max() / 0.95); sf.write("mix.wav", aud, sr)
if len(sys.argv) > 2:  # preview: python3 build_geo_long.py scenes.json 12.5 -> frame png
    frame(float(sys.argv[2])).save(f"prev_{sys.argv[2]}.png"); sys.exit()
cmd = ["/usr/local/bin/ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-i", "mix.wav",
       "-c:v", "libx264", "-preset", "veryfast", "-crf", "24", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", "-t", f"{T_END:.2f}", "-movflags", "+faststart", CFG["out"]]
p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
for i in range(int(T_END * FPS)): p.stdin.write(frame(i / FPS).tobytes())
p.stdin.close(); p.wait(); print("done", T_END)

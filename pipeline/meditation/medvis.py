"""Calm sleep visuals + ambience. Usage as module:
render_video(out, w, h, secs, theme, fps=24, cues=None, audio=None, loop_period=None)
theme: rain | snow | waves.  cues: [(t0,t1,"text")] fade in/out text (Shorts).
loop_period: if set, motion is exactly periodic with that many seconds (seamless loop for -stream_loop)."""
import math, random, subprocess, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
FONT = "/usr/share/fonts/truetype/google-fonts/Lora-Variable.ttf"
THEMES = {"rain": dict(top=(10, 16, 34), bot=(26, 44, 72), glow=(120, 160, 220)),
          "snow": dict(top=(12, 18, 38), bot=(34, 52, 84), glow=(190, 210, 255)),
          "waves": dict(top=(8, 18, 36), bot=(18, 58, 84), glow=(120, 200, 220))}
def make_bg(w, h, th):
    a = np.linspace(0, 1, h)[:, None, None]; top = np.array(th["top"])[None, None, :]; bot = np.array(th["bot"])[None, None, :]
    return (top + (bot - top) * a).repeat(w, axis=1).astype(np.uint8)
def render_video(out, w, h, secs, theme="rain", fps=24, cues=None, audio=None, loop_period=None, title=None):
    th = THEMES[theme]; bg = Image.fromarray(make_bg(w, h, th)); rnd = random.Random(7)
    P = loop_period or secs; n = 170 if theme == "rain" else 120
    parts = []
    for _ in range(n):
        k = rnd.randint(2, 5) if theme != "snow" else rnd.randint(1, 2)    # integer wraps per period -> seamless
        parts.append(dict(x=rnd.random() * w, y=rnd.random() * h, k=k, ln=rnd.randint(18, 46) if theme == "rain" else rnd.randint(2, 6), a=rnd.randint(60, 150), dx=rnd.randint(-1, 1)))
    glow = Image.new("RGBA", (w, h), (0, 0, 0, 0)); gd = ImageDraw.Draw(glow); r = int(min(w, h) * 0.22)
    gd.ellipse((w * 0.7 - r, h * 0.2 - r, w * 0.7 + r, h * 0.2 + r), fill=th["glow"] + (70,)); glow = glow.filter(ImageFilter.GaussianBlur(r * 0.45))
    font = ImageFont.truetype(FONT, int(min(w, h) * 0.062)) if cues else None
    cmd = ["/usr/local/bin/ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{w}x{h}", "-r", str(fps), "-i", "-"]
    if audio: cmd += ["-i", audio]
    cmd += ["-c:v", "libx264", "-preset", "veryfast", "-crf", "23", "-pix_fmt", "yuv420p"] + (["-c:a", "aac", "-b:a", "160k"] if audio else []) + ["-t", f"{secs}", "-movflags", "+faststart", out]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for i in range(int(secs * fps)):
        t = i / fps; ph = (t % P) / P
        img = bg.copy(); pulse = 0.75 + 0.25 * math.sin(2 * math.pi * ph * max(1, round(P / 12)))
        g = glow.copy(); g.putalpha(g.getchannel("A").point(lambda v, p_=pulse: int(v * p_))); img.paste(g, (0, 0), g)
        d = ImageDraw.Draw(img, "RGBA")
        for q in parts:
            y = (q["y"] + q["k"] * h * ph) % h; x = (q["x"] + q["dx"] * w * 0.02 * math.sin(2 * math.pi * ph * q["k"])) % w
            if theme == "rain": d.line((x, y, x - 3, y + q["ln"] * (h / 1080 if w > h else 1.4)), fill=(190, 210, 240, q["a"]), width=2 if h > 1500 else 1)
            else: d.ellipse((x, y, x + q["ln"], y + q["ln"]), fill=(235, 242, 255, q["a"] + 40))
        if theme == "waves":
            for j in range(4):
                yy = h * (0.72 + 0.06 * j); amp = h * 0.012 * (1 + j * 0.3)
                pts = [(x, yy + amp * math.sin(2 * math.pi * (x / (w * 0.5) + (ph * (2 + j)) * (1 if j % 2 else -1)))) for x in range(0, w + 40, 40)] + [(w, h), (0, h)]
                d.polygon(pts, fill=(14 + 6 * j, 50 + 10 * j, 76 + 8 * j, 70))
        if cues:
            for (a0, a1, tx) in cues:
                if a0 - 0.2 <= t <= a1 + 0.6:
                    al = max(0, min(1, (t - a0 + 0.2) / 0.8, (a1 + 0.6 - t) / 0.6)); ls = tx.split("\n"); y0 = h * 0.5 - len(ls) * font.size * 0.7
                    for k_, ln in enumerate(ls):
                        tw = d.textlength(ln, font=font); d.text(((w - tw) / 2, y0 + k_ * font.size * 1.4), ln, font=font, fill=(236, 240, 252, int(255 * al)))
        if title: pass
        p.stdin.write(img.tobytes())
    p.stdin.close(); p.wait()
def ambience(theme, secs, sr=24000, seed=3):
    """synthesized ambience, float32 mono in [-1,1]; no third-party recordings."""
    rng = np.random.default_rng(seed); n = int(secs * sr); out = np.zeros(n, dtype=np.float32); blk = sr * 60
    for s in range(0, n, blk):
        m = min(blk, n - s); w = rng.standard_normal(m).astype(np.float32)
        k = np.ones(8 if theme == "rain" else 400, dtype=np.float32); k /= k.sum()
        f = np.convolve(w, k, mode="same")                  # low-passed noise
        if theme == "rain": f = f * 1.2 + 0.25 * (w - f)     # hiss + body
        t = (np.arange(m) + s) / sr
        if theme == "waves": f *= (0.55 + 0.45 * np.sin(2 * np.pi * t / 9.0 - 1.0) ** 2)     # ~9 s swell
        if theme == "snow": f *= (0.7 + 0.3 * np.sin(2 * np.pi * t / 14.0))                 # soft wind
        out[s:s + m] = f
    out /= max(1e-6, float(np.abs(out).max())); return out

# 1920x1080 "This Weekend" video. usage: python3 build_weekend.py narr | preview | render
# Needs Kokoro model files in cwd and 540x960 app screenshots in frames/. Edit EV, INTRO, OUTRO, OUT per week.
import json, subprocess, sys, numpy as np, soundfile as sf
from PIL import Image, ImageDraw, ImageFont
W, H, FPS = 1920, 1080, 30
OUT = "2026-12-17-this-weekend-dec18-20.mp4"
DATES = "Fri Dec 18 to Sun Dec 20"
INTRO = "This weekend in Soh Cal: a mission lit for the holidays, boat parade nights, and Santa. Here are six real events from Soh Cal Lights."
OUTRO = "Find hours, directions, and many more on Soh Cal Lights. Get it free on the App Store, or use any web browser at soh cal lights dot app."
EV = [
 ("capo", "Capistrano Lights", ["Capistrano", "Lights"], "San Juan Capistrano", ["Opens Friday, Dec 18", "Light show 5:05  ·  Tree 6:15 PM", "Adults $23 online"],
  "First, Capistrano Lights opens Friday at Mission San Juan Capistrano, with a digital light show and a tree lighting each evening. Adult tickets are twenty three dollars online."),
 ("mv", "Santa's Workshop", ["Santa's Workshop", "at Santa's Village"], "Mission Viejo", ["Sat and Sun only, Dec 19-20", "6 to 8 PM  ·  Free", "Last weekend"],
  "In Mission Viejo, Santa's Workshop at the Civic Center has free photos with Santa, Saturday and Sunday from six to eight P M. It is the last weekend."),
 ("bf", "Brown Family Lights", ["Brown Family", "Lights"], "Rancho Santa Margarita", ["Every night  ·  Free", "5:30 to 9 PM Fri, to 10 PM Sat and Sun", "Music on FM 88.3"],
  "In Rancho Santa Margarita, Brown Family Lights syncs more than forty thousand lights to music on F M eighty eight point three. It is free every night, until ten on Saturday and Sunday."),
 ("nb", "Newport Beach Boat Parade", ["Newport Beach", "Boat Parade"], "Newport Beach", ["Fri to Sun, Dec 18-20", "From about 6:30 PM  ·  Free", "Final three nights"],
  "The Newport Beach Christmas Boat Parade has its final three nights, Friday through Sunday, starting about six thirty. Marina Park is the biggest public viewing area."),
 ("sw", "Sawdust Winter Fantasy", ["Sawdust", "Winter Fantasy"], "Laguna Beach", ["Fri to Sun, 11 AM to 7 PM", "Final weekend", "Adults $12.50"],
  "In Laguna Beach, Sawdust Winter Fantasy wraps up this weekend, with artist booths, snow, and Santa. It is open eleven to seven, and adult tickets are twelve fifty."),
 ("lp", "Las Posadas, Old Town", ["Las Posadas", "in Old Town"], "San Diego", ["Saturday only, Dec 19", "Starts 4 PM  ·  Free"],
  "And Saturday in Old Town San Diego, Las Posadas is a free candlelit procession with live music, starting at four P M."),
]
SENT = [INTRO] + [e[5] for e in EV] + [OUTRO]
if sys.argv[1] == "narr":
    from kokoro_onnx import Kokoro
    k = Kokoro("kokoro-v1.0.onnx", "voices-v1.0.bin")
    out, times, t, sr = [np.zeros(12000)], [], 0.5, 24000
    for s in SENT:
        ph = k.tokenizer.phonemize(s, "en-us").replace("sˈoʊ kˈæl", "sˈoʊkæl")
        a, sr = k.create(ph, voice="am_michael", speed=1.07, lang="en-us", is_phonemes=True)
        times.append([round(t, 2), round(t + len(a) / sr, 2)]); out += [a, np.zeros(int(0.6 * sr))]; t += len(a) / sr + 0.6
    sf.write("narr.wav", np.concatenate(out), sr); json.dump(times, open("timings.json", "w")); print(times); sys.exit()
T = json.load(open("timings.json"))
STARTS = [0] + [T[i][0] - 0.3 for i in range(1, len(T))]
T_END = T[-1][1] + 3.0
P = "/usr/share/fonts/truetype/google-fonts/Poppins-"
F = lambda s: ImageFont.truetype(P + "Bold.ttf", s); FM = lambda s: ImageFont.truetype(P + "Medium.ttf", s)
GOLD, WHITE, SOFT = (255, 214, 102), (255, 255, 255), (200, 205, 230)
BG = Image.new("RGB", (W, H)); d0 = ImageDraw.Draw(BG)
for y in range(H): c = y / H; d0.line((0, y, W, y), fill=(int(16 + 20 * c), int(14 + 8 * c), int(34 + 30 * c)))
def logo(n):
    lg = Image.open("frames/logo_shot.jpg").convert("RGB").crop((210, 420, 330, 540)).resize((n, n), Image.LANCZOS)
    m = Image.new("L", (n, n), 0); ImageDraw.Draw(m).ellipse((n // 70, n // 70, n - n // 70, n - n // 70), fill=255)
    return lg, m
def center(d, text, y, font, fill, cx=W / 2): d.text((cx - d.textlength(text, font=font) / 2, y), text, font=font, fill=fill)
PH_ = 1020; PW_ = PH_ * 540 // 960
APP = {e[0]: Image.open(f"frames/{e[0]}.jpg").convert("RGB").resize((PW_, PH_), Image.LANCZOS) for e in EV}
def scene(i, t):
    img = BG.copy(); d = ImageDraw.Draw(img)
    if i == 0:
        l, m = logo(240); img.paste(l, (150, 130), m)
        d.text((430, 150), "This Weekend", font=F(110), fill=WHITE); d.text((434, 285), "in SoCal  ·  " + DATES, font=FM(50), fill=GOLD)
        for n, e in enumerate(EV):
            y = 460 + n * 88
            d.ellipse((160, y + 6, 222, y + 68), fill=GOLD); center(d, str(n + 1), y + 12, F(36), (30, 20, 0), 191)
            d.text((260, y), e[1], font=F(52), fill=WHITE); d.text((1300, y + 8), e[3], font=FM(42), fill=SOFT)
        return img
    if i == len(EV) + 1:
        l, m = logo(300); img.paste(l, ((W - 300) // 2, 90), m)
        center(d, "Get SoCal Lights free on the App Store", 460, F(72), WHITE)
        center(d, "Or skip the download and use any web browser:", 600, FM(46), SOFT)
        center(d, "socallights.app", 690, F(110), GOLD)
        center(d, "Check each listing for the latest hours before you go", 900, FM(36), SOFT)
        return img
    key, _, title, city, info, _ = EV[i - 1]
    p = (t - STARTS[i]) / ((STARTS[i + 1]) - STARTS[i]); z = 1 + 0.025 * min(1, max(0, p))
    zw, zh = int(PW_ * z), int(PH_ * z); x0, y0 = (zw - PW_) // 2, (zh - PH_) // 2
    a = APP[key].resize((zw, zh), Image.BICUBIC).crop((x0, y0, x0 + PW_, y0 + PH_))
    m = Image.new("L", (PW_, PH_), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, PW_, PH_), 40, fill=255)
    px, py = 1230, 30; img.paste(a, (px, py), m); d.rounded_rectangle((px - 3, py - 3, px + PW_ + 3, py + PH_ + 3), 43, outline=(120, 124, 160), width=3)
    d.text((100, 70), "This Weekend in SoCal  ·  Dec 18-20", font=FM(34), fill=GOLD)
    d.rounded_rectangle((100, 190, 250, 262), 36, fill=GOLD); center(d, f"{i} of {len(EV)}", 202, F(34), (30, 20, 0), 175)
    y = 300
    for ln in title: d.text((96, y), ln, font=F(94), fill=WHITE); y += 112
    d.text((100, y + 20), city, font=FM(58), fill=GOLD); y += 140
    d.line((100, y, 1100, y), fill=(90, 94, 130), width=3); y += 36
    for ln in info: d.text((100, y), ln, font=FM(48), fill=WHITE); y += 76
    d.text((100, 1000), "socallights.app", font=F(36), fill=SOFT)
    return img
def frame(t):
    i = max(j for j in range(len(STARTS)) if t >= STARTS[j]); img = scene(i, t)
    if i and t - STARTS[i] < 0.3: img = Image.blend(scene(i - 1, STARTS[i] - 0.001), img, (t - STARTS[i]) / 0.3)
    return img
if sys.argv[1] == "preview":
    for i in range(len(STARTS)): frame(STARTS[i] + 2.0).resize((960, 540)).save(f"prev_{i}.png")
    sheet = Image.new("RGB", (1920, 2160))
    for i in range(8): sheet.paste(Image.open(f"prev_{i}.png"), ((i % 2) * 960, (i // 2) * 540))
    sheet.save("sheet.jpg", quality=85); print(T_END); sys.exit()
# audio: narration + soft synthesized bells (Jingle Bells, public-domain tune)
nar, sr = sf.read("narr.wav"); N = int(T_END * sr); aud = np.zeros(N); aud[:len(nar)] += nar[:N] * 0.95
beat = 60 / 108
E, G, C, D, Fn = 659.25, 783.99, 523.25, 587.33, 698.46
mel = [(E,1),(E,1),(E,2),(E,1),(E,1),(E,2),(E,1),(G,1),(C,1.5),(D,.5),(E,4),
       (Fn,1),(Fn,1),(Fn,1.5),(Fn,.5),(Fn,1),(E,1),(E,1),(E,.5),(E,.5),(E,1),(D,1),(D,1),(E,1),(D,2),(G,2)]
mus = np.zeros(N); t0 = 0.3
while t0 < T_END - 0.5:
    for f, b in mel:
        if t0 >= T_END - 0.5: break
        n = np.arange(int(1.2 * sr)) / sr
        tone = (np.sin(2*np.pi*f*n) + 0.4*np.sin(2*np.pi*2*f*n) + 0.15*np.sin(2*np.pi*3.01*f*n)) * np.exp(-n * 4.0)
        i = int(t0 * sr); j = min(N, i + len(tone)); mus[i:j] += tone[:j - i] * 0.5; t0 += b * beat
mus /= np.abs(mus).max()
fade = np.minimum(1, np.minimum(np.arange(N) / (sr * 0.5), (N - np.arange(N)) / (sr * 1.5)))
aud += mus * 0.08 * fade; aud /= max(1, np.abs(aud).max() / 0.95); sf.write("mix.wav", aud, sr)
cmd = ["/usr/local/bin/ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-i", "mix.wav",
       "-c:v", "libx264", "-preset", "veryfast", "-crf", "22", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", "-t", f"{T_END:.2f}", "-movflags", "+faststart", OUT]
p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
for i in range(int(T_END * FPS)): p.stdin.write(frame(i / FPS).tobytes())
p.stdin.close(); p.wait(); print("done", T_END)

# usage: python3 build_med_short.py theme out.mp4 "cue1|cue2|cue3|cue4"  (cues align 1:1 with narration sentences in timings.json)
import sys, json, numpy as np, soundfile as sf
from medvis import render_video, ambience
theme, out, cues_s = sys.argv[1], sys.argv[2], sys.argv[3]
T = json.load(open("timings.json")); end = T[-1][1] + 2.6
nar, sr = sf.read("narr.wav"); N = int(end * sr); amb = ambience(theme, end + 1, sr)[:N]
n = np.arange(N) / sr; fade = np.minimum(1, np.minimum(n / 2.0, (end - n) / 2.0))
aud = amb * 0.30 * fade; aud[:len(nar)] += nar[:N] * 0.95; aud /= max(1, np.abs(aud).max() / 0.95)
sf.write("mix_short.wav", aud.astype(np.float32), sr)
cues = [(a, b, c.replace("\\n", "\n")) for (a, b), c in zip(T, cues_s.split("|"))]
render_video(out, 1080, 1920, round(end, 2), theme, fps=24, cues=cues, audio="mix_short.wav")
print("done", end)

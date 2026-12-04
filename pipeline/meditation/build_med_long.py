# usage: python3 build_med_long.py theme out.mp4 total_secs [speed] [gap]
# needs script.json (list of sentences; use "" ... no) -> narration via narr_med.py first (narr.wav, timings.json present)
import sys, json, subprocess, math, numpy as np, soundfile as sf
from medvis import render_video, ambience
theme, out, total = sys.argv[1], sys.argv[2], float(sys.argv[3])
nar, sr = sf.read("narr.wav"); T = json.load(open("timings.json")); nend = T[-1][1] + 6
assert nend < total, "narration longer than total"
amb = ambience(theme, total + 1, sr)[: int(total * sr)]; n = np.arange(len(amb)) / sr
g = 0.30 + 0.30 * np.clip((n - nend) / 45.0, 0, 1)          # ambience rises after the spoken guidance ends
fade = np.minimum(1, np.minimum(n / 8.0, (total - n) / 20.0))
aud = (amb * g * fade).astype(np.float32); aud[: len(nar)] += (nar * 0.9).astype(np.float32)[: len(aud)]
aud /= max(1.0, float(np.abs(aud).max()) / 0.95); sf.write("long_mix.wav", aud, sr, subtype="PCM_16"); del amb, aud, n, g
render_video("loop.mp4", 1920, 1080, 60, theme, fps=24, loop_period=60)           # exactly periodic 60 s loop
reps = int(math.ceil(total / 60)) - 1
subprocess.run(["/usr/local/bin/ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-stream_loop", str(reps), "-i", "loop.mp4", "-i", "long_mix.wav",
                "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "128k", "-t", f"{total}", "-movflags", "+faststart", out], check=True)
print("done", total)

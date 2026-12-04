# usage: python3 narr_med.py script.json [speed] [gap]  -> narr.wav, timings.json (calm male voice am_michael; speed default 0.82, gap 1.4 s)
import sys, json, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro("kokoro-v1.0.onnx", "voices-v1.0.bin"); sents = json.load(open(sys.argv[1]))
speed = float(sys.argv[2]) if len(sys.argv) > 2 else 0.82; gap = float(sys.argv[3]) if len(sys.argv) > 3 else 1.4
out = []; times = []; sr = 24000; t = 0.8; out.append(np.zeros(int(0.8 * sr)))
for s in sents:
    a, sr = k.create(k.tokenizer.phonemize(s, "en-us"), voice="am_michael", speed=speed, lang="en-us", is_phonemes=True)
    times.append([round(t, 2), round(t + len(a) / sr, 2)]); out.append(a.astype(np.float32)); t += len(a) / sr
    out.append(np.zeros(int(gap * sr), dtype=np.float32)); t += gap
sf.write("narr.wav", np.concatenate(out), sr); json.dump(times, open("timings.json", "w")); print(times[-1], len(sents))

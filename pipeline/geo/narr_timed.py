# usage: python3 narr_timed.py sentences.json  (list of sentences) -> narr.wav, timings.json [[start,end],...]
import sys, json, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro("kokoro-v1.0.onnx", "voices-v1.0.bin")
sents = json.load(open(sys.argv[1])); speed = float(sys.argv[2]) if len(sys.argv) > 2 else 1.0
gap = float(sys.argv[3]) if len(sys.argv) > 3 else 0.35
out = []; times = []; t = 0.4; sr = 24000; out.append(np.zeros(int(0.4 * sr)))
for s in sents:
    ph = k.tokenizer.phonemize(s, "en-us")
    a, sr = k.create(ph, voice="am_michael", speed=speed, lang="en-us", is_phonemes=True)
    times.append([round(t, 2), round(t + len(a) / sr, 2)]); out.append(a); t += len(a) / sr
    out.append(np.zeros(int(gap * sr))); t += gap
sf.write("narr.wav", np.concatenate(out), sr); json.dump(times, open("timings.json", "w")); print(times)

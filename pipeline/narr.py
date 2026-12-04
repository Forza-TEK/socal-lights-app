# usage: python3 narr.py "narration text with SoCal Lights written as: Soh Cal Lights"
# Needs kokoro-onnx, soundfile; model files kokoro-v1.0.onnx + voices-v1.0.bin in cwd
# (download from github.com/thewh1teagle/kokoro-onnx releases, tag model-files-v1.0)
import sys
from kokoro_onnx import Kokoro
import soundfile as sf
k = Kokoro("kokoro-v1.0.onnx", "voices-v1.0.bin")
txt = sys.argv[1]
ph = k.tokenizer.phonemize(txt, "en-us").replace("sˈoʊ kˈæl lˈaɪts", "sˈoʊkæl lˈaɪts")
s, sr = k.create(ph, voice="am_michael", speed=1.0, lang="en-us", is_phonemes=True)
sf.write("narr.wav", s, sr); print(len(s) / sr)

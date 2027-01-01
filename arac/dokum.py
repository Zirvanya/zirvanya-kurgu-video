"""Sesi kelime kelime yazıya döker. Bilgisayarda çalışır, ses internete gitmez.
kullanım: python dokum.py ses.wav [model] [model klasörü] [dil]   sonucu JSON olarak ekrana yazar"""
import json, os, sys, warnings
os.environ['HF_HUB_DISABLE_SYMLINKS_WARNING'] = '1'; warnings.filterwarnings('ignore'); import logging; logging.getLogger('huggingface_hub').setLevel(logging.ERROR)

from faster_whisper import WhisperModel

ses = sys.argv[1]
model = sys.argv[2] if len(sys.argv) > 2 else "medium"
klasor = (sys.argv[3] if len(sys.argv) > 3 else "") or None
dil = sys.argv[4] if len(sys.argv) > 4 else "tr"
m = WhisperModel(model, device="cpu", compute_type="int8", download_root=klasor, cpu_threads=4)
k = []
# condition_on_previous_text kapalı: açıkken tekrar edilen cümleleri yutabiliyor, bize tam da onlar gerekiyor.
for s in m.transcribe(ses, language=dil, word_timestamps=True, condition_on_previous_text=False, vad_filter=True, vad_parameters={"min_silence_duration_ms": 400})[0]:
    for w in s.words:
        k.append({"s": round(float(w.start), 3), "b": round(float(w.end), 3), "k": w.word.strip()})
    print(f"  {s.end:6.1f} sn", file=sys.stderr, flush=True)
print(json.dumps(k))
